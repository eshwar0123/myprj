import React, { useEffect, useState } from 'react'
import { CCard, CCardBody, CCardHeader, CRow, CCol, CForm, CFormInput, CFormTextarea, CButton, CAlert } from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import useAutoDismissAlert from 'src/shared/hooks/useAutoDismissAlert'
import { apptheme } from './../../theme/colors/apptheme'
import api from "../../../../../shared/api/axios"




const LS_COMPANY_PROFILE = 'company_profile_v1'

const inputStyle = { borderRadius: 14, padding: '12px 12px', border: '1px solid rgba(15,23,42,0.12)', boxShadow: 'none' }
const labelStyle = { fontWeight: 500, color: '#0f172a', marginBottom: 6 }
const sectionCardStyle = { borderRadius: 22, border: '1px solid rgba(15,23,42,0.10)', boxShadow: '0 14px 28px rgba(15,23,42,0.08)', overflow: 'hidden' }

const loadProfile = () => {
  try {
    const raw = localStorage.getItem(LS_COMPANY_PROFILE)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}
const savePatch = (patch) => {
  const prev = loadProfile()
  const merged = { ...prev, ...(patch || {}) }
  localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(merged))
  return merged
}

const CompanyProfileAbout = () => {
  const nav = useNavigate()
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [form, setForm] = useState({
    aboutShort: '',
    aboutLong: '',
    mission: '',
    vision: '',
    values: '',
    cultureKeywords: '',
  })

  useEffect(() => {
    const p = loadProfile()
    setForm({
      aboutShort: p.aboutShort || '',
      aboutLong: p.aboutLong || '',
      mission: p.mission || '',
      vision: p.vision || '',
      values: p.values || '',
      cultureKeywords: p.cultureKeywords || '',
    })
  }, [])
  useAutoDismissAlert(msg, setMsg, 3000)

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

  const handleSaveAndNext = async () => {
    await save()
    nav('/company/profile/hiring')
  }
  
  

  return (
    <div style={{ padding: 24 }}>
      
        <CCard style={{ ...sectionCardStyle, borderRadius: 26 }}>
          <CCardHeader style={{ background: '#fff', borderBottom: '1px solid rgba(15,23,42,0.08)', padding: '18px 20px' }}>
            <div className="d-flex justify-content-between align-items-center" style={{ gap: 12 }}>
              <div>
                <div style={apptheme.tx('companyPageTitle')}>About & Branding</div>
                <div style={apptheme.tx('companyPageSub')}>Tell candidates who you are</div>
              </div>

              <div className="d-flex" style={{ gap: 10 }}>
                <CButton color="dark" variant="outline" style={{ borderRadius: 999, fontWeight: 700 }} onClick={() => nav('/company/profile')}>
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
                <CCol md={12}>
                  <div style={apptheme.tx('companyFieldLabel')}>About (Short)</div>
                  <CFormTextarea rows={2} value={form.aboutShort} onChange={(e) => setField('aboutShort', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
                </CCol>

                <CCol md={12}>
                  <div style={apptheme.tx('companyFieldLabel')}>About (Detailed)</div>
                  <CFormTextarea rows={4} value={form.aboutLong} onChange={(e) => setField('aboutLong', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>Mission</div>
                  <CFormTextarea rows={3} value={form.mission} onChange={(e) => setField('mission', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>Vision</div>
                  <CFormTextarea rows={3} value={form.vision} onChange={(e) => setField('vision', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>Core Values</div>
                  <CFormTextarea rows={3} value={form.values} onChange={(e) => setField('values', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>Culture Keywords</div>
                  <CFormInput value={form.cultureKeywords} onChange={(e) => setField('cultureKeywords', e.target.value)} style={inputStyle} placeholder="Comma-separated keywords" />
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>
     
    </div>
  )
}

export default CompanyProfileAbout
