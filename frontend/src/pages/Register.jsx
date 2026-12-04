import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";


// Import assets
import api from "../api/axios/";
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

const Register = () => {
const navigate = useNavigate();
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
    termsAccepted: false,
    rememberMe: false,
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  // Set when a guest pressed "Add to cart"; we carry it through register → login
  const from = location.state?.from;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.first_name.trim()) newErrors.first_name = "First name is required";
    if (!formData.last_name.trim()) newErrors.last_name = "Last name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";
    if (formData.password !== formData.confirm_password)
      newErrors.confirm_password = "Passwords do not match";
    if (!formData.termsAccepted)
      newErrors.termsAccepted = "You must accept the terms and policies";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    const formErrors = validateForm();

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      setIsLoading(false);
      return;
    }

        try {
      await api.post("users/register/", {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      toast.success("Account created! Check your email to verify it.");
      setTimeout(
        () =>
          navigate("/login", {
            state: { registered: true, email: formData.email.trim().toLowerCase(), from },
          }),
        1200
      );
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 503) {
        // The server couldn't send the verification email; nothing was saved, so retrying is safe
        toast.error(data?.detail || "Couldn't send the verification email. Please try again.");
      } else if (data && typeof data === "object") {
        const fieldErrors = {};
        Object.entries(data).forEach(([key, val]) => {
          fieldErrors[key] = Array.isArray(val) ? val.join(" ") : String(val);
        });
        setErrors(fieldErrors);
        toast.error("Please fix the highlighted fields.");
      } else {
        toast.error("Something went wrong. Try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 via-pink-100 to-pink-200 p-4">
      <Toaster position="top-right" />
      <form
        onSubmit={handleSubmit}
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
        <h1 className="text-3xl font-bold text-center text-pink-600">Register</h1>
        <p className="text-center text-gray-600 mb-4">
          Join <span className="font-semibold text-yellow-600">Bake & Bite</span> today —  
          sweet treats and quick eats, all in one place! 🍰🍔
        </p>

        {/* First Name */}
        <div>
          <label className="block text-sm font-medium mb-1 text-pink-700">First Name *</label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className="w-full border border-pink-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-400"
          />
          {errors.first_name && <p className="text-xs text-red-600">{errors.first_name}</p>}
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-sm font-medium mb-1 text-pink-700">Last Name *</label>
          <input
            type="text"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            className="w-full border border-pink-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-400"
          />
          {errors.last_name && <p className="text-xs text-red-600">{errors.last_name}</p>}
        </div>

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
          {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium mb-1 text-pink-700">Password *</label>
          <PasswordField
            name="password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-sm font-medium mb-1 text-pink-700">
            Confirm Password *
          </label>
          <PasswordField
            name="confirm_password"
            value={formData.confirm_password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.confirm_password && (
            <p className="text-xs text-red-600">{errors.confirm_password}</p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="rememberMe"
            name="rememberMe"
            checked={formData.rememberMe}
            onChange={handleChange}
            className="mr-2 text-pink-600"
          />
          <label htmlFor="rememberMe" className="text-sm text-gray-700">
            Remember Me
          </label>
        </div>

        {/* Terms */}
        <div className="flex items-start">
          <input
            type="checkbox"
            id="termsAccepted"
            name="termsAccepted"
            checked={formData.termsAccepted}
            onChange={handleChange}
            className="mt-1 mr-2 text-pink-600"
          />
          <label htmlFor="termsAccepted" className="text-sm text-gray-700">
            I agree to the{" "}
            <a href="#" className="text-pink-600 underline">
              terms and policies
            </a>
          </label>
        </div>
        {errors.termsAccepted && <p className="text-xs text-red-600">{errors.termsAccepted}</p>}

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
          {isLoading ? "Registering..." : "Register Now"}
        </button>

        {/* Login link */}
        <p className="text-center text-sm mt-2 text-gray-700">
          Already have an account?{" "}
          <Link to="/login" state={{ from }} className="text-pink-600 underline">
            Log in here
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;