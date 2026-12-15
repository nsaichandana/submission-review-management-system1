import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import AuthHeroPanel from "../components/AuthHeroPanel";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || "");
  const [isUnregistered, setIsUnregistered] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsUnregistered(false);
    setLoading(true);

    try {
      const res = await api.post("/auth/login", form);
      login(res.data.token, res.data.user);
      const targetRoute = res.data.user.role === "CONTRIBUTOR" ? "/contributor" : "/reviewer";
      navigate(targetRoute, {
        state: { successMessage: `Welcome back, ${res.data.user.name}!` },
      });
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || "Login failed";
      setError(msg);
      if (status === 404 || msg.toLowerCase().includes("not found")) {
        setIsUnregistered(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-wrapper">
      <AuthHeroPanel />

      <div className="auth-form-panel">
        <div className="auth-form-box">
          <h2 className="fw-bold mb-1" style={{ fontSize: "1.85rem" }}>Welcome back</h2>
          <p className="text-muted small mb-4">Sign in to your academic workspace.</p>

          {successMessage && (
            <div className="alert theme-success py-2 small mb-3" role="alert">
              {successMessage}
            </div>
          )}

          {error && (
            <div className="alert theme-danger py-2 small mb-3" role="alert">
              <div>{error}</div>
              {isUnregistered && (
                <Link
                  to="/register"
                  state={{ prefillEmail: form.identifier.includes("@") ? form.identifier : "" }}
                  className="btn btn-outline theme-primary btn-sm mt-2"
                >
                  Create account with this email →
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="mb-3">
              <label htmlFor="loginIdentifier" className="form-label fw-semibold small mb-1">
                Email address or Username
              </label>
              <div className="input-icon-group">
                <span className="input-icon-left">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="3" />
                    <path d="M22 7l-10 6L2 7" />
                  </svg>
                </span>
                <input
                  type="text"
                  name="identifier"
                  autoComplete="username"
                  className="form-control input-with-icon"
                  id="loginIdentifier"
                  placeholder="name@example.com"
                  required
                  value={form.identifier}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="loginPassword" className="form-label fw-semibold small mb-1">
                Password
              </label>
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
                  autoComplete="current-password"
                  className="form-control input-with-icon"
                  id="loginPassword"
                  placeholder="••••••••••••"
                  required
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="password-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-royal w-100" disabled={loading}>
              {loading ? "Signing in..." : "Sign in →"}
            </button>

            <p className="mt-4 text-center small text-muted">
              New to Submission Review?{" "}
              <Link to="/register" className="fw-semibold text-decoration-underline" style={{ color: "#1d4ed8" }}>
                Create account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
