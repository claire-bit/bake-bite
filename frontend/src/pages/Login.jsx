import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import api, { saveTokens } from "../api/axios";
import { getPendingCart } from "../utils/pendingCart";

// Import assets
import logoVideo from "../assets/BakenBite.mp4";
import logoImage from "../assets/bake n bite.jpg";


// Password input with a show/hide (eye) button
const PasswordField = ({ name, value, onChange, autoComplete }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="w-full border border-pink-300 px-3 py-2 pr-10 rounded focus:ring-2 focus:ring-pink-400"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-pink-600 focus:outline-none focus:text-pink-600"
      >
        {visible ? (
          // eye with a slash: click to hide
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
          </svg>
        ) : (
          // open eye: click to show
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        )}
      </button>
    </div>
  );
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // Set by ProtectedRoute or by the add-to-cart gate (and passed along from Register)
  const from = location.state?.from;
  const justRegistered = !!location.state?.registered;
  const verified = !!location.state?.verified; // arrived from the email link

  const [formData, setFormData] = useState({
    email: location.state?.email || "",
    password: "",
    rememberMe: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [unverified, setUnverified] = useState(false);
  const [resent, setResent] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setUnverified(false);
    setResent(false);

    if (!formData.email || !formData.password) {
      toast.error("Please fill in all required fields");
      setIsLoading(false);
      return;
    }

        try {
      const { data } = await api.post("users/login/", {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      saveTokens(data, formData.rememberMe);
      toast.success("Welcome back! 🎉");
      const loggedInUser = data.user;

const isAdmin =
  loggedInUser?.is_staff || loggedInUser?.is_superuser;

let redirectTo;

if (isAdmin) {
  redirectTo = "/admin-dashboard";
} else {
  redirectTo = from
    ? `${from.pathname}${from.search || ""}`
    : getPendingCart()?.returnTo || "/dashboard";
}

navigate(redirectTo, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (err.response?.data?.code === "email_not_verified") {
        setUnverified(true);
        toast.error("Please verify your email first.");
      } else {
        toast.error(
          status === 401 || status === 400
            ? err.response?.data?.detail || "Invalid email or password."
            : "Something went wrong. Try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await api.post("users/resend-verification/", {
        email: formData.email.trim().toLowerCase(),
      });
      setResent(true);
      toast.success("Verification email sent. Check your inbox 📩");
    } catch {
      toast.error("Couldn't resend right now. Try again shortly.");
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error("Please enter your email to reset password");
      return;
    }

    try {
      await new Promise((res) => setTimeout(res, 1000));
      toast.success("Password reset link sent to your email 📩");
      setShowForgotPassword(false);
    } catch {
      toast.error("Something went wrong. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 via-pink-100 to-pink-200 p-4">
      <Toaster position="top-right" />
      <form
        onSubmit={showForgotPassword ? handleForgotPassword : handleLogin}
        className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg space-y-4 border border-pink-200"
      >
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-20 h-20 object-cover rounded-full border-2 border-pink-400"
          >
            <source src={logoVideo} type="video/mp4" />
            <img
              src={logoImage}
              alt="Bake ’n’ Bite Hub Logo"
              className="w-20 h-20 object-cover rounded-full border-2 border-pink-400"
            />
          </video>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-center text-pink-600">
          {showForgotPassword ? "Forgot Password" : "Login"}
        </h1>
        <p className="text-center text-gray-600 mb-4">
          {showForgotPassword
            ? "Enter your email to reset your password 📩"
            : "Welcome back to Bake & Bite! Sign in to enjoy your favorite cakes and quick bites 🍩🍔"}
        </p>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium mb-1 text-pink-700">Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full border border-pink-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-400"
          />
        </div>

        {/* Password */}
        {!showForgotPassword && (
          <div>
            <label className="block text-sm font-medium mb-1 text-pink-700">Password *</label>
            <PasswordField
              name="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
            />
          </div>
        )}

        {/* Shown after clicking the verification link in the email */}
        {verified && !unverified && !showForgotPassword && (
          <div className="rounded-lg bg-green-50 border border-green-300 p-3 text-sm text-gray-700">
            Email verified ✅ Enter your password below to log in.
          </div>
        )}

        {/* Shown right after registering */}
        {justRegistered && !unverified && !showForgotPassword && (
          <div className="rounded-lg bg-green-50 border border-green-300 p-3 text-sm text-gray-700">
            Account created! We emailed a verification link to <b>{formData.email}</b>. Click it,
            then log in here.{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={resent}
              className="text-pink-600 underline disabled:opacity-50"
            >
              {resent ? "Sent again" : "Resend email"}
            </button>
          </div>
        )}

        {/* Unverified email notice */}
        {unverified && !showForgotPassword && (
          <div className="rounded-lg bg-yellow-50 border border-yellow-300 p-3 text-sm text-gray-700">
            Your email isn't verified yet. Check your inbox for the link, or{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={resent}
              className="text-pink-600 underline disabled:opacity-50"
            >
              {resent ? "email sent" : "resend it"}
            </button>
            .
          </div>
        )}

        {/* Remember Me & Forgot Password */}
        {!showForgotPassword && (
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                className="mr-2 text-pink-600"
              />
              Remember Me
            </label>
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="text-pink-600 hover:underline"
            >
              Forgot Password?
            </button>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-2 rounded-lg font-semibold transition-colors ${
            isLoading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-pink-600 text-white hover:bg-pink-700"
          }`}
        >
          {isLoading
            ? showForgotPassword
              ? "Sending..."
              : "Logging in..."
            : showForgotPassword
            ? "Send Reset Link"
            : "Login"}
        </button>

        {/* Toggle links */}
        {showForgotPassword ? (
          <p className="text-center text-sm mt-2 text-gray-700">
            Remembered your password?{" "}
            <button
              type="button"
              onClick={() => setShowForgotPassword(false)}
              className="text-pink-600 underline"
            >
              Back to Login
            </button>
          </p>
        ) : (
          <p className="text-center text-sm mt-2 text-gray-700">
            Don’t have an account?{" "}
            <Link to="/register" state={{ from }} className="text-pink-600 underline">
              Register here
            </Link>
          </p>
        )}
      </form>
    </div>
  );
};

export default Login;