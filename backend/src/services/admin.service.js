const prisma = require('../config/prisma');
const { sendImageApproved, sendImageRejected, sendHoardingLive, sendCampaignCompleted } = require('./email.service');

const ensureBookingPaid = async (bookingId) => {
    const booking = await prisma.booking.findUnique({
        where: { booking_id: parseInt(bookingId) },
        include: { payments: true }
    });
    const isPaid = booking && booking.payments.some(p => p.transaction_status === 'success' || p.transaction_status === 'Success');
    if (!isPaid) {

    }
};

const paginate = async (model, query, page, limit) => {
    const skip = (page - 1) * limit;
    const countArgs = query.where != null ? { where: query.where } : {};
    const [data, total] = await Promise.all([
        model.findMany({ ...query, skip, take: limit }),
        model.count(countArgs)
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const getUsers = async (page = 1, limit = 100) => {
    return paginate(prisma.users, {
        select: {
            user_id: true,
            username: true,
            email: true,
            phone_number: true,
            is_active: true,
            block_remarks: true,
            created_at: true,
            role_id: true,
            role: { select: { name: true } }
        },
        orderBy: { created_at: 'desc' }
    }, page, limit);
};

const updateUserStatus = async (userId, isActive, blockRemarks) => {
    const activeBool = isActive === true || isActive === 'true';
    const updateData = { is_active: activeBool };
    if (!activeBool && blockRemarks) {
        updateData.block_remarks = blockRemarks;
    } else if (activeBool) {
        updateData.block_remarks = null; // Clear remarks if re-activating
    }

    try {
        const updated = await prisma.users.update({
            where: { user_id: parseInt(userId) },
            data: updateData,
            select: { user_id: true, username: true, is_active: true, block_remarks: true }
        });

        return updated;
    } catch (err) {

        throw err;
    }
};

const getBookings = async (page = 1, limit = 100) => {
    const query = {
        include: {
            user: { select: { user_id: true, username: true, email: true } },
            payments: true,
            track_statuses: {
                include: {
                    hoarding: {
                        include: {
                            crossroad: {
                                include: {
                                    location: { include: { city: true } }
                                }
                            }
                        }
                    }
                }
            },
            ad_images: { orderBy: { upload_date: 'desc' } }
        },
        orderBy: { booking_date: 'desc' }
    };
    return paginate(prisma.booking, query, page, limit);
};

// No booking status field exists in pdf, tracking status does. Payments have status.
// Wait, the PDF says: "PATCH /api/admin/bookings/:id/status Update booking status"
// Booking doesn't have status field?
// PDF schema: BOOKING: booking_id, user_id, start_date, end_date, total_amount, booking_date
// TRACK_STATUS: tracking_id, booking_id, hoarding_id, status** ('pending', 'active', 'completed', 'cancelled')
// Update booking status might mean track_status. Let's update track_status or add a generic status to booking.
// But schema is strictly defined. I will update all track_statuses for that booking.

const updateBookingStatus = async (bookingId, status) => {
    // Assuming status modifies all track_statuses under this booking
    return prisma.trackStatus.updateMany({
        where: { booking_id: parseInt(bookingId) },
        data: { status }
    });
};

const getPendingAdContent = async (page = 1, limit = 10) => {
    const query = {
        where: { admin_approval_status: 'pending' },
        include: { booking: { include: { user: { select: { username: true, email: true } } } } },
        orderBy: { upload_date: 'asc' }
    };
    return paginate(prisma.adContentImage, query, page, limit);
};

const approveAdContent = async (imageId, adminId) => {
    const image = await prisma.adContentImage.findUnique({ where: { image_id: parseInt(imageId) } });
    if (image) await ensureBookingPaid(image.booking_id);

    const updated = await prisma.adContentImage.update({
        where: { image_id: parseInt(imageId) },
        data: { admin_approval_status: 'approved', admin_id_reviewer: adminId }
    });

    // Send image-approved email (non-blocking)
    try {
        const booking = await prisma.booking.findUnique({
            where: { booking_id: image.booking_id },
            include: {
                user: { select: { email: true, username: true } },
                track_statuses: { include: { hoarding: { include: { crossroad: { include: { location: { include: { city: true } } } } } } } }
            }
        });
        const ts = booking?.track_statuses?.[0];
        const location = ts?.hoarding?.crossroad
            ? `${ts.hoarding.crossroad.crossroad_name}, ${ts.hoarding.crossroad.location?.city?.city_name || ''}`
            : 'N/A';
        if (booking?.user?.email) {
            sendImageApproved(booking.user.email, {
                bookingId: image.booking_id,
                customerName: booking.user.username,
                location,
                startDate: booking.start_date?.toLocaleDateString('en-IN') || 'N/A'
            });
        }
    } catch (emailErr) {
        console.error('[Email] Image approved email error:', emailErr.message);
    }

    return updated;
};

const rejectAdContent = async (imageId, adminId, reason) => {
    const image = await prisma.adContentImage.findUnique({ where: { image_id: parseInt(imageId) } });
    if (image) await ensureBookingPaid(image.booking_id);

    const updated = await prisma.adContentImage.update({
        where: { image_id: parseInt(imageId) },
        data: { admin_approval_status: 'rejected', admin_id_reviewer: adminId, rejection_reason: reason }
    });

    // Send image-rejected email (non-blocking)
    try {
        const booking = await prisma.booking.findUnique({
            where: { booking_id: image.booking_id },
            include: { user: { select: { email: true, username: true } } }
        });
        if (booking?.user?.email) {
            sendImageRejected(booking.user.email, {
                bookingId: image.booking_id,
                customerName: booking.user.username,
                rejectionReason: reason
            });
        }
    } catch (emailErr) {
        console.error('[Email] Image rejected email error:', emailErr.message);
    }

    return updated;
};

const getPayments = async (page = 1, limit = 10) => {
    const query = {
        include: { booking: { include: { user: { select: { username: true, email: true } } } } },
        orderBy: { payment_date: 'desc' }
    };
    return paginate(prisma.payment, query, page, limit);
};

const updateTrackStatus = async (trackingId, status) => {
    const updated = await prisma.trackStatus.update({
        where: { tracking_id: parseInt(trackingId) },
        data: { status }
    });

    // Send emails based on new status (non-blocking)
    if (status === 'active' || status === 'completed') {
        try {
            const track = await prisma.trackStatus.findUnique({
                where: { tracking_id: parseInt(trackingId) },
                include: {
                    booking: {
                        include: {
                            user: { select: { email: true, username: true } },
                        }
                    },
                    hoarding: { include: { crossroad: { include: { location: { include: { city: true } } } } } }
                }
            });
            const booking = track?.booking;
            const location = track?.hoarding?.crossroad
                ? `${track.hoarding.crossroad.crossroad_name}, ${track.hoarding.crossroad.location?.city?.city_name || ''}`
                : 'N/A';

            if (booking?.user?.email) {
                const emailData = {
                    bookingId: booking.booking_id,
                    customerName: booking.user.username,
                    location,
                    startDate: booking.start_date?.toLocaleDateString('en-IN') || 'N/A',
                    endDate: booking.end_date?.toLocaleDateString('en-IN') || 'N/A',
                    amount: Number(booking.total_amount).toLocaleString('en-IN')
                };
                if (status === 'active') sendHoardingLive(booking.user.email, emailData);
                if (status === 'completed') sendCampaignCompleted(booking.user.email, emailData);
            }
        } catch (emailErr) {
            console.error('[Email] Track status email error:', emailErr.message);
        }
    }

    return updated;
};

const uploadTrackStatusImage = async (trackingId, imageUrl) => {
    const track = await prisma.trackStatus.findUnique({ where: { tracking_id: parseInt(trackingId) } });
    if (track) await ensureBookingPaid(track.booking_id);

    await prisma.trackStatus.update({
        where: { tracking_id: parseInt(trackingId) },
        data: { live_image_url: imageUrl, status: 'active' }
    });

    // Send hoarding-live email (non-blocking)
    try {
        console.log(`[Email] Fetching booking data for track #${trackingId} to send Hoarding Live email...`);
        const fullTrack = await prisma.trackStatus.findUnique({
            where: { tracking_id: parseInt(trackingId) },
            include: {
                booking: {
                    include: { user: { select: { email: true, username: true } } }
                },
                hoarding: { include: { crossroad: { include: { location: { include: { city: true } } } } } }
            }
        });
        const booking = fullTrack?.booking;
        const location = fullTrack?.hoarding?.crossroad
            ? `${fullTrack.hoarding.crossroad.crossroad_name}, ${fullTrack.hoarding.crossroad.location?.city?.city_name || ''}`
            : 'N/A';

        console.log(`[Email] Booking user email: ${booking?.user?.email || 'NOT FOUND'}`);

        if (booking?.user?.email) {
            sendHoardingLive(booking.user.email, {
                bookingId: booking.booking_id,
                customerName: booking.user.username,
                location,
                startDate: booking.start_date?.toLocaleDateString('en-IN') || 'N/A',
                endDate: booking.end_date?.toLocaleDateString('en-IN') || 'N/A'
            });
        } else {
            console.warn('[Email] Hoarding live email skipped — no user email found for booking');
        }
    } catch (emailErr) {
        console.error('[Email] Hoarding live email error:', emailErr.message, emailErr.stack);
    }

    return { tracking_id: parseInt(trackingId), status: 'active', live_image_url: imageUrl };
};

const markPaymentSuccess = async (bookingId) => {
    const bId = parseInt(bookingId);
    const existingPayment = await prisma.payment.findFirst({ where: { booking_id: bId } });
    if (existingPayment) {
        return prisma.payment.update({
            where: { payment_id: existingPayment.payment_id },
            data: { transaction_status: 'success' }
        });
    } else {
        const booking = await prisma.booking.findUnique({ where: { booking_id: bId } });
        return prisma.payment.create({
            data: {
                booking_id: bId,
                amount_paid: booking ? booking.total_amount : 0,
                payment_method: 'Manual Admin Approval',
                transaction_id: 'MANUAL-' + Date.now().toString(),
                transaction_status: 'success'
            }
        });
    }
};

const getReportHistory = async (page = 1, limit = 10) => {
    return paginate(prisma.report, {
        orderBy: { generatedAt: 'desc' },
        include: { generator: { select: { username: true } } }
    }, page, limit);
};

const generateReport = async (startDate, endDate, adminId, statusFilter = null) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const msInDay = 24 * 60 * 60 * 1000;
    const durationDays = Math.round((end - start) / msInDay) + 1;

    const prevStart = new Date(start.getTime() - (durationDays * msInDay));
    const prevEnd = new Date(start.getTime() - msInDay); // day before current start
    prevEnd.setHours(23, 59, 59, 999);

    const dateFilter = { gte: start, lte: end };
    const prevDateFilter = { gte: prevStart, lte: prevEnd };

    // Build booking where clause — apply statusFilter if provided
    const bookingWhere = { booking_date: dateFilter };
    if (statusFilter && statusFilter !== 'all') {
        bookingWhere.track_statuses = { some: { status: statusFilter } };
    }

    // Revenue
    const revenueCurrent = await prisma.booking.aggregate({
        _sum: { total_amount: true },
        where: bookingWhere
    });
    const revenuePrev = await prisma.booking.aggregate({
        _sum: { total_amount: true },
        where: { booking_date: prevDateFilter }
    });

    const totalRevenue = parseFloat(revenueCurrent._sum.total_amount || 0);
    const prevTotalRevenue = parseFloat(revenuePrev._sum.total_amount || 0);
    const avgDailyRevenue = totalRevenue / durationDays;

    const completedBookings = await prisma.booking.findMany({
        where: bookingWhere,
        include: { track_statuses: { include: { hoarding: { include: { crossroad: true, size: true } } } } }
    });

    const hoardingRevenueMap = {};
    completedBookings.forEach(b => {
        b.track_statuses.forEach(ts => {
            if (ts.hoarding) {
                const h = ts.hoarding;
                const name = `${h.crossroad?.crossroad_name || 'Unknown'} - ${h.size?.name || 'UnknownSize'}`;
                if (!hoardingRevenueMap[name]) hoardingRevenueMap[name] = 0;
                hoardingRevenueMap[name] += parseFloat(h.rate || 0);
            }
        });
    });

    const topProducts = Object.entries(hoardingRevenueMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, revenue]) => ({ name, revenue }));

    // Customers
    const newCustomers = await prisma.users.count({
        where: { created_at: dateFilter, role_id: 2 } // 2 = customer
    });

    const returningCustomers = await prisma.booking.groupBy({
        by: ['user_id'],
        where: { booking_date: dateFilter }
    });

    const customerSpendMap = {};
    completedBookings.forEach(b => {
        if (b.user_id) {
            if (!customerSpendMap[b.user_id]) customerSpendMap[b.user_id] = 0;
            customerSpendMap[b.user_id] += parseFloat(b.total_amount || 0);
        }
    });

    const topCustomerIds = Object.keys(customerSpendMap).sort((a, b) => customerSpendMap[b] - customerSpendMap[a]).slice(0, 5);
    const topUsers = await prisma.users.findMany({
        where: { user_id: { in: topCustomerIds.map(Number) } },
        select: { user_id: true, username: true }
    });
    const topCustomersList = topUsers.map(u => ({
        name: u.username,
        spend: customerSpendMap[u.user_id]
    })).sort((a, b) => b.spend - a.spend);

    // Orders
    const totalOrders = completedBookings.length;
    let pendingCount = 0, completedCount = 0, cancelledCount = 0;

    completedBookings.forEach(b => {
        const hasCompleted = b.track_statuses.some(ts => ts.status === 'completed');
        const hasCancelled = b.track_statuses.some(ts => ts.status === 'cancelled');
        if (hasCancelled) cancelledCount++;
        else if (hasCompleted) completedCount++;
        else pendingCount++;
    });

    const averageOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;

    // Health Summary
    let growthRate = 0;
    if (prevTotalRevenue > 0) {
        growthRate = ((totalRevenue - prevTotalRevenue) / prevTotalRevenue) * 100;
    } else if (totalRevenue > 0) {
        growthRate = 100;
    }

    const cancellationRate = totalOrders > 0 ? (cancelledCount / totalOrders) * 100 : 0;

    let healthRating = '🟢 Good';
    if (growthRate < 0 || cancellationRate > 20) healthRating = '🔴 Needs Attention';
    else if (growthRate < 5 || cancellationRate > 10) healthRating = '🟡 Average';

    const reportData = {
        revenue: {
            total: totalRevenue,
            avgDaily: avgDailyRevenue,
            topProducts,
            growthVsPrev: growthRate
        },
        customers: {
            newCount: newCustomers,
            orderingCount: returningCustomers.length,
            topCustomers: topCustomersList
        },
        orders: {
            total: totalOrders,
            breakdown: { completed: completedCount, pending: pendingCount, cancelled: cancelledCount },
            avgOrderValue: averageOrderValue
        },
        products: {
            mostOrdered: topProducts.length > 0 ? topProducts[0].name : 'N/A',
            leastOrdered: topProducts.length > 0 ? Object.entries(hoardingRevenueMap).sort((a, b) => a[1] - b[1])[0][0] : 'N/A'
        },
        healthSummary: {
            growthRate,
            cancellationRate,
            rating: healthRating
        }
    };

    const report = await prisma.report.create({
        data: {
            generatedBy: parseInt(adminId),
            startDate: start,
            endDate: end,
            reportData: reportData
        }
    });

    return report;
};

const getReportById = async (reportId) => {
    return prisma.report.findUnique({
        where: { id: parseInt(reportId) },
        include: { generator: { select: { username: true } } }
    });
};

const markReportDownloaded = async (reportId) => {
    return prisma.report.update({
        where: { id: parseInt(reportId) },
        data: { downloadedAt: new Date() }
    });
};

module.exports = {
    getUsers, updateUserStatus,
    getBookings, updateBookingStatus,
    getPendingAdContent, approveAdContent, rejectAdContent,
    getPayments, updateTrackStatus, uploadTrackStatusImage,
    markPaymentSuccess,
    getReportHistory, generateReport, getReportById, markReportDownloaded
};
