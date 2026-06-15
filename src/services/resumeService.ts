import api from "./api";

export const saveAnalysis = async (
  analysis: any,
  _userId: string
) => {
  const response = await api.post("/resumes", {
    // Preserve the client-side date so it doesn't get lost when reloading from backend
    date: analysis.date,

    jobTitle: analysis.jobTitle,
    company: analysis.company,
    atsScore: analysis.atsScore,

    overallFeedback: analysis.overallFeedback,
    aiFeedback: analysis.aiFeedback,

    matchedKeywords: analysis.matchedKeywords,
    missingKeywords: analysis.missingKeywords,

    suggestions: analysis.suggestions,

    skillsGap: analysis.skillsGap,

    sectionScores: analysis.sectionScores,

    rewriteSuggestions: analysis.rewriteSuggestions,

    resumeText: analysis.resumeText,
    jobDescription: analysis.jobDescription,

    parsedResume: analysis.parsedResume,

    interviewQuestions: analysis.interviewQuestions,
    coverLetter: analysis.coverLetter,
  });

  return response.data;
};


export const getMyResumes = async () => {
  const response = await api.get(
    "/resumes/my-resumes"
  );

  return response.data;
};


export const deleteResume = async (
  id: string
) => {
  const response = await api.delete(
    `/resumes/${id}`
  );

  return response.data;
};


export const getResumeById = async (
  id: string
) => {
  const response = await api.get(
    `/resumes/${id}`
  );

  return response.data;
};

export const updateResume = async (
  id: string,
  data: Record<string, any>
) => {
  const response = await api.put(`/resumes/${id}`, data);
  return response.data;
};