const Joi = require('joi');

const createBooking = {
    body: Joi.object().keys({
        user_id: Joi.number().integer().optional(), // Can be inferred from token
        // hoaridng_id is not in booking table directly?
        // Wait, booking table: booking_id, user_id, start_date, end_date, total_amount, booking_date.
        // Where is the hoarding reference?
        // Ah, track_status links booking_id and hoarding_id?
        // Or maybe ad_content_image links booking_id?
        // The schema says: TRACK_STATUS(tracking_id, booking_id, hoarding_id, status)
        // So a booking is linked to a hoarding via track_status? That seems odd for a relational design.
        // Usually Booking has hoarding_id.
        // But strict schema says BOOKING(booking_id, user_id, start_date, end_date, total_amount, booking_date).
        // So I must follow that.
        // However, I need to know which hoarding is booked to create the track_status entry.
        // So the request body MUST contain hoarding_id, even if it's not stored in booking table directly.
        hoarding_id: Joi.number().integer().required(),
        start_date: Joi.date().required(),
        end_date: Joi.date().required(),
        total_amount: Joi.number().required(),
    }),
};

const createPayment = {
    body: Joi.object().keys({
        booking_id: Joi.number().integer().required(),
        transaction_id: Joi.string().required(),
        amount_paid: Joi.number().required(),
        payment_method: Joi.string().required(),
        transaction_status: Joi.string().required(),
    }),
};

const createReview = {
    body: Joi.object().keys({
        booking_id: Joi.number().integer().required(),
        rating: Joi.number().integer().min(1).max(5).required(),
        comment: Joi.string().required(),
    }),
};

module.exports = {
    createBooking,
    createPayment,
    createReview,
};
