const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const generateResumeFeedback = async (
  resumeText,
  jobDescription
) => {
  const prompt = `
You are an expert ATS resume reviewer. you will analyze the provided resume against the job description and 
provide detailed feedback to help the candidate improve their chances of getting an interview. 

your main aim is to increase the chances of the candidate getting an interview by providing actionable and specific feedback.
and gave the feedback so it enchances the resume that should be more fitting for the job description.

please also check if user made some grammatical mistakes in the resume and point them out to the user.

you will evaluate the resume based on the following criteria:

1. Overall assessment of how well the resume matches the job description.
2. Top 5 specific improvements that can be made to better align the resume with the job requirements.
3. Key skills that are missing from the resume but are important for the job.
4. Tips for optimizing the resume to pass through Applicant Tracking Systems (ATS).
5. Suggestions for interview preparation based on the job description.


Resume:
${resumeText}

Job Description:
${jobDescription}

Provide:

1. Overall assessment
2. Top 5 improvements
3. Missing skills
4. ATS optimization tips
5. Interview preparation suggestions

Return clean markdown.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text;
};


const rewriteSection = async (
  sectionTitle,
  sectionContent,
  jobDescription
) => {
  const prompt = `
You are an expert ATS resume writer. Your task is to rewrite the given section of a resume to make it
more professional, concise, and optimized for Applicant Tracking Systems (ATS).

You should focus on improving the language, adding stronger action verbs, and incorporating relevant
keywords from the job description to enhance the chances of the resume passing through ATS and
catching the attention of hiring managers.

Read and understand the current content of the section, then rewrite it to be more
impactful and aligned with the job description. 

Section Name:
${sectionTitle}

Current Content:
${sectionContent}

Target Job Description:
${jobDescription}

Tasks:
1. Rewrite this section professionallly and concisely.
2. Improve ATS optimization by incorporating relevant keywords from the job description.
3. Add stronger action verbs to make the content more impactful.
4. Add measurable impact if appropriate (e.g., "Increased sales by 20%" instead of "Responsible for sales growth").
5. Keep it concise and realistic - avoid exaggeration or adding information that is not supported by the original content.

Return ONLY the improved version.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text;
};



const reviewSection = async (
  sectionTitle,
  sectionContent,
  jobDescription
) => {
  const prompt = `
You are an ATS Resume Reviewer. Your task is to review the given section of a resume and provide
not so in detailed but in very brief feedback like it is for review of the section so user can easily understand it 
and what are the strengths in this section and what are the weaknesses.
and what could be the your suggestions as you are an expert resume reviewer and you have seen thousands
of resumes and you know what works and what doesn't work in a resume.

You should focus on providing actionable feedback that can help the candidate improve this section
to better align with the job description and increase their chances of getting an interview.

Section:
${sectionTitle}

Content:
${sectionContent}

Job Description:
${jobDescription}

Provide:

1. Strengths of this section that are well-aligned with the job description and make a positive impact.
2. Weaknesses or areas of improvement in this section that may be hindering the candidate's
    chances of getting an interview.
3. ATS issues which affect the chances of this section passing through Applicant Tracking Systems (ATS).
4. Recommendations for improving this section to make it more effective and better aligned with the 
    job description, including suggestions for stronger action verbs, relevant keywords, and ways to
    quantify achievements if applicable.

Return in clean markdown.
`;

  const response =
    await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

  return response.text;
};


/**
 * Generate interview questions based on resume and job description
 */
