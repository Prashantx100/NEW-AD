import React, { useState, useMemo } from 'react';
import { Search, Upload } from 'lucide-react';
import { Card, Button, Input, Modal, HeaderTitle } from '../../../components/shared/CommonUI';
import { useOrders } from '../../../context/OrderContext';
import { adminAPI } from '../../../services/api';

const PhysicalTracking = ({ themeColors }) => {
    const { orders, refreshOrders } = useOrders();
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [targetBookingId, setTargetBookingId] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [liveImageFile, setLiveImageFile] = useState(null);
    const [activeTab, setActiveTab] = useState('Pending');

    const activeTracking = useMemo(() => {
        return orders.filter(o => {
            if (o.status !== 'Completed' || (o.imageStatus !== 'approved' && o.trackingStatus === 'pending')) return false;
            const hasImage = !!o.liveImageUrl;
            return activeTab === 'Pending' ? !hasImage : hasImage;
        }).map(o => ({ ...o, displayStatus: o.liveImageUrl ? 'Live' : 'Pending Upload' }));
    }, [orders, activeTab]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLiveImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleUploadSubmit = async () => {
        if (!liveImageFile) return;
        try {
            const current = orders.find(o => o.id === targetBookingId);
            if (!current?.tracking_id) { alert("Tracking ID not found."); return; }
            await adminAPI.uploadLiveProof(current.tracking_id, liveImageFile);
            if (refreshOrders) await refreshOrders();
            setShowUploadModal(false);
            setLiveImageFile(null);
            setPreviewUrl('');
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed.");
        }
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Physical Tracking</HeaderTitle>
            <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className="flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner w-fit">
                {['Pending', 'Completed'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }} className="px-4 py-2 text-sm font-medium rounded-md m-0.5">{tab}</button>
                ))}
            </div>
            <Card title={`${activeTab} Tracking`} themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px] text-sm">
                        <thead><tr style={{ backgroundColor: themeColors.HOVER_BG }}>{['Hoarding', 'Location', 'Order ID', 'Date', 'Action'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr></thead>
                        <tbody>{activeTracking.map(t => (
                            <tr key={t.id}>
                                <td className="px-4 py-3">{t.hoarding || '—'}</td>
                                <td className="px-4 py-3">{t.locationName || '—'}</td>
                                <td className="px-4 py-3">{t.id}</td>
                                <td className="px-4 py-3">{t.startDate} to {t.endDate}</td>
                                <td className="px-4 py-3">
                                    {t.liveImageUrl ? <img src={t.liveImageUrl} alt="Live" className="w-16 h-10 object-cover rounded cursor-pointer" onClick={() => window.open(t.liveImageUrl, '_blank')} /> : 
                                    <Button onClick={() => {setTargetBookingId(t.id); setShowUploadModal(true);}} Icon={Upload} variant="primary" themeColors={themeColors}>Upload</Button>}
                                </td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            </Card>
            <Modal show={showUploadModal} onClose={() => setShowUploadModal(false)} title="Upload Live Proof" themeColors={themeColors}>
                <input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm" />
                {previewUrl && <img src={previewUrl} alt="Preview" className="mt-4 w-full h-48 object-contain rounded border" />}
                <div className="flex justify-end space-x-2 mt-6">
                    <Button onClick={() => setShowUploadModal(false)} variant="secondary" themeColors={themeColors}>Cancel</Button>
                    <Button onClick={handleUploadSubmit} variant="success" disabled={!liveImageFile} themeColors={themeColors}>Confirm</Button>
                </div>
            </Modal>
        </div>
    );
};

export default PhysicalTracking;
