
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import LogoutButton from "../components/LogoutButton";

export default function AdminDashboard() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("users/admin/customers/")
      .then(({ data }) => setCustomers(data))
      .catch((err) => {
        setError(
          err.response?.data?.detail ||
          "Unable to load customers. Check your administrator permissions."
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="bg-gray-900 text-white rounded-2xl p-8 mb-8">
        <h1 className="text-3xl font-bold">
          Administrator Dashboard
        </h1>
        <p className="mt-2 text-gray-300">
          Manage Bake & Bite Hub and monitor registered customers.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500">Registered Customers</p>
          <h2 className="text-3xl font-bold text-pink-600 mt-2">
            {loading ? "..." : customers.length}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500">Customer Management</p>
          <h2 className="text-xl font-bold mt-2">Accounts</h2>
          <p className="text-sm text-gray-500 mt-2">
            View registered customer information.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500">Platform</p>
          <h2 className="text-xl font-bold mt-2">Bake & Bite Hub</h2>
          <p className="text-sm text-gray-500 mt-2">
            Administrator control panel.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-pink-600">
            Registered Customers
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Customer accounts stored in your Django database.
          </p>
        </div>

        {loading ? (
          <p className="p-6 text-gray-500">Loading customers...</p>
        ) : error ? (
          <p className="p-6 text-red-600">{error}</p>
        ) : customers.length === 0 ? (
          <p className="p-6 text-gray-500">
            No customer accounts have been registered yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-pink-50">
                <tr>
                  <th className="p-4">#</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Date Registered</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer, index) => (
                  <tr key={customer.id} className="border-t hover:bg-gray-50">
                    <td className="p-4">{index + 1}</td>
                    <td className="p-4 font-medium">
                      {customer.first_name} {customer.last_name}
                    </td>
                    <td className="p-4">{customer.email}</td>
                    <td className="p-4">
                      {customer.phone_number || "Not provided"}
                    </td>
                    <td className="p-4">
                      {customer.date_joined
                        ? new Date(customer.date_joined).toLocaleDateString()
                        : "Not available"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-8">
        <LogoutButton />
      </div>
    </div>
  );
}
