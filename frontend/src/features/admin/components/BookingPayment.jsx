import React, { useState, useMemo } from 'react';
import { Search, Check } from 'lucide-react';
import { Card, Button, Input, HeaderTitle } from '../../../components/shared/CommonUI';
import { useOrders } from '../../../context/OrderContext';
import { adminAPI } from '../../../services/api';
import { formatCurrency as formatCurrencyValue } from '../../../utils/formatters/currency';

const BookingPayment = ({ themeColors }) => {
    const { orders, updateOrder, refreshOrders } = useOrders();
    const [activeTab, setActiveTab] = useState('Pending');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredBookings = useMemo(() => {
        const query = searchTerm.toLowerCase();
        return orders.filter(b => {
            const paymentStatus = String(b.payment_status || '').toLowerCase();
            const statusMatch = activeTab === 'Pending'
                ? paymentStatus === 'pending'
                : activeTab === 'Completed'
                    ? paymentStatus === 'completed'
                    : paymentStatus === 'cancelled';
            const matchesSearch = !query || 
                String(b.booking_id).includes(query) || 
                (b.customer_name && b.customer_name.toLowerCase().includes(query)) ||
                (b.transaction_id && b.transaction_id.toLowerCase().includes(query));
            return statusMatch && matchesSearch;
        });
    }, [orders, activeTab, searchTerm]);

    const moveToRefundCancellation = async (bookingId) => {
        if (window.confirm(`Move Booking #${bookingId} to refund/cancellation?`)) {
            try {
                await adminAPI.moveBookingToCancellation(bookingId);
                await updateOrder(bookingId, { payment_status: 'Cancelled', status: 'Cancelled', trackingStatus: 'cancelled' });
                if (refreshOrders) refreshOrders();
            } catch (error) {
                console.error("Failed to move booking to refund/cancellation", error);
                alert("Failed to move booking to refund/cancellation.");
            }
        }
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Booking & Payment Management</HeaderTitle>
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm shadow-sm">
                <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className="flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner w-fit">
                    {['Pending', 'Completed', 'Refund / Cancellation'].map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }} className="px-4 py-2 text-sm font-medium rounded-md m-0.5">{tab}</button>
                    ))}
                </div>

                <div className="relative w-full max-w-md">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input 
                        placeholder="Search by ID, Customer, or Transaction..." 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                        themeColors={themeColors} 
                        className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-indigo-500/50" 
                    />
                </div>
            </div>
            <Card title={`${activeTab} Bookings`} themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px] divide-y divide-gray-200/50 text-sm">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {(activeTab === 'Pending'
                                    ? ['ID', 'Customer', 'Amount', 'Date', 'Transaction ID', 'Action']
                                    : ['ID', 'Customer', 'Amount', 'Date', 'Transaction ID']
                                ).map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}
                            </tr>
                        </thead>
                        <tbody>{filteredBookings.map(b => (
                            <tr key={b.booking_id}>
                                <td className="px-4 py-3">{b.booking_id}</td>
                                <td className="px-4 py-3">{b.customer_name}</td>
                                <td className="px-4 py-3 font-semibold">{formatCurrencyValue(b.total_amount)}</td>
                                <td className="px-4 py-3">{new Date(b.booking_date).toLocaleDateString()}</td>
                                <td className="px-4 py-3 font-mono">{b.transaction_id || 'N/A'}</td>
                                {activeTab === 'Pending' && (
                                    <td className="px-4 py-3">
                                        <Button onClick={() => moveToRefundCancellation(b.booking_id)} Icon={Check} variant="success" themeColors={themeColors}>Solve</Button>
                                    </td>
                                )}
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default BookingPayment;

