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
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import './ScanRepository.css'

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

  /* ================= Data ================= */
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(false)
  /* ================= Fetch from backend ================= */
useEffect(() => {
  async function load() {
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
        scanType: s.scan_type  // Add scan_type here
      }))

      setScans(mapped)
    } catch (err) {
      console.error('Failed to fetch scans', err)
      setScans([])
    }
    setLoading(false)
  }

  if (fetchUrl) load()
}, [fetchUrl])

/* ================= Handle Viewer Navigation ================= */
const openViewer = (item) => {
  const scanType = item.scanType?.toLowerCase() || ''
  
  // Route based on scan_type from database
  if (scanType === 'nii' || scanType === 'dicom' || scanType === 'nifti') {
    // NII or DICOM scans go to dcmviewer
    navigate(`/dcmviewer`)
  } else if (scanType === 'wsi' || scanType === 'slide' || scanType === 'pathology') {
    // Whole slide images go to DZI viewer
    navigate(`/viewer/${item.id}`)
  } else {
    // Default to DZI viewer for unknown types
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

            <div className="view-buttons" style={{ display: 'flex', gap: '8px', zIndex: 1000, position: 'relative' }}>
              <button 
                className={`btn btn-${view === 'grid' ? 'primary' : 'secondary'}`}
                style={{ 
                  padding: '8px 16px',
                  cursor: 'pointer',
                  pointerEvents: 'auto',
                  zIndex: 1001
                }}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  console.log('Grid button clicked!')
                  setView('grid')
                }}
              >
                Grid
              </button>
              <button 
                className={`btn btn-${view === 'list' ? 'primary' : 'secondary'}`}
                style={{ 
                  padding: '8px 16px',
                  cursor: 'pointer',
                  pointerEvents: 'auto',
                  zIndex: 1001
                }}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  console.log('List button clicked!')
                  setView('list')
                }}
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
              {/* DEBUG INFO */}
              <div style={{ marginBottom: '10px', padding: '10px', background: '#f0f0f0', borderRadius: '5px' }}>
                <strong>Current View:</strong> {view} | <strong>Items:</strong> {pageSlice.length}
              </div>

              {/* GRID */}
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

              {/* LIST */}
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
      {/* MODAL */}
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
    </div>
  )
}