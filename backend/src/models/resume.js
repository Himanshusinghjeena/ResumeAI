const mongoose = require("mongoose");
const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    jobTitle: String,
    company: String,
    atsScore: Number,

    overallFeedback: String,

    matchedKeywords: [String],
    missingKeywords: [String],

    suggestions: [mongoose.Schema.Types.Mixed],

    skillsGap: mongoose.Schema.Types.Mixed,

    sectionScores: [mongoose.Schema.Types.Mixed],

    rewriteSuggestions: [mongoose.Schema.Types.Mixed],

    aiFeedback: {
      type: String,
      default: "",
    },

    resumeText: String,
    jobDescription: String,

    parsedResume: mongoose.Schema.Types.Mixed,

    interviewQuestions: {
      type: String,
      default: "",
    },

    coverLetter: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);
module.exports = mongoose.model("Resume", resumeSchema);
