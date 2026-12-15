import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import AuthHeroPanel from "../components/AuthHeroPanel";

const Register = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: location.state?.prefillEmail || "",
    password: "",
    confirmPassword: "",
    role: "CONTRIBUTOR",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email,
        password: form.password,
        role: form.role,
      });
      navigate("/login", {
        state: { successMessage: "Registration successful! Please sign in." },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-wrapper">
      <AuthHeroPanel />

      <div className="auth-form-panel">
        <div className="auth-form-box">
          <h2 className="fw-bold mb-1" style={{ fontSize: "1.85rem" }}>Create account</h2>
          <p className="text-muted small mb-4">Join your academic workspace as a contributor.</p>

          {error && (
            <div className="alert theme-danger py-2 small mb-3" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="mb-3">
              <label htmlFor="name" className="form-label fw-semibold small mb-1">Full Name</label>
              <div className="input-icon-group">
                <span className="input-icon-left">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  type="text"
                  name="name"
                  className="form-control input-with-icon"
                  id="name"
                  placeholder="Enter your name"
                  required
                  value={form.name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="registeremail" className="form-label fw-semibold small mb-1">Email address</label>
              <div className="input-icon-group">
                <span className="input-icon-left">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="3" />
                    <path d="M22 7l-10 6L2 7" />
                  </svg>
                </span>
                <input
                  type="email"
                  name="email"
                  autoComplete="off"
                  className="form-control input-with-icon"
                  id="registeremail"
                  placeholder="name@example.com"
                  required
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="registerpassword" className="form-label fw-semibold small mb-1">Password</label>
              <div className="input-icon-group">
                <span className="input-icon-left">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  className="form-control input-with-icon"
                  id="registerpassword"
                  placeholder="Min 6 characters"
                  minLength={6}
                  required
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="password-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="registerconfirmPassword" className="form-label fw-semibold small mb-1">Confirm Password</label>
              <div className="input-icon-group">
                <span className="input-icon-left">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  autoComplete="new-password"
                  className="form-control input-with-icon"
                  id="registerconfirmPassword"
                  placeholder="Re-enter password"
                  minLength={6}
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-royal w-100" disabled={loading}>
              {loading ? "Creating account..." : "Create account →"}
            </button>

            <p className="mt-4 text-center small text-muted">
              Already have an account?{" "}
              <Link to="/login" className="fw-semibold text-decoration-underline" style={{ color: "#1d4ed8" }}>
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
