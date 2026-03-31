import React, { createContext, useContext, useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { useAuth } from './AuthContext';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const { isAuthenticated, role } = useAuth();
    const [users, setUsers] = useState([]);

    const fetchUsers = async () => {
        if (!isAuthenticated || role !== 1) { // Only fetch if admin
            setUsers([]);
            return;
        }
        try {
            const data = await userAPI.getAll();
            // Data usually comes wrapped in a pagination object if backend returns it that way
            // fetchAPI unwraps `data` from `{ success: true, data: [...] }` automatically
            setUsers(Array.isArray(data) ? data : (data.users || []));
        } catch (error) {
            console.error("UserContext: Failed to fetch users", error);
            setUsers([]);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [isAuthenticated, role]);

    const updateUser = async (userId, updates) => {
        try {
            if (updates.is_active !== undefined) {
                await userAPI.toggleStatus(userId, updates.is_active, updates.block_remarks);
            } else {
                await userAPI.update(userId, updates);
            }
            await fetchUsers(); // Re-fetch to guarantee consistency with backend
        } catch (error) {
            console.error("UserContext: Failed to update user", error);
            // Optionally could revert optimistic update here, but we are fetching directly now.
            throw error;
        }
    };

    return (
        <UserContext.Provider value={{ users, updateUser, refreshUsers: fetchUsers }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUsers = () => {
    const context = useContext(UserContext);
    if (!context) throw new Error('useUsers must be used within UserProvider');
    return context;
};
