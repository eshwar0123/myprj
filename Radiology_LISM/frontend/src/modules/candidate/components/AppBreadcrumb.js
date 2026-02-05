import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CBreadcrumb, CBreadcrumbItem } from '@coreui/react'
import routes from '../routes'

const AppBreadcrumb = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const currentLocation = location.pathname

  // ===============================
  // Candidate Home (fixed)
  // ===============================
  const homePath = '/candidate/dashboard'

  // ===============================
  // Match route name from routes
  // ===============================
  const getRouteName = (pathname, routesList) => {
    const currentRoute = routesList.find((route) => route.path === pathname)
    return currentRoute ? currentRoute.name : false
  }

  // ===============================
  // Build breadcrumbs
  // ===============================
  const getBreadcrumbs = (path) => {
    const breadcrumbs = []

    path.split('/').reduce((prev, curr, index, array) => {
      if (!curr) return prev

      const currentPathname = `${prev}/${curr}`
      const routeName = getRouteName(currentPathname, routes)

      if (routeName) {
        breadcrumbs.push({
          pathname: currentPathname,
          name: routeName,
          active: index + 1 === array.length,
        })
      }

      return currentPathname
    }, '')

    return breadcrumbs
  }

  const breadcrumbs = getBreadcrumbs(currentLocation)

  // ===============================
  // Clickable style
  // ===============================
  const clickableStyle = {
    cursor: 'pointer',
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
  }

  return (
    <CBreadcrumb className="my-0">
      {/* HOME */}
      <CBreadcrumbItem
        role="button"
        onClick={() => navigate(homePath)}
        style={clickableStyle}
      >
        Home
      </CBreadcrumbItem>

      {breadcrumbs.map((breadcrumb, index) => (
        <CBreadcrumbItem
          key={index}
          active={breadcrumb.active}
          {...(!breadcrumb.active
            ? {
                role: 'button',
                onClick: () => navigate(breadcrumb.pathname),
                style: clickableStyle,
              }
            : {})}
        >
          {breadcrumb.name}
        </CBreadcrumbItem>
      ))}
    </CBreadcrumb>
  )
}

export default React.memo(AppBreadcrumb)

