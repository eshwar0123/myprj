import React, { useEffect } from 'react';

export default function PapayaViewer() {
  useEffect(() => {
    const params = {
      images: ["/papaya/CT_Abdo.nii"],
      showControls: true,
      worldSpace: true,
      kioskMode: false, 
    };

    const initialize = () => {
      if (!window.papaya || !window.jQuery) return;
      if (window.papaya.containers && window.papaya.containers.length > 0) {
        try {
          window.papaya.Container.resetViewer(0);
        } catch (e) {
          console.warn("Papaya reset skipped:", e);
        }
      }

      // Initialize the viewer
      // 'papaya-viewer' matches the ID in the return statement
      window.papaya.Container.addViewer(
        "papaya-viewer", 
        params, 
        () => console.log("Papaya Viewer Initialized")
      );
    };

    // Load Scripts Sequence
    if (!window.jQuery) {
      const jq = document.createElement("script");
      jq.src = "https://code.jquery.com/jquery-3.6.0.min.js";
      jq.onload = loadPapaya;
      document.body.appendChild(jq);
    } else {
      loadPapaya();
    }

    function loadPapaya() {
      // Load CSS
      if (!document.querySelector('link[href*="papaya.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/papaya/papaya.css";
        document.head.appendChild(link);
      }

      // Load JS
      if (!window.papaya) {
        const script = document.createElement("script");
        script.src = "/papaya/papaya.js";
        script.onload = initialize;
        document.body.appendChild(script);
      } else {
        // If already loaded, give the DOM a moment to settle
        setTimeout(initialize, 100);
      }
    }
  }, []);

  return (
    <div
      id="papaya-viewer" 
      style={{
        width: "85%",
        height: "600px",
        background: "black" 
      }}
    />
  );
}