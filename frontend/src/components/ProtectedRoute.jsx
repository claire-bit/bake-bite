
import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import api from "../api/axios";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const [state, setState] = useState("checking");
  const [user, setUser] = useState(null);

  useEffect(() => {
    let mounted = true;

    api.get("users/me/")
      .then(({ data }) => {
        if (mounted) {
          setUser(data);
          setState("in");
        }
      })
      .catch(() => {
        if (mounted) setState("out");
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (state === "checking") {
    return (
      <p className="p-8 text-center text-gray-600">
        Checking your account...
      </p>
    );
  }

  if (state === "out") {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  const isAdmin = user?.is_staff || user?.is_superuser;
  const role = isAdmin ? "admin" : "customer";

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <Navigate
        to={isAdmin ? "/admin-dashboard" : "/dashboard"}
        replace
      />
    );
  }

  return children;
};

export default ProtectedRoute;
