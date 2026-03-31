import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn, Menu, Sun, Moon, X, User, LogOut, ShoppingCart, ListOrdered, MapPin as MapIcon, CheckCircle } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

const Navbar = () => {
  const { themeColors, toggleTheme, themeMode } = useTheme();
  const { isAuthenticated, user, logout } = useAuth();
  const cartContext = useCart();
  const cartSummary = cartContext?.cartSummary || { itemCount: 0, subtotal: 0 };
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const handleNavigation = (view) => {
    navigate(`/customer?view=${view}`, { state: { view, t: Date.now() } });
    setIsProfileMenuOpen(false);
  };

  const handleCartClick = () => {
    console.log("Navbar: Cart clicked, navigating to /customer?view=cart");
    // Navigate to customer portal with intention to view cart, using query param for reliability
    navigate('/customer?view=cart', { state: { view: 'cart', t: Date.now() } });
  };

  const navItems = [
    {
      label: "Search Hoardings",
      to: "/search"
    },
    { label: "About Us", to: "/about" },
    { label: "Services", to: "/services" },
    { label: "Contact Us", to: "/contact" },
  ];

  const handleNavLinkClick = (e, to) => {
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
    // Handle anchor links for smooth scrolling
    if (to && to.includes("#")) {
      const hash = to.split("#")[1];
      const element = document.getElementById(hash);
      if (element) {
        e.preventDefault();
        const offset = 80;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = element.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    }
  };

  const handleLogout = async () => {
    setIsMenuOpen(false);
    await logout();
    // Use hard window location to guarantee a full redirect to visitor portal and clear state artifacts
    window.location.href = "/";
  };

  const handleProfileClick = () => {
    if (user?.role_id === 1) {
      navigate("/admin");
    } else {
      navigate("/customer");
    }
    setIsMenuOpen(false);
  };

  return (
    <header
      className="fixed top-0 left-0 w-full z-50 shadow-xl transition duration-300"
      style={{
        backgroundColor: themeColors.BASE_BG,
        borderBottom: `1px solid ${themeColors.MID_TEXT}10`,
      }}
    >
      <div className="container mx-auto px-4 py-4 flex justify-between items-center max-w-7xl">
        {/* Logo / Brand Name */}
        <Link
          to="/"
          className="text-2xl font-extrabold tracking-tighter"
          onClick={handleNavLinkClick}
          style={{ color: themeColors.PRIMARY_COLOR }}
        >
          Adrenaline{" "}
          <span className="font-light" style={{ color: themeColors.DARK_TEXT }}>
            ADS
          </span>
        </Link>

        {/* Desktop Navigation Links (Center) */}
        <nav className="hidden lg:flex space-x-8">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="text-lg font-medium py-1 hover:opacity-80 transition duration-150 relative group"
              onClick={(e) => handleNavLinkClick(e, item.to)}
              style={{ color: themeColors.MID_TEXT }}
            >
              {item.label}
              {/* Underline effect */}
              <span
                className="absolute left-0 bottom-0 h-[2px] w-0 transition-all duration-300 group-hover:w-full"
                style={{ backgroundColor: themeColors.PRIMARY_COLOR }}
              ></span>
            </Link>
          ))}
        </nav>

        {/* Right Side: Theme Toggle + Auth Buttons */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full transition duration-300 hover:scale-110"
            style={{
              color: themeColors.DARK_TEXT,
              backgroundColor: `${themeColors.PRIMARY_COLOR}11`,
            }}
            aria-label="Toggle theme"
          >
            {themeMode === "dark" ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {/* Auth Buttons (Desktop/Tablet) - Only show if not authenticated */}
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                state={{ mode: 'login' }}
                className="hidden sm:flex items-center space-x-2 px-4 py-2 text-sm font-semibold rounded-xl transition duration-300 border hover:bg-opacity-80"
                style={{
                  color: themeColors.PRIMARY_COLOR,
                  borderColor: themeColors.PRIMARY_COLOR,
                  backgroundColor: "transparent",
                }}
              >
                <LogIn className="w-4 h-4" />
                <span>Log In</span>
              </Link>

              <Link
                to="/login"
                state={{ mode: 'signup' }}
                className="hidden sm:flex items-center space-x-2 px-4 py-2 text-sm font-semibold rounded-xl transition duration-300 shadow-lg hover:shadow-xl hover:opacity-90"
                style={{
                  backgroundColor: themeColors.PRIMARY_COLOR,
                  color: themeColors.BASE_BG,
                }}
              >
                <span>Sign Up</span>
              </Link>
            </>
          ) : (
            /* Authenticated: Logout + Profile */
            <>
              {/* Cart Button for Customers (Always Visible) */}
              <button
                onClick={handleCartClick}
                className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                style={{ color: themeColors.DARK_TEXT }}
              >
                <ShoppingCart className="w-5 h-5" />
                {cartSummary.itemCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                    {cartSummary.itemCount}
                  </span>
                )}
              </button>

              {/* Profile Dropdown Container */}
              <div
                className="relative"
                onMouseEnter={() => setIsProfileMenuOpen(true)}
                onMouseLeave={() => setIsProfileMenuOpen(false)}
              >
                <button
                  className="p-2 rounded-full transition duration-300 hover:scale-110"
                  style={{
                    color: themeColors.PRIMARY_COLOR,
                    backgroundColor: `${themeColors.PRIMARY_COLOR}11`,
                  }}
                  title="Profile Menu"
                >
                  <User className="w-5 h-5" />
                </button>

                {/* Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-64 rounded-xl shadow-2xl border origin-top-right transform transition-all duration-200 ease-out z-50 overflow-hidden"
                    style={{
                      backgroundColor: themeColors.SECONDARY_COLOR,
                      borderColor: `${themeColors.MID_TEXT}33`
                    }}
                  >
                    {/* User Info Header */}
                    <div className="px-4 py-3 border-b" style={{ borderColor: `${themeColors.MID_TEXT}15` }}>
                      <p className="text-xs uppercase font-bold tracking-wider mb-1" style={{ color: themeColors.MID_TEXT }}>Signed in as</p>
                      <p className="text-sm font-bold truncate" style={{ color: themeColors.DARK_TEXT }}>{user?.username || "User"}</p>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      <button
                        onClick={() => handleNavigation('profile')}
                        className="flex items-center w-full px-4 py-3 text-sm transition-colors hover:bg-opacity-10"
                        style={{ color: themeColors.DARK_TEXT }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = themeColors.HOVER_BG}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <User className="w-4 h-4 mr-3 text-primary opacity-70" />
                        User Profile
                      </button>

                      <button
                        onClick={() => handleNavigation('tracking')}
                        className="flex items-center w-full px-4 py-3 text-sm transition-colors hover:bg-opacity-10"
                        style={{ color: themeColors.DARK_TEXT }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = themeColors.HOVER_BG}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <MapIcon className="w-4 h-4 mr-3 text-primary opacity-70" />
                        Physical Tracking
                      </button>

                      <button
                        onClick={() => handleNavigation('content-review')}
                        className="flex items-center w-full px-4 py-3 text-sm transition-colors hover:bg-opacity-10"
                        style={{ color: themeColors.DARK_TEXT }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = themeColors.HOVER_BG}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <CheckCircle className="w-4 h-4 mr-3 text-primary opacity-70" />
                        Content Review
                      </button>

                      <button
                        onClick={() => handleNavigation('orders')}
                        className="flex items-center w-full px-4 py-3 text-sm transition-colors hover:bg-opacity-10"
                        style={{ color: themeColors.DARK_TEXT }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = themeColors.HOVER_BG}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <ListOrdered className="w-4 h-4 mr-3 text-primary opacity-70" />
                        Booking History/Orders
                      </button>





                      <div className="border-t my-1" style={{ borderColor: `${themeColors.MID_TEXT}15` }}></div>

                      <button
                        onClick={() => {
                          handleLogout();
                          setIsProfileMenuOpen(false);
                        }}
                        className="flex items-center w-full px-4 py-3 text-sm transition-colors hover:bg-red-50 text-red-600"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile Menu Button (Hamburger) */}
          <button
            className="lg:hidden p-2 rounded-lg transition duration-300 hover:scale-110"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            style={{
              color: themeColors.DARK_TEXT,
              backgroundColor: `${themeColors.PRIMARY_COLOR}22`,
            }}
            aria-label="Toggle navigation menu"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu (Dropdown) */}
      <div
        className={`lg:hidden overflow-hidden transition-max-height duration-500 ease-in-out ${isMenuOpen ? "max-h-96" : "max-h-0"
          }`}
        style={{
          backgroundColor: themeColors.SECONDARY_COLOR,
          borderTop: isMenuOpen
            ? `1px solid ${themeColors.MID_TEXT}33`
            : "none",
        }}
      >
        <nav className="flex flex-col p-4 space-y-2">
          {/* Mobile Navigation Links */}
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="block px-4 py-3 text-lg font-medium rounded-lg hover:opacity-80 transition"
              onClick={(e) => handleNavLinkClick(e, item.to)}
              style={{
                color: themeColors.DARK_TEXT,
                backgroundColor: `${themeColors.PRIMARY_COLOR}11`,
              }}
            >
              {item.label}
            </Link>
          ))}

          {/* Mobile Profile/Logout - Only show if authenticated */}
          {isAuthenticated && (
            <div
              className="pt-4 border-t mt-2 flex flex-col space-y-2"
              style={{ borderColor: `${themeColors.MID_TEXT}33` }}
            >
              <button
                onClick={handleProfileClick}
                className="flex items-center space-x-2 px-4 py-3 text-lg font-semibold rounded-xl transition duration-300 border hover:bg-opacity-80 w-full text-left"
                style={{
                  color: themeColors.PRIMARY_COLOR,
                  borderColor: themeColors.PRIMARY_COLOR,
                  backgroundColor: "transparent",
                }}
              >
                <User className="w-5 h-5" />
                <span>Profile</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-3 text-lg font-semibold rounded-xl transition duration-300 shadow-lg hover:shadow-xl hover:opacity-90 w-full"
                style={{
                  backgroundColor: themeColors.DANGER_COLOR || "#EF4444",
                  color: themeColors.BASE_BG,
                }}
              >
                <span>Logout</span>
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;

