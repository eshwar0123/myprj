import React, { useEffect, useMemo, useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CForm,
  CFormCheck,
  CButton,
  CAlert,
  CBadge,
  CProgress,
  CProgressBar,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
} from '@coreui/react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../../../../../shared/api/axios'

const LS_ROLE_DRAFT = 'company_role_draft_v2'

/* ======================
   UI HELPERS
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

const boxCard = {
  background: '#fff',
  border: '1px solid rgba(15,23,42,0.08)',
  borderRadius: 16,
  padding: 14,
}

const kv = {
  display: 'grid',
  gridTemplateColumns: '160px 1fr',
  gap: 10,
  padding: '6px 0',
  borderBottom: '1px dashed rgba(15,23,42,0.08)',
}

const RoleBehaviouralQuestionnaire = () => {
  const navigate = useNavigate()
  const { state } = useLocation()

  // from AddRole -> modal save draft & continue
  let jobId = state?.jobId || ''
  let roleDraft = state?.roleDraft || null
  let roleForm = state?.roleForm || null

  // If someone refreshes this page, try to recover draft from localStorage
  useEffect(() => {
    if (jobId && roleDraft) return
    try {
      const raw = localStorage.getItem(LS_ROLE_DRAFT)
      const saved = raw ? JSON.parse(raw) : null
      if (!saved?.jobId || !saved?.rolePayload) return

      // only set if missing
      if (!jobId) jobId = saved.jobId
      if (!roleDraft) roleDraft = saved.rolePayload
      if (!roleForm) roleForm = saved.form
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [loadingQ, setLoadingQ] = useState(false)
  const [qError, setQError] = useState('')

  const [msg, setMsg] = useState({ type: '', text: '' })
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  // Load questions by jobId
  useEffect(() => {
    const load = async () => {
      if (!jobId) {
        setQError('Missing jobId. Go back and select Job Title again.')
        return
      }
      setLoadingQ(true)
      setQError('')
      try {
        const res = await api.get('/company/behavioural/questions', {
          params: { job_id: jobId },
        })
        const items = res.data?.items || []
        setQuestions(items)

        const init = {}
        items.forEach((q) => (init[q.questionNo] = null))
        setAnswers(init)
      } catch (e) {
        setQError(e?.response?.data?.detail || 'Failed to load questions from server.')
      } finally {
        setLoadingQ(false)
      }
    }
    load()
  }, [jobId])

  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v && v.optionNo).length,
    [answers]
  )
  const totalQuestions = useMemo(() => (questions.length ? questions.length : 1), [questions])
  const progress = useMemo(() => Math.round((answeredCount / totalQuestions) * 100), [answeredCount, totalQuestions])

  const setAnswer = (questionNo, optionNo, optionText) => {
    setAnswers((prev) => ({ ...prev, [questionNo]: { optionNo, optionText } }))
  }

  const validateAllAnswered = () => {
    for (const q of questions) {
      const a = answers[q.questionNo]
      if (!a || !a.optionNo) {
        return `Please answer: Q${q.questionNo}`
      }
    }
    return ''
  }

  const onSaveAndPreview = () => {
    setMsg({ type: '', text: '' })
    if (!roleDraft) {
      setMsg({ type: 'danger', text: 'Missing role details from Add Role page. Go back and try again.' })
      return
    }
    const err = validateAllAnswered()
    if (err) {
      setMsg({ type: 'danger', text: err })
      return
    }
    setShowPreview(true)
  }

  // ✅ Final save: save ROLE + save QUESTIONNAIRE
  // ✅ Final save: save ROLE + save QUESTIONNAIRE + lock + go to new role page
  const onCompletedFinalSave = async () => {
    setMsg({ type: '', text: '' })

    if (!roleDraft) {
      setMsg({ type: 'danger', text: 'Missing role details. Go back and try again.' })
      return
    }

    const err = validateAllAnswered()
    if (err) {
      setMsg({ type: 'danger', text: err })
      return
    }

    setSaving(true)
    try {
      // 1) create role
      const roleRes = await api.post('/company/roles', roleDraft)
      const roleId = roleRes.data?.role_id
      if (!roleId) throw new Error('Role ID not returned from backend')

      // 2) save questionnaire using roleId
      const qPayload = {
        roleId,
        jobId: Number(jobId),
        completed: true,
        answers: questions.map((q) => ({
          questionNo: q.questionNo,
          questionText: q.questionText,
          selectedOptionNo: Number(answers[q.questionNo]?.optionNo),
          selectedOptionText: answers[q.questionNo]?.optionText || '',
        })),
      }

      // ✅ save answers (and marks) to backend
      await api.post('/company/questionnaire', qPayload)

      // 3) lock role (disable editing)
      await api.post(`/company/roles/${roleId}/lock`)

      // ✅ clear local draft
      localStorage.removeItem(LS_ROLE_DRAFT)

      setShowPreview(false)
      setMsg({ type: 'success', text: 'Saved role + questionnaire successfully.' })

      // ✅ NEW: go to separate role page URL
      navigate(`/company/roles/${roleId}`)
    } catch (e) {
      setMsg({
        type: 'danger',
        text: e?.response?.data?.detail || e?.message || 'Failed to save. Please try again.',
      })
    } finally {
      setSaving(false)
    }
  }

  const roleTitle = roleDraft?.jobTitle || roleForm?.jobTitle || 'Draft role'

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
              <div style={{ fontWeight: 1000, fontSize: 22, color: '#0f172a' }}>Behavioural Questionnaire</div>
              <div style={{ color: '#64748b', fontWeight: 700, marginTop: 4 }}>
                Answer all questions. Final save happens after Preview → Completed.
              </div>

              <div className="mt-2 d-flex flex-wrap" style={{ gap: 10 }}>
                <span style={pill}>
                  Role: <span style={{ fontWeight: 600 }}>{roleTitle}</span>
                </span>
                <span style={pill}>
                  Progress: <span style={{ fontWeight: 600 }}>{answeredCount}/{questions.length || 0}</span>
                </span>
                <span style={pill}>
                  RoleId: <span style={{ fontWeight: 600 }}>-</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3">
            <CProgress height={10} className="rounded-pill">
              <CProgressBar value={progress} />
            </CProgress>
          </div>

          {msg.text && (
            <div className="mt-3">
              <CAlert color={msg.type}>{msg.text}</CAlert>
            </div>
          )}

          {qError && (
            <div className="mt-3">
              <CAlert color="danger">{qError}</CAlert>
            </div>
          )}
        </CCardHeader>

        <CCardBody style={{ padding: 22 }}>
          <CForm>
            <CRow className="g-4">
              <CCol md={12}>
                <div style={{ ...sectionBox, overflow: 'auto', maxHeight: '70vh', paddingRight: 8 }}>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div style={{ fontWeight: 900, fontSize: 18 }}>Questions</div>
                    <CBadge color={progress === 100 ? 'success' : 'warning'}>
                      {progress === 100 ? 'Complete' : 'Pending'}
                    </CBadge>
                  </div>

                  {loadingQ ? (
                    <div style={{ fontWeight: 800, color: '#64748b' }}>Loading questions...</div>
                  ) : (
                    <div className="d-flex flex-column" style={{ gap: 14 }}>
                      {questions.map((q) => (
                        <div key={q.questionNo} style={boxCard}>
                          <div style={{ fontWeight: 900, color: '#0f172a' }}>
                            {q.questionNo}. {q.questionText}
                          </div>

                          <div className="mt-2 d-flex flex-column" style={{ gap: 8 }}>
                            {(q.options || []).map((opt, idx) => {
                              const optionNo = idx + 1
                              return (
                                <CFormCheck
                                  key={idx}
                                  type="radio"
                                  name={`q_${q.questionNo}`}
                                  id={`q_${q.questionNo}_opt_${idx}`}
                                  label={opt}
                                  checked={answers[q.questionNo]?.optionText === opt}
                                  onChange={() => setAnswer(q.questionNo, optionNo, opt)}
                                />
                              )
                            })}
                          </div>
                        </div>
                      ))}

                      {!questions.length && !qError && (
                        <div style={{ fontWeight: 800, color: '#64748b' }}>No questions found for this job.</div>
                      )}
                    </div>
                  )}
                </div>
              </CCol>

              <CCol md={12}>
                <div className="d-flex justify-content-end gap-2 flex-wrap">
                  <CButton
                    color="dark"
                    variant="outline"
                    onClick={() => navigate(-1)}
                    style={{ borderRadius: 999, fontWeight: 600 }}
                  >
                    Back
                  </CButton>

                  <CButton
                    color="primary"
                    variant="outline"
                    disabled={saving || loadingQ || !questions.length}
                    onClick={onSaveAndPreview}
                    style={{ borderRadius: 999, fontWeight: 600 }}
                  >
                    Save & Preview
                  </CButton>
                </div>
              </CCol>
            </CRow>
          </CForm>
        </CCardBody>
      </CCard>

      {/* ================= PREVIEW MODAL ================= */}
      <CModal visible={showPreview} onClose={() => setShowPreview(false)} alignment="center" size="lg">
        <CModalHeader>
          <CModalTitle>Preview (Role + Behavioural Questionnaire)</CModalTitle>
        </CModalHeader>

        <CModalBody style={{ maxHeight: '70vh', overflow: 'auto' }}>
          <div style={{ ...sectionBox, background: '#fff' }}>
            <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 10 }}>Role Details</div>

            <div style={kv}><div><b>Job Title</b></div><div>{roleForm?.jobTitle || roleDraft?.jobTitle || '-'}</div></div>
            <div style={kv}><div><b>Department</b></div><div>{roleForm?.department || '-'}</div></div>
            <div style={kv}><div><b>Role Level</b></div><div>{roleForm?.roleLevel || '-'}</div></div>
            <div style={kv}><div><b>Employment Type</b></div><div>{roleForm?.employmentType || '-'}</div></div>
            <div style={kv}><div><b>Work Mode</b></div><div>{roleForm?.workMode || '-'}</div></div>
            <div style={kv}><div><b>Location</b></div><div>{roleForm?.location || '-'}</div></div>

            <div style={kv}><div><b>Min Exp</b></div><div>{roleForm?.minExp || '-'}</div></div>
            <div style={kv}><div><b>Max Exp</b></div><div>{roleForm?.maxExp || '-'}</div></div>
            <div style={kv}><div><b>Education</b></div><div>{roleForm?.education || '-'}</div></div>

            <div style={{ paddingTop: 10 }}>
              <div style={{ fontWeight: 900, marginBottom: 6 }}>Summary</div>
              <div style={{ color: '#0f172a' }}>{roleForm?.summary || '-'}</div>
            </div>

            <div style={{ paddingTop: 10 }}>
              <div style={{ fontWeight: 900, marginBottom: 6 }}>Responsibilities</div>
              <div style={{ whiteSpace: 'pre-wrap', color: '#0f172a' }}>{roleForm?.responsibilities || '-'}</div>
            </div>

            <div style={{ paddingTop: 10 }}>
              <div style={{ fontWeight: 900, marginBottom: 6 }}>Requirements</div>
              <div style={{ whiteSpace: 'pre-wrap', color: '#0f172a' }}>{roleForm?.requirements || '-'}</div>
            </div>

            <div style={{ paddingTop: 10 }}>
              <div style={{ fontWeight: 900, marginBottom: 6 }}>Skills</div>
              <div><b>Primary:</b> {roleForm?.primarySkills || '-'}</div>
              <div><b>Secondary:</b> {roleForm?.secondarySkills || '-'}</div>
            </div>

            <div style={{ paddingTop: 10 }}>
              <div style={{ fontWeight: 900, marginBottom: 6 }}>Compensation</div>
              <div>
                {roleForm?.salaryMin || '-'} to {roleForm?.salaryMax || '-'} {roleForm?.currency || ''}{' '}
                ({roleForm?.negotiable ? 'Negotiable' : 'Not negotiable'})
              </div>
            </div>
          </div>

          <div className="mt-3" style={{ ...sectionBox, background: '#fff' }}>
            <div style={{ fontWeight: 900, fontSize: 18, marginBottom: 10 }}>Questionnaire Answers</div>

            {questions.map((q) => (
              <div key={q.questionNo} style={{ ...boxCard, marginBottom: 10 }}>
                <div style={{ fontWeight: 900 }}>
                  {q.questionNo}. {q.questionText}
                </div>
                <div style={{ marginTop: 6 }}>
                  <b>Selected:</b> {answers[q.questionNo]?.optionText || '-'}
                </div>
              </div>
            ))}
          </div>
        </CModalBody>

        <CModalFooter>
          <CButton color="secondary" variant="outline" onClick={() => setShowPreview(false)}>
            Edit
          </CButton>

          <CButton color="primary" disabled={saving} onClick={onCompletedFinalSave}>
            Completed (Save to Backend)
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}

export default RoleBehaviouralQuestionnaire
