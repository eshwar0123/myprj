import React from "react";
import { Navigate } from "react-router-dom";

const normalize = (v) => String(v ?? "").toLowerCase().trim();

const RoleGuard = ({ allow, children }) => {
  const role = normalize(localStorage.getItem("role"));

  // not logged in
  if (!role) {
    return <Navigate to="/login" replace />;
  }

  // if allow not provided, allow all logged-in users
  if (!allow) return children;

  const allowedRoles = Array.isArray(allow) ? allow.map(normalize) : [normalize(allow)];
  const ok = allowedRoles.includes(role);

  // role not allowed -> send to correct dashboard
  if (!ok) {
    const fallback =
      role === "company"
        ? "/company/dashboard"
        : role === "candidate"
        ? "/candidate/dashboard"
        : "/login";

    return <Navigate to={fallback} replace />;
  }

  return children;
};

export default RoleGuard;

