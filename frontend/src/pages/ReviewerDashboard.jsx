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

      {!selectedContributor ? (
        <div>
          <h4 className="mb-3">Select a Contributor ({contributors.length})</h4>
          {contributors.length === 0 ? (
            <div className="card p-4 text-center small">No contributors registered yet.</div>
          ) : (
            <div className="row g-3">
              {contributors.map((c) => (
                <div key={c._id} className="col-md-4">
                  <div
                    className="card p-3 h-100"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSelectedContributor(c);
                      setStatusFilter("");
                      setSuccessMessage("");
                      setError("");
                    }}
                  >
                    <h5 className="mb-1">{c.name}</h5>
                    <div className="small text-muted mb-3">{c.email}</div>
                    <div className="d-flex justify-content-between align-items-center mt-auto pt-2 border-top small">
                      <span>Total: <strong>{c.totalSubmissions}</strong></span>
                      <span className={`badge ${c.pendingCount > 0 ? "theme-warning" : "theme-secondary"}`}>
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
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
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
                <h4 className="mb-0">{selectedContributor.name}'s Submissions ({submissions.length})</h4>
                <small className="text-muted">{selectedContributor.email}</small>
              </div>
            </div>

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
            <div className="card p-4 text-center small">
              No submissions found for {selectedContributor.name}.
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {submissions.map((sub) => (
                <div key={sub._id} className="card p-3">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="mb-0">{sub.title}</h5>
                    <span className={`badge ${getBadgeTheme(sub.status)}`}>{sub.status}</span>
                  </div>

                  <p className="small mb-2">{sub.description}</p>
                  <a href={sub.contentUrl} target="_blank" rel="noreferrer" className="small mb-2">
                    Inspect Submitted Link ↗
                  </a>

                  <div className="small mb-2">
                    Resubmissions used: <strong>{sub.resubmissionCount} / 2</strong>
                  </div>

                  {sub.reviewHistory && sub.reviewHistory.length > 0 ? (
                    <div className="alert theme-secondary py-2 px-3 small mb-2">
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
                      <div className="alert theme-secondary py-2 px-3 small mb-2">
                        <strong>Note:</strong> Rejected on Attempt 1 (Resubmitted {sub.resubmissionCount} time{sub.resubmissionCount > 1 ? "s" : ""}).
                      </div>
                    )
                  )}

                  {sub.status !== "APPROVED" ? (
                    <>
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
                    </>
                  ) : (
                    sub.reviewComments && (
                      <div className="alert theme-secondary py-2 px-3 small mb-0">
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
