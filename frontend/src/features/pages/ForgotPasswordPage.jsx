import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle, Loader } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import Layout from "../../components/layout/Layout";
import { authAPI } from "../../services/api";

const ForgotPasswordPage = () => {
  const { themeColors } = useTheme();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await authAPI.forgotPassword(email.trim());
      setSubmitted(true);
    } catch (error) {
      setError("Something went wrong. Please try again later.");
      // Show a generic error (network / server down etc.)
    } finally {
      setIsLoading(false);
    }
  };

  const cardStyle = {
    backgroundColor: themeColors.SECONDARY_COLOR,
    border: `1px solid ${themeColors.PRIMARY_COLOR}2A`,
    boxShadow: `0 10px 30px rgba(0,0,0,0.1)`,
  };

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center w-full p-4 py-16">
        <div className="w-full max-w-lg rounded-xl" style={cardStyle}>
          {submitted ? (
            /* ── Success State ── */
            <div className="p-10 text-center space-y-6">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{ backgroundColor: `${themeColors.SUCCESS_COLOR}15` }}
              >
                <CheckCircle
                  className="w-9 h-9"
                  style={{ color: themeColors.SUCCESS_COLOR }}
                />
              </div>
              <h2
                className="text-2xl font-bold"
                style={{ color: themeColors.DARK_TEXT }}
              >
                Check Your Email
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: themeColors.MID_TEXT }}
              >
                If an account exists for{" "}
                <span
                  className="font-semibold"
                  style={{ color: themeColors.DARK_TEXT }}
                >
                  {email}
                </span>
                , we've sent a password reset link.
                <br />
                <br />
                The link expires in <strong>15 minutes</strong>. Check your
                spam folder if you don't see it.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm font-medium hover:underline mt-4"
                style={{ color: themeColors.PRIMARY_COLOR }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </Link>
            </div>
          ) : (
            /* ── Form State ── */
            <div className="p-8 md:p-12">
              <h2
                className="text-3xl font-extrabold text-center mb-2"
                style={{ color: themeColors.DARK_TEXT }}
              >
                Forgot Password?
              </h2>
              <p
                className="text-center text-sm mb-8"
                style={{ color: themeColors.MID_TEXT }}
              >
                Enter your registered email and we'll send you a reset link.
              </p>

              {error && (
                <div
                  className="mb-6 p-3 rounded-lg text-sm text-center"
                  style={{
                    backgroundColor: `${themeColors.DANGER_COLOR}15`,
                    color: themeColors.DANGER_COLOR,
                    border: `1px solid ${themeColors.DANGER_COLOR}40`,
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="relative">
                  <label htmlFor="reset-email" className="sr-only">
                    Email Address
                  </label>
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
                    style={{ color: themeColors.PRIMARY_COLOR }}
                  />
                  <input
                    id="reset-email"
                    type="email"
                    placeholder="Email Address"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 pl-10 rounded-lg border focus:ring-1 transition"
                    style={{
                      backgroundColor: themeColors.HOVER_BG,
                      color: themeColors.DARK_TEXT,
                      borderColor: themeColors.MID_TEXT + "33",
                      outlineColor: themeColors.PRIMARY_COLOR,
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-base font-bold rounded-lg transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: themeColors.PRIMARY_COLOR,
                    color: themeColors.BASE_BG,
                    boxShadow: `0 4px 15px ${themeColors.PRIMARY_COLOR}60`,
                  }}
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Sending…</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-5 h-5" />
                      <span>Send Reset Link</span>
                    </>
                  )}
                </button>

                <p className="text-center text-sm">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1 hover:underline"
                    style={{ color: themeColors.MID_TEXT }}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Login
                  </Link>
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ForgotPasswordPage;
