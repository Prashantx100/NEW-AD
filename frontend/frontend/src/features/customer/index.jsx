import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// --- Lucide React Imports ---
import {
    MonitorDot, ShoppingCart, Sun, Moon, Search,
    ChevronLeft, ChevronRight, BoxSelect, Container, Maximize,
    MapPin, Frown, Plus, ShoppingBag, UploadCloud, UserCheck, X,
    ArrowLeft, LogIn, Menu, Twitter, Linkedin, Instagram,
    User, Clock, Calendar, CreditCard,
    CheckCircle, XCircle, AlertCircle, FileText,
    Heart, Eye, EyeOff, Edit3, LayoutDashboard, Star
} from 'lucide-react';
import { THEME_CONFIG } from '../../utils/themeConstants';
import { useTheme } from '../../context/ThemeContext';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useOrders } from '../../context/OrderContext';
import { useHoardings } from '../../context/HoardingContext';
import { useUsers } from '../../context/UserContext';
import { useReviews } from '../../context/ReviewContext';
import { authAPI, cityAPI, locationAPI, sizeAPI, bookingAPI } from '../../services/api';
import BookingPaymentStatus from '../../components/BookingPaymentStatus';

// --- Configuration and Data ---

const LOCAL_THEME_CONFIG = {
    ...THEME_CONFIG,
    light: { ...THEME_CONFIG.light, ICON: Sun },
    dark: { ...THEME_CONFIG.dark, ICON: Moon }
};

// --- Mock Data ---

// HOARDING_DATA removed - using HoardingContext

// MOCK_ORDERS removed - using OrderContext
const MOCK_ORDERS = [];

const minRate = 1000;
const maxRate = 5000;
const itemsPerPage = 9;

// --- Utility Functions ---

/** Calculates the max date allowed for booking (Today + 6 months). */
const getMaxDate = (months) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toISOString().split('T')[0];
};

/** Formats date from YYYY-MM-DD to dd/mm/yy */
const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
};

/** Simulates a notification/alert without using the native alert() function. */
const alertMessage = (message, type = 'info') => {
    const currentTheme = localStorage.getItem('ams-theme') || 'light';
    const config = LOCAL_THEME_CONFIG[currentTheme];
    const color = type === 'success' ? config.SUCCESS_COLOR : (type === 'info' ? config.PRIMARY_COLOR : config.DANGER_COLOR);

    const container = document.createElement('div');
    container.innerHTML = message;
    container.style.cssText = `
        position: fixed; top: 1rem; right: 1rem; padding: 1rem; 
        background-color: ${color}; color: white; border-radius: 0.5rem; 
        box-shadow: 0 4px 12px rgba(0,0,0,0.2); z-index: 1000;
        opacity: 0; transition: transform 0.3s, opacity 0.3s;
        transform: translateX(100%); font-family: Inter, sans-serif;
    `;
    document.body.appendChild(container);

    requestAnimationFrame(() => {
        container.style.transform = 'translateX(0)';
        container.style.opacity = '1';
    });

    setTimeout(() => {
        container.style.transform = 'translateX(100%)';
        container.style.opacity = '0';
        setTimeout(() => {
            if (document.body.contains(container)) {
                document.body.removeChild(container);
            }
        }, 500);
    }, 5000);
};

// --- Component: Image Modal ---

