// src/modules/company/views/dashboard/Dashboard.js

import React, { useEffect, useMemo, useState } from 'react'
import { CRow, CCol, CCard, CCardBody, CCardHeader, CAvatar, CButton } from '@coreui/react'
import { CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter } from '@coreui/react'
import api from '../../../../shared/api/axios'



import CIcon from '@coreui/icons-react'
import { cilUserFollow, cilPhone, cilPencil, cilLockLocked } from '@coreui/icons'
import { Link, useNavigate } from 'react-router-dom'

import { apptheme } from '../../views/theme/colors/apptheme'

import companyLogo from '/loma2.png'
import pfizerLogo from '/1.png'
import lillyLogo from '/1.png'
import berkeleyLogo from '/1.png'
import texasLogo from '/1.png'

// ✅ Replace these with your real files (or delete if you don't have them)
import tataLogo from '/1.png'
import infosysLogo from '/1.png'
import harvardLogo from '/1.png'
import californiaLogo from '/1.png'

// ✅ Candidate profile images (local) — change filenames to your actual files
import candidate1Img from '/1.png'
import candidate2Img from '/1.png'
import candidate3Img from '/1.png'
import candidate4Img from '/1.png'
import candidate5Img from '/1.png'

/* ================= MOCK DATA ================= */

// ✅ Matched Candidate Insights slides
const matchedCandidates = [
  {
    id: 1,
    name: 'Candidate 1',
    role: 'Entry Level Regulatory',
    profileImg: candidate1Img,
    workExperience: [pfizerLogo, lillyLogo],
    education: [berkeleyLogo, texasLogo],
  },
  {
    id: 2,
    name: 'Candidate 2',
    role: 'Senior Regulatory Affairs',
    profileImg: candidate3Img,
    workExperience: [tataLogo, infosysLogo],
    education: [harvardLogo, californiaLogo],
  },
]

const rolePills = [
  { label: 'Senior Regulatory Affairs ', path: '/company/roles/Role1Page' },
  { label: 'Entry Level Regulatory', path: '/roles/ux-designer' },
  { label: 'Director Regulatory', path: '/roles/data-analyst' },
]

// ✅ Candidate Profile Analysis Requests grouped by role
const analysisRequests = [
  {
    id: 1,
    roleName: 'Director Regulatory',
    rolePath: '/roles/frontend-developer',
    requests: [
      {
        id: 1,
        candidateId: 1,
        name: 'Candidate 1',
        lomaScore: 91,
        profileImg: candidate1Img,
        type: 'view',
        path: '/candidates/1',
      },
      {
        id: 2,
        candidateId: 2,
        name: 'Candidate 2',
        lomaScore: 72,
        profileImg: candidate2Img,
        type: 'pending',
        path: '/candidates/2',
      },
      {
        id: 3,
        candidateId: 3,
        name: 'Candidate 3',
        lomaScore: 91,
        profileImg: candidate2Img,
        type: 'view',
        path: '/candidates/2',
      },
      {
        id: 4,
        candidateId: 4,
        name: 'Candidate 4',
        lomaScore: 72,
        profileImg: candidate4Img,
        type: 'pending',
        path: '/candidates/4',
      },
    ],
  },
  {
    id: 2,
    roleName: 'Entry Level Regulatory',
    rolePath: '/roles/ai-engineer',
    requests: [
      {
        id: 1,
        candidateId: 1,
        name: 'Candidate 1',
        lomaScore: 88,
        profileImg: candidate3Img,
        type: 'view',
        path: '/candidates/3',
      },
      {
        id: 2,
        candidateId: 2,
        name: 'Candidate 2',
        lomaScore: 63,
        profileImg: candidate4Img,
        type: 'pending',
        path: '/candidates/4',
      },
      {
        id: 3,
        candidateId: 3,
        name: 'Candidate 3',
        lomaScore: 79,
        profileImg: candidate5Img,
        type: 'view',
        path: '/candidates/5',
      },
      {
        id: 4,
        candidateId: 4,
        name: 'Candidate 4',
        lomaScore: 63,
        profileImg: candidate1Img,
        type: 'pending',
        path: '/candidates/1',
      },
      
    ],
  },
]

/* ================= THEME HELPERS ================= */

// safe theme getter (won’t break if key is missing)
const t = (path, fallback) => {
  try {
    return path.split('.').reduce((o, k) => (o ? o[k] : undefined), apptheme) ?? fallback
  } catch {
    return fallback
  }
}

/**
 * ✅ MASTER TEXT STYLE HELPER
 * Uses apptheme.tx(...) if present (your new typography system),
 * otherwise falls back to basic styles so Dashboard never breaks.
 */
/* ================= TEXT / FONT CONTROL (DASHBOARD OVERRIDES) ================= */

/**
 * ✅ Dashboard text override map (optional)
 * If you set any value here, it will override apptheme.typography.variants
 * without touching apptheme.js
 */
