/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState } from 'react';
import { bookingAPI, adminAPI } from '../services/api';
import { useAuth } from './AuthContext';

const OrderContext = createContext();

// INITIAL_ORDERS removed - using Backend Data




export const OrderProvider = ({ children }) => {
    const { isAuthenticated, user } = useAuth();
    const [orders, setOrders] = useState([]);

    const fetchOrders = React.useCallback(async () => {
        if (!isAuthenticated) {
            setOrders([]);
            return;
        }

        try {
            console.log("OrderContext: Fetching orders from backend...");
            // Use adminAPI if the user is an admin (role_id === 1)
            const rawResponse = user?.role_id === 1 ? await adminAPI.getBookings({ limit: 100 }) : await bookingAPI.getAll();
            const bookings = Array.isArray(rawResponse) ? rawResponse : (rawResponse?.data || []);
            console.log("OrderContext: Fetched bookings:", bookings.length, bookings);

            // Map backend booking to frontend order model
            const mappedOrders = bookings.map(booking => {
                const trackStatus = booking.track_statuses?.[0]; // Assuming 1 hoarding per booking for now
                const hoarding = trackStatus?.hoarding;
                const crossroad = hoarding?.crossroad;
                const location = crossroad?.location;
                const city = location?.city;
                const adImage = booking.ad_images?.[0]; // Get latest/first ad image
                const payments = Array.isArray(booking.payments) ? booking.payments : [];
                const sortedPayments = [...payments].sort((a, b) => (
                    new Date(b.payment_date || 0).getTime() - new Date(a.payment_date || 0).getTime()
                ));
                const latestPayment = sortedPayments[0];
                const successfulPayment = sortedPayments.find((entry) => (
                    String(entry.transaction_status || '').toLowerCase() === 'success'
                ));
                const refundedPayment = sortedPayments.find((entry) => (
                    String(entry.transaction_status || '').toLowerCase() === 'refunded'
                ));
                const payment = refundedPayment || successfulPayment || latestPayment;

                // hoarding_id from track_status (always present) or hoarding relation
                const hoardingId = trackStatus?.hoarding_id ?? hoarding?.hoarding_id;
                const locationName = location?.location_name || city?.city_name || crossroad?.crossroad_name || null;
                const hoardingDisplay = crossroad?.crossroad_name || location?.location_name || (hoardingId ? `Hoarding #${hoardingId}` : null);
                const rawBookingPaymentStatus = String(booking.payment_status || '').toLowerCase();
                const rawTransactionStatus = String(payment?.transaction_status || '').toLowerCase();
                const isPaid = rawBookingPaymentStatus === 'paid' || rawTransactionStatus === 'success';
                const isCancelled = rawBookingPaymentStatus === 'cancelled' || rawBookingPaymentStatus === 'payment_failed' || rawTransactionStatus === 'failed' || rawTransactionStatus === 'refunded';
                const isCustomerView = user?.role_id !== 1;
                const customerCancelled = isCustomerView && (isCancelled || !isPaid);
                const paymentStatus = isCancelled
                    ? 'Cancelled'
                    : (isPaid ? 'Completed' : 'Pending');
                const trackingStatus = customerCancelled || isCancelled ? 'cancelled' : (trackStatus?.status || 'pending');
                const orderStatus = customerCancelled || isCancelled
                    ? 'Cancelled'
                    : (isPaid ? 'Completed' : (payment?.transaction_status || 'Pending'));
                return {
                    id: booking.booking_id, // Formatting ID for display
                    booking_id: booking.booking_id, // Keep raw ID
                    user_id: booking.user_id,
                    username: booking.user?.username || null,
                    tracking_id: trackStatus?.tracking_id,
                    image_id: adImage?.image_id,
                    hoardingId,
                    hoarding_id: hoardingId,
                    hoarding: hoardingDisplay,
                    city: city?.city_name,
                    location: location?.location_name,
                    locationName: locationName,
                    customer_name: booking.user?.username || 'Unknown Customer',
                    transaction_id: payment?.transaction_id || payment?.stripe_payment_intent_id || null,
                    total_amount: parseFloat(booking.total_amount),
                    booking_date: booking.booking_date,
                    payment_status: paymentStatus,
                    date: booking.booking_date,
                    total: parseFloat(booking.total_amount),
                    status: orderStatus,
                    startDate: booking.start_date,
                    endDate: booking.end_date,
                    imageStatus: adImage?.admin_approval_status || 'awaiting_upload',
                    trackingStatus,
                    side: hoarding?.side || '',
                    imageUrl: adImage?.image_url || null,
                    liveImageUrl: trackStatus?.live_image_url || null,
                    rejectionReason: adImage?.rejection_reason || '',
                    adImageVersionsCount: booking.ad_images?.length || 0,
                    hoarding_is_available: hoarding?.is_available ?? false
                };
            });
            console.log("OrderContext mapped orders (Ad Images Check):", mappedOrders.map(o => ({ id: o.id, count: o.adImageVersionsCount, imageStatus: o.imageStatus, url: o.imageUrl })));
            setOrders(mappedOrders);
        } catch (error) {
            console.error("OrderContext: Failed to fetch orders", error);
            // Fallback? No, just empty.
            setOrders([]);
        }
    }, [isAuthenticated, user]);

    // Initial Fetch and on Auth Change
    React.useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const updateOrder = async (orderId, updates) => {
        // This was for global state. For backend, we should call API to update.
        // But frontend 'OrderContext' is used for UI state too.
        // If updating 'status', we might need an API endpoint.
        // For now, we update local state to reflect UI changes optimistically or re-fetch.
        console.log("OrderContext: Update requested (Local only for now)", orderId);

        // Use re-fetch if possible, or local update
        // For simplicity/speed in this task, just local update + re-fetch if critically needed.
        // But updates like "Upload Image" might happen elsewhere.
        setOrders(prevOrders => prevOrders.map(o => o.id === orderId ? { ...o, ...updates } : o));
    };

    const addOrder = async (newOrder) => {
        // This is called by CartView checkout.
        // We should call backend API to create booking.
        // But 'newOrder' object from CartView (index.jsx) is shaped for frontend.
        // We need to map it to backend payload.

        // Logic:
        // CartView calls 'addOrder' with mock object.
        // We need to intercept this and call bookingAPI.create().

        let bookingPayload;
        try {
            // Mapping frontend 'newOrder' to backend 'bookingData'
            // newOrder from CartView (line 532 index.jsx):
            // { hoardingId, total, startDate, endDate ... }
            bookingPayload = {
                hoarding_id: newOrder.hoardingId,
                start_date: newOrder.startDate,
                end_date: newOrder.endDate,
                total_amount: newOrder.total
            };

            console.log("OrderContext: Creating booking in backend", bookingPayload);
            const response = await bookingAPI.create(bookingPayload);
            const createdBooking = response.data || response;

            // Upload Ad Content Image if provided
            if (newOrder.imageFile && createdBooking && createdBooking.booking_id) {
                console.log(`OrderContext: Uploading ad content image for booking ID ${createdBooking.booking_id}`);
                const formData = new FormData();
                formData.append('booking_id', createdBooking.booking_id);
                formData.append('image', newOrder.imageFile); // matches multer 'image'
                await bookingAPI.uploadAdContent(formData);
                console.log(`OrderContext: Uploaded ad content image successfully.`);
            }

            // Refresh orders
            fetchOrders();

            return createdBooking.data || createdBooking;

        } catch (error) {
            console.error("OrderContext: Failed to create booking or upload image. Payload:", bookingPayload, "Error:", error);
            if (error.response) {
                console.error("OrderContext: Backend response status:", error.response.status);
                console.error("OrderContext: Backend response data:", error.response.data);
            }
            alert(`Failed to complete booking process: ${error.message || "Unknown error"}`);
            throw error;
        }
    };


    return (
        <OrderContext.Provider value={{ orders, updateOrder, addOrder, refreshOrders: fetchOrders }}>
            {children}
        </OrderContext.Provider>
    );
};

export const useOrders = () => {
    const context = useContext(OrderContext);
    if (!context) {
        throw new Error('useOrders must be used within an OrderProvider');
    }
    return context;
};
