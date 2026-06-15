const mongoose = require("mongoose");
const crypto = require("crypto");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: false, // Optional for OAuth users
    },
    // OAuth
    googleId: { type: String, unique: true, sparse: true },
    avatar: String,
    // Email verification
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: String,
    verificationTokenExpires: Date,
    // Password reset
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    // Plan & quota
    plan: {
      type: String,
      enum: ["free", "pro", "team"],
      default: "free",
    },
    analysisCount: {
      type: Number,
      default: 0,
    },
    quotaResetDate: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.generateVerificationToken = function () {
  const token = crypto.randomBytes(32).toString("hex");
  this.verificationToken = token;
  this.verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return token;
};

userSchema.methods.generateResetToken = function () {
  const token = crypto.randomBytes(32).toString("hex");
  this.resetPasswordToken = token;
  this.resetPasswordExpires = new Date(Date.now() + 1 * 60 * 60 * 1000);
  return token;
};

module.exports = mongoose.model("User", userSchema);
