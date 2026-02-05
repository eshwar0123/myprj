import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CSpinner,
} from "@coreui/react";
import "./DicomViewer.css";

// ================= CONFIGURATION =================
const BACKEND_URL = "http://127.0.0.1:8000";
const MOUNT_POINT = "/nii";
// =================================================

export default function DicomViewer() {
  const location = useLocation();
  const navigate = useNavigate();

  const { fileUrl, filename } = location.state || {};

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Build absolute backend URL
  const getAbsoluteUrl = (rawPath) => {
    if (!rawPath) return null;
    if (rawPath.startsWith("http") || rawPath.startsWith("blob")) return rawPath;

    let cleanPath = rawPath.trim();
    if (!cleanPath.startsWith(MOUNT_POINT)) {
      if (cleanPath.startsWith("/")) cleanPath = cleanPath.substring(1);
      cleanPath = `${MOUNT_POINT}/${cleanPath}`;
    }

    const base = BACKEND_URL.endsWith("/")
      ? BACKEND_URL.slice(0, -1)
      : BACKEND_URL;

    return `${base}${cleanPath.startsWith("/") ? cleanPath : "/" + cleanPath}`;
  };

  useEffect(() => {
    // ---------------- VALIDATION ----------------
    if (!fileUrl) {
      setError("No file specified. Please return to the repository.");
      setLoading(false);
      return;
    }

    // ---------------- URL PREP ----------------
    const absoluteUrl = getAbsoluteUrl(fileUrl);
    const safeUrl = encodeURI(absoluteUrl);

    console.log("LOG: Viewer requesting file:", safeUrl);

    // ---------------- PAPAYA PARAMS ----------------
    const params = {
      images: [safeUrl],
      showControls: true,
      worldSpace: true,
      kioskMode: false,
      expandable: true,
      files: [{ url: safeUrl, name: filename || "scan.nii" }],
    };

    // ---------------- START PAPAYA ----------------
    const startPapaya = () => {
      if (!window.papaya || !window.papaya.Container) {
        console.error("Papaya library missing.");
        return;
      }

      try {
        if (window.papaya.containers?.length > 0) {
          window.papaya.Container.resetViewer(0);
        }
      } catch (e) {
        console.warn("Viewer reset skipped:", e);
      }

      window.papaya.Container.addViewer("papaya-viewer", params, () => {
        console.log("✅ Papaya Engine Loaded");
        setLoading(false);
      });
    };

    // ---------------- LOAD PAPAYA (LOCAL FILES) ----------------
    const loadPapayaResources = () => {
      // Load CSS
      if (!document.querySelector('link[href="/papaya/papaya.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/papaya/papaya.css"; // ✅ LOCAL
        document.head.appendChild(link);
      }

      // Load JS
      if (!window.papaya) {
        const script = document.createElement("script");
        script.src = "/papaya/papaya.js"; // ✅ LOCAL
        script.onload = () => setTimeout(startPapaya, 100);
        document.body.appendChild(script);
      } else {
        setTimeout(startPapaya, 100);
      }
    };

    // Load jQuery first (Papaya dependency)
    if (!window.jQuery) {
      const jq = document.createElement("script");
      jq.src = "https://code.jquery.com/jquery-3.6.0.min.js";
      jq.onload = loadPapayaResources;
      document.body.appendChild(jq);
    } else {
      loadPapayaResources();
    }

    return () => {
      setLoading(true);
    };
  }, [fileUrl, filename]);

  // ================= UI =================
  return (
    <div className="p-4" style={{ height: "130vh", width: "100%" }}>
      <CCard className="h-100 d-flex flex-column">
        <CCardHeader
          className="d-flex justify-content-between align-items-center"
          style={{ position: "relative", zIndex: 1000 }}
        >
          <div>
            <strong>Radiology Viewer</strong>
            {filename && <span className="text-muted ms-2">| {filename}</span>}
          </div>
          <CButton
            color="secondary"
            size="sm"
            onClick={() => navigate("/repository")}
          >
            Close Viewer
          </CButton>
        </CCardHeader>

        <CCardBody
          className="p-0 position-relative flex-grow-1"
          style={{ backgroundColor: "black", overflow: "hidden" }}
        >
          {/* Error */}
          {error && (
            <div
              className="d-flex flex-column justify-content-center align-items-center h-100 text-danger"
              style={{ zIndex: 20 }}
            >
              <h4>{error}</h4>
              <CButton
                color="light"
                size="sm"
                onClick={() => navigate("/repository")}
                className="mt-3"
              >
                Return to Repository
              </CButton>
            </div>
          )}

          {/* Loading Overlay */}
          {loading && !error && (
            <div
              className="d-flex justify-content-center align-items-center"
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 20,
                color: "white",
                backgroundColor: "rgba(0,0,0,0.6)",
              }}
            >
              <CSpinner size="sm" className="me-2" />
              <span>Loading NIfTI Data...</span>
            </div>
          )}

          {/* Papaya Viewer */}
          <div
            id="papaya-viewer"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              zIndex: 1,
            }}
          />
        </CCardBody>
      </CCard>
    </div>
  );
}
