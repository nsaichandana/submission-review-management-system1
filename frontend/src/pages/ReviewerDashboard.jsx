import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api/axios";

const ReviewerDashboard = () => {
  const location = useLocation();
  const [contributors, setContributors] = useState([]);
  const [selectedContributor, setSelectedContributor] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [submissions, setSubmissions] = useState([]);
  const [comments, setComments] = useState({});
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || "");
  const [error, setError] = useState("");

  const fetchContributors = async () => {
    try {
      const res = await api.get("/submissions/contributors");
      setContributors(res.data.contributors);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load contributors");
    }
  };

  const fetchSubmissions = async () => {
    try {
      const params = {};
      if (selectedContributor) params.submittedBy = selectedContributor;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get("/submissions", { params });
      setSubmissions(res.data.submissions);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load submissions");
    }
  };

  useEffect(() => {
    fetchContributors();
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [selectedContributor, statusFilter]);

  const handleReview = async (id, status) => {
    setError("");
    setSuccessMessage("");
    try {
      await api.patch(`/submissions/${id}/review`, {
        status,
        reviewComments: comments[id] || "",
      });
      setSuccessMessage(`Submission marked as ${status}.`);
      fetchSubmissions();
      fetchContributors();
    } catch (err) {
      setError(err.response?.data?.message || "Review update failed");
    }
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

      <div className="row g-4">
        {/* Left Sidebar: All Contributors */}
        <div className="col-md-4">
          <div className="card p-3">
            <h5 className="mb-3">Contributors ({contributors.length})</h5>
            <div className="list-group">
              <button
                type="button"
                className={`list-group-item list-group-item-action ${selectedContributor === "" ? "active" : ""}`}
                onClick={() => setSelectedContributor("")}
              >
                All Contributors
              </button>
              {contributors.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  className={`list-group-item list-group-item-action ${selectedContributor === c._id ? "active" : ""}`}
                  onClick={() => setSelectedContributor(c._id)}
                >
                  <div className="fw-semibold">{c.name}</div>
                  <div className="small">{c.email}</div>
                  <div className="small mt-1">
                    Total: {c.totalSubmissions} | Pending: {c.pendingCount}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Contributor's Submissions */}
        <div className="col-md-8">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Submissions ({submissions.length})</h4>
            <select
              className="form-control w-auto"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {submissions.length === 0 ? (
            <div className="card p-4 text-center small">No submissions found for this selection.</div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {submissions.map((sub) => (
                <div key={sub._id} className="card p-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 className="mb-0">{sub.title}</h5>
                      <small>
                        Submitted by: {sub.submittedBy?.name} ({sub.submittedBy?.email})
                      </small>
                    </div>
                    <span className={`badge ${getBadgeTheme(sub.status)}`}>{sub.status}</span>
                  </div>

                  <p className="small mb-2">{sub.description}</p>
                  <a href={sub.contentUrl} target="_blank" rel="noreferrer" className="small mb-2">
                    Inspect Submitted Link ↗
                  </a>

                  <div className="small mb-3">
                    Resubmissions used: <strong>{sub.resubmissionCount} / 2</strong>
                  </div>

                  <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Add review remarks..."
                    value={comments[sub._id] ?? sub.reviewComments ?? ""}
                    onChange={(e) => setComments({ ...comments, [sub._id]: e.target.value })}
                  />

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleReview(sub._id, "APPROVED")}
                      className="btn btn-solid theme-success btn-sm"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReview(sub._id, "REJECTED")}
                      className="btn btn-solid theme-danger btn-sm"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewerDashboard;
