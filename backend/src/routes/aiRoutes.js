const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  getAIFeedback,
  rewriteResumeSection,
  reviewResumeSection,
  getInterviewQuestions,
  getCoverLetter,
  analyzeResume,
} = require("../controllers/aiController");

const router = express.Router();

router.post(
  "/feedback",
  protect,
  getAIFeedback
);

router.post(
  "/rewrite-section",
  protect,
  rewriteResumeSection
);

router.post(
  "/review-section",
  protect,
  reviewResumeSection
);

router.post(
  "/interview-questions",
  protect,
  getInterviewQuestions
);

router.post(
  "/cover-letter",
  protect,
  getCoverLetter
);

router.post(
  "/analyze",
  protect,
  analyzeResume
);

module.exports = router;