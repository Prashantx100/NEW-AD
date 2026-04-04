import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/layout/Layout";
import { useHoardings } from "../../context/HoardingContext";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { THEME_CONFIG } from "../../utils/themeConstants";
import { cityAPI, locationAPI, sizeAPI } from "../../services/api";
import { fetchAPI } from "../../core/lib/api";
import { Search, ChevronLeft, ChevronRight, MapPin, Plus, Frown, BoxSelect, Container, Maximize, Star } from "lucide-react";

const minRate = 0;
const maxRate = 1000000;
const itemsPerPage = 9;
const getDatabaseRate = (hoarding) => Number(hoarding?.base_price ?? hoarding?.rate ?? 0);

const alertMessage = (message, type = 'info') => {
  const currentTheme = localStorage.getItem('ams-theme') || 'light';
  const config = THEME_CONFIG[currentTheme];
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

export default function SearchPage() {
  const navigate = useNavigate();
  const { hoardings } = useHoardings();
  const { isAuthenticated } = useAuth();
  const cartContext = useCart();
  const addToCart = cartContext?.addToCart;

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ city: "", location: "", size: "", startDate: "", endDate: "" });

  // Date constraint helpers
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
  const [minPrice, setMinPrice] = useState(minRate);
  const [maxPrice, setMaxPrice] = useState(maxRate);
  const [cities, setCities] = useState([]);
  const [locations, setLocations] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [unavailableHoardingIds, setUnavailableHoardingIds] = useState([]);

  const [locationDropdownOpen, setLocationDropdownOpen] = useState(false);
  const locationDropdownRef = useRef(null);
  const startDateRef = useRef(null);
  const endDateRef = useRef(null);

  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const [citiesRes, locsRes, sizesRes] = await Promise.all([
          cityAPI.getAll(),
          locationAPI.getAll(),
          sizeAPI.getAll(),
        ]);
        setCities(Array.isArray(citiesRes) ? citiesRes : citiesRes?.data || []);
        setLocations(Array.isArray(locsRes) ? locsRes : locsRes?.data || []);
        setSizes(Array.isArray(sizesRes) ? sizesRes : sizesRes?.data || []);
      } catch (e) {
        console.error("Failed to fetch master data", e);
      }
    };
    fetchMasterData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (locationDropdownRef.current && !locationDropdownRef.current.contains(event.target)) {
        setLocationDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchAvailabilityOverview = async () => {
      if (!filters.startDate || !filters.endDate) {
        setUnavailableHoardingIds([]);
        return;
      }

      if (new Date(filters.startDate) >= new Date(filters.endDate)) {
        setUnavailableHoardingIds([]);
        return;
      }

      try {
        const response = await fetchAPI(`/availability-overview?start_date=${filters.startDate}&end_date=${filters.endDate}`);
        setUnavailableHoardingIds(response?.unavailableHoardingIds || response?.data?.unavailableHoardingIds || []);
      } catch (error) {
        console.error('Failed to fetch availability overview', error);
        setUnavailableHoardingIds([]);
      }
    };

    fetchAvailabilityOverview();
  }, [filters.startDate, filters.endDate]);

  const uniqueLocations = useMemo(() => {
    let locs = locations.map((l) => l.location_name);
    if (filters.city) {
      const selectedCity = cities.find((c) => c.city_name === filters.city);
      if (selectedCity) {
        locs = locations.filter((l) => l.city_id === selectedCity.city_id).map((l) => l.location_name);
      }
    }
    return [...new Set(locs)].sort();
  }, [filters.city, locations, cities]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  const handlePriceRangeSelect = useCallback((e) => {
    const [min, max] = e.target.value.split("-").map(Number);
    setMinPrice(min);
    setMaxPrice(max);
    setCurrentPage(1);
  }, []);

  const filteredHoardings = useMemo(() => {
    const { city, location, size, startDate, endDate } = filters;
    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) return [];
    return hoardings.filter((h) => {
      const matchesSearch =
        !searchTerm ||
        h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.location?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCity = !city || h.city === city;
      const matchesLocation = !location || h.location === location;
      const matchesSize = !size || h.size === size;
      const matchesPrice = getDatabaseRate(h) >= minPrice && getDatabaseRate(h) <= maxPrice;
      const matchesAvailability = h.is_available && !unavailableHoardingIds.includes(h.id);
      return matchesSearch && matchesCity && matchesLocation && matchesSize && matchesPrice && matchesAvailability;
    });
  }, [searchTerm, filters, minPrice, maxPrice, hoardings, unavailableHoardingIds]);

  const totalPages = Math.ceil(filteredHoardings.length / itemsPerPage);
  const paginatedHoardings = filteredHoardings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const changePage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 300, behavior: "smooth" });
    }
  };

  const addHoardingToCart = (hoardingId, navigateToCart = false) => {
    if (!isAuthenticated) {
      alertMessage("Please log in to book a hoarding.", "info");
      navigate("/login", { state: { returnTo: "/search" } });
      return;
    }
    const hoarding = hoardings.find((h) => h.id === hoardingId);
    if (!hoarding?.is_available) return;
    if (!filters.startDate || !filters.endDate) {
      alertMessage("Please select From Date and To Date.", "danger");
      return;
    }
    const start = new Date(filters.startDate);
    const end = new Date(filters.endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const minStart = new Date(today);
    minStart.setDate(minStart.getDate() + 7);

    if (start < minStart) {
      alertMessage("You can only book hoardings 7 days in advance.", "danger");
      return;
    }

    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    if (diffDays < 7) {
      alertMessage("Minimum booking duration is 7 days.", "danger");
      return;
    }
    if (diffDays > 30) {
      alertMessage("Maximum booking duration is 1 month (30 days).", "danger");
      return;
    }

    const cartItem = {
      ...hoarding,
      startDate: filters.startDate,
      endDate: filters.endDate,
      days: diffDays,
      rate: getDatabaseRate(hoarding),
      price: getDatabaseRate(hoarding) * diffDays,
      bookingDates: `${filters.startDate} to ${filters.endDate} (${diffDays} days)`,
    };
    addToCart?.(cartItem);
    if (!navigateToCart) alertMessage(`${hoarding.name} added to cart!`, "success");
    if (navigateToCart) {
      alertMessage(`Booking initiated for ${hoarding.name}.`, "success");
      navigate("/customer?view=cart");
    }
  };

  const handleBookNow = (hoardingId) => addHoardingToCart(hoardingId, true);
  const handleAddToCart = (hoardingId) => addHoardingToCart(hoardingId, false);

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
    <Layout>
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
          
          /* Ensure all inputs use the correct background color */
          input[type="text"], input[type="email"], input[type="tel"], textarea, select, input[type="date"] {
              background-color: var(--c-secondary);
              color: var(--c-dark);
          }
      `}</style>

      <div className="bg-bg min-h-screen transition-colors duration-300 pb-16">
        <section className="bg-primary pb-16 shadow-lg pt-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-white text-center">
            <h2 className="text-4xl sm:text-5xl font-extrabold mb-3">Find Your Perfect Hoarding</h2>
            <p className="text-white text-opacity-80 text-lg mb-8">
              Search real-time availability across Crossroads, Cities, and Sizes. No login required to browse.
            </p>

            <div className="bg-bg card-container rounded-xl shadow-2xl p-4 sm:p-6 text-left">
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
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
                <select
                  id="city-filter"
                  name="city"
                  className="p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary"
                  onChange={handleFilterChange}
                  value={filters.city}
                >
                  <option value="">All Cities</option>
                  {cities.map((c) => (
                    <option key={c.city_id} value={c.city_name}>{c.city_name}</option>
                  ))}
                </select>

                <div className="relative" ref={locationDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setLocationDropdownOpen(!locationDropdownOpen)}
                    className="w-full text-left p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary flex justify-between items-center truncate"
                  >
                    <span className="truncate">{filters.location || "All Locations"}</span>
                    <ChevronRight className={`w-4 h-4 ml-2 transition-transform duration-200 ${locationDropdownOpen ? "rotate-90" : ""}`} />
                  </button>
                  {locationDropdownOpen && (
                    <div className="absolute top-full left-0 w-full mt-1 bg-secondary border border-gray-300 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto custom-scrollbar">
                      <div
                        className={`p-3 hover:bg-hover-bg cursor-pointer text-text-dark ${filters.location === "" ? "font-bold bg-primary bg-opacity-10" : ""}`}
                        onClick={() => { handleFilterChange({ target: { name: "location", value: "" } }); setLocationDropdownOpen(false); }}
                      >
                        All Locations
                      </div>
                      {uniqueLocations.map((loc) => (
                        <div
                          key={loc}
                          className={`p-3 hover:bg-hover-bg cursor-pointer border-t border-gray-200 dark:border-gray-700 text-text-dark ${filters.location === loc ? "font-bold bg-primary bg-opacity-10" : ""}`}
                          onClick={() => { handleFilterChange({ target: { name: "location", value: loc } }); setLocationDropdownOpen(false); }}
                        >
                          {loc}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <select
                  id="size-filter"
                  name="size"
                  className="p-3 rounded-lg border border-gray-300 text-text-dark focus:ring-primary focus:border-primary bg-secondary"
                  onChange={handleFilterChange}
                  value={filters.size}
                >
                  <option value="">All Sizes</option>
                  {sizes.map((s) => (
                    <option key={s.size_id} value={s.name}>{s.name}</option>
                  ))}
                </select>

                <div className="hidden lg:block"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

        <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <h3 className="text-2xl font-bold mb-6 text-text-dark border-b pb-2">
            Hoardings Inventory (<span id="total-hoardings-count">{filteredHoardings.length}</span> results found)
          </h3>

          {paginatedHoardings.length > 0 ? (
            <div id="hoarding-list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedHoardings.map((hoarding) => {
                const isAvailable = hoarding.is_available;
                const availabilityText = isAvailable ? 'Available Now' : 'Booked/Disabled';
                const bookButtonColor = isAvailable ? 'bg-primary hover:opacity-90' : 'bg-gray-400 cursor-not-allowed';
                const bookButtonDisabled = !isAvailable;

                const SizeIcon = hoarding.size === "Small (10x20)" ? BoxSelect : hoarding.size === "Medium (20x40)" ? Container : Maximize;
                const defaultImageUrl = `https://placehold.co/400x250/374151/F9FAFB?text=Hoarding+No.+${hoarding.id}`;
                const displayImage = hoarding.image_url || defaultImageUrl;
                const rating = (3.5 + (hoarding.id % 15) / 10).toFixed(1);
                const count = (hoarding.id * 3) % 45 + 5;

                return (
                  <div key={hoarding.id} className="card rounded-xl flex flex-col h-full overflow-hidden">
                    <div className="relative overflow-hidden bg-gray-200 aspect-video">
                      <img src={displayImage} alt={hoarding.name} className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]" />
                    </div>
                    <div className="p-5 flex flex-col flex-grow">
                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <span className={`text-xs font-semibold px-3 py-1 rounded-full inline-block ${isAvailable ? "bg-success text-white" : "bg-danger text-white"}`}>
                            {availabilityText}
                          </span>
                          <div className="flex items-center space-x-1" title={`${rating} Out of 5`}>
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-sm font-semibold text-text-dark">{rating}</span>
                            <span className="text-xs text-text-mid">({count})</span>
                          </div>
                        </div>
                        <h4 className="text-xl font-bold text-primary mb-1">{hoarding.name}</h4>
                        <p className="text-text-mid text-sm">{hoarding.side} Side - {hoarding.location}, {hoarding.city}</p>
                        <div className="mt-2 text-sm space-y-2 border-t border-text-mid border-opacity-20 pt-3">
                          <p className="text-text-dark font-medium flex items-center">
                            <SizeIcon className="w-4 h-4 mr-2 text-text-mid" /> Size: <span className="ml-1 font-semibold">{hoarding.size}</span>
                          </p>
                          <p className="text-text-dark font-medium flex items-center">
                            <MapPin className="w-4 h-4 mr-2 text-text-mid" /> Location: <span className="ml-1">{hoarding.address}</span>
                          </p>
                          <p className="text-3xl font-extrabold text-text-dark pt-2">
                            ₹ {getDatabaseRate(hoarding).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3 mt-4">
                        <button
                          className={`flex-1 py-2 rounded-lg text-white font-semibold transition-opacity ${bookButtonColor}`}
                          disabled={bookButtonDisabled}
                          onClick={() => handleBookNow(hoarding.id)}
                        >
                          Book Now
                        </button>
                        <button
                          className="py-2 px-3 rounded-lg text-primary font-semibold border-2 border-primary hover:bg-primary hover:text-white transition-colors disabled:bg-gray-200 disabled:text-gray-500 disabled:border-gray-500"
                          disabled={bookButtonDisabled}
                          onClick={() => handleAddToCart(hoarding.id)}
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

          {renderPagination()}
        </main>
      </div>
    </Layout>
  );
}
