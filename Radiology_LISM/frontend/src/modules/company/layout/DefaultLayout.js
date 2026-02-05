import React from "react";
import AppSidebar from "../components/AppSidebar";
import AppHeader from "../components/AppHeader";
import CompanyAppContent from "../components/AppContent";
import { apptheme } from "../views/theme/colors/apptheme"; // adjust if no alias

const DefaultLayout = () => {
  return (
    <div
      className="wrapper d-flex flex-column min-vh-100"
      style={{
             // ✅ remove top gap
        background: apptheme.dashboard.pageBg, // ✅ full page bg
       
      }}
    >
      <AppSidebar />

      <div className="wrapper flex-grow-1 d-flex flex-column">
        <AppHeader />

        {/* ✅ IMPORTANT: remove px-3 (it adds left/right gap) */}
        <div className="body flex-grow-1" style={{ padding: 0, margin: 0 }}>
          <CompanyAppContent />
        </div>
      </div>
    </div>
  );
};

export default DefaultLayout;
