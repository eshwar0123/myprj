import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";
import Summary from "./Summary"; // ✅ MUST EXIST
import ScanRepository from "./ScanRepository";
import Profile from "./Profile";

import Viewer from "./pages/Viewer";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import DicomViewer from "./pages/Dicomviewer";
import OrganizationDashboard from "./pages/OrganizationDashboard";

import "@coreui/coreui/dist/css/coreui.min.css";
import "./Header.css";

/* =========================
   ROLE BASED REDIRECT
========================= */
const DashboardRedirect = () => {
  const role = localStorage.getItem("role");
  console.log("🔎 role =", role);

  if (!role) return <Navigate to="/login" replace />;

  if (role === "organization") {
    return <Navigate to="/dashboard/organization" replace />;
  }

  // radiology default
  return <Navigate to="/dashboard/radiology" replace />;
};

/* =========================
   APP CONTENT
========================= */
function AppContent() {
  const location = useLocation();
  const isAuthPage = ["/login", "/signup"].includes(location.pathname);
  const [sidebarVisible, setSidebarVisible] = useState(true);

  return (
    <div className="app-layout">
      {/* ✅ Sidebar only for non-auth pages */}
      {!isAuthPage && <Sidebar visible={sidebarVisible} />}

      <div className="wrapper">
        {/* ✅ Header only for non-auth pages */}
        {!isAuthPage && (
          <Header
            sidebarVisible={sidebarVisible}
            setSidebarVisible={setSidebarVisible}
          />
        )}

        <div className="content">
          <Routes>
            {/* AUTH */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* DASHBOARD */}
            <Route path="/dashboard" element={<DashboardRedirect />} />
            <Route path="/dashboard/radiology" element={<Summary />} />
            <Route path="/dashboard/organization" element={<OrganizationDashboard />} />

            {/* FEATURES */}
            <Route path="/repository" element={<ScanRepository />} />
            <Route path="/viewer/:scanId" element={<Viewer />} />
            <Route path="/dcmviewer" element={<DicomViewer />} />
            <Route path="/profile" element={<Profile />} />

            {/* FALLBACK */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}



/* =========================
   APP WRAPPER
========================= */
export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
