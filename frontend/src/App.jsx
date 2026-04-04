import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import HomePage from "./features/pages/HomePage";
import AboutPage from "./features/pages/AboutPage";
import ServicesPage from "./features/pages/ServicesPage";
import ContactPage from "./features/pages/ContactPage";
import LoginPage from "./features/pages/LoginPage";
import SearchPage from "./features/pages/SearchPage";
import ForgotPasswordPage from "./features/pages/ForgotPasswordPage";
import ResetPasswordPage from "./features/pages/ResetPasswordPage";
import AdminPortal from "./features/admin";
import CustomerPortal from "./features/customer";
import PaymentPage from "./features/pages/PaymentPage";
import PaymentSuccess from "./features/pages/PaymentSuccess";

import { useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { OrderProvider } from "./context/OrderContext";
import { HoardingProvider } from "./context/HoardingContext";
import { UserProvider } from "./context/UserContext";
import { ReviewProvider } from "./context/ReviewContext";

// ProtectedRoute: prevents redirect during auth load when on admin path
const ProtectedRoute = ({ children, requireAdmin }) => {
  const location = useLocation();
  const { isAuthenticated, isLoading, role } = useAuth();
  const isOnAdminPath = location.pathname === "/admin";
  const token = localStorage.getItem("accessToken") || localStorage.getItem("token") || localStorage.getItem("tokens"); 

  // While loading: if we have a token and are on admin path, wait for auth to resolve before redirecting
  if (isLoading) {
    if (isOnAdminPath && token) {
      return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  if (!isAuthenticated && !token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // If token exists but auth context hasn't updated yet, show loading instead of crashing
  if (!isAuthenticated && token) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (requireAdmin && role !== 1) return <Navigate to="/" replace />; // role_id 1 = Admin

  return children;
};

function App() {
  return (
    <UserProvider>
      <ReviewProvider>
        <HoardingProvider>
          <CartProvider>
            <OrderProvider>
              <Routes>
                {/* Public Pages */}
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Protected Portals */}
                <Route path="/admin" element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminPortal />
                  </ProtectedRoute>
                } />
                <Route path="/customer" element={
                  <ProtectedRoute requireAdmin={false}>
                    <CustomerPortal />
                  </ProtectedRoute>
                } />

                {/* Payment Routes */}
                <Route path="/payment" element={
                  <ProtectedRoute requireAdmin={false}>
                    <PaymentPage />
                  </ProtectedRoute>
                } />
                <Route path="/booking-confirmation" element={
                  <ProtectedRoute requireAdmin={false}>
                    <PaymentSuccess />
                  </ProtectedRoute>
                } />

                {/* Fallback for unknown routes */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </OrderProvider>
          </CartProvider>
        </HoardingProvider>
      </ReviewProvider>
    </UserProvider>
  );
}

export default App;
