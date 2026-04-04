import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import { useOrders } from '../../../context/OrderContext';

const ContentReviewView = ({ openImageModal, formatDate }) => {
    const { orders } = useOrders();
    const navigate = useNavigate();

    const contentOrders = useMemo(() => {
        return orders
            .filter(o => o.imageUrl || o.trackingStatus === 'cancelled')
            .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }, [orders]);

    return (
        <div id="content-review-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
                <CheckCircle className="w-7 h-7 mr-3" /> Ad Content Review
            </h2>
            <p className="text-text-mid mb-8">
                Track the approval status of your uploaded advertisement creatives.
            </p>

            <div className="card rounded-xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-text-mid divide-opacity-30">
                        <thead className="bg-hover-bg">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Campaign Details</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Content</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Approval Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-text-mid divide-opacity-10 text-text-dark">
                            {contentOrders.length > 0 ? (
                                contentOrders.map(order => (
                                    <tr key={order.id} className="hover:bg-hover-bg transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-primary text-base">{order.hoarding}</span>
                                                <span className="text-xs text-text-mid mt-1 font-mono">Order: {order.id}</span>
                                                <span className="text-xs text-text-dark mt-1">
                                                    {formatDate(order.startDate)} - {formatDate(order.endDate)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {order.imageUrl ? (
                                                <button
                                                    onClick={() => openImageModal(order.imageUrl)}
                                                    className="flex items-center text-sm font-semibold text-primary border border-primary px-3 py-1.5 rounded-lg hover:bg-primary hover:text-white transition-colors"
                                                >
                                                    View Image
                                                </button>
                                            ) : (
                                                <span className="text-xs font-semibold text-gray-500 italic">No ad content</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col items-start gap-1">
                                                {order.trackingStatus === 'cancelled' && (
                                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-red-100 text-danger border border-red-200">
                                                        Cancelled
                                                    </span>
                                                )}
                                                {order.trackingStatus !== 'cancelled' && order.imageStatus === 'approved' && (
                                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-green-100 text-success border border-green-200">
                                                        Approved
                                                    </span>
                                                )}
                                                {order.trackingStatus !== 'cancelled' && order.imageStatus === 'rejected' && (
                                                    <>
                                                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-red-100 text-danger border border-red-200">
                                                            Rejected
                                                        </span>
                                                        <span className="text-xs text-danger mt-1">
                                                            Reason: {order.rejectionReason}
                                                        </span>
                                                    </>
                                                )}
                                                {order.trackingStatus !== 'cancelled' && order.imageStatus === 'pending' && (
                                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">
                                                        Pending
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="px-6 py-12 text-center text-text-mid">
                                        No uploaded content found.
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

export default ContentReviewView;
