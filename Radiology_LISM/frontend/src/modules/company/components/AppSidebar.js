import React, { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { CSidebar, CSidebarBrand, CSidebarHeader } from "@coreui/react";
import { cilDescription, cilNotes, cilContact, cilBriefcase, cilPlus } from "@coreui/icons";

import { AppSidebarNav } from "./AppSidebarNav";
import companyNav from "../_nav";

import "./AppSidebar.css";
import { apptheme } from "../views/theme/colors/apptheme";
import { NavLink } from "react-router-dom";
import CIcon from "@coreui/icons-react";

// ✅ IMPORTANT: make sure this path is correct in your project
import api from "../../../shared/api/axios";

export default function CompanySidebar() {
  const dispatch = useDispatch();
  const unfoldable = useSelector((state) => state.sidebarUnfoldable);
  const sidebarShow = useSelector((state) => state.sidebarShow);

  const [roles, setRoles] = useState([]);

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const res = await api.get("/company/roles");
        setRoles(res.data?.roles || []);
      } catch (e) {
        setRoles([]);
      }
    };
    loadRoles();
  }, []);

  // ✅ Build nav without JSON cloning (React elements cannot be JSON.stringified)
  const navItems = useMemo(() => {
    return companyNav.map((item) => {
      if (item?.name !== "Job Roles Hiring") return item;

      // Keep "Add Role" as first item
      const addRole = {
        component: item?.items?.[0]?.component,
        name: "Add Role",
        to: "/company/roles/add",
        icon: <CIcon icon={cilPlus} />,
      };

      const roleItems =
        roles.length > 0
          ? roles.map((r) => ({
              component: item?.items?.[0]?.component,
              name: (
                <div className="nav-role-marquee">
                  <span>{r.jobTitle || "Role"}</span>
                </div>
              ),
              to: `/company/roles/${r.role_id}`,
              icon: <CIcon icon={cilBriefcase} />,
            }))
          : [
              {
                component: item?.items?.[0]?.component,
                name: (
                  <div className="nav-role-marquee">
                    <span>Roles</span>
                  </div>
                ),
                to: "/company/roles/overview",
                icon: <CIcon icon={cilBriefcase} />,
              },
            ];

      return {
        ...item,
        items: [addRole, ...roleItems],
      };
    });
  }, [roles]);

  return (
    <CSidebar
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(v) => dispatch({ type: "set", sidebarShow: v })}
      className="sidebar custom-sidebar"
      style={{
        "--cui-sidebar-bg": apptheme.sidebar.bg,
        "--sidebar-text": apptheme.sidebar.text,
        "--sidebar-icon": apptheme.sidebar.icon,
        "--sidebar-hover": apptheme.sidebar.hover,
        "--sidebar-active": apptheme.sidebar.active,
        "--sidebar-active-text": apptheme.sidebar.activeText,
        "--sidebar-icon-size": `${apptheme.sidebar.iconSize}px`,
        "--sidebar-icon-gap": `${apptheme.sidebar.iconTextGap}px`,

        "--sidebar-font-family": apptheme.sidebar.fontFamily,
        "--sidebar-font-size": apptheme.sidebar.fontSize,
        "--sidebar-font-weight": apptheme.sidebar.fontWeight,
        "--sidebar-letter-spacing": apptheme.sidebar.letterSpacing,

        "--sidebar-footer-bg": apptheme.sidebar.footer.bg,
        "--sidebar-footer-text": apptheme.sidebar.footer.text,
        "--sidebar-footer-icon": apptheme.sidebar.footer.icon,
        "--sidebar-footer-hover-bg": apptheme.sidebar.footer.hoverBg,
        "--sidebar-footer-hover-text": apptheme.sidebar.footer.hoverText,
        "--sidebar-footer-active-bg": apptheme.sidebar.footer.activeBg,
        "--sidebar-footer-active-text": apptheme.sidebar.footer.activeText,
        "--sidebar-footer-border": apptheme.sidebar.footer.border,
        "--sidebar-footer-font-size": apptheme.sidebar.footer.fontSize,
        "--sidebar-footer-font-weight": apptheme.sidebar.footer.fontWeight,
      }}
    >
      <CSidebarHeader>
        <CSidebarBrand className="d-flex align-items-center gap-2" style={{ textDecoration: "none" }}>
          <img src="/loma2.png" alt="Company" style={apptheme.sidebar.brandImg} />
        </CSidebarBrand>
      </CSidebarHeader>

      <AppSidebarNav items={navItems} />

      <div
        className="sidebar-footer-links"
        style={{
          background: "var(--sidebar-footer-bg)",
          color: "var(--sidebar-footer-text)",
          borderTop: `1px solid var(--sidebar-footer-border)`,
          padding: "10px 12px",
        }}
      >
        <NavLink to="/company/help" className={({ isActive }) => "sb-foot-link" + (isActive ? " active" : "")}>
          <CIcon icon={cilContact} className="sb-foot-ico" />
          <span>Help</span>
        </NavLink>

        <NavLink to="/company/privacy" className={({ isActive }) => "sb-foot-link" + (isActive ? " active" : "")}>
          <CIcon icon={cilDescription} className="sb-foot-ico" />
          <span>Privacy Policy</span>
        </NavLink>

        <NavLink to="/company/terms" className={({ isActive }) => "sb-foot-link" + (isActive ? " active" : "")}>
          <CIcon icon={cilNotes} className="sb-foot-ico" />
          <span>Terms & Conditions</span>
        </NavLink>

        <div className="sb-foot-version">
          Version: <b>{apptheme.app?.version ?? "v1.0.0"}</b>
        </div>
      </div>
    </CSidebar>
  );
}
