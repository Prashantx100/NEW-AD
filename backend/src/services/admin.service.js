const prisma = require('../config/prisma');
const { sendImageApproved, sendImageRejected, sendHoardingLive, sendCampaignCompleted } = require('./email.service');

const ensureBookingPaid = async (bookingId) => {
    const booking = await prisma.booking.findUnique({
        where: { booking_id: parseInt(bookingId) },
        include: { payments: true }
    });
    const isPaid = booking && booking.payments.some((payment) => (
        payment.transaction_status === 'success' || payment.transaction_status === 'Success'
    ));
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

const MS_IN_DAY = 24 * 60 * 60 * 1000;

const toNumber = (value) => parseFloat(value || 0);

const formatCurrency = (value) => Math.round(toNumber(value) * 100) / 100;

const normalizeDateRange = (startDate, endDate) => {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

const calculateGrowthRate = (currentValue, previousValue) => {
    if (previousValue > 0) {
        return ((currentValue - previousValue) / previousValue) * 100;
    }
    return currentValue > 0 ? 100 : 0;
};

const resolveBookingStatus = (trackStatuses = []) => {
    if (!trackStatuses.length) return 'pending';
    if (trackStatuses.some((track) => track.status === 'cancelled')) return 'cancelled';
    if (trackStatuses.every((track) => track.status === 'completed')) return 'completed';
    if (trackStatuses.some((track) => track.status === 'active')) return 'active';
    return 'pending';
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
        updateData.block_remarks = null;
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

const updateBookingStatus = async (bookingId, status) => {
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

    try {
        const booking = await prisma.booking.findUnique({
            where: { booking_id: image.booking_id },
            include: {
                user: { select: { email: true, username: true } },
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
                }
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

    if (status === 'active' || status === 'completed') {
        try {
            const track = await prisma.trackStatus.findUnique({
                where: { tracking_id: parseInt(trackingId) },
                include: {
                    booking: {
                        include: {
                            user: { select: { email: true, username: true } }
                        }
                    },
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

    try {
        const fullTrack = await prisma.trackStatus.findUnique({
            where: { tracking_id: parseInt(trackingId) },
            include: {
                booking: {
                    include: { user: { select: { email: true, username: true } } }
                },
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
        });
        const booking = fullTrack?.booking;
        const location = fullTrack?.hoarding?.crossroad
            ? `${fullTrack.hoarding.crossroad.crossroad_name}, ${fullTrack.hoarding.crossroad.location?.city?.city_name || ''}`
            : 'N/A';

        if (booking?.user?.email) {
            sendHoardingLive(booking.user.email, {
                bookingId: booking.booking_id,
                customerName: booking.user.username,
                location,
                startDate: booking.start_date?.toLocaleDateString('en-IN') || 'N/A',
                endDate: booking.end_date?.toLocaleDateString('en-IN') || 'N/A'
            });
        } else {
            console.warn('[Email] Hoarding live email skipped - no user email found for booking');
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
    }

    const booking = await prisma.booking.findUnique({ where: { booking_id: bId } });
    return prisma.payment.create({
        data: {
            booking_id: bId,
            amount_paid: booking ? booking.total_amount : 0,
            payment_method: 'Manual Admin Approval',
            transaction_id: `MANUAL-${Date.now()}`,
            transaction_status: 'success'
        }
    });
};

const moveBookingToCancellation = async (bookingId) => {
    const bId = parseInt(bookingId);
    const existingPayment = await prisma.payment.findFirst({ where: { booking_id: bId } });

    await prisma.$transaction(async (tx) => {
        await tx.booking.update({
            where: { booking_id: bId },
            data: { payment_status: 'cancelled' }
        });

        await tx.trackStatus.updateMany({
            where: { booking_id: bId },
            data: { status: 'cancelled' }
        });

        if (existingPayment) {
            await tx.payment.update({
                where: { payment_id: existingPayment.payment_id },
                data: { transaction_status: 'refunded' }
            });
        }
    });

    return { booking_id: bId, payment_status: 'cancelled' };
};

const generateReport = async (startDate, endDate, adminId, reportType = 'consolidated') => {
    const { start, end } = normalizeDateRange(startDate, endDate);
    const durationDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / MS_IN_DAY) + 1);
    const prevStart = new Date(start.getTime() - (durationDays * MS_IN_DAY));
    const prevEnd = new Date(start.getTime() - 1);
    const dateFilter = { gte: start, lte: end };
    const prevDateFilter = { gte: prevStart, lte: prevEnd };

    const bookingWhere = { booking_date: dateFilter };
    const prevBookingWhere = { booking_date: prevDateFilter };

    const bookingInclude = {
        user: { select: { user_id: true, username: true, email: true, created_at: true } },
        payments: true,
        ad_images: true,
        reviews: { select: { rating: true } },
        track_statuses: {
            include: {
                hoarding: {
                    include: {
                        size: true,
                        crossroad: {
                            include: {
                                location: {
                                    include: {
                                        city: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    };

    const [currentBookings, previousBookings, newCustomers] = await Promise.all([
        prisma.booking.findMany({ where: bookingWhere, include: bookingInclude, orderBy: { booking_date: 'desc' } }),
        prisma.booking.findMany({ where: prevBookingWhere, include: { payments: true } }),
        prisma.users.count({ where: { created_at: dateFilter, role_id: 2 } })
    ]);

    const totalRevenue = formatCurrency(currentBookings.reduce((sum, booking) => sum + toNumber(booking.total_amount), 0));
    const prevTotalRevenue = formatCurrency(previousBookings.reduce((sum, booking) => sum + toNumber(booking.total_amount), 0));
    const collectedRevenue = formatCurrency(currentBookings.reduce((sum, booking) => (
        sum + booking.payments.reduce((paymentSum, payment) => (
            payment.transaction_status === 'success' ? paymentSum + toNumber(payment.amount_paid) : paymentSum
        ), 0)
    ), 0));
    const outstandingRevenue = formatCurrency(Math.max(totalRevenue - collectedRevenue, 0));
    const avgDailyRevenue = durationDays > 0 ? formatCurrency(totalRevenue / durationDays) : 0;
    const growthRate = calculateGrowthRate(totalRevenue, prevTotalRevenue);

    const bookingStatusBreakdown = { pending: 0, active: 0, completed: 0, cancelled: 0 };
    const customerSpendMap = {};
    const customerBookingMap = {};
    const cityPerformanceMap = {};
    const hoardingPerformanceMap = {};
    let pendingCreativeCount = 0;
    let approvedCreativeCount = 0;
    let rejectedCreativeCount = 0;
    let bookingsWithoutCreative = 0;
    let totalReviewScore = 0;
    let ratedBookingCount = 0;

    currentBookings.forEach((booking) => {
        const bookingAmount = toNumber(booking.total_amount);
        const bookingStatus = resolveBookingStatus(booking.track_statuses);
        bookingStatusBreakdown[bookingStatus] += 1;

        if (booking.user_id) {
            customerSpendMap[booking.user_id] = (customerSpendMap[booking.user_id] || 0) + bookingAmount;
            customerBookingMap[booking.user_id] = (customerBookingMap[booking.user_id] || 0) + 1;
        }

        const latestCreative = [...booking.ad_images]
            .sort((a, b) => new Date(b.upload_date || 0) - new Date(a.upload_date || 0))[0];

        if (!latestCreative) {
            bookingsWithoutCreative += 1;
        } else if (latestCreative.admin_approval_status === 'approved') {
            approvedCreativeCount += 1;
        } else if (latestCreative.admin_approval_status === 'rejected') {
            rejectedCreativeCount += 1;
        } else {
            pendingCreativeCount += 1;
        }

        const reviewRatings = booking.reviews
            .map((review) => review.rating)
            .filter((rating) => typeof rating === 'number');

        if (reviewRatings.length) {
            totalReviewScore += reviewRatings.reduce((sum, rating) => sum + rating, 0) / reviewRatings.length;
            ratedBookingCount += 1;
        }

        const trackCount = booking.track_statuses.length || 1;
        const bookingShare = bookingAmount / trackCount;

        booking.track_statuses.forEach((track) => {
            const hoarding = track.hoarding;
            const crossroad = hoarding?.crossroad;
            const location = crossroad?.location;
            const city = location?.city;
            const cityKey = city?.city_name || 'Unknown City';

            if (!cityPerformanceMap[cityKey]) {
                cityPerformanceMap[cityKey] = { city: cityKey, revenue: 0, bookings: 0 };
            }
            cityPerformanceMap[cityKey].revenue += bookingShare;
            cityPerformanceMap[cityKey].bookings += 1;

            const hoardingLabel = hoarding
                ? `${crossroad?.crossroad_name || 'Unknown Crossroad'} | ${hoarding.size?.name || 'Unknown Size'} | ${hoarding.side || 'n/a'}`
                : 'Unassigned Hoarding';

            if (!hoardingPerformanceMap[hoardingLabel]) {
                hoardingPerformanceMap[hoardingLabel] = {
                    name: hoardingLabel,
                    revenue: 0,
                    bookings: 0,
                    completedCampaigns: 0,
                    city: cityKey
                };
            }
            hoardingPerformanceMap[hoardingLabel].revenue += bookingShare;
            hoardingPerformanceMap[hoardingLabel].bookings += 1;
            if (track.status === 'completed') {
                hoardingPerformanceMap[hoardingLabel].completedCampaigns += 1;
            }
        });
    });

    const topCustomersList = await prisma.users.findMany({
        where: { user_id: { in: Object.keys(customerSpendMap).map(Number) } },
        select: { user_id: true, username: true }
    }).then((users) => (
        users
            .map((user) => ({
                name: user.username,
                spend: formatCurrency(customerSpendMap[user.user_id] || 0),
                bookings: customerBookingMap[user.user_id] || 0
            }))
            .sort((a, b) => b.spend - a.spend)
            .slice(0, 5)
    ));

    const topCities = Object.values(cityPerformanceMap)
        .map((entry) => ({ ...entry, revenue: formatCurrency(entry.revenue) }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

    const hoardingPerformance = Object.values(hoardingPerformanceMap)
        .map((entry) => ({ ...entry, revenue: formatCurrency(entry.revenue) }));

    const topHoardings = hoardingPerformance
        .slice()
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

    const leastPerformingHoarding = hoardingPerformance
        .slice()
        .sort((a, b) => a.revenue - b.revenue)[0] || null;

    const totalOrders = currentBookings.length;
    const averageOrderValue = totalOrders > 0 ? formatCurrency(totalRevenue / totalOrders) : 0;
    const activeCustomers = Object.keys(customerBookingMap).length;
    const repeatCustomers = Object.values(customerBookingMap).filter((count) => count > 1).length;
    const averageReviewRating = ratedBookingCount > 0 ? Math.round((totalReviewScore / ratedBookingCount) * 10) / 10 : 0;
    const cancellationRate = totalOrders > 0 ? (bookingStatusBreakdown.cancelled / totalOrders) * 100 : 0;
    const collectionRate = totalRevenue > 0 ? (collectedRevenue / totalRevenue) * 100 : 0;
    const creativeApprovalRate = totalOrders > 0 ? (approvedCreativeCount / totalOrders) * 100 : 0;

    let healthRating = 'Good';
    if (growthRate < 0 || cancellationRate > 20 || collectionRate < 70) {
        healthRating = 'Needs Attention';
    } else if (growthRate < 5 || cancellationRate > 10 || collectionRate < 85) {
        healthRating = 'Average';
    }

    const reportData = {
        meta: {
            companyName: 'Adrenaline ADS',
            reportType,
            generatedAt: new Date().toISOString(),
            period: {
                start: start.toISOString(),
                end: end.toISOString(),
                days: durationDays
            }
        },
        summary: {
            totalRevenue,
            collectedRevenue,
            outstandingRevenue,
            totalBookings: totalOrders,
            activeCustomers,
            averageReviewRating
        },
        revenue: {
            total: totalRevenue,
            collected: collectedRevenue,
            outstanding: outstandingRevenue,
            avgDaily: avgDailyRevenue,
            avgPerBooking: averageOrderValue,
            growthVsPrev: growthRate,
            previousPeriodTotal: prevTotalRevenue
        },
        customers: {
            newCount: newCustomers,
            orderingCount: activeCustomers,
            repeatCount: repeatCustomers,
            topCustomers: topCustomersList
        },
        orders: {
            total: totalOrders,
            breakdown: bookingStatusBreakdown,
            avgOrderValue: averageOrderValue
        },
        products: {
            mostOrdered: topHoardings[0]?.name || 'N/A',
            leastOrdered: leastPerformingHoarding?.name || 'N/A',
            topHoardings
        },
        locations: {
            topCities,
            totalCitiesCovered: Object.keys(cityPerformanceMap).length,
            totalHoardingsUsed: Object.keys(hoardingPerformanceMap).length
        },
        creatives: {
            approved: approvedCreativeCount,
            pending: pendingCreativeCount,
            rejected: rejectedCreativeCount,
            missing: bookingsWithoutCreative,
            approvalRate: creativeApprovalRate
        },
        healthSummary: {
            growthRate,
            cancellationRate,
            collectionRate,
            rating: healthRating,
            attentionPoints: [
                outstandingRevenue > 0 ? `${outstandingRevenue.toFixed(2)} remains uncollected` : null,
                pendingCreativeCount > 0 ? `${pendingCreativeCount} campaign creatives still need review` : null,
                bookingsWithoutCreative > 0 ? `${bookingsWithoutCreative} bookings have no uploaded creative` : null
            ].filter(Boolean)
        }
    };

    return reportData;
};

module.exports = {
    getUsers,
    updateUserStatus,
    getBookings,
    updateBookingStatus,
    getPendingAdContent,
    approveAdContent,
    rejectAdContent,
    getPayments,
    updateTrackStatus,
    uploadTrackStatusImage,
    markPaymentSuccess,
    moveBookingToCancellation,
    generateReport
};
