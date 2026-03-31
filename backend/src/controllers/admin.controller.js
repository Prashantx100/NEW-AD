const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { adminService, dataService } = require('../services'); // dataService handles hoarding changes
const { executeBackup } = require('../services/backup/backupService');
const getPaginationParams = (req, defaultLimit = 100) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || defaultLimit;
    return { page, limit };
};

const getUsers = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req, 100);
    const result = await adminService.getUsers(page, limit);
    res.send({ success: true, message: 'Users fetched', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const updateUserStatus = catchAsync(async (req, res) => {
    const user = await adminService.updateUserStatus(req.params.id, req.body.is_active, req.body.block_remarks);
    res.send({ success: true, message: 'User status updated', data: user });
});

const getBookings = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req, 100);
    const result = await adminService.getBookings(page, limit);
    res.send({ success: true, message: 'Bookings fetched', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const updateBookingStatus = catchAsync(async (req, res) => {
    await adminService.updateBookingStatus(req.params.id, req.body.status);
    res.send({ success: true, message: 'Booking status updated', data: {} });
});

// Hoarding management handled by dataService
const createHoarding = catchAsync(async (req, res) => {
    const { size_id, crossroad_id, side, rate, is_available } = req.body;
    const data = {};
    if (size_id !== undefined) data.size_id = parseInt(size_id);
    if (crossroad_id !== undefined) data.crossroad_id = parseInt(crossroad_id);
    if (side !== undefined) data.side = side;
    if (rate !== undefined) data.rate = parseFloat(rate);
    if (is_available !== undefined) {
        data.is_available = is_available === 'true' || is_available === true;
    }
    if (req.file) {
        data.image_url = req.file.path || req.file.secure_url || req.file.url;
    }
    
    const hoarding = await dataService.createHoarding(data);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Hoarding created', data: hoarding });
});
const updateHoarding = catchAsync(async (req, res) => {
    // Only allow fields that actually exist on the Hoarding model
    const prisma = require('../config/prisma');
    const hoardingId = parseInt(req.params.id);

    const { size_id, crossroad_id, side, rate, is_available } = req.body;

    const data = {};
    if (size_id !== undefined) data.size_id = parseInt(size_id);
    if (crossroad_id !== undefined) data.crossroad_id = parseInt(crossroad_id);
    if (side !== undefined) data.side = side;
    if (rate !== undefined) data.rate = parseFloat(rate);
    if (is_available !== undefined) {
        data.is_available = is_available === 'true' || is_available === true;
    }

    if (req.file) {
        data.image_url = req.file.path || req.file.secure_url || req.file.url;
    }

    try {
        const hoarding = await prisma.hoarding.update({
            where: { hoarding_id: hoardingId },
            data
        });
        res.status(200).json({ success: true, message: 'Hoarding updated successfully', data: hoarding });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Failed to update hoarding' });
    }
});
const deleteHoarding = catchAsync(async (req, res) => {
    await dataService.deleteHoarding(req.params.id);
    res.send({ success: true, message: 'Hoarding deleted', data: {} });
});

const getPendingAdContent = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const result = await adminService.getPendingAdContent(page, limit);
    res.send({ success: true, message: 'Pending ad content fetched', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const approveAdContent = catchAsync(async (req, res) => {
    const img = await adminService.approveAdContent(req.params.id, req.user.sub);
    res.send({ success: true, message: 'Ad content approved', data: img });
});

const rejectAdContent = catchAsync(async (req, res) => {
    const img = await adminService.rejectAdContent(req.params.id, req.user.sub, req.body.reason);
    res.send({ success: true, message: 'Ad content rejected', data: img });
});

const getPayments = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const result = await adminService.getPayments(page, limit);
    res.send({ success: true, message: 'Payments fetched', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const updateTrackStatus = catchAsync(async (req, res) => {
    const status = await adminService.updateTrackStatus(req.params.id, req.body.status);
    res.send({ success: true, message: 'Track status updated', data: status });
});

const uploadHoardingImage = catchAsync(async (req, res) => {
    const { id } = req.params;
    if (!req.file) {
        return res.status(httpStatus.BAD_REQUEST).send({ success: false, message: 'Please upload an image' });
    }
    // Cloudinary provides path (secure_url); fallback to url if needed
    const imageUrl = req.file.path || req.file.secure_url || req.file.url;
    if (!imageUrl) {
        return res.status(httpStatus.BAD_REQUEST).send({ success: false, message: 'Failed to get image URL from upload' });
    }
    const prisma = require('../config/prisma');
    try {
        const updatedHoarding = await prisma.hoarding.update({
            where: { hoarding_id: parseInt(id) },
            data: { image_url: imageUrl }
        });
        res.send({ success: true, message: 'Hoarding image uploaded successfully', data: updatedHoarding });
    } catch (dbErr) {
        if (dbErr.code === '42703' || (dbErr.message && dbErr.message.includes('image_url'))) {
            return res.status(500).send({ success: false, message: 'Database missing image_url column. Run: npm run db:add-image-column in backend folder' });
        }
        throw dbErr;
    }
});

const uploadTrackStatusImage = catchAsync(async (req, res) => {
    const { id } = req.params;
    const imageUrl = req.file.path; // Set by Cloudinary multer
    const trackStatus = await adminService.uploadTrackStatusImage(id, imageUrl);
    res.status(httpStatus.OK).json(trackStatus);
});

const markPaymentSuccess = catchAsync(async (req, res) => {
    try {
        const payment = await adminService.markPaymentSuccess(req.params.id);
        res.status(httpStatus.OK).json({ success: true, message: 'Payment updated', data: payment });
    } catch (error) {
        throw error; // Let catchAsync handle it
    }
});

/**
 * Triggers a manual full database backup
 */
const triggerManualBackup = catchAsync(async (req, res) => {
    // Start background backup process to avoid blocking the HTTP request
    executeBackup('manual').catch(err => {
    });

    res.status(httpStatus.ACCEPTED).send({
        status: 'accepted',
        message: 'Backup process has been started in the background. Check logs for completion status.'
    });
});

const getReportHistory = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req, 10);
    const result = await adminService.getReportHistory(page, limit);
    res.send({ success: true, message: 'Report history fetched', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const generateReport = catchAsync(async (req, res) => {
    const { startDate, endDate, statusFilter } = req.query;

    if (!startDate || !endDate) {
        return res.status(httpStatus.BAD_REQUEST).send({ success: false, message: 'startDate and endDate are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start) || isNaN(end)) {
        return res.status(httpStatus.BAD_REQUEST).send({ success: false, message: 'Invalid date format' });
    }
    if (start > end) {
        return res.status(httpStatus.BAD_REQUEST).send({ success: false, message: 'Start date must be before end date' });
    }

    const report = await adminService.generateReport(startDate, endDate, req.user.sub, statusFilter || null);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Report generated successfully', data: report });
});

const getReportById = catchAsync(async (req, res) => {
    const report = await adminService.getReportById(req.params.id);
    if (!report) {
        return res.status(httpStatus.NOT_FOUND).send({ success: false, message: 'Report not found' });
    }
    res.send({ success: true, message: 'Report fetched', data: report });
});

const markReportDownloaded = catchAsync(async (req, res) => {
    await adminService.markReportDownloaded(req.params.id);
    res.send({ success: true, message: 'Report marked as downloaded' });
});

module.exports = {
    getUsers, updateUserStatus,
    getBookings, updateBookingStatus,
    createHoarding, updateHoarding, deleteHoarding, uploadHoardingImage,
    getPendingAdContent, approveAdContent, rejectAdContent,
    getPayments, updateTrackStatus, uploadTrackStatusImage,
    markPaymentSuccess, triggerManualBackup,
    getReportHistory, generateReport, getReportById, markReportDownloaded
};
