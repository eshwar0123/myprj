import React, { useEffect, useMemo, useState } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CPagination,
  CPaginationItem,
  CBadge,
  CFormLabel,
  CFormSelect,
  CSpinner
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import './ScanRepository.css'

// Simple SVG Icon for Upload
const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path fillRule="evenodd" d="M4.406 1.342A5.53 5.53 0 0 1 8 0c2.69 0 4.923 2 5.166 4.579C14.758 4.804 16 6.137 16 7.773 16 9.692 14.799 11 13 11h-2a.5.5 0 0 1 0-1h2c1.4 0 2.5-1.072 2.5-2.602 0-1.28-.868-2.288-2.094-2.48l-.32-.05-.113-.314a4.53 4.53 0 0 0-8.956.126l-.113.314-.32.05C2.174 5.378 1.5 6.275 1.5 7.5c0 1.157.9 2.055 2.055 2.055h2a.5.5 0 0 1 0 1h-2C1.565 10.555 0 8.92 0 7.5c0-1.745 1.34-3.176 3.006-3.344A5.55 5.55 0 0 1 4.406 1.342zm8.56 5.825a.5.5 0 0 1 .458.82l-3.5 4.5a.5.5 0 0 1-.768 0l-1.5-2a.5.5 0 0 1 .785-.59L9.63 11.23l2.898-3.726a.5.5 0 0 1 .438-.336z"/>
    <path fillRule="evenodd" d="M8 12.5a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-1 0v-3a.5.5 0 0 1 .5-.5z"/>
  </svg>
)

