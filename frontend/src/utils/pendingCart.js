const KEY = "bb_pending_cart";
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // match the email link lifetime

// item: whatever your addToCart needs, e.g. { id: 12, quantity: 1 }
// returnTo: the page to come back to, e.g. "/product/12"
export function savePendingCart(item, returnTo) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ item, returnTo, savedAt: Date.now() }));
  } catch {
    /* storage blocked: the user simply adds the item again after login */
  }
}

export function getPendingCart() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data?.savedAt || Date.now() - data.savedAt > MAX_AGE_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function clearPendingCart() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
