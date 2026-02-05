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
  CFormSelect,
  CFormLabel,
  CSpinner
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import './ScanRepository.css'

export default function ScanRepository({ fetchUrl }) {
  const navigate = useNavigate()

  /* ================= STATE ================= */
  const [view, setView] = useState('grid')
  const [scans, setScans] = useState([])
  const [loading, setLoading] = useState(false)

  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('date_desc')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 48

  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewItem, setPreviewItem] = useState(null)

  const [uploadVisible, setUploadVisible] = useState(false)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadForm, setUploadForm] = useState({
    caseId: '',
    scanType: 'MRI',
    file: null
  })

  /* ================= FETCH ================= */
  const loadScans = async () => {
    setLoading(true)
    try {
      const res = await fetch(fetchUrl)
      const json = await res.json()

      const mapped = json.data.map((s) => ({
        id: s.scan_id,
        caseId: s.case_id,
        filename: s.filename,
        thumbnail: s.thumbnail,
        fileUrl: s.file_url,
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

  /* ================= VIEWER ================= */
  const openViewer = (item) => {
    navigate('/dcmviewer', {
      state: { fileUrl: item.fileUrl, filename: item.filename }
    })
  }

  /* ================= UPLOAD ================= */
  const handleUpload = async () => {
    if (!uploadForm.file || !uploadForm.caseId) {
      alert('Please provide Case ID and File')
      return
    }

    const authString = localStorage.getItem('auth')
    if (!authString) {
      alert('Not logged in')
      return
    }

    const userId = JSON.parse(authString).userId
    if (!userId) {
      alert('Invalid user session')
      return
    }

    setUploadLoading(true)

    const formData = new FormData()
    formData.append('file', uploadForm.file)
    formData.append('case_id', uploadForm.caseId)
    formData.append('scan_type', uploadForm.scanType)
    formData.append('user_id', userId)

    const isZip = uploadForm.file.name.toLowerCase().endsWith('.zip')

    const uploadUrl = isZip
      ? 'http://localhost:8000/upload-dicom'
      : 'http://localhost:8000/upload'

    try {
      const res = await fetch(uploadUrl, {
        method: 'POST',
        body: formData
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Upload failed')
      }

      setUploadVisible(false)
      setUploadForm({ caseId: '', scanType: 'MRI', file: null })
      loadScans()
    } catch (e) {
      alert(e.message)
    }

    setUploadLoading(false)
  }

  /* ================= FILTER ================= */
  const filtered = useMemo(() => {
    let arr = [...scans]

    if (query.trim()) {
      const q = query.toLowerCase()
      arr = arr.filter((s) => s.caseId.toLowerCase().includes(q))
    }

    if (sortBy === 'date_desc')
      arr.sort((a, b) => new Date(b.scanDate) - new Date(a.scanDate))
    if (sortBy === 'date_asc')
      arr.sort((a, b) => new Date(a.scanDate) - new Date(b.scanDate))
    if (sortBy === 'name_asc')
      arr.sort((a, b) => a.caseId.localeCompare(b.caseId))

    return arr
  }, [scans, query, sortBy])

  /* ================= PAGINATION ================= */
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageSlice = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => {
    if (page > totalPages) setPage(1)
  }, [totalPages])

  return (
    <div className="scan-repo p-4">
      <CCard>
        <CCardHeader className="header-row">
          <div className="header-left">
            <h3>Scan Repository</h3>
            <CBadge color="info">{scans.length}</CBadge>

            <CButton
              size="sm"
              color="success"
              className="ms-3"
              onClick={() => setUploadVisible(true)}
            >
              + Upload
            </CButton>
          </div>

          <div className="header-right">
            <CInputGroup>
              <CInputGroupText>Search</CInputGroupText>
              <CFormInput
                placeholder="Case ID"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </CInputGroup>
          </div>
        </CCardHeader>

        <CCardBody>
          {loading ? (
            <div className="text-center"><CSpinner /></div>
          ) : (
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
                  {item.thumbnail ? (
                    <img src={item.thumbnail} className="tiny-thumb" />
                  ) : (
                    <div className="tiny-thumb placeholder">{item.scanType}</div>
                  )}
                  <div className="tiny-name">{item.caseId}</div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <CPagination align="center">
              {[...Array(totalPages)].map((_, i) => (
                <CPaginationItem
                  key={i}
                  active={i + 1 === page}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </CPaginationItem>
              ))}
            </CPagination>
          )}
        </CCardBody>
      </CCard>

      {/* PREVIEW */}
      <CModal visible={previewOpen} onClose={() => setPreviewOpen(false)} size="lg">
        <CModalHeader>
          <CModalTitle>{previewItem?.caseId}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {previewItem?.thumbnail ? (
            <img src={previewItem.thumbnail} className="preview-img" />
          ) : (
            <div className="preview-placeholder">{previewItem?.scanType}</div>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => setPreviewOpen(false)}>
            Close
          </CButton>
          <CButton
            color="primary"
            onClick={() => {
              setPreviewOpen(false)
              openViewer(previewItem)
            }}
          >
            Open Viewer
          </CButton>
        </CModalFooter>
      </CModal>

      {/* UPLOAD */}
      <CModal visible={uploadVisible} onClose={() => setUploadVisible(false)}>
        <CModalHeader>
          <CModalTitle>Upload Scan (NIfTI / DICOM ZIP)</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CFormLabel>Case ID</CFormLabel>
          <CFormInput
            value={uploadForm.caseId}
            onChange={(e) =>
              setUploadForm({ ...uploadForm, caseId: e.target.value })
            }
          />

          <CFormLabel className="mt-3">Scan Type</CFormLabel>
          <CFormSelect
            value={uploadForm.scanType}
            onChange={(e) =>
              setUploadForm({ ...uploadForm, scanType: e.target.value })
            }
          >
            <option>MRI</option>
            <option>CT</option>
            <option>XRAY</option>
            <option>PET</option>
          </CFormSelect>

          <CFormLabel className="mt-3">File</CFormLabel>
          <CFormInput
            type="file"
            accept=".nii,.nii.gz,.zip"
            onChange={(e) =>
              setUploadForm({ ...uploadForm, file: e.target.files[0] })
            }
          />
        </CModalBody>
        <CModalFooter>
          <CButton onClick={() => setUploadVisible(false)}>Cancel</CButton>
          <CButton
            color="success"
            disabled={uploadLoading}
            onClick={handleUpload}
          >
            {uploadLoading ? <CSpinner size="sm" /> : 'Upload'}
          </CButton>
        </CModalFooter>
      </CModal>
    </div>
  )
}
