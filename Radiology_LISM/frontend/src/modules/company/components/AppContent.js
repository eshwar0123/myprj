// src/modules/company/components/AppContent.js
import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { CSpinner } from "@coreui/react";

import companyRoutes from "../routes";
import { apptheme } from "../views/theme/colors/apptheme"; // ✅ add (use alias)
/*
  If your project doesn't support "src/..." alias, use a relative import instead:
  import { apptheme } from "../../../views/theme/colors/apptheme";
*/

// ✅ convert "/company/dashboard" -> "dashboard"
// ✅ convert "/company/roles/role1" -> "roles/role1"
// ✅ convert "/company" -> ""
const toRelativeCompanyPath = (absPath) => {
  if (!absPath) return "";
  if (absPath === "/company") return "";
  return absPath.startsWith("/company/")
    ? absPath.replace("/company/", "")
    : absPath.replace(/^\//, "");
};

const CompanyAppContent = () => {
  return (
    // ✅ FULL PAGE BACKGROUND (company area)
    <div
      style={{
       
        background: apptheme.dashboard.pageBg,
     
      }}
    >

      <Suspense fallback={<CSpinner color="primary" />}>
        <Routes>
          {companyRoutes.map((r, idx) => {
            if (!r.element) return null;

            const rel = toRelativeCompanyPath(r.path);
            return <Route key={idx} path={rel} element={r.element} />;
          })}

          {/* fallback inside /company/* */}
          <Route path="*" element={<Navigate to="/company/dashboard" replace />} />

        </Routes>
      </Suspense>
    </div>
  );
};

export default CompanyAppContent;
