import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, X, UploadCloud, UserCheck, ArrowLeft } from 'lucide-react';

const CartView = ({ cartItems, cartSummary, removeFromCart, setView, isCheckoutReady, addOrder, saveCart, alertMessage }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const navigate = useNavigate();

    const handleProceedToPayment = async (imgInput, billingInfo) => {
        if (isProcessing) return;
        setIsProcessing(true);

        const newOrderIdBase = Date.now();
        let imageFile = null;
        let imageUrl = null;
        
        if (imgInput && imgInput.files && imgInput.files[0]) {
            imageFile = imgInput.files[0];
            imageUrl = URL.createObjectURL(imageFile);
        }

        try {
            const orderPromises = cartItems.map(async (item, index) => {
                const newOrder = {
                    id: (newOrderIdBase + index + 1).toString(),
                    hoardingId: item.id,
                    hoarding: item.name,
                    date: new Date().toISOString().split('T')[0],
                    total: item.price,
                    status: 'Completed',
                    startDate: item.startDate,
                    endDate: item.endDate,
                    imageStatus: 'pending',
                    imageUrl: imageUrl || 'https://placehold.co/800x600/CCCCCC/666666?text=No+Content',
                    imageFile: imageFile,
                    trackingStatus: 'pending',
                    side: item.side,
                    liveImageUrl: null,
                    billingInfo: billingInfo
                };

                if (!newOrder.total) {
                    if (item.rate && item.startDate && item.endDate) {
                        const start = new Date(item.startDate);
                        const end = new Date(item.endDate);
                        const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;
                        newOrder.total = item.rate * diffDays;
                    } else {
                        newOrder.total = item.rate || 0;
                    }
                }

                return addOrder(newOrder);
            });

            const results = await Promise.all(orderPromises);

            if (saveCart) saveCart([]);

            if (results && results.length > 0 && results[0]) {
                const createdBooking = results[0];
                const firstItem = cartItems[0];
                
                let totalAmount = firstItem.price || firstItem.rate || 0;
                if (!totalAmount && firstItem.rate && firstItem.startDate && firstItem.endDate) {
                    const start = new Date(firstItem.startDate);
                    const end = new Date(firstItem.endDate);
                    const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;
                    totalAmount = firstItem.rate * diffDays;
                }

                navigate('/payment', {
                    state: {
                        booking_id: createdBooking.booking_id,
                        customer_id: createdBooking.user_id,
                        amount: totalAmount,
                        customer_name: billingInfo.name,
                        customer_email: billingInfo.email,
                        hoarding_name: firstItem.name,
                        hoarding_location: firstItem.location || firstItem.city || 'Location N/A',
                        booking_dates: `${firstItem.startDate} to ${firstItem.endDate}`
                    }
                });
            } else {
                alertMessage('Orders have been placed.', 'success');
                setView('orders');
            }
        } catch (error) {
            console.error("CartView: Error processing orders", error);
            alertMessage('Payment processing failed. Please try again.', 'danger');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div id="cart-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary">Booking Checkout</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div>
                        <h3 className="text-2xl font-bold mb-4 text-text-dark border-b pb-2">Selected Hoardings</h3>
                        <div id="cart-items-list" className="space-y-4">
                            {cartItems.length === 0 ? (
                                <div id="empty-cart-message" className="text-center p-12 mt-4 rounded-xl bg-secondary card">
                                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-text-mid" />
                                    <p className="text-xl font-medium text-text-dark">Your cart is empty.</p>
                                    <p className="text-text-mid">Start by exploring our available hoardings!</p>
                                </div>
                            ) : (
                                cartItems.map(hoarding => (
                                    <div key={hoarding.id} className="card p-4 rounded-xl flex items-center space-x-4">
                                        <img 
                                            src={hoarding.image_url || `https://placehold.co/100x70/374151/F9FAFB?text=Hoarding+No.+${hoarding.id}`} 
                                            alt={hoarding.name} 
                                            className="w-20 h-14 object-cover rounded-md flex-shrink-0" 
                                        />
                                        <div className="flex-grow min-w-0">
                                            <p className="font-bold text-text-dark truncate">{hoarding.name}</p>
                                            <p className="text-text-mid text-sm">{hoarding.size} | {hoarding.city}, {hoarding.location}</p>
                                            <div className="text-xs text-text-mid mt-1">
                                                <p className="font-medium text-text-dark">Dates: <span className="font-semibold">{hoarding.bookingDates}</span></p>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <p className="font-extrabold text-xl text-primary">₹ {hoarding.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                            <p className="text-xs text-text-mid">
                                                {hoarding.days} days @ ₹{hoarding.rate.toLocaleString()}/day
                                            </p>
                                            <button onClick={() => removeFromCart(hoarding.id)} className="text-sm text-danger hover:text-opacity-80 mt-1 flex items-center justify-end">
                                                <X className="w-4 h-4 inline-block align-middle mr-1" /> Remove
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="card p-6 rounded-xl border-4 border-dashed border-gray-300">
                        <h3 className="text-xl font-bold mb-4 text-text-dark border-b pb-2 flex items-center">
                            <UploadCloud className="w-5 h-5 mr-2 text-primary" /> Advertisement Content Image
                        </h3>
                        <p className="text-sm text-text-mid mb-4">Upload your content image now, or later via your customer dashboard. Booking is allowed without an image.</p>
                        <input
                            type="file"
                            id="ad-image-upload"
                            accept="image/*"
                            className="w-full text-text-dark file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-600 file:text-white hover:file:bg-opacity-90 transition-colors"
                        />
                    </div>

                    <div className="card p-6 rounded-xl">
                        <h3 className="text-xl font-bold mb-4 text-text-dark border-b pb-2 flex items-center">
                            <UserCheck className="w-5 h-5 mr-2" /> Billing & Contact Information
                        </h3>
                        <form id="billing-form" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" id="billing-name" placeholder="Full Name (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" required />
                            <input type="email" id="billing-email" placeholder="Email Address (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" required />
                            <input type="tel" id="billing-phone" placeholder="Phone Number (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" required />
                            <input type="text" id="billing-company" placeholder="Company/GST (Optional)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" />
                            <textarea id="billing-address" placeholder="Full Billing Address (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary md:col-span-2" rows="2" required></textarea>
                        </form>
                    </div>

                    <button onClick={() => navigate('/search')} className="mt-6 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Search Hoardings
                    </button>
                </div>

                <div className="lg:col-span-1">
                    <div className="card p-6 rounded-xl sticky top-4">
                        <h3 className="text-2xl font-bold mb-4 text-text-dark border-b pb-2">Order Summary</h3>

                        <div className="space-y-3 text-text-dark">
                            <div className="flex justify-between">
                                <span className="text-text-mid">Total Items</span>
                                <span className="font-semibold">{cartSummary.itemCount}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-text-mid">Booking Subtotal</span>
                                <span className="font-semibold">₹ {cartSummary.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between font-bold text-xl pt-4 border-t border-text-mid border-opacity-30">
                                <span>Grand Total</span>
                                <span className="text-primary">₹ {cartSummary.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>

                        <button
                            id="checkout-button"
                            className="w-full mt-6 py-3 px-6 rounded-lg text-white font-semibold bg-success hover:bg-opacity-90 transition-opacity disabled:bg-gray-400 disabled:cursor-not-allowed"
                            onClick={() => {
                                const imgInput = document.getElementById('ad-image-upload');
                                const bName = document.getElementById('billing-name').value;
                                const bEmail = document.getElementById('billing-email').value;
                                const bPhone = document.getElementById('billing-phone').value;
                                const bAddr = document.getElementById('billing-address').value;

                                if (!imgInput || imgInput.files.length === 0) {
                                    alertMessage("Please upload an Advertisement Content Image to proceed.", "danger");
                                    return;
                                }

                                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                const phonePattern = /^\d{10}$/;

                                if (!bName.trim()) {
                                    alertMessage("Please enter your Full Name.", "danger");
                                    return;
                                }
                                if (!bEmail.trim() || !emailPattern.test(bEmail)) {
                                    alertMessage("Please enter a valid Email Address.", "danger");
                                    return;
                                }
                                if (!bPhone.trim() || !phonePattern.test(bPhone)) {
                                    alertMessage("Please enter a valid 10-digit Phone Number.", "danger");
                                    return;
                                }
                                if (!bAddr.trim()) {
                                    alertMessage("Please enter your Billing Address.", "danger");
                                    return;
                                }

                                handleProceedToPayment(imgInput, {
                                    name: bName, email: bEmail, phone: bPhone, address: bAddr
                                });
                            }}
                            disabled={isProcessing || !isCheckoutReady}
                        >
                            {isProcessing ? 'Processing...' : 'Proceed to Payment'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartView;
