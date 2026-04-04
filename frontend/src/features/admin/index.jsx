import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Users, BookOpen, CreditCard,
    Image, MapPin as MapIcon, Star, Trash2, Edit, Check, X, Menu, Settings, LogOut, Search, Info, Upload, User, Mail, Phone, Lock, Sun, Moon, FileText, TrendingUp, ChevronRight, CheckCircle, Clock
} from 'lucide-react';
import ReportPage from './pages/ReportPage';
import { Card, Button, Input, Select, Modal, DetailItem, HeaderTitle } from '../../components/shared/CommonUI';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { THEME_CONFIG } from '../../utils/themeConstants';

import Dashboard from './components/Dashboard';
import HoardingManagement from './components/HoardingManagement';
import UserManagement from './components/UserManagement';
import BookingPayment from './components/BookingPayment';
import AdContentReview from './components/AdContentReview';
import PhysicalTracking from './components/PhysicalTracking';
import ReviewManagement from './components/ReviewManagement';

// --- THEME CONFIGURATION ---
const LOCAL_THEME_CONFIG = {
    ...THEME_CONFIG,
    light: { ...THEME_CONFIG.light, ICON: Sun },
    dark: { ...THEME_CONFIG.dark, ICON: Moon }
};

// --- NAVIGATION ---
const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, component: 'Dashboard' },
    { name: 'Hoarding Management', icon: MapIcon, component: 'HoardingManagement' },
    { name: 'User Profiles', icon: Users, component: 'UserManagement' },
    { name: 'Booking & Payment', icon: CreditCard, component: 'BookingPayment' },
    { name: 'Ad Content Review', icon: Image, component: 'AdContentReview' },
    { name: 'Physical Tracking', icon: Settings, component: 'PhysicalTracking' },
    { name: 'Review Management', icon: Star, component: 'ReviewManagement' },
    { name: 'Reports', icon: FileText, component: 'ReportPage' },
];






