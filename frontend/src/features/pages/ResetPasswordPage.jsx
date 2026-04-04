import React, { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, CheckCircle, XCircle, Loader } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import Layout from "../../components/layout/Layout";
import { authAPI } from "../../services/api";

// Same password rules as registration
const PASSWORD_MIN_LENGTH = 8;
const SPECIAL_CHAR_REGEX = /[!@#$%^&*(),.?":{}|<>]/;

const validatePassword = (password) => {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return "Password must contain at least one special character (e.g. !@#$%).";
  }
  return null;
};

const ResetPasswordPage = () => {
  const { themeColors } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  // Token validation state
  const [tokenStatus, setTokenStatus] = useState("checking"); // checking | valid | invalid
  const [tokenError, setTokenError] = useState("");

  // Form state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Verify token on mount
  useEffect(() => {
    if (!token) {
      setTokenStatus("invalid");
      setTokenError("No reset token found. Please request a new link.");
      return;
    }
    authAPI
      .verifyResetToken(token)
      .then((res) => {
        // fetchAPI already unwraps data.data, so res is { valid, userId } directly
        if (res?.valid) {
          setTokenStatus("valid");
        } else {
          setTokenStatus("invalid");
          setTokenError(
            res?.message ||
              "This reset link is invalid or expired. Please request a new one."
          );
        }
      })
      .catch(() => {
        setTokenStatus("invalid");
        setTokenError("Unable to verify reset link. Please request a new one.");
      });
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const pwdError = validatePassword(newPassword);
    if (pwdError) {
      setFormError(pwdError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await authAPI.resetPassword(token, newPassword);
      setSuccess(true);
      // Redirect to login after 2 seconds
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setFormError(err.message || "Password reset failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const cardStyle = {
    backgroundColor: themeColors.SECONDARY_COLOR,
    border: `1px solid ${themeColors.PRIMARY_COLOR}2A`,
    boxShadow: `0 10px 30px rgba(0,0,0,0.1)`,
  };

  const inputStyle = {
    backgroundColor: themeColors.HOVER_BG,
    color: themeColors.DARK_TEXT,
    borderColor: themeColors.MID_TEXT + "33",
    outlineColor: themeColors.PRIMARY_COLOR,
  };

  // ── Loading state ──
  if (tokenStatus === "checking") {
    return (
      <Layout>
        <div className="flex items-center justify-center w-full py-24">
          <div className="flex flex-col items-center gap-4">
            <Loader
              className="w-10 h-10 animate-spin"
              style={{ color: themeColors.PRIMARY_COLOR }}
            />
            <p style={{ color: themeColors.MID_TEXT }} className="text-sm">
              Verifying your reset link…
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  // ── Invalid token state ──
  if (tokenStatus === "invalid") {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center w-full p-4 py-16">
          <div className="w-full max-w-lg rounded-xl p-10 text-center space-y-6" style={cardStyle}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{ backgroundColor: `${themeColors.DANGER_COLOR}15` }}
            >
              <XCircle className="w-9 h-9" style={{ color: themeColors.DANGER_COLOR }} />
            </div>
            <h2 className="text-2xl font-bold" style={{ color: themeColors.DARK_TEXT }}>
              Link Invalid or Expired
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: themeColors.MID_TEXT }}>
              {tokenError}
            </p>
            <Link
              to="/forgot-password"
              className="inline-block px-6 py-3 rounded-lg text-sm font-bold transition hover:opacity-90"
              style={{
                backgroundColor: themeColors.PRIMARY_COLOR,
                color: themeColors.BASE_BG,
              }}
            >
              Request a New Link
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  // ── Success state ──
  if (success) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center w-full p-4 py-16">
          <div className="w-full max-w-lg rounded-xl p-10 text-center space-y-6" style={cardStyle}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{ backgroundColor: `${themeColors.SUCCESS_COLOR}15` }}
            >
              <CheckCircle className="w-9 h-9" style={{ color: themeColors.SUCCESS_COLOR }} />
            </div>
            <h2 className="text-2xl font-bold" style={{ color: themeColors.DARK_TEXT }}>
              Password Reset Successfully!
            </h2>
            <p className="text-sm" style={{ color: themeColors.MID_TEXT }}>
              Your password has been updated. Redirecting you to login…
            </p>
            <div className="flex justify-center">
              <Loader
                className="w-5 h-5 animate-spin"
                style={{ color: themeColors.PRIMARY_COLOR }}
              />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // ── Reset form ──
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center w-full p-4 py-16">
        <div className="w-full max-w-lg rounded-xl" style={cardStyle}>
          <div className="p-8 md:p-12">
            <h2
              className="text-3xl font-extrabold text-center mb-2"
              style={{ color: themeColors.DARK_TEXT }}
            >
              Set New Password
            </h2>
            <p
              className="text-center text-sm mb-8"
              style={{ color: themeColors.MID_TEXT }}
            >
              Choose a strong password for your account.
            </p>

            {/* Password rules hint */}
            <div
              className="mb-6 p-3 rounded-lg text-xs"
              style={{
                backgroundColor: `${themeColors.PRIMARY_COLOR}10`,
                color: themeColors.MID_TEXT,
                border: `1px solid ${themeColors.PRIMARY_COLOR}30`,
              }}
            >
              <strong style={{ color: themeColors.DARK_TEXT }}>Password requirements:</strong>
              <ul className="mt-1 list-disc list-inside space-y-0.5">
                <li>Minimum 8 characters</li>
                <li>At least one special character (e.g. !@#$%)</li>
              </ul>
            </div>

            {formError && (
              <div
                className="mb-5 p-3 rounded-lg text-sm text-center"
                style={{
                  backgroundColor: `${themeColors.DANGER_COLOR}15`,
                  color: themeColors.DANGER_COLOR,
                  border: `1px solid ${themeColors.DANGER_COLOR}40`,
                }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* New Password */}
              <div className="relative">
                <label htmlFor="new-password" className="sr-only">
                  New Password
                </label>
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: themeColors.PRIMARY_COLOR }}
                />
                <input
                  id="new-password"
                  type={showNew ? "text" : "password"}
                  placeholder="New Password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-3 pl-10 pr-10 rounded-lg border focus:ring-1 transition"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70"
                  style={{ color: themeColors.MID_TEXT }}
                >
                  {showNew ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <label htmlFor="confirm-password" className="sr-only">
                  Confirm Password
                </label>
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: themeColors.PRIMARY_COLOR }}
                />
                <input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm New Password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-3 pl-10 pr-10 rounded-lg border focus:ring-1 transition"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70"
                  style={{ color: themeColors.MID_TEXT }}
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 text-base font-bold rounded-lg mt-2 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: themeColors.PRIMARY_COLOR,
                  color: themeColors.BASE_BG,
                  boxShadow: `0 4px 15px ${themeColors.PRIMARY_COLOR}60`,
                }}
              >
                {isSubmitting ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Resetting…</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5" />
                    <span>Reset Password</span>
                  </>
                )}
              </button>

              <p className="text-center text-sm">
                <Link
                  to="/forgot-password"
                  style={{ color: themeColors.MID_TEXT }}
                  className="hover:underline"
                >
                  Request a different link
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResetPasswordPage;
