import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CCard, CCardBody, CButton, CSpinner, CAlert } from '@coreui/react'
import api from 'src/shared/api/axios'

const LS_COMPANY_PROFILE = 'company_profile_v1'

const loadProfileLocal = () => {
  try {
    const raw = localStorage.getItem(LS_COMPANY_PROFILE)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

const saveProfileLocal = (patch) => {
  const prev = loadProfileLocal()
  const merged = { ...prev, ...(patch || {}) }
  localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(merged))
  return merged
}

const Field = ({ label, value }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '230px 1fr',
      gap: 200,
      padding: '10px 0',
      borderBottom: '1px solid rgba(15,23,42,0.06)',
    }}
  >
    <div style={{ fontWeight: 900 }}>{label}</div>
    <div style={{ whiteSpace: 'pre-wrap' }}>{value ? value : '—'}</div>
  </div>
)

const Section = ({ title, children }) => (
  <CCard
    style={{
      borderRadius: 18,
      border: '1px solid rgba(15,23,42,0.10)',
      boxShadow: '0 10px 22px rgba(15,23,42,0.06)',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        padding: '12px 16px',
        fontWeight: 950,
        background: 'rgba(15,23,42,0.04)',
        borderBottom: '1px solid rgba(15,23,42,0.08)',
      }}
    >
      {title}
    </div>
    <CCardBody style={{ padding: 16 }}>{children}</CCardBody>
  </CCard>
)

