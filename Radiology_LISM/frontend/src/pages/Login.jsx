import React, { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import logo from "../assets/GenPhase.png"

import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CAlert,
} from "@coreui/react"

import CIcon from "@coreui/icons-react"
import { cilLockLocked, cilUser } from "@coreui/icons"

import { API } from "../api"
import { apptheme } from "../modules/candidate/views/theme/colors/apptheme"

const Login = () => {
  const navigate = useNavigate()

  /* =========================
     FORM STATE
  ========================= */
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  /* =========================
     UI STATE
  ========================= */
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  /* =========================
     AUTO REDIRECT
  ========================= */
  useEffect(() => {
    const auth = localStorage.getItem("auth")
    if (!auth) return

    const parsedAuth = JSON.parse(auth)
    const role = parsedAuth?.role

    if (role === "organization") {
      navigate("/organization/dashboard", { replace: true })
    } else if (role === "radiology") {
      navigate("/radiology/dashboard", { replace: true })
    } else {
      navigate("/dashboard", { replace: true })
    }
  }, [navigate])

  /* =========================
     LOGIN HANDLER
  ========================= */
  const handleLogin = async (e) => {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Please fill all fields")
      return
    }

    try {
      setLoading(true)

      const res = await API.post("/login", { email, password })
      const user = res.data.user

      localStorage.setItem(
        "auth",
        JSON.stringify({
          isLoggedIn: true,
          userId: user.user_id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.role,
        })
      )

      localStorage.setItem("role", user.role)

      if (user.role === "organization") {
        navigate("/organization/dashboard", { replace: true })
      } else if (user.role === "radiology") {
        navigate("/radiology/dashboard", { replace: true })
      } else {
        navigate("/dashboard", { replace: true })
      }
    } catch (err) {
      setError(err?.response?.data?.detail || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  /* =========================
     UI
  ========================= */
  return (
    <div
      className="min-vh-100 d-flex flex-row align-items-center"
      style={{ background: apptheme.gradients.authBg, position: "relative" }}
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
          <CCol md={8}>
            <CCardGroup>

              {/* LOGIN CARD */}
              <CCard
                className="p-4"
                style={{ ...apptheme.card.authLeft, width: "56%" }}
              >
                <CCardBody>
                  <CForm onSubmit={handleLogin}>
                    <h1>Login</h1>
                    <p className="text-body-secondary">
                      Sign in to your account
                    </p>

                    {error && <CAlert color="danger">{error}</CAlert>}

                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </CInputGroup>

                    <CInputGroup className="mb-4">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>

                      <CFormInput
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />

                      <CButton
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          background: apptheme.colors.primary2,
                          border: "none",
                          color: "#fff",
                          fontWeight: 600,
                        }}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </CButton>
                    </CInputGroup>

                    <CButton type="submit" color="primary" disabled={loading}>
                      {loading ? "Logging in..." : "Login"}
                    </CButton>
                  </CForm>
                </CCardBody>
              </CCard>

              {/* SIGNUP CARD */}
              <CCard
                className="py-5"
                style={{ width: "44%", ...apptheme.card.authRight }}
              >
                <CCardBody className="text-center">
                  <h2>Sign up</h2>
                  <p>Create a new account and get started.</p>
                  <CButton
                    color="light"
                    className="mt-3"
                    onClick={() => navigate("/signup")}
                  >
                    Register Now!
                  </CButton>
                </CCardBody>
              </CCard>

            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Login
