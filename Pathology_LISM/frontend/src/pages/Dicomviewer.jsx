import React, { useEffect } from "react";

export default function PapayaViewer() {
  useEffect(() => {
    const params = {
      images: ["http://localhost:8000/nii/1_Shull_MRI_MR_Gd.nii"], // ✅ FIXED
      showControls: true,
      worldSpace: true,
      kioskMode: false,
    };

    const initialize = () => {
      if (!window.papaya || !window.jQuery) return;

      if (window.papaya.containers?.length > 0) {
        try {
          window.papaya.Container.resetViewer(0);
        } catch (e) {
          console.warn("Papaya reset skipped:", e);
        }
      }

      window.papaya.Container.addViewer(
        "papaya-viewer",
        params,
        () => console.log("✅ Papaya Viewer Initialized")
      );
    };

    const loadPapaya = () => {
      // Load CSS
      if (!document.querySelector('link[href*="papaya.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href =
          "https://cdn.jsdelivr.net/gh/rii-mango/Papaya@build/papaya.css";
        document.head.appendChild(link);
      }

      // Load JS
      if (!window.papaya) {
        const script = document.createElement("script");
        script.src =
          "https://cdn.jsdelivr.net/gh/rii-mango/Papaya@build/papaya.js";
        script.onload = initialize;
        document.body.appendChild(script);
      } else {
        setTimeout(initialize, 100);
      }
    };

    // Load jQuery first
    if (!window.jQuery) {
      const jq = document.createElement("script");
      jq.src = "https://code.jquery.com/jquery-3.6.0.min.js";
      jq.onload = loadPapaya;
      document.body.appendChild(jq);
    } else {
      loadPapaya();
    }
  }, []);

  return (
    <div
      id="papaya-viewer"
      style={{
        width: "85%",
        height: "600px",
        background: "black",
      }}
    />
  );
}
