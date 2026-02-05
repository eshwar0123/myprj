// src/modules/.../AppHeaderDropdown.js
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CBadge,
  CButton,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CListGroup,
  CListGroupItem,
  COffcanvas,
  COffcanvasBody,
  COffcanvasHeader,
  COffcanvasTitle,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilBell,
  cilUser,
  cilSettings,
  cilLockLocked,
  cilTrash,
  cilCheckCircle,
} from "@coreui/icons";
import { apptheme } from "../../views/theme/colors/apptheme";

// ✅ MUST match FullProfileView + Dashboard
const LS_PROFILE_IMG = "candidate_profile_image_url";
const AVATAR_EVENT = "candidate:avatar-updated";
const FALLBACK_AVATAR = "/avatars/images/avatars/8.jpg";

const AppHeaderDropdown = () => {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  // ✅ avatar state (safe)
  const [avatar, setAvatar] = useState(
    localStorage.getItem(LS_PROFILE_IMG) || FALLBACK_AVATAR
  );

  useEffect(() => {
    const sync = () => {
      const img = localStorage.getItem(LS_PROFILE_IMG) || "";
      setAvatar(img || FALLBACK_AVATAR);
    };

    sync();

    // ✅ same-tab updates
    window.addEventListener(AVATAR_EVENT, sync);

    // ✅ cross-tab updates
    window.addEventListener("storage", sync);

    // ✅ useful when user comes back to tab
    window.addEventListener("focus", sync);

    return () => {
      window.removeEventListener(AVATAR_EVENT, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Company X sent request",
      desc: "Approve or reject in Pending Approvals.",
      time: "2 min ago",
      read: false,
    },
    {
      id: 2,
      title: "Profile score updated",
      desc: "Your technical score increased.",
      time: "Today",
      read: true,
    },
  ]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const clearAll = () => setNotifications([]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    localStorage.removeItem("email");

    navigate("/login", { replace: true });
  };

  const t = apptheme.layout?.headerDropdown || {};

  return (
    <div
      className="app-hdrdd d-flex align-items-center"
      style={{
        "--hdrdd-icon": t.icon ?? "rgba(0,0,0,0.75)",
        "--hdrdd-icon-hover": t.iconHover ?? "rgba(0,0,0,0.95)",
        "--hdrdd-badge-bg": t.badgeBg ?? "#dc3545",
        "--hdrdd-badge-text": t.badgeText ?? "#ffffff",
        "--hdrdd-menu-bg": t.menuBg ?? "#ffffff",
        "--hdrdd-menu-text": t.menuText ?? "#111827",
        "--hdrdd-menu-header-bg": t.menuHeaderBg ?? "rgba(0,0,0,0.06)",
        "--hdrdd-menu-header-text": t.menuHeaderText ?? "#111827",
        "--hdrdd-menu-hover-bg": t.menuHoverBg ?? "rgba(0,0,0,0.06)",
        "--hdrdd-drawer-bg": t.drawerBg ?? "#ffffff",
        "--hdrdd-drawer-text": t.drawerText ?? "#111827",
      }}
    >
      {/* 🔔 Bell */}
      <div className="nav-item d-flex align-items-center me-2">
        <CButton
          color="transparent"
          className="p-0 position-relative"
          onClick={() => setNotifOpen(true)}
          style={{ cursor: "pointer" }}
        >
          <CIcon icon={cilBell} size="lg" />
          {unreadCount > 0 && (
            <CBadge
              shape="rounded-pill"
              className="position-absolute top-0 start-100 translate-middle"
              style={{ backgroundColor: t.badgeBg, color: t.badgeText }}
            >
              {unreadCount}
            </CBadge>
          )}
        </CButton>
      </div>

      {/* 🔔 Notification Drawer */}
      <COffcanvas
        placement="end"
        visible={notifOpen}
        onHide={() => setNotifOpen(false)}
        style={{ background: "var(--hdrdd-drawer-bg)", color: "var(--hdrdd-drawer-text)" }}
      >
        <COffcanvasHeader>
          <COffcanvasTitle>Notifications</COffcanvasTitle>
          <div className="d-flex gap-2">
            <CButton size="sm" onClick={markAllRead}>
              <CIcon icon={cilCheckCircle} className="me-1" />
              Mark all
            </CButton>
            <CButton size="sm" color="danger" onClick={clearAll}>
              <CIcon icon={cilTrash} className="me-1" />
              Clear
            </CButton>
          </div>
        </COffcanvasHeader>

        <COffcanvasBody>
          {notifications.length === 0 ? (
            <div className="text-muted">No notifications</div>
          ) : (
            <CListGroup flush>
              {notifications.map((n) => (
                <CListGroupItem key={n.id}>
                  <strong>{n.title}</strong>
                  <div className="text-muted small">{n.time}</div>
                  {n.desc && <div className="small mt-1">{n.desc}</div>}
                </CListGroupItem>
              ))}
            </CListGroup>
          )}
        </COffcanvasBody>
      </COffcanvas>

      {/* 👤 Avatar Dropdown */}
      <CDropdown variant="nav-item">
        <CDropdownToggle caret={false} className="py-0" style={{ cursor: "pointer" }}>
          <img
            src={avatar}
            className="rounded-circle"
            height={35}
            width={35}
            alt="avatar"
            style={{ objectFit: "cover", border: "1px solid rgba(15,23,42,0.12)" }}
          />
        </CDropdownToggle>

        <CDropdownMenu
          placement="bottom-end"
          style={{
            background: "var(--hdrdd-menu-bg)",
            color: "var(--hdrdd-menu-text)",
            border: "none",
            boxShadow: "0 10px 24px rgba(15,23,42,0.14)",
          }}
        >
          <CDropdownItem
            header
            style={{
              background: "var(--hdrdd-menu-header-bg)",
              color: "var(--hdrdd-menu-header-text)",
            }}
          >
            Settings
          </CDropdownItem>

          <CDropdownItem
            onClick={() => navigate("/candidate/full-profile")}
            style={{ cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hdrdd-menu-hover-bg)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <CIcon icon={cilUser} className="me-2" />
            Profile
          </CDropdownItem>

          <CDropdownItem
            onClick={() => navigate("/candidate/settings")}
            style={{ cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hdrdd-menu-hover-bg)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <CIcon icon={cilSettings} className="me-2" />
            Settings
          </CDropdownItem>

          <CDropdownItem
            onClick={handleLogout}
            style={{ cursor: "pointer" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hdrdd-menu-hover-bg)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <CIcon icon={cilLockLocked} className="me-2" />
            Logout
          </CDropdownItem>
        </CDropdownMenu>
      </CDropdown>
    </div>
  );
};

export default AppHeaderDropdown;