export default function ProfileReviewPage() {
  const nav = useNavigate()
  const [loading, setLoading] = useState(true)
  const [savingLogo, setSavingLogo] = useState(false)
  const [msg, setMsg] = useState(null)
  const [profile, setProfile] = useState({})
  const logoInputRef = useRef(null)

  const fetchProfile = async () => {
    setLoading(true)
    try {
      const res = await api.get('/company/profile')
      const p = res.data?.profile || loadProfileLocal()
      setProfile(p || {})
      localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(p || {}))
    } catch (e) {
      setProfile(loadProfileLocal())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  const openLogoPicker = () => logoInputRef.current?.click()

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    try {
      setSavingLogo(true)
      setMsg(null)

      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      const merged = saveProfileLocal({ logoPreview: base64 })
      setProfile(merged)

      await api.post('/company/profile', merged)

      setMsg({ type: 'success', text: 'Logo updated successfully.' })
      setTimeout(() => setMsg(null), 2500)
    } catch (err) {
      console.error(err)
      setMsg({ type: 'danger', text: 'Logo update failed.' })
      setTimeout(() => setMsg(null), 2500)
    } finally {
      setSavingLogo(false)
    }
  }

  const p = useMemo(() => profile || {}, [profile])

  return (
    <div style={{ padding: 18, maxWidth: 1580, margin: '0 auto' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 22, fontWeight: 950 }}>Company Profile Review</div>
          <div style={{ color: 'rgba(15,23,42,0.65)', fontWeight: 700 }}>
            This shows the details you submitted during “Complete Profile”.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <CButton
            color="secondary"
            variant="outline"
            style={{ borderRadius: 999, fontWeight: 900 }}
            onClick={() => nav('/company/dashboard')}
          >
            Back to Dashboard
          </CButton>

          <CButton
            color="primary"
            style={{ borderRadius: 999, fontWeight: 900 }}
            onClick={() => nav('/company/profile')}
          >
            Edit Profile
          </CButton>
        </div>
      </div>

      {msg && (
        <CAlert color={msg.type} style={{ borderRadius: 14 }}>
          {msg.text}
        </CAlert>
      )}

      {loading ? (
        <div style={{ padding: 30, display: 'flex', gap: 10, alignItems: 'center' }}>
          <CSpinner size="sm" />
          Loading profile...
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 24 }}>
          {/* 1) Company Logo (TOP) */}
          <CCard
            style={{
              borderRadius: 18,
              border: '1px solid rgba(15,23,42,0.10)',
              boxShadow: '0 10px 22px rgba(15,23,42,0.06)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '12px 16px',
                fontWeight: 950,
                background: 'rgba(15,23,42,0.04)',
                borderBottom: '1px solid rgba(15,23,42,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div>Company Logo</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <CButton
                  color="secondary"
                  variant="outline"
                  size="sm"
                  style={{ borderRadius: 999, fontWeight: 900 }}
                  onClick={fetchProfile}
                >
                  Refresh
                </CButton>

                <CButton
                  color="primary"
                  size="sm"
                  style={{ borderRadius: 999, fontWeight: 900 }}
                  onClick={openLogoPicker}
                  disabled={savingLogo}
                >
                  {savingLogo ? 'Updating...' : 'Change Logo'}
                </CButton>
              </div>
            </div>

            <CCardBody style={{ padding: 16 }}>
              {/* ✅ Center wrapper */}
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <div
                  style={{
                    width: '50%',
                    height: 250,
                    borderRadius: 16,
                    border: '1px dashed rgba(15,23,42,0.18)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(248,250,252,0.6)',
                    overflow: 'hidden',
                  }}
                >
                  {p.logoPreview ? (
                    <img
                      src={p.logoPreview}
                      alt="logo"
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <div style={{ color: 'rgba(15,23,42,0.55)', fontWeight: 800 }}>
                      No logo uploaded
                    </div>
                  )}
                </div>
              </div>

              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                style={{ display: 'none' }}
              />
            </CCardBody>
          </CCard>

          {/* 2) Basic Identity */}
          <Section title="Basic Identity">
            
            <Field label="Company Name" value={p.companyName} />
            <Field label="Legal Name" value={p.legalName} />
            <Field label="Website" value={p.website} />
            <Field label="Industry" value={p.industry} />
            <Field label="Company Type" value={p.companyType} />
            <Field label="Founded Year" value={p.foundedYear} />
            <Field label="Company Size" value={p.companySize} />
            <Field label="HQ Location" value={p.hqLocation} />
            <Field label="Other Locations" value={p.otherLocations} />
            <Field label="LinkedIn" value={p.linkedIn} />
            <Field label="Twitter/X" value={p.twitter} />
            <Field label="Other Link" value={p.otherLink} />
            
          </Section>

          {/* 3) About & Branding */}
          <Section title="About & Branding">
            <Field label="About (Short)" value={p.aboutShort} />
            <Field label="About (Detailed)" value={p.aboutLong} />
            <Field label="Mission" value={p.mission} />
            <Field label="Vision" value={p.vision} />
            <Field label="Core Values" value={p.values} />
            <Field label="Culture Keywords" value={p.cultureKeywords} />
          </Section>

          {/* 4) Hiring Manager Details */}
          <Section title="Hiring Manager Details">
            <Field label="HR Name" value={p.hrName} />
            <Field label="HR Email" value={p.hrEmail} />
            <Field label="HR Phone" value={p.hrPhone} />
          </Section>

          {/* 5) Address & Registration */}
          <Section title="Address & Registration">
            <Field label="Registered Address" value={p.registeredAddress} />
            <Field label="Billing Address" value={p.billingAddress} />
            <Field label="GST / VAT" value={p.gstVat} />
            <Field label="Registration No." value={p.registrationNo} />
            <Field label="Tax ID" value={p.taxId} />
          </Section>

          {/* 6) Disclaimer */}
          <CCard style={{ borderRadius: 18, border: '1px solid rgba(15,23,42,0.10)' }}>
            <CCardBody style={{ padding: 16 }}>
              <div style={{ fontWeight: 950, marginBottom: 6 }}>Disclaimer</div>
              <div style={{ color: 'rgba(15,23,42,0.70)' }}>
                If your profile is marked complete, some records may be locked and cannot be edited.
                Use “Edit Profile” only if editing is allowed by your rules.
              </div>
            </CCardBody>
          </CCard>
        </div>
      )}
    </div>
  )
}
