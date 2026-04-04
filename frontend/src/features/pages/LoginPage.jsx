import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { authAPI } from "../../services/api";
import {
  LogIn,
  Mail,
  Lock,
  User,
  Phone,
  Globe,
  X,
  Eye,
  EyeOff
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import Layout from "../../components/layout/Layout";

const ROLE_CUSTOMER = 2;
const ROLE_ADMIN = 1;

const THEME_CONFIG = {
  light: { PRIMARY_COLOR: "#1A1265", BASE_BG: "#FFFFFF" },
  dark:  { PRIMARY_COLOR: "#9BA3FF", BASE_BG: "#111827" },
};

// ─── Forgot Password Form ────────────────────────────────────────────────────
const ForgotPasswordForm = ({ onBack }) => {
  const { themeColors } = useTheme();
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFieldError("");
    setMessage("");

    if (!recoveryEmail.trim()) {
      setFieldError("Email address is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail.trim())) {
      setFieldError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      await authAPI.forgotPassword(recoveryEmail.trim());
      setMessage("If this email exists, a reset link has been sent. Check your inbox and spam folder.");
    } catch (err) {
      setFieldError("Something went wrong. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 p-4">
      <h3 className="text-3xl font-bold text-center" style={{ color: themeColors.DARK_TEXT }}>
        Forgot Password?
      </h3>
      <p className="text-center" style={{ color: themeColors.MID_TEXT }}>
        Enter your registered email to receive a password reset link.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <div className="relative">
            <label htmlFor="recoveryEmail" className="sr-only">Email Address</label>
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: themeColors.PRIMARY_COLOR }} />
            <input
              type="email"
              id="recoveryEmail"
              placeholder="Email Address"
              value={recoveryEmail}
              onChange={(e) => { setRecoveryEmail(e.target.value); setFieldError(""); }}
              className="w-full p-3 pl-10 rounded-lg border focus:ring-1 transition"
              style={{
                backgroundColor: themeColors.HOVER_BG,
                color: themeColors.DARK_TEXT,
                borderColor: fieldError ? themeColors.DANGER_COLOR : themeColors.MID_TEXT + "33",
                outlineColor: themeColors.PRIMARY_COLOR,
              }}
            />
          </div>
          {fieldError && (
            <p className="mt-1 text-xs font-medium" style={{ color: themeColors.DANGER_COLOR }}>
              {fieldError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-lg font-bold rounded-lg transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: themeColors.PRIMARY_COLOR, color: themeColors.BASE_BG, boxShadow: `0 4px 10px ${themeColors.PRIMARY_COLOR}60` }}
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: themeColors.BASE_BG, borderTopColor: "transparent" }} />
              <span>Sending…</span>
            </>
          ) : (
            <>
              <Mail className="w-5 h-5" />
              <span>Send Reset Link</span>
            </>
          )}
        </button>

        {message && (
          <p className="text-center text-sm" style={{ color: themeColors.SUCCESS_COLOR }}>{message}</p>
        )}

        <p className="text-center text-sm mt-4">
          <a href="#" onClick={onBack} style={{ color: themeColors.MID_TEXT }} className="hover:underline hover:opacity-80 transition">
            Back to Login
          </a>
        </p>
      </form>
    </div>
  );
};

// ─── Inline Error Message ─────────────────────────────────────────────────────
const FieldError = ({ message, dangerColor }) => {
  if (!message) return null;
  return (
    <p className="mt-1 text-xs font-medium" style={{ color: dangerColor }}>
      {message}
    </p>
  );
};