const DASH_TX = {
  // Examples (change whenever you want)
  pageTitle: { size: 24, weight: 900, color: '#0f172a' },
  sectionTitle: { size: 20, weight: 900, color: '#0f172a' },
  cardTitle: { size: 17, weight: 900 },
  label: { size: 13, weight: 800, color: 'rgba(15,23,42,0.65)' },
   meta: { size: 12, weight: 700, color: 'rgba(15,23,42,0.60)' },
  body: { size: 14, weight: 700, color: 'rgba(15,23,42,0.85)' },
}

/**
 * ✅ Local font scale (optional)
 * - If you want this dashboard to be bigger/smaller than rest of app,
 *   change these scale values.
 */
const DASH_SCALE = {
  smMax: 768,
  mdMax: 1200,
  sm: 0.92,
  md: 1.0,
  lg: 1.08,
}

/**
 * ✅ Local colors (optional)
 * This lets you override text colors only for this dashboard.
 */
const DASH_COLORS = {
  primary: t('typography.colors.primary', t('colors.textPrimary', '#0f172a')),
  secondary: t('typography.colors.secondary', 'rgba(15,23,42,0.85)'),
  muted: t('typography.colors.muted', 'rgba(15,23,42,0.70)'),
  soft: t('typography.colors.soft', 'rgba(15,23,42,0.60)'),
  inverse: t('typography.colors.inverse', '#ffffff'),
}

/** ✅ Dashboard local scale getter */
const getDashScale = () => {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1200
  if (w < DASH_SCALE.smMax) return DASH_SCALE.sm
  if (w < DASH_SCALE.mdMax) return DASH_SCALE.md
  return DASH_SCALE.lg
}

/**
 * ✅ tx() helper with:
 * 1) uses apptheme.tx() if available (global master)
 * 2) otherwise uses dashboard local variants + scale + colors
 * 3) finally falls back safely
 */
// ✅ FULL THEME CONTROL (Dashboard uses apptheme only)
const tx = (key = 'body', overrides = {}) => apptheme.tx(key, overrides)


// name logic like your CompanyDashboard
const getDisplayName = () => {
  const company = String(localStorage.getItem('company_name') || '').trim()
  if (company) return company

  const first = String(localStorage.getItem('firstname') || '').trim()
  const last = String(localStorage.getItem('lastname') || '').trim()
  const full = `${first} ${last}`.trim()

  return full || first || 'Company'
}

/* ================= UI HELPERS (DASHBOARD THEME) ================= */

const DT = apptheme.dashboardTheme

const cardStyle = {
  background: DT.cards.base.background,
  border: DT.cards.base.border,
  borderRadius: DT.cards.base.radius,
  boxShadow: DT.cards.base.boxShadow,
  fontFamily: t('typography.family', DT.fonts.family),
}

const roundBtnStyle = {
  width: DT.iconButtons.size,
  height: DT.iconButtons.size,
  borderRadius: DT.iconButtons.radius,
  background: DT.iconButtons.bg,
  border: `1px solid ${DT.iconButtons.border}`,
  boxShadow: DT.iconButtons.shadow,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
}

const pillBaseStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: DT.pills.gap,
  padding: DT.pills.padding,
  borderRadius: DT.pills.radius,
  background: DT.pills.bg,
  border: `1px solid ${DT.pills.border}`,
  boxShadow: DT.pills.shadow,
  cursor: 'pointer',
  transition: 'all 0.18s ease',
  minWidth: DT.pills.minWidth,
  height: DT.pills.height,
  color: DT.pills.text,
  fontFamily: t('typography.family', DT.fonts.family),
  fontWeight: DT.fonts.bodyWeight,
}

/* ✅ Single-line full-name fitting (no ellipsis) */
const fitOneLineTextStyle = (text = '', maxChars = 18) => {
  const len = String(text || '').length
  const size = len <= maxChars ? 15 : len <= 24 ? 13 : len <= 32 ? 12 : 11
  return tx('candidateName', {
    fontSize: size,
    fontWeight: 900,
    lineHeight: 1.1,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'clip',
    width: '100%',
    textAlign: 'center',
  })
}

/* ================= BUTTON STYLES (theme-driven) ================= */

const btnOutlineDark = {
  width: 40,
  height: 40,
  borderRadius: 999,
  fontWeight: 900,
  padding: 0,
  borderWidth: 2,
  borderColor: t('buttons.outline.border', 'rgba(15,23,42,0.35)'),
  color: t('buttons.outline.text', t('colors.textPrimary', '#0f172a')),
  background: t('buttons.outline.bg', 'transparent'),
  fontFamily: t('typography.family', t('fonts.body', 'inherit')),
}

const btnPillPrimaryOutline = {
  borderRadius: 999,
  padding: '7px 16px',
  fontWeight: 900,
  borderWidth: 2,
  borderColor: t('buttons.primary.border', t('colors.primary', '#2563eb')),
  color: t('buttons.primary.text', t( '#ffffff')),
  background: t('buttons.primary.bg'),
  fontFamily: t('typography.family', t('fonts.body', 'inherit')),
}

