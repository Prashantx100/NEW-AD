import React, { useEffect, useRef, useState } from 'react';
import { X, User, CheckCircle, Star } from 'lucide-react';

export const ImageModal = ({ imageUrl, isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[9000] p-4" onClick={onClose}>
            <div
                className="bg-bg rounded-xl shadow-2xl p-6 max-w-3xl w-full max-h-[90vh] overflow-auto card"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center border-b pb-3 mb-4 border-text-mid border-opacity-30">
                    <h3 className="text-xl font-bold text-text-dark">Live Hoarding Image</h3>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-hover-bg text-text-dark">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <img
                    src={imageUrl}
                    alt="Live Hoarding View"
                    className="w-full h-auto object-contain rounded-lg shadow-md"
                    onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/800x600/EF4444/FFFFFF?text=Image+Unavailable"; }}
                />
                <p className="text-xs text-text-mid text-center mt-3">This is a simulated live image of the hoarding location.</p>
            </div>
        </div>
    );
};

export const ProfileDropdown = ({ toggleDropdown, setDropdownOpen, setView, menuItems }) => {
    const dropdownRef = useRef(null);

    const handleClick = (view) => {
        setView(view);
        setDropdownOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            const profileButton = document.getElementById('profile-button-toggle');
            if (dropdownRef.current && !dropdownRef.current.contains(event.target) && (!profileButton || !profileButton.contains(event.target))) {
                setDropdownOpen(false);
            }
        };

        if (toggleDropdown) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [toggleDropdown, setDropdownOpen]);

    if (!toggleDropdown) return null;

    return (
        <div
            ref={dropdownRef}
            className="card absolute right-0 mt-2 w-56 rounded-xl shadow-2xl p-2 z-50 transform origin-top-right transition-all duration-200 ease-out"
            style={{
                backgroundColor: 'var(--c-secondary)',
                borderColor: 'var(--c-hover)'
            }}
        >
            <div className="py-1 space-y-1">
                {menuItems.map((item) => (
                    <button
                        key={item.name}
                        onClick={() => handleClick(item.view)}
                        className="flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg text-text-dark hover:bg-hover-bg transition-colors"
                    >
                        <item.icon className="w-4 h-4 mr-3 text-primary" />
                        {item.name}
                    </button>
                ))}
            </div>
        </div>
    );
};

export const ReviewModal = ({ isOpen, onClose, onSubmit, bookingTitle, initialRating = 5 }) => {
    const [rating, setRating] = useState(initialRating);
    const [comment, setComment] = useState('');

    useEffect(() => {
        if (isOpen) {
            setRating(initialRating);
            setComment('');
        }
    }, [isOpen, initialRating]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[9000] p-4" onClick={onClose}>
            <div className="bg-bg rounded-xl shadow-2xl p-6 max-w-md w-full card" onClick={e => e.stopPropagation()}>
                <h3 className="text-xl font-bold text-text-dark mb-4">Review for {bookingTitle}</h3>
                <div className="mb-4">
                    <label className="block text-text-dark font-medium mb-1">Rating (out of 5 stars)</label>
                    <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className={`text-2xl transition-colors ${star <= rating ? 'text-amber-500' : 'text-gray-300 hover:text-amber-400'}`}
                                title={`${star} star${star > 1 ? 's' : ''}`}
                            >
                                ★
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mb-4">
                    <label className="block text-text-dark font-medium mb-1">Your experience <span className="text-danger">*</span></label>
                    <textarea
                        className="w-full p-2 border border-gray-300 rounded-lg text-text-dark bg-secondary focus:ring-2 focus:ring-primary/50 focus:border-primary"
                        rows="4"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience with this hoarding booking..."
                        required
                    />
                </div>
                <div className="flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-text-dark hover:bg-hover-bg">Cancel</button>
                    <button type="button" onClick={() => onSubmit({ rating, comment })} className="px-4 py-2 rounded-lg bg-primary text-white hover:opacity-90">Submit Review</button>
                </div>
            </div>
        </div>
    );
};
