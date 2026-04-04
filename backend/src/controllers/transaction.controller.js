const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { transactionService } = require('../services');
const { ApiError } = require('../middleware/error'); // Import ApiError

const getPaginationParams = (req) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    return { page, limit };
};

const createBooking = catchAsync(async (req, res) => {
    let { hoarding_id, start_date, end_date, total_amount } = req.body;
    if (!hoarding_id || !start_date || !end_date || !total_amount) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Missing required fields: hoarding_id, start_date, end_date, total_amount');
    }

    hoarding_id = parseInt(hoarding_id, 10);
    total_amount = parseFloat(total_amount);

    if (isNaN(hoarding_id) || isNaN(total_amount)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid data types for hoarding_id or total_amount');
    }

    const bookingBody = { hoarding_id, start_date, end_date, total_amount };
    const booking = await transactionService.createBooking(bookingBody, req.user.sub);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Booking created', data: booking });
});

const getBookings = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const result = await transactionService.getBookings(req.user.sub, page, limit);
    res.send({ success: true, message: 'Bookings fetched', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const getBookingDetails = catchAsync(async (req, res) => {
    const booking = await transactionService.getBookingDetails(req.params.id, req.user.sub);
    if (!booking) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Booking not found');
    }
    res.send({ success: true, message: 'Booking details', data: booking });
});

const trackBookingStatus = catchAsync(async (req, res) => {
    const status = await transactionService.trackBookingStatus(req.params.id, req.user.sub);
    res.send({ success: true, message: 'Booking tracking status', data: status });
});


const createPayment = catchAsync(async (req, res) => {
    const payment = await transactionService.createPayment(req.body, req.user.sub);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Payment recorded', data: payment });
});

const createReview = catchAsync(async (req, res) => {
    const review = await transactionService.createReview(req.body, req.user.sub);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Review submitted', data: review });
});

const uploadAdContent = catchAsync(async (req, res) => {
    const { booking_id } = req.body;
    if (!req.file) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Please upload an image file');
    }
    const imageUrl = req.file.path; // Cloudinary assigns the URL to path
    const adImage = await transactionService.saveAdContentImage(booking_id, imageUrl, req.user.sub);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Ad content uploaded', data: adImage });
});

const getAdContentImages = catchAsync(async (req, res) => {
    const images = await transactionService.getAdContentImages(req.params.booking_id, req.user.sub);
    res.send({ success: true, message: 'Ad content fetched', data: images });
});

const checkAvailability = catchAsync(async (req, res) => {
    const { hoarding_id, start_date, end_date } = req.query;
    if (!hoarding_id || !start_date || !end_date) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Missing required query parameters: hoarding_id, start_date, end_date');
    }
    const result = await transactionService.checkAvailability(hoarding_id, start_date, end_date);
    res.send({ success: true, data: result });
});

const getAvailabilityOverview = catchAsync(async (req, res) => {
    const { start_date, end_date } = req.query;
    if (!start_date || !end_date) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Missing required query parameters: start_date, end_date');
    }
    const unavailableHoardingIds = await transactionService.getUnavailableHoardingIds(start_date, end_date);
    res.send({ success: true, data: { unavailableHoardingIds } });
});

module.exports = {
    createBooking, getBookings, getBookingDetails, trackBookingStatus,
    createPayment, createReview, uploadAdContent, getAdContentImages,
    checkAvailability, getAvailabilityOverview
};
