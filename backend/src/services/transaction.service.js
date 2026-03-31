const prisma = require('../config/prisma');
const httpStatus = require('http-status');
const { ApiError } = require('../middleware/error');
const { sendBookingConfirmed, sendImageReceived } = require('./email.service');

const paginate = async (model, query, page, limit) => {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        model.findMany({ ...query, skip, take: limit }),
        model.count({ where: query.where })
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const createBooking = async (bookingBody, userId) => {
    const { hoarding_id, start_date, end_date, total_amount } = bookingBody;

    const start = new Date(start_date);
    const end = new Date(end_date);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const minStart = new Date(today);
    minStart.setDate(minStart.getDate() + 7);

    if (start < minStart) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Booking start date must be at least 7 days from today.');
    }

    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (diffDays < 7) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Minimum booking duration is 7 days.');
    }
    if (diffDays > 30) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Maximum booking duration is 30 days.');
    }

    // Prevent overlapping bookings for the same hoarding (any user)
    const conflict = await prisma.booking.findFirst({
        where: {
            track_statuses: {
                some: { hoarding_id }
            },
            start_date: { lte: end },
            end_date: { gte: start },
        },
        include: { track_statuses: true }
    });

    if (conflict) {
        throw new ApiError(
            httpStatus.BAD_REQUEST,
            'Selected hoarding is not available for the chosen dates.'
        );
    }

    const result = await prisma.$transaction(async (tx) => {
        const booking = await tx.booking.create({
            data: { user_id: userId, start_date: start, end_date: end, total_amount }
        });
        await tx.trackStatus.create({
            data: { booking_id: booking.booking_id, hoarding_id, status: 'pending' }
        });
        return booking;
    });

    // Send confirmation email (non-blocking)
    try {
        const userRecord = await prisma.users.findUnique({
            where: { user_id: userId },
            select: { email: true, username: true }
        });
        const hoarding = await prisma.hoarding.findUnique({
            where: { hoarding_id },
            include: { crossroad: { include: { location: { include: { city: true } } } }, size: true }
        });
        const location = hoarding?.crossroad
            ? `${hoarding.crossroad.crossroad_name}, ${hoarding.crossroad.location?.city?.city_name || ''}`
            : 'N/A';

        if (userRecord?.email) {
            sendBookingConfirmed(userRecord.email, {
                bookingId: result.booking_id,
                customerName: userRecord.username,
                location,
                startDate: start.toLocaleDateString('en-IN'),
                endDate: end.toLocaleDateString('en-IN'),
                amount: Number(total_amount).toLocaleString('en-IN')
            });
        }
    } catch (emailErr) {
        console.error('[Email] Booking confirmed email error:', emailErr.message);
    }

    return result;
};

const getBookings = async (userId, page = 1, limit = 10) => {
    const query = {
        where: { user_id: userId },
        include: {
            track_statuses: { include: { hoarding: { include: { crossroad: { include: { location: { include: { city: true } } } }, size: true } } } },
            payments: true, reviews: true, ad_images: { orderBy: { upload_date: 'desc' } }
        },
        orderBy: { booking_date: 'desc' }
    };
    return paginate(prisma.booking, query, page, limit);
};

const getBookingDetails = async (bookingId, userId) => {
    return prisma.booking.findFirst({
        where: { booking_id: parseInt(bookingId), user_id: userId },
        include: { track_statuses: true, payments: true, ad_images: { orderBy: { upload_date: 'desc' } }, reviews: true }
    });
};

const trackBookingStatus = async (bookingId, userId) => {
    return prisma.trackStatus.findMany({
        where: { booking_id: parseInt(bookingId), booking: { user_id: userId } },
        include: { hoarding: true }
    });
};

const cancelBooking = async (bookingId, userId) => {
    const booking = await prisma.booking.findUnique({
        where: { booking_id: parseInt(bookingId), user_id: userId }
    });

    if (!booking) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Booking not found');
    }

    const now = new Date();
    const bookingCreatedAt = new Date(booking.booking_date);
    const hoursSinceCreation = (now - bookingCreatedAt) / (1000 * 60 * 60);

    if (hoursSinceCreation > 48) {
        throw new ApiError(
            httpStatus.BAD_REQUEST,
            'Cancellations are only allowed within 48 hours of booking creation.'
        );
    }

    await prisma.trackStatus.updateMany({
        where: { booking_id: booking.booking_id },
        data: { status: 'cancelled' }
    });

    return prisma.booking.update({
        where: { booking_id: booking.booking_id },
        data: { payment_status: 'pending' }
    });
};

const createPayment = async (paymentBody, userId) => {
    return prisma.payment.create({
        data: {
            ...paymentBody,
            payment_date: new Date(),
            transaction_status: 'success'
        }
    });
};

const createReview = async (reviewBody, userId) => {
    // Validate review creation conditions
    const booking = await prisma.booking.findUnique({
        where: { booking_id: reviewBody.booking_id },
        include: {
            track_statuses: { include: { hoarding: true } }
        }
    });

    if (!booking) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Booking not found');
    }

    const trackStatus = booking.track_statuses[0];
    const hoarding = trackStatus?.hoarding;

    if (!hoarding || !hoarding.is_available) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Reviews can only be submitted for active hoardings.');
    }

    if (!trackStatus || !['active', 'completed'].includes(trackStatus.status)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Reviews can only be submitted after physical tracking is live or completed.');
    }

    return prisma.review.create({
        data: { ...reviewBody, user_id: userId, review_date: new Date() }
    });
};

const saveAdContentImage = async (bookingId, imageUrl, userId) => {
    const versionCount = await prisma.adContentImage.count({ where: { booking_id: parseInt(bookingId) } });

    // Limit uploads to maximum 2 attempts (initial + 1 retry)
    if (versionCount >= 2) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Maximum upload limit reached for this ad content. Further uploads are not permitted.');
    }

    const adImage = await prisma.adContentImage.create({
        data: {
            booking_id: parseInt(bookingId),
            image_url: imageUrl,
            version_number: versionCount + 1,
            admin_approval_status: 'pending'
        }
    });

    // Send image-received email (non-blocking)
    try {
        const booking = await prisma.booking.findUnique({
            where: { booking_id: parseInt(bookingId) },
            include: { user: { select: { email: true, username: true } } }
        });
        if (booking?.user?.email) {
            sendImageReceived(booking.user.email, {
                bookingId,
                customerName: booking.user.username
            });
        }
    } catch (emailErr) {
        console.error('[Email] Image received email error:', emailErr.message);
    }

    return adImage;
};

const getAdContentImages = async (bookingId, userId) => {
    return prisma.adContentImage.findMany({
        where: { booking_id: parseInt(bookingId), booking: { user_id: userId } },
        orderBy: { version_number: 'desc' }
    });
};

const checkAvailability = async (hoarding_id, start_date, end_date) => {
    const start = new Date(start_date);
    const end = new Date(end_date);

    const conflict = await prisma.booking.findFirst({
        where: {
            track_statuses: {
                some: { hoarding_id: parseInt(hoarding_id) }
            },
            start_date: { lte: end },
            end_date: { gte: start },
        }
    });

    return {
        available: !conflict,
        message: conflict ? 'Selected hoarding is not available for the chosen dates.' : 'Available'
    };
};

module.exports = {
    createBooking, getBookings, getBookingDetails, trackBookingStatus, cancelBooking,
    createPayment, createReview, saveAdContentImage, getAdContentImages,
    checkAvailability
};
