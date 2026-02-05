import React, { useEffect, useRef, useState } from 'react'
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'

import {
  CCard,
  CCardBody,
  CCardHeader,
  CRow,
  CCol,
  CForm,
  CFormInput,
  CFormSelect,
  CButton,
  CAlert,
} from '@coreui/react'
import { CModal, CModalHeader, CModalTitle, CModalBody, CModalFooter } from '@coreui/react'
import Cropper from 'react-easy-crop'
import { useNavigate } from 'react-router-dom'
import useAutoDismissAlert from 'src/shared/hooks/useAutoDismissAlert'
import { apptheme } from './../../theme/colors/apptheme'
import api from "../../../../../shared/api/axios"




const LS_COMPANY_PROFILE = 'company_profile_v1'

const inputStyle = {
  borderRadius: 14,
  padding: '12px 12px',
  boxShadow: 'none',
}

const labelStyle = { fontWeight: 500, color: '#0f172a', marginBottom: 6 }

const sectionCardStyle = {
  borderRadius: 22,
  border: '1px solid rgba(15,23,42,0.10)',
  boxShadow: '0 14px 28px rgba(15,23,42,0.08)',
  overflow: 'hidden',
}

const DEFAULT_PROFILE = {
  companyName: '',
  legalName: '',
  website: '',
  industry: '',
  companyType: 'Private',
  foundedYear: '',
  companySize: '1-10',
  hqLocation: '',
  otherLocations: '',
  linkedIn: '',
  twitter: '',
  otherLink: '',
  aboutShort: '',
  aboutLong: '',
  mission: '',
  vision: '',
  values: '',
  cultureKeywords: '',
  logoPreview: '',
  hrName: '',
  hrEmail: '',
  hrPhone: '',
  workModel: 'Hybrid',
  workingHours: '',
  interviewProcess: '',
  benefits: '',
  gxpEnabled: false,
  gxpTypes: '',
  regulations: '',
  auditReady: false,
  dataPrivacy: '',
  docControlSystem: '',
  registeredAddress: '',
  billingAddress: '',
  gstVat: '',
  registrationNo: '',
  taxId: '',
  brochureUrl: '',
  certificationsNote: '',
}

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.crossOrigin = 'anonymous'
    img.src = url
  })

const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  canvas.width = pixelCrop.width
  canvas.height = pixelCrop.height

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  )

  const dataUrl = canvas.toDataURL('image/png')

  const blob = await new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/png')
  })

  return { blob, dataUrl }
}

const loadProfile = () => {
  try {
    const raw = localStorage.getItem(LS_COMPANY_PROFILE)
    if (!raw) return { ...DEFAULT_PROFILE }
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_PROFILE, ...(parsed || {}) }
  } catch {
    return { ...DEFAULT_PROFILE }
  }
}

const saveProfileToLS = (patch) => {
  const prev = loadProfile()
  const merged = { ...prev, ...(patch || {}) }
  localStorage.setItem(LS_COMPANY_PROFILE, JSON.stringify(merged))
  return merged
}

