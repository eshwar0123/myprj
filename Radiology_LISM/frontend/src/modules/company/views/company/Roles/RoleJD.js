import React from 'react'
import { CCard, CCardBody, CContainer, CBadge } from '@coreui/react'
import { apptheme } from '../../../views/theme/colors/apptheme'

export default function RoleJD({ role }) {
  const t = apptheme.layout?.pages?.legal ?? {}

  if (!role) {
    return <div style={{ padding: 12, fontWeight: 700, color: '#64748b' }}>No role selected.</div>
  }

  const primary = role.primarySkills || []
  const secondary = role.secondarySkills || []

  const row = {
    display: 'grid',
    gridTemplateColumns: '180px 1fr',
    gap: 10,
    padding: '6px 0',
    borderBottom: '1px dashed rgba(15,23,42,0.08)',
    alignItems: 'start',
  }

  const label = { fontWeight: 800, color: '#0f172a' }
  const value = { color: t.textColor ?? '#0f172a' }

  return (
    <CContainer fluid className="px-2 py-2">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <h4 style={{ color: t.titleColor, margin: 0, fontWeight: 900 }}>
          {role.jobTitle || 'Job Description'}
          <span style={{ marginLeft: 10, fontSize: 14, fontWeight: 900, color: '#64748b' }}>
            (Role ID: {role.role_id || role.roleId || '-'})
          </span>
        </h4>
      </div>

      <CCard style={{ borderRadius: 14, background: t.cardBg }}>
        <CCardBody style={{ color: t.textColor, lineHeight: '1.7', fontSize: 16 }}>
          {/* TOP DETAILS */}
          <div style={{ border: '1px solid rgba(15,23,42,0.08)', borderRadius: 14, padding: 14, background: '#fff' }}>
            <div style={row}><div style={label}>Department</div><div style={value}>{role.department || '-'}</div></div>
            <div style={row}><div style={label}>Role Level</div><div style={value}>{role.roleLevel || '-'}</div></div>
            <div style={row}><div style={label}>Employment Type</div><div style={value}>{role.employmentType || '-'}</div></div>
            <div style={row}><div style={label}>Work Mode</div><div style={value}>{role.workMode || '-'}</div></div>
            <div style={row}><div style={label}>Location</div><div style={value}>{role.location || '-'}</div></div>

            <div style={row}><div style={label}>Openings</div><div style={value}>{role.openings ?? '-'}</div></div>
            <div style={row}><div style={label}>Urgency</div><div style={value}>{role.urgency || '-'}</div></div>
            <div style={{ ...row, borderBottom: 'none' }}>
              <div style={label}>Expected Joining</div><div style={value}>{role.expectedJoining || '-'}</div>
            </div>
          </div>

          {/* CONTENT */}
          <div className="mt-3" style={{ borderTop: '1px solid rgba(15,23,42,0.08)', paddingTop: 12 }}>
            <div style={{ fontWeight: 900, marginBottom: 6 }}>Summary</div>
            <div style={{ whiteSpace: 'pre-wrap' }}>{role.summary || '-'}</div>

            <div className="mt-3" style={{ fontWeight: 900, marginBottom: 6 }}>Responsibilities</div>
            <div style={{ whiteSpace: 'pre-wrap' }}>{role.responsibilities || '-'}</div>

            <div className="mt-3" style={{ fontWeight: 900, marginBottom: 6 }}>Requirements</div>
            <div style={{ whiteSpace: 'pre-wrap' }}>{role.requirements || '-'}</div>
          </div>

          {/* EXPERIENCE + EDUCATION */}
          <div className="mt-3" style={{ borderTop: '1px solid rgba(15,23,42,0.08)', paddingTop: 12 }}>
            <div style={row}><div style={label}>Experience</div><div style={value}>{role.minExp ?? '-'} – {role.maxExp ?? '-'} years</div></div>
            <div style={{ ...row, borderBottom: 'none' }}><div style={label}>Education</div><div style={value}>{role.education || '-'}</div></div>
          </div>

          {/* SKILLS */}
          <div className="mt-3" style={{ borderTop: '1px solid rgba(15,23,42,0.08)', paddingTop: 12 }}>
            <div style={{ fontWeight: 900, marginBottom: 6 }}>Primary Skills</div>
            <div className="d-flex flex-wrap gap-2">
              {primary.length ? primary.map((s) => <CBadge key={s} color="info">{s}</CBadge>) : <span>-</span>}
            </div>

            <div className="mt-3" style={{ fontWeight: 900, marginBottom: 6 }}>Secondary Skills</div>
            <div className="d-flex flex-wrap gap-2">
              {secondary.length ? secondary.map((s) => <CBadge key={s} color="secondary">{s}</CBadge>) : <span>-</span>}
            </div>
          </div>

          {/* SALARY */}
          <div className="mt-3" style={{ borderTop: '1px solid rgba(15,23,42,0.08)', paddingTop: 12 }}>
            <div style={row}>
              <div style={label}>Salary</div>
              <div style={value}>
                {role.salaryMin ?? '-'} – {role.salaryMax ?? '-'} {role.currency || ''}
                {role.negotiable ? ' (Negotiable)' : ' (Not negotiable)'}
              </div>
            </div>
          </div>
        </CCardBody>
      </CCard>
    </CContainer>
  )
}
