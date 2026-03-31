const express = require('express');
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/admin');
const adminController = require('../controllers/admin.controller');
const { upload } = require('../utils/helpers');

const router = express.Router();

router.use(auth());
router.use(isAdmin);

router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);

// Backup API
router.post('/backup-now', adminController.triggerManualBackup);

router.get('/bookings', adminController.getBookings);
router.patch('/bookings/:id/status', adminController.updateBookingStatus);
router.patch('/bookings/:id/payment-success', adminController.markPaymentSuccess);

router.post('/hoardings', upload.single('image'), adminController.createHoarding);
router.put('/hoardings/:id', upload.single('image'), adminController.updateHoarding);
router.delete('/hoardings/:id', adminController.deleteHoarding);
router.post('/hoardings/:id/upload-image', upload.single('image'), adminController.uploadHoardingImage);

router.get('/ad-content', adminController.getPendingAdContent);
router.patch('/ad-content/:id/approve', adminController.approveAdContent);
router.patch('/ad-content/:id/reject', adminController.rejectAdContent);

router.get('/payments', adminController.getPayments);

router.patch('/track-status/:id', adminController.updateTrackStatus);
router.post('/track-status/:id/upload', upload.single('image'), adminController.uploadTrackStatusImage);

// Report API
const rateLimit = require('express-rate-limit');
const reportRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 1,
    message: { success: false, message: 'Too many reports generated. Please wait a minute.' },
    keyGenerator: (req) => req.user.sub
});

router.get('/reports/history', adminController.getReportHistory);
router.get('/reports/generate', reportRateLimiter, adminController.generateReport);
router.get('/reports/:id', adminController.getReportById);
router.patch('/reports/:id/downloaded', adminController.markReportDownloaded);

module.exports = router;
