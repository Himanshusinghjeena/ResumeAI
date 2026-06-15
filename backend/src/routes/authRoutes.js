const express = require("express");
const router = express.Router();
const passport = require("../services/passport");

const {
  register,
  login,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  getMe,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const { requireFields, validEmail, minLength } = require("../middleware/validate");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

// ── Email/password auth ──────────────────────────────────────
router.post("/register", requireFields(["name", "email", "password"]), validEmail(), minLength("password", 6), register);
router.post("/login", requireFields(["email", "password"]), login);
router.get("/verify/:token", verifyEmail);
router.post("/resend-verification", resendVerification);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// ── User profile (used by OAuth callback) ────────────────────
router.get("/me", authMiddleware, getMe);

// ── Google OAuth ─────────────────────────────────────────────
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: `${FRONTEND_URL}/login` }),
  (req, res) => {
    const { token } = req.user;
    res.redirect(`${FRONTEND_URL}/auth/callback?token=${token}`);
  }
);

module.exports = router;
