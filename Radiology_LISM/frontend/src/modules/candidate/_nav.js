import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilNotes,
  cilFingerprint,
  cilInstitution,
  cilLightbulb,
  cilLocationPin,
  cilHandshake,
  cilEducation,
  cilHome,
  cilUser,

} from '@coreui/icons'
import { CNavGroup, CNavItem } from '@coreui/react'
import { apptheme } from './views/theme/colors/apptheme'




const _nav = [
  {
    component: CNavItem,
    name: 'Home',
    to: '/candidate/dashboard',
    icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
  },

  {
    component: CNavGroup,
    name: <span style={apptheme.sidebartext}>Profile</span>,
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: <span style={apptheme.sidebartext}>Personal Details</span>,
        to: '/candidate/personal',
        icon: <CIcon icon={cilNotes} customClassName="nav-icon" style={{ color: '#FFD700' }} />,
        style: { marginLeft: '15px', marginTop: '4px' },
      },
      {
        component: CNavItem,
        name: <span style={apptheme.sidebartext}>KYC Upload</span>,
        to: '/candidate/kyc',
        icon: <CIcon icon={cilFingerprint} customClassName="nav-icon" style={{ color: '#FFD700' }} />,
        style: { marginLeft: '15px', marginTop: '4px' },
      },

      // ✅ FIXED (was /base-profile-education)
      {
        component: CNavItem,
        name: <span style={apptheme.sidebartext}>Education</span>,
        to: '/candidate/base-profile-education',
        icon: <CIcon icon={cilInstitution} customClassName="nav-icon" style={{ color: '#FFD700' }} />,
        style: { marginLeft: '15px', marginTop: '4px' },
      },

      // ✅ FIXED (was /experience)
      {
        component: CNavItem,
        name: <span style={apptheme.sidebartext}>Experience</span>,
        to: '/candidate/experience',
        icon: <CIcon icon={cilLightbulb} customClassName="nav-icon" style={{ color: '#FFD700' }} />,
        style: { marginLeft: '15px', marginTop: '4px' },
      },

      {
        component: CNavItem,
        name: <span style={apptheme.sidebartext}>Job Preferences</span>,
        to: '/candidate/job-preferences',
        icon: <CIcon icon={cilLocationPin} customClassName="nav-icon" style={{ color: '#FFD700' }} />,
        style: { marginLeft: '15px', marginTop: '4px', marginBottom: '4px' },
      },
    ],
  },

  {
    component: CNavGroup,
    name: <span style={apptheme.sidebartext}>Behavioural Assessment</span>,
    icon: <CIcon icon={cilHandshake} customClassName="nav-icon" />,
    items: [
      // If these pages are candidate pages too, keep /candidate/
      {
        component: CNavItem,
        name: <span style={apptheme.sidebartext}>Motivator Assessment</span>,
        to: '/candidate/motivator-assessment',
      },
      {
        component: CNavItem,
        name: (
          <span style={{ ...apptheme.sidebartext, whiteSpace: 'normal', display: 'block', lineHeight: '20px' }}>
            Archetype Pattern Questions
          </span>
        ),
        to: '/candidate/archetype-pattern',
      },
      {
        component: CNavItem,
        name: (
          <span style={{ ...apptheme.sidebartext, whiteSpace: 'normal', display: 'block', lineHeight: '18px' }}>
            Stress Patterns
          </span>
        ),
        to: '/candidate/work-style-inputs',
      },
      {
        component: CNavItem,
        name: (
          <span style={{ ...apptheme.sidebartext, whiteSpace: 'normal', display: 'block', lineHeight: '18px' }}>
            Environment Resonance
          </span>
        ),
        to: '/candidate/career-trajectory-input',
      },
      {
        component: CNavItem,
        name: (
          <span style={{ ...apptheme.sidebartext, whiteSpace: 'normal', display: 'block', lineHeight: '18px' }}>
            Growth Arc
          </span>
        ),
        to: '/candidate/growth-arc',
      },
    ],
  },

  {
    component: CNavItem,
    name: <span style={apptheme.sidebartext}>Technical Assessment</span>,
    to: '/candidate/technical-assessment',
    icon: <CIcon icon={cilEducation} customClassName="nav-icon" />,
  },


 

  
]

export default _nav
