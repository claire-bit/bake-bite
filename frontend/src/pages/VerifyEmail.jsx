import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

// Route: <Route path="/verify/:uid/:token" element={<VerifyEmail />} />
// The email link is FRONTEND_URL/verify/<uid>/<token>; this page calls the API.
const VerifyEmail = () => {
  const { uid, token } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("loading"); // loading | ok | error
  const [message, setMessage] = useState("");
  const called = useRef(false); // React StrictMode runs effects twice in dev

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    api
      .get(`users/verify/${uid}/${token}/`)
      .then(({ data }) => {
        setStatus("ok");
        setMessage(data.message || "Email verified.");
        setEmail(data.email || "");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.response?.data?.error || "This link is invalid or has expired.");
      });
  }, [uid, token]);

  // Once verified, take them straight to login (email already filled in)
  useEffect(() => {
    if (status !== "ok") return;
    const t = setTimeout(
      () => navigate("/login", { replace: true, state: { verified: true, email } }),
      2500
    );
    return () => clearTimeout(t);
  }, [status, email, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-100 via-pink-100 to-pink-200 p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg border border-pink-200 text-center space-y-4">
        {status === "loading" && <p className="text-gray-600">Verifying your email…</p>}

        {status === "ok" && (
          <>
            <h1 className="text-3xl font-bold text-pink-600">You're verified 🎉</h1>
            <p className="text-gray-600">{message}</p>
            <p className="text-sm text-gray-500">Taking you to login…</p>
            <Link
              to="/login"
              state={{ verified: true, email }}
              className="inline-block rounded-lg bg-pink-600 px-6 py-2 font-semibold text-white hover:bg-pink-700"
            >
              Log in
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-3xl font-bold text-pink-600">Couldn't verify</h1>
            <p className="text-red-600">{message}</p>
            <p className="text-sm text-gray-700">
              Try logging in. We'll offer to send you a fresh link.
            </p>
            <Link to="/login" className="text-pink-600 underline">
              Go to login
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;