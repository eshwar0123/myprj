import React, { useEffect, useState } from 'react'
import { CCard, CCardBody, CCardHeader, CRow, CCol, CForm, CFormInput, CButton, CAlert } from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import useAutoDismissAlert from 'src/shared/hooks/useAutoDismissAlert'
import { apptheme } from './../../theme/colors/apptheme'


const LS_COMPANY_PROFILE = 'company_profile_v1'
const inputStyle = { borderRadius: 14, padding: '12px 12px', border: '1px solid rgba(15,23,42,0.12)', boxShadow: 'none' }
const labelStyle = { fontWeight: 900, color: '#0f172a', marginBottom: 6 }
const sectionCardStyle = { borderRadius: 22, border: '1px solid rgba(15,23,42,0.10)', boxShadow: '0 14px 28px rgba(15,23,42,0.08)', overflow: 'hidden' }

const loadProfile = () => { try { const r = localStorage.getItem(LS_COMPANY_PROFILE); return r ? JSON.parse(r) : {} } catch { return {} } }
const savePatch = (patch) => { const prev = loadProfile(); const merged = { ...prev, ...(patch || {}) }; localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(merged)); return merged }

const CompanyProfileMedia = () => {
  const nav = useNavigate()
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [form, setForm] = useState({
    brochureUrl: '',
    certificationsNote: '',
  })

  useEffect(() => {
    const p = loadProfile()
    setForm({
      brochureUrl: p.brochureUrl || '',
      certificationsNote: p.certificationsNote || '',
    })
  }, [])
  useAutoDismissAlert(msg, setMsg, 3000)

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const save = () => {
    savePatch(form)
    setMsg({ type: 'success', text: 'Saved Media & Attachments.' })
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ borderRadius: 28, background: '#E6F4EA', padding: 18, boxShadow: '0 20px 55px rgba(15,23,42,0.14)' }}>
        <CCard style={{ ...sectionCardStyle, borderRadius: 26 }}>
          <CCardHeader style={{ background: '#fff', borderBottom: '1px solid rgba(15,23,42,0.08)', padding: '18px 20px' }}>
            <div className="d-flex justify-content-between align-items-center" style={{ gap: 12 }}>
              <div>
                <div style={{ fontWeight: 1000, fontSize: 22 }}>Media & Attachments</div>
                <div style={{ color: '#64748b', fontWeight: 700, fontSize: 13 }}>Brochure + certifications</div>
              </div>

              <div className="d-flex" style={{ gap: 10 }}>
                <CButton color="dark" variant="outline" style={{ borderRadius: 999, fontWeight: 900 }} onClick={() => nav('/company/profile/address')}>
                  ← Back
                </CButton>
                <CButton color="primary" style={{ borderRadius: 999, fontWeight: 900 }} onClick={save}>
                  Save
                </CButton>
                <CButton color="dark" variant="outline" style={{ borderRadius: 999, fontWeight: 900 }} onClick={() => nav('/company/profile')}>
                  Finish ✓
                </CButton>
              </div>
            </div>
          </CCardHeader>

          <CCardBody style={{ padding: 20, background: '#fff' }}>
            {msg?.text && <CAlert color={msg.type} style={{ borderRadius: 16, fontWeight: 700 }}>{msg.text}</CAlert>}

            <CForm>
              <CRow className="g-4">
                <CCol md={6}>
                  <div style={labelStyle}>Brochure URL (optional)</div>
                  <CFormInput value={form.brochureUrl} onChange={(e) => setField('brochureUrl', e.target.value)} style={inputStyle} placeholder="https://.../company-brochure.pdf" />
                </CCol>

                <CCol md={6}>
                  <div style={labelStyle}>Certifications Notes</div>
                  <CFormInput value={form.certificationsNote} onChange={(e) => setField('certificationsNote', e.target.value)} style={inputStyle} placeholder="e.g., ISO 9001, ISO 27001..." />
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>
      </div>
    </div>
  )
}

export default CompanyProfileMedia
