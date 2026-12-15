const AuthHeroPanel = () => {
  return (
    <div className="auth-hero-panel">
      <div>
        <div className="brand-pill text-white mb-4">
          <span className="brand-icon-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="4" y="3" width="16" height="18" rx="3" />
            </svg>
          </span>
          <span style={{ letterSpacing: "-0.01em" }}>Submission Review Management System</span>
        </div>

        <div className="hero-eyebrow">Submission &amp; Evaluation System</div>
        <h1 className="hero-title">
          Structured reviews from draft to approval.
        </h1>
        <p className="hero-subcopy">
          Track contributor submissions, share actionable review remarks, and manage up to two structured revisions in one transparent workflow.
        </p>
      </div>

      {/* Live Workflow Pipeline Card */}
      <div className="workflow-preview-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="small fw-semibold text-uppercase" style={{ letterSpacing: "0.08em", color: "#a5b4fc" }}>
            Live Workflow Pipeline
          </span>
          <span className="small" style={{ color: "#94a3b8" }}>Max 2 Revisions</span>
        </div>

        <div className="workflow-step-row">
          <div>
            <div className="fw-semibold text-white">1. Contributor Submits Work</div>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Locked during active evaluation</div>
          </div>
          <span className="badge" style={{ background: "rgba(245, 158, 11, 0.2)", color: "#fbbf24" }}>
            PENDING
          </span>
        </div>

        <div className="workflow-step-row">
          <div>
            <div className="fw-semibold text-white">2. Reviewer Evaluates &amp; Comments</div>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Unlocks controlled resubmission</div>
          </div>
          <span className="badge" style={{ background: "rgba(239, 68, 68, 0.2)", color: "#f87171" }}>
            REJECTED
          </span>
        </div>

        <div className="workflow-step-row">
          <div>
            <div className="fw-semibold text-white">3. Verified &amp; Finalized</div>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Full attempt history preserved</div>
          </div>
          <span className="badge" style={{ background: "rgba(16, 185, 129, 0.2)", color: "#34d399" }}>
            APPROVED
          </span>
        </div>
      </div>
    </div>
  );
};

export default AuthHeroPanel;
