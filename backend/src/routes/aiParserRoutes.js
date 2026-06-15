const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");

const { parseResume } = require("../controllers/aiParserController");

router.post("/parse-resume", protect, parseResume);
router.get("/test", (req, res) => {
  res.send("AI Parser Route Working");
});

module.exports = router;
