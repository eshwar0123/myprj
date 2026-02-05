import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardHeader,
  CButton,
  CBadge,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CFormCheck,
  CPagination,
  CPaginationItem,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from '@coreui/react'
import { useNavigate, useParams } from 'react-router-dom'

import { apptheme } from '../../../views/theme/colors/apptheme'
import KeywordWheel from '../../../../../shared/components/KeywordWheel'
import api from '../../../../../shared/api/axios'

// ✅ IMPORT your JD file + Behaviour file
import RoleJD from './RoleJD'
import BehaviourQuestions from './BehaviourQuestions'
import speedometerBg from '../../theme/scree.png'

const avatar = (file) =>
  new URL(`../../../assets/images/avatars/${file}`, import.meta.url).href
const resume = (file) => new URL(`../../../assets/resumes/${file}`, import.meta.url).href

/* ---------------- MATCHES ---------------- */
const lomaLevels = ['Strong', 'Intermediate', 'Weak']
const lomaPriority = { Strong: 0, Intermediate: 1, Weak: 2 }



const matches = Array.from({ length: 20 }, (_, i) => {
  const score = lomaLevels[i % 3]
  const fitScore =
    score === 'Strong' ? 78 + (i % 20) : score === 'Intermediate' ? 50 + (i % 22) : 22 + (i % 20)

  return {
    id: i + 1,
    name: `Candidate ${i + 1}`,
    score,
    fitScore,
    jobType: ['Intern', 'Contract', 'Full-time'][i % 3],
    profileImage: avatar(`user${(i % 5) + 1}.jpg`),
    resumePdf: resume(`candidate${(i % 5) + 1}.pdf`),

    email: `candidate${i + 1}@mail.com`,
    phone: `+91 98765 43${String(20 + (i % 70)).padStart(2, '0')}`,
    address: ['Bangalore, India', 'Chennai, India', 'Hyderabad, India', 'Pune, India'][i % 4],
    roleApplied: 'Senior Regulatory Affairs',
    experience: ['6 Years', '7 Years', '8 Years', '9 Years', '10 Years'][i % 5],
    skills: ['Regulatory Strategy', 'eCTD', 'FDA', 'EMA', 'Submissions'],

    strengths:
      score === 'Strong'
        ? ['Strong submissions experience', 'High compliance accuracy', 'Fast stakeholder alignment']
        : score === 'Intermediate'
          ? ['Good documentation', 'Solid regulatory basics', 'Consistent delivery']
          : ['Needs more eCTD depth', 'Lower strategy exposure', 'Slow review cycles'],
    risks:
      score === 'Strong'
        ? ['Minor gap: labeling updates']
        : score === 'Intermediate'
          ? ['Needs stronger FDA submission ownership']
          : ['Limited global submissions', 'Requires training on CTD structure'],
    lastCompany: ['Pfizer', 'Novartis', 'Roche', 'Sanofi', 'GSK'][i % 5],
    noticePeriod: ['Immediate', '15 days', '30 days', '45 days'][i % 4],
    education: ['M.Pharm', 'B.Pharm', 'MSc (Biotech)', 'PharmD'][i % 4],
  }
})

/* ---------------- SHORTLIST ---------------- */
const shortlistedCandidates = [
  {
    id: 1,
    name: 'Candidate 1',
    email: 'candidate1@mail.com',
    phone: '+91 98765 4320',
    address: 'Bangalore, India',
    score: 85,
    profileImage: avatar('user1.jpg'),
    resumePdf: resume('candidate1.pdf'),
    roleApplied: 'Senior Regulatory Affairs',
    experience: '8 Years',
    skills: ['Regulatory Strategy', 'eCTD', 'FDA'],
  },

  {
    id: 3,
    name: 'Candidate 3',
    email: 'candidate3@mail.com',
    phone: '+91 98765 4322',
    address: 'Hyderabad, India',
    score: 62,
    profileImage: avatar('user3.jpg'),
    resumePdf: resume('candidate3.pdf'),
    roleApplied: 'Senior Regulatory Affairs',
    experience: '7 Years',
    skills: ['FDA', 'EMA', 'Submissions'],
  },
  {
    id: 4,
    name: 'Candidate 4',
    email: 'candidate4@mail.com',
    phone: '+91 98765 4323',
    address: 'Pune, India',
    score: 40,
    profileImage: avatar('user4.jpg'),
    resumePdf: resume('candidate4.pdf'),
    roleApplied: 'Senior Regulatory Affairs',
    experience: '6 Years',
    skills: ['Reg Writing', 'Quality', 'CTD'],
  },
  {
    id: 5,
    name: 'Candidate 5',
    email: 'candidate5@mail.com',
    phone: '+91 98765 4324',
    address: 'Coimbatore, India',
    score: 92,
    profileImage: avatar('user5.jpg'),
    resumePdf: resume('candidate5.pdf'),
    roleApplied: 'Senior Regulatory Affairs',
    experience: '10 Years',
    skills: ['Global Submissions', 'eCTD', 'Strategy'],
  },
]

const scoreColor = { Strong: 'success', Intermediate: 'warning', Weak: 'danger' }

/* ======================================================
   Avatar component (image + fallback)
   ====================================================== */
const Avatar = ({ src, size = 50 }) => {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        style={{
          ...apptheme.avatarStyle(size),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto',
          border: 'black 2px solid',
          color: '#7C3AED',
          background: 'rgba(220, 213, 231, 0.12)',
        }}
      >
        👤
      </div>
    )
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        objectFit: 'cover',
        display: 'block',
        margin: '0 auto',
        border: 'black 2px solid',
      }}
    />
  )
}

