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

  const getBadgeTheme = (status) => {
    if (status === "APPROVED") return "theme-success";
    if (status === "REJECTED") return "theme-danger";
    return "theme-warning";
  };

  return (
    <div className="container pb-5">
      {successMessage && (
        <div className="alert theme-success py-2 small mb-3" role="alert">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="alert theme-danger py-2 small mb-3" role="alert">
          {error}
        </div>
      )}

      <div className="card p-4 mb-4">
        <h4 className="mb-3">{editingId ? "Resubmit Rejected Work" : "Submit New Work"}</h4>
        <form onSubmit={handleSubmit}>
          <label htmlFor="subTitle" className="form-label mb-1">Title</label>
          <input
            type="text"
            name="title"
            id="subTitle"
            className="form-control mb-3"
            placeholder="Enter submission title"
            required
            value={form.title}
            onChange={handleChange}
          />

          <label htmlFor="subDesc" className="form-label mb-1">Description</label>
          <textarea
            name="description"
            id="subDesc"
            rows="3"
            className="form-control mb-3"
            placeholder="Describe your submitted work"
            required
            value={form.description}
            onChange={handleChange}
          />

          <label htmlFor="subUrl" className="form-label mb-1">Content URL</label>
          <input
            type="url"
            name="contentUrl"
            id="subUrl"
            className="form-control mb-3"
            placeholder="https://github.com"
            required
            value={form.contentUrl}
            onChange={handleChange}
          />

          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-solid theme-primary">
              {editingId ? "Confirm Resubmission" : "Submit Work"}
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

      <h4 className="mb-3">My Submissions ({submissions.length})</h4>
      {submissions.length === 0 ? (
        <p className="small">No submissions yet. Submit your first entry above.</p>
      ) : (
        <div className="row g-3">
          {submissions.map((sub) => {
            const canResubmit = sub.status === "REJECTED" && sub.resubmissionCount < 2;
            return (
              <div key={sub._id} className="col-md-6">
                <div className="card p-3 h-100">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="mb-0">{sub.title}</h5>
                    <span className={`badge ${getBadgeTheme(sub.status)}`}>{sub.status}</span>
                  </div>

                  <p className="small mb-2">{sub.description}</p>
                  <a href={sub.contentUrl} target="_blank" rel="noreferrer" className="small mb-2">
                    View Submitted Link ↗
                  </a>

                  <div className="small mb-2">
                    Resubmissions used: <strong>{sub.resubmissionCount} / 2</strong>
                  </div>

                  {sub.reviewComments && (
                    <div className="alert theme-secondary py-2 px-3 small mb-2">
                      <strong>Reviewer Remarks:</strong> {sub.reviewComments}
                    </div>
                  )}

                  {canResubmit && (
                    <button
                      type="button"
                      onClick={() => startResubmit(sub)}
                      className="btn btn-solid theme-warning btn-sm mt-auto"
                    >
                      Edit & Resubmit ({2 - sub.resubmissionCount} left)
                    </button>
                  )}

                  {sub.status === "REJECTED" && sub.resubmissionCount >= 2 && (
                    <p className="small text-danger mb-0 mt-auto">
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
