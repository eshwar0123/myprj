import React from 'react'
import { AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'
import { apptheme } from '../views/theme/colors/apptheme'   // ✅ add theme

const DefaultLayout = () => {
  return (
    <div
      className="d-flex"
      style={{
        minHeight: '100vh',
        width: '100%',
        background: apptheme.dashboard.pageBg,   // ✅ theme background
        backgroundAttachment: 'fixed',          // ✅ keeps gradient stable on scroll
      }}
    >
      <AppSidebar />

      <div
        className="wrapper d-flex flex-column min-vh-100 w-100"
        style={{ background: 'transparent' }}
      >
        <AppHeader />
        <div className="body flex-grow-1 p-0">
          <AppContent />
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

export default DefaultLayout
