import React, { useEffect, useState } from 'react'
import { CCard, CCardBody, CCardHeader, CRow, CCol, CForm, CFormInput, CFormTextarea, CButton, CAlert } from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import useAutoDismissAlert from 'src/shared/hooks/useAutoDismissAlert'
import { apptheme } from './../../theme/colors/apptheme'
import api from "../../../../../shared/api/axios"
import { CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter } from '@coreui/react'




const LS_COMPANY_PROFILE = 'company_profile_v1'
const inputStyle = { borderRadius: 14, padding: '12px 12px', border: '1px solid rgba(15,23,42,0.12)', boxShadow: 'none' }
const labelStyle = { fontWeight: 500, color: '#0f172a', marginBottom: 6 }
const sectionCardStyle = { borderRadius: 22, border: '1px solid rgba(15,23,42,0.10)', boxShadow: '0 14px 28px rgba(15,23,42,0.08)', overflow: 'hidden' }

const loadProfile = () => { try { const r = localStorage.getItem(LS_COMPANY_PROFILE); return r ? JSON.parse(r) : {} } catch { return {} } }
const savePatch = (patch) => { const prev = loadProfile(); const merged = { ...prev, ...(patch || {}) }; localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(merged)); return merged }

const CompanyProfileAddress = () => {
  const nav = useNavigate()
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [form, setForm] = useState({
    registeredAddress: '',
    billingAddress: '',
    gstVat: '',
    registrationNo: '',
    taxId: '',
  })
  const [reviewOpen, setReviewOpen] = useState(false)
  const [completing, setCompleting] = useState(false)

  const completeProfile = async () => {
    try {
      setCompleting(true)
  
      // ensure latest merged profile saved to backend
      const merged = loadProfile()
      await api.post('/company/profile', merged)
  
      // mark completed in backend
      await api.post('/company/profile/complete')
  
      setMsg({ type: 'success', text: 'Profile completed successfully.' })
  
      // go dashboard
      nav('/company/dashboard')
    } catch (e) {
      console.error(e)
      setMsg({ type: 'danger', text: 'Complete failed. Please try again.' })
    } finally {
      setCompleting(false)
      setReviewOpen(false)
    }
  }
  

  
  useAutoDismissAlert(msg, setMsg, 3000)

  useEffect(() => {
    const p = loadProfile()
    setForm({
      registeredAddress: p.registeredAddress || '',
      billingAddress: p.billingAddress || '',
      gstVat: p.gstVat || '',
      registrationNo: p.registrationNo || '',
      taxId: p.taxId || '',
    })
  }, [])
  const handleSaveAndFinish = async () => {
    await save()
    setReviewOpen(true)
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
                <div style={apptheme.tx('companyPageTitle')}>Address & Registration</div>
                <div style={apptheme.tx('companyPageSub')}>Registered + billing + tax</div>
              </div>

              <div className="d-flex" style={{ gap: 10 }}>
                <CButton color="dark" variant="outline" style={{ borderRadius: 999, fontWeight: 700 }} onClick={() => nav('/company/profile/hiring')}>
                  ← Back
                </CButton>
                <CButton
                  color="primary"
                  style={{ borderRadius: 999, fontWeight: 700 }}
                  onClick={handleSaveAndFinish}
                >
                  Save & Preview 
                </CButton>


              </div>
            </div>
          </CCardHeader>

          <CCardBody style={{ padding: 20, background: '#fff' }}>
            {msg?.text && <CAlert color={msg.type} style={{ borderRadius: 16, fontWeight: 700 }}>{msg.text}</CAlert>}

            <CForm>
              <CRow className="g-4">
                <CCol md={12}>
                  <div style={apptheme.tx('companyFieldLabel')}>Registered Address</div>
                  <CFormTextarea rows={2} value={form.registeredAddress} onChange={(e) => setField('registeredAddress', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
                </CCol>

                <CCol md={12}>
                  <div style={apptheme.tx('companyFieldLabel')}>Billing Address</div>
                  <CFormTextarea rows={2} value={form.billingAddress} onChange={(e) => setField('billingAddress', e.target.value)} style={{ ...inputStyle, resize: 'vertical' }} />
                </CCol>

                <CCol md={4}>
                  <div style={apptheme.tx('companyFieldLabel')}>GST / VAT</div>
                  <CFormInput value={form.gstVat} onChange={(e) => setField('gstVat', e.target.value)} style={inputStyle} />
                </CCol>

                <CCol md={4}>
                  <div style={apptheme.tx('companyFieldLabel')}>Registration No.</div>
                  <CFormInput value={form.registrationNo} onChange={(e) => setField('registrationNo', e.target.value)} style={inputStyle} />
                </CCol>

                <CCol md={4}>
                  <div style={apptheme.tx('companyFieldLabel')}>Tax ID</div>
                  <CFormInput value={form.taxId} onChange={(e) => setField('taxId', e.target.value)} style={inputStyle} />
                </CCol>
              </CRow>
            </CForm>
          </CCardBody>
        </CCard>

        <CModal visible={reviewOpen} alignment="center" onClose={() => setReviewOpen(false)} size="lg">
          <CModalHeader>
            <CModalTitle>Review & Complete</CModalTitle>
          </CModalHeader>

          <CModalBody style={{ lineHeight: 1.55 }}>
          {(() => {
            const p = loadProfile()

            const Row = ({ label, value }) => (
              <>
                <div style={{ fontWeight: 800 }}>{label}</div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{value ? value : '—'}</div>
              </>
            )

            const Section = ({ title, children }) => (
              <div
                style={{
                  border: '1px solid rgba(15,23,42,0.10)',
                  borderRadius: 16,
                  padding: 14,
                  background: '#fff',
                }}
              >
                <div style={{ fontWeight: 900, marginBottom: 10 }}>{title}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 10 }}>
                  {children}
                </div>
              </div>
            )

            return (
              <div style={{ display: 'grid', gap: 12 }}>
                {/* 1) Basic Identity */}
                <Section title="Basic Identity">
                  <Row label="Company Name" value={p.companyName} />
                  <Row label="Legal Name" value={p.legalName} />
                  <Row label="Website" value={p.website} />
                  <Row label="Industry" value={p.industry} />
                  <Row label="Company Type" value={p.companyType} />
                  <Row label="Founded Year" value={p.foundedYear} />
                  <Row label="Company Size" value={p.companySize} />
                  <Row label="HQ Location" value={p.hqLocation} />
                  <Row label="Other Locations" value={p.otherLocations} />
                  <Row label="LinkedIn" value={p.linkedIn} />
                  <Row label="Twitter/X" value={p.twitter} />
                  <Row label="Other Link" value={p.otherLink} />
                </Section>

                {/* 2) About & Branding */}
                <Section title="About & Branding">
                  <Row label="About (Short)" value={p.aboutShort} />
                  <Row label="About (Detailed)" value={p.aboutLong} />
                  <Row label="Mission" value={p.mission} />
                  <Row label="Vision" value={p.vision} />
                  <Row label="Core Values" value={p.values} />
                  <Row label="Culture Keywords" value={p.cultureKeywords} />
               
                </Section>

                {/* 3) Hiring Manager Details */}
                <Section title="Hiring Manager Details">
                  <Row label="HR Name" value={p.hrName} />
                  <Row label="HR Email" value={p.hrEmail} />
                  <Row label="HR Phone" value={p.hrPhone} />
                </Section>

                {/* 4) Address & Registration */}
                <Section title="Address & Registration">
                  <Row label="Registered Address" value={p.registeredAddress} />
                  <Row label="Billing Address" value={p.billingAddress} />
                  <Row label="GST / VAT" value={p.gstVat} />
                  <Row label="Registration No." value={p.registrationNo} />
                  <Row label="Tax ID" value={p.taxId} />
                </Section>

                {/* Disclaimer */}
                <div
                  style={{
                    marginTop: 4,
                    padding: 14,
                    borderRadius: 16,
                    background: 'rgba(15,23,42,0.04)',
                    border: '1px solid rgba(15,23,42,0.10)',
                  }}
                >
                  <div style={{ fontWeight: 900, marginBottom: 6 }}>Disclaimer</div>
                  <div style={{ color: 'rgba(15,23,42,0.75)' }}>
                    After completing this profile, some records may be locked and cannot be edited.
                    Please confirm all information is correct.
                  </div>
                </div>
              </div>
            )
          })()}

          </CModalBody>

          <CModalFooter>
            <CButton
              color="secondary"
              variant="outline"
              style={{ borderRadius: 999, fontWeight: 800 }}
              onClick={() => setReviewOpen(false)}
              disabled={completing}
            >
              Edit
            </CButton>

            <CButton
              color="primary"
              style={{ borderRadius: 999, fontWeight: 900 }}
              onClick={completeProfile}
              disabled={completing}
            >
              {completing ? 'Completing...' : 'Complete Profile'}
            </CButton>
          </CModalFooter>
        </CModal>

      
    </div>
  )
}

export default CompanyProfileAddress
