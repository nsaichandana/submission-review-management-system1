import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar portal-navbar mb-4">
      <Link className="brand-pill" to="/">
        <span className="brand-icon-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="4" y="3" width="16" height="18" rx="3" />
          </svg>
        </span>
        <span>Submission Review Management System</span>
      </Link>

      <div className="ms-auto d-flex align-items-center gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="theme-toggle-btn"
          title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
        >
          {theme === "light" ? "🌙 Dark" : "☀️ Light"}
        </button>

        {user && (
          <>
            <span className="small fw-medium portal-text-primary">
              {user.name}{" "}
              <span
                className="badge ms-1"
                style={{
                  background: user.role === "CONTRIBUTOR" ? "rgba(79, 70, 229, 0.14)" : "rgba(16, 185, 129, 0.14)",
                  color: user.role === "CONTRIBUTOR" ? "#6366f1" : "#10b981",
                }}
              >
                {user.role}
              </span>
            </span>
            <button onClick={handleLogout} className="btn btn-outline theme-secondary btn-sm">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
