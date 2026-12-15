import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api/axios";

const ReviewerDashboard = () => {
  const location = useLocation();
  const [contributors, setContributors] = useState([]);
  const [selectedContributor, setSelectedContributor] = useState(null);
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
    if (!selectedContributor) {
      setSubmissions([]);
      return;
    }

    try {
      const params = { submittedBy: selectedContributor._id };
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
    const remark = (comments[id] || "").trim();

    if (status === "REJECTED" && !remark) {
      setError("Please add review remarks explaining what needs to be fixed before rejecting.");
      return;
    }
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

  const getBadgeStyle = (status) => {
    if (status === "APPROVED") return { background: "#dcfce7", color: "#15803d" };
    if (status === "REJECTED") return { background: "#fee2e2", color: "#b91c1c" };
    return { background: "#fef3c7", color: "#b45309" };
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="container pb-5" style={{ maxWidth: "1050px" }}>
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

      {!selectedContributor ? (
        <div>
          <div className="mb-4">
            <h3 className="fw-bold mb-1" style={{ color: "#0f172a" }}>
              Contributors ({contributors.length})
            </h3>
            <p className="text-muted small mb-0">
              Select a contributor card below to inspect and evaluate their submissions.
            </p>
          </div>

          {contributors.length === 0 ? (
            <div className="card portal-card p-5 text-center text-muted small">
              No contributors registered yet.
            </div>
          ) : (
            <div className="row g-3">
              {contributors.map((c) => (
                <div key={c._id} className="col-md-4">
                  <div
                    className="card portal-card contributor-card p-4 h-100"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSelectedContributor(c);
                      setStatusFilter("");
                      setSuccessMessage("");
                      setError("");
                    }}
                  >
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="avatar-circle">{getInitials(c.name)}</div>
                      <div style={{ overflow: "hidden" }}>
                        <h6 className="fw-bold mb-0 text-truncate" style={{ color: "#0f172a" }}>
                          {c.name}
                        </h6>
                        <div className="small text-muted text-truncate">{c.email}</div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top small">
                      <span style={{ color: "#475569" }}>
                        Submissions: <strong style={{ color: "#0f172a" }}>{c.totalSubmissions}</strong>
                      </span>
                      <span
                        className="badge px-2 py-1"
                        style={
                          c.pendingCount > 0
                            ? { background: "#fef3c7", color: "#b45309" }
                            : { background: "#f1f5f9", color: "#64748b" }
                        }
                      >
                        {c.pendingCount} Pending
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
            <div className="d-flex align-items-center gap-3">
              <button
                type="button"
                className="btn btn-outline theme-secondary btn-sm"
                onClick={() => {
                  setSelectedContributor(null);
                  setSubmissions([]);
                  setSuccessMessage("");
                  setError("");
                }}
              >
                ← Back to Contributors
              </button>
              <div>
                <h4 className="fw-bold mb-0" style={{ color: "#0f172a" }}>
                  {selectedContributor.name}'s Submissions ({submissions.length})
                </h4>
                <small className="text-muted">{selectedContributor.email}</small>
              </div>
            </div>

            <select
              className="form-control portal-input w-auto"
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
            <div className="card portal-card p-5 text-center text-muted small">
              No submissions found for {selectedContributor.name}.
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {submissions.map((sub) => (
                <div key={sub._id} className={`card portal-card status-border-${sub.status.toLowerCase()} p-4`}>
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
                    className="small fw-semibold text-decoration-none mb-2 d-inline-block"
                    style={{ color: "#4f46e5" }}
                  >
                    Inspect Submitted Link ↗
                  </a>

                  <div className="small mb-3" style={{ color: "#334155" }}>
                    Resubmissions used: <strong>{sub.resubmissionCount} / 2</strong>
                  </div>

                  {sub.reviewHistory && sub.reviewHistory.length > 0 ? (
                    <div className="p-2 px-3 rounded small mb-3" style={{ background: "#f1f5f9", color: "#334155" }}>
                      <strong>Review Attempt Note:</strong>
                      <ul className="mb-0 mt-1 ps-3">
                        {sub.reviewHistory.map((item, idx) => (
                          <li key={idx}>
                            <strong>Attempt {item.attempt}:</strong>{" "}
                            {item.status === "REJECTED" ? "Rejected" : "Approved"}
                            {item.comments ? ` — "${item.comments}"` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    sub.resubmissionCount > 0 && (
                      <div className="p-2 px-3 rounded small mb-3" style={{ background: "#f1f5f9", color: "#334155" }}>
                        <strong>Note:</strong> Rejected on Attempt 1 (Resubmitted {sub.resubmissionCount} time
                        {sub.resubmissionCount > 1 ? "s" : ""}).
                      </div>
                    )
                  )}

                  {sub.status !== "APPROVED" ? (
                    <div>
                      <input
                        type="text"
                        className="form-control portal-input mb-2"
                        placeholder="Add review remarks..."
                        value={comments[sub._id] ?? sub.reviewComments ?? ""}
                        onChange={(e) => setComments({ ...comments, [sub._id]: e.target.value })}
                      />

                      <div className="d-flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleReview(sub._id, "APPROVED")}
                          className="btn btn-solid theme-success btn-sm px-3"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReview(sub._id, "REJECTED")}
                          className="btn btn-solid theme-danger btn-sm px-3"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ) : (
                    sub.reviewComments && (
                      <div className="p-2 px-3 rounded small mb-0" style={{ background: "#f1f5f9", color: "#334155" }}>
                        <strong>Final Remarks:</strong> {sub.reviewComments}
                      </div>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewerDashboard;
