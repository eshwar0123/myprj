import React, { useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CForm,
  CFormLabel,
  CButton,
  CRow,
  CCol,
  CFormCheck,
} from '@coreui/react'
import { useNavigate } from 'react-router-dom'

/* ================= QUESTIONS ================= */


const defaultQuestions = [
    {
      id: 1,
      question: 'What type of decision making does this role require most often?',
      options: [
        'Setting a confident direction with incomplete data',
        'Aligning team members before moving forward',
        'Careful analysis and risk consideration',
        'Independent action with minimal oversight',
      ],
      selectedOption: '',
    },
    {
      id: 2,
      question: 'This role creates the most value by:',
      options: [
        'Driving initiatives and influencing direction',
        'Building relationships and stakeholder alignment',
        'Ensuring quality and structured execution',
        'Independent ownership and problem solving',
      ],
      selectedOption: '',
    },
    {
      id: 3,
      question: 'Under pressure, the role MOST requires someone to:',
      options: [
        'Step in, create clarity, and make decisions',
        'Maintain team cohesion and communication',
        'Slow down and ensure accuracy',
        'Work independently and power through',
      ],
      selectedOption: '',
    },
  {
    id: 4,
    question: 'Success in this role depends MOST on:',
    options: [
      'Execution quality and consistency',
      'Relationship management and communication',
      'Direction setting and strategic influence',
      'Independent initiative and problem solving',
    ],
    selectedOption: '',
  },
  {
    id: 5,
    question: 'The behavioral trait MOST predictive of success here is:',
    options: [
      'Strategic guidance and clarity',
      'Empathy and collaboration',
      'Detail orientation and structured execution',
      'Autonomy and resilience',
    ],
    selectedOption: '',
  },
  {
    id: 6,
    question: 'If the role requires influencing others, what style works best?',
    options: [
      'Direct, decisive, and confident',
      'Relational, supportive, trust building',
      'Structured, clear, evidence based',
      'Quiet, independent, lead by example',
    ],
    selectedOption: '',
  },
  {
    id: 7,
    question: 'People who thrive in this role are motivated by:',
    options: [
      'Achievement and visible progress',
      'Contribution and team impact',
      'Mastery and depth of expertise',
      'Autonomy and ownership',
    ],
    selectedOption: '',
  },
  {
    id: 8,
    question: 'The strongest performers in this role tend to prefer:',
    options: [
      'Structured goals and measurable outcomes',
      'Collaborative wins and shared success',
      'Technical depth and problem solving',
      'Flexible work patterns with independence',
    ],
    selectedOption: '',
  },
  {
    id: 9,
    question: 'When someone excels here, it is usually because they value:',
    options: [
      'Making an impact',
      'Helping the team and stakeholders',
      'Becoming an expert',
      'Working independently',
    ],
    selectedOption: '',
  },
  {
    id: 10,
    question: 'Which reward structure aligns best with this role?',
    options: [
      'Visible progress and measurable success',
      'Collaboration and people outcomes',
      'Skill building and complexity',
      'Flexibility and personal ownership',
    ],
    selectedOption: '',
  },
  {
    id: 11,
    question: 'The work environment for this role is best described as:',
    options: [
      'Fast paced, ambiguous, shifting',
      'Collaborative, relational, team driven',
      'Structured, predictable, process driven',
      'Independent, quiet, self directed',
    ],
    selectedOption: '',
  },
  {
    id: 12,
    question: 'Stakeholder complexity in this role is:',
    options: [
      'High, requires influence and alignment',
      'Moderate, requires coordination',
      'Low, mostly task ownership',
      'Very high, senior navigation',
    ],
    selectedOption: '',
  },
  {
    id: 13,
    question: 'The level of structure this role offers is:',
    options: ['High', 'Moderate', 'Low', 'Very low'],
    selectedOption: '',
  },
  {
    id: 14,
    question: 'The communication cadence needed to succeed in this role is:',
    options: [
      'High touch, frequent interaction',
      'Moderate and consistent',
      'Low, mostly asynchronous',
      'Variable depending on stakeholders',
    ],
    selectedOption: '',
  },
  {
    id: 15,
    question: 'The role’s work style is:',
    options: [
      'Highly collaborative',
      'Balanced between independent and team work',
      'Mostly independent',
      'Dynamic and shifting',
    ],
    selectedOption: '',
  },
  {
    id: 16,
    question: 'The pace of work required is:',
    options: [
      'Rapid, high urgency',
      'Steady with predictable cycles',
      'Slow and methodical',
      'Variable',
    ],
    selectedOption: '',
  },
  {
    id: 17,
    question: 'The most common stress in this role is:',
    options: [
      'High ambiguity and unclear inputs',
      'Emotional load and stakeholder conflict',
      'High accuracy and low error tolerance',
      'Isolation and self regulation',
    ],
    selectedOption: '',
  },
  {
    id: 18,
    question: 'When pressure peaks, the role requires:',
    options: [
      'Fast, directional decisions',
      'Stabilizing group dynamics',
      'Deep focus and error control',
      'Quiet, independent problem solving',
    ],
    selectedOption: '',
  },
  {
    id: 19,
    question: 'The worst-case failure mode in this role is:',
    options: [
      'Poor direction or misalignment',
      'Breakdown in team communication',
      'Quality or accuracy failure',
      'Lack of ownership or initiative',
    ],
    selectedOption: '',
  },
  {
    id: 20,
    question: 'Most burnout in this role comes from:',
    options: [
      'Pressure to drive outcomes',
      'Emotional and relational strain',
      'Attention to detail overload',
      'Isolation and lack of support',
    ],
    selectedOption: '',
  },
  {
    id: 21,
    question: 'This role provides growth primarily through:',
    options: [
      'Leadership expansion',
      'Stakeholder orchestration',
      'Technical mastery',
      'Autonomy and ownership',
    ],
    selectedOption: '',
  },
  {
    id: 22,
    question: 'The next level role typically involves:',
    options: [
      'Leading teams',
      'Cross functional influence',
      'Expert depth',
      'Independent strategic decision making',
    ],
    selectedOption: '',
  },
  {
    id: 23,
    question: 'The behavioral trajectory best aligned to this role is:',
    options: [
      'Toward vision and influence',
      'Toward relational leadership',
      'Toward analytical depth',
      'Toward entrepreneurial independence',
    ],
    selectedOption: '',
  },
  {
    id: 24,
    question: 'This role rewards individuals who grow by:',
    options: [
      'Driving direction',
      'Improving team dynamics',
      'Increasing precision',
      'Increasing autonomy',
    ],
    selectedOption: '',
  },
  {
    id: 25,
    question: 'Over 12 to 24 months, success evolves into:',
    options: [
      'Broader leadership',
      'Stronger stakeholder trust',
      'Deeper quality control',
      'Independent initiative',
    ],
    selectedOption: '',
  },
  // 🔹 KEEP YOUR SAME 25 QUESTIONS HERE (UNCHANGED)
  // id: 1 ... id: 25
]

