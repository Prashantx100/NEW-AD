const express = require('express');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const transactionController = require('../controllers/transaction.controller');
const upload = require('../utils/fileUpload');

const router = express.Router();

router.get('/availability-check', auth(), transactionController.checkAvailability);
router.post('/bookings', auth(), transactionController.createBooking);
router.get('/bookings', auth(), transactionController.getBookings);
router.get('/bookings/:id', auth(), transactionController.getBookingDetails);
router.get('/bookings/:id/track', auth(), transactionController.trackBookingStatus);
router.put('/bookings/:id/cancel', auth(), transactionController.cancelBooking);

router.post('/ad-content/upload', auth(), upload.single('image'), transactionController.uploadAdContent);
router.get('/ad-content/:booking_id', auth(), transactionController.getAdContentImages);

router.post('/payments', auth(), transactionController.createPayment);
router.post('/reviews', auth(), transactionController.createReview);

module.exports = router;