const ImageModal = ({ imageUrl, isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[9000] p-4" onClick={onClose}>
            <div
                className="bg-bg rounded-xl shadow-2xl p-6 max-w-3xl w-full max-h-[90vh] overflow-auto card"
                onClick={e => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <div className="flex justify-between items-center border-b pb-3 mb-4 border-text-mid border-opacity-30">
                    <h3 className="text-xl font-bold text-text-dark">Live Hoarding Image</h3>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-hover-bg text-text-dark">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                {/* Simulated Image Placeholder based on Hoarding ID */}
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


// --- Component: Profile Dropdown Menu ---

const ProfileDropdown = ({ toggleDropdown, setDropdownOpen, setView }) => {
    const dropdownRef = useRef(null);

    const menuItems = [
        { name: "Profile Details", icon: User, view: 'profile' },
        { name: "Hoarding Tracker", icon: MapIcon, view: 'tracking' },
        { name: "Content Review", icon: CheckCircle, view: 'content-review' },
        { name: "Booking History/Orders", icon: ListOrdered, view: 'orders' },
    ];

    const handleClick = (view) => {
        setView(view);
        setDropdownOpen(false);
    };

    // Close dropdown when clicking outside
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


// Header component removed to use shared Navbar

// Footer imported from shared components


// --- Component: HomeView ---
const HomeView = ({
    filteredHoardings, paginatedHoardings, totalPages, currentPage,
    searchTerm, setSearchTerm, filters, handleFilterChange,
    minPrice, maxPrice, handlePriceRangeSelect,
    changePage, addToCart, handleBookNow, startDateRef, endDateRef, hoardings,
    cities = [], locations = [], sizes = []
}) => {
    // State for Custom Location Dropdown
    const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
    const locationDropdownRef = useRef(null);

    // Click outside handler for Location Dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (locationDropdownRef.current && !locationDropdownRef.current.contains(event.target)) {
                setLocationDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Unique locations and cities for filter dropdowns
    const uniqueLocations = useMemo(() => {
        let locs = locations.map(l => l.location_name);
        if (filters.city) {
            const selectedCity = cities.find(c => c.city_name === filters.city);
            if (selectedCity) {
                locs = locations.filter(l => l.city_id === selectedCity.city_id).map(l => l.location_name);
            }
        }
        return [...new Set(locs)].sort();
    }, [filters.city, locations, cities]);

    const renderPagination = () => {
        if (filteredHoardings.length <= itemsPerPage) return null;

        const createButton = (text, page, isDisabled) => (
            <button
                key={typeof text === 'string' ? page : `icon-${page}`}
                className={`min-w-[40px] h-10 px-3 py-2 rounded-lg font-semibold text-sm transition-colors ${isDisabled ? 'bg-secondary text-text-mid cursor-not-allowed opacity-50' :
                    (page === currentPage ? 'bg-primary text-white shadow-md' : 'bg-secondary text-text-dark hover:bg-hover-bg')
                    }`}
                disabled={isDisabled}
                onClick={() => changePage(page)}
            >
                {text}
            </button>
        );

        let buttons = [];
        buttons.push(createButton(<ChevronLeft className="w-4 h-4" />, currentPage - 1, currentPage === 1));

        const renderRange = (start, end) => {
            for (let i = start; i <= end; i++) {
                buttons.push(createButton(i.toString(), i, false));
            }
        };

        const ellipsis1Key = `ellipsis-1-${currentPage}`;
        const ellipsis2Key = `ellipsis-2-${currentPage}`;

        if (totalPages <= 7) {
            renderRange(1, totalPages);
        } else {
            if (currentPage <= 4) {
                renderRange(1, 5);
                buttons.push(<span key={ellipsis1Key} className="px-2 text-text-mid">...</span>);
                buttons.push(createButton(totalPages.toString(), totalPages, false));
            } else if (currentPage >= totalPages - 3) {
                buttons.push(createButton('1', 1, false));
                buttons.push(<span key={ellipsis1Key} className="px-2 text-text-mid">...</span>);
                renderRange(totalPages - 4, totalPages);
            } else {
                buttons.push(createButton('1', 1, false));
                buttons.push(<span key={ellipsis1Key} className="px-2 text-text-mid">...</span>);
                renderRange(currentPage - 1, currentPage + 1);
                buttons.push(<span key={ellipsis2Key} className="px-2 text-text-mid">...</span>);
                buttons.push(createButton(totalPages.toString(), totalPages, false));
            }
        }

        buttons.push(createButton(<ChevronRight className="w-4 h-4" />, currentPage + 1, currentPage === totalPages));

        return <div key={`pagination-${currentPage}`} className="flex justify-center items-center space-x-2 mt-8">{buttons}</div>;
    };


    return (
        <div id="home-view">
            {/* Hero Section with Search */}
            <section className="bg-primary pb-16 shadow-lg">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-white text-center">
                    <h2 className="text-4xl sm:text-5xl font-extrabold mb-3 pt-12">
                        Find Your Perfect Hoarding
                    </h2>
                    <p className="text-white text-opacity-80 text-lg mb-8">
                        Search real-time availability across Crossroads, Cities, and Sizes.
                    </p>

                    {/* Search and Filter Container */}
                    <div className="bg-bg card-container rounded-xl shadow-2xl p-4 sm:p-6 text-left">

                        {/* Main Search Input */}
                        <div className="relative mb-4">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-mid">
                                <Search className="w-5 h-5" />
                            </span>
                            <input
                                type="text"
                                id="search-input"
                                placeholder="Search by Crossroad Name or Address..."
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary"
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); changePage(1); }}
                            />
                        </div>

                        {/* Secondary Filters (City, Location, Size) */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
                            {/* City Filter */}
                            <select id="city-filter" name="city" className="p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary" onChange={handleFilterChange} value={filters.city}>
                                <option value="">All Cities</option>
                                {cities.map(c => (
                                    <option key={c.city_id} value={c.city_name}>{c.city_name}</option>
                                ))}
                            </select>

                            {/* Location Filter (Custom Dropdown with Scrollbar) */}
                            <div className="relative" ref={locationDropdownRef}>
                                <button
                                    onClick={() => setLocationDropdownOpen(!locationDropdownOpen)}
                                    className="w-full text-left p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary flex justify-between items-center truncate"
                                    type="button"
                                >
                                    <span className="truncate">{filters.location || "All Locations"}</span>
                                    <ChevronRight className={`w-4 h-4 ml-2 transition-transform duration-200 ${locationDropdownOpen ? 'rotate-90' : ''}`} />
                                </button>
                                {locationDropdownOpen && (
                                    <div className="absolute top-full left-0 w-full mt-1 bg-secondary border border-gray-300 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto custom-scrollbar">
                                        <div
                                            className={`p-3 hover:bg-hover-bg cursor-pointer text-text-dark ${filters.location === '' ? 'font-bold bg-primary bg-opacity-10' : ''}`}
                                            onClick={() => { handleFilterChange({ target: { name: 'location', value: '' } }); setLocationDropdownOpen(false); }}
                                        >
                                            All Locations
                                        </div>
                                        {uniqueLocations.map(loc => (
                                            <div
                                                key={loc}
                                                className={`p-3 hover:bg-hover-bg cursor-pointer border-t border-gray-200 dark:border-gray-700 text-text-dark ${filters.location === loc ? 'font-bold bg-primary bg-opacity-10' : ''}`}
                                                onClick={() => { handleFilterChange({ target: { name: 'location', value: loc } }); setLocationDropdownOpen(false); }}
                                            >
                                                {loc}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Size Filter */}
                            <select id="size-filter" name="size" className="p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary" onChange={handleFilterChange} value={filters.size}>
                                <option value="">All Sizes</option>
                                {sizes.map(s => (
                                    <option key={s.size_id} value={s.name}>{s.name}</option>
                                ))}
                            </select>

                            <div className="hidden lg:block"></div>
                        </div>

                        {/* Date & Price Filters */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Date Range Filters */}
                            <div className="grid grid-cols-2 gap-2">
                                <div className="min-w-0">
                                    <label htmlFor="startDate-filter" className="text-text-dark font-medium self-center text-sm whitespace-nowrap mb-1 block">From Date:</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            id="startDate-filter"
                                            name="startDate"
                                            ref={startDateRef}
                                            className="w-full p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary cursor-pointer"
                                            onChange={handleFilterChange}
                                            value={filters.startDate}
                                            min={minStartDate}
                                            onClick={(e) => e.target.showPicker && e.target.showPicker()}
                                        />
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <label htmlFor="endDate-filter" className="text-text-dark font-medium self-center text-sm whitespace-nowrap mb-1 block">To Date:</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            id="endDate-filter"
                                            name="endDate"
                                            ref={endDateRef}
                                            className="w-full p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary cursor-pointer"
                                            onChange={handleFilterChange}
                                            value={filters.endDate}
                                            min={minEndDate}
                                            max={maxEndDate}
                                            onClick={(e) => e.target.showPicker && e.target.showPicker()}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Price Range Dropdown (Replaces Slider) */}
                            <div className="flex flex-col">
                                <label htmlFor="price-range-filter" className="text-text-dark font-medium self-center text-sm whitespace-nowrap mb-1 block">Price Range:</label>
                                <select
                                    id="price-range-filter"
                                    className="p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary w-full"
                                    onChange={handlePriceRangeSelect}
                                    value={`${minPrice}-${maxPrice}`}
                                >
                                    <option value={`${minRate}-${maxRate}`}>All Prices</option>
                                    <option value="1000-2000">₹ 1,000 - ₹ 2,000</option>
                                    <option value="2000-3000">₹ 2,000 - ₹ 3,000</option>
                                    <option value="3000-4000">₹ 3,000 - ₹ 4,000</option>
                                    <option value="4000-5000">₹ 4,000 - ₹ 5,000</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Hoarding Inventory List Section */}
            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <h3 className="text-2xl font-bold mb-6 text-text-dark border-b pb-2">
                    Hoardings Inventory (<span id="total-hoardings-count">{filteredHoardings.length}</span> results found)
                </h3>

                {/* Responsive Grid for Hoarding Cards */}
                {paginatedHoardings.length > 0 ? (
                    <div id="hoarding-list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {paginatedHoardings.map(hoarding => {
                            const isAvailable = hoarding.is_available;
                            const availabilityText = isAvailable ? 'Available Now' : 'Booked/Disabled';
                            const bookButtonColor = isAvailable ? 'bg-primary hover:opacity-90' : 'bg-gray-400 cursor-not-allowed';
                            const bookButtonDisabled = isAvailable ? false : true;

                            let SizeIconComponent;
                            if (hoarding.size === 'Small (10x20)') {
                                SizeIconComponent = BoxSelect;
                            } else if (hoarding.size === 'Medium (20x40)') {
                                SizeIconComponent = Container;
                            } else {
                                SizeIconComponent = Maximize;
                            }

                            const defaultImageUrl = `https://placehold.co/400x250/374151/F9FAFB?text=Hoarding+No.+${hoarding.id}`;
                            const displayImage = hoarding.image_url || defaultImageUrl;

                            return (
                                <div key={hoarding.id} className="card rounded-xl flex flex-col h-full overflow-hidden">
                                    {/* Hoarding Image - use uploaded image when available */}
                                    <div className="relative overflow-hidden bg-gray-200 aspect-video">
                                        <img src={displayImage} alt={`Hoarding at ${hoarding.name}`} className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]" />
                                    </div>

                                    <div className="p-5 flex flex-col justify-between flex-grow">
                                        <div>
                                            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${isAvailable ? 'bg-success text-white' : 'bg-danger text-white'} mb-3 inline-block`}>
                                                {availabilityText}
                                            </span>
                                            <h4 className="text-xl font-bold text-primary mb-1">{hoarding.name}</h4>
                                            <p className="text-text-mid text-sm">{hoarding.side} Side - {hoarding.location}, {hoarding.city}</p>

                                            <div className="mt-2 text-sm space-y-2 border-t border-text-mid border-opacity-20 pt-3">
                                                <p className="text-text-dark font-medium flex items-center">
                                                    <SizeIconComponent className="w-4 h-4 mr-2 text-text-mid" />
                                                    Size: <span className="ml-1 font-semibold">{hoarding.size}</span>
                                                </p>
                                                <p className="text-text-dark font-medium flex items-center">
                                                    <MapPin className="w-4 h-4 mr-2 text-text-mid" />
                                                    Location: <span className="ml-1">{hoarding.address}</span>
                                                </p>
                                                <p className="text-3xl font-extrabold text-text-dark pt-2">
                                                    ₹ {hoarding.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                </p>
                                            </div>
                                        </div>
                                        {/* Action Buttons */}
                                        <div className="flex space-x-3 mt-4">
                                            <button
                                                className={`flex-1 py-2 rounded-lg text-white font-semibold ${bookButtonColor} transition-opacity`}
                                                disabled={bookButtonDisabled}
                                                onClick={() => handleBookNow(hoarding.id)}
                                            >
                                                Book Now
                                            </button>
                                            <button
                                                className="py-2 px-3 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors disabled:bg-gray-200 disabled:text-gray-500 disabled:border-gray-500"
                                                disabled={bookButtonDisabled}
                                                onClick={() => addToCart(hoarding.id)}
                                            >
                                                <Plus className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div id="no-results" className="text-center p-12 mt-8 rounded-xl bg-secondary card">
                        <Frown className="w-12 h-12 mx-auto mb-4 text-text-mid" />
                        <p className="text-xl font-medium text-text-dark">No hoardings available.</p>
                        <p className="text-text-mid">Try adjusting your search criteria or filters.</p>
                    </div>
                )}

                {/* Pagination Controls */}
                {renderPagination()}
            </main>
        </div>
    );
};

// --- Component: CartView ---
const CartView = ({ cartItems, cartSummary, removeFromCart, setView, isCheckoutReady, addOrder, saveCart }) => {
    console.log("Rendering CartView", { itemCount: cartItems?.length, summary: cartSummary });

    const [isProcessing, setIsProcessing] = useState(false);
    const navigate = useNavigate();

    // Simulate successful checkout/payment
    const handleProceedToPayment = async (imgInput, billingInfo) => {
        if (isProcessing) return;
        setIsProcessing(true);

        // Create Orders in Context
        const newOrderIdBase = `ORD-${Date.now()}`;

        // Handle Image Upload
        let imageUrl = null;
        let imageFile = null;
        if (imgInput && imgInput.files && imgInput.files[0]) {
            imageFile = imgInput.files[0];
            imageUrl = URL.createObjectURL(imageFile);
        }

        // Loop through cart items and create individual orders (or one order with multiple items?)
        // Requirement says "Order History" -> usually one order per hoarding booking or grouped?
        // Existing data structure is flat: { id: 'ORD001', hoardingId: 101 ... }
        // So we create multiple orders, one per cart item.

        try {
            const orderPromises = cartItems.map(async (item, index) => {
                const newOrder = {
                    id: `${newOrderIdBase}-${index + 1}`,
                    hoardingId: item.id,
                    hoarding: item.name, // Snapshot name
                    date: new Date().toISOString().split('T')[0],
                    total: item.price,
                    status: 'Completed', // Payment Simulated Success
                    startDate: item.startDate,
                    endDate: item.endDate,
                    imageStatus: imageUrl ? 'pending' : 'pending', // Pending review
                    imageUrl: imageUrl || 'https://placehold.co/800x600/CCCCCC/666666?text=No+Content', // Placeholder if no image
                    imageFile: imageFile, // Pass the actual file for backend upload
                    trackingStatus: 'pending', // Waiting for live content
                    side: item.side,
                    liveImageUrl: null,
                    billingInfo: billingInfo // Store billing info just in case
                };

                // Ensure total is valid
                if (!newOrder.total) {
                    console.warn("CartView: Item price missing, recalculating...", item);
                    // content of cart item: { rate, startDate, endDate, ... }
                    if (item.rate && item.startDate && item.endDate) {
                        const start = new Date(item.startDate);
                        const end = new Date(item.endDate);
                        const diffTime = Math.abs(end - start);
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
                        newOrder.total = item.rate * diffDays;
                    } else {
                        // Fallback to rate or 0 if all else fails
                        newOrder.total = item.rate || 0;
                    }
                }

                console.log("CartView: Adding order with payload:", newOrder);
                return addOrder(newOrder);
            });

            const results = await Promise.all(orderPromises);

            if (saveCart) saveCart([]);

            if (results && results.length > 0 && results[0]) {
                const createdBooking = results[0];
                const firstItem = cartItems[0];
                
                // Ensure we have a valid price
                let totalAmount = firstItem.price || firstItem.rate || 0;
                if (!totalAmount && firstItem.rate && firstItem.startDate && firstItem.endDate) {
                    const start = new Date(firstItem.startDate);
                    const end = new Date(firstItem.endDate);
                    const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;
                    totalAmount = firstItem.rate * diffDays;
                }

                navigate('/payment', {
                    state: {
                        booking_id: createdBooking.booking_id,
                        customer_id: createdBooking.user_id,
                        amount: totalAmount,
                        customer_name: billingInfo.name,
                        customer_email: billingInfo.email,
                        hoarding_name: firstItem.name,
                        hoarding_location: firstItem.location || firstItem.city || 'Location N/A',
                        booking_dates: `${firstItem.startDate} to ${firstItem.endDate}`
                    }
                });
            } else {
                alertMessage('Orders have been placed.', 'success');
                setView('orders');
            }
        } catch (error) {
            console.error("CartView: Error processing orders", error);
            alertMessage('Payment processing failed. Please try again.', 'danger');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div id="cart-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary">Booking Checkout</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content (Hoardings, Image Upload, Billing) */}
                <div className="lg:col-span-2 space-y-8">

                    {/* 1. Selected Hoardings (Cart Items) */}
                    <div>
                        <h3 className="text-2xl font-bold mb-4 text-text-dark border-b pb-2">Selected Hoardings</h3>
                        <div id="cart-items-list" className="space-y-4">
                            {cartItems.length === 0 ? (
                                <div id="empty-cart-message" className="text-center p-12 mt-4 rounded-xl bg-secondary card">
                                    <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-text-mid" />
                                    <p className="text-xl font-medium text-text-dark">Your cart is empty.</p>
                                    <p className="text-text-mid">Start by exploring our available hoardings!</p>
                                </div>
                            ) : (
                                cartItems.map(hoarding => {
                                    const defaultCartImage = `https://placehold.co/100x70/374151/F9FAFB?text=Hoarding+No.+${hoarding.id}`;
                                    const cartDisplayImage = hoarding.image_url || defaultCartImage;
                                    return (
                                        <div key={hoarding.id} className="card p-4 rounded-xl flex items-center space-x-4">
                                            <img src={cartDisplayImage} alt={hoarding.name} className="w-20 h-14 object-cover rounded-md flex-shrink-0" />
                                            <div className="flex-grow min-w-0">
                                                <p className="font-bold text-text-dark truncate">{hoarding.name}</p>
                                                <p className="text-text-mid text-sm">{hoarding.size} | {hoarding.city}, {hoarding.location}</p>
                                                <div className="text-xs text-text-mid mt-1">
                                                    <p className="font-medium text-text-dark">Dates: <span className="font-semibold">{hoarding.bookingDates}</span></p>
                                                </div>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className="font-extrabold text-xl text-primary">₹ {hoarding.price ? hoarding.price.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : hoarding.rate.toLocaleString('en-IN')}</p>
                                                <p className="text-xs text-text-mid">
                                                    {hoarding.days ? `${hoarding.days} days @ ₹${hoarding.rate.toLocaleString()}/day` : 'Flat Rate'}
                                                </p>
                                                <button onClick={() => removeFromCart(hoarding.id)} className="text-sm text-danger hover:text-opacity-80 mt-1 flex items-center justify-end">
                                                    <X className="w-4 h-4 inline-block align-middle mr-1" /> Remove
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* 2. Ad Content Image Upload (OPTIONAL) */}
                    <div className="card p-6 rounded-xl border-4 border-dashed border-gray-300">
                        <h3 className="text-xl font-bold mb-4 text-text-dark border-b pb-2 flex items-center">
                            <UploadCloud className="w-5 h-5 mr-2 text-primary" /> Advertisement Content Image
                        </h3>
                        <p className="text-sm text-text-mid mb-4">Upload your content image now, or later via your customer dashboard. Booking is allowed without an image.</p>
                        <input
                            type="file"
                            id="ad-image-upload"
                            accept="image/*"
                            className="w-full text-text-dark file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-green-600 file:text-white hover:file:bg-opacity-90 transition-colors"
                        />
                    </div>

                    {/* 3. Billing Details */}
                    <div className="card p-6 rounded-xl">
                        <h3 className="text-xl font-bold mb-4 text-text-dark border-b pb-2 flex items-center">
                            <UserCheck className="w-5 h-5 mr-2" /> Billing & Contact Information
                        </h3>
                        <form id="billing-form" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" id="billing-name" placeholder="Full Name (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" required onChange={() => setView(prev => prev)} />
                            <input type="email" id="billing-email" placeholder="Email Address (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" required onChange={() => setView(prev => prev)} />
                            <input type="tel" id="billing-phone" placeholder="Phone Number (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" required onChange={() => setView(prev => prev)} />
                            <input type="text" id="billing-company" placeholder="Company/GST (Optional)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary" />
                            <textarea id="billing-address" placeholder="Full Billing Address (Required)" className="p-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-secondary md:col-span-2" rows="2" required onChange={() => setView(prev => prev)}></textarea>
                        </form>
                    </div>

                    <button onClick={() => setView('home')} className="mt-6 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Search Hoardings
                    </button>
                </div>

                {/* Cart Summary (1/3 width) */}
                <div className="lg:col-span-1">
                    <div className="card p-6 rounded-xl sticky top-4">
                        <h3 className="text-2xl font-bold mb-4 text-text-dark border-b pb-2">Order Summary</h3>

                        <div className="space-y-3 text-text-dark">
                            <div className="flex justify-between">
                                <span className="text-text-mid">Total Items</span>
                                <span className="font-semibold">{cartSummary.itemCount}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-text-mid">Booking Subtotal</span>
                                <span className="font-semibold">₹ {cartSummary.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                            {/* Grand Total */}
                            <div className="flex justify-between font-bold text-xl pt-4 border-t border-text-mid border-opacity-30">
                                <span>Grand Total</span>
                                <span className="text-primary">₹ {cartSummary.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>

                        {(() => {
                            const hasImage = document.getElementById('ad-image-upload')?.files?.length > 0;
                            const hasName = document.getElementById('billing-name')?.value;
                            const hasEmail = document.getElementById('billing-email')?.value;
                            const hasPhone = document.getElementById('billing-phone')?.value;
                            const hasAddress = document.getElementById('billing-address')?.value;

                            // Simple check - in a real react app use state for form fields
                            // For this "mock" approach, we might not see immediate re-renders on input change 
                            // without state binding. To ensure it works, let's assume the user has to click 
                            // and if it fails, we show alert.

                            return (
                                <button
                                    id="checkout-button"
                                    className="w-full mt-6 py-3 px-6 rounded-lg text-white font-semibold bg-success hover:bg-opacity-90 transition-opacity disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    // disabled={!isCheckoutReady} // logic moved to onClick for better feedback
                                    onClick={() => {
                                        const imgInput = document.getElementById('ad-image-upload');
                                        const bName = document.getElementById('billing-name').value;
                                        const bEmail = document.getElementById('billing-email').value;
                                        const bPhone = document.getElementById('billing-phone').value;
                                        const bAddr = document.getElementById('billing-address').value;

                                        if (!imgInput || imgInput.files.length === 0) {
                                            alertMessage("Please upload an Advertisement Content Image to proceed.", "danger");
                                            return;
                                        }

                                        // Validation Patterns
                                        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                        const phonePattern = /^\d{10}$/;

                                        if (!bName.trim()) {
                                            alertMessage("Please enter your Full Name.", "danger");
                                            return;
                                        }
                                        if (!bEmail.trim() || !emailPattern.test(bEmail)) {
                                            alertMessage("Please enter a valid Email Address.", "danger");
                                            return;
                                        }
                                        if (!bPhone.trim() || !phonePattern.test(bPhone)) {
                                            alertMessage("Please enter a valid 10-digit Phone Number.", "danger");
                                            return;
                                        }
                                        if (!bAddr.trim()) {
                                            alertMessage("Please enter your Billing Address.", "danger");
                                            return;
                                        }

                                        const billingInfo = {
                                            name: bName, email: bEmail, phone: bPhone, address: bAddr
                                        };

                                        handleProceedToPayment(imgInput, billingInfo);
                                    }}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? 'Processing...' : 'Proceed to Payment'}
                                </button>
                            );
                        })()}
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- New Component: ProfileDetailsView ---
const ProfileDetailsView = ({ setView }) => {
    const { user, refreshUser } = useAuth();

    // 1. State for editing (Initialized from latest User Context)
    const [isEditing, setIsEditing] = useState(false);

    // Local form state
    const [formData, setFormData] = useState({
        fullname: user?.username || user?.fullname || '',
        email: user?.email || '',
        phone: user?.phone_number || ''
    });

    // Update form data when user context updates (e.g. on mount or sync)
    useEffect(() => {
        if (user) {
            setFormData({
                fullname: user.username || user.fullname || user.name || '',
                email: user.email || '',
                phone: user.phone_number || ''
            });
        }
    }, [user]);

    // 2. State for Password Change
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });

    // Visibility States for Profile Password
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

        // Validation
        if (!formData.fullname.trim()) {
            alertMessage("Full Name is required.", "danger");
            return;
        }

        try {
            await authAPI.updateProfile({
                username: formData.fullname,
                phone_number: formData.phone // Map to correct DB field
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

            {/* 1. Contact Information Card */}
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
                            title="Contact support to change email"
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

            {/* 2. Security / Password Section */}
            <div className="card p-6 rounded-xl space-y-4 shadow-lg h-min mb-6">
                <h3 className="text-xl font-bold text-text-dark border-b pb-2 flex justify-between items-center">
                    Security
                    {isChangingPassword && (
                        <button
                            onClick={() => setIsChangingPassword(false)}
                            className="text-text-mid text-sm font-medium hover:text-text-dark"
                        >
                            Cancel
                        </button>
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

            {/* Order History Section Removed from here */}

            <button onClick={() => setView('home')} className="mt-8 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Search
            </button>
        </div>
    );
};


// --- New Component: UnifiedCampaignsView (Merged Dashboard) ---

// --- New Component: ContentReviewView (List Layout) ---
const ContentReviewView = ({ setView, openImageModal }) => {
    const { orders } = useOrders();

    // Filter for orders that have content uploaded
    const contentOrders = useMemo(() => {
        return orders
            .filter(o => o.imageUrl) // Only show processed/uploaded content
            .sort((a, b) => new Date(b.startDate) - new Date(a.startDate)); // Use startDate for sort if date missing
    }, [orders]);

    return (
        <div id="content-review-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
                <CheckCircle className="w-7 h-7 mr-3" /> Ad Content Review
            </h2>
            <p className="text-text-mid mb-8">
                Track the approval status of your uploaded advertisement creatives.
            </p>

            <div className="card rounded-xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-text-mid divide-opacity-30">
                        <thead className="bg-hover-bg">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Campaign Details</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Content</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Approval Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-text-mid divide-opacity-10 text-text-dark">
                            {contentOrders.length > 0 ? (
                                contentOrders.map(order => (
                                    <tr key={order.id} className="hover:bg-hover-bg transition-colors">
                                        {/* 1. Campaign Details */}
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-primary text-base">{order.hoarding}</span>
                                                <span className="text-xs text-text-mid mt-1 font-mono">Order: {order.id}</span>
                                                <span className="text-xs text-text-dark mt-1">
                                                    {formatDate(order.startDate)} - {formatDate(order.endDate)}
                                                </span>
                                            </div>
                                        </td>

                                        {/* 2. Content Button */}
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-2 relative group text-left max-w-fit">
                                                <button
                                                    onClick={() => openImageModal(order.imageUrl)}
                                                    className="flex items-center text-sm font-semibold text-primary border border-primary px-3 py-1.5 rounded-lg hover:bg-primary hover:text-white transition-colors"
                                                >
                                                    <Eye className="w-4 h-4 mr-2" />
                                                    View Image
                                                </button>
                                                {order.imageStatus === 'rejected' && (
                                                    <div className="mt-2">
                                                        {order.adImageVersionsCount >= 2 ? (
                                                            <div className="text-xs text-red-500 font-medium">
                                                                Max upload limit reached. You cannot re-upload.
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col space-y-1">
                                                                <input
                                                                    type="file"
                                                                    accept="image/*"
                                                                    className="hidden"
                                                                    id={`upload-${order.booking_id}`}
                                                                    onChange={async (e) => {
                                                                        const file = e.target.files[0];
                                                                        if (file) {
                                                                            const formData = new FormData();
                                                                            formData.append('booking_id', order.booking_id);
                                                                            formData.append('image', file);
                                                                            try {
                                                                                const token = localStorage.getItem('accessToken');
                                                                                const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5006/api'}/ad-content/upload`, {
                                                                                    method: 'POST',
                                                                                    headers: { Authorization: `Bearer ${token}` },
                                                                                    body: formData
                                                                                });
                                                                                if (!response.ok) throw new Error("Upload failed");
                                                                                alertMessage('Ad content uploaded successfully!', 'success');
                                                                                // Ideally we would refresh orders here. Since we lack the refreshOrders prop here currently, we will just reload or let user navigate.
                                                                                window.location.reload();
                                                                            } catch (err) {
                                                                                alertMessage(err.message || 'Upload failed', 'danger');
                                                                            }
                                                                        }
                                                                    }}
                                                                />
                                                                <button
                                                                    onClick={() => document.getElementById(`upload-${order.booking_id}`).click()}
                                                                    className="text-primary hover:text-opacity-80 font-medium border border-primary px-2 py-1 rounded text-xs flex items-center justify-center"
                                                                >
                                                                    <UploadCloud className="w-3 h-3 inline mr-1" /> Re-upload
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </td>

                                        {/* 3. Status */}
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col items-start gap-1">
                                                {order.imageStatus === 'approved' && (
                                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-green-100 text-success border border-green-200 items-center">
                                                        <CheckCircle className="w-3 h-3 mr-1" /> Approved by Admin
                                                    </span>
                                                )}
                                                {order.imageStatus === 'rejected' && (
                                                    <>
                                                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-red-100 text-danger border border-red-200 items-center">
                                                            <XCircle className="w-3 h-3 mr-1" /> Rejected
                                                        </span>
                                                        <span className="text-xs text-danger mt-1 font-medium bg-red-50 p-1.5 rounded border border-red-100 max-w-xs">
                                                            Reason: {order.rejectionReason || "Please contact support"}
                                                        </span>
                                                    </>
                                                )}
                                                {(order.imageStatus === 'pending' || !order.imageStatus || order.imageStatus === 'awaiting_upload') && (
                                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200 items-center">
                                                        <Clock className="w-3 h-3 mr-1" /> Pending Approval
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="px-6 py-12 text-center text-text-mid">
                                        No uploaded content found. Visit "Your Orders" to upload creatives.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <button onClick={() => setView('home')} className="mt-8 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Home
            </button>
        </div>
    );
};


// --- New Component: UnifiedCampaignsView (Refined for Physical Tracking) ---
const UnifiedCampaignsView = ({ setView, openImageModal }) => {
    const { orders } = useOrders();

    // No filters/search needed as per request
    // Just sort by date logic if needed, or default
    const displayOrders = useMemo(() => {
        return [...orders].sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
    }, [orders]);

    return (
        <div id="unified-campaigns-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
                <MapPin className="w-7 h-7 mr-3" /> Physical Hoarding Tracking
            </h2>
            <p className="text-text-mid mb-8">
                View the live status of your hoarding campaigns.
            </p>

            <div className="card rounded-xl overflow-hidden shadow-md">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-text-mid divide-opacity-30">
                        <thead className="bg-hover-bg">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Campaign Booking Details</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Physical Tracking Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-text-mid divide-opacity-10 text-text-dark">
                            {displayOrders.length > 0 ? (
                                displayOrders.map(order => {
                                    // Tracking Logic
                                    const hasLiveImage = !!order.liveImageUrl;

                                    return (
                                        <tr key={order.id} className="hover:bg-hover-bg transition-colors">
                                            {/* 1. Campaign Detail (Crossroad, ID, Date) */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-primary text-base">{order.hoarding}</span>
                                                    <span className="text-xs text-text-mid mt-1 font-mono">Order ID: {order.id}</span>
                                                    <span className="text-xs text-text-dark mt-1 font-medium flex items-center">
                                                        <Calendar className="w-3 h-3 mr-1" />
                                                        {formatDate(order.startDate)} - {formatDate(order.endDate)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 2. Physical Tracking (Pending or View Proof Button) */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col items-start space-y-2">
                                                    {hasLiveImage ? (
                                                        <button
                                                            onClick={() => openImageModal(order.liveImageUrl)}
                                                            className="flex items-center text-xs border border-primary text-primary px-3 py-1.5 rounded hover:bg-primary hover:text-white transition shadow-sm font-semibold"
                                                        >
                                                            View Proof
                                                        </button>
                                                    ) : (
                                                        <span className="text-sm font-bold text-yellow-600 bg-yellow-50 px-3 py-1 rounded inline-block border border-yellow-200">
                                                            Pending
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="2" className="px-6 py-12 text-center text-text-mid">
                                        No campaigns found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <button onClick={() => setView('home')} className="mt-8 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Home
            </button>
        </div >
    );
};



export default function CustomerPortal() {
    // --- State Definitions ---
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const { hoardings } = useHoardings();
    const { users } = useUsers();
    const { addOrder } = useOrders();
    const { addReview, getReviewByBookingId } = useReviews(); // Review Context
    const { themeColors, toggleTheme, themeMode } = useTheme(); // Use Global Theme

    // Initialize view from URL or state to avoid flicker
    const [view, setView] = useState(() => {
        const searchParams = new URLSearchParams(location.search);
        return searchParams.get('view') || location.state?.view || 'home';
    });

    // Update view when location changes (popstate or navigation while mounted)
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const queryView = searchParams.get('view');
        if (queryView && queryView !== view) {
            setView(queryView);
        } else if (location.state?.view && location.state.view !== view) {
            setView(location.state.view);
        }
    }, [location]);

    const [highlightedOrderId, setHighlightedOrderId] = useState(null);

    // Use Global Cart Context
    // Use Global Cart Context safely
    const cartContext = useCart();

    // Safety check to prevent white screen of death
    if (!cartContext) {
        console.error("CartContext is missing in CustomerPortal!");
        return <div className="flex items-center justify-center min-h-screen">
            <div className="text-xl font-bold text-red-600">Error loading application state. Please refresh the page.</div>
        </div>;
    }

    const { cartItems, addToCart, removeFromCart, cartSummary: contextCartSummary, saveCart } = cartContext;
    // Removed local cartItems state and initialization logic
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        city: '',
        location: '',
        size: '',
        startDate: '',
        endDate: '',
    });
    const [minPrice, setMinPrice] = useState(minRate);
    const [maxPrice, setMaxPrice] = useState(maxRate);

    const [cities, setCities] = useState([]);
    const [locations, setLocations] = useState([]);
    const [sizes, setSizes] = useState([]);

    useEffect(() => {
        const fetchMasterData = async () => {
            try {
                const [citiesRes, locsRes, sizesRes] = await Promise.all([
                    cityAPI.getAll(),
                    locationAPI.getAll(),
                    sizeAPI.getAll()
                ]);
                setCities(Array.isArray(citiesRes) ? citiesRes : (citiesRes.data || []));
                setLocations(Array.isArray(locsRes) ? locsRes : (locsRes.data || []));
                setSizes(Array.isArray(sizesRes) ? sizesRes : (sizesRes.data || []));
            } catch (err) {
                console.error("Failed to fetch master data for customer portal:", err);
            }
        };
        fetchMasterData();
    }, []);

    // State for Image Modal
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [modalImageUrl, setModalImageUrl] = useState('');

    // State for Review Modal
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [selectedBookingForReview, setSelectedBookingForReview] = useState(null);
    const [initialReviewRating, setInitialReviewRating] = useState(5);

    const openReviewModal = (booking, rating = 5) => {
        setSelectedBookingForReview(booking);
        setInitialReviewRating(rating);
        setIsReviewModalOpen(true);
    };

    const closeReviewModal = () => {
        setIsReviewModalOpen(false);
        setSelectedBookingForReview(null);
    };

    const handleReviewSubmit = async (reviewData) => {
        if (!user) {
            alertMessage("You must be logged in to submit a review.", "danger");
            return;
        }
        const comment = (reviewData.comment || "").trim();
        if (!comment) {
            alertMessage("Please write about your experience before submitting.", "danger");
            return;
        }
        const bookingId = selectedBookingForReview?.booking_id ?? selectedBookingForReview?.id;
        const numericBookingId = typeof bookingId === "string" && bookingId.startsWith("ORD-")
            ? parseInt(bookingId.replace("ORD-", ""), 10)
            : Number(bookingId);
        if (!numericBookingId || isNaN(numericBookingId)) {
            alertMessage("Invalid booking. Please try again.", "danger");
            return;
        }
        const newReview = {
            booking_id: numericBookingId,
            rating: Math.min(5, Math.max(1, Number(reviewData.rating) || 5)),
            comment,
            is_enabled: true,
        };
        try {
            await addReview(newReview);
            alertMessage("Review submitted successfully!", "success");
            closeReviewModal();
        } catch (err) {
            alertMessage(err?.message || "Failed to submit review. Please try again.", "danger");
        }
    };

    // --- Refs for Date Constraints ---
    const startDateRef = useRef(null);
    const endDateRef = useRef(null);

    // --- Date min/max helpers ---
    const minStartDate = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 7);
        return d.toISOString().split('T')[0];
    }, []);
    const minEndDate = useMemo(() => {
        if (!filters.startDate) return minStartDate;
        const d = new Date(filters.startDate);
        d.setDate(d.getDate() + 7);
        return d.toISOString().split('T')[0];
    }, [filters.startDate, minStartDate]);
    const maxEndDate = useMemo(() => {
        if (!filters.startDate) return '';
        const d = new Date(filters.startDate);
        d.setDate(d.getDate() + 30);
        return d.toISOString().split('T')[0];
    }, [filters.startDate]);

    // --- Price Range Logic ---
    // --- Price Range Logic (Dropdown) ---
    const handlePriceRangeSelect = useCallback((e) => {
        const [min, max] = e.target.value.split('-').map(Number);
        setMinPrice(min);
        setMaxPrice(max);
        setCurrentPage(1);
    }, []);

    // --- Filter Logic ---
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        const filterKey = name || e.target.id.replace('-filter', '');

        setFilters(prev => ({ ...prev, [filterKey]: value }));
        setCurrentPage(1);
    };

    // Combine all filtering logic into a useMemo hook for efficiency
    const filteredHoardings = useMemo(() => {
        const { city, location, size, startDate, endDate } = filters;

        if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
            if (view === 'home') {
                alertMessage("The 'To Date' must be after the 'From Date'.", 'danger');
            }
            return [];
        }

        return hoardings.filter(hoarding => {
            const matchesSearch = searchTerm === '' ||
                hoarding.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                hoarding.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                hoarding.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                hoarding.location.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesCity = !city || hoarding.city === city;
            const matchesLocation = !location || hoarding.location === location;
            const matchesSize = !size || hoarding.size === size;

            const matchesPrice = hoarding.rate >= minPrice && hoarding.rate <= maxPrice;
            const matchesAvailability = hoarding.is_available;

            return matchesSearch && matchesCity && matchesLocation && matchesSize && matchesPrice && matchesAvailability;
        });
    }, [searchTerm, filters, minPrice, maxPrice, view, hoardings]);

    // --- Pagination Logic ---
    const totalPages = Math.ceil(filteredHoardings.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedHoardings = filteredHoardings.slice(startIndex, startIndex + itemsPerPage);

    const changePage = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 300, behavior: 'smooth' });
        }
    };

    // --- Cart Logic (Delegated to Context, Wrappers for Alerts) ---
    const handleAddToCart = async (hoardingId, skipAlert = false) => {
        if (!isAuthenticated) {
            alertMessage("Please log in to book a hoarding.", 'info');
            navigate('/login');
            return false;
        }

        // Check Account Status
        if (user) {
            const currentUser = users.find(u => u.email === user.email);
            if (currentUser && !currentUser.is_active) {
                alertMessage("Your account has been restricted. Please contact support.", 'danger');
                return false;
            }
        }

        const hoarding = hoardings.find(h => h.id === hoardingId);
        const { startDate, endDate } = filters;

        if (!startDate || !endDate) {
            if (!skipAlert) alertMessage("Please select a 'From Date' and 'To Date'.", 'danger');
            return false;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();
        today.setHours(0,0,0,0);

        const minStart = new Date(today);
        minStart.setDate(minStart.getDate() + 7);

        if (start < minStart) {
            if (!skipAlert) alertMessage("You can only book hoardings 7 days in advance.", 'danger');
            return false;
        }

        const diffTime = end - start;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive

        if (diffDays < 7) {
            if (!skipAlert) alertMessage("Minimum booking duration is 7 days.", 'danger');
            return false;
        }

        if (diffDays > 30) {
            if (!skipAlert) alertMessage("Maximum booking duration is 1 month (30 days).", 'danger');
            return false;
        }

        // Check if already in cart (context might allow duplicates, but let's prevent for logic)
        const cartItemExists = cartItems.some(item =>
            item.id === hoardingId &&
            item.startDate === startDate &&
            item.endDate === endDate
        );

        if (cartItemExists) {
            if (!skipAlert) alertMessage(`${hoarding.name} is already in your cart.`, 'info');
            return false;
        }

        // --- NEW: Real-time Availability Check ---
        try {
            const availability = await bookingAPI.checkAvailability(hoardingId, startDate, endDate);
            if (!availability.available) {
                alertMessage(availability.message || "This hoarding is not available for the selected dates.", 'danger');
                return false;
            }
        } catch (err) {
            console.error("Availability check failed:", err);
            // Non-blocking fallback? Or block? User said "it should show that message"
            // If the check fails (e.g. server down), we might want to warn or proceed.
            // But if the server is down, the booking will fail anyway later.
        }
        // --- END NEW CHECK ---

        const totalPrice = hoarding.rate * diffDays;

        const cartItem = {
            ...hoarding,
            startDate: startDate,
            endDate: endDate,
            days: diffDays,
            price: totalPrice,
            bookingDates: `${startDate} to ${endDate} (${diffDays} days)`
        };

        addToCart(cartItem);
        if (!skipAlert) alertMessage(`${hoarding.name} added to cart!`, 'success');
        return true;
    };

    const handleBookNow = async (hoardingId) => {
        // Double Check Account Status for direct booking
        if (user) {
            const currentUser = users.find(u => u.email === user.email);
            if (currentUser && !currentUser.is_active) {
                alertMessage("Your account has been restricted.", 'danger');
                return;
            }
        }

        const hoarding = hoardings.find(h => h.id === hoardingId);
        
        // Let handleAddToCart do all the validations, skip its success alert
        const success = await handleAddToCart(hoardingId, true);
        
        if (success) {
            setView('cart');
            alertMessage(`Booking initiated for ${hoarding.name}.`, 'success');
        }
    };

    const handleRemoveFromCart = (hoardingId) => {
        removeFromCart(hoardingId);
        alertMessage(`Item removed.`, 'danger');
    };

    const isCheckoutReady = contextCartSummary?.itemCount > 0;

    // --- Image Modal Logic ---
    const openImageModal = (hoardingIdOrUrl) => {
        let url = '';
        if (typeof hoardingIdOrUrl === 'string' && (hoardingIdOrUrl.startsWith('http') || hoardingIdOrUrl.startsWith('uploads/') || hoardingIdOrUrl.startsWith('/uploads'))) {
            url = hoardingIdOrUrl.startsWith('http') ? hoardingIdOrUrl : `${import.meta.env.VITE_API_URL || 'http://localhost:5006/api'}`.replace('/api', '/') + (hoardingIdOrUrl.startsWith('/') ? hoardingIdOrUrl.substring(1) : hoardingIdOrUrl);
        } else {
            // Mock image URL based on ID
            url = `https://placehold.co/800x600/1A1265/F9FAFB?text=Live+View+of+ID+${hoardingIdOrUrl}`;
        }
        setModalImageUrl(url);
        setIsImageModalOpen(true);
    };

    const closeImageModal = () => {
        setIsImageModalOpen(false);
        setModalImageUrl('');
    };

    // --- Component: Review Modal ---
    const ReviewModal = ({ isOpen, onClose, onSubmit, bookingTitle, initialRating = 5 }) => {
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


    // --- Initialization Effect (Theme, Date Constraints) ---
    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        // Calculate 7 days from today for minimum start date
        const minStartDate = new Date();
        minStartDate.setDate(minStartDate.getDate() + 7);
        const minStartDateStr = minStartDate.toISOString().split('T')[0];

        const maxDate = getMaxDate(6);

        if (startDateRef.current) {
            startDateRef.current.min = minStartDateStr;
            startDateRef.current.max = maxDate;

            // Add listener to update End Date constraints based on Start Date
            startDateRef.current.addEventListener('change', (e) => {
                const selectedStart = new Date(e.target.value);
                if (isNaN(selectedStart)) return;

                // Max End Date = Start + 30 days
                const maxEndDate = new Date(selectedStart);
                maxEndDate.setDate(maxEndDate.getDate() + 30);

                // Min End Date = Start (or Start + 1, but technically hoarding can be 1 day? 
                // User said "book hoarding minimum for 7 days". 
                // So Min End Date = Start + 7 days
                const minEndDate = new Date(selectedStart);
                minEndDate.setDate(minEndDate.getDate() + 7);

                if (endDateRef.current) {
                    endDateRef.current.min = minEndDate.toISOString().split('T')[0];
                    endDateRef.current.max = maxEndDate.toISOString().split('T')[0];
                    endDateRef.current.value = ""; // Reset end date to force valid selection
                }
            });
        }
    }, []);

    // Effect to ensure the current page is valid after filtering
    useEffect(() => {
        if (currentPage > totalPages && totalPages > 0) {
            setCurrentPage(totalPages);
        } else if (currentPage > 1 && totalPages === 0) {
            setCurrentPage(1);
        }
    }, [filteredHoardings.length, totalPages, currentPage]);



    // --- New Component: OrderHistoryView ---
    const OrderHistoryView = ({ setView, getReviewByBookingId, openReviewModal }) => {
        const { orders, refreshOrders, cancelOrder } = useOrders();

        // Sort orders by date (newest first)
        const sortedOrders = useMemo(() => {
            return [...orders].sort((a, b) => new Date(b.date) - new Date(a.date));
        }, [orders]);

        return (
            <div id="order-history-view" className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <h2 className="text-3xl font-bold mb-6 text-primary flex items-center">
                    <ShoppingBag className="w-7 h-7 mr-3" /> Order History
                </h2>

                <div className="card p-6 rounded-xl space-y-4 shadow-lg h-min">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-text-mid divide-opacity-30">
                            <thead className="bg-hover-bg">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Order ID</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Hoarding</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Duration</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Total</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Ad Content</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Review</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-text-mid uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-text-mid divide-opacity-10 text-text-dark">
                                {sortedOrders.length > 0 ? (
                                    sortedOrders.map(order => (
                                        <tr key={order.id} className="hover:bg-hover-bg transition-colors">
                                            <td className="px-4 py-3 text-sm font-mono text-primary">{order.id}</td>
                                            <td className="px-4 py-3 text-sm font-medium">{order.hoarding}</td>
                                            <td className="px-4 py-3 text-sm text-text-mid">
                                                {formatDate(order.startDate)} - {formatDate(order.endDate)}
                                            </td>
                                            <td className="px-4 py-3 text-sm font-bold text-text-dark">
                                                ₹ {order.total.toLocaleString('en-IN')}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {(order.imageUrl && order.imageStatus !== 'rejected') || (order.imageStatus === 'rejected' && order.adImageVersionsCount >= 2) ? (
                                                    <div className="flex flex-col gap-1 inline-flex">
                                                        {order.imageStatus === 'rejected' ? (
                                                            <span className="text-danger font-medium flex items-center text-xs" title={`Reason: ${order.rejectionReason} (Max retries reached)`}>
                                                                <XCircle className="w-3 h-3 mr-1" /> Rejected (Limit Reached)
                                                            </span>
                                                        ) : (
                                                            <span className="text-success font-medium flex items-center text-xs">
                                                                <CheckCircle className="w-3 h-3 mr-1" /> Uploaded
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-start gap-1.5">
                                                        {order.imageStatus === 'rejected' && (
                                                            <span className="text-danger font-medium flex items-center text-xs" title={`Reason: ${order.rejectionReason}`}>
                                                                <XCircle className="w-3 h-3 mr-1" /> Rejected (Please re-upload)
                                                            </span>
                                                        )}
                                                        <div className="flex items-center mt-1">
                                                            <input
                                                                type="file"
                                                                id={`upload-${order.booking_id}`}
                                                                accept="image/*"
                                                                className="hidden"
                                                                onChange={async (e) => {
                                                                    const file = e.target.files[0];
                                                                    if (file) {
                                                                        const formData = new FormData();
                                                                        formData.append('booking_id', order.booking_id);
                                                                        formData.append('image', file);
                                                                        try {
                                                                            // Need to grab token since API uses it
                                                                            const token = localStorage.getItem('accessToken');
                                                                            const response = await fetch(`${import.meta.env.VITE_API_URL}/ad-content/upload`, {
                                                                                method: 'POST',
                                                                                headers: { Authorization: `Bearer ${token}` },
                                                                                body: formData
                                                                            });
                                                                            if (!response.ok) throw new Error("Upload failed");
                                                                            alertMessage('Ad content uploaded successfully!', 'success');
                                                                            if (refreshOrders) refreshOrders();
                                                                        } catch (err) {
                                                                            alertMessage(err.message || 'Upload failed', 'danger');
                                                                        }
                                                                    }
                                                                }}
                                                            />
                                                            <button
                                                                onClick={() => document.getElementById(`upload-${order.booking_id}`).click()}
                                                                className="text-primary hover:text-opacity-80 font-medium border border-primary px-2 py-1 rounded text-xs"
                                                            >
                                                                <UploadCloud className="w-3 h-3 inline mr-1" /> {order.imageStatus === 'rejected' ? 'Re-upload' : 'Upload'}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {(() => {
                                                    const review = getReviewByBookingId(order.booking_id ?? order.id);
                                                    if (review) {
                                                        return (
                                                            <div>
                                                                <div className="flex text-amber-500">
                                                                    {[...Array(5)].map((_, i) => (
                                                                        <span key={i} className={i < review.rating ? "text-amber-500" : "text-gray-300"}>★</span>
                                                                    ))}
                                                                </div>
                                                                {review.comment && <p className="text-xs text-text-mid mt-0.5 max-w-[200px] truncate" title={review.comment}>{review.comment}</p>}
                                                                {!review.is_enabled && <span className="text-xs text-red-500">(Disabled)</span>}
                                                            </div>
                                                        );
                                                    }
                                                    return (
                                                        <div className="flex flex-col gap-2 relative group text-left">
                                                            <button
                                                                onClick={() => openReviewModal(order)}
                                                                disabled={!order.hoarding_is_available || !['active', 'completed'].includes(order.trackingStatus)}
                                                                className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-colors w-full"
                                                            >
                                                                <Star className="w-4 h-4" />
                                                                Write Review
                                                            </button>
                                                            {(!order.hoarding_is_available || !['active', 'completed'].includes(order.trackingStatus)) && (
                                                                <div className="absolute top-full mt-2 w-48 p-2 bg-gray-800 text-white text-xs rounded shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 left-1/2 -translate-x-1/2 before:content-[''] before:absolute before:-top-1 before:left-1/2 before:-translate-x-1/2 before:border-4 before:border-transparent before:border-b-gray-800">
                                                                    You can only write a review once the physical hoarding tracking is live or completed, and the hoarding is currently available.
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })()}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {(() => {
                                                    const bookingCreatedAt = new Date(order.date || order.booking_date);
                                                    const now = new Date();
                                                    const hoursSinceCreation = (now - bookingCreatedAt) / (1000 * 60 * 60);
                                                    const canCancel = hoursSinceCreation <= 48 && order.trackingStatus !== 'cancelled';

                                                    if (order.trackingStatus === 'cancelled') {
                                                        return <span className="text-danger font-medium text-xs">Cancelled</span>;
                                                    }

                                                    if (canCancel) {
                                                        return (
                                                            <button
                                                                onClick={async () => {
                                                                    if(window.confirm('Are you sure you want to cancel this booking?')) {
                                                                        try {
                                                                            await cancelOrder(order.booking_id ?? order.id);
                                                                            alertMessage('Booking cancelled successfully', 'success');
                                                                        } catch(err) {
                                                                            alertMessage(err.message || 'Failed to cancel', 'danger');
                                                                        }
                                                                    }
                                                                }}
                                                                className="text-danger hover:text-opacity-80 font-medium border border-danger px-2 py-1 rounded text-xs flex items-center bg-danger/10"
                                                            >
                                                                <XCircle className="w-3 h-3 mr-1" /> Cancel
                                                            </button>
                                                        );
                                                    }

                                                    return <span className="text-text-mid text-xs" title="Cancellations are only allowed within 48 hours of booking creation.">Cannot Cancel</span>;
                                                })()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-8 text-center text-text-mid">
                                            No past orders found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <button onClick={() => setView('home')} className="mt-8 py-3 px-6 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors flex items-center">
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Search
                </button>
            </div>
        );
    };


    // --- Content Renderer Logic (Updated) ---
    const renderContent = () => {
        const homeProps = {
            filteredHoardings, paginatedHoardings, totalPages, currentPage,
            searchTerm, setSearchTerm, filters, handleFilterChange,
            minPrice, maxPrice, handlePriceRangeSelect,
            changePage, addToCart: handleAddToCart, handleBookNow, startDateRef, endDateRef,
            hoardings, cities, locations, sizes
        };

        const cartProps = {
            cartItems, cartSummary: contextCartSummary, removeFromCart: handleRemoveFromCart, setView, isCheckoutReady, addOrder, saveCart
        };

        switch (view) {
            case 'home':
                return <HomeView {...homeProps} />;
            case 'cart':
                return <CartView {...cartProps} />;
            case 'profile':
                return <ProfileDetailsView setView={setView} />;
            case 'content-review':
                return <ContentReviewView setView={setView} openImageModal={openImageModal} />;
            case 'orders':
                return <OrderHistoryView setView={setView} getReviewByBookingId={getReviewByBookingId} openReviewModal={openReviewModal} />;
            case 'tracking':
            case 'image-verification':
                // Unified View for remaining campaign management
                return <UnifiedCampaignsView setView={setView} openImageModal={openImageModal} />;
            default:
                return <HomeView {...homeProps} />;
        }
    };

    console.log("CustomerPortal Rendering", { view, user: contextCartSummary });

    return (
        <>
            {/* Custom Styles for Theming and Dual Slider */
                /* Removed Font Import to allow global index.css to handle it */
            }
            <style>{`
                
                /* Default/Fallback CSS Variables for Tailwind Customization */
                :root {
                    --c-primary: ${THEME_CONFIG.light.PRIMARY_COLOR};
                    --c-secondary: ${THEME_CONFIG.light.SECONDARY_COLOR};
                    --c-base: ${THEME_CONFIG.light.BASE_BG};
                    --c-dark: ${THEME_CONFIG.light.DARK_TEXT};
                    --c-mid: ${THEME_CONFIG.light.MID_TEXT};
                    --c-hover: ${THEME_CONFIG.light.HOVER_BG};
                    --c-danger: ${THEME_CONFIG.light.DANGER_COLOR};
                    --c-success: ${THEME_CONFIG.light.SUCCESS_COLOR};
                    font-family: 'Inter', sans-serif;
                }
                /* Custom Theme Selectors based on JS-added classes (light/dark) */
                .dark {
                    --c-primary: ${THEME_CONFIG.dark.PRIMARY_COLOR};
                    --c-secondary: ${THEME_CONFIG.dark.SECONDARY_COLOR};
                    --c-base: ${THEME_CONFIG.dark.BASE_BG};
                    --c-dark: ${THEME_CONFIG.dark.DARK_TEXT};
                    --c-mid: ${THEME_CONFIG.dark.MID_TEXT};
                    --c-hover: ${THEME_CONFIG.dark.HOVER_BG};
                    --c-danger: ${THEME_CONFIG.dark.DANGER_COLOR};
                    --c-success: ${THEME_CONFIG.dark.SUCCESS_COLOR};
                }
                
                /* Tailwind Configuration Mappings */
                .bg-primary { background-color: var(--c-primary); }
                .text-primary { color: var(--c-primary); }
                .border-primary { border-color: var(--c-primary); }
                .bg-secondary { background-color: var(--c-secondary); }
                .bg-bg { background-color: var(--c-base); }
                .text-text-dark { color: var(--c-dark); }
                .text-text-mid { color: var(--c-mid); }
                .hover\\:bg-hover-bg:hover { background-color: var(--c-hover); }
                .bg-danger { background-color: var(--c-danger); }
                .text-danger { color: var(--c-danger); }
                .bg-success { background-color: var(--c-success); }

                /* Card Style - Uses secondary background color */
                .card { 
                    background-color: var(--c-secondary); 
                    border: 1px solid var(--c-hover); 
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
                }

                /* --- Dual Range Slider Custom CSS --- */
                #dual-range-container {
                    position: relative;
                    height: 1.5rem; 
                    width: 100%;
                }

                #slider-track, #slider-fill {
                    position: absolute;
                    height: 6px;
                    border-radius: 3px;
                    top: 50%;
                    transform: translateY(-50%);
                }

                #slider-track {
                    width: 100%;
                }

                /* Slider Inputs */
                #min-price-slider, #max-price-slider {
                    position: absolute;
                    width: 100%;
                    -webkit-appearance: none;
                    pointer-events: none; /* Allows click-through for the track and fill */
                    height: 1.5rem; 
                    background: transparent;
                    top: 0;
                    z-index: 2;
                }

                /* Slider Thumb Styling */
                #min-price-slider::-webkit-slider-thumb, 
                #max-price-slider::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 15px;
                    height: 15px;
                    background: var(--c-primary);
                    cursor: pointer;
                    border-radius: 50%;
                    box-shadow: 0 0 0 4px var(--c-base); /* Ring uses the base BG color */
                    margin-top: 0px; 
                    pointer-events: all; /* Make thumbs clickable */
                }

                #min-price-slider { z-index: 3; }
                #max-price-slider { z-index: 4; }
                
                /* Ensure all inputs use the correct background color */
                input[type="text"], input[type="email"], input[type="tel"], textarea, select, input[type="date"] {
                    background-color: var(--c-secondary);
                    color: var(--c-dark);
                }

            `}</style>

            {/* 1. Header Component (Replaced with Shared Navbar) */}
            <Navbar />

            {/* 2. Main Content View - Added margin-top to clear the fixed header */}
            <div className="bg-bg min-h-[calc(100vh-64px)] transition-colors duration-300 pt-[6rem]">
                {renderContent()}
            </div>

            {/* Image Modal for Tracking View */}
            <ImageModal
                imageUrl={modalImageUrl}
                isOpen={isImageModalOpen}
                onClose={closeImageModal}
            />

            {/* 3. Footer Component (New Component) */}
            <Footer />

            <ReviewModal
                isOpen={isReviewModalOpen}
                onClose={closeReviewModal}
                onSubmit={handleReviewSubmit}
                bookingTitle={selectedBookingForReview ? selectedBookingForReview.hoarding : 'Booking'}
                initialRating={initialReviewRating}
            />
        </>
    );
}

