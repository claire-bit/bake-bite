
import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

import ProductCard from "../pages/ProductCard";
import { useCart } from "../context/CartContext";
import useRequireAuth, {
  useResumePendingCart,
} from "../hooks/useRequireAuth";

// IMPORTANT: Change this path to the same Axios import path
// you are already using in Checkout.jsx.
import api from "../api/axios";

// Cake image fallbacks
import img1 from "../assets/1.jpg";
import img2 from "../assets/2.jpg";
import img3 from "../assets/3.jpg";
import img4 from "../assets/4.jpg";
import img5 from "../assets/5.jpg";
import img6 from "../assets/6.jpg";
import img7 from "../assets/7.jpg";
import img8 from "../assets/8.jpg";
import img9 from "../assets/9.jpg";
import img10 from "../assets/10.jpg";
import img11 from "../assets/11.jpg";
import img12 from "../assets/12.jpg";

const fallbackImages = {
  "Vanilla Bean Bliss": img1,
  "Dark Chocolate Truffle": img2,
  "Red Velvet Dream": img3,
  "Black Forest Fantasy": img4,
  "Strawberry Delight": img5,
  "Lemon Zest Cake": img6,
  "Carrot Walnut Cake": img7,
  "Mocha Espresso Indulgence": img8,
  "Pineapple Paradise": img9,
  "Oreo Cookies & Cream": img10,
  "Blueberry Cheesecake": img11,
  "Ferrero Rocher Fantasy": img12,
};

// Convert Django product data into the format used by ProductCard
function normalizeProduct(product) {
  let image = product.image || fallbackImages[product.name] || "";

  if (image && !image.startsWith("http")) {
    image = `${api.defaults.baseURL}${image.startsWith("/") ? "" : "/"}${image}`;
  }

  return {
    ...product,
    price: Number(product.price),
    image,
  };
}

export default function Products() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const searchTerm = (
    searchParams.get("search") || ""
  ).trim().toLowerCase();

  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();
  const requireAuth = useRequireAuth();

  // Retrieve products directly from Django
  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("products/", {
          params: searchTerm ? { search: searchTerm } : {},
        });

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        if (active) {
          setProducts(data.map(normalizeProduct));
        }
      } catch (err) {
        console.error(
          "Unable to retrieve products:",
          err.response?.data || err
        );

        if (active) {
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, [searchTerm]);

  // Add product and automatically open cart
  const handleAdd = (product) =>
    requireAuth(
      { id: product.id, quantity: 1 },
      () => {
        addToCart(product, 1);

        toast.success(`${product.name} added to cart!`);

        navigate("/cart");
      }
    );

  // Restore pending cart item after registration and login
  useResumePendingCart(async (item) => {
    try {
      let product = products.find(
        (p) => Number(p.id) === Number(item.id)
      );

      // Fetch products if the catalogue has not loaded yet
      if (!product) {
        const response = await api.get("products/");
        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        const found = data.find(
          (p) => Number(p.id) === Number(item.id)
        );

        if (found) {
          product = normalizeProduct(found);
        }
      }

      if (product) {
        addToCart(product, item.quantity);
        navigate("/cart");
      }
    } catch (err) {
      console.error("Could not restore pending cart item:", err);
    }
  });

  // Get categories from the returned Django products
  const categories = [
    ...new Map(
      products
        .filter((p) => p.category?.slug)
        .map((p) => [p.category.slug, p.category])
    ).values(),
  ];

  // Filter products by category
  const filtered = products.filter((product) => {
    return (
      filter === "all" ||
      product.category?.slug === filter
    );
  });

  // Sort products by price
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-low") return a.price - b.price;
    if (sort === "price-high") return b.price - a.price;
    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <Toaster position="top-right" />

      <h1 className="text-3xl sm:text-4xl font-bold text-center mb-8 text-pink-600">
        Our Cake Collection
      </h1>

      {/* Filters and sorting */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">

        <select
          className="w-full sm:w-auto border border-gray-300 rounded-lg p-3"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          className="w-full sm:w-auto border border-gray-300 rounded-lg p-3"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="default">Sort By</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>

      </div>

      {/* Loading */}
      {loading && (
        <p className="text-center py-12 text-gray-500">
          Loading our delicious cakes...
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="bg-pink-600 text-white px-5 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Product Grid */}
      {!loading && !error && sorted.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {sorted.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={() => handleAdd(product)}
            />
          ))}
        </div>
      )}

      {/* No products */}
      {!loading && !error && sorted.length === 0 && (
        <p className="text-center text-gray-500 py-12">
          No cakes found matching "{searchTerm}".
        </p>
      )}
    </div>
  );
}
