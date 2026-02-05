import React from 'react'
import './AppSidebar.css'
import { useSelector, useDispatch } from 'react-redux'
import { NavLink } from "react-router-dom";
import CIcon from "@coreui/icons-react";
import { cilDescription, cilNotes } from "@coreui/icons";
import { cilContact } from "@coreui/icons";



import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarHeader,
} from '@coreui/react'

import { AppSidebarNav } from './AppSidebarNav'
import navigation from '../_nav'
import { apptheme } from '../views/theme/colors/apptheme'

const AppSidebar = () => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  return (
    <CSidebar
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      className="custom-sidebar"
      style={{
        '--cui-sidebar-bg': apptheme.layout?.sidebar?.bg ?? 'rgb(0, 0, 0)',
        '--sidebar-text': apptheme.layout?.sidebar?.text ?? 'rgba(255,255,255,0.9)',
        '--sidebar-icon': apptheme.layout?.sidebar?.icon ?? 'rgba(255,255,255,0.9)',
        '--sidebar-hover': apptheme.layout?.sidebar?.hoverBg ?? 'rgba(255,255,255,0.1)',
        '--sidebar-active': apptheme.layout?.sidebar?.activeBg ?? 'rgba(255,255,255,0.16)',
        '--sidebar-active-text': apptheme.layout?.sidebar?.activeText ?? '#ffffff',
        '--sidebar-right-border': apptheme.layout?.sidebar?.rightBorder ?? 'rgb(196, 178, 178)',
    
        // ✅ FONT VARS
        '--sidebar-font-family': apptheme.layout?.sidebar?.fontFamily ?? 'inherit',
        '--sidebar-font-size': apptheme.layout?.sidebar?.fontSize ?? '14px',
        '--sidebar-font-weight': apptheme.layout?.sidebar?.fontWeight ?? 600,
        '--sidebar-letter-spacing': apptheme.layout?.sidebar?.letterSpacing ?? '0em',
        // ✅ SIDEBAR FOOTER FONT VARS
        '--sidebar-footer-font-family':
        apptheme.layout?.sidebarFooter?.fontFamily ?? 'inherit',
        '--sidebar-footer-font-size':
        apptheme.layout?.sidebarFooter?.fontSize ?? '13px',
        '--sidebar-footer-font-weight':
        apptheme.layout?.sidebarFooter?.fontWeight ?? 400,
        '--sidebar-footer-letter-spacing':
        apptheme.layout?.sidebarFooter?.letterSpacing ?? '0em',
        '--sidebar-footer-text':
        apptheme.layout?.sidebarFooter?.text ?? 'rgba(15,23,42,0.9)',
        '--sidebar-footer-muted':
        apptheme.layout?.sidebarFooter?.mutedText ?? 'rgba(15,23,42,0.7)',

      }}
      onVisibleChange={(visible) => {
        dispatch({ type: 'set', sidebarShow: visible })
      }}
    >
      {/* 🔷 LOGO */}
      <CSidebarHeader className="border-bottom justify-content-center">
        <CSidebarBrand to="/candidate/dashboard" className="d-flex justify-content-center">
          <img
            src="/loma2.png"
            alt="Logo"
            style={{
              height: '90px',
              width: '205px',
              marginLeft: '-30px',
              marginTop: '-8px',
            }}
          />
        </CSidebarBrand>

        <CCloseButton
          className="d-lg-none"
          dark
          onClick={() => dispatch({ type: 'set', sidebarShow: false })}
        />
      </CSidebarHeader>

      {/* 🔷 NAV */}
      <AppSidebarNav items={navigation} />
            {/* 🔻 VERSION FOOTER */}
      {/* 🔻 FOOTER LINKS + VERSION */}
      <div
        className="sidebar-footer-links"
        style={{
          background: "var(--sidebar-footer-bg)",
          color: "var(--sidebar-footer-text)",
          borderTop: `2px solid var(--sidebar-footer-border)`,

          padding: "10px 12px",
        }}
      >

        <NavLink
          to="/candidate/help"
          className={({ isActive }) =>
            "sb-foot-link" + (isActive ? " active" : "")
          }
        >
          <CIcon icon={cilContact} className="sb-foot-ico" />
          <span>Help</span>
        </NavLink>

        <NavLink
          to="/candidate/privacy"
          className={({ isActive }) =>
            "sb-foot-link" + (isActive ? " active" : "")
          }
        >
          <CIcon icon={cilDescription} className="sb-foot-ico" />
          <span>Privacy Policy</span>
        </NavLink>

        <NavLink
          to="/candidate/terms"
          className={({ isActive }) =>
            "sb-foot-link" + (isActive ? " active" : "")
          }
        >
          <CIcon icon={cilNotes} className="sb-foot-ico" />
          <span>Terms & Conditions</span>
        </NavLink>

        <div className="sb-foot-version">
          Version: <b>{apptheme.app?.version ?? "v1.0.0"}</b>
        </div>
      </div>


    </CSidebar>
  )
}

export default React.memo(AppSidebar)
