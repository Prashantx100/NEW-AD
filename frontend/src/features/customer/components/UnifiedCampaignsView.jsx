import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, ArrowLeft } from 'lucide-react';
import { useOrders } from '../../../context/OrderContext';

const UnifiedCampaignsView = ({ openImageModal, formatDate }) => {
    const { orders } = useOrders();
    const navigate = useNavigate();

    const displayOrders = useMemo(() => {
        return [...orders].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }, [orders]);

    return (
        <div id="unified-campaigns-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
                <MapPin className="w-7 h-7 mr-3" /> Physical Hoarding Tracking
            </h2>
            <p className="text-text-mid mb-8">
                View the live status of your hoarding campaigns.
            </p>

            <div className="card rounded-xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-text-mid divide-opacity-30">
                        <thead className="bg-hover-bg">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Campaign Booking Details</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Physical Tracking Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-text-mid divide-opacity-10 text-text-dark">
                            {displayOrders.length > 0 ? (
                                displayOrders.map(order => {
                                    const hasLiveImage = !!order.liveImageUrl;
                                    return (
                                        <tr key={order.id} className="hover:bg-hover-bg transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-primary text-base">{order.hoarding}</span>
                                                    <span className="text-xs text-text-mid mt-1 font-mono">Order ID: {order.id}</span>
                                                    <span className="text-xs text-text-dark mt-1 font-medium flex items-center">
                                                        <Calendar className="w-3 h-3 mr-1" />
                                                        {formatDate(order.startDate)} - {formatDate(order.endDate)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col items-start space-y-2">
                                                    {order.trackingStatus === 'cancelled' ? (
                                                        <span className="text-sm font-bold text-red-700 bg-red-50 px-3 py-1 rounded inline-block border border-red-200">
                                                            Cancelled
                                                        </span>
                                                    ) : hasLiveImage ? (
                                                        <button
                                                            onClick={() => openImageModal(order.liveImageUrl)}
                                                            className="flex items-center text-xs border border-primary text-primary px-3 py-1.5 rounded hover:bg-primary hover:text-white transition shadow-sm font-semibold"
                                                        >
                                                            View Proof
                                                        </button>
                                                    ) : (
                                                        <span className="text-sm font-bold text-yellow-600 bg-yellow-50 px-3 py-1 rounded inline-block border border-yellow-200">
                                                            Pending
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="2" className="px-6 py-12 text-center text-text-mid">
                                        No campaigns found.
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
        </div >
    );
};

export default UnifiedCampaignsView;