const btnPillDisabled = {
  borderRadius: 999,
  padding: '7px 16px',
  fontWeight: 900,
  borderWidth: 2,
  borderColor: t('buttons.disabled.border', 'rgba(100,116,139,0.35)'),
  color: t('buttons.disabled.text', 'rgba(100,116,139,0.9)'),
  background: t('buttons.disabled.bg'),
  fontFamily: t('typography.family', t('fonts.body', 'inherit')),
}

/* ================= CIRCULAR LOMA SCORE (inline) ================= */
const CircularScore = ({ value = 0, size = 62, blurred = false }) => {
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  const inner = size - 16

  const success = t('colors.success', '#22c55e')
  const track = t('colors.track', '#e5e7eb')

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: `conic-gradient(${success} ${v}%, ${track} 0)`,
          display: 'grid',
          placeItems: 'center',
          filter: blurred ? 'blur(14px)' : 'none',
          transition: 'filter 0.2s ease',
          opacity: blurred ? 0.85 : 1,
        }}
        title={blurred ? 'Pending approval' : `Loma score ${v}%`}
      >
        <div
          style={{
            width: inner,
            height: inner,
            borderRadius: '50%',
            background: t('card.bg', '#ffffff'),
            display: 'grid',
            placeItems: 'center',
            ...tx('button'),
            lineHeight: 1,
          }}
        >
          {v}%
        </div>
      </div>

      {blurred && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            height: '150%',
            width: '180%',
            marginLeft: '-40%',
            marginTop: '-14%',
            background: 'rgba(255, 255, 255, 0.98)', // optional soft overlay
            backdropFilter: 'blur(2px)',          // extra depth
          }}
        >
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: 'none',
              border: 'black 1px solid',
              color: 'black',
            }}
          >
            <CIcon icon={cilLockLocked} size="lg" />
          </div>
        </div>
      )}

    
    </div>
  )
}

