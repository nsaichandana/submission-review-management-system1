const mongoose = require("mongoose");
const Submission = require("../models/Submission");
const User = require("../models/User");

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

const getAllContributors = async (req, res) => {
  try {
    const contributors = await User.find({ role: "CONTRIBUTOR" })
      .select("name email role createdAt")
      .sort({ name: 1 });

    const contributorsWithCounts = await Promise.all(
      contributors.map(async (contributor) => {
        const totalSubmissions = await Submission.countDocuments({
          submittedBy: contributor._id,
        });
        const pendingCount = await Submission.countDocuments({
          submittedBy: contributor._id,
          status: "PENDING",
        });

        return {
          ...contributor.toObject(),
          totalSubmissions,
          pendingCount,
        };
      })
    );

    res.status(200).json({
      count: contributorsWithCounts.length,
      contributors: contributorsWithCounts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllSubmissions = async (req, res) => {
  try {
    const filter = {};
    const validStatuses = ["PENDING", "APPROVED", "REJECTED", "CHANGES_REQUESTED"];

    if (req.query.status !== undefined) {
      if (typeof req.query.status !== "string") {
        return res.status(400).json({ message: "Invalid status query format" });
      }
      const normalizedStatus = req.query.status.toUpperCase();
      if (!validStatuses.includes(normalizedStatus)) {
        return res.status(400).json({
          message: `Status filter must be one of: ${validStatuses.join(", ")}`,
        });
      }

      if (normalizedStatus === "REJECTED") {
        filter.$or = [
          { status: "REJECTED" },
          { "reviewHistory.status": "REJECTED" },
          { resubmissionCount: { $gt: 0 } },
        ];
      } else {
        filter.status = normalizedStatus;
      }
    }

    if (req.query.submittedBy !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(req.query.submittedBy)) {
        return res.status(400).json({ message: "Invalid contributor ID filter" });
      }
      filter.submittedBy = req.query.submittedBy;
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid submission ID" });
    }

    const submission = await Submission.findById(req.params.id)
      .populate("submittedBy", "name email role")
      .populate("reviewedBy", "name email role");

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    const isOwner = submission.submittedBy._id.toString() === req.user.id;
    const isReviewerOrAdmin = ["REVIEWER", "ADMIN"].includes(req.user.role);

    if (!isOwner && !isReviewerOrAdmin) {
      return res
        .status(403)
        .json({ message: "Access denied: not authorized to view this submission" });
    }

    res.status(200).json({ submission });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSubmission = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid submission ID" });
    }

    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    if (submission.submittedBy.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Access denied: you can only edit your own submissions" });
    }

    if (submission.status !== "REJECTED") {
      return res.status(400).json({
        message: `Cannot edit a submission while its status is ${submission.status}. Resubmission is only allowed when REJECTED.`,
      });
    }

    if (submission.resubmissionCount >= 2) {
      return res.status(400).json({ message: "Maximum resubmission limit (2) reached" });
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

    submission.resubmissionCount += 1;
    submission.status = "PENDING";

    const updated = await submission.save();
    res.status(200).json({
      message: `Submission resubmitted successfully (${updated.resubmissionCount}/2 resubmissions used)`,
      submission: updated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reviewSubmission = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid submission ID" });
    }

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

    if (submission.status === "APPROVED") {
      return res.status(400).json({ message: "Approved submissions are locked and cannot be modified" });
    }

    if (status === "REJECTED" && (!reviewComments || !reviewComments.trim())) {
      return res.status(400).json({ message: "Review remarks are required when rejecting a submission" });
    }

    submission.status = status;
    submission.reviewComments = reviewComments ? reviewComments.trim() : "";
    submission.reviewedBy = req.user.id;
    submission.reviewHistory.push({
      attempt: submission.resubmissionCount + 1,
      status,
      comments: submission.reviewComments,
    });

    const reviewed = await submission.save();

    res.status(200).json({ message: "Submission reviewed successfully", submission: reviewed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSubmission = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid submission ID" });
    }

    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    const isOwner = submission.submittedBy.toString() === req.user.id;
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res
        .status(403)
        .json({ message: "Access denied: not authorized to delete this submission" });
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
  getAllContributors,
  getAllSubmissions,
  getSubmissionById,
  updateSubmission,
  reviewSubmission,
  deleteSubmission,
};
