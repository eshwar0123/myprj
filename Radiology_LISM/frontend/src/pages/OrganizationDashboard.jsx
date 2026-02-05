import React from "react";
import { Navigate } from "react-router-dom";
//import Summary from "./Summary";

/* EMPTY ORG DASHBOARD */
const OrganizationDashboard = () => {
  return (
    <div className="p-5 text-center text-secondary">
      <h2>🏢 Organization Dashboard</h2>
      <p>No data available yet.</p>
    </div>
  );
};

/* 🔐 ROLE-BASED DASHBOARD ROUTER */
const DashboardRouter = () => {
  const role = localStorage.getItem("role");

  // 🔒 Not logged in
  if (!role) {
    return <Navigate to="/login" replace />;
  }

  // 🏢 Organization → empty dashboard
  if (role === "organization") {
    return <OrganizationDashboard />;
  }

  // 🩻 Radiology → normal dashboard
  if (role === "radiology") {
    return <Summary />;
  }

  // ❌ Unknown role
  return <Navigate to="/login" replace />;
};

export default DashboardRouter;
