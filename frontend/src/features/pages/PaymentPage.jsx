import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CardElement, useStripe, useElements, Elements } from '@stripe/react-stripe-js';
import { Loader2 } from 'lucide-react';
import stripePromise from '../../utils/stripe';
import { fetchAPI } from '../../core/lib/api';

const CheckoutForm = ({ bookingDetails }) => {
    const stripe = useStripe();
    const elements = useElements();
    const navigate = useNavigate();
    
    const [error, setError] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    
    const handleSubmit = async (event) => {
        event.preventDefault();
        
        if (!stripe || !elements) {
            return;
        }

        setIsProcessing(true);
        setError(null);

        try {
            // 1. Create Payment Intent on the backend
            const intentData = await fetchAPI('/payments/create-payment-intent', {
                method: 'POST',
                body: JSON.stringify(bookingDetails)
            });

            const { clientSecret, paymentIntentId, paymentId } = intentData;

            // 2. Confirm the card payment with Stripe
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: bookingDetails.customer_name,
                        email: bookingDetails.customer_email || undefined,
                    },
                }
            });

            // 3. Handle result and update backend status
            if (result.error) {
                // Payment failed
                await fetchAPI('/payments/update-status', {
                    method: 'POST',
                    body: JSON.stringify({
                        booking_id: bookingDetails.booking_id,
                        paymentIntentId,
                        status: 'failed'
                    })
                });
                throw new Error(result.error.message);
            } else {
                // The payment succeeded!
                if (result.paymentIntent.status === 'succeeded') {
                    await fetchAPI('/payments/update-status', {
                        method: 'POST',
                        body: JSON.stringify({
                            booking_id: bookingDetails.booking_id,
                            paymentIntentId,
                            status: 'succeeded'
                        })
                    });
                    
                    // Redirect to success page
                    navigate('/booking-confirmation', { 
                        state: { 
                            bookingDetails: {
                                ...bookingDetails, 
                                paymentIntentId,
                                amount_paid: bookingDetails.amount
                            }
                        } 
                    });
                }
            }
        } catch (error) {
            setError(error.message);
        } finally {
            setIsProcessing(false);
        }
    };

    // Styling for Stripe Element
    const cardElementOptions = {
        style: {
            base: {
                fontSize: '16px',
                color: '#32325d',
                fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
                fontSmoothing: 'antialiased',
                '::placeholder': {
                    color: '#aab7c4',
                },
            },
            invalid: {
                color: '#fa755a',
                iconColor: '#fa755a',
            },
        },
    };

    return (
        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
                <CardElement options={cardElementOptions} />
            </div>
            
            {error && (
                <div className="text-red-600 bg-red-50 p-3 rounded-md text-sm font-medium">
                    {error}
                </div>
            )}
            
            <button
                type="submit"
                disabled={!stripe || isProcessing}
                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
                {isProcessing ? (
                    <>
                        <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                        Processing...
                    </>
                ) : (
                    `Pay ₹${parseInt(bookingDetails.amount).toLocaleString('en-IN')} Now`
                )}
            </button>
        </form>
    );
};

const PaymentPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // If accessed directly without booking state, redirect back
    const bookingDetails = location.state;
    
    if (!bookingDetails || !bookingDetails.booking_id) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">No Booking Found</h2>
                    <p className="text-gray-600 mb-6">Redirecting you to the home page...</p>
                    <button 
                        onClick={() => navigate('/')} 
                        className="text-blue-600 hover:text-blue-500 font-medium"
                    >
                        Go back manually
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Complete Your Payment
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Secure card payment via Stripe
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md pb-10">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    {/* Booking Summary */}
                    <div className="mb-6 pb-6 border-b border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-4 border-l-4 border-blue-500 pl-2">Booking Summary</h3>
                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Hoarding</dt>
                                <dd className="font-medium text-gray-900">{bookingDetails.hoarding_name || 'Selected Hoarding'}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Location</dt>
                                <dd className="font-medium text-gray-900 text-right w-2/3">{bookingDetails.hoarding_location}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Dates</dt>
                                <dd className="font-medium text-gray-900">{bookingDetails.booking_dates}</dd>
                            </div>
                            <div className="flex justify-between pt-3 border-t border-dashed border-gray-200 mt-3 pt-3">
                                <dt className="text-base font-medium text-gray-900">Total Amount</dt>
                                <dd className="text-base font-bold text-blue-600">₹{parseInt(bookingDetails.amount).toLocaleString('en-IN')}</dd>
                            </div>
                        </dl>
                    </div>

                    <h3 className="text-lg font-medium text-gray-900 mb-4">Payment Details</h3>
                    <Elements stripe={stripePromise}>
                        <CheckoutForm bookingDetails={bookingDetails} />
                    </Elements>
                </div>
                
                <p className="text-center text-xs text-gray-500 mt-6 flex justify-center items-center gap-1">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                    Payments are secure and encrypted.
                </p>
            </div>
        </div>
    );
};

export default PaymentPage;
