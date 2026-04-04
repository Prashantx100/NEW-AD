import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { Card, Button, Input, Modal } from '../../../components/shared/CommonUI';
import { useUsers } from '../../../context/UserContext';

const UserManagement = ({ themeColors }) => {
    const { users, updateUser } = useUsers();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredUsers = useMemo(() => {
        const query = searchTerm.toLowerCase();
        return users.filter(user => 
            user.role_id !== 1 && (
                user.username.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query) ||
                (user.phone_number && user.phone_number.includes(query)) ||
                String(user.user_id).includes(query)
            )
        );
    }, [users, searchTerm]);

    const handleToggleStatus = async (user) => {
        const action = user.is_active ? 'block' : 'activate';
        let remarks = null;
        
        if (user.is_active) {
            remarks = window.prompt("Enter block remarks (optional):");
            if (remarks === null) return; // User cancelled
        }

        if (window.confirm(`Are you sure you want to ${action} user "${user.username}"?`)) {
            try {
                await updateUser(user.user_id, { is_active: !user.is_active, block_remarks: remarks });
            } catch (error) {
                alert("Failed to update user status");
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center p-4 rounded-lg border border-gray-200 dark:border-gray-500/30">
                <h3 style={{ color: themeColors.DARK_TEXT }} className="text-xl font-bold">User Profiles</h3>
            </div>
            
            <div className="flex justify-between items-center bg-gray-50 dark:bg-white/5 p-4 rounded-xl border border-gray-200 dark:border-white/10 backdrop-blur-sm shadow-sm">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <Input 
                        placeholder="Search by ID, name, email or phone..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-indigo-500/50 shadow-sm"
                        themeColors={themeColors}
                    />
                </div>
                <div style={{ color: themeColors.MID_TEXT }} className="text-sm font-medium whitespace-nowrap ml-4">
                    Showing <span style={{ color: themeColors.DARK_TEXT }} className="font-bold">{filteredUsers.length}</span> of {users.length} users
                </div>
            </div>

            <div className="overflow-hidden bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 backdrop-blur-sm shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">User ID</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">Name</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">Number</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider">Email</th>
                                <th style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <tr key={user.user_id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group text-sm">
                                        <td style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4 font-mono font-medium">
                                            #{user.user_id}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div style={{ color: themeColors.DARK_TEXT }} className="font-semibold">{user.username}</div>
                                        </td>
                                        <td style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4">
                                            {user.phone_number || 'N/A'}
                                        </td>
                                        <td style={{ color: themeColors.DARK_TEXT }} className="px-6 py-4">
                                            {user.email}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                {!user.is_active && user.block_remarks && (
                                                    <div className="text-[10px] text-red-600 dark:text-red-400/80 max-w-[150px] truncate" title={user.block_remarks}>
                                                        "{user.block_remarks}"
                                                    </div>
                                                )}
                                                <Button
                                                    onClick={() => handleToggleStatus(user)}
                                                    variant={user.is_active ? 'primary' : 'outline'}
                                                    className={`h-8 px-4 rounded-lg text-xs font-bold transition-all shadow-sm ${
                                                        user.is_active 
                                                        ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 hover:bg-red-500 hover:text-white' 
                                                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500 hover:text-white'
                                                    }`}
                                                    themeColors={themeColors}
                                                >
                                                    {user.is_active ? 'Block' : 'Unblock'}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ color: themeColors.MID_TEXT }} className="px-6 py-12 text-center italic">
                                        No users found matching your search.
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

export default UserManagement;