/* ================= CONFIG ================= */

const QUESTIONS_PER_PAGE = 5

/* ================= COMPONENT ================= */

const CompanyQuestionnaire = () => {
  const navigate = useNavigate()

  const [questions, setQuestions] = useState(defaultQuestions)
  const [page, setPage] = useState(1)

  const totalPages = Math.ceil(questions.length / QUESTIONS_PER_PAGE)

  const startIndex = (page - 1) * QUESTIONS_PER_PAGE
  const endIndex = startIndex + QUESTIONS_PER_PAGE
  const pageQuestions = questions.slice(startIndex, endIndex)

  const selectOption = (id, option) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, selectedOption: option } : q
      )
    )
  }

  const goNext = () => {
    if (page < totalPages) setPage(page + 1)
  }

  const goPrev = () => {
    if (page > 1) setPage(page - 1)
  }

  const handleSubmit = () => {
    console.log('Company Questionnaire Saved:', questions)
    navigate('/dashboard')
  }

  const allAnsweredOnPage = pageQuestions.every(
    (q) => q.selectedOption && q.selectedOption !== ''
  )

  return (
    <div style={{  margin: '0 auto', padding: '30px' }}>
    <CCard style={{ borderRadius: 18 }}>
      <CCardHeader>
        <strong>Company Questionnaire</strong>
      </CCardHeader>

      <CCardBody>
        <CForm>
          {/* ================= QUESTIONS ================= */}
          {pageQuestions.map((q, index) => (
            <CRow key={q.id} className="mb-4">
              <CCol md={12}>
                <CFormLabel>
                  <strong>
                    {startIndex + index + 1}. {q.question}
                  </strong>
                </CFormLabel>
              </CCol>

              <CCol md={12} className="mt-2">
                {q.options.map((opt, idx) => (
                  <CFormCheck
                    key={idx}
                    type="radio"
                    name={`question-${q.id}`}
                    label={opt}
                    checked={q.selectedOption === opt}
                    onChange={() => selectOption(q.id, opt)}
                    className="mb-2"
                  />
                ))}
              </CCol>
            </CRow>
          ))}

          {/* ================= FOOTER ================= */}
          <div
            className="d-flex justify-content-between align-items-center mt-4"
            style={{
              borderTop: '1px solid #e5e7eb',
              paddingTop: 16,
            }}
          >
            <CButton
              color="secondary"
              variant="outline"
              disabled={page === 1}
              onClick={goPrev}
            >
              Previous
            </CButton>

            <div style={{ fontWeight: 600 }}>
              Page {page} / {totalPages}
            </div>

            {page < totalPages ? (
              <CButton
                color="primary"
                onClick={goNext}
                disabled={!allAnsweredOnPage}
              >
                Save & Next
              </CButton>
            ) : (
              <CButton
                color="success"
                onClick={handleSubmit}
                disabled={!allAnsweredOnPage}
              >
                Save & Finish
              </CButton>
            )}
          </div>
        </CForm>
      </CCardBody>
    </CCard>
    </div>
  )
}

export default CompanyQuestionnaire
