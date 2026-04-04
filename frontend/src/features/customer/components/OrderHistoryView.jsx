import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Star, UploadCloud, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { useOrders } from '../../../context/OrderContext';
import { formatCurrency } from '../../../utils/formatters/currency';

const OrderHistoryView = ({ getReviewByBookingId, openReviewModal, formatDate, alertMessage }) => {
    const { orders, refreshOrders } = useOrders();
    const navigate = useNavigate();

    const sortedOrders = useMemo(() => {
        return [...orders].sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [orders]);

    return (
        <div id="order-history-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
                <ShoppingBag className="w-7 h-7 mr-3" /> Order History
            </h2>

            <div className="card p-6 rounded-xl space-y-4 shadow-lg h-min">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-text-mid divide-opacity-30">
                        <thead className="bg-hover-bg">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Order ID</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Hoarding</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Status</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Side</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Duration</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Total</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Ad Content</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Review</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-text-mid divide-opacity-10 text-text-dark">
                            {sortedOrders.length > 0 ? (
                                sortedOrders.map(order => (
                                    <tr key={order.id} className="hover:bg-hover-bg transition-colors">
                                        <td className="px-4 py-3 text-sm font-mono text-primary">{order.id}</td>
                                        <td className="px-4 py-3 text-sm font-medium">{order.hoarding}</td>
                                        <td className="px-4 py-3 text-sm">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                                                order.trackingStatus === 'cancelled'
                                                    ? 'bg-red-100 text-red-700 border-red-200'
                                                    : order.trackingStatus === 'completed'
                                                        ? 'bg-green-100 text-green-700 border-green-200'
                                                        : order.trackingStatus === 'active'
                                                            ? 'bg-blue-100 text-blue-700 border-blue-200'
                                                            : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                                            }`}>
                                                {order.trackingStatus === 'cancelled' ? 'Cancelled' : order.trackingStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-text-dark capitalize">{order.side || 'N/A'}</td>
                                        <td className="px-4 py-3 text-sm text-text-mid">
                                            {formatDate(order.startDate)} - {formatDate(order.endDate)}
                                        </td>
                                        <td className="px-4 py-3 text-sm font-bold text-text-dark">
                                            {formatCurrency(order.total)}
                                        </td>
                                        <td className="px-4 py-3 text-sm">
                                            {(order.imageUrl && order.imageStatus !== 'rejected') || (order.imageStatus === 'rejected' && order.adImageVersionsCount >= 2) ? (
                                                <div className="flex flex-col gap-1 inline-flex">
                                                    {order.imageStatus === 'rejected' ? (
                                                        <span className="text-danger font-medium flex items-center text-xs" title={`Reason: ${order.rejectionReason} (Max retries reached)`}>
                                                            <XCircle className="w-3 h-3 mr-1" /> Rejected (Limit Reached)
                                                        </span>
                                                    ) : (
                                                        <span className="text-success font-medium flex items-center text-xs">
                                                            <CheckCircle className="w-3 h-3 mr-1" /> Uploaded
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-start gap-1.5">
                                                    {order.imageStatus === 'rejected' && (
                                                        <span className="text-danger font-medium flex items-center text-xs" title={`Reason: ${order.rejectionReason}`}>
                                                            <XCircle className="w-3 h-3 mr-1" /> Rejected (Please re-upload)
                                                        </span>
                                                    )}
                                                    <div className="flex items-center mt-1">
                                                        <input
                                                            type="file"
                                                            id={`upload-${order.booking_id}`}
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={async (e) => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    const formData = new FormData();
                                                                    formData.append('booking_id', order.booking_id);
                                                                    formData.append('image', file);
                                                                    try {
                                                                        const token = localStorage.getItem('accessToken');
                                                                        const response = await fetch(`${import.meta.env.VITE_API_URL}/ad-content/upload`, {
                                                                            method: 'POST',
                                                                            headers: { Authorization: `Bearer ${token}` },
                                                                            body: formData
                                                                        });
                                                                        if (!response.ok) throw new Error("Upload failed");
                                                                        alertMessage('Ad content uploaded successfully!', 'success');
                                                                        if (refreshOrders) refreshOrders();
                                                                    } catch (err) {
                                                                        alertMessage(err.message || 'Upload failed', 'danger');
                                                                    }
                                                                }
                                                            }}
                                                        />
                                                        <button
                                                            onClick={() => document.getElementById(`upload-${order.booking_id}`).click()}
                                                            className="text-primary hover:text-opacity-80 font-medium border border-primary px-2 py-1 rounded text-xs"
                                                        >
                                                            <UploadCloud className="w-3 h-3 inline mr-1" /> {order.imageStatus === 'rejected' ? 'Re-upload' : 'Upload'}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-sm">
                                            {(() => {
                                                const review = getReviewByBookingId(order.booking_id ?? order.id);
                                                if (review) {
                                                    return (
                                                        <div>
                                                            <div className="flex text-amber-500">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <span key={i} className={i < review.rating ? "text-amber-500" : "text-gray-300"}>★</span>
                                                                ))}
                                                            </div>
                                                            {review.comment && <p className="text-xs text-text-mid mt-0.5 max-w-[200px] truncate" title={review.comment}>{review.comment}</p>}
                                                            {!review.is_enabled && <span className="text-xs text-red-500">(Disabled)</span>}
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div className="flex flex-col gap-2 relative group text-left">
                                                        <button
                                                            onClick={() => openReviewModal(order)}
                                                            disabled={!order.hoarding_is_available || !['active', 'completed'].includes(order.trackingStatus)}
                                                            className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors w-full"
                                                        >
                                                            <Star className="w-4 h-4" />
                                                            Write Review
                                                        </button>
                                                        {(!order.hoarding_is_available || !['active', 'completed'].includes(order.trackingStatus)) && (
                                                            <div className="absolute top-full mt-2 w-48 p-2 bg-gray-800 text-white text-xs rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 left-1/2 -translate-x-1/2 before:content-[''] before:absolute before:-top-1 before:left-1/2 before:-translate-x-1/2 before:border-4 before:border-transparent before:border-b-gray-800">
                                                                You can only write a review once the physical hoarding tracking is live or completed, and the hoarding is currently available.
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-4 py-8 text-center text-text-mid">
                                        No past orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <button onClick={() => navigate('/search')} className="mt-8 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Search
            </button>
        </div>
    );
};

export default OrderHistoryView;

