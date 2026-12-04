import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { clearPendingCart, getPendingCart, savePendingCart } from "../utils/pendingCart";

// Asks the API who we are, so it works however saveTokens stores the tokens.
// Returns true (logged in), false (not logged in) or null (couldn't tell, e.g. network).
async function checkLoggedIn() {
  try {
    await api.get("users/me/");
    return true;
  } catch (err) {
    const s = err.response?.status;
    return s === 401 || s === 403 ? false : null;
  }
}

/**
 * Gate for "Add to cart".
 *
 *   const requireAuth = useRequireAuth();
 *   const onAddToCart = () =>
 *     requireAuth({ id: product.id, quantity }, () => addToCart(product, quantity));
 *
 * Logged in  -> runs the action.
 * Logged out -> remembers the item, sends the guest to /register, and after
 *               register -> verify -> login they land back on this page.
 */
export default function useRequireAuth() {
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(
    async (item, action) => {
      const loggedIn = await checkLoggedIn();

      if (loggedIn) {
        await action();
        return true;
      }
      if (loggedIn === null) {
        toast.error("Couldn't check your session. Check your connection and try again.");
        return false;
      }

      const returnTo = `${location.pathname}${location.search}`;
      savePendingCart(item, returnTo);
      toast("Create an account to add items to your cart 🍰");
      navigate("/register", {
        state: { from: { pathname: location.pathname, search: location.search } },
      });
      return false;
    },
    [navigate, location.pathname, location.search]
  );
}

/**
 * Put this on the page that has the "Add to cart" button (product detail).
 * After login the guest returns here, and the item they wanted is added for them.
 *
 *   useResumePendingCart((item) => addToCart(product, item.quantity));
 */
export function useResumePendingCart(addPending) {
  const location = useLocation();
  const latest = useRef(addPending);
  const done = useRef(false); // StrictMode runs effects twice in dev
  latest.current = addPending;

  useEffect(() => {
    if (done.current) return;
    const pending = getPendingCart();
    if (!pending) return;
    if (pending.returnTo !== `${location.pathname}${location.search}`) return;

    done.current = true;
    (async () => {
      if (!(await checkLoggedIn())) {
        done.current = false; // still a guest: keep the pending item
        return;
      }
      clearPendingCart();
      try {
        await latest.current(pending.item);
        toast.success("Added to your cart 🛒");
      } catch {
        toast.error("Couldn't add that item. Please try again.");
      }
    })();
  }, [location.pathname, location.search]);
}
