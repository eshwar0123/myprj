import React,{useState} from 'react'
import {
  CSidebar,
  CSidebarBrand,
  CSidebarNav,
  CNavItem,
  CNavLink,
} from '@coreui/react'

import CIcon from '@coreui/icons-react'
import {
  cilSpeedometer,
  cilFolder,
  cilCloudUpload,
  cilSettings,
  cilTrash,
  cilHome,
} from '@coreui/icons'

import { NavLink } from 'react-router-dom'
import logo from './assets/GenPhase.png'

const Sidebar = ({ visible }) => {
  const [activeKey, setActiveKey] = useState(1)
  return (
    <CSidebar visible={visible} className="sidebar" unfoldable={false} colorScheme='dark' >
      <CSidebarBrand className="sidebar-brand">
        <img src={logo} alt="logo" height="32" />
      </CSidebarBrand>

      <CSidebarNav>

        {/* Dashboard */}
        <CNavItem>
          <CNavLink
            component={NavLink}
            href="/dashboard"
            className={({ isActive }) => (isActive ? 'active' : '')}
            active={activeKey === 1} onClick={() => setActiveKey(1)}
          >
            <CIcon icon={cilHome} className="me-3 sidebar-icon" />
            Home
          </CNavLink>
        </CNavItem>

        {/* Repository */}
        <CNavItem>
          <CNavLink
            component={NavLink}
            href="/repository"
            className={({ isActive }) => (isActive ? 'active' : '')}
            active={activeKey === 2} onClick={() => setActiveKey(2)}
          >
            <CIcon icon={cilFolder} className="me-3 sidebar-icon" />
            Completed Scans
          </CNavLink>
        </CNavItem>

        {/* Other pages (not implemented yet) */}
        

        <CNavItem>
          <CNavLink
  component={NavLink}
  to="/settings"
  className={({ isActive }) => (isActive ? 'active' : '')}
  active={activeKey === 3} onClick={() => setActiveKey(3)}
>
            <CIcon icon={cilSettings} className="me-3 sidebar-icon" />
            Settings
          </CNavLink>
        </CNavItem>

      </CSidebarNav>
    </CSidebar>
  )
}

export default Sidebar
