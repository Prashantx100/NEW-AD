import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Edit3, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { authAPI } from '../../../services/api';

const ProfileDetailsView = ({ setView, alertMessage }) => {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        fullname: user?.username || user?.fullname || '',
        email: user?.email || '',
        phone: user?.phone_number || ''
    });

    useEffect(() => {
        if (user) {
            setFormData({
                fullname: user.username || user.fullname || user.name || '',
                email: user.email || '',
                phone: user.phone_number || ''
            });
        }
    }, [user]);

    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleEditChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!user) return;
        if (!formData.fullname.trim()) {
            alertMessage("Full Name is required.", "danger");
            return;
        }
        try {
            await authAPI.updateProfile({
                username: formData.fullname,
                phone_number: formData.phone
            });
            await refreshUser();
            alertMessage("Profile updated successfully!", 'success');
            setIsEditing(false);
        } catch (err) {
            alertMessage(err.message || "Failed to update profile", 'danger');
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (passwordData.new !== passwordData.confirm) {
            alertMessage("New passwords do not match!", 'danger');
            return;
        }
        if (passwordData.new === passwordData.current) {
            alertMessage("New password cannot be the same as the old password.", 'danger');
            return;
        }
        try {
            await authAPI.changePassword(passwordData.current, passwordData.new, passwordData.confirm);
            alertMessage("Password changed successfully!", 'success');
            setIsChangingPassword(false);
            setPasswordData({ current: '', new: '', confirm: '' });
        } catch (err) {
            alertMessage(err.message || "Failed to change password. Please check your current password.", 'danger');
        }
    };

    return (
        <div id="profile-view" className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
                <User className="w-7 h-7 mr-3" /> Customer Profile Details
            </h2>

            <div className="card p-6 rounded-xl space-y-4 shadow-lg h-min mb-6">
                <h3 className="text-xl font-bold text-text-dark border-b pb-2 flex justify-between items-center">
                    Account Information
                    <button
                        onClick={() => setIsEditing(prev => !prev)}
                        className="text-primary text-sm font-medium hover:text-opacity-80 flex items-center space-x-1"
                    >
                        <Edit3 className="w-4 h-4" />
                        <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
                    </button>
                </h3>

                {!isEditing ? (
                    <div className="space-y-3">
                        <p className="text-sm text-text-mid">
                            <span className="font-semibold text-text-dark block">Username:</span> {user?.username || "N/A"}
                        </p>
                        <p className="text-sm text-text-mid">
                            <span className="font-semibold text-text-dark block">Email:</span> {user?.email || "N/A"}
                        </p>
                        <p className="text-sm text-text-mid">
                            <span className="font-semibold text-text-dark block">Phone:</span> {user?.phone_number || "N/A"}
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="space-y-3">
                        <input
                            type="text"
                            name="fullname"
                            placeholder="Full Name"
                            value={formData.fullname}
                            onChange={handleEditChange}
                            className="w-full p-2 rounded-lg border bg-bg text-text-dark border-text-mid border-opacity-30 focus:border-primary"
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleEditChange}
                            className="w-full p-2 rounded-lg border bg-bg text-text-dark border-text-mid border-opacity-30 focus:border-primary cursor-not-allowed opacity-60"
                            readOnly
                        />
                        <input
                            type="tel"
                            name="phone"
                            placeholder="Phone Number"
                            value={formData.phone}
                            onChange={handleEditChange}
                            className="w-full p-2 rounded-lg border bg-bg text-text-dark border-text-mid border-opacity-30 focus:border-primary"
                            required
                        />
                        <button type="submit" className="w-full py-2 px-4 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity font-semibold">
                            Save Changes
                        </button>
                    </form>
                )}
            </div>

            <div className="card p-6 rounded-xl space-y-4 shadow-lg h-min mb-6">
                <h3 className="text-xl font-bold text-text-dark border-b pb-2 flex justify-between items-center">
                    Security
                    {isChangingPassword && (
                        <button onClick={() => setIsChangingPassword(false)} className="text-text-mid text-sm font-medium hover:text-text-dark">Cancel</button>
                    )}
                </h3>

                {!isChangingPassword ? (
                    <button
                        onClick={() => setIsChangingPassword(true)}
                        className="w-full py-3 px-4 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition-colors font-semibold"
                    >
                        Change Password
                    </button>
                ) : (
                    <form onSubmit={handlePasswordUpdate} className="space-y-3">
                        <div className="relative">
                            <label className="text-xs font-semibold text-text-mid uppercase">Current Password</label>
                            <input
                                type={showCurrent ? "text" : "password"}
                                name="current"
                                placeholder="Enter current password"
                                value={passwordData.current}
                                onChange={handlePasswordChange}
                                className="w-full p-2 rounded-lg border bg-bg text-text-dark border-text-mid border-opacity-30 focus:border-primary mt-1 pr-10"
                                required
                            />
                            <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-8 text-text-mid hover:text-text-dark">
                                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        <div className="relative">
                            <label className="text-xs font-semibold text-text-mid uppercase">New Password</label>
                            <input
                                type={showNew ? "text" : "password"}
                                name="new"
                                placeholder="Enter new password"
                                value={passwordData.new}
                                onChange={handlePasswordChange}
                                className="w-full p-2 rounded-lg border bg-bg text-text-dark border-text-mid border-opacity-30 focus:border-primary mt-1 pr-10"
                                required
                            />
                            <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-8 text-text-mid hover:text-text-dark">
                                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        <div className="relative">
                            <label className="text-xs font-semibold text-text-mid uppercase">Confirm New Password</label>
                            <input
                                type={showConfirm ? "text" : "password"}
                                name="confirm"
                                placeholder="Confirm new password"
                                value={passwordData.confirm}
                                onChange={handlePasswordChange}
                                className="w-full p-2 rounded-lg border bg-bg text-text-dark border-text-mid border-opacity-30 focus:border-primary mt-1 pr-10"
                                required
                            />
                            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-8 text-text-mid hover:text-text-dark">
                                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        <button type="submit" className="w-full py-2 px-4 bg-success text-white rounded-lg hover:opacity-90 transition-opacity font-semibold mt-2">
                            Update Password
                        </button>
                    </form>
                )}
            </div>

            <button onClick={() => navigate('/search')} className="mt-8 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Search
            </button>
        </div>
    );
};

export default ProfileDetailsView;