const generateInterviewQuestions = async (
  resumeText,
  jobDescription
) => {
  const prompt = `
You are an expert interview coach. Based on the candidate's resume and the target job description, 
generate a comprehensive set of interview questions that the candidate is likely to face.

Resume:
${resumeText}

Job Description:
${jobDescription}

Generate questions in the following categories. Be specific — tie questions to the candidate's actual experience and the JD requirements.

## Role-specific questions (Technical)
— Technical and domain questions directly related to the job requirements.
— Reference specific technologies, tools, and responsibilities from the JD.

## Behavioral questions
— STAR-method questions based on the candidate's resume experience.
— Tie each question to a specific role or project from their resume.

## Skills & problem-solving
— Questions that test the key skills mentioned in both the resume and JD.
— Include scenario-based problems where applicable.

## Resume deep-dive
— Questions that probe deeper into specific claims, projects, or gaps in the resume.
— Ask about technologies listed, team size, your role, challenges faced.

For each question, list them under its category with this EXACT format for each question:

**Q:** <the interview question>
**Why it's asked:** <what the interviewer is looking for>
**Tips:** <1-2 sentence tip on how to structure a good answer>

Make sure every question has ALL three fields (Q, Why it's asked, Tips).
Separate questions with a blank line.

Return the response in clean markdown with ## category headers.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text;
};


/**
 * Generate a tailored cover letter based on resume and job description
 */
const generateCoverLetter = async (
  resumeText,
  jobDescription
) => {
  const prompt = `
You are an expert career coach and professional resume writer. Your task is to write a compelling, 
tailored cover letter for the candidate based on their resume and the target job description.

Resume:
${resumeText}

Job Description:
${jobDescription}

Write a professional cover letter that:

1. **Opens strong** — A confident opening paragraph stating the role and why the candidate is excited.
2. **Connects experience to requirements** — 2-3 paragraphs that map the candidate's specific experience, projects, and achievements to the job requirements. Reference specific technologies, tools, and accomplishments from the resume.
3. **Shows impact** — Highlight measurable outcomes and results where possible.
4. **Closes with call to action** — A professional closing that requests an interview and expresses enthusiasm.

Format guidelines:
- Use a professional, confident tone — not generic or overly formal.
- Address the hiring manager directly.
- Keep it to one page (300-500 words).
- Include placeholders like [Company Name] where the company name would appear.
- Sign off with the candidate's name.

Return ONLY the cover letter text — no additional notes or explanations.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text;
};


/**
 * Comprehensive AI-powered ATS resume analysis
 * Returns structured JSON with scores, keywords, suggestions, skills gap, and rewrites
 */