const Role1Page = () => {
  const navigate = useNavigate()
  const { roleId } = useParams()

  const [filters, setFilters] = useState({ score: [], jobType: [], loma: [] })
  const [shortlistLomaFilter, setShortlistLomaFilter] = useState([])

  // ✅ Pagination
  const PAGE_SIZE = 12
  const [page, setPage] = useState(1)

  // ✅ modal state for left recommended cards
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [selectedCandidate, setSelectedCandidate] = useState(null)

  // 🔹 ROLE INTERNAL SLIDES (0 = description, 1 = wheel)
  const [roleSlideIdx, setRoleSlideIdx] = useState(0)

  // ✅ ROLE SLIDER
  const [roleIdx, setRoleIdx] = useState(0)
  const [rolePhase, setRolePhase] = useState('in')
  const [roleDir, setRoleDir] = useState('next')

  const autoRef = useRef(null)
  const animRef = useRef(null)

  const [recommended, setRecommended] = useState([])
  const [recLoading, setRecLoading] = useState(false)

  useEffect(() => {
    const loadRecommended = async () => {
      if (!roleId) return
      try {
        setRecLoading(true)
        const res = await api.get(`/company/roles/${roleId}/recommended-candidates`)
        setRecommended(res.data?.items || [])
      } catch (e) {
        console.error('recommended candidates load failed', e)
        setRecommended([])
      } finally {
        setRecLoading(false)
      }
    }
  
    loadRecommended()
  }, [roleId])

  const getLomaLevel = (pct) => {
    const v = Number(pct || 0)
    if (v >= 75) return 'Strong'
    if (v >= 25) return 'Intermediate'
    return 'Weak'
  }
  
  const recommendedItems = useMemo(() => {
    return (recommended || []).map((c) => {
      const fit = Number(c.overall_score || 0)
  
      return {
        // IMPORTANT: keep candidate_id (your openCandidateModal expects this)
        candidate_id: c.candidate_id,
  
        // these fields are used in UI + modal
        name: `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Candidate',
        email: c.email,
        phone: c.phone,
        address: c.preferred_location || c.address || '',
  
        jobType: c.preferred_job_type || '',
        roleApplied: c.preferred_role_name || '',
  
        // IMPORTANT: score must be Strong/Intermediate/Weak for your section headings
        score: getLomaLevel(fit),
        fitScore: fit,
  
        profileImage: c.profile_image_url || null,
  
        expectedSalaryMin: c.expected_salary_min,
        expectedSalaryMax: c.expected_salary_max,
      }
    })
  }, [recommended])

  const filteredRecommendedItems = useMemo(() => {
    return (recommendedItems || []).filter((c) => {
      const jobTypeMatch = filters.jobType.length === 0 || filters.jobType.includes(c.jobType)
      const lomaMatch = filters.loma.length === 0 || filters.loma.includes(c.score)
      return jobTypeMatch && lomaMatch
    })
  }, [recommendedItems, filters.jobType, filters.loma])
  

  const [jdOpen, setJdOpen] = useState(false)
  const [behOpen, setBehOpen] = useState(false)

  // ✅ roles from backend
  const [roles, setRoles] = useState([])
  const [rolesLoading, setRolesLoading] = useState(false)
  const [rolesError, setRolesError] = useState('')

  const currentRole = roles?.length ? roles[roleIdx] : null

  // ✅ LOAD ROLES, then select based on URL roleId (if present)
  useEffect(() => {
    const loadRoles = async () => {
      try {
        setRolesLoading(true)
        setRolesError('')
        const res = await api.get('/company/roles')
        const list = res.data?.roles || []
        setRoles(list)

        // ✅ pick role from URL if present, else first role
        if (list.length > 0) {
          const idxFromUrl = roleId ? list.findIndex((r) => String(r.role_id) === String(roleId)) : -1
          const finalIdx = idxFromUrl >= 0 ? idxFromUrl : 0
          setRoleIdx(finalIdx)
          setRoleSlideIdx(0)
        }
      } catch (e) {
        setRolesError(e?.response?.data?.detail || 'Failed to load roles')
      } finally {
        setRolesLoading(false)
      }
    }
    loadRoles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // load once

  // ✅ if user directly changes URL to another roleId, update selection
  useEffect(() => {
    if (!roleId) return
    if (!roles || roles.length === 0) return

    const idx = roles.findIndex((r) => String(r.role_id) === String(roleId))
    if (idx >= 0 && idx !== roleIdx) {
      setRoleIdx(idx)
      setRoleSlideIdx(0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId, roles])

  // ✅ keep URL synced when user switches role (slider)
  useEffect(() => {
    const r = roles?.[roleIdx]
    if (!r?.role_id) return
    if (String(roleId || '') === String(r.role_id)) return
    navigate(`/company/roles/${r.role_id}`, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleIdx, roles])

  const clearAuto = () => {
    if (autoRef.current) clearInterval(autoRef.current)
    autoRef.current = null
  }

  const AUTO_SLIDE_MS = 3000 // 3s

  const startAuto = () => {
    clearAuto()

    autoRef.current = setInterval(() => {
      // ✅ if multiple roles -> slide role
      if (roles.length > 1) {
        slideNextRole()
        return
      }

      // ✅ if only one role -> toggle inside card (Description <-> Behaviour)
      setRoleSlideIdx((s) => (s === 0 ? 1 : 0))
    }, AUTO_SLIDE_MS)
  }



  const OUT_MS = 240
  const ENTER_MS = 340

  const slideToRole = (nextIndex, direction) => {
    if (animRef.current) clearTimeout(animRef.current)

    setRoleDir(direction)
    setRolePhase('out')

    animRef.current = setTimeout(() => {
      // swap content
      setRoleIdx(nextIndex)

      // start new content from opposite side (pre-position)
      setRolePhase('prein')

      // next frame -> animate to center
      requestAnimationFrame(() => {
        setRolePhase('in')
      })
    }, OUT_MS)
  }


  const slideNextRole = () => {
    if (roles.length <= 1) return
    const next = (roleIdx + 1) % roles.length
    slideToRole(next, 'next')
  }

  const slidePrevRole = () => {
    if (roles.length <= 1) return
    const prev = (roleIdx - 1 + roles.length) % roles.length
    slideToRole(prev, 'prev')
  }

  useEffect(() => {
    startAuto()
    return () => {
      clearAuto()
      if (animRef.current) clearTimeout(animRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleIdx, roles.length])

  const toggleFilter = (type, value) => {
    setFilters((prev) => ({
      ...prev,
      [type]: prev[type].includes(value) ? prev[type].filter((v) => v !== value) : [...prev[type], value],
    }))
  }

  const statCard = {
    padding: '10px 12px',
    borderRadius: 12,
    border: '1px solid rgba(15,23,42,0.10)',
    background: 'rgba(248,250,252,0.6)',
  }

  const skillChip = {
    padding: '8px 12px',
    marginTop: 18,
    fontSize: 16,
    fontWeight: 450,
    borderRadius: 12,
    background: 'rgba(202, 243, 189, 0.26)',
    color: 'rgb(37, 49, 153)',
  }

  const chipPill = {
    padding: '6px 10px',
    borderRadius: 999,
    border: `1px solid ${apptheme?.colors?.border || 'rgba(15,23,42,0.12)'}`,
    background: 'rgba(248,250,252,0.85)',
    fontSize: 16,
    fontWeight: 700,
    color: '#0f172a',
  }

  // ✅ SHORTLIST ACTION HANDLERS
  const handleYes = (candidate) => console.log('Approved:', candidate)
  const handleNo = (candidate) => console.log('Rejected:', candidate)
  const handleReject = (candidate) => handleNo(candidate)

  // ✅ View Profile -> Candidate details page
  const handleView = (candidate) => {
    navigate(`/company/candidates/${candidate.id}`, { state: { candidate } })
  }

  const topProfileWrap = {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 18,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(248,250,252,0.70)',
    padding: 14,
  }
  
  const topProfileBg = {
    position: 'absolute',
    inset: 0,
    backgroundImage: `url(${speedometerBg})`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    backgroundSize: '520px auto',
    filter: 'blur(4.5px)',
    opacity: 0.16,
    transform: 'scale(1.03)',
    pointerEvents: 'none',
  }
  
  const avatarCard = {
    width: 250,
    minHeight: 128,
    borderRadius: 16,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(255,255,255,0.92)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
  
  const gaugeCard = {
    flex: 1,
    minHeight: 128,
    borderRadius: 16,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(255,255,255,0.86)',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  }
  
  const gaugeImg = {
    width: '66%',
    maxWidth: 520,
    minWidth: 480,
    opacity: 0.92,
    filter: 'blur(0px)',
    userSelect: 'none',
    pointerEvents: 'none',
  }
  
  const bigLock = {
    position: 'absolute',
    top: 12,
    right: 100,
    width: 286,
    height: 266,
    borderRadius: 999,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(255,255,255,0.95)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 12px 26px rgba(15,23,42,0.12)',
    zIndex: 1,
  }
  
  const lockSvgStyle = { width: 22, height: 22, opacity: 0.9 }
  
  const topBadgesRow = {
    position: 'relative',
    marginTop: 10,
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  }

    // 🔒 Toggle lock (later bind to real logic)
  const isLocked = Boolean(currentRole?.isLocked)


  const topControlsRow = {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
    marginBottom: 12,
  }

  const chipsRow = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  }

  const topGrid = {
    position: 'relative',
    zIndex: 2,
    display: 'grid',
    gridTemplateColumns: '240px 1fr',
    gap: 14,
    alignItems: 'stretch',
  }

  const avatarCard2 = {
    borderRadius: 16,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(255,255,255,0.92)',
    minHeight: 170,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  const gaugeCard2 = {
    borderRadius: 16,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(255,255,255,0.88)',
    minHeight: 170,
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  const gaugeInner = (locked) => ({
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    filter: locked ? 'blur(12px)' : 'none',
    opacity: locked ? 0.22 : 1,
    transform: locked ? 'scale(1.03)' : 'none',
    transition: 'filter 180ms ease, opacity 180ms ease, transform 180ms ease',
  })

  const gaugeImg2 = {
    width: '60%',
    maxWidth: 560,
    minWidth: 420,
    userSelect: 'none',
    pointerEvents: 'none',
  }
  const lockedDisclaimer = {
    marginTop: 12,
    padding: '12px 14px',
    borderRadius: 14,
    border: `1px dashed ${apptheme.colors.border}`,
    background: 'rgba(248,250,252,0.85)',
    fontSize: 14,
    color: '#475569',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
  }
  

  const lockOverlay2 = {
    position: 'absolute',
    inset: 0,
    zIndex: 5,
    display: 'grid',
    placeItems: 'center',
    background: 'rgba(255,255,255,0.35)',
    backdropFilter: 'blur(6px)',
  }

  const bigLockPill2 = {
    width: 140,
    height: 140,
    borderRadius: 999,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(255,255,255,0.92)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 14px 28px rgba(15,23,42,0.18)',
  }

  const lockSvgBig = { width: 44, height: 44, opacity: 0.92 }

  const percentText = {
    position: 'absolute',
    right: 18,
    bottom: 14,
    fontSize: 34,
    fontWeight: 950,
    color: 'rgba(16,185,129,0.95)',
    textShadow: '0 10px 20px rgba(15,23,42,0.14)',
    zIndex: 2,
}

  const getShortlistLomaRange = (score) => {
    if (score >= 75) return '100-75'
    if (score >= 25) return '74-25'
    return '24-0'
  }

  const filteredMatches = useMemo(() => {
    return matches.filter((c) => {
      const jobTypeMatch = filters.jobType.length === 0 || filters.jobType.includes(c.jobType)
      const lomaMatch = filters.loma.length === 0 || filters.loma.includes(c.score)
      return jobTypeMatch && lomaMatch
    })
  }, [filters.jobType, filters.loma])

  const groupedMatches = useMemo(() => {
    const sorted = [...filteredMatches].sort((a, b) => {
      const pa = lomaPriority[a.score] ?? 99
      const pb = lomaPriority[b.score] ?? 99
      if (pa !== pb) return pa - pb
      return (b.fitScore || 0) - (a.fitScore || 0)
    })
    const groups = { Strong: [], Intermediate: [], Weak: [] }
    sorted.forEach((c) => {
      if (!groups[c.score]) groups[c.score] = []
      groups[c.score].push(c)
    })
    return groups
  }, [filteredMatches])

  const orderedMatches = useMemo(() => {
    return [...(groupedMatches.Strong || []), ...(groupedMatches.Intermediate || []), ...(groupedMatches.Weak || [])]
  }, [groupedMatches])

  useEffect(() => setPage(1), [filters])

  const totalPages = Math.max(1, Math.ceil(filteredRecommendedItems.length / PAGE_SIZE))
  const startIdx = (page - 1) * PAGE_SIZE
  const pagedRecommended = filteredRecommendedItems.slice(startIdx, startIdx + PAGE_SIZE)


  const filteredShortlistedCandidates = shortlistedCandidates.filter((c) => {
    if (shortlistLomaFilter.length === 0) return true
    const range = getShortlistLomaRange(c.score)
    return shortlistLomaFilter.includes(range)
  })

  const formatAddress = (a) => {
    if (!a) return ''
    if (typeof a === 'string') return a
    // If it's json/dict from backend
    const parts = [
      a.line1 || a.address1 || a.street,
      a.line2 || a.address2,
      a.city,
      a.state,
      a.zip || a.pincode,
      a.country,
    ].filter(Boolean)
    return parts.join(', ')
  }
  
  const renderEducation = (edu) => {
    if (!Array.isArray(edu) || edu.length === 0) return <div>-</div>
    return (
      <div style={{ display: 'grid', gap: 10 }}>
        {edu.map((e, idx) => (
          <div key={idx} style={{ padding: 12, borderRadius: 12, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(248,250,252,0.65)' }}>
            <div style={{ fontWeight: 900 }}>
              {e.institution_name || e.institutionName || 'Institution'}
            </div>
            <div style={{ marginTop: 6 }}>
              {(e.degree || '-')}{e.specialization ? `, ${e.specialization}` : ''}
            </div>
            <div style={{ marginTop: 6, color: '#64748b' }}>
              {e.university ? `${e.university} • ` : ''}{e.start_year || e.startYear || ''}{(e.end_year || e.endYear) ? ` - ${e.end_year || e.endYear}` : ''}
              {e.grade ? ` • Grade: ${e.grade}` : ''}
            </div>
          </div>
        ))}
      </div>
    )
  }
  
  const renderExperience = (exp) => {
    if (!Array.isArray(exp) || exp.length === 0) return <div>-</div>
    return (
      <div style={{ display: 'grid', gap: 10 }}>
        {exp.map((x, idx) => (
          <div key={idx} style={{ padding: 12, borderRadius: 12, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(248,250,252,0.65)' }}>
            <div style={{ fontWeight: 900 }}>
              {x.role || '-'}{x.company_name ? ` @ ${x.company_name}` : ''}
            </div>
            <div style={{ marginTop: 6, color: '#64748b' }}>
              {x.start_date ? String(x.start_date).slice(0, 10) : ''}{x.end_date ? ` - ${String(x.end_date).slice(0, 10)}` : ''}
              {x.total_years != null ? ` • ${x.total_years} yrs` : ''}
            </div>
            {x.description ? <div style={{ marginTop: 6 }}>{x.description}</div> : null}
          </div>
        ))}
      </div>
    )
  }
  

  const openCandidateModal = async (candidate) => {
    try {
      setDetailsOpen(true)
      setSelectedCandidate(null)
  
      // IMPORTANT: candidate_id must exist in the card item
      const id = candidate.candidate_id || candidate.id
      const res = await api.get(`/company/candidates/${id}`)
  
      const d = res.data || {}
  
      // Map backend -> your modal shape
      setSelectedCandidate({
        candidate_id: d.candidate_id,
        name: `${d.first_name || ''} ${d.last_name || ''}`.trim() || 'Candidate',
        email: d.email || '',
        phone: d.phone || '',
      
        // ✅ address from preferred_location OR temp/permanent JSON
        address:
          d.preferred_location ||
          formatAddress(d.temporary_address) ||
          formatAddress(d.permanent_address) ||
          '',
      
        roleApplied: d.preferred_role_name || '',
        jobType: d.preferred_job_type || '',
        profileImage: d.profile_image_url || null,
      
        // ✅ arrays from backend
        skills: Array.isArray(d.skills) ? d.skills.map((s) => s.skill_name || s) : [],
        languages: Array.isArray(d.languages) ? d.languages.map((l) => l.language_name || l) : [],
        education: Array.isArray(d.education) ? d.education : [],
        experience: Array.isArray(d.experience) ? d.experience : [],
      
        expectedSalaryMin: d.expected_salary_min,
        expectedSalaryMax: d.expected_salary_max,
      
        // keep fitScore from card (already good)
        fitScore: candidate.fitScore,
        score: candidate.score,
      })
      
    } catch (e) {
      console.error('Candidate modal load failed', e)
    }
  }
  
  

  const closeCandidateModal = () => {
    setDetailsOpen(false)
    setSelectedCandidate(null)
  }

  const slideBoxStyle = {
    transition:
      rolePhase === 'out'
        ? `transform ${OUT_MS}ms ease, opacity ${OUT_MS}ms ease`
        : `transform ${ENTER_MS}ms ease, opacity ${ENTER_MS}ms ease`,
    opacity: rolePhase === 'out' ? 0 : rolePhase === 'prein' ? 0 : 1,
    transform:
      rolePhase === 'out'
        ? `translateX(${roleDir === 'next' ? '-22px' : '22px'})`
        : rolePhase === 'prein'
          ? `translateX(${roleDir === 'next' ? '22px' : '-22px'})`
          : 'translateX(0px)',
  }
  

  const sectionHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '8px 10px',
    borderRadius: 12,
    border: `1px solid ${apptheme.colors.border}`,
    background: 'rgba(248,250,252,0.65)',
    marginBottom: 10,
    fontWeight: 900,
  }


  return (
    <>
      

      {/* ✅ OUTER PAGE PADDING */}
      <div style={{ padding: 24 }}>
        <CRow className="g-4 align-items-stretch">
          {/* ================= LEFT SIDE ================= */}
          <CCol xs={12} lg={6}>
            <CCard className="mb-3" style={{ ...apptheme.card.base, minHeight: 360 }}>
              <CCardHeader
                style={{
                  ...apptheme.card.header,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <strong>Role</strong>

                <div style={{ display: 'flex', gap: 10 }}>
                  <CButton size="xl" color="primary" variant="outline" onClick={() => setJdOpen(true)} disabled={!currentRole}>
                    View Job Description
                  </CButton>
                  <CButton size="xl" color="primary" variant="outline" onClick={() => setBehOpen(true)} disabled={!currentRole}>
                    View Behaviour Analysis
                  </CButton>
                </div>
              </CCardHeader>

              <CCardBody>
                <div style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <CButton
                      color="primary"
                      variant="outline"
                      style={{ borderRadius: 14, height: 32, width: 32, padding: 0, marginLeft: -14 }}
                      onClick={() => {
                        slidePrevRole()
                        startAuto()
                      }}
                      title="Previous view"
                    >
                      ‹
                    </CButton>
                  </div>

                  <div style={{ flex: 1, ...slideBoxStyle }}>
                    {roleSlideIdx === 0 ? (
                      <>
                        {/* ✅ PAGE HEADER TITLE = job title */}
                        <div style={{ padding: '18px 24px 0 24px', marginTop: -15, marginLeft: -24 }}>
                          <div style={{ fontSize: 18, fontWeight: 600, }}>
                            {rolesLoading ? 'Loading…' : currentRole?.jobTitle || 'Role'}
                          </div>
                          <div style={{ marginTop: 8, color: '#64748b', fontWeight: 500 }}>
                            {currentRole?.role_id ? `Role ID: ${currentRole.role_id}` : ''}
                          </div>
                          {rolesError ? (
                            <div style={{ marginTop: 8, color: 'crimson', fontWeight: 800 }}>{rolesError}</div>
                          ) : null}
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 8,
                            marginBottom: 14,
                            fontWeight: 400,
                            fontSize: 19,
                            color: '#64748b',
                          }}
                        >
                          {(currentRole?.primarySkills || []).map((s) => (
                            <CBadge key={s} style={{ ...skillChip }}>
                              {s}
                            </CBadge>
                          ))}
                          {(!currentRole?.primarySkills || currentRole.primarySkills.length === 0) && !rolesLoading && (
                            <span style={{ fontWeight: 700, color: '#94a3b8' }}>No primary skills</span>
                          )}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 45 }}>
                          <div style={statCard}>
                            <div style={apptheme.card.statLabel}>Experience</div>
                            <div style={apptheme.card.statValue}>
                              {currentRole ? `${currentRole.minExp ?? '-'}–${currentRole.maxExp ?? '-'} Years` : '-'}
                            </div>
                          </div>

                          <div style={statCard}>
                            <div style={apptheme.card.statLabel}>Job Type</div>
                            <div style={apptheme.card.statValue}>{currentRole?.employmentType || '-'}</div>
                          </div>

                          <div style={statCard}>
                            <div style={apptheme.card.statLabel}>Salary</div>
                            <div style={apptheme.card.statValue}>
                              {currentRole
                                ? `${currentRole.salaryMin ?? '-'}–${currentRole.salaryMax ?? '-'} ${currentRole.currency || ''}`
                                : '-'}
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={apptheme.card.statLabel}>Behaviour Snapshot</div>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                          <div style={{ transform: 'scale(1.25)', transformOrigin: 'center' }}>
                            <KeywordWheel compact />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <CButton
                      color="primary"
                      variant="outline"
                      style={{ borderRadius: 14, height: 32, width: 32, padding: 0, marginRight: -14 }}
                      onClick={() => {
                        slideNextRole()
                        startAuto()
                      }}
                      title="Next view"
                    >
                      ›
                    </CButton>
                  </div>
                </div>

                {/* OPTIONAL: role switching buttons */}
                {roles.length > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                    <CButton size="sm" variant="outline" onClick={slidePrevRole}>
                      Prev Role
                    </CButton>
                    <CButton size="sm" variant="outline" onClick={slideNextRole}>
                      Next Role
                    </CButton>
                  </div>
                )}
              </CCardBody>
            </CCard>

            {/* ================= Recommended candidates ================= */}
            <CCard style={apptheme.card.base}>
              <CCardHeader style={apptheme.card.header}>
                <strong>Recommended candidates</strong>
              </CCardHeader>

              <CCardBody>
                <CDropdown className="mb-2" closeOnSelect={false}>
                  <CDropdownToggle size="sm">Filters</CDropdownToggle>

                  <CDropdownMenu
                    style={{
                      padding: 10,
                      width: 220,
                      maxHeight: 220,
                      overflowY: 'auto',
                      borderRadius: 12,
                      border: `1px solid ${apptheme.colors.border}`,
                      boxShadow: apptheme.colors.shadow,
                    }}
                  >
                    <strong>Job Type</strong>
                    {['Intern', 'Contract', 'Full-time'].map((j) => (
                      <CFormCheck key={j} label={j} checked={filters.jobType.includes(j)} onChange={() => toggleFilter('jobType', j)} />
                    ))}

                    <hr />

                    <strong>LOMA Level</strong>
                    {['Strong', 'Intermediate', 'Weak'].map((l) => (
                      <CFormCheck key={l} label={l} checked={filters.loma.includes(l)} onChange={() => toggleFilter('loma', l)} />
                    ))}
                  </CDropdownMenu>
                </CDropdown>

                <div style={{ maxHeight: 600, overflowY: 'auto', paddingRight: 6 }}>
                  <CRow>
                    {(() => {
                      const pageItems = pagedRecommended


                      const headers = new Set(pageItems.map((x) => x.score))

                      const renderItems = (label) =>
                        pageItems
                          .filter((x) => x.score === label)
                          .map((c) => (
                            <CCol md={4} key={c.candidate_id || c.id}>

                              <CCard
                                style={{ ...apptheme.card.base, cursor: 'pointer' }}
                                onClick={(e) => {
                                  e.preventDefault()
                                  openCandidateModal(c)
                                }}
                              >

                                <CCardBody className="text-center">
                                  <Avatar src={c.profileImage} size={64} />
                                  <div style={{ marginTop: 8 }}>
                                    <strong>{c.name}</strong>
                                  </div>
                                  <div style={{ marginTop: 6, display: 'flex', justifyContent: 'center', gap: 8 }}>
                                    <CBadge color={scoreColor[c.score]}>{c.score}</CBadge>
                                  </div>
                                  <p className="mt-2">{c.jobType}</p>
                                  <div className="d-flex justify-content-center gap-2">
                                    <CButton
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        handleYes(c)
                                      }}
                                      style={{ backgroundColor: 'rgb(96, 189, 108)', borderColor: 'rgb(96, 189, 108)', color: 'black' }}
                                    >
                                      Yes
                                    </CButton>
                                    <CButton
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        handleNo(c)
                                      }}
                                      style={{ backgroundColor: 'rgba(218, 39, 39, 0.83)', borderColor: 'rgb(189, 96, 96)', color: 'black' }}
                                    >
                                      No
                                    </CButton>
                                  </div>
                                </CCardBody>
                              </CCard>
                            </CCol>
                          ))

                      return (
                        <>
                          {headers.has('Strong') && (
                            <CCol xs={12} className="mb-2">
                              <div style={sectionHeaderStyle}>
                                <span>Strong Match</span>
                              </div>
                            </CCol>
                          )}
                          {renderItems('Strong')}

                          {headers.has('Intermediate') && (
                            <CCol xs={12} className="mb-2 mt-1">
                              <div style={sectionHeaderStyle}>
                                <span>Intermediate Match</span>
                              </div>
                            </CCol>
                          )}
                          {renderItems('Intermediate')}

                          {headers.has('Weak') && (
                            <CCol xs={12} className="mb-2 mt-1">
                              <div style={sectionHeaderStyle}>
                                <span>Weak Match</span>
                              </div>
                            </CCol>
                          )}
                          {renderItems('Weak')}
                        </>
                      )
                    })()}
                  </CRow>
                </div>

                <div className="d-flex justify-content-center mt-3">
                  <CPagination align="center" aria-label="Recommended pages">
                    <CPaginationItem disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                      Prev
                    </CPaginationItem>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <CPaginationItem key={p} active={p === page} onClick={() => setPage(p)} style={{ cursor: 'pointer' }}>
                        {p}
                      </CPaginationItem>
                    ))}

                    <CPaginationItem disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                      Next
                    </CPaginationItem>
                  </CPagination>
                </div>
              </CCardBody>
            </CCard>
          </CCol>

          {/* ================= RIGHT SIDE ================= */}
          <CCol xs={12} lg={6}>
            <CCard style={{ ...apptheme.card.base, height: '100%' }}>
              <CCardHeader style={apptheme.card.header}>
                <strong>Approved Matches</strong>
              </CCardHeader>

              <CCardBody style={{ overflowY: 'auto' }}>
                <CDropdown className="mb-3" closeOnSelect={false}>
                  <CDropdownToggle size="sm">LOMA Filter</CDropdownToggle>

                  <CDropdownMenu
                    style={{
                      padding: 10,
                      width: 200,
                      borderRadius: 12,
                      border: `1px solid ${apptheme.colors.border}`,
                      boxShadow: apptheme.colors.shadow,
                    }}
                  >
                    {['100-75', '74-25', '24-0'].map((range) => (
                      <CFormCheck
                        key={range}
                        label={range}
                        checked={shortlistLomaFilter.includes(range)}
                        onChange={() => {
                          setShortlistLomaFilter((prev) => (prev.includes(range) ? prev.filter((r) => r !== range) : [...prev, range]))
                        }}
                      />
                    ))}
                  </CDropdownMenu>
                </CDropdown>

                <div style={{ maxHeight: 1010, overflowY: 'auto', paddingRight: 6 }}>
                  {filteredShortlistedCandidates.map((c) => (
                    <CCard
                      key={c.candidate_id}

                      className="mb-3"
                      style={{
                        ...apptheme.card.base,
                        cursor: 'pointer',
                      }}
                      onClick={() => handleView(c)}
                    >
                      <CCardBody className="d-flex gap-3 align-items-center">
                        <div style={{ width: 120, textAlign: 'center' }}>
                          <Avatar src={c.profileImage} size={64}  />
                          <div style={{ marginTop: 8 }}>
                            <strong>{c.name}</strong>
                          </div>

                          <div style={apptheme.ringStyle(c.score)}>
                            <div style={apptheme.ringInnerStyle(38)}>{c.score}%</div>
                          </div>
                        </div>

                        <div style={{ marginLeft: '70px', flexGrow: 1 }}>
                          <p>
                            <strong>Email:</strong> {c.email}
                          </p>
                          <p>
                            <strong>Phone:</strong> {c.phone}
                          </p>
                          <p>
                            <strong>Location:</strong> {c.address}
                          </p>
                        </div>

                        <CCol md={4} className="d-flex justify-content-end">
                          <div style={{ width: '100%', marginRight: '25px' }}>
                            <div className="d-flex mb-2" style={{ gap: '8px' }}>
                              <CButton
                                className="flex-fill"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleYes(c)
                                }}
                                style={{
                                  backgroundColor: 'rgb(96, 189, 108)',
                                  borderColor: 'rgb(96, 189, 108)',
                                  color: 'black',
                                  height: '44px',
                                  fontWeight: 600,
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgb(2, 128, 21)'
                                  e.currentTarget.style.borderColor = 'rgb(2, 128, 21)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgb(96, 189, 108)'
                                  e.currentTarget.style.borderColor = 'rgb(96, 189, 108)'
                                }}
                              >
                                Shortlist
                              </CButton>

                              <CButton
                                className="flex-fill"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleReject(c)
                                }}
                                style={{
                                  backgroundColor: 'rgba(218, 39, 39, 0.83)',
                                  borderColor: 'rgb(189, 96, 96)',
                                  color: 'black',
                                  height: '44px',
                                  fontWeight: 600,
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgb(145, 2, 2)'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(218, 39, 39, 0.83)'
                                }}
                              >
                                Reject
                              </CButton>
                            </div>

                            <CButton
                              color="primary"
                              variant="outline"
                              className="w-100"
                              style={{ height: '44px' }}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleView(c)
                              }}
                            >
                              View Score Report
                            </CButton>
                          </div>
                        </CCol>
                      </CCardBody>
                    </CCard>
                  ))}
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </div>

      {/* JOB DESCRIPTION MODAL */}
      <CModal alignment="center" size="lg" visible={jdOpen} onClose={() => setJdOpen(false)}>
        <CModalHeader onClose={() => setJdOpen(false)}>
          <CModalTitle>Job Description</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <RoleJD role={currentRole} />
        </CModalBody>
        <CModalFooter>
          <CButton color="primary" variant="outline" onClick={() => setJdOpen(false)}>
            Close
          </CButton>
        </CModalFooter>
      </CModal>

      {/* BEHAVIOUR ANALYSIS MODAL */}
      <CModal alignment="center" size="lg" visible={behOpen} onClose={() => setBehOpen(false)}>
        <CModalHeader onClose={() => setBehOpen(false)}>
          <CModalTitle>Behaviour Analysis</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <BehaviourQuestions roleId={currentRole?.role_id || currentRole?.roleId} roleName={currentRole?.jobTitle} />
        </CModalBody>
        <CModalFooter>
          <CButton color="primary" variant="outline" onClick={() => setBehOpen(false)}>
            Close
          </CButton>
        </CModalFooter>
      </CModal>

      {/* ================= CENTER MODAL (RESULT-LIKE DETAILS) ================= */}
      <CModal alignment="center" size="lg" visible={detailsOpen} onClose={closeCandidateModal}>
        <CModalHeader onClose={closeCandidateModal}>
          <CModalTitle>Candidate Details</CModalTitle>
        </CModalHeader>

        <CModalBody style={{ maxHeight: '80vh', overflowY: 'auto' }}>
          {selectedCandidate ? (
            <div>
              {/* TOP SUMMARY */}
              {/* TOP SUMMARY (UPDATED: avatar left, lock right, blurred speedometer bg) */}
              <div style={topProfileWrap}>
                

                {/* ✅ CONTROLS ON TOP */}
                <div style={topControlsRow}>
                  <div style={chipsRow}>
                    <CBadge color="info" style={{ borderRadius: 999, padding: '6px 10px' }}>
                      {selectedCandidate.roleApplied || 'Role'}
                    </CBadge>

                    <CBadge color={scoreColor[selectedCandidate.score]} style={{ borderRadius: 999, padding: '6px 10px' }}>
                      {selectedCandidate.score}
                    </CBadge>

                    <CBadge color="secondary" style={{ borderRadius: 999, padding: '6px 10px' }}>
                      {selectedCandidate.jobType}
                    </CBadge>

                    
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <CButton
                      color="success"
                      onClick={() => handleYes(selectedCandidate)}
                      style={{ borderRadius: 12, color: 'black', fontWeight: 800 }}
                    >
                      Yes
                    </CButton>

                    <CButton
                      color="danger"
                      onClick={() => handleNo(selectedCandidate)}
                      style={{ borderRadius: 12, color: 'black', fontWeight: 800 }}
                    >
                      No
                    </CButton>
                  </div>
                </div>

                {/* ✅ 2 SEPARATE CARDS */}
                <div style={topGrid}>
                  {/* 🔒 LOCKED DISCLAIMER */}


                  {/* LEFT: AVATAR CARD */}
                  <div style={avatarCard2}>
                    <img
                      src={selectedCandidate.profileImage}
                     
                      alt=""
                      style={{
                        width: 104,
                        height: 104,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: `3px solid ${apptheme.colors.border}`,
                        background: '#fff',
                      }}
                    />
                  </div>

                  {/* RIGHT: GAUGE IMAGE CARD */}
                  <div style={gaugeCard2}>
                    {/* image (blurred when locked) */}
                    <div style={gaugeInner(isLocked)}>
                      <img src={speedometerBg} alt="Score" style={gaugeImg2} />
                    </div>

                    {/* overlay lock (hides image) */}
                    {isLocked && (
                      <div style={lockOverlay2}>
                        <div style={bigLockPill2} title="Locked">
                          <svg viewBox="0 0 24 24" fill="none" style={lockSvgBig}>
                            <path
                              d="M7 10V8.5C7 5.462 9.462 3 12.5 3C15.538 3 18 5.462 18 8.5V10"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                            <path
                              d="M6.5 10H18.5C19.328 10 20 10.672 20 11.5V19C20 19.828 19.328 20.5 18.5 20.5H6.5C5.672 20.5 5 19.828 5 19V11.5C5 10.672 5.672 10 6.5 10Z"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinejoin="round"
                            />
                            <path d="M12.5 14V16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                          </svg>
                        </div>
                      </div>
                    )}

                    {/* percent */}
                    <div style={percentText}>{selectedCandidate.fitScore}%</div>
                  </div>
                </div>

                {isLocked && (
                    <div style={lockedDisclaimer}>
                      <span style={{ fontSize: 20 }}>🔒</span>
                      <div style={{ fontSize: 20, fontWeight: 500 }}>
                        <strong>Score locked.</strong>
                        <div style={{ marginTop: 4, fontSize: 18, fontWeight: 400 }}>
                          Select <strong>Yes</strong> to send a request to the candidate to confirm and unlock the full score.
                        </div>
                      </div>
                    </div>
                  )}
              </div>




              {/* DETAILS GRID */}
              {/* RESUME-LIKE DETAILS ORDER */}
              <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr', gap: 12, fontSize: 18 }}>
                {/* Name */}
                <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(255,255,255,0.85)' }}>
                  <div style={{ fontWeight: 900, marginBottom: 6 }}>Name</div>
                  <div style={{ fontSize: 18, fontWeight: 400 }}>{selectedCandidate.name}</div>
                </div>

                {/* Contact */}
                <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(255,255,255,0.85)' }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Contact</div>
                  <div style={{ marginBottom: 6 }}><strong>Email:</strong> {selectedCandidate.email}</div>
                  <div style={{ marginBottom: 6 }}><strong>Phone:</strong> {selectedCandidate.phone}</div>
                </div>

                {/* Address */}
                <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(255,255,255,0.85)' }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Address</div>
                  <div><strong>Location:</strong> {selectedCandidate.address}</div>
                </div>

                {/* Education */}
                <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(255,255,255,0.85)' }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Education</div>
                  {renderEducation(selectedCandidate.education)}

                </div>

                {/* Experience */}
                <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(255,255,255,0.85)' }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Experience</div>
                  {renderExperience(selectedCandidate.experience)}

                  <div style={{ marginTop: 6 }}><strong>Last company:</strong> {selectedCandidate.lastCompany || '-'}</div>
                  <div style={{ marginTop: 6 }}><strong>Notice:</strong> {selectedCandidate.noticePeriod || '-'}</div>
                </div>

                {/* Skills */}
                <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(255,255,255,0.85)' }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 18 }}>
                    {(selectedCandidate.skills || []).map((s) => (
                      <span key={s} style={chipPill}>{s}</span>
                    ))}
                    {(!selectedCandidate.skills || selectedCandidate.skills.length === 0) && <span>-</span>}
                  </div>
                </div>

                {/* Strengths */}
                <div style={{ padding: 14, borderRadius: 16, border: `1px solid ${apptheme.colors.border}`, background: 'rgba(255,255,255,0.85)' }}>
                  <div style={{ fontWeight: 900, marginBottom: 10 }}>Strengths</div>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>
                    {(selectedCandidate.strengths || []).map((x, idx) => (
                      <li key={idx} style={{ marginBottom: 6 }}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>


              
            </div>
          ) : null}
        </CModalBody>

        <CModalFooter>
          <CButton color="primary" variant="outline" onClick={closeCandidateModal}>
            Close
          </CButton>
        </CModalFooter>
      </CModal>


    </>
  )
}

export default Role1Page
