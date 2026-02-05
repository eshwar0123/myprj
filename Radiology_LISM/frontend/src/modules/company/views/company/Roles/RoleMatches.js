import React from "react";
import { useNavigate } from "react-router-dom";
import { CButton, CCard, CCardBody, CContainer } from "@coreui/react";
import { apptheme } from "../../../views/theme/colors/apptheme";

const PrivacyPolicy = () => {
  const navigate = useNavigate();
  const t = apptheme.layout?.pages?.legal ?? {};

  return (
    <CContainer fluid className="px-4 py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 style={{ color: t.titleColor }}>Matched Candidates</h4>
        <CButton
                  color="primary"
                  variant="outline"
                  onClick={() => navigate("/candidate/dashboard")}
                >
                  Back
                </CButton>
      </div>

      <CCard style={{ borderRadius: 14, background: t.cardBg }}>
        <CCardBody style={{ color: t.textColor, lineHeight: "1.7" }}>
           <b>LoMa Vantage</b> 
  
        </CCardBody>
      </CCard>
    </CContainer>
  );
};

export default PrivacyPolicy;
