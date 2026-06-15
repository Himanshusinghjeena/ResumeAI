# ResumeAI — AI-Powered ATS Resume Analyzer

<div align="center">

![ResumeAI Banner](public/screenshots/landing-page.png)

**Stop getting rejected by ATS filters.** Upload your resume, paste any job description, and get an instant ATS compatibility score with actionable AI feedback.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-9-47A248?logo=mongodb&logoColor=white)](https://mongodb.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

</div>

ResumeAI is a full-stack application that uses Google's Gemini AI to analyze resumes against job descriptions. It provides detailed ATS scoring, keyword matching, skills gap analysis, AI-powered rewrites, interview question generation, cover letter creation, and more.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture Overview](#-architecture-overview)
- [Project Structure](#-project-structure)
- [Data Flow](#-data-flow)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Frontend Pages & Routes](#-frontend-pages--routes)
- [Subscription Tiers](#-subscription-tiers)
- [Key Design Decisions](#-key-design-decisions)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### Resume Analysis
| Feature | Description |
|---|---|
| **ATS Score (0–100)** | Precisely calculated compatibility score based on keyword density, formatting quality, section structure, and content relevance |
| **Keyword Matching** | See exactly which keywords from the JD appear in your resume, and which critical ones are missing |
| **Section Scoring** | Individual scores for each resume section (summary, experience, skills, education, projects) |
| **Skills Gap Analysis** | Visual breakdown of skills you have, partially match, and are missing compared to the JD |

### AI-Powered Tools
| Tool | Description |
|---|---|
| **AI Resume Rewriter** | Rewrite any section of your resume with one click — preview changes before applying |
| **AI Section Review** | Get detailed feedback on specific resume sections (word choice, impact, relevance) |
| **Interview Question Generator** | AI generates role-specific interview questions with explanations and prep tips |
| **Cover Letter Generator** | Creates a tailored cover letter matching your resume to the job description |
| **AI Career Coach** | Personalized high-level feedback on your resume's effectiveness |

### User Experience
- **Smart Resume Parsing** — Upload PDF/DOCX and extract text automatically; AI further parses into structured sections
- **Live Resume Editor** — Edit sections inline with real-time AI hints and a live ATS score display
- **Progress Tracking** — View score trends over time with an interactive chart on the dashboard
- **Analysis History** — Browse, search, sort, and manage all past analyses
- **Export Options** — Download full reports as PDF or HTML; export resume from the editor as PDF
- **Email & Password Auth** — Registration with email verification, password reset via email
- **OAuth Login** — Sign in with Google or LinkedIn
- **Subscription Plans** — Free (3 analyses/month), Pro (unlimited), Team (multi-user)
- **Mobile Responsive** — Full responsive design with collapsible navigation

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 19 + TypeScript** | UI framework with type safety |
| **Vite 7** | Build tool & dev server |
| **Tailwind CSS 4** | Utility-first styling, custom design tokens |
| **Framer Motion** | Page transitions, animations, gesture-based interactions |
| **Zustand** | Lightweight state management with `persist` middleware for localStorage |
| **Recharts** | Interactive score progress charts on the dashboard |
| **React Dropzone** | Drag-and-drop file upload |
| **Lucide React** | Icon library |
| **jsPDF** | Generate and download PDF reports |
| **PDF.js** | Client-side PDF text extraction |
| **Mammoth** | DOCX text extraction |
| **Axios** | HTTP client with interceptors for auth tokens |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express 5** | REST API server |
| **MongoDB + Mongoose 9** | NoSQL database for resumes, users, and analysis data |
| **JWT (jsonwebtoken)** | Authentication tokens (7-day expiry) |
| **bcryptjs** | Password hashing |
| **Passport.js** | OAuth strategies (Google, LinkedIn) |
| **Google Gen AI (Gemini 2.5 Flash)** | AI-powered analysis, parsing, rewrites, reviews, interview questions, and cover letters |
| **Razorpay** | Payment gateway for subscription upgrades |
| **Resend** | Transactional email service (verification & password reset) |

---

## 🏗 Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        BROWSER                                  │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────────────────┐ │
│  │ Landing    │  │ Auth/Login   │  │ Dashboard / Analyze /    │ │
│  │ Page       │  │ Register     │  │ Results / Editor /       │ │
│  │            │  │ OAuth        │  │ History / Subscription   │ │
│  └────────────┘  └──────────────┘  └──────────────────────────┘ │
│                           │                                      │
│                    ┌──────┴──────┐                               │
│                    │  Zustand    │  (persisted via localStorage)  │
│                    │  Store      │                               │
│                    └──────┬──────┘                               │
│                           │                                      │
│                    ┌──────┴──────┐                               │
│                    │  API Layer  │  (Axios instance + interceptors)│
│                    └──────┬──────┘                               │
└───────────────────────────┼──────────────────────────────────────┘
                            │ HTTP (localhost:5000)
┌───────────────────────────┼──────────────────────────────────────┐
│                    ┌──────┴──────┐                               │
│                    │  Express    │  Routes → Controllers          │
│                    │  Server     │                               │
│                    └──────┬──────┘                               │
│                           │                                      │
│        ┌──────────────────┼──────────────────┐                   │
│        ▼                  ▼                  ▼                   │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────┐           │
│  │ Auth     │    │ Resume/      │    │ AI           │           │
│  │ Module   │    │ Analysis     │    │ Module       │           │
│  │          │    │ CRUD         │    │              │           │
│  │ • JWT    │    │              │    │ • Gemini AI  │           │
│  │ • OAuth  │    │ • Create     │    │ • Parse      │           │
│  │ • Bcrypt │    │ • Read       │    │ • Analyze    │           │
│  │ • Email  │    │ • Delete     │    │ • Rewrite    │           │
│  └────┬─────┘    └──────┬───────┘    │ • Review     │           │
│       │                 │            │ • Interview  │           │
│       ▼                 ▼            │ • Cover      │           │
│  ┌──────────┐    ┌──────────────┐    │   Letter     │           │
│  │ MongoDB  │    │ MongoDB      │    └──────────────┘           │
│  │ (Users)  │    │ (Resumes)    │                              │
│  └──────────┘    └──────────────┘                              │
│                           │                                      │
│                    ┌──────┴──────┐                               │
│                    │  Razorpay   │  (Payment gateway)            │
│                    │  Resend     │  (Email service)              │
│                    └─────────────┘                               │
└──────────────────────────────────────────────────────────────────┘
```

### How the Data Flows

1. **User uploads resume** (PDF/DOCX) → Frontend extracts text using `pdfjs-dist` / `mammoth`
2. **User pastes job description** → Stored in Zustand state
3. **User clicks "Analyze"** → 
   - Frontend sends resume text to `/api/ai/parse-resume` (Gemini parses into structured sections: header, summary, experience, skills, etc.)
   - Frontend sends resume text + JD to `/api/ai/analyze` (Gemini produces ATS score, keywords list, suggestions, section scores, skills gap, rewrite suggestions)
   - Frontend also optionally calls `/api/ai/feedback` for additional AI coach feedback
4. **Results displayed** → Score ring, section bars, keyword pills, suggestions, skills gap, and rewrite suggestions shown in a tabbed interface
5. **Analysis saved** → Backend stores the full analysis in MongoDB (`resumes` collection) with `timestamps: true`
6. **History & Dashboard** → User can browse saved analyses, view score progress charts, delete old analyses
7. **Editor** → User edits resume sections inline; AI hints update in real time; "Rewrite" button calls `/api/ai/rewrite-section` and "Review" calls `/api/ai/review-section`
8. **Interview & Cover Letter** → On-demand generation via `/api/ai/interview-questions` and `/api/ai/cover-letter`
9. **Subscription** → Razorpay payment flow; backend verifies payment signature and updates user's plan in MongoDB

---

## 📁 Project Structure

```
ai-resume-analyzer-project/
├── index.html                     # Vite entry point
├── package.json                   # Frontend dependencies
├── vite.config.ts                 # Vite config (aliases, Tailwind, singlefile plugin)
├── tsconfig.json                  # TypeScript config
│
├── src/                           # ── Frontend ──
│   ├── main.tsx                   # React DOM entry
│   ├── App.tsx                    # Root component — page routing with transitions
│   ├── index.css                  # Tailwind + custom theme tokens + animations
│   │
│   ├── store/
│   │   └── useStore.ts            # Zustand store (auth, analysis, history, nav)
│   │
│   ├── services/
│   │   ├── api.ts                 # Axios instance (base URL, auth interceptor)
│   │   ├── authService.ts         # Login, register, verify, password reset
│   │   ├── resumeService.ts       # CRUD for resume analyses
│   │   ├── aiService.ts           # Analyze, feedback, rewrite, review, interview, cover letter
│   │   ├── aiParserService.ts     # AI-based resume parsing
│   │   └── paymentService.ts      # Plans, create order, verify payment, cancel
│   │
│   ├── utils/
│   │   ├── cn.ts                  # clsx + tailwind-merge utility
│   │   ├── constants.ts           # FONT_DISPLAY, generateId, wordCount, formatFileSize
│   │   ├── score.ts               # Score colors, labels, badge styles
│   │   ├── resumeParser.ts        # Client-side PDF/DOCX text extraction + section parsing
│   │   └── pdfGenerator.ts        # jsPDF report generation (analysis PDF + resume PDF)
│   │
│   ├── components/
│   │   ├── AppLayout.tsx          # Sidebar + main content layout (desktop/mobile)
│   │   ├── LandingPage.tsx        # Marketing landing with hero demo
│   │   ├── AuthPage.tsx           # Login / Register form with OAuth buttons
│   │   ├── ForgotPassword.tsx     # Forgot password form
│   │   ├── ResetPassword.tsx      # Password reset form
│   │   ├── VerifyEmail.tsx        # Email verification handler
│   │   ├── Dashboard.tsx          # Main dashboard (stats, chart, recent analyses)
│   │   ├── AnalyzePage.tsx        # Two-step: upload resume → paste JD → analyze
│   │   ├── ResultsPage.tsx        # Tabbed results (overview, keywords, suggestions, skills, rewrites, AI, interview, cover letter)
│   │   ├── ResumeEditor.tsx       # Live editor with AI hints, rewrite, review
│   │   ├── HistoryPage.tsx        # Browse/search/sort/delete past analyses
│   │   ├── SubscriptionPage.tsx   # Plan selection with Razorpay integration
│   │   └── ui/                    # Shared UI primitives
│   │       ├── Button.tsx         # PrimaryButton, SecondaryButton, DangerButton, GhostButton
│   │       ├── ScoreRing.tsx      # Animated SVG ring component
│   │       ├── StatCard.tsx       # Metric card with icon + value + label + sub
│   │       ├── HamburgerButton.tsx # Mobile menu toggle
│   │       ├── Toast.tsx          # Toast notification system
│   │       ├── Skeleton.tsx       # Loading skeletons
│   │       ├── ErrorState.tsx     # Error/empty state banners
│   │       └── motion.tsx        # Framer motion shared configs
│   │
│   └── ...config files
│
├── backend/                       # ── Backend ──
│   ├── package.json
│   ├── server.js                  # Express app setup, middleware, route mounting
│   ├── .env                       # Environment variables (see below)
│   │
│   ├── services/
│   │   └── geminiService.js       # Gemini AI functions (analyze, parse, rewrite, review, interview, cover letter)
│   │
│   └── src/
│       ├── config/
│       │   └── db.js              # MongoDB connection via Mongoose
│       │
│       ├── models/
│       │   ├── user.js            # Mongoose schema (name, email, password, OAuth, plan, quota, verification)
│       │   └── resume.js          # Mongoose schema (analysis data, timestamps)
│       │
│       ├── middleware/
│       │   ├── authMiddleware.js  # JWT verification
│       │   └── validate.js        # Request validation (required fields, email format, min length)
│       │
│       ├── services/
│       │   ├── passport.js        # Google + LinkedIn OAuth strategies
│       │   ├── razorpayService.js # Razorpay SDK integration (orders, verification)
│       │   └── emailService.js    # Resend transactional emails (verification, password reset)
│       │
│       ├── controllers/
│       │   ├── authController.js  # register, login, verify, forgot/reset password, getMe
│       │   ├── resumeController.js# CRUD for resume analysis documents
│       │   ├── aiController.js    # AI analysis, feedback, rewrite, review, interview, cover letter
│       │   ├── aiParserController.js # AI resume parsing
│       │   └── paymentController.js  # Plans, create order, verify payment, cancel
│       │
│       └── routes/
│           ├── authRoutes.js      # /api/auth/* — auth endpoints + OAuth callbacks
│           ├── resumeRoute.js     # /api/resumes/* — resume CRUD
│           ├── aiRoutes.js        # /api/ai/* — AI analysis endpoints
│           ├── aiParserRoutes.js  # /api/ai/parse-resume
│           └── paymentRoutes.js   # /api/payments/* — subscription management
```

---

## 🔄 Data Flow (Detailed)

### 1. Authentication Flow
```
[User] → Login/Register form → /api/auth/login or /api/auth/register
  → Backend validates (bcrypt hash comparison or creation)
  → JWT token generated (7-day expiry)
  → Token + user data returned to frontend
  → Zustand store saves to localStorage (persist middleware)
  → Axios interceptor attaches `Authorization: Bearer <token>` to all subsequent requests
```

### 2. Analysis Flow
```
1. UPLOAD: User drops PDF/DOCX → extractText() extracts raw text
2. PARSE: /api/ai/parse-resume → Gemini parses text into structured sections
   (header, summary, experience, education, skills, projects, certifications)
3. JD INPUT: User pastes job description → stored in store
4. ANALYZE: /api/ai/analyze → Gemini returns comprehensive analysis:
   - atsScore (0-100)
   - matchedKeywords & missingKeywords
   - suggestions (with priority: high/medium/low)
   - sectionScores (individual section ratings)
   - skillsGap (have/partial/missing)
   - rewriteSuggestions (before/after/improvement)
   - overallFeedback
5. DISPLAY: ResultsPage shows 8 tabs of rich visual data
6. PERSIST: /api/resumes POST → saved to MongoDB → stored in localStorage history
```

### 3. Editor Flow
```
1. User navigates to ResumeEditor from Results page
2. Sections from parsed resume displayed in editable textareas
3. Right panel shows:
   - Live ATS score (from analysis)
   - Section health indicators (green/yellow/red dots)
   - AI hints for the active section
   - General resume tips
4. "Rewrite" button → /api/ai/rewrite-section → preview modal → accept/reject
5. "Review" button → /api/ai/review-section → review modal
6. "Save" → updates the store with edited sections
7. "PDF" → generates a formatted PDF of the edited resume
```

### 4. Payment Flow
```
1. User selects Pro or Team plan on SubscriptionPage
2. /api/payments/create-order → Razorpay SDK creates an order
3. Razorpay checkout modal opens in browser (loaded dynamically from CDN)
4. User completes payment → Razorpay calls handler
5. /api/payments/verify → Backend verifies HMAC signature
6. On success → User's plan updated in MongoDB → UI reflects new plan
7. "Cancel subscription" → /api/payments/cancel → downgrades to Free
```

---

## 📦 Prerequisites

- **Node.js** >= 18 (recommended: 20+)
- **MongoDB** >= 6.0 (local or Atlas)
- **Google Gemini API key** ([Get one here](https://aistudio.google.com/apikey))
- **Razorpay** account (for subscriptions — optional)
- **Resend** API key (for emails — optional)
- **Google OAuth** credentials (for Google login — optional)
- **LinkedIn OAuth** credentials (for LinkedIn login — optional)

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
cd ai-resume-analyzer-project

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 2. Configure Environment

Create `backend/.env`:

```env
# Required
MONGO_URI=mongodb://localhost:27017/resume-analyzer
GEMINI_API_KEY=your_gemini_api_key_here
JWT_SECRET=your_jwt_secret_here

# Optional — OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret

# Optional — Payments (subscriptions won't work without this)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Optional — Emails (verification & password reset won't send without this)
RESEND_API_KEY=your_resend_api_key

# URLs (defaults work for local development)
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
PORT=5000
```

### 3. Start MongoDB

```bash
# If using local MongoDB
mongod

# Or check if it's already running
mongosh --eval 'db.runCommand({ping:1})'
```

### 4. Start the Application

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd ai-resume-analyzer-project
npm run dev
```

### 5. Open the App

Visit [http://localhost:5173](http://localhost:5173)

---

## 🔐 Environment Variables (Full Reference)

| Variable | Required | Default | Description |
|---|---|---|---|
| `MONGO_URI` | ✅ Yes | — | MongoDB connection string |
| `GEMINI_API_KEY` | ✅ Yes | — | Google Gemini AI API key |
| `JWT_SECRET` | ✅ Yes | — | Secret for JWT signing |
| `PORT` | No | `5000` | Backend server port |
| `FRONTEND_URL` | No | `http://localhost:5173` | Frontend URL (CORS + OAuth redirects) |
| `BACKEND_URL` | No | `http://localhost:5000` | Backend URL (OAuth callbacks) |
| `GOOGLE_CLIENT_ID` | No | — | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | No | — | Google OAuth client secret |
| `LINKEDIN_CLIENT_ID` | No | — | LinkedIn OAuth client ID |
| `LINKEDIN_CLIENT_SECRET` | No | — | LinkedIn OAuth client secret |
| `RAZORPAY_KEY_ID` | No | — | Razorpay API key ID |
| `RAZORPAY_KEY_SECRET` | No | — | Razorpay API key secret |
| `RESEND_API_KEY` | No | — | Resend API key for emails |

---

## 📖 API Reference

All API routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

### Authentication — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Register with name, email, password |
| POST | `/api/auth/login` | No | Login with email, password |
| GET | `/api/auth/verify/:token` | No | Verify email with token |
| POST | `/api/auth/resend-verification` | No | Resend verification email |
| POST | `/api/auth/forgot-password` | No | Send password reset email |
| POST | `/api/auth/reset-password/:token` | No | Reset password with token |
| GET | `/api/auth/me` | Yes | Get current user profile |
| GET | `/api/auth/google` | No | Redirect to Google OAuth |
| GET | `/api/auth/linkedin` | No | Redirect to LinkedIn OAuth |

### Resumes — `/api/resumes`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/resumes` | Yes | Save analysis result |
| GET | `/api/resumes/my-resumes` | Yes | Get all analyses for current user |
| GET | `/api/resumes/:id` | Yes | Get single analysis by ID |
| DELETE | `/api/resumes/:id` | Yes | Delete an analysis |

### AI — `/api/ai`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/ai/analyze` | Yes | Full ATS analysis (score, keywords, suggestions, skills, rewrites) |
| POST | `/api/ai/parse-resume` | No | Parse resume into structured sections |
| POST | `/api/ai/feedback` | Yes | AI coach feedback on resume |
| POST | `/api/ai/rewrite-section` | Yes | Rewrite a specific resume section |
| POST | `/api/ai/review-section` | Yes | Review a specific resume section |
| POST | `/api/ai/interview-questions` | Yes | Generate interview questions |
| POST | `/api/ai/cover-letter` | Yes | Generate cover letter |

### Payments — `/api/payments`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/payments/plans` | Yes | Get available plans & current plan |
| POST | `/api/payments/create-order` | Yes | Create Razorpay order |
| POST | `/api/payments/verify` | Yes | Verify payment signature |
| POST | `/api/payments/cancel` | Yes | Cancel subscription (downgrade to Free) |

---

## 🖥 Frontend Pages & Routes

| Page | Route Variable | Description |
|---|---|---|
| **Landing** | `landing` | Marketing page with demo card, features, testimonials, pricing |
| **Login** | `login` | Sign-in form with OAuth buttons |
| **Register** | `register` | Registration form with OAuth buttons |
| **Forgot Password** | `forgot-password` | Email input to request reset link |
| **Reset Password** | `reset-password` | New password form (reads `?token=` from URL) |
| **Verify Email** | `verify-email` | Verification handler (reads `?token=` from URL) |
| **Dashboard** | `dashboard` | Stats cards, score trend chart, recent analyses, quick actions |
| **Analyze** | `analyze` | Two-step: upload resume → paste JD → analyze |
| **Results** | `results` | 8-tab results view with all analysis data |
| **Editor** | `editor` | Live resume editor with AI hints/rewrite/review |
| **History** | `history` | Searchable/sortable list of all past analyses |
| **Subscription** | `subscription` | Plan cards with Razorpay checkout |

---

## 💳 Subscription Tiers

| Feature | Free | Pro (₹499/mo) | Team (₹1,499/mo) |
|---|---|---|---|
| Analyses | 3 per month | Unlimited | Unlimited |
| ATS Score & Keywords | ✅ | ✅ | ✅ |
| Basic Tips | ✅ | ✅ | ✅ |
| PDF Export | ✅ | ✅ | ✅ |
| AI Resume Editor | — | ✅ | ✅ |
| Skills Gap Analysis | — | ✅ | ✅ |
| Interview Predictor | — | ✅ | ✅ |
| Progress Charts | — | ✅ | ✅ |
| Priority Support | — | ✅ | ✅ |
| Team Members | — | — | Up to 10 |
| Bulk Analysis | — | — | ✅ |
| Admin Dashboard | — | — | ✅ |
| Custom Branding | — | — | ✅ |

---

## 🎨 Key Design Decisions

### State Management: Zustand + localStorage persist
- Lightweight (no boilerplate like Redux)
- `persist` middleware automatically syncs auth state, user data, and analysis history to localStorage
- On page refresh, the app restores state without extra API calls

### AI Architecture: Two-phase processing
1. **Parse phase** — `/api/ai/parse-resume` extracts structured sections from raw resume text using Gemini
2. **Analysis phase** — `/api/ai/analyze` does the comprehensive ATS scoring and generates suggestions, keywords list, skills gap, and rewrites

This separation allows the editor to work independently of the analysis, and enables the parse step to be reused for other features.

### File Processing: Client-side extraction
- PDF and DOCX text extraction happens in the browser (not uploaded to the server)
- Reduces server load and latency
- Only the extracted text is sent to the backend for AI processing
- Uses `pdfjs-dist` for PDF and `mammoth` for DOCX

### UI Patterns
- **Tabbed results** — 8 tabs (Overview, Keywords, Suggestions, Skills Gap, Rewrites, AI Coach, Interview, Cover Letter) keep complex data organized
- **Two-step analysis flow** — Step progress indicator makes the process clear and prevents errors
- **Live editor hints** — Client-side hint generation from JD keyword analysis provides instant feedback without API calls
- **Score ring animation** — Consistent animated SVG ring used across all pages with a fixed `viewBox` for distortion-free scaling
- **Error resilience** — Fallback date handling (`date || createdAt || Date.now()`) prevents "Invalid Date" display; offline-capable history via localStorage

### Backend Design
- **JWT middleware** — `authMiddleware.js` validates tokens on every protected route
- **Validation middleware** — `validate.js` checks required fields, email format, and min length before controllers run
- **Plan/quota system** — User model tracks `plan`, `analysisCount`, and `quotaResetDate` for subscription enforcement
- **OAuth integration** — Passport strategies for Google and LinkedIn with JWT token generation on callback

---

## 🧪 Running Tests

```bash
# TypeScript type check
npx tsc --noEmit

# Frontend build
npm run build
```

---

## 📸 Screenshots

### Landing Page
> Marketing page with live demo card, features grid, testimonials, and pricing

![ResumeAI landing page showing hero section with ATS score demo, feature cards, and pricing tiers](public/screenshots/landing-page.png)

### Authentication
> Modern SaaS-style login with Google OAuth, email/password form, and glassmorphism card design

<div align="center">

| Login | Register |
|:---:|:---:|
| ![Login page with Google OAuth button, email and password fields, and glassmorphism card design](public/screenshots/login-page.png) | ![Register page with Google OAuth button, name email and password fields, and terms acceptance](public/screenshots/register-page.png) |

</div>

### Forgot Password
> Clean single-column layout with email input and success state

![Forgot password page with email input field and send reset link button](public/screenshots/forgot-password-page.png)

---

> **Note:** Screenshots are captured from the running application. To see all pages (Dashboard, Analyze, Results, Editor, History, Subscription), start the dev server and navigate to [http://localhost:5173](http://localhost:5173).

### App Flow Demo
> Animated walkthrough: Landing page → Login → Register → Forgot Password → Dashboard

![App Flow Demo — full navigation walkthrough from landing page through authentication to the dashboard](public/screenshots/analysis-flow.gif)

---

## 🛠 Troubleshooting

**"Invalid Date" in results** — Fixed via triple fallback `date || createdAt || Date.now()` in all date displays.

**Score ring looks distorted** — Always use a fixed `viewBox="0 0 120 120"` with hardcoded `cx="60"` and `cy="60"` when creating new score ring components.

**Gemini API errors** — Ensure your `GEMINI_API_KEY` is valid and has quota available. Check backend console for detailed error messages.

**MongoDB connection failures** — Verify MongoDB is running (`mongosh --eval 'db.runCommand({ping:1})'`). Check `MONGO_URI` in `.env`.

---

## 📄 License

MIT — Free to use, modify, and distribute.
