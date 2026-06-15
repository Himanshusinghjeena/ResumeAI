const {
  generateResumeFeedback,
  rewriteSection,
  reviewSection,
  generateInterviewQuestions,
  generateCoverLetter,
  comprehensiveAnalysis,
} = require("../../services/geminiService");
const { getFriendlyErrorMessage } = require("../utils/errorMessages");

const getAIFeedback = async (req, res) => {
  try {
    const {
      resumeText,
      jobDescription,
    } = req.body;

    const feedback =
      await generateResumeFeedback(
        resumeText,
        jobDescription
      );

    res.status(200).json({
      success: true,
      feedback,
    });
  } catch (error) {
    console.error("[AI] getAIFeedback error:", error.message);
    res.status(500).json({
      success: false,
      message: getFriendlyErrorMessage(error, "AI feedback generation failed. Please try again."),
    });
  }
};



const rewriteResumeSection = async (
  req,
  res
) => {
  try {
    const {
      sectionTitle,
      sectionContent,
      jobDescription,
    } = req.body;

    const rewrittenText =
      await rewriteSection(
        sectionTitle,
        sectionContent,
        jobDescription
      );

    res.status(200).json({
      success: true,
      rewrittenText,
    });
  } catch (error) {
    console.error("[AI] rewrite error:", error.message);
    res.status(500).json({
      success: false,
      message: getFriendlyErrorMessage(error, "AI rewrite failed. Please try again."),
    });
  }
};


const reviewResumeSection = async (
  req,
  res
) => {
  try {
    const {
      sectionTitle,
      sectionContent,
      jobDescription,
    } = req.body;

    const review =
      await reviewSection(
        sectionTitle,
        sectionContent,
        jobDescription
      );

    res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    console.error("[AI] review error:", error.message);
    res.status(500).json({
      success: false,
      message: getFriendlyErrorMessage(error, "AI review failed. Please try again."),
    });
  }
};

/**
 * Generate interview questions
 * POST /api/ai/interview-questions
 */
const getInterviewQuestions = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Resume text and job description are required.",
      });
    }

    const questions = await generateInterviewQuestions(resumeText, jobDescription);

    res.status(200).json({
      success: true,
      questions,
    });
  } catch (error) {
    console.error("[AI] interview questions error:", error.message);
    res.status(500).json({
      success: false,
      message: getFriendlyErrorMessage(error, "Failed to generate interview questions. Please try again."),
    });
  }
};


/**
 * Generate cover letter
 * POST /api/ai/cover-letter
 */
const getCoverLetter = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Resume text and job description are required.",
      });
    }

    const coverLetter = await generateCoverLetter(resumeText, jobDescription);

    res.status(200).json({
      success: true,
      coverLetter,
    });
  } catch (error) {
    console.error("[AI] cover letter error:", error.message);
    res.status(500).json({
      success: false,
      message: getFriendlyErrorMessage(error, "Failed to generate cover letter. Please try again."),
    });
  }
};


/**
 * Comprehensive AI-powered ATS analysis
 * POST /api/ai/analyze
 */
const analyzeResume = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        success: false,
        message: "Resume text and job description are required.",
      });
    }

    if (resumeText.length < 50) {
      return res.status(400).json({
        success: false,
        message: "Resume text seems too short. Please upload a complete resume.",
      });
    }

    if (jobDescription.length < 50) {
      return res.status(400).json({
        success: false,
        message: "Job description seems too short. Please paste the full description.",
      });
    }

    const result = await comprehensiveAnalysis(resumeText, jobDescription);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("[AI] analyzeResume error:", error.message);
    res.status(500).json({
      success: false,
      message: getFriendlyErrorMessage(error, "AI analysis failed. Please try again."),
    });
  }
};

module.exports = {
  getAIFeedback,
  rewriteResumeSection,
  reviewResumeSection,
  getInterviewQuestions,
  getCoverLetter,
  analyzeResume,
};