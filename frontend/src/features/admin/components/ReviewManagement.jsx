import React, { useState, useMemo } from 'react';
import { Search, Star, User, Hash, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import { Card, Button, Input, HeaderTitle } from '../../../components/shared/CommonUI';
import { useReviews } from '../../../context/ReviewContext';
import { useUsers } from '../../../context/UserContext';

const ReviewManagement = ({ themeColors }) => {
    const { reviews, updateReview } = useReviews();
    const { users } = useUsers();
    const [searchQuery, setSearchQuery] = useState('');

    const getUserName = (userId) => {
        const user = users.find(u => u.user_id === userId);
        return user ? user.username : `User #${userId}`;
    };

    const filteredReviews = useMemo(() => {
        const query = searchQuery.toLowerCase();
        if (!query) return reviews;
        return reviews.filter(r => {
            const username = getUserName(r.user_id).toLowerCase();
            return username.includes(query) || 
                   String(r.user_id).includes(query) || 
                   String(r.review_id).includes(query) ||
                   String(r.booking_id).includes(query);
        });
    }, [reviews, users, searchQuery]);

    const toggleReviewStatus = (id) => {
        const review = reviews.find(r => r.review_id === id);
        if (review) {
            updateReview(id, { is_enabled: !review.is_enabled });
        }
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Review Management</HeaderTitle>
            
            <div className="flex justify-between items-center bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/10 backdrop-blur-sm shadow-sm">
                <div className="relative w-full max-w-md">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
                    <Input 
                        placeholder="Search by username, ID, or content..." 
                        value={searchQuery} 
                        onChange={e => setSearchQuery(e.target.value)} 
                        themeColors={themeColors} 
                        className="pl-10 bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-indigo-500/50 shadow-sm" 
                    />
                </div>
                <div style={{ color: themeColors.MID_TEXT }} className="text-sm font-semibold ml-4 whitespace-nowrap">
                    <span style={{ color: themeColors.DARK_TEXT }} className="font-bold">{filteredReviews.length}</span> Reviews Found
                </div>
            </div>

            <div className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 backdrop-blur-sm overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10">
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">Review Info</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">Customer</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-center">Rating</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">Comment</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">Status</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-sm">
                            {filteredReviews.length > 0 ? (
                                filteredReviews.map(r => (
                                    <tr key={r.review_id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                <div style={{ color: themeColors.DARK_TEXT }} className="flex items-center gap-1.5 font-bold">
                                                    <Hash className="w-3 h-3 opacity-50" />
                                                    {r.review_id}
                                                </div>
                                                <div style={{ color: themeColors.MID_TEXT }} className="flex items-center gap-1.5 text-xs">
                                                    Booking #{r.booking_id}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-500/20 dark:border-indigo-500/10 shadow-sm">
                                                    {getUserName(r.user_id).charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ color: themeColors.DARK_TEXT }} className="font-bold">{getUserName(r.user_id)}</div>
                                                    <div style={{ color: themeColors.MID_TEXT }} className="text-[10px] font-mono">ID: {r.user_id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center items-center gap-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star 
                                                        key={i} 
                                                        className={`w-3.5 h-3.5 ${i < r.rating ? 'text-amber-500 dark:text-amber-400 fill-current' : 'text-gray-300 dark:text-gray-500 opacity-20'}`} 
                                                    />
                                                ))}
                                            </div>
                                        </td>
                                        <td style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4">
                                            <div className="max-w-xs truncate hover:whitespace-normal hover:overflow-visible hover:relative hover:z-10 hover:bg-white dark:hover:bg-black/90 hover:p-3 hover:rounded-lg hover:shadow-2xl transition-all cursor-default border border-transparent hover:border-gray-200 dark:hover:border-white/10" title={r.comment}>
                                                {r.comment}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-wider border shadow-sm ${
                                                r.is_enabled 
                                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' 
                                                : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                                            }`}>
                                                {r.is_enabled ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                                {r.is_enabled ? 'PUBLIC' : 'HIDDEN'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button 
                                                onClick={() => toggleReviewStatus(r.review_id)} 
                                                variant={r.is_enabled ? 'outline' : 'primary'} 
                                                className={`h-8 px-4 rounded-lg text-xs font-bold transition-all shadow-sm ${
                                                    r.is_enabled 
                                                    ? 'border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white' 
                                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                                }`}
                                                themeColors={themeColors}
                                            >
                                                {r.is_enabled ? 'Disable' : 'Enable'}
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ color: themeColors.MID_TEXT }} className="px-6 py-12 text-center italic">
                                        No reviews found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReviewManagement;
