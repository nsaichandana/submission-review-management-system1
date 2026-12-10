const Submission = require("../models/Submission");


const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};


const createSubmission = async (req, res) => {
  try {
    const { title, description, contentUrl } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }
    if (!description?.trim()) {
      return res.status(400).json({ message: "Description is required" });
    }
    if (!contentUrl?.trim()) {
      return res.status(400).json({ message: "Content URL is required" });
    }
    if (!isValidHttpUrl(contentUrl.trim())) {
      return res.status(400).json({ message: "Please provide a valid HTTP or HTTPS URL" });
    }

    const submission = await Submission.create({
      title: title.trim(),
      description: description.trim(),
      contentUrl: contentUrl.trim(),
      submittedBy: req.user.id,
    });

    res.status(201).json({
      message: "Submission created successfully",
      submission,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getMySubmissions = async (req, res) => {
  try {
    const query =
      req.user.role === "CONTRIBUTOR"
        ? { submittedBy: req.user.id }
        : { reviewedBy: req.user.id };

    const submissions = await Submission.find(query)
      .populate("submittedBy", "name email role")
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: submissions.length, submissions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const getAllSubmissions = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status.toUpperCase();
    }

    const submissions = await Submission.find(filter)
      .populate("submittedBy", "name email role")
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: submissions.length, submissions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate("submittedBy", "name email role")
      .populate("reviewedBy", "name email role");

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    const isOwner = submission.submittedBy._id.toString() === req.user.id;
    const isReviewerOrAdmin = ["REVIEWER", "ADMIN"].includes(req.user.role);

    if (!isOwner && !isReviewerOrAdmin) {
      return res.status(403).json({ message: "Access denied: not authorized to view this submission" });
    }

    res.status(200).json({ submission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const updateSubmission = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    if (submission.submittedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied: you can only edit your own submissions" });
    }

    if (!["PENDING", "CHANGES_REQUESTED"].includes(submission.status)) {
      return res.status(400).json({ message: `Cannot edit a submission that is already ${submission.status}` });
    }

    const { title, description, contentUrl } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }
      submission.title = title.trim();
    }

    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({ message: "Description cannot be empty" });
      }
      submission.description = description.trim();
    }

    if (contentUrl !== undefined) {
      if (!contentUrl.trim()) {
        return res.status(400).json({ message: "Content URL cannot be empty" });
      }
      if (!isValidHttpUrl(contentUrl.trim())) {
        return res.status(400).json({ message: "Please provide a valid HTTP or HTTPS URL" });
      }
      submission.contentUrl = contentUrl.trim();
    }

    submission.status = "PENDING";

    const updated = await submission.save();
    res.status(200).json({ message: "Submission updated successfully", submission: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const reviewSubmission = async (req, res) => {
  try {
    const { status, reviewComments } = req.body;
    const allowedStatuses = ["APPROVED", "REJECTED", "CHANGES_REQUESTED"];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${allowedStatuses.join(", ")}`,
      });
    }

    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    submission.status = status;
    submission.reviewComments = reviewComments ? reviewComments.trim() : "";
    submission.reviewedBy = req.user.id;

    const reviewed = await submission.save();
    res.status(200).json({ message: "Submission reviewed successfully", submission: reviewed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteSubmission = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    const isOwner = submission.submittedBy.toString() === req.user.id;
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Access denied: not authorized to delete this submission" });
    }

    await submission.deleteOne();
    res.status(200).json({ message: "Submission deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSubmission,
  getMySubmissions,
  getAllSubmissions,
  getSubmissionById,
  updateSubmission,
  reviewSubmission,
  deleteSubmission,
};
