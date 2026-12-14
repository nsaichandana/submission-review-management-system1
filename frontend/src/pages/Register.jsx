import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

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
    const [error, setError] = useState("");
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            name: form.name.trim(),
            email: form.email,
            password: form.password,
            role: form.role,
        };

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match!");
            return;
        }

        const URL = "http://localhost:5000/api/auth/register";
        try {
            await axios.post(URL, payload);
            setError("");
            navigate("/login", {
                state: { successMessage: "Registration successful! Please sign in." },
            });
        } catch (error) {
            console.error(error);
            setError(error.response?.data?.message || "Registration failed");
        }
    };

    return (
        <div className="container mt-5" style={{ maxWidth: "450px" }}>
            <h3 className="mb-3">Register</h3>
            <form onSubmit={handleSubmit} autoComplete="off">
                <label htmlFor="name" className="form-label mb-2">Name</label>
                <input type="text" name="name" className="form-control mb-3" id="name" placeholder="Enter your name" required value={form.name} onChange={handleChange} />
                <label htmlFor="registeremail" className="form-label mb-2">Email</label>
                <input type="email" name="email" autoComplete="email" className="form-control mb-3" id="registeremail" placeholder="Enter your email" required value={form.email} onChange={handleChange} />
                <label htmlFor="registerpassword" className="form-label mb-2">Password</label>
                <input type="password" name="password" autoComplete="new-password" className="form-control mb-3" id="registerpassword" placeholder="Enter your password" required value={form.password} onChange={handleChange} />
                <label htmlFor="registerconfirmPassword" className="form-label mb-2">Confirm Password</label>
                <input type="password" name="confirmPassword" autoComplete="new-password" className="form-control mb-3" id="registerconfirmPassword" placeholder="Confirm your password" required value={form.confirmPassword} onChange={handleChange} />
                {error && <div className="alert theme-danger py-2 small" role="alert">{error}</div>}
                <button type="submit" className="btn btn-solid theme-primary mt-2 w-100"> Register </button>
                <p className="mt-3 text-center small">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </form>
        </div>
    );
};

export default Register;
