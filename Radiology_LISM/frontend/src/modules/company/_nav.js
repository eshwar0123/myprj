import { CNavItem, CNavGroup } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilHome,
  cilInfo,
  cilBriefcase,
  cilBuilding,
  cilPlus,
  cilAddressBook,
} from '@coreui/icons'

const companyNav = [
  // =====================
  // DASHBOARD
  // =====================
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/company/dashboard',
    icon: <CIcon icon={cilHome} />,
  },

  // =====================
  // COMPANY PROFILE
  // =====================
  {
    component: CNavGroup,
    name: 'Company Profile',
    icon: <CIcon icon={cilBuilding} />,
    items: [
      { component: CNavItem, name: 'Profile', to: '/company/profile' },
      {
        component: CNavItem,
        name: 'About & Branding',
        to: '/company/profile/about',
      },
      {
        component: CNavItem,
        name: 'Hiring Manager Details',
        to: '/company/profile/hiring',
      },
      {
        component: CNavItem,
        name: 'Address & Registration',
        to: '/company/profile/address',
      },
    ],
  },




  // =====================
  // JOB ROLES HIRING
  // =====================
  {
    component: CNavGroup,
    name: 'Job Roles Hiring',
    icon: <CIcon icon={cilBriefcase} />,
    items: [
      {
        component: CNavItem,
        name: 'Add Role',
        to: '/company/roles/add',
        icon: <CIcon icon={cilPlus} />,
      },
      {
        component: CNavItem,
        name: (
          <div className="nav-role-marquee">
            <span>Senior Regulatory Affairs</span>
          </div>
        ),
        to: '/company/roles/overview'
        
       
      },
      
      
      
      {
        component: CNavItem,
        name: 'Role 2',
        to: '/company/roles/role2',
       
      },
      {
        component: CNavItem,
        name: 'Role 3',
        to: '/company/roles/role3',
      
      },
      
    ],
  },
]

export default companyNav
