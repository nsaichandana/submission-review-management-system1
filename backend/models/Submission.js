const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Submission title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    contentUrl: {
      type: String,
      required: [true, "Content or repository URL is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "CHANGES_REQUESTED"],
      default: "PENDING",
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewComments: {
      type: String,
      default: "",
      trim: true,
    },
    resubmissionCount: {
      type: Number,
      default: 0,
      min: 0,
      max: [2, "Maximum resubmission limit (2) reached"],
    },
    reviewHistory: [
      {
        attempt: { type: Number, required: true },
        status: {
          type: String,
          enum: ["APPROVED", "REJECTED", "CHANGES_REQUESTED"],
          required: true,
        },
        comments: { type: String, default: "" },
        reviewedAt: { type: Date, default: Date.now },
      },
    ],

  },
  { timestamps: true }
);

module.exports = mongoose.model("Submission", submissionSchema);
