import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

const POLL_MS = 3000;
const POLL_MAX = 40; // 40 x 3 s = about 2 minutes

// Route (logged-in users only):
//   <Route path="/checkout/complete" element={<ProtectedRoute><CheckoutComplete /></ProtectedRoute>} />
//
// Reached two ways, both carrying ?payment=<id>:
//   - M-Pesa: straight from Checkout, while the PIN prompt is on the customer's phone
//   - Paystack: when the customer returns from Paystack's card page
// The id is in the URL, so refreshing this page never loses track of the payment.
const CheckoutComplete = () => {
  const [params] = useSearchParams();
  const paymentId = params.get("payment");
  const { clearCart } = useCart();
  const clearCartRef = useRef(clearCart);
  clearCartRef.current = clearCart;

  // checking | success | failed | timeout | notfound
  const [phase, setPhase] = useState("checking");
  const [info, setInfo] = useState(null); // { provider, status, receipt, failure_reason }

  useEffect(() => {
    if (!paymentId || phase !== "checking") return;
    let stopped = false;
    let tries = 0;
    let timer;

    const tick = async () => {
      tries += 1;
      try {
        const { data } = await api.get(`payments/${paymentId}/`);
        if (stopped) return;
        setInfo(data);
        if (data.status === "success") {
          clearCartRef.current(); // only now is the cart really "bought"
          setPhase("success");
          return;
        }
        if (data.status === "failed") {
          setPhase("failed");
          return;
        }
      } catch (err) {
        if (stopped) return;
        if (err.response?.status === 404) {
          setPhase("notfound");
          return;
        }
        // any other error (e.g. a network blip): keep trying
      }
      if (tries >= POLL_MAX) {
        setPhase("timeout");
        return;
      }
      timer = setTimeout(tick, POLL_MS);
    };

    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [paymentId, phase]);

  const shell = (children) => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 via-pink-100 to-pink-200 p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg border border-pink-200 text-center space-y-4">
        {children}
      </div>
    </div>
  );

  const btn = "inline-block rounded-lg bg-pink-600 px-6 py-2 font-semibold text-white hover:bg-pink-700";

  if (!paymentId) {
    return shell(
      <>
        <h1 className="text-2xl font-bold text-pink-600">No payment to check</h1>
        <Link to="/cart" className="text-pink-600 underline">Back to your cart</Link>
      </>
    );
  }

  if (phase === "success") {
    return shell(
      <>
        <h1 className="text-3xl font-bold text-pink-600">Payment received 🎉</h1>
        <p className="text-gray-600">Thank you! Your order is confirmed and we're getting it ready.</p>
        {info?.receipt && (
          <p className="text-sm text-gray-700">
            Receipt number: <b>{info.receipt}</b>
          </p>
        )}
        <Link to="/products" className={btn}>Continue shopping</Link>
      </>
    );
  }

  if (phase === "failed") {
    return shell(
      <>
        <h1 className="text-3xl font-bold text-pink-600">Payment didn't go through</h1>
        {info?.failure_reason && <p className="text-red-600">{info.failure_reason}</p>}
        <p className="text-sm text-gray-600">You haven't been charged. Your cart is still saved.</p>
        <Link to="/checkout" className={btn}>Try again</Link>
        <div>
          <Link to="/cart" className="text-pink-600 underline text-sm">Back to cart</Link>
        </div>
      </>
    );
  }

  if (phase === "timeout") {
    return shell(
      <>
        <h1 className="text-2xl font-bold text-pink-600">Still waiting for confirmation</h1>
        <p className="text-gray-600">
          Payments can take a moment. If you already entered your PIN or paid by card, check again
          before paying a second time.
        </p>
        <button type="button" onClick={() => setPhase("checking")} className={btn}>
          Check again
        </button>
        <div>
          <Link to="/checkout" className="text-pink-600 underline text-sm">Start a new payment</Link>
        </div>
      </>
    );
  }

  if (phase === "notfound") {
    return shell(
      <>
        <h1 className="text-2xl font-bold text-pink-600">We couldn't find that payment</h1>
        <Link to="/cart" className="text-pink-600 underline">Back to your cart</Link>
      </>
    );
  }

  // phase === "checking"
  const isCard = info?.provider === "paystack";
  const isMpesa = info?.provider === "mpesa";
  return shell(
    <>
      <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-pink-200 border-t-pink-600" />
      {isMpesa ? (
        <>
          <h1 className="text-2xl font-bold text-pink-600">Check your phone 📱</h1>
          <p className="text-gray-600">
            We sent an M-Pesa prompt to your phone. Enter your PIN to finish paying.
          </p>
        </>
      ) : isCard ? (
        <>
          <h1 className="text-2xl font-bold text-pink-600">Confirming your card payment…</h1>
          <p className="text-gray-600">This usually takes a few seconds.</p>
        </>
      ) : (
        <h1 className="text-2xl font-bold text-pink-600">Confirming your payment…</h1>
      )}
      <p className="text-sm text-gray-500">Please keep this page open. We'll update it automatically.</p>
    </>
  );
};

export default CheckoutComplete;