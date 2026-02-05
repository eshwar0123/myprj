import React from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { CCard, CCardBody, CCardHeader, CButton, CRow, CCol, CBadge } from '@coreui/react'
import { apptheme } from "../theme/colors/apptheme";


const CandidateProfilePage = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { state } = useLocation()

  // We pass candidate via navigation state from Role1Page
  const candidate = state?.candidate

  if (!candidate) {
    return (
      <div style={{ padding: 24 }}>
        <CCard style={apptheme.card.base}>
          <CCardHeader style={apptheme.card.header}>
            <strong>Candidate Profile</strong>
          </CCardHeader>
          <CCardBody>
            <p>
              Candidate data not found (ID: {id}). Please go back and open via "View Profile".
            </p>
            <CButton color="secondary" onClick={() => navigate(-1)}>
              Back
            </CButton>
          </CCardBody>
        </CCard>
      </div>
    )
  }

  return (
    <div style={{ padding: 24 }}>
      <CCard style={apptheme.card.base}>
        <CCardHeader style={apptheme.card.header}>
          <strong>Candidate Details</strong>
        </CCardHeader>

        <CCardBody>
          <CRow className="g-4">
            <CCol md={4} className="text-center">
              <img
                src={candidate.profileImage}
                alt=""
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: `3px solid ${apptheme.colors.border}`,
                }}
              />
              <h5 className="mt-3 mb-1">{candidate.name}</h5>
              <CBadge color="info">{candidate.roleApplied || 'Role'}</CBadge>
              <div className="mt-2">
                <CBadge color="success" style={{ marginRight: 8 }}>
                  {candidate.score}
                </CBadge>
                <CBadge color="secondary">{candidate.jobType}</CBadge>
              </div>
            </CCol>

            <CCol md={8}>
              <p><strong>Email:</strong> {candidate.email}</p>
              <p><strong>Phone:</strong> {candidate.phone}</p>
              <p><strong>Location:</strong> {candidate.address}</p>
              <p><strong>Experience:</strong> {candidate.experience || '-'}</p>
              <p>
                <strong>Skills:</strong>{' '}
                {(candidate.skills || []).length ? candidate.skills.join(', ') : '-'}
              </p>

              <div className="d-flex gap-2 mt-3">
                <CButton color="primary" variant="outline" onClick={() => navigate(-1)}>
                  Back
                </CButton>

                {/* ✅ Resume PDF Link 
                {candidate.resumePdf ? (
                  <CButton
                    color="primary"
                    onClick={() => window.open(candidate.resumePdf, '_blank', 'noopener,noreferrer')}
                  >
                    View Resume (PDF)
                  </CButton>
                ) : (
                  <CButton color="primary" disabled>
                    Resume not available
                  </CButton>
                )} */}

                {/* Optional: download 
                {candidate.resumePdf ? (
                  <a
                    href={candidate.resumePdf}
                    download
                    style={{ textDecoration: 'none' }}
                  >
                    <CButton color="success">Download Resume</CButton>
                  </a>
                ) : null} */}
              </div>
            </CCol>
          </CRow>
        </CCardBody>
      </CCard>
    </div>
  )
}

export default CandidateProfilePage