const CompanyProfile = () => {
  const nav = useNavigate()

  const logoInputRef = useRef(null)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const [form, setForm] = useState(() => loadProfile())
  const [logoFile, setLogoFile] = useState(null)

  const [cropOpen, setCropOpen] = useState(false)
  const [tempLogoSrc, setTempLogoSrc] = useState('')
  
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [crop, setCrop] = useState()
  const [completedCrop, setCompletedCrop] = useState(null)
  const imgRef = useRef(null)


  useEffect(() => {
    const initial = loadProfile()
    setForm(initial)
  }, [])
  useEffect(() => {
    const loadFromBackend = async () => {
      try {
        const res = await api.get('/company/profile')
        if (res.data?.exists && res.data?.profile) {
          setForm((p) => ({ ...p, ...res.data.profile }))
          saveProfileToLS({ ...form, ...res.data.profile })
        }
      } catch (e) {
        // ignore: fallback to localStorage
      }
    }
    loadFromBackend()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const openPicker = () => logoInputRef.current?.click()

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
  
    // reset so same file can be re-picked
    e.target.value = ''
  
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = String(reader.result || '')
      setTempLogoSrc(base64)
    
      // initial centered crop (square)
      const widthPercent = 60
      const initial = centerCrop(
        makeAspectCrop({ unit: '%', width: widthPercent }, 1, 100, 100),
        100,
        100
      )
      setCrop(initial)
      setCropOpen(true)
    }
    
    reader.onerror = () => {
      setMsg({ type: 'danger', text: 'Unable to read the selected image.' })
    }
    reader.readAsDataURL(file)
  }
  

  const closeCrop = () => {
    if (tempLogoSrc && String(tempLogoSrc).startsWith('blob:')) {
      try {
        URL.revokeObjectURL(tempLogoSrc)
      } catch {
        // ignore
      }
    }
    setCropOpen(false)
    setTempLogoSrc('')
  }
  useAutoDismissAlert(msg, setMsg, 3000)


  const saveCroppedLogo = async () => {
    if (!tempLogoSrc || !croppedAreaPixels) return

    const { blob, dataUrl } = await getCroppedImg(tempLogoSrc, croppedAreaPixels)
    const croppedFile = new File([blob], 'company-logo.png', { type: 'image/png' })

    setLogoFile(croppedFile)
    setForm((p) => ({ ...p, logoPreview: dataUrl }))

    saveProfileToLS({ logoPreview: dataUrl })

    closeCrop()
    setMsg({ type: 'success', text: 'Logo cropped and saved (preview updated).' })
  }

  const saveBasicIdentity = async () => {
    setMsg({ type: '', text: '' })
  
    if (!form.companyName?.trim()) return setMsg({ type: 'danger', text: 'Company name is required.' })
    if (!form.website?.trim()) return setMsg({ type: 'danger', text: 'Website is required.' })
  
    try {
      // 1) Save form data to backend (JSON)
      const payload = {
        companyName: form.companyName,
        legalName: form.legalName,
        website: form.website,
        industry: form.industry,
        companyType: form.companyType,
        foundedYear: form.foundedYear ? Number(form.foundedYear) : null,
        companySize: form.companySize,
        hqLocation: form.hqLocation,
        otherLocations: form.otherLocations,
        linkedIn: form.linkedIn,
        twitter: form.twitter,
        otherLink: form.otherLink,
  
        aboutShort: form.aboutShort,
        aboutLong: form.aboutLong,
        mission: form.mission,
        vision: form.vision,
        values: form.values,
        cultureKeywords: form.cultureKeywords,
  
        // for now send logoUrl as empty; upload comes next
        logoUrl: form.logoUrl || '',
  
        hrName: form.hrName,
        hrEmail: form.hrEmail?.trim() ? form.hrEmail.trim() : null,
        hrPhone: form.hrPhone,
        workModel: form.workModel,
        workingHours: form.workingHours,
        interviewProcess: form.interviewProcess,
        benefits: form.benefits,
  
        registeredAddress: form.registeredAddress,
        billingAddress: form.billingAddress,
        gstVat: form.gstVat,
        registrationNo: form.registrationNo,
        taxId: form.taxId,
      }
  
      await api.post('/company/profile', payload)
  
      // 2) keep localStorage (optional) so your multi-step UI stays smooth
      saveProfileToLS(form)
  
      setMsg({ type: 'success', text: 'Saved to backend successfully.' })
    } catch (e) {
      console.error("SAVE ERROR:", e?.response?.data || e)
      setMsg({
        type: "danger",
        text: e?.response?.data?.detail ? JSON.stringify(e.response.data.detail) : "Save failed",
      })
    }
    
  }

  const getCroppedBase64 = async () => {
    if (!completedCrop || !imgRef.current) return null
  
    const image = imgRef.current
    const canvas = document.createElement('canvas')
  
    const scaleX = image.naturalWidth / image.width
    const scaleY = image.naturalHeight / image.height
  
    canvas.width = Math.floor(completedCrop.width * scaleX)
    canvas.height = Math.floor(completedCrop.height * scaleY)
  
    const ctx = canvas.getContext('2d')
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    )
  
    return canvas.toDataURL('image/png')
  }
  const onSaveCrop = async () => {
    try {
      const base64 = await getCroppedBase64()
      if (!base64) {
        setMsg({ type: 'danger', text: 'Please select a crop area.' })
        return
      }
  
      setForm((prev) => ({ ...prev, logoPreview: base64 }))
      saveProfileToLS({ logoPreview: base64 })   // ✅ correct function
  
      // (optional) also save to backend immediately
      await api.post('/company/profile', { ...form, logoPreview: base64 })
  
      setCropOpen(false)
      setTempLogoSrc('')
      setZoom(1)
      setMsg({ type: 'success', text: 'Logo cropped and saved.' })
    } catch (e) {
      console.error(e)
      setMsg({ type: 'danger', text: 'Save crop failed.' })
    }
  }
  
  

  const handleSaveAndNext = async () => {
    const result = await saveBasicIdentity()
    if (result !== false) {
      nav('/company/profile/about')
    }
  }
  
  
  const resetAll = () => {
    localStorage.removeItem(LS_COMPANY_PROFILE)
    setForm({ ...DEFAULT_PROFILE })
    setLogoFile(null)
    setMsg({ type: 'info', text: 'Cleared saved profile.' })
  }

  return (
    <div style={{ padding: 24 }}>
      {/* Cropper Modal */}
      <CModal
          visible={cropOpen}
          onClose={closeCrop}
          size="lg"
          alignment="center"
          backdrop="static"
          keyboard={false}
          className="loma-crop-modal"
        >

        <CModalHeader>
          <CModalTitle>Preview & Crop Logo</CModalTitle>
        </CModalHeader>

        <CModalBody>
         {tempLogoSrc && (
            <div style={{ width: '100%', maxHeight: 520, overflow: 'auto', display: 'flex', justifyContent: 'center' }}>

              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCompletedCrop(c)}
                keepSelection
              >
                <img
                  ref={imgRef}
                  src={tempLogoSrc}
                  alt="crop"
                  style={{
                    maxWidth: '100%',
                    maxHeight: 520,
                    transform: `scale(${zoom})`,       // ✅ zoom applied
                    transformOrigin: 'center',
                    display: 'block',
                  }}
                />

              </ReactCrop>
            </div>
          )}


          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontWeight: 800 }}>Zoom</div>
            <input
              type="range"
              min={1}
              max={6}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              style={{ width: '100%' }}
            />

          </div>
        </CModalBody>

        <CModalFooter>
          <CButton color="secondary" variant="outline" onClick={closeCrop}>
            Cancel
          </CButton>
          <CButton color="primary" style={{ fontWeight: 700 }} onClick={onSaveCrop}>
            Save Crop
          </CButton>

        </CModalFooter>
      </CModal>

      {/* ✅ OUTER BACKGROUND WRAPPER (ADDED BORDER HERE) */}
      
      
        <CCard style={{ ...sectionCardStyle, borderRadius: 26 }}>
          <CCardHeader
            style={{
              background: '#ffffff',
              borderBottom: '1px solid rgba(15,23,42,0.08)',
              padding: '18px 20px',
            }}
          >
            <div className="d-flex align-items-center justify-content-between" style={{ gap: 12 }}>
              <div>
                <div style={apptheme.tx('companyPageTitle')}>Company Profile</div>

                <div style={apptheme.tx('companyPageSub')}>Logo + Basic Identity</div>


              </div>

              <div className="d-flex align-items-center" style={{ gap: 10 }}>
                <CButton
                  color="dark"
                  variant="outline"
                  style={{ borderRadius: 999, fontWeight: 700 }}
                  onClick={resetAll}
                >
                  Reset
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

          <CCardBody style={{ padding: 20, background: '#ffffff' }}>
            {msg?.text && (
              <CAlert color={msg.type || 'info'} style={{ borderRadius: 16, fontWeight: 500 }}>
                {msg.text}
              </CAlert>
            )}

            {/* Logo preview + upload + preview/crop button */}
            <div
              style={{
                borderRadius: 22,
                background: '#F8FAFC',
                border: '1px solid rgba(15,23,42,0.10)',
                padding: 6,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  borderRadius: 18,
                  border: '1px solid rgba(15,23,42,0.10)',
                  background: '#ffffff',
                  padding: 25,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '1px solid rgba(15,23,42,0.10)',
                    background: '#F1F5F9',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 500,
                    color: '#0f172a',
                    flexShrink: 0,
                  }}
                >
                  {form.logoPreview ? (
                    <img
                      src={form.logoPreview}
                      alt="Company logo"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    'Logo'
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={apptheme.tx('companyanswerBody')}>
                    {form.companyName || 'Company Name'}
                  </div>
                  <div style={apptheme.tx('companyanswerBody')}>
                    {(form.industry || 'Industry') + ' • ' + (form.hqLocation || 'HQ location')}
                  </div>
                </div>

                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  style={{
                    position: 'absolute',
                    left: -9999,
                    width: 1,
                    height: 1,
                    opacity: 0,
                    pointerEvents: 'none',
                  }}
                />


                <div className="d-flex" style={{ gap: 10 }}>
                  <CButton type="button" color="primary" style={{ borderRadius: 999, fontWeight: 600 }} onClick={openPicker}>
                    Upload Logo
                  </CButton>

                  <CButton
                    type="button"
                    color="primary"
                    style={{ borderRadius: 999, fontWeight: 600 }}
                    onClick={() => {
                      if (form.logoPreview) {
                        setTempLogoSrc(form.logoPreview)
                        setCropOpen(true)
                      } else {
                        openPicker()
                      }
                    }}
                  >
                    Preview / Crop
                  </CButton>

                </div>
              </div>
            </div>

            {/* Basic Identity ONLY */}
            <CForm>
              <div style={{ ...sectionCardStyle, marginBottom: 0 }}>
                <div
                  style={{
                    padding: '14px 16px',
                    background: '#F8FAFC',
                    borderBottom: '1px solid rgba(15,23,42,0.08)',
                  }}
                >
                  <div style={apptheme.tx('companySectionTitle')}>Basic Identity</div>

                </div>

                <div style={{ padding: 16 }}>
                  <CRow className="g-4">
                    <CCol md={6}>
                      <div style={apptheme.tx('companyFieldLabel')}>Company Name *</div>

                      <CFormInput value={form.companyName} onChange={(e) => setField('companyName', e.target.value)} style={inputStyle} />
                    </CCol>

                    <CCol md={6}>
                      <div style={apptheme.tx('companyFieldLabel')}>Legal Name</div>
                      <CFormInput value={form.legalName} onChange={(e) => setField('legalName', e.target.value)} style={inputStyle} />
                    </CCol>

                    <CCol md={6}>
                      <div style={apptheme.tx('companyFieldLabel')}>Website *</div>
                      <CFormInput value={form.website} onChange={(e) => setField('website', e.target.value)} style={inputStyle} placeholder="https://" />
                    </CCol>

                    <CCol md={6}>
                      <div style={apptheme.tx('companyFieldLabel')}>Industry</div>
                      <CFormInput value={form.industry} onChange={(e) => setField('industry', e.target.value)} style={inputStyle} />
                    </CCol>

                    <CCol md={4}>
                      <div style={apptheme.tx('companyFieldLabel')}>Company Type</div>
                      <CFormSelect value={form.companyType} onChange={(e) => setField('companyType', e.target.value)} style={inputStyle}>
                        <option value="Private">Private</option>
                        <option value="Public">Public</option>
                        <option value="Startup">Startup</option>
                        <option value="MNC">MNC</option>
                        <option value="Government">Government</option>
                        <option value="Other">Other</option>
                      </CFormSelect>
                    </CCol>

                    <CCol md={4}>
                      <div style={apptheme.tx('companyFieldLabel')}>Founded Year</div>
                      <CFormInput value={form.foundedYear} onChange={(e) => setField('foundedYear', e.target.value)} style={inputStyle} placeholder="e.g., 2019" />
                    </CCol>

                    <CCol md={4}>
                      <div style={apptheme.tx('companyFieldLabel')}>Company Size</div>
                      <CFormSelect value={form.companySize} onChange={(e) => setField('companySize', e.target.value)} style={inputStyle}>
                        <option value="1-10">1–10</option>
                        <option value="11-50">11–50</option>
                        <option value="50-200">50–200</option>
                        <option value="200-500">200–500</option>
                        <option value="500-1000">500–1000</option>
                        <option value="1000+">1000+</option>
                      </CFormSelect>
                    </CCol>

                    <CCol md={6}>
                      <div style={apptheme.tx('companyFieldLabel')}>Headquarters Location</div>
                      <CFormInput value={form.hqLocation} onChange={(e) => setField('hqLocation', e.target.value)} style={inputStyle} />
                    </CCol>

                    <CCol md={6}>
                      <div style={apptheme.tx('companyFieldLabel')}>Other Locations</div>
                      <CFormInput
                        value={form.otherLocations}
                        onChange={(e) => setField('otherLocations', e.target.value)}
                        style={inputStyle}
                        placeholder="Comma-separated (e.g., Bangalore, Pune, Hyderabad)"
                      />
                    </CCol>

                    <CCol md={4}>
                      <div style={apptheme.tx('companyFieldLabel')}>LinkedIn</div>
                      <CFormInput value={form.linkedIn} onChange={(e) => setField('linkedIn', e.target.value)} style={inputStyle} placeholder="https://linkedin.com/company/..." />
                    </CCol>

                    <CCol md={4}>
                      <div style={apptheme.tx('companyFieldLabel')}>Twitter/X</div>
                      <CFormInput value={form.twitter} onChange={(e) => setField('twitter', e.target.value)} style={inputStyle} />
                    </CCol>

                    <CCol md={4}>
                      <div style={apptheme.tx('companyFieldLabel')}>Other Link</div>
                      <CFormInput value={form.otherLink} onChange={(e) => setField('otherLink', e.target.value)} style={inputStyle} />
                    </CCol>
                  </CRow>
                </div>
              </div>
            </CForm>
          </CCardBody>
        </CCard>
      
    </div>
  )
}

export default CompanyProfile
