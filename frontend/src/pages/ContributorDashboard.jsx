import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api/axios";

const ContributorDashboard = () => {
  const location = useLocation();
  const [submissions, setSubmissions] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", contentUrl: "" });
  const [editingId, setEditingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || "");
  const [error, setError] = useState("");

  const fetchMySubmissions = async () => {
    try {
      const res = await api.get("/submissions/my");
      setSubmissions(res.data.submissions);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load submissions");
    }
  };

  useEffect(() => {
    fetchMySubmissions();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    try {
      if (editingId) {
        const res = await api.put(`/submissions/${editingId}`, form);
        setSuccessMessage(res.data.message);
        setEditingId(null);
      } else {
        const res = await api.post("/submissions", form);
        setSuccessMessage(res.data.message);
      }
      setForm({ title: "", description: "", contentUrl: "" });
      fetchMySubmissions();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const startResubmit = (sub) => {
    setEditingId(sub._id);
    setForm({
      title: sub.title,
      description: sub.description,
      contentUrl: sub.contentUrl,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getBadgeStyle = (status) => {
    if (status === "APPROVED") return { background: "#dcfce7", color: "#15803d" };
    if (status === "REJECTED") return { background: "#fee2e2", color: "#b91c1c" };
    return { background: "#fef3c7", color: "#b45309" };
  };

  return (
    <div className="container pb-5" style={{ maxWidth: "1050px" }}>
      <div className="mb-4">
        <h3 className="fw-bold mb-1" style={{ color: "#0f172a" }}>Contributor Workspace</h3>
        <p className="text-muted small mb-0">Submit your work deliverables, monitor evaluation status, and manage revisions.</p>
      </div>

      {successMessage && (
        <div className="alert portal-alert-success py-2 px-3 small mb-4" role="alert">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="alert portal-alert-danger py-2 px-3 small mb-4" role="alert">
          {error}
        </div>
      )}

      {/* 3-Column Metrics Row (Side by Side) */}
      <div
        className="mb-4"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        <div className="stat-card">
          <div className="small text-muted fw-semibold">TOTAL SUBMISSIONS</div>
          <div className="fs-2 fw-bold mt-1" style={{ color: "#0f172a" }}>{submissions.length}</div>
        </div>

        <div className="stat-card">
          <div className="small text-muted fw-semibold">PENDING REVIEW</div>
          <div className="fs-2 fw-bold mt-1" style={{ color: "#d97706" }}>
            {submissions.filter((s) => s.status === "PENDING").length}
          </div>
        </div>

        <div className="stat-card">
          <div className="small text-muted fw-semibold">APPROVED</div>
          <div className="fs-2 fw-bold mt-1" style={{ color: "#059669" }}>
            {submissions.filter((s) => s.status === "APPROVED").length}
          </div>
        </div>
      </div>


      {/* Clean Light Submission Form Card */}
      <div className="card portal-card p-4 mb-4">
        <h5 className="fw-bold mb-3" style={{ color: "#0f172a" }}>
          {editingId ? "Resubmit Rejected Work" : "Submit New Work"}
        </h5>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="subTitle" className="form-label fw-semibold small mb-1" style={{ color: "#334155" }}>
              Project / Work Title
            </label>
            <input
              type="text"
              name="title"
              id="subTitle"
              className="form-control portal-input"
              placeholder="e.g., Full-Stack Submission Portal API"
              required
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="subDesc" className="form-label fw-semibold small mb-1" style={{ color: "#334155" }}>
              Description
            </label>
            <textarea
              name="description"
              id="subDesc"
              rows="3"
              className="form-control portal-input"
              placeholder="Describe what you built or updated..."
              required
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="subUrl" className="form-label fw-semibold small mb-1" style={{ color: "#334155" }}>
              Content URL
            </label>
            <input
              type="url"
              name="contentUrl"
              id="subUrl"
              className="form-control portal-input"
              placeholder="https://github.com"
              required
              value={form.contentUrl}
              onChange={handleChange}
            />
          </div>

          <div className="d-flex gap-2 pt-1">
            <button type="submit" className="btn btn-royal px-4">
              {editingId ? "Confirm Resubmission →" : "Submit Work →"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline theme-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm({ title: "", description: "", contentUrl: "" });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* My Submissions Grid */}
      <h5 className="fw-bold mb-3" style={{ color: "#0f172a" }}>My Submissions ({submissions.length})</h5>
      {submissions.length === 0 ? (
        <div className="card portal-card p-4 text-center text-muted small">
          No submissions yet. Use the form above to submit your first entry.
        </div>
      ) : (
        <div className="row g-3">
          {submissions.map((sub) => {
            const canResubmit = sub.status === "REJECTED" && sub.resubmissionCount < 2;
            return (
              <div key={sub._id} className="col-md-6">
                <div className={`card portal-card status-border-${sub.status.toLowerCase()} p-4 h-100`}>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <h5 className="fw-bold mb-0" style={{ color: "#0f172a" }}>{sub.title}</h5>
                    <span className="badge px-2 py-1" style={getBadgeStyle(sub.status)}>
                      {sub.status}
                    </span>
                  </div>

                  <p className="small text-muted mb-2">{sub.description}</p>
                  <a
                    href={sub.contentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="small fw-semibold text-decoration-none mb-3 d-inline-block"
                    style={{ color: "#4f46e5" }}
                  >
                    View Submitted Link ↗
                  </a>

                  <div className="small mb-2" style={{ color: "#334155" }}>
                    Resubmissions used: <strong>{sub.resubmissionCount} / 2</strong>
                  </div>

                  {sub.reviewComments && (
                    <div className="p-2 px-3 rounded small mb-3" style={{ background: "#f1f5f9", color: "#334155" }}>
                      <strong>Reviewer Remarks:</strong> {sub.reviewComments}
                    </div>
                  )}

                  {canResubmit && (
                    <button
                      type="button"
                      onClick={() => startResubmit(sub)}
                      className="btn btn-solid theme-warning btn-sm mt-auto"
                    >
                      Edit &amp; Resubmit ({2 - sub.resubmissionCount} left)
                    </button>
                  )}

                  {sub.status === "REJECTED" && sub.resubmissionCount >= 2 && (
                    <p className="small text-danger fw-semibold mb-0 mt-auto">
                      Maximum resubmission limit (2) reached.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContributorDashboard;
