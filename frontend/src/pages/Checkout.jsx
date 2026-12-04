import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

// Turn a DRF error response into one readable sentence
const apiError = (err, fallback) => {
  const d = err.response?.data;
  if (!d || typeof d !== "object") return fallback;
  if (d.detail) return d.detail;
  return Object.values(d).flat().join(" ") || fallback;
};

const field =
  "w-full border border-pink-300 px-3 py-2 rounded focus:ring-2 focus:ring-pink-400";

// Route (logged-in users only):
//   <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
//
// Flow: create the order -> start the payment -> go to /checkout/complete, which
// waits for the result (M-Pesa PIN prompt, or the return from Paystack's card page).
const Checkout = () => {
  const navigate = useNavigate();
  const { cart } = useCart();
  const [form, setForm] = useState({ phone: "", delivery_address: "", payment_method: "mpesa" });
  const [busy, setBusy] = useState(false);
  // Created once. If the payment can't start (e.g. a typo in the phone number),
  // fixing it and pressing Pay again reuses this order instead of making a new one.
  const [order, setOrder] = useState(null);

  // Pre-fill phone and address from the user's profile when they have them
  useEffect(() => {
    let cancelled = false;
    api
      .get("users/me/")
      .then(({ data }) => {
        if (cancelled) return;
        setForm((f) => ({
          ...f,
          phone: f.phone || data.phone_number || "",
          delivery_address: f.delivery_address || data.address || "",
        }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  // Once an order exists, show exactly what will be charged (the server's figures)
  const lines = order
    ? order.items.map((i) => ({ key: i.product, label: `${i.product_name} × ${i.quantity}`, amount: Number(i.line_total) }))
    : cart.map((i) => ({ key: i.id, label: `${i.name} × ${i.quantity}`, amount: Number(i.price) * i.quantity }));
  const total = order ? Number(order.total) : lines.reduce((s, l) => s + l.amount, 0);

  const handlePay = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!order && !cart.length) return toast.error("Your cart is empty.");
    setBusy(true);
    try {
      // 1. Create the order (once). Prices are calculated by the server.
      let current = order;
      if (!current) {
        const { data } = await api.post("orders/", {
          items: cart.map((i) => ({ product: i.id, quantity: i.quantity })),
          phone: form.phone,
          delivery_address: form.delivery_address,
          payment_method: form.payment_method,
        });
        current = data;
        setOrder(data);
      }

      // 2. Start the payment
      if (form.payment_method === "mpesa") {
        const { data } = await api.post("payments/mpesa/stk-push/", {
          order_id: current.id,
          phone: form.phone,
        });
        navigate(`/checkout/complete?payment=${data.payment_id}`);
      } else {
        const { data } = await api.post("payments/paystack/initialize/", {
          order_id: current.id,
        });
        window.location.href = data.authorization_url; // Paystack's card page; it returns to /checkout/complete
        return; // stay "busy" while the browser leaves
      }
    } catch (err) {
      toast.error(apiError(err, "Couldn't start the payment. Please try again."));
    }
    setBusy(false);
  };

  const shell = (children) => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 via-pink-100 to-pink-200 p-4">
      <Toaster position="top-right" />
      {children}
    </div>
  );

  if (!order && cart.length === 0) {
    return shell(
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg border border-pink-200 text-center space-y-3">
        <h1 className="text-3xl font-bold text-pink-600">Checkout</h1>
        <p className="text-gray-600">Your cart is empty 🛒</p>
        <Link to="/products" className="text-pink-600 underline">Browse our cakes</Link>
      </div>
    );
  }

  const isMpesa = form.payment_method === "mpesa";

  return shell(
    <form
      onSubmit={handlePay}
      className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg space-y-4 border border-pink-200"
    >
      <h1 className="text-3xl font-bold text-center text-pink-600">Checkout</h1>

      <ul className="divide-y rounded-lg border border-pink-100 text-sm">
        {lines.map((l) => (
          <li key={l.key} className="flex justify-between p-2">
            <span>{l.label}</span>
            <span>Ksh {l.amount.toLocaleString()}</span>
          </li>
        ))}
        <li className="flex justify-between p-2 font-semibold">
          <span>Total</span>
          <span>Ksh {total.toLocaleString()}</span>
        </li>
      </ul>

      {order && (
        <p className="text-sm text-gray-600">
          Order #{order.id} is ready. Choose how to pay below.
        </p>
      )}

      <div>
        <label className="block text-sm font-medium mb-1 text-pink-700">Delivery address *</label>
        <input name="delivery_address" value={form.delivery_address} onChange={handleChange} className={field} required />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 text-pink-700">Pay with</label>
        <select name="payment_method" value={form.payment_method} onChange={handleChange} className={field}>
          <option value="mpesa">M-Pesa</option>
          <option value="paystack">Card (Paystack)</option>
        </select>
      </div>

      {isMpesa && (
        <div>
          <label className="block text-sm font-medium mb-1 text-pink-700">M-Pesa phone number *</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="0712 345 678"
            inputMode="tel"
            className={field}
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            We'll send a payment prompt to this number. You'll enter your M-Pesa PIN on your phone.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className={`w-full py-2 rounded-lg font-semibold transition-colors ${
          busy ? "bg-gray-400 cursor-not-allowed" : "bg-pink-600 text-white hover:bg-pink-700"
        }`}
      >
        {busy
          ? "Please wait…"
          : isMpesa
          ? `Pay Ksh ${total.toLocaleString()} with M-Pesa`
          : `Pay Ksh ${total.toLocaleString()} by card`}
      </button>
    </form>
  );
};

export default Checkout;