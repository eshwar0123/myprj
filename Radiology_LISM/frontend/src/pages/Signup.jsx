import React, { useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"

import logo from "../assets/GenPhase.png"

import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
} from "@coreui/react"

import CIcon from "@coreui/icons-react"
import {
  cilUser,
  cilEnvelopeClosed,
  cilBriefcase,
  cilLockLocked,
} from "@coreui/icons"

import { FcGoogle } from "react-icons/fc"

const API_BASE = "http://localhost:8000"
const OTP_LENGTH = 6

const inputStyle = { backgroundColor: "#fff", color: "#111827" }
const iconStyle = { backgroundColor: "#1f2937", color: "#fff" }

const otpBoxStyle = {
  width: 44,
  height: 44,
  borderRadius: 8,
  border: "1px solid #d1d5db",
  textAlign: "center",
  fontSize: 18,
  fontWeight: 600,
}

const Signup = () => {
  const navigate = useNavigate()

  const [role, setRole] = useState("radiology")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [organizationName, setOrganizationName] = useState("")
  const [email, setEmail] = useState("")

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""))
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)

  const otpRefs = useRef([])

  /* SEND OTP */
  const handleSendOtp = async () => {
    if (!email) return alert("Enter email")
    try {
      await axios.post(`${API_BASE}/auth/send-otp`, { email })
      setOtpSent(true)
    } catch (e) {
      alert(e.response?.data?.detail || "OTP failed")
    }
  }

  /* VERIFY OTP */
  const handleVerifyOtp = async () => {
    const code = otp.join("")
    if (code.length !== OTP_LENGTH) return alert("Enter full OTP")

    try {
      await axios.post(`${API_BASE}/auth/verify-otp`, {
        email,
        otp: code,
      })
      setOtpVerified(true)
    } catch (e) {
      alert(e.response?.data?.detail || "Invalid OTP")
    }
  }

  /* FINAL REGISTER */
  const handleRegister = async () => {
    if (!password || password !== confirmPassword) {
      return alert("Passwords do not match")
    }

    try {
      await axios.post(`${API_BASE}/auth/set-password`, {
        email,
        password,
        role,
        first_name: role === "radiology" ? firstName : null,
        last_name: role === "radiology" ? lastName : null,
        organization_name:
          role === "organization" ? organizationName : null,
      })

      alert("Registration successful")
      navigate("/login")
    } catch (e) {
      alert(e.response?.data?.detail || "Registration failed")
    }
  }

  return (
    <div
      className="min-vh-100 d-flex align-items-center bg-light"
      style={{ position: "relative" }}
    >
      {/* ✅ GENPHASE LOGO */}
      <img
        src={logo}
        alt="GenPhase"
        style={{
          position: "absolute",
          top: 20,
          left: 24,
          height: 48,
          objectFit: "contain",
        }}
      />

      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={6}>
            <CCard style={{ borderRadius: 16, position: "relative" }}>
              <CButton
                style={{
                  position: "absolute",
                  top: 16,
                  right: 16,
                  backgroundColor: "#7c4dd1",
                  borderRadius: 20,
                }}
                onClick={() => navigate("/login")}
              >
                ← Back
              </CButton>

              <CCardBody style={{ padding: 32 }}>
                <h2>Register</h2>
                <p>Select account type</p>

                {/* ROLE */}
                <CRow className="mb-4 text-center">
                  <CCol>
                    <div
                      onClick={() => setRole("radiology")}
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        cursor: "pointer",
                        background:
                          role === "radiology" ? "#7c4dd1" : "#f3eefc",
                        color:
                          role === "radiology" ? "#fff" : "#4b2c88",
                      }}
                    >
                      <CIcon icon={cilUser} /> Radiology
                    </div>
                  </CCol>
                  <CCol>
                    <div
                      onClick={() => setRole("organization")}
                      style={{
                        padding: 16,
                        borderRadius: 12,
                        cursor: "pointer",
                        background:
                          role === "organization" ? "#7c4dd1" : "#f3eefc",
                        color:
                          role === "organization" ? "#fff" : "#4b2c88",
                      }}
                    >
                      <CIcon icon={cilBriefcase} /> Organization
                    </div>
                  </CCol>
                </CRow>

                <CForm>
                  {role === "radiology" && (
                    <>
                      <CInputGroup className="mb-3">
                        <CInputGroupText style={iconStyle}>
                          <CIcon icon={cilUser} />
                        </CInputGroupText>
                        <CFormInput
                          style={inputStyle}
                          placeholder="First Name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                        />
                      </CInputGroup>

                      <CInputGroup className="mb-3">
                        <CInputGroupText style={iconStyle}>
                          <CIcon icon={cilUser} />
                        </CInputGroupText>
                        <CFormInput
                          style={inputStyle}
                          placeholder="Last Name"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                        />
                      </CInputGroup>
                    </>
                  )}

                  {role === "organization" && (
                    <CInputGroup className="mb-3">
                      <CInputGroupText style={iconStyle}>
                        <CIcon icon={cilBriefcase} />
                      </CInputGroupText>
                      <CFormInput
                        style={inputStyle}
                        placeholder="Company Name"
                        value={organizationName}
                        onChange={(e) =>
                          setOrganizationName(e.target.value)
                        }
                      />
                    </CInputGroup>
                  )}

                  <CInputGroup className="mb-3">
                    <CInputGroupText style={iconStyle}>
                      <CIcon icon={cilEnvelopeClosed} />
                    </CInputGroupText>
                    <CFormInput
                      style={inputStyle}
                      value={email}
                      disabled={otpVerified}
                      placeholder="Email"
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </CInputGroup>

                  {!otpSent && !otpVerified && (
                    <div
                      style={{ textAlign: "right", cursor: "pointer" }}
                      onClick={handleSendOtp}
                    >
                      Get Verification Code
                    </div>
                  )}

                  {otpSent && !otpVerified && (
                    <div style={{ display: "flex", gap: 8 }}>
                      {otp.map((v, i) => (
                        <input
                          key={i}
                          style={otpBoxStyle}
                          maxLength={1}
                          ref={(el) => (otpRefs.current[i] = el)}
                          value={v}
                          onChange={(e) => {
                            const n = [...otp]
                            n[i] = e.target.value
                            setOtp(n)
                            if (e.target.value && i < 5)
                              otpRefs.current[i + 1].focus()
                          }}
                        />
                      ))}
                      <CButton onClick={handleVerifyOtp}>
                        Verify
                      </CButton>
                    </div>
                  )}

                  {otpVerified && (
                    <>
                      <CInputGroup className="mt-3">
                        <CInputGroupText style={iconStyle}>
                          <CIcon icon={cilLockLocked} />
                        </CInputGroupText>
                        <CFormInput
                          type="password"
                          placeholder="Password"
                          value={password}
                          onChange={(e) =>
                            setPassword(e.target.value)
                          }
                        />
                      </CInputGroup>

                      <CInputGroup className="mt-3">
                        <CInputGroupText style={iconStyle}>
                          <CIcon icon={cilLockLocked} />
                        </CInputGroupText>
                        <CFormInput
                          type="password"
                          placeholder="Confirm Password"
                          value={confirmPassword}
                          onChange={(e) =>
                            setConfirmPassword(e.target.value)
                          }
                        />
                      </CInputGroup>

                      <CButton
                        className="mt-4"
                        color="primary"
                        style={{ width: "100%" }}
                        onClick={handleRegister}
                      >
                        Complete Registration
                      </CButton>
                    </>
                  )}

                  <div className="text-center my-3">OR</div>
                  <CButton style={{ width: "100%" }}>
                    <FcGoogle /> Sign up with Google
                  </CButton>
                </CForm>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Signup
