const { GoogleGenAI } = require("@google/genai");
const { getFriendlyErrorMessage } = require("../utils/errorMessages");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const parseResume = async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText || resumeText.length < 50) {
      return res.status(400).json({
        success: false,
        message: "Resume text is required and must be at least 50 characters.",
      });
    }

    const prompt = `You are an expert resume parser. Analyze the given resume and extract structured information.

Rules:
- No markdown, no explanation, only valid JSON
- Generate unique IDs for each section
- Detect sections dynamically, preserve original section titles
- Items must always be an array of objects, even for single items
- Content should be clean text without markdown

## URL EXTRACTION (CRITICAL)

You must be extremely thorough at finding URLs throughout the ENTIRE resume. URLs appear in many formats:

**Direct URLs:**
- Full URLs: https://himanshu.dev, https://github.com/user/repo
- Partial URLs: github.com/user, linkedin.com/in/username
- Domain-only (no protocol): himanshu.dev, portfolio.himanshu.com, myapp.vercel.app
- Port numbers: localhost:3000, myapp.com:8080

**URLs in brackets (from PDF link extraction):**
- PDF links are extracted as [url] appended after the text line
- Example: "GitHub Profile [https://github.com/username]"
- Example: "LinkedIn Profile [https://linkedin.com/in/username]"
- Extract the URL from inside the brackets [...] and use it

**Link text patterns** (the text that was originally a hyperlink but lost its URL in PDF extraction):
- "Try it here", "Click here", "View live", "Live demo", "See it live"
- "Portfolio", "Website", "View project", "Check it out"
- "GitHub", "Source code", "Repo", "Code"
- "GitHub Profile", "LinkedIn Profile", "LinkedIn", "in"
- Any text in parentheses after a project: "(try it here)", "(live demo)"

**IMPORTANT for two-column layouts:**
- PDF extraction does NOT preserve visual layout (side-by-side columns)
- Contact info (email, phone, LinkedIn, GitHub) may appear on separate lines, not next to the name
- The name may be on one line, and phone/email/LinkedIn/GitHub on the following lines
- ALL of these are part of the header — don't skip contact lines that are far below the name
- Scan the first 30 lines of text for ALL contact information

**Where to scan for URLs:**
- Header/contact area: portfolio websites, personal domains, LinkedIn, GitHub
- Project titles and descriptions: demo links, GitHub repos
- Experience bullets: links to deployed projects or company tools
- Summary/profile: personal website mentions
- ANY section: URLs can appear anywhere

When you find link text like "Try it here" or "Live demo" WITHOUT an actual URL, still include it in the output as a note. When you find a domain-only URL like "himanshu.dev", add https:// prefix.

## HEADER SECTION

Extract ALL contact details from the header area:
- LinkedIn URLs (e.g. linkedin.com/in/username)
- GitHub URLs (e.g. github.com/username)
- Portfolio/website URLs (e.g. username.dev, personal-website.com)
- Email addresses
- Phone numbers

Return as:
{
  "type": "header",
  "title": "<candidate name>",
  "content": "",
  "items": [{ "email": "...", "phone": "...", "linkedin": "...", "github": "...", "portfolio": "..." }]
}

## EXPERIENCE SECTION

{
  "title": "<job title>",
  "company": "<company>",
  "duration": "<dates>",
  "bullets": []
}

## SKILLS SECTION

{
  "categories": [{ "name": "Frontend", "skills": ["React", "JS"] }]
}

## PROJECTS SECTION (very important for URL extraction)

Scan EVERY project's title, description, AND bullet points for URLs.
Look for:
- Direct URLs (https://...)
- Domain names (username.dev, app.vercel.app)
- Link text that implies a URL ("Try it here", "Live demo", "View project")
- GitHub references (github.com/user/repo)

A project may have:
- A live demo link → put in "url" field
- A GitHub repository link → put in "github" field
- Both

For link text without a URL (like "Try it here"), put it in the bullets or description.

Return as:
{
  "title": "<project name>",
  "description": "",
  "url": "<live demo URL if found, otherwise empty string>",
  "github": "<GitHub URL if found, otherwise empty string>",
  "technologies": [],
  "bullets": []
}

## EDUCATION SECTION

{
  "degree": "<degree name, e.g. Bachelor of Computer Applications, Master of Computer Applications>",
  "name": "<institute/university>",
  "year": "<passing year or duration, e.g. 2021 – 2024>",
  "cgpa": "<CGPA or percentage if mentioned, otherwise empty string>"
}

Note: Always extract the degree/course name (like BCA, B.Tech, MCA, MBA, etc.). If CGPA or percentage is mentioned, include it in the cgpa field. If not mentioned, use empty string.

## RETURN STRUCTURE

Return this exact structure:
{
  "name": "",
  "sections": [
    {
      "id": "",
      "type": "",
      "title": "",
      "content": "",
      "items": []
    }
  ]
}

Section types: header, summary, skills, experience, projects, education, certifications, other

Resume:
${resumeText}`;

    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = result.text.trim();
    const cleaned = text.replace(/^```(?:json)?\s*/gm, "").replace(/```\s*$/gm, "").trim();
    const parsed = JSON.parse(cleaned);

    // Normalize section types — map all Gemini variations to canonical types
    if (parsed.sections) {
      const typeMap = {
        // Header variants
        contact_info: "header",
        contact: "header",
        contacts: "header",
        "contact information": "header",
        "personal information": "header",
        "personal details": "header",

        // Summary variants
        summary: "summary",
        professional_summary: "summary",
        career_summary: "summary",
        "professional summary": "summary",
        "career summary": "summary",
        profile: "summary",
        "personal profile": "summary",
        objective: "summary",
        career_objective: "summary",
        "career objective": "summary",
        "about me": "summary",
        "about": "summary",
        "who i am": "summary",
        overview: "summary",
        "personal statement": "summary",
        introduction: "summary",

        // Experience variants
        experience: "experience",
        work_experience: "experience",
        professional_experience: "experience",
        "work experience": "experience",
        "professional experience": "experience",
        employment: "experience",
        employment_history: "experience",
        "employment history": "experience",
        work_history: "experience",
        "work history": "experience",
        career_history: "experience",
        "career history": "experience",
        "relevant experience": "experience",
        "technical experience": "experience",
        "internship": "experience",
        internships: "experience",
        "internship experience": "experience",
        positions: "experience",
        "work positions": "experience",
        "professional background": "experience",
        "work background": "experience",

        // Education variants
        education: "education",
        academic: "education",
        qualifications: "education",
        "academic background": "education",
        "educational background": "education",
        "educational qualification": "education",
        "academic qualifications": "education",
        studies: "education",
        "academic history": "education",
        "education background": "education",
        coursework: "education",

        // Skills variants
        skills: "skills",
        technical_skills: "skills",
        core_competencies: "skills",
        "technical skills": "skills",
        "core competencies": "skills",
        competencies: "skills",
        technologies: "skills",
        tools: "skills",
        proficiencies: "skills",
        expertise: "skills",
        "key skills": "skills",
        "key competencies": "skills",
        "tech stack": "skills",
        "technical expertise": "skills",
        "technical competencies": "skills",
        "programming skills": "skills",
        "languages & frameworks": "skills",
        "technical proficiencies": "skills",
        "domain expertise": "skills",

        // Projects variants
        projects: "projects",
        personal_projects: "projects",
        key_projects: "projects",
        selected_projects: "projects",
        academic_projects: "projects",
        "personal projects": "projects",
        "key projects": "projects",
        "selected projects": "projects",
        "academic projects": "projects",
        "portfolio": "projects",
        "project experience": "projects",
        "project work": "projects",
        "side projects": "projects",
        "open source": "projects",
        "open-source projects": "projects",
        "notable projects": "projects",
        "featured projects": "projects",

        // Certifications variants
        certifications: "certifications",
        certificates: "certifications",
        licenses: "certifications",
        "professional development": "certifications",
        training: "certifications",
        courses: "certifications",
        "professional certifications": "certifications",
        "certifications & licenses": "certifications",
        "licenses & certifications": "certifications",
        "certifications and training": "certifications",
        "online courses": "certifications",
        "completed courses": "certifications",
        credentials: "certifications",

        // Additional common sections
        volunteer: "other",
        volunteering: "other",
        "volunteer work": "other",
        "volunteer experience": "other",
        leadership: "other",
        awards: "other",
        "awards & honors": "other",
        "awards and honors": "other",
        achievements: "other",
        achievement: "other",
        honors: "other",
        publications: "other",
        research: "other",
        languages: "other",
        "language skills": "other",
        interests: "other",
        hobbies: "other",
        references: "other",
        "additional information": "other",
        "extracurricular": "other",
        "extracurricular activities": "other",
        "activities": "other",
        "affiliations": "other",
        "memberships": "other",
        "patents": "other",
        "speaking engagements": "other",
        "conferences": "other",
      };

      parsed.sections = parsed.sections.map((section) => ({
        ...section,
        type: typeMap[section.type?.toLowerCase()] || section.type?.toLowerCase() || "other",
      }));
    }

    res.json({ success: true, data: parsed });
  } catch (error) {
    console.error("[Parser] parseResume error:", error.message);
    res.status(500).json({ success: false, message: getFriendlyErrorMessage(error, "Failed to parse resume. Please try again.") });
  }
};

module.exports = { parseResume };
