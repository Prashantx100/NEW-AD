const express = require('express');
const auth = require('../middleware/auth');
const paymentController = require('../controllers/payment.controller');

const router = express.Router();

router.post('/create-payment-intent', auth(), paymentController.createPaymentIntent);
router.post('/update-status', auth(), paymentController.updatePaymentStatus);
router.get('/booking/:booking_id', auth(), paymentController.getPaymentByBooking);

module.exports = router;
