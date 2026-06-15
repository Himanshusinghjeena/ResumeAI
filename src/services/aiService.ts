import api from "./api";
import { retryAiCall } from "@/utils/retry";

export const getAIFeedback = async (
  resumeText: string,
  jobDescription: string
) => {
  return retryAiCall(
    () => api.post("/ai/feedback", { resumeText, jobDescription }).then((r) => r.data),
    "AI feedback",
  );
};

export const rewriteSection = async (
  sectionTitle: string,
  sectionContent: string,
  jobDescription: string
) => {
  return retryAiCall(
    () => api.post("/ai/rewrite-section", { sectionTitle, sectionContent, jobDescription }).then((r) => r.data),
    "AI rewrite",
  );
};

export const reviewSection = async (
  sectionTitle: string,
  sectionContent: string,
  jobDescription: string
) => {
  return retryAiCall(
    () => api.post("/ai/review-section", { sectionTitle, sectionContent, jobDescription }).then((r) => r.data),
    "AI review",
  );
};

export const getInterviewQuestions = async (
  resumeText: string,
  jobDescription: string
) => {
  return retryAiCall(
    () => api.post("/ai/interview-questions", { resumeText, jobDescription }).then((r) => r.data),
    "Interview questions",
  );
};

export const getCoverLetter = async (
  resumeText: string,
  jobDescription: string
) => {
  return retryAiCall(
    () => api.post("/ai/cover-letter", { resumeText, jobDescription }).then((r) => r.data),
    "Cover letter",
  );
};

export const aiAnalyzeResume = async (
  resumeText: string,
  jobDescription: string
) => {
  return retryAiCall(
    () => api.post("/ai/analyze", { resumeText, jobDescription }).then((r) => r.data),
    "Resume analysis",
  );
};