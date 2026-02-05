import React, { useState, useEffect } from "react";
import "./Signup.css";
import logo from "../assets/GenPhase.png";
import { Link } from "react-router-dom";
import { API } from "../api";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);

  //Form fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  //OTP
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showOTPInput, setShowOTPInput] = useState(false);
  const [otp, setOtp] = useState("");

  //Password
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  //Terms
  const [isTermsChecked, setIsTermsChecked] = useState(false);

  useEffect(() => {
    let interval;
    if (isRunning && timer > 0) {
      interval = setInterval(() => setTimer((p) => p - 1), 1000);
    }
    if (timer === 0) setIsRunning(false);
    return () => clearInterval(interval);
  }, [isRunning, timer]);

  const handleGetCode = async () => {
  if (!email) {
    alert("Enter email first");
    return;
  }

  try {
    await API.post("/auth/send-otp", { email });
    setTimer(45);
    setIsRunning(true);
    setShowOTPInput(true);
    alert("OTP sent to your email");
  } catch (err) {
    alert(err.response?.data?.detail || "Failed to send OTP");
  }
};


  //Password validation
  const validatePassword = (value) => {
    if (value.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(value)) return "Password must contain an uppercase letter";
    if (!/[a-z]/.test(value)) return "Password must contain a lowercase letter";
    if (!/[0-9]/.test(value)) return "Password must contain a number";
    return "";
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    setPasswordError(validatePassword(value));

    if (confirmPassword && value !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);

    if (value !== password) {
      setConfirmPasswordError("Passwords do not match");
    } else {
      setConfirmPasswordError("");
    }
  };

  const handleSignup = async (e) => {
  e.preventDefault();

  if (!isFormValid) return;

  try {
    // 1️⃣ Verify OTP
    await API.post("/auth/verify-otp", {
      email,
      otp,

    });

    // 2️⃣ Set Password
    await API.post("/auth/set-password", {
      email,
      password,
      first_name: firstName,
      last_name: lastName
    });

    alert("Account created successfully");
    window.location.href = "/login";

  } catch (err) {
    alert(err.response?.data?.detail || "Signup failed");
  }
};


  //FINAL FORM VALIDATION
  const isFormValid =
    firstName.trim() &&
    lastName.trim() &&
    email.trim() &&
    otp.length === 6 &&
    !passwordError &&
    !confirmPasswordError &&
    password &&
    confirmPassword &&
    isTermsChecked;

  return (
    <div className="page-bg">
      <img src={logo} alt="Brand Logo" className="watermark-logo" />

      <div className="signup-container">
        <div className="tab-switcher">
          <Link to="/login" className="tab">Login</Link>
          <Link to="/signup" className="tab active">Sign Up</Link>
        </div>

        <h1 className="signup-title">Join our network!</h1>
        <p className="signup-subtitle">Create your account</p>

        <form className="signup-form" onSubmit={handleSignup}>

          {/* Names */}
          <div className="row-2">
            <div className="input-group">
              <label>Firstname</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Lastname</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          {/* Email */}
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* OTP */}
          <div className="input-group">
            <button
              type="button"
              className="verify-btn"
              onClick={handleGetCode}
              disabled={isRunning}
            >
              {isRunning ? `Resend in ${timer}s` : "Get Verification Code"}
            </button>
          </div>

          {showOTPInput && (
            <div className="input-group">
              <label>Verification Code</label>
              <input
                type="text"
                maxLength="6"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
          )}

          {/* Passwords */}
          <div className="row-2">
            <div className="input-group">
              <label>Password</label>
              <div className="password-container">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                />
                <span
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </span>
              </div>
              {passwordError && <p className="error-text">{passwordError}</p>}
            </div>

            <div className="input-group">
              <label>Confirm Password</label>
              <div className="password-container">
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                />
                <span
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </span>
              </div>
              {confirmPasswordError && (
                <p className="error-text">{confirmPasswordError}</p>
              )}
            </div>
          </div>

          {/* Terms */}
          <div className="terms">
            <input
              type="checkbox"
              checked={isTermsChecked}
              onChange={(e) => setIsTermsChecked(e.target.checked)}
            />
            <label>I agree to the Terms & Privacy Policy</label>
          </div>

          {/*Create Account */}
          <button
            type="submit"
            className="signup-button"
            disabled={!isFormValid}
          >
           Create Account
          </button>

          <div className="signin-text">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Signup;