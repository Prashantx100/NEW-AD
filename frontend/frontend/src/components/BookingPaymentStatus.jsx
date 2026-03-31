import React from 'react';
import { AlertCircle, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BookingPaymentStatus = ({ 
    status, 
    bookingDetails, // Need this if user wants to retry payment
    onRetryClick 
}) => {
    const navigate = useNavigate();

    // Normalizing status case
    const normalizedStatus = status?.toLowerCase() || 'pending';

    const handleRetry = () => {
        if (onRetryClick) {
            onRetryClick();
            return;
        }
        
        // Default retry action: navigate to payment page with details
        if (bookingDetails) {
            navigate('/payment', { state: bookingDetails });
        }
    };

    if (normalizedStatus === 'paid' || normalizedStatus === 'succeeded' || normalizedStatus === 'success' || normalizedStatus === 'completed') {
        return (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-green-50 text-green-700 border border-green-200">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Paid
            </span>
        );
    }

    if (normalizedStatus === 'payment_failed' || normalizedStatus === 'failed') {
        return (
            <div className="flex flex-col gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-red-50 text-red-700 border border-red-200 w-fit">
                    <AlertCircle className="w-3.5 h-3.5 mr-1" />
                    Failed
                </span>
                {bookingDetails && (
                    <button 
                        onClick={handleRetry}
                        className="text-xs flex items-center text-blue-600 hover:text-blue-800 font-medium"
                    >
                        <RefreshCw className="w-3 h-3 mr-1" />
                        Retry Payment
                    </button>
                )}
            </div>
        );
    }

    // Default to pending
    return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200">
            <Clock className="w-3.5 h-3.5 mr-1" />
            Pending Payment
        </span>
    );
};

export default BookingPaymentStatus;
