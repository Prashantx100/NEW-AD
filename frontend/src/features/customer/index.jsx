import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
import { cityAPI, locationAPI, sizeAPI, bookingAPI } from '../../services/api';
import { formatDate, alertMessage, getMaxDate } from '../../utils/customerUtils';

// --- Local Components ---
import CartView from './components/CartView';
import ProfileDetailsView from './components/ProfileDetailsView';
import ContentReviewView from './components/ContentReviewView';
import UnifiedCampaignsView from './components/UnifiedCampaignsView';
import OrderHistoryView from './components/OrderHistoryView';
import { ImageModal, ReviewModal } from './components/SharedComponents';

const itemsPerPage = 9;

export default function CustomerPortal() {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const { hoardings } = useHoardings();
    const { users } = useUsers();
    const { addOrder } = useOrders();
    const { addReview, getReviewByBookingId } = useReviews();
    const { themeMode } = useTheme();

    const [view, setView] = useState(() => {
        const searchParams = new URLSearchParams(location.search);
        return searchParams.get('view') || 'orders';
    });

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const currentView = searchParams.get('view');
        if (currentView && ['profile', 'tracking', 'orders', 'review', 'cart'].includes(currentView)) {
            setView(currentView);
        } else if (!currentView) {
            setView('orders');
        }
    }, [location.search]);

    const cartContext = useCart();
    const { cartItems, addToCart, removeFromCart, cartSummary: contextCartSummary, saveCart } = cartContext || {};

    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ city: '', location: '', size: '', startDate: '', endDate: '' });
    const [minPrice, setMinPrice] = useState(1000);
    const [maxPrice, setMaxPrice] = useState(50000);

    const [cities, setCities] = useState([]);
    const [locations, setLocations] = useState([]);
    const [sizes, setSizes] = useState([]);

    useEffect(() => {
        const fetchMasterData = async () => {
            try {
                const [citiesRes, locsRes, sizesRes] = await Promise.all([
                    cityAPI.getAll(), locationAPI.getAll(), sizeAPI.getAll()
                ]);
                setCities(Array.isArray(citiesRes) ? citiesRes : (citiesRes.data || []));
                setLocations(Array.isArray(locsRes) ? locsRes : (locsRes.data || []));
                setSizes(Array.isArray(sizesRes) ? sizesRes : (sizesRes.data || []));
            } catch (err) {
                console.error("Failed to fetch master data:", err);
            }
        };
        fetchMasterData();
    }, []);

    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    const [modalImageUrl, setModalImageUrl] = useState('');
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [selectedBookingForReview, setSelectedBookingForReview] = useState(null);
    const [initialReviewRating, setInitialReviewRating] = useState(5);

    if (!cartContext) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl font-bold text-red-600">Error loading application state. Please refresh.</div>
            </div>
        );
    }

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
            alertMessage("Please write about your experience.", "danger");
            return;
        }
        const bookingId = selectedBookingForReview?.booking_id ?? selectedBookingForReview?.id;
        const numericBookingId = Number(bookingId);
        
        if (!numericBookingId || isNaN(numericBookingId)) {
            alertMessage("Invalid booking. Please try again.", "danger");
            return;
        }
        try {
            await addReview({ booking_id: numericBookingId, rating: Number(reviewData.rating), comment, is_enabled: true });
            alertMessage("Review submitted successfully!", "success");
            closeReviewModal();
        } catch (err) {
            alertMessage(err?.message || "Failed to submit review.", "danger");
        }
    };

    const startDateRef = useRef(null);
    const endDateRef = useRef(null);

    const handlePriceRangeSelect = useCallback((e) => {
        const [min, max] = e.target.value.split('-').map(Number);
        setMinPrice(min);
        setMaxPrice(max);
        setCurrentPage(1);
    }, []);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        const filterKey = name || e.target.id.replace('-filter', '');
        setFilters(prev => ({ ...prev, [filterKey]: value }));
        setCurrentPage(1);
    };

    const filteredHoardings = useMemo(() => {
        const { city, location, size, startDate, endDate } = filters;
        if (startDate && endDate && new Date(startDate) >= new Date(endDate)) return [];
        return hoardings.filter(h => {
            const matchesSearch = searchTerm === '' || [h.name, h.address, h.city, h.location].some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesCity = !city || h.city === city;
            const matchesLocation = !location || h.location === location;
            const matchesSize = !size || h.size === size;
            const matchesPrice = h.rate >= minPrice && h.rate <= maxPrice;
            return matchesSearch && matchesCity && matchesLocation && matchesSize && matchesPrice && h.is_available;
        });
    }, [searchTerm, filters, minPrice, maxPrice, hoardings]);

    const totalPages = Math.ceil(filteredHoardings.length / itemsPerPage);
    const paginatedHoardings = filteredHoardings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const changePage = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 300, behavior: 'smooth' });
        }
    };

    const handleAddToCart = async (hoardingId, skipAlert = false) => {
        if (!isAuthenticated) {
            alertMessage("Please log in to book.", 'info');
            navigate('/login');
            return false;
        }
        if (user) {
            const currentUser = users.find(u => u.email === user.email);
            if (currentUser && !currentUser.is_active) {
                alertMessage("Account restricted. Contact support.", 'danger');
                return false;
            }
        }
        const hoarding = hoardings.find(h => h.id === hoardingId);
        const { startDate, endDate } = filters;
        if (!startDate || !endDate) {
            if (!skipAlert) alertMessage("Please select dates.", 'danger');
            return false;
        }
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        if (diffDays < 7 || diffDays > 30) {
            if (!skipAlert) alertMessage(diffDays < 7 ? "Min 7 days." : "Max 30 days.", 'danger');
            return false;
        }
        try {
            const availability = await bookingAPI.checkAvailability(hoardingId, startDate, endDate);
            if (!availability.available) {
                alertMessage(availability.message || "Not available.", 'danger');
                return false;
            }
        } catch (err) { console.error(err); }

        addToCart({ ...hoarding, startDate, endDate, days: diffDays, price: hoarding.rate * diffDays, bookingDates: `${startDate} to ${endDate}` });
        if (!skipAlert) alertMessage(`${hoarding.name} added!`, 'success');
        return true;
    };

    const handleBookNow = async (hoardingId) => {
        if (await handleAddToCart(hoardingId, true)) {
            setView('cart');
            alertMessage("Booking initiated.", 'success');
        }
    };

    const openImageModal = (urlOrId) => {
        let url = typeof urlOrId === 'string' && urlOrId.includes('/') ? (urlOrId.startsWith('http') ? urlOrId : `${import.meta.env.VITE_API_URL.replace('/api', '')}/${urlOrId}`) : `https://placehold.co/800x600?text=ID+${urlOrId}`;
        setModalImageUrl(url);
        setIsImageModalOpen(true);
    };

    const renderContent = () => {
        const commonProps = { setView, openImageModal, formatDate, alertMessage };
        switch (view) {
            case 'orders': return <OrderHistoryView {...commonProps} getReviewByBookingId={getReviewByBookingId} openReviewModal={openReviewModal} />;
            case 'profile': return <ProfileDetailsView {...commonProps} />;
            case 'tracking': return <UnifiedCampaignsView {...commonProps} />;
            case 'review': return <ContentReviewView {...commonProps} />;
            case 'cart': return <CartView {...{ cartItems, cartSummary: contextCartSummary, removeFromCart, setView, isCheckoutReady: contextCartSummary?.itemCount > 0, addOrder, saveCart, alertMessage }} />;
            default: return <OrderHistoryView {...commonProps} getReviewByBookingId={getReviewByBookingId} openReviewModal={openReviewModal} />;
        }
    };

    return (
        <>
            <style>{`
                :root {
                    --c-primary: ${THEME_CONFIG.light.PRIMARY_COLOR};
                    --c-secondary: ${THEME_CONFIG.light.SECONDARY_COLOR};
                    --c-base: ${THEME_CONFIG.light.BASE_BG};
                    --c-dark: ${THEME_CONFIG.light.DARK_TEXT};
                    --c-mid: ${THEME_CONFIG.light.MID_TEXT};
                    --c-hover: ${THEME_CONFIG.light.HOVER_BG};
                    --c-danger: ${THEME_CONFIG.light.DANGER_COLOR};
                    --c-success: ${THEME_CONFIG.light.SUCCESS_COLOR};
                }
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
                .bg-primary { background-color: var(--c-primary); }
                .text-primary { color: var(--c-primary); }
                .bg-secondary { background-color: var(--c-secondary); }
                .bg-bg { background-color: var(--c-base); }
                .text-text-dark { color: var(--c-dark); }
                .text-text-mid { color: var(--c-mid); }
                .bg-danger { background-color: var(--c-danger); }
                .bg-success { background-color: var(--c-success); }
                .card { background-color: var(--c-secondary); border: 1px solid var(--c-hover); box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
            `}</style>
            <Navbar />
            <div className="bg-bg min-h-[calc(100vh-64px)] pt-[6rem] transition-colors">{renderContent()}</div>
            <Footer />
            <ImageModal imageUrl={modalImageUrl} isOpen={isImageModalOpen} onClose={() => setIsImageModalOpen(false)} />
            <ReviewModal isOpen={isReviewModalOpen} onClose={closeReviewModal} onSubmit={handleReviewSubmit} bookingTitle={selectedBookingForReview?.hoarding || 'Booking'} initialRating={initialReviewRating} />
        </>
    );
}