const comprehensiveAnalysis = async (resumeText, jobDescription) => {
  const prompt = `You are an expert ATS (Applicant Tracking System) resume analyzer with deep knowledge of how real ATS software (Workday, Lever, Greenhouse, iCIMS, Taleo) parses and scores resumes. Your job is to produce a precise, consistent, and fair analysis of the resume against the job description.

Resume:
${resumeText}

Job Description:
${jobDescription}

---

## SCORING METHODOLOGY

Calculate the overall ATS score using this weighted formula:

| Factor                        | Weight | How to evaluate |
|-------------------------------|--------|------------------|
| Keyword alignment             | 30%    | Ratio of JD-required keywords/skills found in resume. Count technical skills, tools, certifications, and domain terms from the JD that appear (or are clearly implied) in the resume. |
| Experience relevance          | 25%    | How closely the candidate's roles, responsibilities, and industries match the JD. Seniority level alignment matters. |
| Section completeness & quality| 20%    | Whether the resume contains all expected sections (contact, experience, education, skills) with substantive content. Missing or empty sections penalize heavily. |
| Quantified achievements       | 15%    | Presence of measurable outcomes — numbers, percentages, dollar amounts, team sizes, timeframes. More quantified bullets = higher score. |
| ATS formatting compatibility  | 10%    | Clean structure with standard section headers, no tables/columns/graphics, reverse-chronological order, appropriate length (1-2 pages). |

To calculate the score:
1. First score each factor 0-100 individually.
2. Then compute: weightedScore = (keyword*0.30) + (experience*0.25) + (completeness*0.20) + (quantified*0.15) + (formatting*0.10)
3. Round to the nearest integer.

## SCORE CALIBRATION RUBRIC

| Range | Label        | Description |
|-------|-------------|-------------|
| 90-100 | Exceptional | Near-perfect ATS match. Strong keyword coverage, quantified achievements, all sections present, clean formatting. Would pass most ATS filters. |
| 75-89  | Strong      | Good match with minor gaps. Most keywords present, solid experience alignment, a few improvements would make it excellent. |
| 60-74  | Moderate    | Fair match but noticeable gaps — missing some key skills, weak quantification, or incomplete sections. Needs targeted improvements. |
| 40-59  | Weak        | Significant mismatches. Missing critical keywords, experience doesn't align well, or poor formatting/content quality. Requires substantial revision. |
| 0-39   | Poor        | Minimal relevance to the job description. Major overhaul needed. |

---

## DYNAMIC SECTION SCORING

Identify the sections ACTUALLY PRESENT in the resume. Score each one individually.
Do NOT score sections that don't exist in the resume.
Common sections: Contact Information, Professional Summary/Objective, Work Experience, Projects, Education, Skills, Certifications, Publications, Volunteer Work, etc.

For each section, evaluate:
- Content quality and relevance to the JD
- ATS readability (standard headers, clean formatting)
- Appropriate length (not too brief, not overly verbose)
- Presence of quantified achievements where applicable

---

## EXAMPLE OUTPUT

For reference, here is a calibrated example analysis. Use this to calibrate your scoring rigor, JSON structure, and feedback specificity.

---

<example>
Resume excerpt: "Software Engineer at Acme Corp (2021-2024). Built REST APIs using Node.js and Express. Deployed services on AWS. Worked with PostgreSQL databases."

Job Description excerpt: "Senior Backend Engineer — We need someone with 5+ years of experience building scalable microservices using Go or Node.js, deploying on Kubernetes, and managing PostgreSQL or MongoDB at scale. Experience with CI/CD pipelines and observability tools (Datadog, Prometheus) required."

---

{
  "atsScore": 52,
  "scoringBreakdown": {
    "keywordAlignment": { "score": 55, "detail": "Matches Node.js, Express, PostgreSQL, AWS — 4 strong matches. Missing Kubernetes, Go, CI/CD, Datadog/Prometheus, microservices. 4/10 required technical terms present, but present terms are core to the role." },
    "experienceRelevance": { "score": 65, "detail": "Backend engineering experience clearly aligns. However, role is 'Senior' and resume doesn't demonstrate leadership, system design decisions, or scaling. 3 years shown vs 5+ preferred." },
    "sectionCompleteness": { "score": 45, "detail": "No Skills section, no Education, no quantified achievements. Only Work Experience present with minimal detail. Contact information appears incomplete." },
    "quantifiedAchievements": { "score": 25, "detail": "Almost no metrics — no user counts, performance improvements, team sizes, or revenue impact. All bullets are task-descriptive rather than achievement-oriented." },
    "atsFormatting": { "score": 70, "detail": "Reverse-chronological order appears correct. Standard section headers. Length is appropriate for experience level. Minor inconsistencies in date formatting." }
  },
  "overallFeedback": "This resume demonstrates solid backend development experience with Node.js and PostgreSQL, but falls short of the Senior Backend Engineer requirements. Key gaps include missing Kubernetes and CI/CD experience, no quantified achievements, and insufficient evidence of seniority-level responsibilities. The resume reads more like a task list than an achievement record.",
  "sectionScores": [
    { "section": "Work Experience", "score": 50, "feedback": "Bullets describe responsibilities rather than achievements. Each bullet needs quantified impact — e.g., 'Built REST APIs serving 50K requests/day' instead of 'Built REST APIs using Node.js'. Missing mention of architecture decisions, scale, or team collaboration." }
  ],
  "matchedKeywords": ["Node.js", "Express", "PostgreSQL", "AWS"],
  "missingKeywords": ["Kubernetes", "Go", "CI/CD", "Datadog", "Prometheus", "microservices", "scalability"],
  "suggestions": [
    { "section": "Work Experience", "priority": "high", "text": "Add quantified metrics to every bullet — e.g., 'Deployed services on AWS' should become 'Deployed and scaled 12 microservices on AWS handling 100K+ daily requests, reducing latency by 40%'", "type": "improve" },
    { "section": "Work Experience", "priority": "high", "text": "Add a dedicated Skills section listing: Node.js, Express, PostgreSQL, AWS, and any containerization/orchestration tools. If you have Kubernetes experience at all, even coursework, include it.", "type": "add" },
    { "section": "Work Experience", "priority": "medium", "text": "Demonstrate seniority — add bullets about mentoring, system design decisions, or leading technical initiatives. Current bullets suggest a mid-level role, not senior.", "type": "add" },
    { "section": "Work Experience", "priority": "medium", "text": "Mention CI/CD pipeline experience and observability tools (Datadog, Prometheus, Grafana) even if used briefly — these are required skills in the JD.", "type": "add" },
    { "section": "Work Experience", "priority": "low", "text": "Add a Professional Summary at the top highlighting 5+ years of backend engineering, expertise in Node.js/PostgreSQL, and experience with cloud infrastructure.", "type": "add" }
  ],
  "skillsGap": {
    "have": ["Node.js", "Express", "PostgreSQL", "AWS"],
    "missing": ["Kubernetes", "Go", "CI/CD pipelines", "Datadog", "Prometheus"],
    "partial": ["microservices", "scalability"]
  },
  "rewriteSuggestions": [
    {
      "original": "Built REST APIs using Node.js and Express.",
      "rewritten": "Architected and deployed 15+ RESTful APIs using Node.js and Express, serving 80K daily active users with 99.9% uptime across 3 production environments.",
      "section": "Work Experience",
      "improvement": "Added scale (15+ APIs, 80K users), reliability metric (99.9% uptime), and infrastructure context. Stronger verb 'Architected and deployed' replaces weak 'Built'."
    },
    {
      "original": "Deployed services on AWS.",
      "rewritten": "Automated deployment of containerized services on AWS ECS, reducing deployment time from 45 minutes to 8 minutes and enabling zero-downtime releases.",
      "section": "Work Experience",
      "improvement": "Added specific AWS service (ECS), measurable improvement (45min→8min), and outcome (zero-downtime). Shows infrastructure expertise and process improvement."
    }
  ],
  "jobTitle": "Senior Backend Engineer",
  "company": "Not specified"
}
</example>

---

Note how the example scores 52 — it's a real-world weak-to-moderate resume. The scoring reflects genuine gaps. Match this level of rigor and specificity in your analysis.

---

## STRUCTURED OUTPUT

Return ONLY valid JSON (no markdown, no code fences) with this exact structure:

{
  "atsScore": <0-100 number, calculated using the weighted formula above>,
  "scoringBreakdown": {
    "keywordAlignment": { "score": <0-100>, "detail": "<brief explanation>" },
    "experienceRelevance": { "score": <0-100>, "detail": "<brief explanation>" },
    "sectionCompleteness": { "score": <0-100>, "detail": "<brief explanation>" },
    "quantifiedAchievements": { "score": <0-100>, "detail": "<brief explanation>" },
    "atsFormatting": { "score": <0-100>, "detail": "<brief explanation>" }
  },
  "overallFeedback": "<2-3 sentence assessment explaining the score and key takeaway>",
  "sectionScores": [
    {
      "section": "<actual section name from resume>",
      "score": <0-100>,
      "feedback": "<specific, actionable feedback for this section>"
    }
  ],
  "matchedKeywords": ["<specific keyword/skill from JD found in resume>"],
  "missingKeywords": ["<specific keyword/skill from JD NOT found in resume>"],
  "suggestions": [
    {
      "section": "<section name>",
      "priority": "high" | "medium" | "low",
      "text": "<specific, actionable suggestion — reference actual content from the resume>",
      "type": "add" | "improve" | "remove" | "reformat"
    }
  ],
  "skillsGap": {
    "have": ["<skill from JD clearly demonstrated in resume>"],
    "missing": ["<skill required by JD but absent from resume>"],
    "partial": ["<skill mentioned but not substantiated with evidence in resume>"]
  },
  "rewriteSuggestions": [
    {
      "original": "<exact original bullet point from resume>",
      "rewritten": "<improved version with strong action verbs, keywords, and metrics>",
      "section": "<section name>",
      "improvement": "<what specifically changed and why it's better for ATS>"
    }
  ],
  "jobTitle": "<extracted job title from JD>",
  "company": "<extracted company name from JD>"
}

---

## RULES

1. **Keyword matching is specific**: Only count keywords that are explicitly present in the JD. Do not invent or generalize keywords. Technical skills, tools, certifications, and domain-specific terms all count.
2. **Suggestions scale with score**: Provide 3-4 suggestions if score >= 75 (resume is strong). Provide 5-6 if score is 50-74. Provide 7-8 if score < 55 (significant work needed).
3. **Rewrite the weakest 3-6 bullet points**: Select the most impactful rewrites — focus on bullets that lack quantification, use weak verbs, or miss JD keywords.
4. **Skills gap is JD-driven**: Every skill in have/missing/partial must come from the JD, not invented. "partial" means the skill is mentioned but not backed by experience or results.
5. **Be honest and calibrated**: If the resume is weak, give a low score with clear reasoning. Inflate nothing. A resume with no quantified achievements and missing keywords should score below 55.
6. **Section scores must vary**: Scores across sections should reflect actual quality differences. A perfect 100 on every section is almost always wrong.
7. **Extract jobTitle and company**: If the JD doesn't contain a clear company name, set company to "Not specified". If no clear job title, extract the closest match or set to "Not specified".
8. **Handle edge cases**: If the resume is in a different language than the JD, note this in overallFeedback and score accordingly. If the JD is too vague to extract meaningful keywords, mention this. If the resume is extremely short (< 150 words) or extremely long (> 800 words), note length issues.
9. **Feedback references actual content**: When giving feedback or suggestions, quote or reference specific parts of the resume. Generic advice like "add more details" is not acceptable — say exactly what to add and where.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const text = response.text.trim();
  // Remove any markdown code fences if present
  const cleaned = text.replace(/^```(?:json)?\s*/gm, "").replace(/```\s*$/gm, "").trim();
  return JSON.parse(cleaned);
};

module.exports = {
  generateResumeFeedback,
  rewriteSection,
  reviewSection,
  generateInterviewQuestions,
  generateCoverLetter,
  comprehensiveAnalysis,
};