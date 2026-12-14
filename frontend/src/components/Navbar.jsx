import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar border-bottom px-4 py-2 mb-4">
            <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold" to="/">
                <svg width="30" height="30" viewBox="0 0 64 64" fill="none" xmlns="http://w3.org">
                    <rect x="12" y="6" width="34" height="46" rx="5" stroke="currentColor" strokeWidth="4" />
                    <path d="M20 18H36M20 26H38M20 34H30" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                    <circle cx="26" cy="36" r="10" fill="#1e293b" stroke="#3b82f6" strokeWidth="4" />
                    <path d="M19 43L11 51" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
                    <path d="M34 42L41 49L55 33" stroke="#10b981" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Submission Review Portal</span>
            </Link>

            <div className="ms-auto d-flex align-items-center gap-3">
                {user ? (
                    <>
                        <span className="small">
                            {user.name}{" "}
                            <span className={`badge ${user.role === "CONTRIBUTOR" ? "theme-primary" : "theme-info"} ms-1`}>
                                {user.role}
                            </span>
                        </span>
                        <button onClick={handleLogout} className="btn btn-outline theme-secondary btn-sm">
                            Logout
                        </button>
                    </>
                ) : (
                    <div className="d-flex gap-2">
                        <Link to="/login" className="btn btn-outline theme-secondary btn-sm">
                            Sign in
                        </Link>
                        <Link to="/register" className="btn btn-solid theme-primary btn-sm">
                            Register
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
