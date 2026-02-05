import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'

import Sidebar from './Sidebar'
import Header from './Header'
import Summary from './Summary'
import ScanRepository from './ScanRepository'
import Profile from './Profile'
import Viewer from './pages/Viewer'
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import DicomViewer from './pages/Dicomviewer'
import '@coreui/coreui/dist/css/coreui.min.css'
import './Header.css'

// Wrap AppContent in Router consumer to access location
function AppContent() {
  const location = useLocation()
  const dicomFile = "/assets/IMG-0002-00001.dcm";
  // Detect if we are on login/signup page
  const isAuthPage = ['/login', '/signup'].includes(location.pathname)

  // Sidebar state: forced closed on auth pages
  const [sidebarVisible, setSidebarVisible] = useState(!isAuthPage)

  // Update sidebar visibility if route changes
  useEffect(() => {
    if (isAuthPage) {
      setSidebarVisible(false) // always hide on login/signup
    } else {
      setSidebarVisible(true) // default open on other pages
    }
  }, [isAuthPage])

  return (
    <div className="app-layout">
      
      {/* Sidebar */}
      <Sidebar visible={sidebarVisible} />

      {/* Main Wrapper */}
      <div className={`wrapper ${sidebarVisible ? 'sidebar-open' : 'sidebar-closed'}`}>
        
        {/* Header */}
        <Header
          sidebarVisible={sidebarVisible}
          setSidebarVisible={isAuthPage ? () => {} : setSidebarVisible} // disable toggle on login/signup
        />

        {/* Page Content */}
        <div className="content">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={<Summary />} />
            <Route path="/dashboard" element={<Summary />} />
            <Route path="/repository" element={<ScanRepository fetchUrl="http://127.0.0.1:8000/scans"/>} />
            <Route path="/viewer/:scanId" element={<Viewer />} />
            <Route path="/uploads" element={<div>Uploads page coming soon</div>} />
            <Route path="/settings" element={<div>Settings page coming soon</div>} />
            <Route path="/trash" element={<div>Trash bin coming soon</div>} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/dcmviewer" element={<DicomViewer />} />
            <Route path="*" element={<Summary />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}
