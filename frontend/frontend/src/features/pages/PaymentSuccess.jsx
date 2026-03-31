import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Download, Calendar as CalendarIcon, MapPin, ReceiptText } from 'lucide-react';

const PaymentSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();
    
    // Details passed from the PaymentPage after success
    const details = location.state?.bookingDetails || location.state;

    if (!details) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full text-center bg-white p-8 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Payment Information Unavailable</h2>
                    <p className="text-gray-600 mb-6">We couldn't load your receipt details, but your payment may have been successful.</p>
                    <button 
                        onClick={() => navigate('/customer')} 
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                    >
                        View My Bookings
                    </button>
                </div>
            </div>
        );
    }

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
            
            <div className="max-w-2xl w-full">
                {/* Header Success Section */}
                <div className="text-center mb-10 print:hidden">
                    <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-4">
                        <CheckCircle2 className="h-12 w-12 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900">Payment Successful!</h2>
                    <p className="mt-2 text-lg text-gray-600">Your hoarding booking is now confirmed.</p>
                </div>

                {/* Receipt Card */}
                <div className="bg-white rounded-xl shadow-md overflow-hidden print:shadow-none print:border print:border-gray-200">
                    {/* Dark Header Strip */}
                    <div className="bg-slate-800 px-6 py-4 flex justify-between items-center text-white">
                        <div className="flex items-center gap-2">
                            <ReceiptText className="h-5 w-5 text-blue-400" />
                            <h3 className="text-lg font-semibold">Payment Receipt</h3>
                        </div>
                        <span className="text-sm font-medium opacity-80">
                            {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                    </div>

                    <div className="p-6 sm:p-8">
                        {/* Status tag & Amount */}
                        <div className="flex flex-col items-center justify-center border-b border-gray-100 pb-8 mb-8">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mb-4">
                                PAID
                            </span>
                            <div className="text-4xl font-extrabold text-gray-900">
                                ₹{parseInt(details.amount_paid).toLocaleString('en-IN')}
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            
                            <div>
                                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold mb-1">Booking ID</p>
                                <p className="text-base text-gray-900 font-medium">#{details.booking_id}</p>
                            </div>
                            
                            <div>
                                <p className="text-sm text-gray-500 uppercase tracking-wide font-semibold mb-1">Transaction Ref</p>
                                <p className="text-sm text-gray-900 font-mono break-all">{details.paymentIntentId}</p>
                            </div>

                            <div className="col-span-1 md:col-span-2 mt-2">
                                <h4 className="text-sm text-gray-500 uppercase tracking-wide font-semibold mb-3 border-b border-gray-100 pb-2">Booking Details</h4>
                            </div>

                            <div className="col-span-1 md:col-span-2 flex items-start">
                                <MapPin className="h-5 w-5 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="text-base font-medium text-gray-900">{details.hoarding_name || 'Hoarding View'}</p>
                                    <p className="text-sm text-gray-600">{details.hoarding_location}</p>
                                </div>
                            </div>

                            <div className="col-span-1 md:col-span-2 flex items-start">
                                <CalendarIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="text-base font-medium text-gray-900">Duration</p>
                                    <p className="text-sm text-gray-600">{details.booking_dates}</p>
                                </div>
                            </div>
                            
                            <div className="col-span-1 md:col-span-2 mt-4 pt-4 border-t border-gray-100">
                                <p className="text-sm text-gray-500">Customer Name: <span className="text-gray-900 font-medium">{details.customer_name}</span></p>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4 print:hidden">
                    <button 
                        onClick={handlePrint}
                        className="inline-flex justify-center items-center px-4 py-2.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF / Print
                    </button>
                    
                    <Link 
                        to="/customer"
                        className="inline-flex justify-center items-center px-4 py-2.5 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                    >
                        View My Bookings
                    </Link>
                </div>
            </div>
            
        </div>
    );
};

export default PaymentSuccess;
