/**
 * Validation middleware
 * Provides helper functions for common request validation patterns.
 *
 * Usage:
 *   const { requireFields } = require("../middleware/validate");
 *   router.post("/endpoint", requireFields(["email", "password"]), handler);
 */

/**
 * Require specific fields in the request body
 * Returns 400 if any required field is missing
 */
const requireFields = (fields) => (req, res, next) => {
  const missing = fields.filter((f) => {
    const value = req.body[f];
    return value === undefined || value === null || value === "";
  });

  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Missing required fields: ${missing.join(", ")}`,
      fields: missing,
    });
  }

  next();
};

/**
 * Validate that a field meets minimum length
 */
const minLength = (field, min) => (req, res, next) => {
  const value = req.body[field];
  if (value && value.length < min) {
    return res.status(400).json({
      success: false,
      message: `${field} must be at least ${min} characters.`,
    });
  }
  next();
};

/**
 * Validate email format
 */
const validEmail = (field = "email") => (req, res, next) => {
  const value = req.body[field];
  if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address.",
    });
  }
  next();
};

module.exports = {
  requireFields,
  minLength,
  validEmail,
};
