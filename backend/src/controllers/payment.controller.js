const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { paymentService } = require('../services');

const createPaymentIntent = catchAsync(async (req, res) => {
    const paymentData = await paymentService.createPaymentIntent(req.body, req.user.sub);
    res.status(httpStatus.CREATED).send({ 
        success: true, 
        message: 'Payment intent created', 
        data: paymentData 
    });
});

const updatePaymentStatus = catchAsync(async (req, res) => {
    const result = await paymentService.updatePaymentStatus(req.body, req.user.sub);
    res.send({ 
        success: true, 
        message: 'Payment status updated', 
        data: result 
    });
});

const getPaymentByBooking = catchAsync(async (req, res) => {
    const payment = await paymentService.getPaymentByBooking(req.params.booking_id, req.user.sub);
    res.send({ 
        success: true, 
        message: 'Payment fetched successfully', 
        data: payment 
    });
});

module.exports = {
    createPaymentIntent,
    updatePaymentStatus,
    getPaymentByBooking
};
