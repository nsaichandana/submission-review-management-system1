const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  createSubmission,
  getMySubmissions,
  getAllContributors,
  getAllSubmissions,
  getSubmissionById,
  updateSubmission,
  reviewSubmission,
  deleteSubmission,
} = require("../controllers/submissionController");


router.post("/", protect, authorizeRoles("CONTRIBUTOR"), createSubmission);
router.get("/my", protect, authorizeRoles("CONTRIBUTOR", "REVIEWER", "ADMIN"), getMySubmissions);


router.get("/contributors", protect, authorizeRoles("REVIEWER", "ADMIN"), getAllContributors);
router.get("/", protect, authorizeRoles("REVIEWER", "ADMIN"), getAllSubmissions);
router.patch("/:id/review", protect, authorizeRoles("REVIEWER", "ADMIN"), reviewSubmission);


router.get("/:id", protect, getSubmissionById);
router.put("/:id", protect, authorizeRoles("CONTRIBUTOR"), updateSubmission);
router.delete("/:id", protect, deleteSubmission);

module.exports = router;
