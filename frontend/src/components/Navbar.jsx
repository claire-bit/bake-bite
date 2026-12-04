
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api, { getToken } from "../api/axios";
import LogoutButton from "./LogoutButton";

import logoVideo from "../assets/BakenBite.mp4";
import logoImage from "../assets/bake n bite.jpg";

export default function Navbar() {
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Refresh user information when the route changes.
  useEffect(() => {
    let mounted = true;

    if (!getToken("access")) {
      setUser(null);
      return () => {
        mounted = false;
      };
    }

    api.get("users/me/")
      .then(({ data }) => {
        if (mounted) setUser(data);
      })
      .catch(() => {
        if (mounted) setUser(null);
      });

    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  const isAdmin = user?.is_staff || user?.is_superuser;

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const closeMenu = () => setMenuOpen(false);

  const handleSearch = (e) => {
    e.preventDefault();

    const query = searchTerm.trim();

    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setSearchOpen(false);
      setSearchTerm("");
      closeMenu();
    }
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Products", path: "/products" },
    ...(user
      ? [
          {
            name: isAdmin ? "Admin Dashboard" : "Dashboard",
            path: isAdmin ? "/admin-dashboard" : "/dashboard",
          },
        ]
      : [
          { name: "Register", path: "/register" },
          { name: "Login", path: "/login" },
        ]),
    { name: "Contact", path: "/contact" },
  ];

  const displayName =
    user?.first_name ||
    user?.email ||
    "My Account";

  return (
    <nav className="bg-offWhite shadow-md w-full relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between min-h-[76px]">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex items-center gap-2 shrink-0"
          >
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-11 h-11 object-cover rounded-full border-2 border-pink-400"
            >
              <source src={logoVideo} type="video/mp4" />
              <img
                src={logoImage}
                alt="Bake 'n' Bite Hub Logo"
                className="w-11 h-11 object-cover rounded-full"
              />
            </video>

            <span className="text-primary font-bold text-lg sm:text-xl whitespace-nowrap">
              Bake 'n' Bite Hub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-deepBrown font-medium hover:text-pink-600 transition-colors whitespace-nowrap"
              >
                {link.name}
              </Link>
            ))}

            {/* Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search products"
              className="text-deepBrown hover:text-pink-600"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>

            {/* Logged-in user and Logout */}
            {user && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-pink-700 whitespace-nowrap">
                  Hi, {displayName}
                </span>
                <LogoutButton />
              </div>
            )}
          </div>

          {/* Cart - Far Right */}
          <Link
            to="/cart"
            onClick={closeMenu}
            aria-label={`Shopping cart, ${cartCount} items`}
            className="relative flex items-center justify-center text-deepBrown hover:text-pink-600 ml-auto lg:ml-5"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="27"
              height="27"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>

            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-xs font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="lg:hidden ml-5 text-deepBrown hover:text-pink-600"
          >
            {menuOpen ? (
              <span className="text-2xl">×</span>
            ) : (
              <span className="text-2xl">☰</span>
            )}
          </button>
        </div>

        {/* Desktop Search Field */}
        {searchOpen && (
          <form
            onSubmit={handleSearch}
            className="hidden lg:flex justify-end pb-4"
          >
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search cakes..."
              className="border border-pink-300 rounded-l-lg px-4 py-2 outline-none focus:ring-2 focus:ring-pink-400"
              autoFocus
            />
            <button
              type="submit"
              className="bg-pink-600 text-white px-5 py-2 rounded-r-lg hover:bg-pink-700"
            >
              Search
            </button>
          </form>
        )}

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="lg:hidden border-t border-pink-100 py-4">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={closeMenu}
                  className="text-deepBrown font-medium hover:text-pink-600 py-1"
                >
                  {link.name}
                </Link>
              ))}

              {user && (
                <div className="border-t border-pink-100 pt-3">
                  <p className="text-pink-700 font-semibold mb-3">
                    Welcome, {displayName}
                  </p>
                  <LogoutButton />
                </div>
              )}

              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="flex w-full">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search cakes..."
                  className="min-w-0 flex-1 border border-pink-300 rounded-l-lg px-3 py-2 outline-none focus:ring-2 focus:ring-pink-400"
                />
                <button
                  type="submit"
                  className="bg-pink-600 text-white px-4 rounded-r-lg hover:bg-pink-700"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
