import { color } from "chart.js/helpers"

// src/views/theme/colors/apptheme.js
export const apptheme = {
  // =======================
  // COLORS
  // =======================
  colors: {
    primary: "#6f42c1",
    primary2: "#6062ee",

    white: "#ffffff",
    black: "#0f172a",
    mutedText: "rgba(15, 23, 42, 0.7)",

    border: "rgba(15, 23, 42, 0.10)",
    shadow: "0 8px 18px rgba(15, 23, 42, 0.12)",

    ringTrack: "#e4e7ec",
    ringStrong: "#2eb85c",
    ringMedium: "#f9b115",
    ringWeak: "#e5533d",
  },

  // =======================
  // CARD DEFAULTS (GLOBAL)
  // =======================
  card: {
    radius: 18,
    base: {
      background: "#ffffff",
      border: "1px solid rgba(15, 23, 42, 0.10)",
      borderRadius: 18,
      fontSize: 18,
      boxShadow: "0 8px 18px rgba(15, 23, 42, 0.12)",
    },
    header: {
      background: "rgba(111, 66, 193, 0.06)",
      borderBottom: "1px solid rgba(15, 23, 42, 0.10)",
      fontWeight: 800,
      fontSize: 18,
      letterSpacing: "0.2px",
    },
    statLabel: {
      color: "rgb(0, 1, 2)",
      fontSize: 18,
      fontWeight: 600,
    },
    statValue: {
      color: "rgb(80, 80, 80)",
      fontSize: 16,
      fontWeight: 500,
    },
  },

  // =======================
  // SIDEBAR
  // =======================
  sidebar: {
    bg: "linear-gradient(135deg,rgb(253, 254, 255),rgba(220, 222, 230, 0.84))",
    text: "black",
    icon: "rgba(23, 25, 29, 0.75)",
    hover:
      "linear-gradient(135deg,rgba(219, 217, 82, 0.28),rgba(17, 19, 110, 0.12)",
    active:
      "linear-gradient(135deg,rgba(245, 237, 123, 0.66),rgba(17, 19, 129, 0.49)",
    activeText: "black",
    border: "rgba(15, 23, 42, 0.10)",
    brandImg: { height: 90, width: 205, marginTop: -10 },

    iconSize: 18,
    iconTextGap: 10,

    fontFamily:
      "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    fontSize: "17px",
    fontWeight: 400,
    letterSpacing: "0.2px",

    footer: {
      bg: "none",
      text: "#0f172a",
      icon: "rgba(23, 25, 29, 0.75)",

      hoverBg:
        "linear-gradient(135deg,rgba(219, 217, 82, 0.28),rgba(17, 19, 110, 0.12)",
      hoverText: "#0f172a",

      activeBg:
        "linear-gradient(135deg,rgba(245, 237, 123, 0.66),rgba(17, 19, 129, 0.49)",
      activeText: "#0f172a",

      border: "rgba(15, 23, 42, 0.12)",

      fontSize: "15px",
      fontWeight: 500,
    },
  },

  // =======================
  // GLOBAL FONTS
  // =======================
  fonts: {
    family:
      "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  },

  // ======================================================
  // ✅ HTML HEADING CONTROL (h1-h6) + COMMON TEXT TYPES
  // ======================================================
  typeScale: {
    base: {
      family:
        "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      color: "#0f172a",
    },

    // ✅ headings (FULL CONTROL)
    h1: { size: 32, weight: 900, letterSpacing: "-0.01em", lineHeight: 1.12 },
    h2: { size: 28, weight: 900, letterSpacing: "-0.01em", lineHeight: 1.15 },
    h3: { size: 24, weight: 900, letterSpacing: "-0.01em", lineHeight: 1.18 },
    h4: { size: 20, weight: 800, letterSpacing: "-0.01em", lineHeight: 1.22 },
    h5: { size: 17, weight: 800, letterSpacing: "-0.005em", lineHeight: 1.28 },
    h6: { size: 15, weight: 800, letterSpacing: "-0.005em", lineHeight: 1.32 },

    // ✅ app-wide common types (company pages)
    // ✅ Company profile pages specific
    companyPageTitle: { size: 22, weight: 700, letterSpacing: "-0.01em", lineHeight: 1.2 },
    companyPageSub: { size: 15, weight: 400, letterSpacing: "0em", lineHeight: 1.8, color: "rgba(15,23,42,0.65)" },
    companySectionTitle: { size: 18, weight: 700, letterSpacing: "-0.01em", lineHeight: 1.2 },
    companyFieldLabel: { size: 18, weight: 500, letterSpacing: "0em", lineHeight: 1.2 },
    companyCardTitle: { size: 16, weight: 800, letterSpacing: "-0.01em", lineHeight: 1.2 },
    companyMeta: { size: 12, weight: 600, letterSpacing: "0em", lineHeight: 1.2 },
    companyAlert: { size: 14, weight: 700, letterSpacing: "0em", lineHeight: 1.2 },
    companyanswerBody: { size: 18, weight: 600, letterSpacing: "0em", lineHeight: 1.5 },
    

  },



  // ======================================================
  // ✅ DASHBOARD FONTS (MASTER CONTROL)  <-- FIXED SIZES ✅
  // ======================================================
  dashboardFonts: {
    family:
      "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",

    pageTitle: { size: 20, weight: 500, color: "#0f172a" },
    sectionTitle: { size: 18, weight: 500, color: "#0f172a" },
    cardTitle: { size: 20, weight: 600, color: "#0f172a" },

    label: { size: 16, weight: 400, color: "rgba(15,23,42,0.65)" },
    value: { size: 18, weight: 400, color: "#0f172a" },
    body: { size: 18, weight: 600, color: "rgba(15,23,42,0.85)" },

    candidateName: { size: 18, weight: 500, color: "#0f172a" },
    meta: { size: 16, weight: 400, color: "rgba(15,23,42,0.60)" },
    body: { size: 16, weight: 400, color: "rgba(15,23,42,0.85)" },
    button: { size: 16, weight: 400, color: "#0f172a" },
  },

  // =======================
  // DASHBOARD (PAGE LEVEL)
  // =======================
  dashboard: {
    pageBg:
      "linear-gradient(135deg,rgb(253, 254, 255),rgba(220, 222, 230, 0.84))",

    sectionBgleft:
      "linear-gradient(135deg,rgba(247, 239, 171, 0.7),rgb(146, 127, 19)",
    sectionBgright:
      "linear-gradient(135deg,rgb(211, 206, 255),rgb(7, 23, 168)",
    sectionShadow: "0 20px 55px rgba(15, 23, 42, 0.14)",
  },

  // ======================================================
  // DASHBOARD THEME (SEPARATE – CARD / FONT / BG / UI)
  // ======================================================
  dashboardTheme: {
    layout: {
      padding: 20,
      contentWidth: "100%",
      contentMaxWidth: "100%",
      pageBg:
        "linear-gradient(135deg,rgb(168, 27, 27),rgba(228, 220, 230, 0.84))",
    },
    radii: { xl: 34, lg: 30, md: 22, sm: 16, pill: 999 },
    text: { primary: "#0f172a", muted: "rgba(15, 23, 42, 0.7)" },
    surfaces: { surface: "#ffffff", surface2: "white", surface3: "#F1F5F9" },
    shadows: {
      soft: "0 10px 22px rgba(15,23,42,0.06)",
      base: "0 8px 18px rgba(15, 23, 42, 0.12)",
      strong: "0 20px 55px rgba(15, 23, 42, 0.14)",
    },
    wrappers: {
      outerBg: "rgba(22, 231, 99, 0.65)",
      outerShadow: "0 20px 55px rgba(15, 23, 42, 0.14)",
      outerRadius: 34,
      innerRadius: 30,
    },
    fonts: {
      family:
        "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      titleSize: 80,
      titleWeight: 900,
      sectionTitleSize: 40,
      sectionTitleWeight: 900,
      bodySize: 16,
      bodyWeight: 400,
      mutedWeight: 700,
    },
    status: { success: "#2eb85c", warning: "#f9b115", danger: "#e5533d" },
    ring: { track: "#e4e7ec" },
    gradients: {
      successRadial: "radial-gradient(circle at 30% 30%, #dcfce7, #22c55e)",
    },
    cards: {
      base: {
        background: "#ffffff",
        border: "1px solid rgba(15, 23, 42, 0.10)",
        boxShadow: "0 8px 18px rgba(15, 23, 42, 0.12)",
        radius: 18,
      },
      soft: {
        background: "#ffffff",
        border: "1px solid rgba(15, 23, 42, 0.06)",
        radius: 22,
      },
      mini: {
        background: "#ffffff",
        border: "1px solid rgba(15, 23, 42, 0.10)",
        shadow: "0 10px 22px rgba(15,23,42,0.06)",
        radius: 16,
      },
    },
    pills: {
      bg: "linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)",
      border: "rgba(15, 23, 42, 0.10)",
      shadow: "0 8px 18px rgba(15, 23, 42, 0.12)",
      text: "#0f172a",
      dot: "#2eb85c",
      height: 52,
      minWidth: 160,
      radius: 999,
      gap: 12,
      padding: "12px 20px",
    },
    iconButtons: {
      size: 40,
      bg: "#ffffff",
      border: "rgba(15, 23, 42, 0.10)",
      shadow: "0 8px 18px rgba(15, 23, 42, 0.12)",
      radius: 999,
    },
    arrows: {
      size: 40,
      radius: 999,
      border: "rgba(15, 23, 42, 0.35)",
      bg: "transparent",
      text: "#0f172a",
      borderWidth: 2,
      weight: 900,
    },
    dots: { normal: "rgb(7, 81, 255)", active: "rgba(15,23,42,0.70)" },
    divider: "rgb(18, 80, 224)",
  },

  // =======================
  // HEADER DROPDOWN
  // =======================
  layout: {
    headerDropdown: {
      icon: "rgb(60, 15, 117)",
      iconHover: "rgba(255, 255, 255, 0.95)",
      badgeBg: "#e5533d",
      badgeText: "#ffffff",
      menuBg: "rgb(246, 246, 252)",
      menuText: "#0f172a",
      menuHeaderBg:
        "linear-gradient(135deg,rgba(219, 198, 82, 0.66),rgba(16, 17, 99, 0.49)",
      menuHeaderText: "#0f172a",
      menuHoverBg:
        "linear-gradient(135deg,rgba(219, 198, 82, 0.27),rgba(16, 17, 99, 0.18)",
      drawerBg: "#ffffff",
      drawerText: "#0f172a",
    },
  },

  // =======================
  // ✅ MASTER TEXT HELPER (FULL APP + DASHBOARD)
  // =======================
  tx(key = "body", overrides = {}) {
    // 1) Dashboard keys (pageTitle, sectionTitle, cardTitle, value, candidateName, meta, button, body)
    if (apptheme.dashboardFonts && apptheme.dashboardFonts[key]) {
      const df = apptheme.dashboardFonts[key] || {}
      return {
        fontFamily: df.family || apptheme.fonts.family,
        fontSize: Number(df.size || 14),
        fontWeight: df.weight ?? 700,
        color: df.color || apptheme.colors.black,
        lineHeight: 1.25,
        ...overrides,
      }
    }

    // 2) Global keys (h1..h6, title, body, small, menu, label, meta, button)
    const base = apptheme.typeScale?.base || {}
    const v = apptheme.typeScale?.[key] || apptheme.typeScale?.body || {}

    return {
      fontFamily: base.family || apptheme.fonts.family,
      color: base.color || apptheme.colors.black,
      fontSize: Number(v.size || 14),
      fontWeight: v.weight ?? 600,
      letterSpacing: v.letterSpacing ?? "0em",
      lineHeight: v.lineHeight ?? 1.35,
      ...overrides,
    }
  },

  // ✅ Optional helper if you like using tags by name
  h(tag = "h3", overrides = {}) {
    return apptheme.tx(tag, overrides)
  },

  // =======================
  // HELPERS (your existing)
  // =======================
  lomaColor(score) {
    return score >= 75
      ? apptheme.colors.ringStrong
      : score >= 40
      ? apptheme.colors.ringMedium
      : apptheme.colors.ringWeak
  },

  ringStyle(score) {
    const c = apptheme.lomaColor(score)
    return {
      width: 55,
      height: 55,
      borderRadius: "50%",
      margin: "8px auto",
      background: `conic-gradient(${c} ${score * 3.6}deg, ${
        apptheme.colors.ringTrack
      } 0deg)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }
  },

  ringInnerStyle(size = 38) {
    return {
      width: size,
      height: size,
      borderRadius: "50%",
      background: apptheme.colors.white,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 700,
    }
  },

  avatarStyle(size = 50) {
    return {
      width: size,
      height: size,
      borderRadius: "50%",
      background: apptheme.colors.white,
      color: apptheme.colors.white,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      margin: "0 auto 6px",
    }
  },
}
