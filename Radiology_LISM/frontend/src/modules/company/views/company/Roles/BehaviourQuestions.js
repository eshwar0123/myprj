import React, { useEffect, useMemo, useState } from 'react'
import { CCard, CCardBody, CCardHeader, CBadge, CAlert } from '@coreui/react'
import { apptheme } from '../../../views/theme/colors/apptheme'
import api from '../../../../../shared/api/axios'
import KeywordWheel from '../../../../../shared/components/KeywordWheel'

export default function BehaviourQuestions({ roleId, roleName }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    const load = async () => {
      if (!roleId) return
      try {
        setLoading(true)
        setErr('')
        const res = await api.get('/company/questionnaire/answers', { params: { role_id: roleId } })
        setItems(res.data?.items || [])
      } catch (e) {
        setErr(e?.response?.data?.detail || 'Failed to load behaviour answers.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [roleId])

  const totals = useMemo(() => {
    const sum = {
      contributing: 0, processing: 0, persevering: 0, self_directing: 0,
      adapting: 0, leadership: 0, achieving: 0, producing: 0,
    }
    items.forEach((r) => {
      Object.keys(sum).forEach((k) => (sum[k] += Number(r[k] || 0)))
    })
    return sum
  }, [items])

  return (
    <div>
      {/* optional: keep wheel */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
        <div style={{ transform: 'scale(1.15)', transformOrigin: 'center' }}>
          <KeywordWheel compact />
        </div>
      </div>

      <div
        style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 12, marginTop: 16, paddingBottom: 8,
          borderBottom: '1px solid rgba(15,23,42,0.08)',
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 16 }}>
          Behaviour Analysis — <span style={{ fontWeight: 800 }}>{roleName || '-'}</span>
        </div>
        <CBadge color="info">{items.length} Answers</CBadge>
      </div>

      {err && <CAlert color="danger">{err}</CAlert>}
      {loading && <div style={{ fontWeight: 800, color: '#64748b' }}>Loading…</div>}

      {!loading && !err && items.length === 0 && (
        <div style={{ fontWeight: 800, color: '#64748b' }}>No answers found for this role.</div>
      )}

      {items.map((r) => (
        <CCard key={r.question_no} className="mb-3" style={apptheme?.card?.base ?? { borderRadius: 14 }}>
          <CCardHeader style={apptheme?.card?.header ?? {}}>
            <strong>{r.question_no}. {r.question_text}</strong>
          </CCardHeader>
          <CCardBody>
            <div style={{ fontWeight: 900, marginBottom: 6 }}>Selected Answer</div>
            <div style={{ padding: 10, borderRadius: 12, border: '1px solid rgba(15,23,42,0.10)', background: 'rgba(248,250,252,0.7)' }}>
              {r.answered_option_text || '-'}
            </div>
          </CCardBody>
        </CCard>
      ))}
    </div>
  )
}
