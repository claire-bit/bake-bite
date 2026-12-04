import { useNavigate } from "react-router-dom";
import { clearTokens } from "../api/axios";
import { useCart } from "../context/CartContext";
import { clearPendingCart } from "../utils/pendingCart";

function LogoutButton() {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const handleLogout = () => {
    // clearTokens removes both localStorage and sessionStorage tokens.
    // (Before, only localStorage was cleared, so users who logged in without
    // "Remember me" stayed logged in after pressing Logout.)
    clearTokens();
    clearCart();
    clearPendingCart();
    navigate("/login");
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-red-500 text-white px-4 py-2 rounded"
    >
      Logout
    </button>
  );
}

export default LogoutButton;
