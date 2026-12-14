import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || "");
  const [isUnregistered, setIsUnregistered] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsUnregistered(false);

    try {
      const res = await api.post("/auth/login", form);
      login(res.data.token, res.data.user);
      const targetRoute = res.data.user.role === "CONTRIBUTOR" ? "/contributor" : "/reviewer";
      navigate(targetRoute, {
        state: { successMessage: `Login successful! Welcome, ${res.data.user.name}.` },
      });
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || "Login failed";
      setError(msg);
      if (status === 404 || msg.toLowerCase().includes("not found")) {
        setIsUnregistered(true);
      }
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "450px" }}>
      <h3 className="mb-3">Sign In</h3>

      {successMessage && (
        <div className="alert theme-success py-2 small mb-3" role="alert">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} autoComplete="off">
        <label htmlFor="loginIdentifier" className="form-label mb-2">
          Username or Email ID
        </label>
        <input
          type="text"
          name="identifier"
          autoComplete="username"
          className="form-control mb-3"
          id="loginIdentifier"
          placeholder="Enter your username or email"
          required
          value={form.identifier}
          onChange={handleChange}
        />

        <label htmlFor="loginPassword" className="form-label mb-2">
          Password
        </label>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          className="form-control mb-3"
          id="loginPassword"
          placeholder="Enter your password"
          required
          value={form.password}
          onChange={handleChange}
        />

        {error && (
          <div className="alert theme-danger py-2 small mb-3" role="alert">
            <div>{error}</div>
            {isUnregistered && (
              <Link
                to="/register"
                state={{ prefillEmail: form.identifier.includes("@") ? form.identifier : "" }}
                className="btn btn-outline theme-primary btn-sm mt-2"
              >
                Create an account →
              </Link>
            )}
          </div>
        )}

        <button type="submit" className="btn btn-solid theme-primary mt-2 w-100">
          Login
        </button>

        <p className="mt-3 text-center small">
          New user? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
