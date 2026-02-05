import React, { useEffect, useState } from 'react'
import { CCard, CCardBody, CCardHeader, CRow, CCol, CForm, CFormInput, CFormSwitch, CButton, CAlert } from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import useAutoDismissAlert from 'src/shared/hooks/useAutoDismissAlert'
import { apptheme } from './../../theme/colors/apptheme'



const LS_COMPANY_PROFILE = 'company_profile_v1'
const inputStyle = { borderRadius: 14, padding: '12px 12px', border: '1px solid rgba(15,23,42,0.12)', boxShadow: 'none' }
const labelStyle = { fontWeight: 900, color: '#0f172a', marginBottom: 6 }
const sectionCardStyle = { borderRadius: 22, border: '1px solid rgba(15,23,42,0.10)', boxShadow: '0 14px 28px rgba(15,23,42,0.08)', overflow: 'hidden' }

const loadProfile = () => { try { const r = localStorage.getItem(LS_COMPANY_PROFILE); return r ? JSON.parse(r) : {} } catch { return {} } }
const savePatch = (patch) => { const prev = loadProfile(); const merged = { ...prev, ...(patch || {}) }; localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(merged)); return merged }

const CompanyProfileCompliance = () => {
  const nav = useNavigate()
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [form, setForm] = useState({
    gxpEnabled: false,
    gxpTypes: '',
    regulations: '',
    auditReady: false,
    dataPrivacy: '',
    docControlSystem: '',
  })

  useEffect(() => {
    const p = loadProfile()
    setForm({
      gxpEnabled: !!p.gxpEnabled,
      gxpTypes: p.gxpTypes || '',
      regulations: p.regulations || '',
      auditReady: !!p.auditReady,
      dataPrivacy: p.dataPrivacy || '',
      docControlSystem: p.docControlSystem || '',
    })
  }, [])
  useAutoDismissAlert(msg, setMsg, 3000)

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const save = () => {
    savePatch(form)
    setMsg({ type: 'success', text: 'Saved Compliance / Regulatory.' })
  }

  return (
    <div style={{ padding: 24 }}>
        <CCard style={{ ...sectionCardStyle, borderRadius: 26 }}>
          <CCardHeader style={{ background: '#fff', borderBottom: '1px solid rgba(15,23,42,0.08)', padding: '18px 20px' }}>
            <div className="d-flex justify-content-between align-items-center" style={{ gap: 12 }}>
              <div>
                <div style={{ fontWeight: 1000, fontSize: 22 }}>Compliance / Regulatory</div>
                <div style={{ color: '#64748b', fontWeight: 700, fontSize: 13 }}>GxP, standards, audits</div>
              </div>

              <div className="d-flex" style={{ gap: 10 }}>
                <CButton color="dark" variant="outline" style={{ borderRadius: 999, fontWeight: 900 }} onClick={() => nav('/company/profile/hiring')}>
                  ← Back
                </CButton>
                <CButton color="primary" style={{ borderRadius: 999, fontWeight: 900 }} onClick={save}>
                  Save
                </CButton>
                <CButton color="dark" variant="outline" style={{ borderRadius: 999, fontWeight: 900 }} onClick={() => nav('/company/profile/address')}>
                  Next →
                </CButton>
              </div>
            </div>
          </CCardHeader>

          <CCardBody style={{ padding: 20, background: '#fff' }}>
            {msg?.text && <CAlert color={msg.type} style={{ borderRadius: 16, fontWeight: 700 }}>{msg.text}</CAlert>}

            <CForm>
              <CRow className="g-4">
                <CCol md={6}>
                  <div className="d-flex align-items-center justify-content-between" style={{ gap: 12 }}>
                    <div style={apptheme.tx('companyFieldLabel')}>GxP Environment</div>
                    <CFormSwitch checked={!!form.gxpEnabled} onChange={(e) => setField('gxpEnabled', e.target.checked)} />
                  </div>
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>GxP Types</div>
                  <CFormInput value={form.gxpTypes} onChange={(e) => setField('gxpTypes', e.target.value)} style={inputStyle} disabled={!form.gxpEnabled} placeholder="e.g., GMP, GLP, GCP" />
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>Regulatory Bodies / Standards</div>
                  <CFormInput value={form.regulations} onChange={(e) => setField('regulations', e.target.value)} style={inputStyle} placeholder="e.g., FDA, EMA, ICH" />
                </CCol>

                <CCol md={6}>
                  <div className="d-flex align-items-center justify-content-between" style={{ gap: 12 }}>
                    <div style={apptheme.tx('companyFieldLabel')}>Audit Ready</div>
                    <CFormSwitch checked={!!form.auditReady} onChange={(e) => setField('auditReady', e.target.checked)} />
                  </div>
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>Data Privacy / Compliance</div>
                  <CFormInput value={form.dataPrivacy} onChange={(e) => setField('dataPrivacy', e.target.value)} style={inputStyle} placeholder="e.g., GDPR, HIPAA" />
                </CCol>

                <CCol md={6}>
                  <div style={apptheme.tx('companyFieldLabel')}>Document Control System</div>
                  <CFormInput value={form.docControlSystem} onChange={(e) => setField('docControlSystem', e.target.value)} style={inputStyle} placeholder="e.g., Veeva, TrackWise" />
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>
     
    </div>
  )
}

export default CompanyProfileCompliance
