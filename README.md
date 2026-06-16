<div align="center">

# 🚀 ResumeAI

### AI-Powered ATS Resume Analyzer

![ResumeAI Overview](public/screenshots/overview.png)

**Stop getting rejected by ATS filters.** Upload your resume, paste any job description, and get an instant ATS compatibility score with actionable AI feedback.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-9-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![Google Gemini](https://img.shields.io/badge/AI-Google_Gemini-4285F4?logo=googlegemini&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

</div>

---

## ✨ What is ResumeAI?

ResumeAI is a **full-stack application** powered by **Google Gemini AI** that analyzes your resume against any job description. It gives you a complete ATS compatibility score, keyword matching, skills gap analysis, AI-powered rewrites, interview prep, and cover letter generation — all in one place.



---

## 🎯 Features

<div align="center">

| Upload & Parse | Analyze Results |
|:---:|:---:|
| ![Upload Resume](public/screenshots/resumeUpload-analysisPage.png) | ![Results](public/screenshots/result-page.png) |
| Upload PDF/DOCX — AI parses it into structured sections | ATS score, keywords, suggestions, skills gap & more |

| Job Description | Analysis History |
|:---:|:---:|
| ![JD Analysis](public/screenshots/jobDescription-anlaysisPage.png) | ![History](public/screenshots/history-page.png) |
| Paste any job description for targeted analysis | Browse, search & manage all past analyses |

| Subscription Plans |
|:---:|
| ![Subscriptions](public/screenshots/subscription-page.png) |
| Free, Pro & Team plans with Razorpay payments |

| Authentication |
|:---:|
| ![Login](public/screenshots/login-page.png) ![Register](public/screenshots/register-page.png) | 
| Email + Google/LinkedIn OAuth sign-in |

</div>

---

## 🛠 Tech Stack

| Layer | Stack |
|---|---|
| **Frontend** | React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Framer Motion · Zustand · Recharts |
| **Backend** | Node.js · Express 5 · MongoDB · Mongoose 9 |
| **AI** | Google Gemini 2.5 Flash |
| **Auth** | JWT · Passport.js (Google & LinkedIn OAuth) · bcryptjs |
| **Payments** | Razorpay |
| **Email** | Resend |

---

## 🚀 Quick Start

```bash
# 1. Clone & install
git clone https://github.com/your-username/ai-resume-analyzer-project.git
cd ai-resume-analyzer-project
npm install && cd backend && npm install && cd ..

# 2. Configure environment (backend/.env)
# Required: MONGO_URI, GEMINI_API_KEY, JWT_SECRET, PORT=5000

# 3. Start (two terminals)
cd backend && npm run dev   # Terminal 1 — Backend
npm run dev                  # Terminal 2 — Frontend
```

> **Prerequisites:** Node.js ≥ 18, MongoDB ≥ 6.0, [Google Gemini API key](https://aistudio.google.com/apikey)

---

## 💳 Plans

| Feature | Free | Pro (₹499/mo) | Team (₹1,499/mo) |
|---|---|:---:|:---:|
| Monthly analyses | 3 | Unlimited | Unlimited |
| ATS scoring & keywords | ✅ | ✅ | ✅ |
| AI resume editor | — | ✅ | ✅ |
| Skills gap analysis | — | ✅ | ✅ |
| Interview prep & cover letters | — | ✅ | ✅ |
| Progress charts | — | ✅ | ✅ |
| Team members | — | — | Up to 10 |
| Admin dashboard | — | — | ✅ |

---

## 📄 License

[MIT](https://opensource.org/licenses/MIT) — Free to use, modify, and distribute.