// --- MAIN LAYOUT ---
export default function AdminPortal() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeComponent, setActiveComponent] = useState('Dashboard');
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    // Hooks
    const { themeColors, toggleTheme, themeMode } = useTheme();
    const isDarkMode = themeMode === 'dark';
    const toggleDarkMode = toggleTheme;
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        if (logout) logout();
        navigate('/login', { state: { mode: 'login' } });
    };

    const ThemeIcon = isDarkMode ? Moon : Sun;

    const renderComponent = () => {
        switch (activeComponent) {
            case 'Dashboard': return <Dashboard themeColors={themeColors} />;
            case 'HoardingManagement': return <HoardingManagement themeColors={themeColors} />;
            case 'UserManagement': return <UserManagement themeColors={themeColors} />;
            case 'BookingPayment': return <BookingPayment themeColors={themeColors} />;
            case 'AdContentReview': return <AdContentReview themeColors={themeColors} />;
            case 'PhysicalTracking': return <PhysicalTracking themeColors={themeColors} />;
            case 'ReviewManagement': return <ReviewManagement themeColors={themeColors} />;
            case 'ReportPage': return <ReportPage themeColors={themeColors} />;
            default: return <Dashboard themeColors={themeColors} />;
        }
    };

    const formattedActiveComponent = activeComponent ? activeComponent.replace(/([A-Z])/g, ' $1').trim() : 'Dashboard';

    // Fallback: If no users loaded yet or the admin isn't in the list, we show a generic admin.
    // In reality, you could also pull this from useAuth() like: `const currentAdmin = user;`
    const { user } = useAuth();
    const currentAdmin = user || { fullname: 'Admin User', role: 'admin' };

    const Sidebar = () => (
        <div
            style={{ backgroundColor: themeColors.SECONDARY_COLOR, color: themeColors.DARK_TEXT }}
            className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-gray-500/50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col shadow-2xl`}
        >
            <div style={{ backgroundColor: themeColors.BASE_BG }} className={`p-4 border-b border-gray-500/50 flex justify-between items-center sticky top-0`}>
                <h1 style={{ color: themeColors.DARK_TEXT }} className={`text-2xl font-extrabold`}>
                    <span style={{ color: themeColors.PRIMARY_COLOR }}>AMS</span> Admin
                </h1>
                <button onClick={() => setIsSidebarOpen(false)} style={{ color: themeColors.DARK_TEXT }} className={`lg:hidden hover:text-red-500 p-1 rounded-full hover:bg-[${themeColors.HOVER_BG}]`}>
                    <X className="w-6 h-6" />
                </button>
            </div>
            <nav className="flex-grow p-4 space-y-2 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = activeComponent === item.component;
                    return (
                        <button
                            key={item.name}
                            onClick={() => { setActiveComponent(item.component); setIsSidebarOpen(false); }}
                            style={isActive ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT, transition: 'background-color 0.15s' }}
                            className={`w-full flex items-center p-3 rounded-lg text-left transition duration-150 font-medium
                                ${isActive ? 'font-semibold shadow-md' : `hover:bg-[${themeColors.HOVER_BG}] hover:text-opacity-80`}`}
                        >
                            <item.icon className="w-5 h-5 mr-3" />
                            <span>{item.name}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );

    return (
        <div style={{ backgroundColor: themeColors.BASE_BG }} className={`min-h-screen flex font-sans`}>
            {isSidebarOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

            <Sidebar />

            <div style={{ backgroundColor: themeColors.BASE_BG }} className="flex-grow lg:ml-64 transition-all duration-300 min-w-0 p-4 sm:p-8">
                <header style={{ backgroundColor: themeColors.BASE_BG }} className="sticky top-0 z-30 bg-opacity-95 backdrop-blur-sm py-3 mb-4 border-b border-gray-500/50">
                    <div className="flex justify-between items-center">
                        <h2 style={{ color: themeColors.DARK_TEXT }} className={`text-2xl font-bold lg:hidden`}>{formattedActiveComponent}</h2>
                        <button onClick={() => setIsSidebarOpen(true)} style={{ color: themeColors.DARK_TEXT }} className={`p-2 rounded-full hover:bg-[${themeColors.HOVER_BG}] lg:hidden`}>
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="hidden lg:flex justify-end items-center w-full space-x-4">
                            <button
                                onClick={toggleDarkMode}
                                style={{ color: themeColors.PRIMARY_COLOR, backgroundColor: themeColors.SECONDARY_COLOR }}
                                className="p-3 rounded-full hover:brightness-110 transition duration-150 border border-gray-500/50 shadow-md focus:outline-none focus:ring-2"
                                title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} Mode`}
                            >
                                <ThemeIcon className="w-6 h-6" />
                            </button>
                            <div
                                className="relative"
                                onMouseEnter={() => setIsProfileMenuOpen(true)}
                                onMouseLeave={() => setIsProfileMenuOpen(false)}
                            >
                                <button
                                    style={{ color: 'white', backgroundColor: themeColors.PRIMARY_COLOR }}
                                    className={`p-3 rounded-full shadow-lg transition duration-150 focus:outline-none focus:ring-2 focus:ring-opacity-50`}
                                >
                                    <User className="w-6 h-6" />
                                </button>
                                {isProfileMenuOpen && (
                                    <div
                                        style={{ backgroundColor: themeColors.BASE_BG }}
                                        className="absolute right-0 mt-3 w-56 shadow-xl rounded-lg border border-gray-500/50 z-50 py-2 origin-top-right animate-in fade-in zoom-in-95"
                                    >
                                        <div className="px-4 py-2 text-sm border-b border-gray-500/50" style={{ color: themeColors.DARK_TEXT }}>
                                            <p className="font-bold">{currentAdmin?.fullname || 'Admin User'}</p>
                                            <p className="text-xs" style={{ color: themeColors.MID_TEXT }}>Admin ID: {currentAdmin?.user_id}</p>
                                        </div>
                                        <div className="p-2">
                                            <button
                                                className="w-full flex items-center px-3 py-2 text-sm font-semibold hover:bg-red-50 transition-colors"
                                                onClick={handleLogout}
                                                style={{ color: themeColors.DANGER_COLOR || '#EF4444' }}
                                            >
                                                <LogOut className="w-4 h-4 mr-3" />
                                                Log Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>
                <div className="mt-2 lg:mt-0">
                    {renderComponent()}
                </div>
            </div>
        </div>
    );
}
