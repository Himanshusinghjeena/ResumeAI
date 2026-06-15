const {
  generateResumeFeedback,
  rewriteSection,
  reviewSection,
  generateInterviewQuestions,
  generateCoverLetter,
  comprehensiveAnalysis,
} = require("../../services/geminiService");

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
    res.status(500).json({
      success: false,
      message: error.message,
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
    console.error(
      "REWRITE ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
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
    console.error(
      "REVIEW ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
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
    console.error("INTERVIEW QUESTIONS ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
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
    console.error("COVER LETTER ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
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
      message: error.message || "AI analysis failed. Please try again.",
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