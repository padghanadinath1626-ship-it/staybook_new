import React, { useState } from "react";
import UserService from "../services/UserService";
import { extractRole } from "../utils/auth";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const submit = () => {
    if (!form.email || !form.password) {
      alert("Please enter email and password!");
      return;
    }

    UserService.login(form)
      .then((res) => {
        if (res.data) {
          alert("Login Successful!");
          console.log("User:", res.data);
          const token = res.data.token || "";
          // Use role directly from response, fallback to extraction if not present
          const role = res.data.role || extractRole(res.data, token);
          // Store user info and JWT token in localStorage
          const userData = {
            id: res.data.id,
            name: res.data.name,
            email: res.data.email,
            role: role
          };
          localStorage.setItem('user', JSON.stringify(userData));
          localStorage.setItem('token', token);
          window.location.href = "/dashboard";
        } else {
          alert("Invalid email or password");
        }
      })
        .catch((err) => {
          console.error("Login error:", err);
          alert(err.response?.data?.message || "Login failed");
        });
  };

  return (
    <div className="form-container">
      <div style={{ background: '#fff', padding: '18px', borderRadius: '10px', textAlign: 'center', marginBottom: '16px', boxShadow: '0 4px 18px rgba(2,6,23,0.06)' }}>
        <h2 style={{ margin: 0, fontSize: '1.6em', color: '#000', fontWeight: 800 }}>Welcome Back</h2>
      </div>

      <input
        placeholder="Email"
        type="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />

      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />

      <button onClick={submit}>
        Sign In
      </button>
      <p>
        Don't have an account? <a href="/register">Create one now</a>
      </p>
    </div>
  );
}

const styles = {};

export default Login;
