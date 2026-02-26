import React, { useState } from "react";
import UserService from "../services/UserService";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    otp: ""
  });

  const [step, setStep] = useState("email"); // email, otp, password, complete
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendOTP = () => {
    if (!form.name || !form.email) {
      setError("Please enter name and email");
      return;
    }

    setLoading(true);
    setError("");

    UserService.sendOTP(form.email)
      .then(() => {
        setError("");
        setStep("otp");
        alert("OTP sent to your email!");
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to send OTP");
      })
      .finally(() => setLoading(false));
  };

  const verifyOTPAndRegister = () => {
    if (!form.password) {
      setError("Please enter password");
      return;
    }

    if (!form.otp) {
      setError("Please enter OTP");
      return;
    }

    setLoading(true);
    setError("");

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      otp: form.otp,
      role: "ADMIN"
    };

    UserService.verifyOTPAndRegister(payload)
      .then(() => {
        setStep("complete");
        setError("");
        alert("Registration Successful!");
        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Registration failed!");
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="form-container">
      <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', textAlign: 'center', marginBottom: '16px', boxShadow: '0 4px 18px rgba(2,6,23,0.06)' }}>
        <h2 style={{ margin: 0, fontSize: '1.6em', color: '#000', fontWeight: 800 }}>Create Your Account</h2>
      </div>

      {error && <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>}

      {/* Step 1: Email Verification */}
      {step === "email" && (
        <>
          <input
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            disabled={loading}
          />

          <input
            placeholder="Email Address"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            disabled={loading}
          />

          <button onClick={sendOTP} disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
        </>
      )}

      {/* Step 2: OTP and Password */}
      {step === "otp" && (
        <>
          <div style={{ marginBottom: "15px", padding: "10px", backgroundColor: "#f0f0f0", borderRadius: "5px" }}>
            <p style={{ margin: "0" }}>
              <strong>Email:</strong> {form.email}
            </p>
          </div>

          <input
            placeholder="Enter OTP sent to your email"
            value={form.otp}
            onChange={(e) => setForm({ ...form, otp: e.target.value })}
            disabled={loading}
            maxLength="6"
          />

          <input
            type="password"
            placeholder="Create Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            disabled={loading}
          />

          <button onClick={verifyOTPAndRegister} disabled={loading}>
            {loading ? "Registering..." : "Verify OTP & Register"}
          </button>

          <button
            onClick={() => {
              setStep("email");
              setForm({ ...form, otp: "" });
              setError("");
            }}
            disabled={loading}
            style={{ marginTop: "10px", backgroundColor: "#999" }}
          >
            Change Email
          </button>
        </>
      )}

      {/* Step 3: Success */}
      {step === "complete" && (
        <div style={{ textAlign: "center", color: "green" }}>
          <h3>✓ Registration Successful!</h3>
          <p>Redirecting to login...</p>
        </div>
      )}

      <p>
        Already registered? <a href="/login">Sign in here</a>
      </p>
    </div>
  );
}

const styles = {};

export default Register;
