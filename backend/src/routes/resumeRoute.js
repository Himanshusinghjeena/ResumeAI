const express = require("express");
const protect = require("../middleware/authMiddleware");
const router = express.Router();

const {
  createResume,
  deleteResume,
  getResumeById,
  getMyResumes,
  updateResume,
} = require("../controllers/resumeController");

router.post("/", protect, createResume);
router.get("/my-resumes", protect, getMyResumes);
router.get("/:id", protect, getResumeById);
router.put("/:id", protect, updateResume);
router.delete("/:id", protect, deleteResume);

module.exports = router;