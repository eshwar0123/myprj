// src/modules/candidate/views/dashboard/Dashboard.js

import { useNavigate } from "react-router-dom";
import { CChartLine } from "@coreui/react-chartjs";
import { apptheme } from "../theme/colors/apptheme";
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from "@coreui/react";

import api from "../../../../shared/api/axios";


import {
  CButton,
  CButtonGroup,
  CCard,
  CCardBody,
  CCol,
  CRow,
} from "@coreui/react";
import KeywordWheel from '../../../../shared/components/KeywordWheel'


const Dashboard = () => {
  const navigate = useNavigate();
  const LS_PROFILE_IMG = "candidate_profile_image_url";
  const AVATAR_EVENT = "candidate:avatar-updated";
  const FALLBACK_AVATAR = "/avatars/images/avatars/8.jpg";

  const [profileImage, setProfileImage] = useState(
    localStorage.getItem(LS_PROFILE_IMG) || FALLBACK_AVATAR
  );

  useEffect(() => {
    const refresh = () => {
      setProfileImage(localStorage.getItem(LS_PROFILE_IMG) || FALLBACK_AVATAR);
    };

    refresh();
    window.addEventListener(AVATAR_EVENT, refresh);
    window.addEventListener("focus", refresh);

    return () => {
      window.removeEventListener(AVATAR_EVENT, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  // ✅ name (same logic you had)
  const storedFirst =
    localStorage.getItem("firstname") || localStorage.getItem("firstName") || "";
  const storedLast =
    localStorage.getItem("lastname") || localStorage.getItem("lastName") || "";

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const [profileUpdatedAt, setProfileUpdatedAt] = useState(
    localStorage.getItem("profileUpdatedAt") || ""
  );

  const approvalCompanies = ["Company X", "Company Y", "Company Z", "Company A1"];

  const [responses, setResponses] = useState({});

  const handleResponse = (companys, value) => {
    setResponses((prev) => ({
      ...prev,
      [companys]: value,
    }));
  };

  const PencilIcon = ({ size = 16, color = "#ffffff" }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M12 20h9"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  // ✅ NEW: JD modal state
  const [showJDModal, setShowJDModal] = useState(false);
  const [activeCompany, setActiveCompany] = useState(null);
  const [companyJD, setCompanyJD] = useState("");

  // ✅ NEW: open JD modal (API-ready)
  const openCompanyJD = async (companyName) => {
    setActiveCompany(companyName);

    // 🔹 TEMP JD (replace with API later)
    const mockJD = `Role: Senior Regulatory Affairs Specialist

Responsibilities:
• Manage FDA submissions (IND, NDA, ANDA)
• Ensure US regulatory compliance
• Liaise with cross-functional teams
• Prepare regulatory documentation

Location: United States
Experience: 5+ years`;

    setCompanyJD(mockJD);
    setShowJDModal(true);
  };

  const [showCongrats, setShowCongrats] = useState(false);
  const [profileProgress, setProfileProgress] = useState(null);

  const isComplete = (p) => {
    if (!p) return false;
    return (
      p.personal_details_completed &&
      p.kyc_uploaded && // or remove if you only need verified
      p.education_completed &&
      p.experience_completed &&
      p.job_preferences_completed &&
      p.motivator_completed &&
      p.archetype_completed &&
      p.stress_completed &&
      p.environment_completed &&
      p.growth_completed &&
      p.technical_completed
    );
  };

  const isProfileComplete = profileProgress ? isComplete(profileProgress) : false;

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const res = await api.get("/candidate/progress");
        const p = res?.data?.progress || null;
        setProfileProgress(p);

        // ✅ show modal ONLY if profile is complete and not acknowledged
        if (isComplete(p) && !p.completion_acknowledged) {
          setShowCongrats(true);
        }
      } catch (e) {
        // ignore
      }
    };

    loadProgress();
  }, []);

  const handleCongratsHome = async () => {
    try {
      await api.post("/candidate/progress/acknowledge");
    } catch (e) {
      // ignore
    } finally {
      setShowCongrats(false);

      setProfileProgress((prev) =>
        prev ? { ...prev, completion_acknowledged: true } : prev
      );

      // ✅ this is your home route (change if needed)
      navigate("/candidate/dashboard");
    }
  };

  const goToAvatarEdit = () => {
    navigate("/candidate/full-profile"); // ✅ only place where upload is allowed
  };

  const firstName =
    storedFirst || storedUser?.firstName || storedUser?.firstname || "";
  const lastName = storedLast || storedUser?.lastName || storedUser?.lastname || "";
  const username = localStorage.getItem("username") || storedUser?.username || "";

  const displayName =
    `${firstName} ${lastName}`.trim() ||
    username ||
    localStorage.getItem("email") ||
    "User";

  // ✅ Change ranges: Days / Weeks / Months
  const [activeRange, setActiveRange] = useState("Months");
  const [selectedMetric, setSelectedMetric] = useState("search");

  // ✅ Professional font system (LinkedIn-like)


  // ✅ All text: black + bold + consistent sizes
  const tx = (key, overrides = {}) => apptheme.tx(key, overrides)


  // ✅ AUTO company logos from backend (no names)
  const [companyLogos, setCompanyLogos] = useState([]);

  useEffect(() => {
    const loadLogos = async () => {
      try {
        const res = await api.get("/assets/company");
        const files = Array.isArray(res.data) ? res.data : [];

        // build full image URLs
        const base = (api.defaults.baseURL || "").replace(/\/$/, "");
        const urls = files.map((f) => `${base}/static/company/${f}`);

        setCompanyLogos(urls);
      } catch (e) {
        setCompanyLogos([]);
      }
    };

    loadLogos();
  }, []);

  const now = new Date();
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // ✅ chart data
  const chartData = useMemo(() => {
    let labels = [];
    let searchAppearances = [];
    let profileViews = [];

    if (activeRange === "Months") {
      const currentMonthIndex = now.getMonth();
      labels = monthNames.slice(0, currentMonthIndex + 1);
      for (let i = 0; i <= currentMonthIndex; i++) {
        searchAppearances.push(20 + i * 5);
        profileViews.push(30 + i * 7);
      }
    } else if (activeRange === "Weeks") {
      labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
      for (let i = 0; i < 4; i++) {
        searchAppearances.push(18 + i * 10);
        profileViews.push(22 + i * 12);
      }
    } else {
      labels = ["Day 1","Day 2","Day 3","Day 4","Day 5","Day 6","Day 7"];
      for (let i = 0; i < 7; i++) {
        searchAppearances.push(8 + i * 6);
        profileViews.push(10 + i * 5);
      }
    }

    const isSearch = selectedMetric === "search";

    return {
      labels,
      datasets: [
        {
          label: isSearch ? "Search Appearances" : "Profile Views",
          data: isSearch ? searchAppearances : profileViews,
          borderColor: "rgba(69, 9, 182, 0.9)",
          backgroundColor: "rgba(69, 9, 182, 0.15)",
          fill: true,
          tension: 0.35,
          pointRadius: 3,
          pointHoverRadius: 5,
          borderWidth: 2,
        },
      ],
    };
  }, [activeRange, selectedMetric]); // eslint-disable-line

  const CircularAvatarProgress = ({ percent = 80, size = 92, stroke = 8, children }) => {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - percent / 100);

    return (
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="#e5e7eb"
            strokeWidth={stroke}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="#22c55e"
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>

        <div
          style={{
            position: "absolute",
            inset: 6,
            borderRadius: "50%",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "transparent",
          }}
        >
          {children}
        </div>
      </div>
    );
  };

  const fileInputRef = useRef(null);

  // ✅ OPTION 2: Profile completion depends on localStorage flag only
  const goToProfile = () => {
    navigate("/candidate/personal"); // ✅ must match your route for CandidateProfile
  };

  const CreditGauge = ({ score = 80 }) => {
    const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
    const value = clamp(score, 0, 100);

    const getRating = (v) => {
      if (v >= 91) return "Excellent";
      if (v >= 81) return "Very Good";
      if (v >= 61) return "Good";
      return "Needs Improvement";
    };

    const rating = getRating(value);

    const size = 320;
    const cx = size / 2;
    const cy = 115;

    const r = 100;
    const stroke = 12;

    const startAngle = -180;
    const sweep = 180;
    const gapDeg = 6;

    const segments = [
      { from: 0, to: 60, color: "#dc2626" },
      { from: 61, to: 80, color: "#f59e0b" },
      { from: 81, to: 90, color: "#84cc16" },
      { from: 91, to: 100, color: "#16a34a" },
    ];

    const polar = (centerX, centerY, radius, angleDeg) => {
      const rad = (Math.PI / 180) * angleDeg;
      return {
        x: centerX + radius * Math.cos(rad),
        y: centerY + radius * Math.sin(rad),
      };
    };

    const arcPath = (a0, a1) => {
      const p0 = polar(cx, cy, r, a0);
      const p1 = polar(cx, cy, r, a1);
      return `M ${p0.x} ${p0.y} A ${r} ${r} 0 0 1 ${p1.x} ${p1.y}`;
    };

    const totalGap = gapDeg * (segments.length - 1);
    const usableSweep = sweep - totalGap;
    const angleSpanForPercent = (pctSpan) => (pctSpan / 100) * usableSweep;

    let cursor = startAngle;
    const segAngles = segments.map((s, i) => {
      const pctSpan = s.to - s.from;
      const segSpan = angleSpanForPercent(pctSpan);
      const a0 = cursor;
      const a1 = a0 + segSpan;
      cursor = a1 + (i < segments.length - 1 ? gapDeg : 0);
      return { ...s, a0, a1 };
    });

    const activeSeg =
      segments.find((s) => value >= s.from && value <= s.to) || segments[0];
    const activeColor = activeSeg.color;

    const knobAngle = (() => {
      const seg =
        segAngles.find((s) => value >= s.from && value <= s.to) || segAngles[0];
      const t = (value - seg.from) / (seg.to - seg.from || 1);
      return seg.a0 + t * (seg.a1 - seg.a0);
    })();

    const knob = polar(cx, cy, r, knobAngle);

    return (
      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ width: size, textAlign: "center" }}>
          <svg width={size} height={230} viewBox={`0 0 ${size} 230`}>
            {segAngles.map((seg, i) => {
              const bg = (
                <path
                  key={`bg-${i}`}
                  d={arcPath(seg.a0, seg.a1)}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  opacity={0.25}
                />
              );

              let fillEndAngle = null;
              if (value >= seg.to) fillEndAngle = seg.a1;
              else if (value <= seg.from) fillEndAngle = null;
              else {
                const t = (value - seg.from) / (seg.to - seg.from);
                fillEndAngle = seg.a0 + t * (seg.a1 - seg.a0);
              }

              const fg =
                fillEndAngle !== null ? (
                  <path
                    key={`fg-${i}`}
                    d={arcPath(seg.a0, fillEndAngle)}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    opacity={1}
                  />
                ) : null;

              return (
                <g key={i}>
                  {bg}
                  {fg}
                </g>
              );
            })}

            <circle cx={knob.x} cy={knob.y} r={10} fill={activeColor} />
            <circle cx={knob.x} cy={knob.y} r={6} fill="#fff" opacity={0.9} />

            <text
              x={cx}
              y={105}
              textAnchor="middle"
              fontSize="40"
              fontWeight="800"
              fontFamily={apptheme.dashboardTypography.fontBase.fontFamily}
              fill="#000000"
            >
              {Math.round(value)}
            </text>

            <text
              x={cx}
              y={125}
              textAnchor="middle"
              fontSize="15"
              fontWeight="800"
              fontFamily={apptheme.dashboardTypography.fontBase.fontFamily}
              fill="#000000"
            >
              {rating}
            </text>
          </svg>
        </div>
      </div>
    );
  };

  const TopDemographics = ({ title = "Top visitors", items = [] }) => {

    return (
      <div>
        <div style={ tx('h2',{ marginBottom: 10 })}>{title}</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {items.slice(0, 3).map((it, idx) => (
            <div
              key={idx}
              style={{
                border: "1px solid rgba(15,23,42,0.08)",
                borderRadius: 14,
                overflow: "hidden",
                background: apptheme.dashboard.visitorCard.background,
                height: 40,
                display: "flex",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: `${Math.max(12, Math.min(65, it.percent))}%`,
                  height: "100%",
                  background: it.bg || "rgba(99,102,241,0.12)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  paddingLeft: 12,
                  paddingRight: 8,
                }}
              >
                <div
                  style={
                    tx("body",{
    
                    lineHeight: "14px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    color: "#000000",
                  })}
                >
                  {it.label}
                </div>
                <div
                  style={
                    tx("body",{
                    
                    lineHeight: "12px",
                    color: "#000000",
                  })}
                >
                  {it.sub}
                </div>
              </div>

              <div
                style={
                  tx("body",{
                  marginLeft: "auto",
                  padding: "0 12px",
                
                  display: "flex",
                  alignItems: "center",
                  color: "#000000",
                })}
              >
                {it.percent}%
              </div>
            </div>
          ))}
        </div>

        <div
          style={
            tx('menu',{
            textAlign: "center",
            marginTop: 12,
           
            color: "#000000",
            cursor: "pointer",
          })}
          onClick={() => console.log("Show all demographics")}
        >
          Show all →
        </div>
      </div>
    );
  };



  // ✅ NEW: icon bubble (for Profile Views + Shortlists cards)
  const IconBubble = ({ children }) => (
    <div
      style={{
        width: 54,
        height: 54,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at 30% 30%, rgba(207,198,255,1) 0%, rgba(132,120,255,1) 55%, rgba(95,72,255,1) 100%)",
        boxShadow: "0 10px 22px rgba(15,23,42,0.14)",
        flex: "0 0 54px",
      }}
    >
      {children}
    </div>
  );

  const EyeIcon = ({ size = 22, color = "#111827" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        stroke={color}
        strokeWidth="2"
      />
    </svg>
  );

  const ShortlistIcon = ({ size = 22, color = "#111827" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 11l2 2 3-3"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <>
      <div style={{ position: "relative" }}>
        {/* ✅ BLUR / DISABLE WHOLE DASHBOARD UNTIL PROFILE COMPLETE */}
        <div
          style={{
            filter: isProfileComplete ? "none" : "blur(6px)",
            opacity: isProfileComplete ? 1 : 0.6,
            pointerEvents: isProfileComplete ? "auto" : "none",
            userSelect: isProfileComplete ? "auto" : "none",
            transition: "0.2s ease",
          }}
        >
          {/* ✅ YOUR ORIGINAL DASHBOARD UI (UNCHANGED) */}
          <div className="py-3" style={{ width: "100%" }}>
            <CRow className="g-4">
              {/* LEFT SIDE */}
              <CCol md={5}>
                <CCard
                  style={{
                    ...tx("body"),
                    background: apptheme.dashboard.leftPanel.background,
                    borderRadius: 24,
                    border: "none",
                    boxShadow: "0 12px 30px rgba(148,163,184,0.5)",
                    width: "100%",
                    minHeight: 900,
                  }}
                >
                  <CCardBody>
                    <div
                      id="profile-section"
                      style={tx("h1", {marginBottom: 14, textAlign: "center" })}
                    >
                      Profile Section
                    </div>

                    {/* PROFILE HEADER */}
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      {/* CLICKABLE AVATAR + EDIT ICON */}
                      <div style={{ position: "relative", display: "inline-block" }}>
                        <div onClick={goToAvatarEdit} style={{ cursor: "pointer" }}>
                          <CircularAvatarProgress percent={100}>
                            {profileImage ? (
                              <img
                                src={profileImage}
                                alt="Profile"
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  borderRadius: "50%",
                                }}
                              />
                            ) : (
                              <div style={{ fontSize: 30 }}>🕵️‍♀️</div>
                            )}
                          </CircularAvatarProgress>
                        </div>

                        <button
                          type="button"
                          onClick={goToAvatarEdit}
                          title="Edit profile photo (from Profile page)"
                          style={{
                            position: "absolute",
                            right: 0,
                            bottom: -2,
                            width: 30,
                            height: 30,
                            borderRadius: "50%",
                            border: "2px solid rgb(255, 255, 255)",
                            background: "rgb(99, 116, 141)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 8px 18px rgba(15,23,42,0.18)",
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          <PencilIcon size={16} />
                        </button>
                      </div>

                      {/* NAME + META */}
                      <div style={{ lineHeight: 1.2 }}>
                        <div style={tx("title")}>{displayName}</div>
                        <div style={tx("body",{ marginTop: 6 })}>
                          {profileUpdatedAt ? (
                            <>
                              Profile last updated: <b>{profileUpdatedAt}</b>
                            </>
                          ) : (
                            <>Click avatar to upload photo</>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* CREDIT SCORE + KEYWORDS (ONE CARD) */}
                    {/* TECHNICAL SCORE + WHEEL (TWO SEPARATE CARDS) */}
                    <div
                      style={{
                        display: "flex",
                        gap: 14,
                        marginTop: 14,
                      }}
                    >
                      {/* LEFT CARD: Behaviour / Analysis Score */}
                      <CCard
                        style={{
                          flex: 1,
                          borderRadius: 18,
                          background: "rgba(255,255,255,0.9)",
                          border: "none",
                          boxShadow: "0 8px 18px rgba(15,23,42,0.12)",
                          height: 335,
                        }}
                      >
                        <CCardBody
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-start",
                            justifyContent: "left",
                            gap: 10,
                          }}
                        >
                          <div style={ tx('h2',{ marginBottom: 4, textAlign: "left" })}>
                            Behaviour Score
                          </div>

                          <KeywordWheel />

                          <div
                            style={
                              tx("body",{
                              marginTop: 0,
                              opacity: 0.8,
                              textAlign: "left",
                            })}
                          >
                            Based on Behavioural assessment
                          </div>
                        </CCardBody>
                      </CCard>

                      {/* RIGHT CARD: Keyword Wheel */}
                      <CCard
                        style={{
                          flex: "0 0 35%",
                          borderRadius: 18,
                          background: "rgba(255,255,255,0.9)",
                          border: "none",
                          boxShadow: "0 8px 18px rgba(15,23,42,0.12)",
                          height: 335,
                          width: "80%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <CCardBody style={{ padding: 16 }}>
                        <div style={tx("h2", { textAlign: "center" })}>
                          Technical Score
                        </div>

                        {/* IMAGE */}
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "center",
                            marginTop: 18,
                          }}
                        >
                          <img
                            src="/technical.png"   // 🔁 adjust path if needed
                            alt="Technical score"
                            style={{
                              marginTop: 10,
                              width: 80,
                              height: 80,
                            }}
                          />
                        </div>

                        {/* SCORE */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "baseline",
                            justifyContent: "center",
                            gap: 6,
                            marginTop: 16,
                          }}
                        >
                          <div style={{ fontSize: 54, fontWeight: 900 }}>21</div>
                          <div style={{ fontSize: 28, fontWeight: 800, opacity: 0.7 }}>
                            / 25
                          </div>
                        </div>

                        <div
                          style={tx("body", {
                            marginTop: 16,
                            opacity: 0.8,
                            textAlign: "center",
                          })}
                        >
                          Based on technical assessment
                        </div>

                        </CCardBody>
                      </CCard>
                    </div>

                    {/* ✅ UPDATED: Profile Views + Shortlists with round icons like screenshot */}
                    <div style={{ display: "flex", gap: 12, marginTop: 14 }}>
                      {/* Profile Views */}
                      <div
                        onClick={() => setSelectedMetric("views")}
                        style={{
                          ...tx("body"),
                          flex: 1,
                          background: apptheme.dashboard.softCard.background,
                          borderRadius: 18,
                          padding: 14,
                          cursor: "pointer",
                          boxShadow: "0 8px 18px rgba(15,23,42,0.12)",
                          height: 75,
                          marginTop: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <IconBubble>
                          <EyeIcon />
                        </IconBubble>

                        <div style={{ lineHeight: 1.1 }}>
                          <div style={tx("h2")}>Profile Views</div>
                          <div style={tx("h1", {marginTop: 6 })}>15</div>
                        </div>
                      </div>

                      {/* Shortlists */}
                      <div
                        onClick={() => console.log("Shortlists clicked")}
                        style={{
                          ...tx("body"),
                          flex: 1,
                          background: apptheme.dashboard.softCard.background,
                          borderRadius: 18,
                          padding: 14,
                          cursor: "pointer",
                          boxShadow: "0 8px 18px rgba(15,23,42,0.12)",
                          height: 75,
                          marginTop: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <IconBubble>
                          <ShortlistIcon />
                        </IconBubble>

                        <div style={{ lineHeight: 1.1 }}>
                          <div style={tx("h2")}>Shortlists</div>
                          <div style={tx("h1", {  marginTop: 6 })}>3</div>
                        </div>
                      </div>
                    </div>

                    <CCard
                      style={{
                        ...tx("body"),
                        background: apptheme.dashboard.pendingCard.background,
                        borderRadius: 24,
                        border: "none",
                        boxShadow: "0 12px 30px rgba(148, 183, 184, 0.4)",
                        width: "100%",
                        height: 310,
                        marginTop: 16,
                        cursor: "pointer",
                      }}
                      onClick={() => console.log("LoMa approvals clicked")}
                    >
                      <CCardBody>
                        <div style={tx("h1", { marginBottom: 16 })}>Profile View Requests</div>

                        {approvalCompanies.map((companys) => {
                          const selected = responses[companys];

                          return (
                            <div
                              key={companys}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                marginBottom: 16,
                              }}
                            >
                              {/* LEFT */}
                              <div
                                style={
                                  tx("label",{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                  
                                })}
                              >
                                <span style={{ fontSize: 18 }}>•</span>

                                {/* ✅ CLICKABLE company name -> JD modal */}
                                <span
                                  style={{
                                    cursor: "pointer",
                                    textDecoration: "underline",
                                    fontWeight: 800,
                                  }}
                                  onClick={() => openCompanyJD(companys)}
                                  title="View Job Description"
                                >
                                  {companys}
                                </span>
                              </div>

                              {/* RIGHT */}
                              <div style={{ display: "flex", gap: 10 }}>
                                <div
                                  onClick={() => handleResponse(companys, "yes")}
                                  style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: "50%",
                                    border: "2px solid #16a34a",
                                    background: selected === "yes" ? "#16a34a" : "#fff",
                                    color: selected === "yes" ? "#fff" : "#16a34a",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 800,
                                    cursor: "pointer",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  ✓
                                </div>

                                <div
                                  onClick={() => handleResponse(companys, "no")}
                                  style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: "50%",
                                    border: "2px solid #dc2626",
                                    background: selected === "no" ? "#dc2626" : "#fff",
                                    color: selected === "no" ? "#fff" : "#dc2626",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 800,
                                    cursor: "pointer",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  ✕
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        <div style={tx("body",{ marginTop: 18 })}>
                          Click Yes or No to submit your preference
                        </div>
                      </CCardBody>
                    </CCard>
                  </CCardBody>
                </CCard>
              </CCol>

              {/* RIGHT SIDE */}
              <CCol md={7}>
                <CCard
                  style={{
                    ...tx("body"),
                    background: apptheme.dashboard.rightPanel.background,
                    borderRadius: 24,
                    border: "none",
                    boxShadow: "0 12px 30px rgba(148,163,184,0.4)",
                    minHeight: 170,
                    height: 240,
                    overflow: "hidden",
                    width: "100%",
                  }}
                >
                  <CCardBody>
                    <div
                      style={
                        tx('h1',{
                        
                        textAlign: "center",
                        marginBottom: 18,
                      })}
                    >
                      Companies reviewing your profile
                    </div>

                    <style>
                      {`
                      .auto-slider-container {
                        position: relative;
                        width: 100%;
                        height: 240px;
                        overflow: hidden;
                        display: flex;
                        align-items: center;
                      }
                      .auto-slider-track {
                        display: flex;
                        align-items: center;
                        margin-top: -92px;
                        gap: 28px;
                        width: max-content;
                        will-change: transform;
                        animation: autoSlide 120s linear infinite;
                      }
                      @keyframes autoSlide {
                        0% { transform: translate3d(0, 0, 0); }
                        100% { transform: translate3d(-50%, 0, 0); }
                      }
                      .company-card {
                        background: #fff;
                        border-radius: 18px;
                        padding: 12px 14px;
                        width: 230px !important;
                        height: 125px !important;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        box-shadow: 0 8px 20px rgba(15,23,42,0.16);
                        overflow: hidden;
                        font-family: ${apptheme.dashboardTypography.fontBase.fontFamily};
                      }

                      @media (min-width: 1200px) {
                        .company-card { width: 320px; }
                      }

                      .company-logo {
                        width: 100%;
                        height: 100%;
                        object-fit: contain;
                        padding: 10px;
                        display: block;
                      }

                      .auto-slider-container:hover .auto-slider-track {
                        animation-play-state: paused;
                      }
                    `}
                    </style>

                    <div className="auto-slider-container">
                      <div className="auto-slider-track">
                        {companyLogos.length > 0 &&
                          [...companyLogos, ...companyLogos].map((logo, i) => (
                            <div key={i} className="company-card">
                              <img
                                className="company-logo"
                                src={logo}
                                alt="company logo"
                                loading="lazy"
                              />
                            </div>
                          ))}
                      </div>
                    </div>
                  </CCardBody>
                </CCard>

                <CRow className="mt-4 g-4">
                  <CCol xs={12}>
                    <CCard
                      style={{
                        ...tx("body"),
                        borderRadius: 24,
                        border: "none",
                        boxShadow: "0 12px 30px rgba(147, 156, 170, 0.25)",
                        width: "100%",
                        marginTop: -20,
                        overflow: "hidden",
                        background: apptheme.dashboard.highlightCard.background,
                      }}
                    >
                      <CCardBody style={{ padding: 18 }}>
                        <CRow className="g-4">
                          <CCol xs={12}>
                            <CCard
                              style={{
                                borderRadius: 18,
                                border: "none",
                                background:
                                  apptheme.dashboard.searchAppearancesCard.background,
                                boxShadow: "0 8px 18px rgba(15,23,42,0.12)",
                                minHeight: 350,
                              }}
                            >
                              <CCardBody>
                                <div
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    marginBottom: 10,
                                  }}
                                >
                                  <div style={tx('h1')}>Search Appearances</div>

                                  <CButtonGroup>
                                    <CButton
                                      color={activeRange === "Days" ? "dark" : "light"}
                                      onClick={() => setActiveRange("Days")}
                                    >
                                      Days
                                    </CButton>
                                    <CButton
                                      color={activeRange === "Weeks" ? "dark" : "light"}
                                      onClick={() => setActiveRange("Weeks")}
                                    >
                                      Weeks
                                    </CButton>
                                    <CButton
                                      color={activeRange === "Months" ? "dark" : "light"}
                                      onClick={() => setActiveRange("Months")}
                                    >
                                      Months
                                    </CButton>
                                  </CButtonGroup>
                                </div>

                                <CChartLine
                                  style={{ height: "250px" }}
                                  data={chartData}
                                  options={{
                                    responsive: true,
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                      x: { grid: { display: false } },
                                      y: {
                                        beginAtZero: true,
                                        grid: { color: "rgba(0,0,0,0.05)" },
                                      },
                                    },
                                  }}
                                />
                              </CCardBody>
                            </CCard>
                          </CCol>

                          <CCol xs={12} md={6}>
                            <CCard
                              style={{
                                ...tx("body"),
                                
                                borderRadius: 18,
                                background: apptheme.dashboard.topVisitorsCard.background,
                                border: "none",
                                boxShadow: "0 8px 18px rgba(15,23,42,0.12)",
                                minHeight: 250,
                              }}
                            >
                              <CCardBody>
                                <TopDemographics
                                  title="Top visitors"
                                  items={[
                                    {
                                      label: "BT Research",
                                      
                                      percent: 41,
                                      bg: "rgba(236,72,153,0.12)",
                                    },
                                    {
                                      label: "Entry Level",
                                    
                                      percent: 29,
                                      bg: "rgba(249,115,22,0.12)",
                                    },
                                    {
                                      label: "Chennai Area",
                                     
                                      percent: 45,
                                      bg: "rgba(34,197,94,0.12)",
                                    },
                                  ]}
                                />
                              </CCardBody>
                            </CCard>
                          </CCol>

                          <CCol xs={12} md={6}>
                            <CCard
                              style={{
                                ...tx("body"),
                                background: apptheme.dashboard.nextActionCard.background,
                                borderRadius: 18,
                                border: "none",
                                boxShadow: "0 8px 18px rgba(15,23,42,0.12)",
                                minHeight: 250,
                                cursor: "pointer",
                              }}
                              onClick={() => console.log("Next actions clicked")}
                            >
                              <CCardBody>
                                <div style={tx("h1", { marginBottom: 10 })}>
                                  Next Actions
                                </div>

                                <div style={ tx("label",{ lineHeight: 1.8 })}>
                                  • Complete profile headline <br />
                                  • Upload latest CV <br />
                                  • Finish skill assessment
                                </div>

                                <div
                                  style={
                                    tx("body",{
                                    marginTop: 14,
                                    color: "#000000",
                                  })}
                                >
                                  Tap to manage tasks
                                </div>
                              </CCardBody>
                            </CCard>
                          </CCol>
                        </CRow>
                      </CCardBody>
                    </CCard>
                  </CCol>
                </CRow>
              </CCol>
            </CRow>
          </div>
        </div>

        {/* ✅ CENTER LOCK CARD (ONLY WHEN PROFILE NOT COMPLETE) */}
        {!isProfileComplete && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(14px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
          >
            <CCard
              style={{
                width: "min(600px, 92vw)",
                height: "27%",
                borderRadius: 18,
                border: "none",
                boxShadow: "0 16px 50px rgba(0,0,0,0.25)",
              }}
            >
              <CCardBody style={{ padding: 20 }}>
                <div style={{ fontSize: 28, fontWeight:600, marginBottom: 8 }}>
                  Hi, {displayName}
                </div>


                <div
                  style={{
                    color: "#374151",
                    marginTop: 25,
                    fontSize: 20,
                    
                  }}
                >
                  Your profile is not complete. After completion, you can view companies
                  and matches. Please complete your profile to continue.
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30 }}>    
                  <CButton color="primary" onClick={goToProfile}>
                    Update
                  </CButton>
                </div>
              </CCardBody>
            </CCard>
          </div>
        )}
      </div>

      {/* ✅ Congrats Modal */}
      <CModal visible={showCongrats} onClose={() => {}} backdrop="static" keyboard={false}>
        <CModalHeader>
          <CModalTitle>🎉 Congratulations!</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Your profile is fully completed. You can now use all features without any profile
          reminder.
        </CModalBody>
        <CModalFooter>
          <CButton color="primary" onClick={handleCongratsHome}>
            Home
          </CButton>
        </CModalFooter>
      </CModal>

      {/* ✅ NEW: JD Modal */}
      <CModal alignment="center" visible={showJDModal} onClose={() => setShowJDModal(false)} size="lg">
        <CModalHeader>
          <CModalTitle>{activeCompany} – Job Description</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontFamily: "inherit",
              fontSize: 18,
              lineHeight: 1.6,
              margin: 0,
              color: "#000000",
            }}
          >
            {companyJD}
          </pre>
        </CModalBody>
        <CModalFooter>
          <CButton color="primary" variant="outline" onClick={() => setShowJDModal(false)}>
            Close
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  );
};

export default Dashboard;
