import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";
import tokenStore from "../core/token-store";

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => { },
  register: async () => { },
  logout: async () => { },
  refreshUser: async () => { },
  role: null,
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth state on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = tokenStore.get();
      if (token) {
        const response = await authAPI.getMe();
        if (response.user) {
          setUser(response.user);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      // Clear invalid token
      tokenStore.remove();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleLocalSync = () => {
      const token = tokenStore.get();
      if (token && user) {
        // Reload user data from local storage to keep sync
        try {
          const savedUsers = localStorage.getItem('users_v1');
          if (savedUsers) {
            const parsedUsers = JSON.parse(savedUsers);
            const updatedUser = parsedUsers.find(u => u.email === user.email);
            if (updatedUser) {
              setUser(prev => ({ ...prev, ...updatedUser }));
            }
          }
        } catch (e) {
          console.error("Auth sync error", e);
        }
      }
    };
    window.addEventListener('local-storage-users-updated', handleLocalSync);
    return () => window.removeEventListener('local-storage-users-updated', handleLocalSync);
  }, [user]);

  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      if (response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        return { success: true, user: response.user };
      }
      throw new Error("Login failed");
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      if (response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        return { success: true, user: response.user };
      }
      throw new Error("Registration failed");
    } catch (error) {
      console.error("Registration API error:", error);

      throw error;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      tokenStore.clear();
    }
  };

  const refreshUser = async () => {
    try {
      const response = await authAPI.getMe();
      if (response.user) {
        setUser(response.user);
        return response.user;
      }
    } catch (error) {
      console.error("Refresh user error:", error);
      throw error;
    }
  };

  const role = user?.role_id || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        role,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

