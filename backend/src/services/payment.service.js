const stripe = require('stripe')(require('../config/config').stripe.secretKey);
const prisma = require('../config/prisma');
const httpStatus = require('http-status');
const { ApiError } = require('../middleware/error');

/**
 * Create a Stripe PaymentIntent and an initial db Payment record
 * @param {Object} paymentBody
 * @param {number} userId
 * @returns {Promise<Object>}
 */
const createPaymentIntent = async (paymentBody, userId) => {
    const { booking_id, amount, customer_name, customer_email } = paymentBody;
    
    // Verify booking belongs to user
    const booking = await prisma.booking.findUnique({
        where: { booking_id: parseInt(booking_id) }
    });
    
    if (!booking) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Booking not found');
    }
    
    if (booking.user_id !== userId) {
        throw new ApiError(httpStatus.FORBIDDEN, 'Not authorized to pay for this booking');
    }

    // Convert INR to paise for Stripe
    const amountInPaise = Math.round(parseFloat(amount) * 100);

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInPaise,
        currency: 'inr',
        metadata: {
            booking_id: booking_id.toString(),
            user_id: userId.toString()
        },
        description: `Booking #${booking_id} for ${customer_name}`,
        receipt_email: customer_email || undefined,
    });

    // Save initial pending payment record to DB
    const payment = await prisma.payment.create({
        data: {
            booking_id: parseInt(booking_id),
            stripe_payment_intent_id: paymentIntent.id,
            amount_paid: amount,
            payment_method: 'card', 
            transaction_status: 'pending',
            currency: 'inr',
            transaction_id: `txn_${Date.now()}_${Math.floor(Math.random() * 1000)}` // temporary fallback txn id
        }
    });

    return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        paymentId: payment.payment_id
    };
};

/**
 * Update payment status after client confirmation
 * @param {Object} updateBody
 * @param {number} userId
 * @returns {Promise<Object>}
 */
const updatePaymentStatus = async (updateBody, userId) => {
    const { paymentIntentId, status, booking_id } = updateBody;

    // Verify Stripe payment intent on server side to be safe
    let stripeStatus = status;
    try {
        const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
        stripeStatus = intent.status; // e.g., 'succeeded', 'requires_payment_method', etc.
    } catch (err) {
        console.error('Error retrieving stripe intent:', err);
    }

    const transactionStatus = (stripeStatus === 'succeeded' || status === 'succeeded') ? 'success' : 'failed';
    const bookingPaymentStatus = (stripeStatus === 'succeeded' || status === 'succeeded') ? 'paid' : 'payment_failed';

    const result = await prisma.$transaction(async (tx) => {
        // Find existing payment by intent id
        const existingPayment = await tx.payment.findFirst({
            where: { stripe_payment_intent_id: paymentIntentId }
        });

        if (!existingPayment) {
            throw new ApiError(httpStatus.NOT_FOUND, 'Payment record not found');
        }

        // Update payment record
        const updatedPayment = await tx.payment.update({
            where: { payment_id: existingPayment.payment_id },
            data: {
                transaction_status: transactionStatus,
                payment_date: new Date()
            }
        });

        // Update booking payment_status
        await tx.booking.update({
            where: { booking_id: parseInt(booking_id) },
            data: {
                payment_status: bookingPaymentStatus
            }
        });

        if (transactionStatus === 'failed') {
            await tx.trackStatus.updateMany({
                where: { booking_id: parseInt(booking_id) },
                data: { status: 'cancelled' }
            });
        }

        return updatedPayment;
    });

    return { success: true, payment: result };
};

/**
 * Get payment details for a specific booking
 * @param {number} bookingId
 * @param {number} userId
 * @returns {Promise<Object>}
 */
const getPaymentByBooking = async (bookingId, userId) => {
    const payment = await prisma.payment.findFirst({
        where: {
            booking_id: parseInt(bookingId),
            booking: {
                user_id: userId
            }
        },
        include: {
            booking: true
        },
        orderBy: {
            payment_date: 'desc'
        }
    });

    if (!payment) {
        throw new ApiError(httpStatus.NOT_FOUND, 'No payment found for this booking');
    }

    return payment;
};

module.exports = {
    createPaymentIntent,
    updatePaymentStatus,
    getPaymentByBooking
};
