import React, { useEffect, useState } from 'react'
import { CCard, CCardBody, CCardHeader, CRow, CCol, CForm, CFormInput, CFormTextarea, CFormSelect, CButton, CAlert } from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import useAutoDismissAlert from 'src/shared/hooks/useAutoDismissAlert'
import { apptheme } from './../../theme/colors/apptheme'
import api from "../../../../../shared/api/axios"



const LS_COMPANY_PROFILE = 'company_profile_v1'
const inputStyle = { borderRadius: 14, padding: '12px 12px', border: '1px solid rgba(15,23,42,0.12)', boxShadow: 'none' }
const labelStyle = { fontWeight: 500, color: '#0f172a', marginBottom: 6 }
const sectionCardStyle = { borderRadius: 22, border: '1px solid rgba(15,23,42,0.10)', boxShadow: '0 14px 28px rgba(15,23,42,0.08)', overflow: 'hidden' }

const loadProfile = () => { try { const r = localStorage.getItem(LS_COMPANY_PROFILE); return r ? JSON.parse(r) : {} } catch { return {} } }
const savePatch = (patch) => { const prev = loadProfile(); const merged = { ...prev, ...(patch || {}) }; localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(merged)); return merged }

const CompanyProfileHiring = () => {
  const nav = useNavigate()
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [form, setForm] = useState({
    hrName: '',
    hrEmail: '',
    hrPhone: '',
    workModel: 'Hybrid',
    workingHours: '',
    interviewProcess: '',
    benefits: '',
  })

  useEffect(() => {
    const p = loadProfile()
    setForm({
      hrName: p.hrName || '',
      hrEmail: p.hrEmail || '',
      hrPhone: p.hrPhone || '',
      workModel: p.workModel || 'Hybrid',
      workingHours: p.workingHours || '',
      interviewProcess: p.interviewProcess || '',
      benefits: p.benefits || '',
    })
  }, [])
  useAutoDismissAlert(msg, setMsg, 3000)
  const handleSaveAndNext = async () => {
    await save()
    nav('/company/profile/address')
  }
  

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const save = async () => {
    try {
      savePatch(form) // keep localStorage
  
      // merge + send full profile to backend
      const merged = loadProfile()
      await api.post('/company/profile', merged)
  
      setMsg({ type: 'success', text: 'Saved to backend.' })
    } catch (e) {
      console.error(e)
      setMsg({ type: 'danger', text: 'Backend save failed.' })
    }
  }
  

  return (
    <div style={{ padding: 24 }}>
        <CCard style={{ ...sectionCardStyle, borderRadius: 26 }}>
          <CCardHeader style={{ background: '#fff', borderBottom: '1px solid rgba(15,23,42,0.08)', padding: '18px 20px' }}>
            <div className="d-flex justify-content-between align-items-center" style={{ gap: 12 }}>
              <div>
                <div style={apptheme.tx('companyPageTitle')}>Hiring manager details</div>
              </div>

              <div className="d-flex" style={{ gap: 10 }}>
                <CButton color="dark" variant="outline" style={{ borderRadius: 999, fontWeight: 700 }} onClick={() => nav('/company/profile/about')}>
                  ← Back
                </CButton>
                <CButton
                  color="primary"
                  style={{ borderRadius: 999, fontWeight: 700 }}
                  onClick={handleSaveAndNext}
                >
                  Save & Next →
                </CButton>

              </div>
            </div>
          </CCardHeader>

          <CCardBody style={{ padding: 20, background: '#fff' }}>
            {msg?.text && <CAlert color={msg.type} style={{ borderRadius: 16, fontWeight: 700 }}>{msg.text}</CAlert>}

            <CForm>
              <CRow className="g-4">
                <CCol md={4}>
                  <div style={apptheme.tx('companyFieldLabel')}>HR Name</div>
                  <CFormInput value={form.hrName} onChange={(e) => setField('hrName', e.target.value)} style={inputStyle} />
                </CCol>

                <CCol md={4}>
                  <div style={apptheme.tx('companyFieldLabel')}>HR Email</div>
                  <CFormInput value={form.hrEmail} onChange={(e) => setField('hrEmail', e.target.value)} style={inputStyle} placeholder="hr@company.com" />
                </CCol>

                <CCol md={4}>
                  <div style={apptheme.tx('companyFieldLabel')}>HR Phone</div>
                  <CFormInput value={form.hrPhone} onChange={(e) => setField('hrPhone', e.target.value)} style={inputStyle} />
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>
    </div>
  )
}

export default CompanyProfileHiring
