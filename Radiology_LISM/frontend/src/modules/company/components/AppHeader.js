import React, { useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  CContainer,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
  useColorModes,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilBell, cilContrast, cilMenu, cilMoon, cilSun } from '@coreui/icons'
import { AppBreadcrumb } from './index'
import { AppHeaderDropdown } from './header/index'
import myLogo from '/loma2.png'
import { apptheme } from '../views/theme/colors/apptheme'


const AppHeader = () => {
  const headerRef = useRef()
  const dispatch = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)

  const { colorMode, setColorMode } = useColorModes(
    'coreui-free-react-admin-template-theme',
  )

  useEffect(() => {
    const handleScroll = () => {
      headerRef.current &&
        headerRef.current.classList.toggle(
          'shadow-sm',
          document.documentElement.scrollTop > 0,
        )
    }
    document.addEventListener('scroll', handleScroll)
    return () => document.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <CHeader
      ref={headerRef}
      position="sticky"
      className="mb-0 p-0"
      style={{
        background: apptheme.dashboard.pageBg, // ✅ SAME AS DASHBOARD
         margin: 0, 
         padding: 0,
        borderBottom: '1px solid rgba(0,0,0,0.06)',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
      }}
    >
      <CContainer fluid className="px-4 d-flex align-items-center">
        {/* LOGO + MENU */}
        <div className="d-flex align-items-center">
          {!sidebarShow && (
            <img
              src={myLogo}
              alt="My Logo"
              style={{
                height: '66px',
                width: '156px',
                marginLeft: '-4px',
                marginTop: '6px',
              }}
            />
          )}

          <CHeaderToggler
            onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
          >
            <CIcon icon={cilMenu} size="lg" />
          </CHeaderToggler>
        </div>

        {/* RIGHT SIDE */}
        <CHeaderNav className="ms-auto align-items-center">

          <AppHeaderDropdown />
        </CHeaderNav>
      </CContainer>

      <CContainer fluid className="px-4">
        <AppBreadcrumb />
      </CContainer>
    </CHeader>
  )
}

export default AppHeader
