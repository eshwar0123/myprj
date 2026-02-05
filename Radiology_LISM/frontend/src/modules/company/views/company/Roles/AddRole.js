import React, { useEffect, useMemo, useState } from 'react'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from '@coreui/react'

import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CForm,
  CFormInput,
  CFormTextarea,
  CFormSelect,
  CFormLabel,
  CButton,
  CAlert,
} from '@coreui/react'

import { useNavigate, useLocation } from 'react-router-dom'

import useAutoDismissAlert from 'src/shared/hooks/useAutoDismissAlert'
import { apptheme } from './../../theme/colors/apptheme'
import api from '../../../../../shared/api/axios'

/* ======================
   DEFAULT ROLE (EMPTY)
====================== */
const defaultRole = {
  jobTitle: '',
  department: '',
  roleLevel: '',
  employmentType: '',
  workMode: '',
  location: '',

  summary: '',
  responsibilities: '',
  requirements: '',

  primarySkills: '',
  secondarySkills: '',

  education: '',

  minExp: '',
  maxExp: '',

  openings: '1',
  urgency: '',
  expectedJoining: '',

  salaryMin: '',
  salaryMax: '',
  currency: 'INR',
  negotiable: false,

  status: 'Draft', // Draft | Published
}

/* ======================
   SMALL UI HELPERS
====================== */
const pageWrap = { padding: '24px 24px 32px 24px' }

const cardStyle = {
  borderRadius: 28,
  border: 'none',
  background: '#ffffff',
  boxShadow: '0 18px 45px rgba(15, 23, 42, 0.12)',
}

const sectionBox = {
  borderRadius: 18,
  background: '#F8FAFC',
  border: '1px solid rgba(15,23,42,0.08)',
  padding: 16,
}

const pill = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  borderRadius: 999,
  padding: '8px 12px',
  border: '1px solid rgba(15,23,42,0.10)',
  background: '#ffffff',
  fontWeight: 800,
  fontSize: 13,
}

const LS_ROLE_DRAFT = 'company_role_draft_v2' // local-only draft for the wizard
const SESSION_KEY = 'add_role_active_v1'      // session flag to detect refresh/new tab