const Dashboard = () => {
  const navigate = useNavigate()

  // ✅ Name (from CompanyDashboard logic)
  const name = useMemo(getDisplayName, [])

  // ===== Right-side slider (Candidate Profile Analysis Requests) =====
  const groups = useMemo(() => (Array.isArray(analysisRequests) ? analysisRequests : []), [])
  const [activeIdx, setActiveIdx] = useState(0)
  const activeGroup = groups[activeIdx] || groups[0]

  // ===== Left-side slider (Matched Candidate Insights) =====
  const matchedSlides = useMemo(() => (Array.isArray(matchedCandidates) ? matchedCandidates : []), [])
  const [matchedIdx, setMatchedIdx] = useState(0)
  const activeMatched = matchedSlides[matchedIdx] || matchedSlides[0]

  // ================== SLIDE ANIMATION (BOTH) ==================
  const SLIDE_MS = 260

  // Matched slide animation
  const [matchedDir, setMatchedDir] = useState('next') // 'next' | 'prev'
  const [matchedAnim, setMatchedAnim] = useState('idle') // 'idle' | 'out'

  // Requests animation
  const [reqDir, setReqDir] = useState('next')
  const [reqAnim, setReqAnim] = useState('idle')

  const matchedLen = matchedSlides.length
  const groupsLen = groups.length

  const [profileGateOpen, setProfileGateOpen] = useState(false)
  const [profileGateLoading, setProfileGateLoading] = useState(true)

  const isProfileCompleteLocal = (profile) => {
    // ✅ pick your required fields
    if (!profile) return false
    const required = [
      profile.companyName,
      profile.website,
      profile.hqLocation,
      profile.registeredAddress,
      profile.billingAddress,
    ]
    return required.every((v) => String(v || '').trim().length > 0)
  }

  useEffect(() => {
    const checkProfile = async () => {
      try {
        const res = await api.get('/company/profile')
        const completedFromBackend = !!res.data?.profile_completed
        const completedLocal = isProfileCompleteLocal(res.data?.profile)
        const done = completedFromBackend || completedLocal

        setProfileGateOpen(!done)
      } catch (e) {
        // if backend fails, safest is to show gate
        setProfileGateOpen(true)
      } finally {
        setProfileGateLoading(false)
      }
    }
    checkProfile()
  }, [])


  const goMatched = (dir) => {
    if (matchedLen <= 1) return
    setMatchedDir(dir)
    setMatchedAnim('out')
    window.setTimeout(() => {
      setMatchedIdx((prev) => {
        if (dir === 'next') return (prev + 1) % matchedLen
        return (prev - 1 + matchedLen) % matchedLen
      })
      setMatchedAnim('idle')
    }, SLIDE_MS)
  }

  const saveBasicIdentity = () => {
    setMsg({ type: '', text: '' })

    if (!form.companyName?.trim()) return setMsg({ type: 'danger', text: 'Company name is required.' })
    if (!form.website?.trim()) return setMsg({ type: 'danger', text: 'Website is required.' })

    saveProfileToLS(form)

    setMsg({ type: 'success', text: 'Saved Basic Identity successfully.' })

    const fd = new FormData()
    if (logoFile) fd.append('logo', logoFile)
    Object.entries(form).forEach(([k, v]) => {
      if (v === null || v === undefined) return
      fd.append(k, String(v))
    })
    console.log('FormData ready:', fd)
  }

  const goReq = (dir) => {
    if (groupsLen <= 1) return
    setReqDir(dir)
    setReqAnim('out')
    window.setTimeout(() => {
      setActiveIdx((prev) => {
        if (dir === 'next') return (prev + 1) % groupsLen
        return (prev - 1 + groupsLen) % groupsLen
      })
      setReqAnim('idle')
    }, SLIDE_MS)
  }

  // Auto slide (matched)
  useEffect(() => {
    if (matchedLen <= 1) return
    const interval = setInterval(() => goMatched('next'), 4500)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchedLen])

  // Auto slide (requests)
  useEffect(() => {
    if (groupsLen <= 1) return
    const interval = setInterval(() => goReq('next'), 3500)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupsLen])

  return (


    // ✅ This is your CompanyDashboard wrapper applied to full dashboard
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'center',
        padding: 20,
        background: t('dashboard.pageBg', '#f8fafc'),
        fontFamily: t('typography.family', t('fonts.body', 'inherit')),
        color: t('typography.colors.primary', t('colors.textPrimary', '#0f172a')),
      }}
    >

    <CModal
          visible={profileGateOpen}
          alignment="center"
          backdrop="static"
          keyboard={false}
          onClose={() => {}}
        >
          <CModalHeader>
            <CModalTitle>Complete your Company Profile</CModalTitle>
          </CModalHeader>

          <CModalBody style={{ lineHeight: 1.55 }}>
            Your profile is not complete. Please complete your Company Profile to unlock the Dashboard features.
          </CModalBody>

          <CModalFooter>
            <CButton
              color="primary"
              style={{ borderRadius: 999, fontWeight: 800 }}
              onClick={() => navigate('/company/profile')}
              disabled={profileGateLoading}
            >
              Update Profile
            </CButton>
          </CModalFooter>
        </CModal>
      {/* ✅ Adjustable content width */}
      <div
        style={{
          width: '96%',
          maxWidth: '100%',
          margin: 0,
        }}
      >
        <CRow className="g-4">
          {/* ================= LEFT SIDE ================= */}
          <CCol md={8}>
            {/* ===== OUTER PARENT CARD (Header + Stats) ===== */}
            <div style={{ position: 'relative' }} className="mb-4">
              <div
                style={{
                  borderRadius: t('card.radiusXl', 34),
                  background: t('dashboard.sectionBgleft', '#E6F4EA'),
                  padding: 18,
                  width: '89%',
                  boxShadow: t('dashboard.sectionShadow', '0 20px 55px rgba(15, 23, 42, 0.14)'),
                }}
              >
                {/* TOP SECTION */}
                <div style={{ ...cardStyle, borderRadius: t('card.radiusXl', 30), padding: 0 }}>
                  <div style={{ padding: '22px 28px 22px 28px' }}>
                    <div className="d-flex justify-content-between align-items-start mb-4">
                      <div className="d-flex align-items-center" style={{ gap: 16 }}>
                        <CAvatar
                          src={companyLogo}
                          style={{
                            width: 52,
                            height: 52,
                            borderRadius: 16,
                            border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.08)')}`,
                          }}
                        />
                        <div>
                          {/* ✅ Name merged (NO Welcome) */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <h4
                              className="mb-0"
                              style={tx('pageTitle', {
                               
                                margin: 0,
                                fontFamily: t('typography.family', t('fonts.heading', t('fonts.body', 'inherit'))),
                                color: t('typography.colors.primary', t('colors.textPrimary', '#0f172a')),
                              })}
                              title={name}
                            >
                              {name}
                            </h4>

                            {/* ✏️ Edit company profile */}
                            <button
                              type="button"
                              title="Edit Company Profile"
                              onClick={() => navigate('/company/profile')}
                              style={{
                                width: 30,
                                height: 30,
                                borderRadius: 10,
                                border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.12)')}`,
                                background: t('buttons.icon.bg', '#ffffff'),
                                display: 'grid',
                                placeItems: 'center',
                                cursor: 'pointer',
                                boxShadow: t('buttons.icon.shadow', '0 6px 14px rgba(15,23,42,0.10)'),
                              }}
                            >
                              <CIcon icon={cilPencil} size="sm" />
                            </button>
                          </div>

                          <small
                            style={tx('meta', {
                              color: t('typography.colors.muted', t('colors.mutedText', '#64748b')),
                             

                            })}
                          >
                            Profile Last Updated: 2025.12.15
                          </small>
                        </div>
                      </div>
                      {/*
                      <div className="d-flex align-items-center" style={{ gap: 12 }}>
                        <div style={roundBtnStyle} />
                        <div style={roundBtnStyle} />
                      </div>  */}
                    </div>

                    <h3
                      className="mb-4"
                      style={tx('sectionTitle', {
                        
                        color: t('typography.colors.primary', t('colors.textPrimary', '#0f172a')),
                        fontFamily: t('typography.family', t('fonts.heading', t('fonts.body', 'inherit'))),
                      })}
                    >
                      Current Job Roles Posted
                    </h3>

                    <div className="d-flex flex-wrap" style={{ gap: 16 }}>
                      {rolePills.map((role) => (
                        <Link key={role.path} to={role.path} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <div style={pillBaseStyle}>
                            <span
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                background: t('colors.success', '#16a34a'),
                              }}
                            />
                            <span style={tx('body', {  whiteSpace: 'nowrap' })}>
                              {role.label}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ height: 16 }} />

                {/* STATS SECTION */}
                <div
                  style={{
                    borderRadius: t('card.radiusXl', 30),
                    background: 'rgba(255, 255, 255, 0.55)',
                    border: `1px solid ${t('colors.borderSoft', 'rgba(15, 23, 42, 0.06)')}`,
                    padding: 16,
                    transparency: '2',
                  }}
                >
                  <div className="d-flex flex-column flex-md-row" style={{ gap: 14, alignItems: 'stretch' }}>
                    {/* Recruiter */}
                    <div
                      style={{
                        flex: 1,
                        borderRadius: 20,
                        background: t('card.bg', '#ffffff'),
                        border: `1px solid ${t('colors.borderSoft', 'rgba(15, 23, 42, 0.08)')}`,
                        padding: 18,
                      }}
                    >
                      <div className="d-flex align-items-center" style={{ gap: 18 }}>
                        <div
                          style={{
                            width: 82,
                            height: 82,
                            borderRadius: 999,
                            background: t(
                              'gradients.successRadial',
                              'radial-gradient(circle at 30% 30%,rgb(221, 227, 240),rgb(92, 81, 190))'
                            ),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <CIcon icon={cilUserFollow} size="xl" style={{ color: t('colors.icon', '#0f172a') }} />
                        </div>

                        <div>
                          <div style={tx('label' )}>Recruiter</div>
                          <div style={tx('value',  {lineHeight: 1.05, gap:2 })}>15</div>
                          <div style={tx('sectionTitle')}>Shortlists</div>
                        </div>
                      </div>
                    </div>

                    {/* Divider */}
                    <div
                      className="d-none d-md-block"
                      style={{ width: 1, background: t('colors.divider', 'rgba(15, 23, 42, 0.12)') }}
                    />
                    <div
                      className="d-block d-md-none"
                      style={{ height: 1, background: t('colors.divider', 'rgba(15, 23, 42, 0.12)') }}
                    />

                    {/* Interview */}
                    <div
                      style={{
                        flex: 1,
                        borderRadius: 20,
                        background: t('card.bg', '#ffffff'),
                        border: `1px solid ${t('colors.borderSoft', 'rgba(0, 4, 12, 0.08)')}`,
                        padding: 18,
                      }}
                    >
                      <div className="d-flex align-items-center" style={{ gap: 18 }}>
                        <div
                          style={{
                            width: 82,
                            height: 82,
                            borderRadius: 999,
                            background: t(
                              'gradients.successRadial',
                              'radial-gradient(circle at 30% 30%,rgb(221, 227, 240),rgb(92, 81, 190))'
                            ),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <CIcon icon={cilPhone} size="xl" style={{ color: t('colors.icon', '#0f172a') }} />
                        </div>

                        <div>
                          <div style={tx('label')}>Interview</div>
                          <div style={tx('value', {  lineHeight: 1.05 })}>10</div>
                          <div style={tx('sectionTitle')}>Calls</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ===== MATCHED CANDIDATE INSIGHTS (outer wrapper + arrows + animation) ===== */}
            <div style={{ position: 'relative' }} className="mb-4">
              {/* LEFT ARROW */}
              <button
                type="button"
                onClick={() => goMatched('prev')}
                disabled={matchedLen <= 1}
                style={{
                  position: 'absolute',
                  left: -14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  background: t('buttons.icon.bg', '#ffffff'),
                  border: `1px solid ${t('colors.borderStrong', 'rgba(15,23,42,0.14)')}`,
                  boxShadow: t('buttons.icon.shadow', '0 10px 22px rgba(15,23,42,0.10)'),
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: matchedLen <= 1 ? 'not-allowed' : 'pointer',
                  opacity: matchedLen <= 1 ? 0.5 : 1,
                  zIndex: 3,
                  color: t('colors.textPrimary', '#0f172a'),
                }}
                title="Previous candidate"
              >
                ‹
              </button>

              {/* RIGHT ARROW */}
              <button
                type="button"
                onClick={() => goMatched('next')}
                disabled={matchedLen <= 1}
                style={{
                  position: 'absolute',
                  right: 115,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  background: t('buttons.icon.bg', '#ffffff'),
                  border: `1px solid ${t('colors.borderStrong', 'rgba(15,23,42,0.14)')}`,
                  boxShadow: t('buttons.icon.shadow', '0 10px 22px rgba(15,23,42,0.10)'),
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: matchedLen <= 1 ? 'not-allowed' : 'pointer',
                  opacity: matchedLen <= 1 ? 0.5 : 1,
                  zIndex: 3,
                  color: t('colors.textPrimary', '#0f172a'),
                }}
                title="Next candidate"
              >
                ›
              </button>

              <div
                style={{
                  borderRadius: t('card.radiusXl', 34),
                  background: t('dashboard.sectionBgleft', '#E6F4EA'),
                  padding: 18,
                  width: '89%',
                  boxShadow: t('dashboard.sectionShadow', '0 20px 55px rgba(15, 23, 42, 0.14)'),
                }}
              >
                <CCardHeader
                  style={{
                    borderTopLeftRadius: t('card.radiusXl', 30),
                    borderTopRightRadius: t('card.radiusXl', 30),
                    borderBottom: 'none',
                    background: 'transparent',
                    padding: '18px 28px 6px 28px',
                    color: t('colors.textPrimary', '#0f172a'),
                    fontFamily: t('typography.family', t('fonts.heading', t('fonts.body', 'inherit'))),
                  }}
                >
                  <div>
                    <h4 style={tx('cardTitle')}>Matched Candidate Insights</h4>
                  </div>
                </CCardHeader>

                <CCardBody style={{ padding: '6px 2px 2px 2px' }}>
                  <div
                    style={{
                      borderRadius: 22,
                      background: 'rgba(248, 250, 252, 0.55)',
                      border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.08)')}`,
                      padding: 20,
                      overflow: 'hidden',
                    }}
                  >
                    {!activeMatched ? (
                      <div style={tx('meta', { fontWeight: 800 })}>No matched candidates yet.</div>
                    ) : (
                      <div
                        style={{
                          transition: `transform ${SLIDE_MS}ms ease, opacity ${SLIDE_MS}ms ease`,
                          transform:
                            matchedAnim === 'out'
                              ? `translateX(${matchedDir === 'next' ? '-28px' : '28px'})`
                              : 'translateX(0px)',
                          opacity: matchedAnim === 'out' ? 0.35 : 1,
                        }}
                      >
                        <div className="d-flex flex-column flex-md-row" style={{ gap: 16, alignItems: 'stretch' }}>
                          {/* Candidate details */}
                          <div
                            style={{
                              width: 300,
                              background: t('card.bg', '#ffffff'),
                              borderRadius: 18,
                              border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                              boxShadow: t('card.shadowSoft', '0 10px 22px rgba(15,23,42,0.06)'),
                              padding: 18,
                              textAlign: 'center',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              gap: 1,
                              minHeight: 280,
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  width: 100,
                                  height: 100,
                                  borderRadius: '50%',
                                  overflow: 'hidden',
                                  margin: '0 auto',
                                  marginTop: 18,
                                  border: `2px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.08)')}`,
                                  background: t('colors.surface3', '#f1f5f9'),
                                  display: 'grid',
                                  placeItems: 'center',
                                  fontWeight: 900,
                                }}
                              >
                                {activeMatched.profileImg ? (
                                  <img
                                    src={activeMatched.profileImg}
                                    alt={activeMatched.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                ) : (
                                  'C'
                                )}
                              </div>

                              <div
                                style={tx('body', {
                                  marginTop: 12,
                                 
                                 
                                  lineHeight: 1.1,
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'clip',
                                  color: t('colors.textPrimary', '#0f172a'),
                                  fontFamily: t('typography.family', t('fonts.body', 'inherit')),
                                  
                                })}
                                title={activeMatched.name}
                              >
                                {activeMatched.name}
                              </div>
                            </div>

                            <div
                              style={{
                                borderRadius: 14,
                                border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                background: t('card.bg', '#ffffff'),
                                padding: '12px 14px',
                                minHeight: 86,
                                display: 'flex',
                                marginBottom: 8,
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 12,
                              }}
                            >
                              <div style={tx('label', { fontWeight: 900, fontSize: 16, lineHeight: 1 })}>Role</div>
                              <div
                                style={tx('body', {
                                 
                                  lineHeight: 1.1,
                                  textAlign: 'center',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'clip',
                                  maxWidth: '100%',
                                })}
                                title={activeMatched.role}
                              >
                                {activeMatched.role}
                              </div>
                            </div>
                          </div>

                          {/* Work + Education + Location combined */}
                          <div
                            style={{
                              flex: 1,
                              background: t('card.bg', '#ffffff'),
                              borderRadius: 18,
                              border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                              boxShadow: t('card.shadowSoft', '0 10px 22px rgba(15,23,42,0.06)'),
                              padding: 18,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 18,
                              justifyContent: 'center',
                            }}
                          >
                            {/* Work experience row */}
                            <div className="d-flex flex-column flex-md-row" style={{ gap: 14 }}>
                              <div
                                style={{
                                  minWidth: 220,
                                  borderRadius: 14,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  background: t('colors.surface2', '#F8FAFC'),
                                  padding: '12px 14px',
                                  ...tx('sectionTitle', {  textAlign: 'center' }),
                                }}
                              >
                                Work experience
                              </div>

                              <div
                                style={{
                                  flex: 1,
                                  borderRadius: 14,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  background: t('card.bg', '#ffffff'),
                                  padding: 14,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 16,
                                  flexWrap: 'wrap',
                                  minHeight: 60,
                                  ...tx('value'),
                                }}
                              >
                                5 years
                              </div>
                            </div>

                            {/* Education experience row */}
                            <div className="d-flex flex-column flex-md-row" style={{ gap: 14 }}>
                              <div
                                style={{
                                  minWidth: 220,
                                  borderRadius: 14,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  background: t('colors.surface2', '#F8FAFC'),
                                  padding: '12px 14px',
                                  ...tx('sectionTitle', {  textAlign: 'center' }),
                                }}
                              >
                                Education
                              </div>

                              <div
                                style={{
                                  flex: 1,
                                  borderRadius: 14,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  background: t('card.bg', '#ffffff'),
                                  padding: 14,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 16,
                                  flexWrap: 'wrap',
                                  minHeight: 60,
                                  ...tx('value'),
                                }}
                              >
                                Master's Degree
                              </div>
                            </div>

                            {/* ✅ Location row (ONLY ONCE) */}
                            <div className="d-flex flex-column flex-md-row" style={{ gap: 14 }}>
                              <div
                                style={{
                                  minWidth: 220,
                                  borderRadius: 14,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  background: t('colors.surface2', '#F8FAFC'),
                                  padding: '12px 14px',
                                  ...tx('sectionTitle', {  textAlign: 'center' }),
                                }}
                              >
                                Location
                              </div>

                              <div
                                style={{
                                  flex: 1,
                                  borderRadius: 14,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  background: t('card.bg', '#ffffff'),
                                  padding: 14,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 16,
                                  flexWrap: 'wrap',
                                  minHeight: 60,
                                  ...tx('value'),
                                }}
                              >
                                {activeMatched.location || '—'}
                              </div>
                            </div>
                            <CButton
                                    color="primary"
                                    variant="outline"
                                    style={btnPillPrimaryOutline}
                                    onClick={() => navigate(req.path)}

                                    
                                  >
                                    View Profile
                                  </CButton>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* dots */}
                    {matchedLen > 1 && (
                      <div
                        className="d-flex align-items-center justify-content-center"
                        style={{ gap: 8, marginTop: 16 }}
                      >
                        {matchedSlides.map((s, i) => (
                          <span
                            key={s.id || i}
                            style={{
                              fontSize: 20,
                              width: i === matchedIdx ? 18 : 8,
                              height: 8,
                              borderRadius: 999,
                              background:
                                i === matchedIdx
                                  ? t('colors.dotActive', 'rgba(15,23,42,0.70)')
                                  : t('colors.dot', 'rgba(15,23,42,0.18)'),
                              transition: 'all 180ms ease',
                              display: 'inline-block',
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </CCardBody>
              </div>
            </div>
          </CCol>

          {/* ================= RIGHT SIDE (Candidate Profile Analysis Requests) ================= */}
          <CCol md={4}>
            <div
              style={{
                borderRadius: t('card.radiusXl', 34),
                background: t('dashboard.sectionBgright', '#E6F4EA'),
                padding: 18,
                boxShadow: t('dashboard.sectionShadow', '0 20px 55px rgba(15, 23, 42, 0.14)'),
                height: '97%',
                width: '120%',
                marginLeft: -110,
              }}
            >
              <CCard style={{ ...cardStyle, borderRadius: t('card.radiusXl', 30), boxShadow: 'none', height: '100%' }}>
                <CCardHeader style={{ borderBottom: 'none', background: 'transparent', padding: '22px 24px 10px 24px' }}>
                  <h3
                    className="mb-0"
                    style={tx('sectionTitle', {
                    
                      lineHeight: 1.15,
                      color: t('colors.textPrimary', '#0f172a'),
                      fontFamily: t('typography.family', t('fonts.heading', t('fonts.body', 'inherit'))),
                    })}
                  >
                    Candidate Profile & Requests
                  </h3>
                </CCardHeader>

                <CCardBody style={{ padding: '12px 24px 22px 24px' }}>
                  {!activeGroup ? (
                    <div style={tx('meta', { fontWeight: 700 })}>No analysis requests yet.</div>
                  ) : (
                    <div
                      style={{
                        transition: `transform ${SLIDE_MS}ms ease, opacity ${SLIDE_MS}ms ease`,
                        transform:
                          reqAnim === 'out'
                            ? `translateX(${reqDir === 'next' ? '-24px' : '24px'})`
                            : 'translateX(0px)',
                        opacity: reqAnim === 'out' ? 0.35 : 1,
                      }}
                    >
                      {/* Manual arrows + role pill */}
                      <div className="d-flex align-items-center justify-content-center mb-3" style={{ gap: 12 }}>
                        <CButton
                          color="dark"
                          variant="outline"
                          onClick={() => goReq('prev')}
                          disabled={groupsLen <= 1}
                          style={btnOutlineDark}
                          title="Previous role"
                        >
                          ‹
                        </CButton>

                        <div
                          style={tx('body', {
                            borderRadius: 999,
                            background: t('colors.surface', '#f3f4f6'),
                            padding: '12px 18px',
                            border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                            fontWeight: 800,
                         
                            minWidth: '68%',
                            textAlign: 'center',
                            color: t('colors.textPrimary', '#0f172a'),
                          })}
                        >
                          {activeGroup.roleName}
                        </div>

                        <CButton
                          color="dark"
                          variant="outline"
                          onClick={() => goReq('next')}
                          disabled={groupsLen <= 1}
                          style={btnOutlineDark}
                          title="Next role"
                        >
                          ›
                        </CButton>
                      </div>

                      {/* Candidates list */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 721, overflowY: 'auto' }}>
                        {activeGroup.requests.map((req) => {
                          const isPending = req.type === 'pending'
                          const initials = (req.name || 'C')
                            .split(' ')
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((s) => s[0].toUpperCase())
                            .join('')

                          return (
                            <div key={req.id} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                              {/* LEFT CARD: Logo | Name (same row) + Location below */}
                              <div
                                style={{
                                  flex: 1,
                                  background: t('card.bg', '#fff'),
                                  borderRadius: 16,
                                  marginTop: 10,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  padding: '27px 16px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  boxShadow: t('card.shadowSoft', '0 10px 22px rgba(15,23,42,0.06)'),
                                }}
                              >
                                {/* Logo / Image */}
                                <div
                                  style={{
                                    width: 105,
                                    height: 104,
                                    borderRadius: '50%',
                                    overflow: 'hidden',
                                    border: `2px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.08)')}`,
                                    background: t('colors.surface3', '#f1f5f9'),
                                    flexShrink: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 900,
                                    marginLeft: 10,
                                    color: t('colors.textPrimary', '#0f172a'),
                                  }}
                                >
                                  {req.profileImg ? (
                                    <img
                                      src={req.profileImg}
                                      alt={req.name}
                                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                  ) : (
                                    initials
                                  )}
                                </div>

                                {/* Name + Location (stacked) */}
                                <div style={{ marginLeft: 80, minWidth: 0 }}>
                                  {/* Candidate Name */}
                                  <div
                                    style={tx('candidateName', {
                                      marginTop: -14,
                                    
                                      color: t('colors.textPrimary', '#0f172a'),
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      gapbetween: 6,
                                    })}
                                    title={req.name}
                                  >
                                    {req.name}
                                  </div>

                                  {/* Location below name */}
                                  <div
                                    style={tx('meta', {
                                      marginTop: 10,
                                   
                                      color: t('colors.mutedText', 'rgba(15,23,42,0.65)'),
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 6,
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                    })}
                                    title={req.location || ''}
                                  >
                                    <span style={{ fontSize: 13 }}>📍</span>
                                    <span>{req.location || 'CA'}</span>
                                  </div>
                                </div>
                              </div>

                              {/* RIGHT CARD: Score + Button */}
                              <div
                                style={{
                                  width: 170,
                                  background: t('card.bg', '#fff'),
                                  borderRadius: 16,
                                  border: `1px solid ${t('colors.borderSoft', 'rgba(15,23,42,0.10)')}`,
                                  padding: '10px 12px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 10,
                                  boxShadow: t('card.shadowSoft', '0 10px 22px rgba(15,23,42,0.06)'),
                                }}
                              >
                                <CircularScore value={req.lomaScore} blurred={isPending} />

                                {isPending ? (
                                  <CButton color="primary" variant="outline" disabled style={btnPillDisabled}>
                                    Pending Approval
                                  </CButton>
                                ) : (
                                  <CButton
                                    color="primary"
                                    variant="outline"
                                    style={btnPillPrimaryOutline}
                                    onClick={() => navigate(req.path)}

                                    
                                  >
                                    View Profile
                                  </CButton>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      {/* Dots */}
                      {groupsLen > 1 && (
                        <div
                          className="d-flex align-items-center justify-content-center"
                          style={{ gap: 8, marginTop: 16 }}
                        >
                          {groups.map((g, i) => (
                            <span
                              key={g.id || i}
                              style={{
                                width: i === activeIdx ? 18 : 8,
                                height: 8,
                                borderRadius: 999,
                                background:
                                  i === activeIdx
                                    ? t('colors.dotActive', 'rgba(15,23,42,0.70)')
                                    : t('colors.dot', 'rgba(15,23,42,0.18)'),
                                transition: 'all 180ms ease',
                                display: 'inline-block',
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CCardBody>
              </CCard>
            </div>
          </CCol>
        </CRow>
      </div>
    </div>
  )
}

export default Dashboard
