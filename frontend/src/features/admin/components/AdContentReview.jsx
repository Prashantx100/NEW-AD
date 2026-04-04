import React, { useState, useMemo } from 'react';
import { Search, Image, Check, X } from 'lucide-react';
import { Card, Button, Input, Modal, HeaderTitle } from '../../../components/shared/CommonUI';
import { useOrders } from '../../../context/OrderContext';
import { adminAPI } from '../../../services/api';

const AdContentReview = ({ themeColors }) => {
    const { orders, refreshOrders } = useOrders();
    const [activeTab, setActiveTab] = useState('Pending');
    const [searchBookingId, setSearchBookingId] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [targetImageId, setTargetImageId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedContent, setSelectedContent] = useState(null);

    const filteredContent = useMemo(() => {
        const idQuery = searchBookingId ? String(searchBookingId) : '';
        const relevantOrders = orders.filter(o =>
            o.status === 'Completed' && (o.imageStatus === 'pending' || o.imageStatus === 'approved' || o.imageStatus === 'rejected') && o.imageUrl
        );

        return relevantOrders.filter(c => {
            const bookingMatch = idQuery ? String(c.id).includes(idQuery) : true;
            let statusMatch = false;
            if (activeTab === 'Pending') statusMatch = c.imageStatus === 'pending';
            else if (activeTab === 'Approved') statusMatch = c.imageStatus === 'approved';
            else if (activeTab === 'Rejected') statusMatch = c.imageStatus === 'rejected';
            return statusMatch && bookingMatch;
        });
    }, [orders, activeTab, searchBookingId]);

    const handleApproval = async (id, status, reason = null) => {
        try {
            const current = orders.find(o => o.id === id);
            if (!current?.image_id) { alert("Image ID not found."); return; }
            if (status === 'Approved') await adminAPI.approveAdContent(current.image_id);
            else await adminAPI.rejectAdContent(current.image_id, reason);
            if (refreshOrders) await refreshOrders();
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Failed to update status.");
        }
        setShowImageModal(false);
    };

    const handleRejectSubmit = () => {
        if (!rejectReason.trim()) return;
        handleApproval(targetImageId, 'Rejected', rejectReason.trim());
        setShowRejectModal(false);
        setRejectReason('');
    };

    const renderStatusBadge = (status) => {
        const colorClass = status === 'approved' ? 'bg-green-600/10 text-green-600' : 
                           status === 'pending' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-600/10 text-red-600';
        return <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${colorClass}`}>{status.toUpperCase()}</span>;
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Ad Content Verification</HeaderTitle>
            <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className="flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner w-fit">
                {['Pending', 'Approved', 'Rejected'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }} className="px-4 py-2 text-sm font-medium rounded-md m-0.5">{tab}</button>
                ))}
            </div>
            <div className="relative w-full max-w-xs">
                <Input placeholder="Search Booking ID..." value={searchBookingId} onChange={e => setSearchBookingId(e.target.value)} themeColors={themeColors} className="pl-10" />
                <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </div>
            <Card title={`${activeTab} Content`} themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px] text-sm">
                        <thead><tr style={{ backgroundColor: themeColors.HOVER_BG }}>{['Booking ID', 'Hoarding', 'Image', 'Status', 'Reason'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr></thead>
                        <tbody>{filteredContent.map(c => (
                            <tr key={c.id}>
                                <td className="px-4 py-3">{c.id}</td>
                                <td className="px-4 py-3">{c.hoarding || '—'}</td>
                                <td className="px-4 py-3">
                                    <button onClick={() => {setSelectedContent(c); setShowImageModal(true);}} style={{ color: themeColors.PRIMARY_COLOR }} className="flex items-center space-x-1 hover:underline">
                                        <span>View</span><Image className="w-4 h-4" />
                                    </button>
                                </td>
                                <td className="px-4 py-3">{renderStatusBadge(c.imageStatus)}</td>
                                <td className="px-4 py-3 truncate max-w-xs">{c.rejectionReason || 'N/A'}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            </Card>
            <Modal show={showRejectModal} onClose={() => setShowRejectModal(false)} title="Reject Content" themeColors={themeColors}>
                <textarea rows="4" value={rejectReason} onChange={e => setRejectReason(e.target.value)} className="w-full p-3 rounded-lg border bg-inherit" placeholder="Reason..." />
                <div className="flex justify-end space-x-2 mt-4">
                    <Button onClick={() => setShowRejectModal(false)} variant="secondary" themeColors={themeColors}>Cancel</Button>
                    <Button onClick={handleRejectSubmit} variant="danger" disabled={!rejectReason.trim()} themeColors={themeColors}>Confirm Reject</Button>
                </div>
            </Modal>
            <Modal show={showImageModal} onClose={() => setShowImageModal(false)} title="Image Preview" themeColors={themeColors}>
                {selectedContent && <div className="flex flex-col items-center">
                    <img src={selectedContent.imageUrl} alt="Preview" className="max-h-[60vh] object-contain rounded mb-4" />
                    {selectedContent.imageStatus === 'pending' && <div className="flex space-x-2">
                        <Button onClick={() => handleApproval(selectedContent.id, 'Approved')} variant="success" themeColors={themeColors}>Approve</Button>
                        <Button onClick={() => {setTargetImageId(selectedContent.id); setShowRejectModal(true);}} variant="danger" themeColors={themeColors}>Reject</Button>
                    </div>}
                </div>}
            </Modal>
        </div>
    );
};

export default AdContentReview;