const AddRole = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState(defaultRole)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)

  // job titles dropdown (DB)
  const [jobTitles, setJobTitles] = useState([])
  const [selectedJobId, setSelectedJobId] = useState('')
  const [selectedRoleCode, setSelectedRoleCode] = useState(null)

  const [jtLoading, setJtLoading] = useState(false)
  const [jtError, setJtError] = useState('')

  // modal (local-only save draft confirm)
  const [showSaveModal, setShowSaveModal] = useState(false)

  useMemo(() => String(form.jobTitle || '').length, [form.jobTitle])
  useAutoDismissAlert(msg, setMsg, 3000)

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  // ✅ Refresh/new-tab rule:
  // - First time this tab opens AddRole (fresh load / refresh): clear old draft
  // - SPA navigation in same tab: keep draft
  useEffect(() => {
    if (!sessionStorage.getItem(SESSION_KEY)) {
      localStorage.removeItem(LS_ROLE_DRAFT)
    }
    sessionStorage.setItem(SESSION_KEY, '1')
  }, [])

  // ✅ After Completed from questionnaire modal:
  // RoleBehaviouralQuestionnaire should navigate back with:
  // navigate('/company/roles/add', { state: { reset: true } })
  useEffect(() => {
    if (location?.state?.reset === true) {
      localStorage.removeItem(LS_ROLE_DRAFT)
      sessionStorage.removeItem(SESSION_KEY)

      setForm({
        ...defaultRole,
        salaryMin: '',
        salaryMax: '',
        currency: 'INR',
        negotiable: false,
        status: 'Draft',
      })
      setSelectedJobId('')
      setSelectedRoleCode(null)

      // clear router state so it doesn't re-trigger on refresh/back
      navigate(location.pathname, { replace: true, state: {} })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.state?.reset])

  const validate = () => {
    const required = [
      ['jobTitle', 'Job Title'],
      ['department', 'Department'],
      ['employmentType', 'Employment Type'],
      ['workMode', 'Work Mode'],
      ['location', 'Location'],
      ['summary', 'Role Summary'],
      ['responsibilities', 'Responsibilities'],
      ['requirements', 'Requirements'],
      ['minExp', 'Min Experience'],
      ['maxExp', 'Max Experience'],
    ]

    for (const [k, label] of required) {
      if (!String(form[k] || '').trim()) return `${label} is required`
    }

    const min = Number(form.minExp)
    const max = Number(form.maxExp)
    if (Number.isNaN(min) || Number.isNaN(max) || min < 0 || max < 0) {
      return 'Experience must be valid numbers'
    }
    if (min > max) return 'Min Experience cannot be greater than Max Experience'

    // ensure jobId exists (because questionnaire depends on it)
    if (!String(selectedJobId || '').trim()) return 'Please select a Job Title'
    // ensure role_code exists for this title
    if (selectedRoleCode == null) return 'Selected Job Title has no role code. Please set role_code in job_titles.'

    return ''
  }

  const buildRolePayload = () => {
    const primarySkills = String(form.primarySkills || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const secondarySkills = String(form.secondarySkills || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    return {
      jobTitle: form.jobTitle,
      roleCode: Number(selectedRoleCode), // ✅ IMPORTANT (matches candidate role_code)

      department: form.department,
      roleLevel: form.roleLevel,
      employmentType: form.employmentType,
      workMode: form.workMode,
      location: form.location,

      summary: form.summary,
      responsibilities: form.responsibilities,
      requirements: form.requirements,

      experience: { minYears: Number(form.minExp), maxYears: Number(form.maxExp) },
      skills: { primary: primarySkills, secondary: secondarySkills },
      education: form.education,

      openings: Number(form.openings || 1),
      urgency: form.urgency,
      expectedJoining: form.expectedJoining,

      salary: {
        min: form.salaryMin,
        max: form.salaryMax,
        currency: form.currency,
        negotiable: Boolean(form.negotiable),
      },

      status: 'Draft',
    }
  }

  // Load job titles from DB
  useEffect(() => {
    const load = async () => {
      try {
        setJtLoading(true)
        setJtError('')
        const jtRes = await api.get('/company/job-titles')
        const items = jtRes.data?.items || []
        setJobTitles(items)

        // if form.jobTitle already exists (draft), auto pick id + role_code
        const picked = items.find((x) => x.title === form.jobTitle)
        if (picked) {
          setSelectedJobId(String(picked.job_id))
          setSelectedRoleCode(picked.role_code ?? null)
        } else {
          setSelectedJobId('')
          setSelectedRoleCode(null)
        }
      } catch (e) {
        setJtError('Unable to load Job Titles. Please try again.')
      } finally {
        setJtLoading(false)
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load local draft if exists (within same tab session)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_ROLE_DRAFT)
      if (!raw) return
      const saved = JSON.parse(raw)
      if (saved?.form) setForm((p) => ({ ...p, ...saved.form }))
      if (saved?.jobId) setSelectedJobId(String(saved.jobId))
      if (typeof saved?.roleCode !== 'undefined') setSelectedRoleCode(saved.roleCode ?? null)
    } catch {
      // ignore
    }
  }, [])

  const saveDraftLocal = () => {
    const payload = buildRolePayload()
    localStorage.setItem(
      LS_ROLE_DRAFT,
      JSON.stringify({
        form,
        jobId: selectedJobId,
        rolePayload: payload,
        roleCode: Number(selectedRoleCode),
        savedAt: new Date().toISOString(),
      })
    )
    setMsg({ type: 'success', text: 'Draft saved locally. Backend save will happen only after Completed.' })
  }

  const goNextNoBackendSave = () => {
    const err = validate()
    if (err) {
      setMsg({ type: 'danger', text: err })
      return
    }

    const rolePayload = buildRolePayload()

    localStorage.setItem(
      LS_ROLE_DRAFT,
      JSON.stringify({
        form,
        jobId: selectedJobId,
        rolePayload,
        roleCode: Number(selectedRoleCode),
        savedAt: new Date().toISOString(),
      })
    )

    navigate('/company/roles/RoleBehaviouralQuestionnaire', {
      state: {
        jobId: selectedJobId,
        roleDraft: rolePayload,
        roleForm: form,
      },
    })
  }

  const onJobTitleChange = (e) => {
    const jobId = String(e.target.value || '')
    setSelectedJobId(jobId)

    const jt = jobTitles.find((x) => String(x.job_id) === jobId)
    setField('jobTitle', jt?.title || '')
    setSelectedRoleCode(jt?.role_code ?? null)
  }

  return (
    <div style={pageWrap}>
      <CCard style={cardStyle}>
        <CCardHeader
          style={{
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            background: 'transparent',
            borderBottom: '1px solid rgba(15,23,42,0.06)',
            padding: '18px 22px',
          }}
        >
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
            <div>
              <div style={apptheme.tx('companyPageTitle')}>Add Role</div>
              <div style={apptheme.tx('companyPageSub')}>
                Fill the role details and continue to Behavioural Questionnaire. Final save happens only after Completed.
              </div>

              <div className="mt-2 d-flex flex-wrap" style={{ gap: 10 }}>
                <span style={pill}>
                  Status: <span style={apptheme.tx('companyPageSub')}>{form.status}</span>
                </span>
              </div>
            </div>
          </div>

          {msg.text && (
            <div className="mt-3">
              <CAlert color={msg.type}>{msg.text}</CAlert>
            </div>
          )}
        </CCardHeader>

        <CCardBody style={{ padding: 22 }}>
          <CForm>
            <CRow className="g-4">
              {/* ================= BASIC INFO ================= */}
              <CCol md={12}>
                <div style={sectionBox}>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div style={apptheme.tx('companySectionTitle')}>Basic Role Info</div>
                  </div>

                  <CRow className="g-3">
                    <CCol md={6}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Job Title *</CFormLabel>

                      {/* ✅ ONE DROPDOWN ONLY */}
                      <CFormSelect
                        value={selectedJobId || ''}
                        disabled={jtLoading}
                        onChange={onJobTitleChange}
                      >
                        <option value="">{jtLoading ? 'Loading...' : 'Select Job Title'}</option>
                        {jobTitles.map((jt) => (
                          <option key={jt.job_id} value={jt.job_id}>
                            {jt.title}{jt.role_code ? ` - ${jt.role_code}` : ''}
                          </option>
                        ))}
                      </CFormSelect>

                      {jtError && <div style={{ color: 'crimson', fontSize: 12, marginTop: 6 }}>{jtError}</div>}
                    </CCol>

                    <CCol md={6}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Department *</CFormLabel>
                      <CFormInput
                        value={form.department}
                        onChange={(e) => setField('department', e.target.value)}
                        placeholder="e.g. Regulatory Affairs"
                      />
                    </CCol>

                    <CCol md={4}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Role Level</CFormLabel>
                      <CFormSelect value={form.roleLevel} onChange={(e) => setField('roleLevel', e.target.value)}>
                        <option value="">Select</option>
                        <option value="Junior">Junior</option>
                        <option value="Mid">Mid</option>
                        <option value="Senior">Senior</option>
                        <option value="Lead">Lead</option>
                      </CFormSelect>
                    </CCol>

                    <CCol md={4}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Employment Type *</CFormLabel>
                      <CFormSelect value={form.employmentType} onChange={(e) => setField('employmentType', e.target.value)}>
                        <option value="">Select</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                      </CFormSelect>
                    </CCol>

                    <CCol md={4}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Work Mode *</CFormLabel>
                      <CFormSelect value={form.workMode} onChange={(e) => setField('workMode', e.target.value)}>
                        <option value="">Select</option>
                        <option value="On-site">On-site</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="Remote">Remote</option>
                      </CFormSelect>
                    </CCol>

                    <CCol md={6}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Location *</CFormLabel>
                      <CFormInput
                        value={form.location}
                        onChange={(e) => setField('location', e.target.value)}
                        placeholder="City, Country or Remote"
                      />
                    </CCol>

                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Openings</CFormLabel>
                      <CFormInput
                        type="number"
                        min={1}
                        value={form.openings}
                        onChange={(e) => setField('openings', e.target.value)}
                      />
                    </CCol>

                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Urgency</CFormLabel>
                      <CFormSelect value={form.urgency} onChange={(e) => setField('urgency', e.target.value)}>
                        <option value="">Select</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </CFormSelect>
                    </CCol>

                    <CCol md={12}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Expected Joining</CFormLabel>
                      <CFormInput
                        value={form.expectedJoining}
                        onChange={(e) => setField('expectedJoining', e.target.value)}
                        placeholder="e.g. Immediate / 30–60 days"
                      />
                    </CCol>
                  </CRow>
                </div>
              </CCol>

              {/* ================= DESCRIPTION ================= */}
              <CCol md={12}>
                <div style={sectionBox}>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div style={{ fontWeight: 800, fontSize: 18 }}>Job Description</div>
                  </div>

                  <CRow className="g-3">
                    <CCol md={12}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Role Summary *</CFormLabel>
                      <CFormTextarea
                        rows={3}
                        value={form.summary}
                        onChange={(e) => setField('summary', e.target.value)}
                        placeholder="2–3 lines summary"
                      />
                    </CCol>

                    <CCol md={6}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Responsibilities *</CFormLabel>
                      <CFormTextarea
                        rows={10}
                        value={form.responsibilities}
                        onChange={(e) => setField('responsibilities', e.target.value)}
                        placeholder="Responsibilities / day-to-day tasks"
                      />
                    </CCol>

                    <CCol md={6}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Requirements *</CFormLabel>
                      <CFormTextarea
                        rows={10}
                        value={form.requirements}
                        onChange={(e) => setField('requirements', e.target.value)}
                        placeholder="Required experience / qualifications"
                      />
                    </CCol>
                  </CRow>
                </div>
              </CCol>

              {/* ================= EXPERIENCE & SKILLS ================= */}
              <CCol md={12}>
                <div style={sectionBox}>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div style={{ fontWeight: 800, fontSize: 18 }}>Experience & Skills</div>
                  </div>

                  <CRow className="g-3">
                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Min Experience (years) *</CFormLabel>
                      <CFormInput
                        type="number"
                        min={0}
                        value={form.minExp}
                        onChange={(e) => setField('minExp', e.target.value)}
                      />
                    </CCol>

                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Max Experience (years) *</CFormLabel>
                      <CFormInput
                        type="number"
                        min={0}
                        value={form.maxExp}
                        onChange={(e) => setField('maxExp', e.target.value)}
                      />
                    </CCol>

                    <CCol md={6}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Education</CFormLabel>
                      <CFormInput
                        value={form.education}
                        onChange={(e) => setField('education', e.target.value)}
                        placeholder="Education requirement"
                      />
                    </CCol>

                    <CCol md={12}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Primary Skills (comma separated) *</CFormLabel>
                      <CFormTextarea
                        rows={2}
                        value={form.primarySkills}
                        onChange={(e) => setField('primarySkills', e.target.value)}
                        placeholder="e.g. Regulatory Strategy, CTD/eCTD, FDA, EMA"
                      />
                    </CCol>

                    <CCol md={12}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Secondary Skills (comma separated)</CFormLabel>
                      <CFormTextarea
                        rows={2}
                        value={form.secondarySkills}
                        onChange={(e) => setField('secondarySkills', e.target.value)}
                        placeholder="Nice-to-have skills"
                      />
                    </CCol>
                  </CRow>
                </div>
              </CCol>

              {/* ================= COMPENSATION ================= */}
              <CCol md={12}>
                <div style={sectionBox}>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div style={{ fontWeight: 800, fontSize: 18 }}>Compensation*</div>
                  </div>

                  <CRow className="g-3">
                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Salary Min</CFormLabel>
                      <CFormInput
                        value={form.salaryMin}
                        onChange={(e) => setField('salaryMin', e.target.value)}
                        placeholder="e.g. 1800000"
                      />
                    </CCol>

                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Salary Max</CFormLabel>
                      <CFormInput
                        value={form.salaryMax}
                        onChange={(e) => setField('salaryMax', e.target.value)}
                        placeholder="e.g. 2400000"
                      />
                    </CCol>

                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Currency</CFormLabel>
                      <CFormSelect value={form.currency} onChange={(e) => setField('currency', e.target.value)}>
                        <option value="INR">INR</option>
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                      </CFormSelect>
                    </CCol>

                    <CCol md={3}>
                      <CFormLabel style={apptheme.tx('companyFieldLabel')}>Negotiable</CFormLabel>
                      <CFormSelect
                        value={form.negotiable ? 'Yes' : 'No'}
                        onChange={(e) => setField('negotiable', e.target.value === 'Yes')}
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </CFormSelect>
                    </CCol>
                  </CRow>
                </div>
              </CCol>

              {/* ================= FOOTER ACTIONS ================= */}
              <CCol md={12}>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <CButton color="dark" variant="outline" onClick={() => navigate(-1)} style={{ borderRadius: 999, fontWeight: 500 }}>
                    Cancel
                  </CButton>

                  <CButton
                    color="primary"
                    variant="outline"
                    disabled={saving}
                    onClick={() => {
                      const err = validate()
                      if (err) {
                        setMsg({ type: 'danger', text: err })
                        return
                      }
                      setShowSaveModal(true)
                    }}
                    style={{ borderRadius: 999, fontWeight: 500 }}
                  >
                    Save Draft
                  </CButton>

                  <CButton
                    color="primary"
                    variant="outline"
                    disabled={saving}
                    onClick={goNextNoBackendSave}
                    style={{ borderRadius: 999, fontWeight: 500 }}
                  >
                    Next: Behavioural Questionnaire →
                  </CButton>
                </div>
              </CCol>
            </CRow>
          </CForm>
        </CCardBody>
      </CCard>

      {/* Save Draft Confirm Modal */}
      <CModal visible={showSaveModal} onClose={() => setShowSaveModal(false)} alignment="center" size="xl">
        <CModalHeader>
          <CModalTitle style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.5 }}>Save Draft</CModalTitle>
        </CModalHeader>

        <CModalBody style={{ fontSize: 22, fontWeight: 400, lineHeight: 1.5 }}>
          This will save your role as a draft, so please click ‘Next’ and complete the behavioural questionnaire to finish the full role process.
        </CModalBody>

        <CModalFooter>
          <CButton color="secondary" variant="outline" onClick={() => setShowSaveModal(false)}>
            Cancel
          </CButton>

          <CButton
            color="primary"
            disabled={saving}
            onClick={() => {
              saveDraftLocal()
              setShowSaveModal(false)
            }}
          >
            Save Draft
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}

export default AddRole