export default function ScanRepository({ fetchUrl }) {
  const navigate = useNavigate()

  /* ================= View ================= */
  const [view, setView] = useState('grid')

  /* ================= Filters ================= */
  const [query, setQuery] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sortBy, setSortBy] = useState('date_desc')

  /* ================= Pagination ================= */
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 48

  /* ================= Preview ================= */
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewItem, setPreviewItem] = useState(null)

  /* ================= Hover Preview ================= */
  const [hoverItem, setHoverItem] = useState(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  /* ================= Upload State ================= */
  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadFile, setUploadFile] = useState(null)
  const [uploadCaseId, setUploadCaseId] = useState('')
  const [uploadScanType, setUploadScanType] = useState('svs') // Default as requested

  /* ================= Data ================= */
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(false)

  /* ================= Fetch from backend ================= */
  async function loadScans() {
    setLoading(true)
    try {
      const res = await fetch(fetchUrl)
      const json = await res.json()

      const mapped = json.data.map((s) => ({
        id: s.scan_id,
        filename: s.case_id,
        url: s.thumbnail,
        dzi: s.dzi,
        scanDate: s.scan_date,
        scanType: s.scan_type
      }))

      setScans(mapped)
    } catch (err) {
      console.error('Failed to fetch scans', err)
      setScans([])
    }
    setLoading(false)
  }

  useEffect(() => {
    if (fetchUrl) loadScans()
  }, [fetchUrl])

  /* ================= Upload Handler ================= */
  const handleUpload = async () => {
    if (!uploadFile || !uploadCaseId) {
      alert("Please select a file and enter a Case ID")
      return
    }

    // Get user_id from localStorage
    const storedUser = localStorage.getItem("auth");
    let userId = null
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        userId = parsed.userId || parsed.id
      } catch (e) {
        console.error("Error parsing user from localstorage", e)
      }
    }

    if (!userId) {
      alert("User not logged in (ID not found in storage)")
      return
    }

    setUploadLoading(true)
    
    // Construct FormData
    const formData = new FormData()
    formData.append("file", uploadFile)
    formData.append("case_id", uploadCaseId)
    formData.append("scan_type", uploadScanType)
    formData.append("user_id", userId)

    try {
      // Assuming your backend runs on the same host or proxy, otherwise add generic base URL
      // Since fetchUrl is passed as prop, we can try to derive base url or use relative
      const response = await fetch("http://localhost:8000/upload", { 
        method: "POST",
        body: formData
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const result = await response.json()
      alert("Upload Successful!")
      
      // Reset and Close
      setUploadModalOpen(false)
      setUploadFile(null)
      setUploadCaseId('')
      
      // Refresh list
      loadScans()

    } catch (error) {
      console.error("Upload error:", error)
      alert("Error uploading file: " + error.message)
    } finally {
      setUploadLoading(false)
    }
  }

  /* ================= Handle Viewer Navigation ================= */
  const openViewer = (item) => {
    const scanType = item.scanType?.toLowerCase() || ''
    
    if (scanType === 'nii' || scanType === 'dicom' || scanType === 'nifti') {
      navigate(`/dcmviewer`)
    } else if (scanType === 'wsi' || scanType === 'slide' || scanType === 'pathology') {
      navigate(`/viewer/${item.id}`)
    } else {
      navigate(`/viewer/${item.id}`)
    }
  }

  /* ================= Filtering + Sorting ================= */
  const filtered = useMemo(() => {
    let arr = scans

    if (query.trim()) {
      const q = query.toLowerCase()
      arr = arr.filter((s) => s.filename.toLowerCase().includes(q))
    }

    if (dateFrom) arr = arr.filter((s) => new Date(s.scanDate) >= new Date(dateFrom))
    if (dateTo) arr = arr.filter((s) => new Date(s.scanDate) <= new Date(dateTo))

    arr = [...arr]
    if (sortBy === 'date_desc') arr.sort((a, b) => new Date(b.scanDate) - new Date(a.scanDate))
    if (sortBy === 'date_asc') arr.sort((a, b) => new Date(a.scanDate) - new Date(b.scanDate))
    if (sortBy === 'name_asc') arr.sort((a, b) => a.filename.localeCompare(b.filename))

    return arr
  }, [scans, query, dateFrom, dateTo, sortBy])

  /* ================= Pagination ================= */
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => {
    if (page > totalPages) setPage(1)
  }, [totalPages, page])

  const fmtDate = (d) => new Date(d).toLocaleString()

  /* ================= UI ================= */
  return (
    <div className="scan-repo p-4">
      <CCard>
        <CCardHeader className="header-row">
          <div className="header-left">
            <h3 className="m-0">Scanned Repository</h3>
            <CBadge color="info">{scans.length}</CBadge>
          </div>

          <div className="header-right">
            <CInputGroup className="search-group">
              <CInputGroupText>Search</CInputGroupText>
              <CFormInput
                placeholder="Search case ID…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
              />
            </CInputGroup>

            {/* BUTTONS GROUP */}
            <div className="view-buttons" style={{ display: 'flex', gap: '8px', zIndex: 1000, position: 'relative' }}>
               
               {/* NEW UPLOAD BUTTON */}
               <CButton 
                color="success" 
                style={{ 
                   display: 'flex', 
                   alignItems: 'center', 
                   gap: '5px',
                   color: '#fff',
                   zIndex: 1001
                }}
                onClick={() => setUploadModalOpen(true)}
              >
                <UploadIcon />
                Upload
              </CButton>

              <button 
                className={`btn btn-${view === 'grid' ? 'primary' : 'secondary'}`}
                style={{ padding: '8px 16px', cursor: 'pointer', zIndex: 1001 }}
                onClick={(e) => { e.preventDefault(); setView('grid'); }}
              >
                Grid
              </button>
              <button 
                className={`btn btn-${view === 'list' ? 'primary' : 'secondary'}`}
                style={{ padding: '8px 16px', cursor: 'pointer', zIndex: 1001 }}
                onClick={(e) => { e.preventDefault(); setView('list'); }}
              >
                List
              </button>
            </div>
          </div>
        </CCardHeader>

        <CCardBody>
          {loading ? (
            <div className="loading">Loading…</div>
          ) : (
            <>
              <div style={{ marginBottom: '10px', padding: '10px', background: '#f0f0f0', borderRadius: '5px' }}>
                <strong>Current View:</strong> {view} | <strong>Items:</strong> {pageSlice.length}
              </div>

              {/* GRID VIEW */}
              {view === 'grid' && (
                <div className="tiny-grid">
                  {pageSlice.map((item) => (
                    <div
                      key={item.id}
                      className="tiny-cell"
                      onClick={() => {
                        setPreviewItem(item)
                        setPreviewOpen(true)
                      }}
                    >
                      <img src={item.url} alt={item.filename} className="tiny-thumb" />
                      <div className="tiny-name">{item.filename}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* LIST VIEW */}
              {view === 'list' && (
                <div className="list-area" style={{ display: 'block', padding: '16px 0' }}>
                  {pageSlice.map((item) => (
                    <div
                      key={item.id}
                      className="list-row"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 16px',
                        border: '1px solid #e0e0e0',
                        borderRadius: '6px',
                        marginBottom: '8px',
                        cursor: 'pointer',
                        background: '#fff',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        setHoverItem(item)
                        e.currentTarget.style.backgroundColor = '#f5f5f5'
                        e.currentTarget.style.transform = 'translateX(4px)'
                      }}
                      onMouseLeave={(e) => {
                        setHoverItem(null)
                        e.currentTarget.style.backgroundColor = '#fff'
                        e.currentTarget.style.transform = 'translateX(0)'
                      }}
                      onMouseMove={(e) => setMousePos({ x: e.clientX + 16, y: e.clientY + 16 })}
                      onClick={() => {
                        setPreviewItem(item)
                        setPreviewOpen(true)
                      }}
                    >
                      <div className="list-content">
                        <div className="filename" style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>
                          {item.filename}
                        </div>
                        <div className="meta" style={{ fontSize: '13px', color: '#666' }}>
                          {fmtDate(item.scanDate)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* PAGINATION */}
              <div className="pagination-area">
                <CPagination>
                  <CPaginationItem disabled={page === 1} onClick={() => setPage(page - 1)}>
                    Prev
                  </CPaginationItem>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <CPaginationItem key={i} active={page === i + 1} onClick={() => setPage(i + 1)}>
                      {i + 1}
                    </CPaginationItem>
                  ))}
                  <CPaginationItem disabled={page === totalPages} onClick={() => setPage(page + 1)}>
                    Next
                  </CPaginationItem>
                </CPagination>
              </div>
            </>
          )}
        </CCardBody>
      </CCard>

      {/* CURSOR PREVIEW */}
      {hoverItem && (
        <img
          src={hoverItem.url}
          alt="preview"
          className="cursor-preview"
          style={{ 
            top: mousePos.y, 
            left: mousePos.x,
            position: 'fixed',
            width: '200px',
            height: '200px',
            objectFit: 'cover',
            border: '2px solid #fff',
            borderRadius: '8px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
            pointerEvents: 'none',
            zIndex: 9999
          }}
        />
      )}

      {/* VIEW PREVIEW MODAL */}
      <CModal visible={previewOpen} onClose={() => setPreviewOpen(false)} size="xl">
        <CModalHeader>
          <CModalTitle>{previewItem?.filename}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {previewItem && (
            <div className="modal-grid">
              <div className="modal-image">
                <img src={previewItem.url} alt={previewItem.filename} style={{ maxWidth: '100%' }} />
              </div>
              <div className="modal-details">
                <div><strong>Date:</strong> {fmtDate(previewItem.scanDate)}</div>
                <div style={{ marginTop: 12 }}>
                  <CButton 
                    color="primary"
                    onClick={() => openViewer(previewItem)}
                  >
                    Open Viewer
                  </CButton>
                </div>
              </div>
            </div>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton onClick={() => setPreviewOpen(false)}>Close</CButton>
        </CModalFooter>
      </CModal>

      {/* UPLOAD MODAL */}
      <CModal visible={uploadModalOpen} onClose={() => setUploadModalOpen(false)}>
        <CModalHeader>
          <CModalTitle>Upload Pathology Scan</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <CFormLabel>Case ID</CFormLabel>
            <CFormInput 
              type="text" 
              placeholder="e.g. TCGA-01" 
              value={uploadCaseId}
              onChange={(e) => setUploadCaseId(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <CFormLabel>Scan Type</CFormLabel>
            <CFormSelect 
              value={uploadScanType} 
              onChange={(e) => setUploadScanType(e.target.value)}
              disabled
            >
              <option value="svs">Pathology (SVS/WSI)</option>
            </CFormSelect>
          </div>
          <div className="mb-3">
            <CFormLabel>Select File (.svs)</CFormLabel>
            <CFormInput 
              type="file" 
              accept=".svs,.tiff,.ndpi"
              onChange={(e) => setUploadFile(e.target.files[0])}
            />
          </div>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setUploadModalOpen(false)}>
            Cancel
          </CButton>
          <CButton color="primary" onClick={handleUpload} disabled={uploadLoading}>
            {uploadLoading ? <><CSpinner size="sm" /> Uploading...</> : 'Upload'}
          </CButton>
        </CModalFooter>
      </CModal>

    </div>
  )
}