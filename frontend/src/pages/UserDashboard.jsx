
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import LogoutButton from "../components/LogoutButton";

export default function UserDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("users/me/")
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="p-8 text-center">Loading dashboard...</p>;
  }

  if (!user) {
    return <p className="p-8 text-center">Unable to load your account.</p>;
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="bg-pink-600 text-white rounded-2xl p-8 mb-8">
        <h1 className="text-3xl font-bold">
          Welcome, {user.first_name}!
        </h1>
        <p className="mt-2">
          Welcome to your Bake & Bite customer dashboard.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold text-pink-600">
            My Profile
          </h2>
          <p className="mt-3">{user.first_name} {user.last_name}</p>
          <p>{user.email}</p>
          <p>{user.phone_number || "No phone number added"}</p>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold text-pink-600">
            Shop Products
          </h2>
          <p className="my-3">Explore our cakes and delicious treats.</p>
          <Link
            to="/products"
            className="inline-block bg-pink-600 text-white px-4 py-2 rounded-lg"
          >
            Browse Products
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold text-pink-600">
            My Cart
          </h2>
          <p className="my-3">View your selected products and checkout.</p>
          <Link
            to="/cart"
            className="inline-block bg-pink-600 text-white px-4 py-2 rounded-lg"
          >
            View Cart
          </Link>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold text-pink-600">
          My Account
        </h2>
        <p className="text-gray-600 my-3">
          Manage your Bake & Bite account and shopping activities.
        </p>
        <LogoutButton />
      </div>
    </div>
  );
}