// ─── Main Login / Signup Page ─────────────────────────────────────────────────
const LoginPage = () => {
  const { themeColors, themeMode } = useTheme();
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isLogin, setIsLogin] = useState(location.state?.mode !== "signup");

  React.useEffect(() => {
    if (location.state?.mode) setIsLogin(location.state.mode !== "signup");
  }, [location.state]);

  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form field values
  const [email, setEmail]                   = useState("");
  const [password, setPassword]             = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName]             = useState("");
  const [phoneNumber, setPhoneNumber]       = useState("");
  const [roleId, setRoleId]                 = useState(ROLE_CUSTOMER);

  // Visibility toggles
  const [showPassword, setShowPassword]               = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ── Per-field errors object ──────────────────────────────────────────────
  const [errors, setErrors] = useState({});

  const clearError = (field) =>
    setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });

  const isAdminLoginMode = isLogin && roleId === ROLE_ADMIN;

  const handleRoleToggle = (e) => {
    e.preventDefault();
    setErrors({});
    setIsLogin(true);
    setRoleId(isAdminLoginMode ? ROLE_CUSTOMER : ROLE_ADMIN);
  };

  const switchTab = (toLogin) => {
    setIsLogin(toLogin);
    setRoleId(ROLE_CUSTOMER);
    setErrors({});
  };

  // ── Validation – all independent if-blocks, collects all errors ──────────
  const validateSignup = () => {
    const errs = {};

    // Full Name
    if (!fullName.trim()) {
      errs.fullName = "Full name is required.";
    } else if (fullName.trim().length < 3) {
      errs.fullName = "Full name must be at least 3 characters.";
    } else if (/[0-9!@#$%^&*(),.?":{}|<>]/.test(fullName.trim())) {
      errs.fullName = "Full name must not contain numbers or special characters.";
    }

    // Email
    if (!email.trim()) {
      errs.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }

    // Phone
    if (!phoneNumber.trim()) {
      errs.phoneNumber = "Phone number is required.";
    } else if (!/^\d{10}$/.test(phoneNumber.trim())) {
      errs.phoneNumber = "Phone number must be exactly 10 digits (numbers only).";
    }

    // Password
    if (!password) {
      errs.password = "Password is required.";
    } else if (password.length < 8) {
      errs.password = "Password must be at least 8 characters.";
    } else if (!/[A-Z]/.test(password)) {
      errs.password = "Password must contain at least one uppercase letter.";
    } else if (!/[0-9]/.test(password)) {
      errs.password = "Password must contain at least one number.";
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errs.password = "Password must contain at least one special character (e.g. !@#$%).";
    }

    // Confirm Password
    if (!confirmPassword) {
      errs.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      errs.confirmPassword = "Passwords do not match.";
    }

    return errs;
  };

  const validateLogin = () => {
    const errs = {};

    if (!email.trim()) {
      errs.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }

    if (!password) {
      errs.password = "Password is required.";
    }

    return errs;
  };

  // ── Submit Handler ────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!isLogin) {
      // ── SIGNUP ──
      const errs = validateSignup();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        setIsLoading(false);
        return;
      }
      setErrors({});

      try {
        const result = await register({
          username: fullName.trim(),
          email: email.trim(),
          password,
          phone_number: phoneNumber.trim(),
        });

        if (result.success) {
          const isAdmin = result.user.role_id == ROLE_ADMIN;
          if (isAdmin) navigate("/admin");
          else navigate("/search");
        }
      } catch (err) {
        const msg = err.message || "";
        // Show duplicate email error inline under the email field
        if (msg.toLowerCase().includes("email") && msg.toLowerCase().includes("already")) {
          setErrors({ email: "This email is already registered." });
        } else {
          setErrors({ form: msg || "Registration failed. Please try again." });
        }
      } finally {
        setIsLoading(false);
      }

    } else {
      // ── LOGIN ──
      const errs = validateLogin();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        setIsLoading(false);
        return;
      }
      setErrors({});

      try {
        const result = await login({
          email: email.trim(),
          password,
          role_id: isAdminLoginMode ? ROLE_ADMIN : ROLE_CUSTOMER,
        });

        if (result.success) {
          const isAdmin = result.user.role_id == ROLE_ADMIN;
          if (isAdmin) navigate("/admin");
          else navigate("/search");
        }
      } catch (err) {
        const msg = (err.message || "").toLowerCase();
        // Show credential error inline under password field
        if (msg.includes("invalid") || msg.includes("incorrect") || msg.includes("wrong") || msg.includes("credentials") || msg.includes("password") || msg.includes("unauthorized")) {
          setErrors({ password: "Incorrect email or password." });
        } else {
          setErrors({ form: err.message || "Login failed. Please try again." });
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const cardStyle = {
    backgroundColor: themeColors.SECONDARY_COLOR,
    border: `1px solid ${themeColors.PRIMARY_COLOR}2A`,
    boxShadow: `0 10px 30px ${themeMode === "dark" ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.1)"}`,
  };

  const inputStyle = (hasError) => ({
    backgroundColor: themeColors.HOVER_BG,
    color: themeColors.DARK_TEXT,
    borderColor: hasError ? themeColors.DANGER_COLOR : themeColors.MID_TEXT + "33",
    outlineColor: themeColors.PRIMARY_COLOR,
  });

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center w-full p-4 py-12">
        {!isForgotPassword && (
          <div className="w-full max-w-lg mb-2 text-right">
            <a
              href="#"
              onClick={handleRoleToggle}
              className="text-sm font-medium transition duration-200 flex items-center justify-end hover:opacity-80"
              style={{ color: themeColors.MID_TEXT }}
            >
              {isAdminLoginMode ? "Switch to User Login" : "Switch to Admin Login"}
              <Globe className="w-4 h-4 ml-2" style={{ color: themeColors.PRIMARY_COLOR }} />
            </a>
          </div>
        )}

        <div className="w-full max-w-lg rounded-xl transition-all duration-500" style={cardStyle}>
          {isForgotPassword ? (
            <ForgotPasswordForm onBack={() => setIsForgotPassword(false)} />
          ) : (
            <div className="p-8 md:p-12">
              <h2 className="text-4xl font-extrabold text-center mb-2" style={{ color: themeColors.DARK_TEXT }}>
                {isLogin ? (isAdminLoginMode ? "Admin Access" : "Welcome Back") : "Join Adrenaline"}
              </h2>
              <p className="text-center mb-10 text-base" style={{ color: themeColors.MID_TEXT }}>
                {isLogin
                  ? isAdminLoginMode
                    ? "Log in with your administrator credentials."
                    : "Access your Advertisement Management System."
                  : "Sign up to manage your campaigns efficiently."}
              </p>

              {/* Login / Signup Tab */}
              <div
                className="flex justify-center mb-10 rounded-lg overflow-hidden border"
                style={{ borderColor: themeColors.PRIMARY_COLOR }}
              >
                <button
                  onClick={() => switchTab(true)}
                  className={`flex-1 py-3 text-sm font-semibold transition duration-300 ${isLogin ? "" : "hover:opacity-80"}`}
                  style={isLogin
                    ? { backgroundColor: themeColors.PRIMARY_COLOR, color: themeColors.BASE_BG }
                    : { backgroundColor: themeColors.HOVER_BG, color: themeColors.MID_TEXT }}
                >
                  Login
                </button>
                <button
                  onClick={() => switchTab(false)}
                  className={`flex-1 py-3 text-sm font-semibold transition duration-300 ${!isLogin ? "" : "hover:opacity-80"}`}
                  style={!isLogin
                    ? { backgroundColor: themeColors.PRIMARY_COLOR, color: themeColors.BASE_BG }
                    : { backgroundColor: themeColors.HOVER_BG, color: themeColors.MID_TEXT }}
                >
                  Sign Up
                </button>
              </div>

              {/* Global form-level error (non-field-specific backend errors) */}
              {errors.form && (
                <div
                  className="mb-6 p-3 rounded-lg border text-sm font-medium"
                  style={{
                    backgroundColor: `${themeColors.DANGER_COLOR}1A`,
                    borderColor: themeColors.DANGER_COLOR,
                    color: themeColors.DANGER_COLOR,
                  }}
                >
                  {errors.form}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>

                {/* ── Full Name (signup only) ── */}
                {!isLogin && (
                  <div>
                    <div className="relative">
                      <label htmlFor="fullName" className="sr-only">Full Name</label>
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: themeColors.PRIMARY_COLOR }} />
                      <input
                        id="fullName"
                        placeholder="Full Name"
                        value={fullName}
                        onChange={(e) => { setFullName(e.target.value); clearError("fullName"); }}
                        className="w-full p-3 pl-10 rounded-lg border focus:ring-1 transition"
                        style={inputStyle(!!errors.fullName)}
                      />
                    </div>
                    <FieldError message={errors.fullName} dangerColor={themeColors.DANGER_COLOR} />
                  </div>
                )}

                {/* ── Email ── */}
                <div>
                  <div className="relative">
                    <label htmlFor="email" className="sr-only">Email Address</label>
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: themeColors.PRIMARY_COLOR }} />
                    <input
                      id="email"
                      type="email"
                      placeholder="Email Address"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
                      className="w-full p-3 pl-10 rounded-lg border focus:ring-1 transition"
                      style={inputStyle(!!errors.email)}
                    />
                  </div>
                  <FieldError message={errors.email} dangerColor={themeColors.DANGER_COLOR} />
                </div>

                {/* ── Phone (signup only) ── */}
                {!isLogin && (
                  <div>
                    <div className="relative">
                      <label htmlFor="phoneNumber" className="sr-only">Phone Number</label>
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: themeColors.PRIMARY_COLOR }} />
                      <input
                        id="phoneNumber"
                        type="tel"
                        placeholder="Phone Number (10 digits)"
                        maxLength={10}
                        value={phoneNumber}
                        onChange={(e) => { setPhoneNumber(e.target.value); clearError("phoneNumber"); }}
                        className="w-full p-3 pl-10 rounded-lg border focus:ring-1 transition"
                        style={inputStyle(!!errors.phoneNumber)}
                      />
                    </div>
                    <FieldError message={errors.phoneNumber} dangerColor={themeColors.DANGER_COLOR} />
                  </div>
                )}

                {/* ── Password ── */}
                <div>
                  <div className="relative">
                    <label htmlFor="password" className="sr-only">Password</label>
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: themeColors.PRIMARY_COLOR }} />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); clearError("password"); }}
                      className="w-full p-3 pl-10 pr-10 rounded-lg border focus:ring-1 transition"
                      style={inputStyle(!!errors.password)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70"
                      style={{ color: themeColors.MID_TEXT }}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <FieldError message={errors.password} dangerColor={themeColors.DANGER_COLOR} />
                </div>

                {/* ── Confirm Password (signup only) ── */}
                {!isLogin && (
                  <div>
                    <div className="relative">
                      <label htmlFor="confirmPassword" className="sr-only">Confirm Password</label>
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: themeColors.PRIMARY_COLOR }} />
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => { setConfirmPassword(e.target.value); clearError("confirmPassword"); }}
                        className="w-full p-3 pl-10 pr-10 rounded-lg border focus:ring-1 transition"
                        style={inputStyle(!!errors.confirmPassword)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70"
                        style={{ color: themeColors.MID_TEXT }}
                      >
                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    <FieldError message={errors.confirmPassword} dangerColor={themeColors.DANGER_COLOR} />
                  </div>
                )}

                {/* ── Submit ── */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-lg font-bold rounded-lg mt-4 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: themeColors.PRIMARY_COLOR,
                    color: themeColors.BASE_BG,
                    boxShadow: `0 4px 15px ${themeColors.PRIMARY_COLOR}60`,
                  }}
                >
                  {isLoading ? (
                    <>
                      <div
                        className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
                        style={{ borderColor: themeColors.BASE_BG, borderTopColor: "transparent" }}
                      />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5" />
                      <span>{isLogin ? "Login Securely" : "Create Account"}</span>
                    </>
                  )}
                </button>

                {isLogin && (
                  <p className="text-center text-sm mt-4">
                    <a
                      href="#"
                      onClick={(e) => { e.preventDefault(); setIsForgotPassword(true); setErrors({}); }}
                      style={{ color: themeColors.PRIMARY_COLOR }}
                      className="hover:underline hover:opacity-80 transition"
                    >
                      Forgot Password?
                    </a>
                  </p>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default LoginPage;
