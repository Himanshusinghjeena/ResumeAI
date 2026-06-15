import { useState, useCallback, useRef, useEffect } from "react";
import { ResultsPageSkeleton } from "@/components/ui/ResultsPageSkeleton";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  X,
  Download,
  Award,
  CloudOff,
} from "lucide-react";
import useStore from "../store/useStore";
import { generateResumePDF } from "../utils/pdfGenerator";
import type { AIResumeSection, HeaderItem, ExperienceItem, EducationItem, SkillsItem, SkillCategory, ProjectItem, CertificationItem } from "../store/useStore";
import {
  reviewSection,
  rewriteSection,
} from "@/services/aiService";
import { toast } from "@/components/ui/Toast";
import { getFriendlyErrorMessage } from "@/utils/errorMessages";
import AppLayout from "./layout/AppLayout";

// ── Helpers ────────────────────────────────────────────────
interface SectionHint {
  sectionId: string;
  hints: string[];
  type: "warning" | "suggestion" | "success";
}

function getSectionDisplayContent(section: AIResumeSection): string {
  if (typeof section.content === "string" && section.content.trim().length > 0) {
    return section.content;
  }

  if (section.type === "header") {
    const contact = Array.isArray(section.items) ? (section.items[0] as HeaderItem) : null;
    return [
      section.title,
      section.content,
      contact?.email,
      contact?.phone,
      contact?.linkedin,
      contact?.github,
      contact?.portfolio,
    ].filter(Boolean).join("\n");
  }
  if (section.type === "experience") {
    return (section.items as ExperienceItem[])?.map((item) =>
      [item.title, item.company, item.duration].filter(Boolean).join("\n")
      + (item.bullets?.length ? "\n\n" + item.bullets.join("\n") : "")
    ).join("\n\n") || "";
  }
  if (section.type === "education") {
    return (section.items as EducationItem[])?.map((item) =>
      [item.degree, item.name, item.year, item.cgpa].filter(Boolean).join("\n")
    ).join("\n\n") || "";
  }
  if (section.type === "skills") {
    const items = (section.items || []) as SkillsItem[];
    if (items[0]?.categories) {
      return items[0].categories
        .map((cat: SkillCategory) => `${cat.name}: ${cat.skills?.join(", ") || ""}`)
        .join("\n") || "";
    }
    return items.map((cat) => `${cat.name}: ${cat.skills?.join(", ") || ""}`).join("\n") || "";
  }
  if (section.type === "projects") {
    return (section.items as ProjectItem[])?.map((p) => {
      const parts: string[] = [p.title || ""];
      if (p.description) parts.push(p.description);
      if (p.url) parts.push(`🔗 Live: ${p.url}`);
      if (p.github) parts.push(`📦 GitHub: ${p.github}`);
      if (p.bullets?.length) parts.push(p.bullets.join("\n"));
      if (p.technologies?.length) parts.push(`Tech: ${p.technologies.join(", ")}`);
      return parts.join("\n\n");
    }).join("\n\n").trim() || "";
  }
  if (section.type === "certifications") {
    return (section.items as CertificationItem[])?.map((c) =>
      [c.name, c.issuer].filter(Boolean).join(" - ")
    ).join("\n") || "";
  }
  return section.content || "";
}

function generateSectionHints(section: AIResumeSection, jobDescription: string): SectionHint {
  const hints: string[] = [];
  let type: SectionHint["type"] = "suggestion";
  const jdLower = jobDescription.toLowerCase();
  const text = getSectionDisplayContent(section);
  const lower = text.toLowerCase();

  if (section.type === "header") {
    if (!text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)) hints.push("Add your email address");
    if (!text.match(/[\+]?[\d\s\-\(\)]{10,}/)) hints.push("Add your phone number");
    if (!lower.includes("linkedin")) hints.push("Add your LinkedIn profile URL");
    if (hints.length === 0) type = "success";
  }
  if (section.type === "summary") {
    const wc = text.split(/\s+/).length;
    if (wc < 20) hints.push("Summary is too short — aim for 30–60 words");
    if (wc > 80) hints.push("Summary is too long — keep it under 60 words");
    const jdWords = jdLower.split(/\s+/).filter((w) => w.length > 5);
    if (jdWords.filter((w) => lower.includes(w)).length < 3) hints.push("Add keywords from the job description");
    if (hints.length === 0) { hints.push("Summary looks good!"); type = "success"; }
  }
  if (section.type === "experience") {
    const bullets = text.split("\n").filter((l: string) => /^[\-•·▪▸►◆○●\*]\s+/.test(l.trim()));
    if (bullets.length < 3) hints.push("Add more bullet points (3–5 per role)");
    for (const wv of ["responsible for", "worked on", "helped with", "assisted"]) {
      if (lower.includes(wv)) { hints.push(`Replace "${wv}" with a strong action verb`); type = "warning"; }
    }
    if (!/\d+%|\$[\d,]+/.test(text)) hints.push('Add metrics (e.g. "improved performance by 40%")');
    const missing = (jdLower.match(/\b(python|java|javascript|react|node|aws|docker|sql|api|agile|kubernetes|typescript|graphql|mongodb|redis|git|ci|cd|testing|devops)\b/g) || [])
      .filter((w) => !lower.includes(w));
    if (missing.length > 0) hints.push(`Consider mentioning: ${[...new Set(missing)].slice(0, 5).join(", ")}`);
    if (hints.length === 0) { hints.push("Experience section looks strong!"); type = "success"; }
  }
  if (section.type === "skills") {
    const missing = (jdLower.match(/\b(python|java|javascript|react|node|aws|docker|sql|agile|kubernetes|typescript|graphql|mongodb|redis|git|testing|devops|tensorflow|pandas|figma|html|css|angular|vue|express|django|flask)\b/g) || [])
      .filter((w) => !lower.includes(w));
    if (missing.length > 0) { hints.push(`Add missing skills: ${[...new Set(missing)].slice(0, 8).join(", ")}`); type = "warning"; }
    else { hints.push("Skills section aligns well with the JD!"); type = "success"; }
  }
  if (section.type === "education") {
    if (!/\d{4}/.test(text)) hints.push("Include graduation dates");
    if (!/(gpa|cgpa|percentage|honors|dean|cum laude|magna|summa)/i.test(text)) hints.push("Add CGPA/percentage or academic honors if relevant");
    if (hints.length === 0) { hints.push("Education section looks good!"); type = "success"; }
  }
  if (section.type === "projects") {
    if (!/https?:\/\/|github|demo|live/i.test(text)) hints.push("Add project links (GitHub, demo, etc.)");
    if (!/\b(built|developed|created|designed|implemented)\b/i.test(text)) hints.push("Start descriptions with action verbs");
    if (hints.length === 0) { hints.push("Projects section looks great!"); type = "success"; }
  }
  if (hints.length === 0) hints.push("Review for relevance to the job description.");
  return { sectionId: section.id, hints, type };
}

const SECTION_ICONS: Record<string, string> = {
  header: "👤", summary: "📝", experience: "💼", education: "🎓", skills: "⚡", projects: "🚀", certifications: "📜",
};

// ── Live score mini ring ─────────────────────────────────────
function MiniScoreRing({ score }: { score: number }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444";
  return (
    <svg width="72" height="72" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6" />
      <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={circ - (score / 100) * circ} transform="rotate(-90 32 32)"
        style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1), stroke 0.4s" }} />
      <text x="32" y="36" textAnchor="middle" fill="white" fontSize="14" fontWeight="700"
        fontFamily="'Plus Jakarta Sans', sans-serif">{score}</text>
    </svg>
  );
}

// ── Hint card ────────────────────────────────────────────────
function HintCard({ hint, sectionTitle }: { hint: SectionHint; sectionTitle: string }) {
  const styles = {
    warning: { border: "border-warning-500/20 bg-warning-500/5", icon: <AlertTriangle className="w-3.5 h-3.5 text-warning-500" /> },
    success: { border: "border-accent-500/20 bg-accent-500/5", icon: <CheckCircle2 className="w-3.5 h-3.5 text-accent-400" /> },
    suggestion: { border: "border-primary-500/20 bg-primary-500/5", icon: <Lightbulb className="w-3.5 h-3.5 text-primary-400" /> },
  }[hint.type];

  return (
    <div className={`p-3.5 rounded-xl border ${styles.border} animate-fadeIn`}>
      <div className="flex items-center gap-2 mb-2.5">
        {styles.icon}
        <span className="text-xs font-semibold text-white/70">{sectionTitle}</span>
      </div>
      <div className="space-y-1.5">
        {hint.hints.map((h, i) => (
          <p key={i} className="text-xs text-white/55 leading-relaxed pl-2 border-l border-white/10">{h}</p>
        ))}
      </div>
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────
function Modal({ title, children, onClose, actions }: {
  title: string; children: React.ReactNode; onClose: () => void; actions?: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900/95 border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
          <h2 className="text-sm font-semibold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{title}</h2>
          <button onClick={onClose} className="p-1.5 text-white/30 hover:text-white transition-colors rounded-lg hover:bg-white/5">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 max-h-[60vh] overflow-y-auto">{children}</div>
        {actions && (
          <div className="flex justify-end gap-2 px-6 py-4 border-t border-white/[0.07]">{actions}</div>
        )}
      </div>
    </div>
  );
}

// ── SectionTextarea ──────────────────────────────────────────
function SectionTextarea({ section, onUpdate, onFocus, rewriteVersion }: {
  section: AIResumeSection; onUpdate: (id: string, content: string) => void; onFocus: (id: string) => void; rewriteVersion?: number;
}) {
  const initialContent = getSectionDisplayContent(section);
  const [value, setValue] = useState(initialContent);

  useEffect(() => { setValue(getSectionDisplayContent(section)); }, [section.id, rewriteVersion]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    onUpdate(section.id, e.target.value);
  };

  return (
    <textarea value={value} onChange={handleChange} onFocus={() => onFocus(section.id)}
      placeholder={`Enter ${section.title} content…`}
      className="w-full bg-transparent text-sm text-white/70 leading-relaxed outline-none resize-none placeholder:text-white/12 min-h-[80px]"
      style={{ height: `${Math.max(80, value.split("\n").length * 22 + 16)}px` }} />
  );
}

// ── Main ─────────────────────────────────────────────────────
export default function ResumeEditor() {
  const navigate = useNavigate();
  const { currentParsedResume, currentJobDescription, setParsedResume, setResumeText, currentAnalysis, historyCount, setSidebarOpen } = useStore();
  const [hydrated, setHydrated] = useState(() => useStore.persist.hasHydrated());

  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    if (useStore.persist.hasHydrated()) {
      setHydrated(true);
    }
    return unsub;
  }, []);

  const [editedSections, setEditedSections] = useState<AIResumeSection[]>(currentParsedResume?.sections || []);
  const [showHints, setShowHints] = useState(true);
  const [activeSection, setActiveSection] = useState<string | null>(currentParsedResume?.sections?.[0]?.id ?? null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved">("idle");
  const [isDirty, setIsDirty] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [rewriteVersions, setRewriteVersions] = useState<Record<string, number>>({});
  const [rewriteModal, setRewriteModal] = useState(false);
  const [rewriteText, setRewriteText] = useState("");
  const [rewriteSectionId, setRewriteSectionId] = useState("");
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const originalSectionsRef = useRef<AIResumeSection[]>([]);

  useEffect(() => {
    if (currentParsedResume?.sections) {
      originalSectionsRef.current = currentParsedResume.sections;
      setEditedSections(currentParsedResume.sections);
    }
  }, [currentParsedResume]);

  const sectionHints = editedSections.map((s) => generateSectionHints(s, currentJobDescription));

  const updateSection = useCallback((id: string, content: string) => {
    setEditedSections((prev) => prev.map((s) => (s.id === id ? { ...s, content, items: undefined } : s)));
  }, []);

  const updateSectionTitle = useCallback((id: string, title: string) => {
    setEditedSections((prev) => prev.map((s) => (s.id === id ? { ...s, title } : s)));
  }, []);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    const fullText = editedSections.map((s) =>
      s.type === "header" ? getSectionDisplayContent(s) : `${s.title}\n${getSectionDisplayContent(s)}`
    ).join("\n\n");
    setResumeText(fullText);
    setParsedResume({ ...currentParsedResume!, sections: editedSections });
    setIsSaving(false);
    setIsDirty(false);
    setSaveStatus("saved");
    toast.success("Changes saved successfully!");
    setTimeout(() => setSaveStatus("idle"), 2000);
  }, [editedSections, setResumeText, setParsedResume, currentParsedResume]);

  // Track dirty state: compare current edited sections to persisted parsed resume
  useEffect(() => {
    if (!currentParsedResume?.sections) return;
    const hasChanges = JSON.stringify(editedSections) !== JSON.stringify(currentParsedResume.sections);
    setIsDirty(hasChanges);
  }, [editedSections, currentParsedResume?.sections]);

  const handleReset = useCallback(() => {
    setEditedSections(originalSectionsRef.current);
    toast.info("Editor reset to original.");
  }, []);

  const handleRewrite = async (section: AIResumeSection) => {
    try {
      setIsRewriting(true);
      const res = await rewriteSection(section.title, getSectionDisplayContent(section), currentJobDescription);
      setRewriteText(res.rewrittenText);
      setRewriteSectionId(section.id);
      setRewriteModal(true);
    } catch (err: unknown) { toast.error(getFriendlyErrorMessage(err, "AI rewrite failed. Please try again.")); }
    finally { setIsRewriting(false); }
  };

  const handleReview = async (section: AIResumeSection) => {
    try {
      setIsReviewing(true);
      const res = await reviewSection(section.title, getSectionDisplayContent(section), currentJobDescription);
      setReviewText(res.review);
      setReviewModal(true);
    } catch (err: unknown) { toast.error(getFriendlyErrorMessage(err, "AI review failed. Please try again.")); }
    finally { setIsReviewing(false); }
  };

  const acceptRewrite = () => {
    updateSection(rewriteSectionId, rewriteText);
    setRewriteVersions((prev) => ({ ...prev, [rewriteSectionId]: (prev[rewriteSectionId] || 0) + 1 }));
    setRewriteModal(false);
    toast.success("Rewrite applied! Remember to save.");
  };

  // Stats
  const totalWords = editedSections.reduce((sum, s) => sum + getSectionDisplayContent(s).split(/\s+/).filter(Boolean).length, 0);
  const totalBullets = editedSections.reduce((sum, s) =>
    sum + getSectionDisplayContent(s).split("\n").filter((l: string) => /^[\-•·▪▸►◆○●\*]\s+/.test(l.trim())).length, 0);
  const warningCount = sectionHints.filter((h) => h.type === "warning").length;
  const activeHint = sectionHints.find((h) => h.sectionId === activeSection);
  const activeSec = editedSections.find((s) => s.id === activeSection);

  // Score color
  const score = currentAnalysis?.atsScore ?? 0;
  const scoreColor = score >= 80 ? "text-accent-400" : score >= 60 ? "text-warning-500" : "text-danger-500";

  if (!currentParsedResume || editedSections.length === 0) {
    if (!hydrated) {
      return (
        <div className="min-h-screen bg-slate-950">
          <ResultsPageSkeleton />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center animate-fadeIn">
          <div className="w-16 h-16 bg-white/[0.04] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/[0.07]">
            <FileText className="w-8 h-8 text-white/30" />
          </div>
          <p className="text-white/50 mb-6 text-sm">No resume loaded. Run an analysis first.</p>
          <button onClick={() => navigate("/analyze")} className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-500 rounded-xl text-white text-sm font-medium transition-all shadow-lg shadow-primary-600/20">
            <Sparkles className="w-4 h-4" /> New Analysis
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppLayout historyCount={historyCount} fullHeight>

      {/* ── Main content area ─────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden relative">

        {/* ── Top nav bar ────────────────────────────────── */}
        <header className="flex-shrink-0 border-b border-white/[0.07] bg-slate-950/90 backdrop-blur-xl px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between z-40 gap-2">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 text-white/40 hover:text-white transition-colors" aria-label="Open menu">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <button onClick={() => navigate("/results")} className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Results</span>
            </button>
          </div>

          {/* Centre: current score */}
          {currentAnalysis && (
            <div className="flex items-center gap-3 px-3 py-1.5 bg-white/[0.05] border border-white/[0.08] rounded-xl">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-white/30" />
                <span className="text-xs text-white/40">Score:</span>
                <span className={`text-sm font-bold ${scoreColor}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{score}</span>
              </div>
              {warningCount > 0 && (
                <span className="px-1.5 py-0.5 bg-warning-500/15 text-warning-500 text-[11px] rounded-md font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {warningCount}
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={() => setShowHints(!showHints)}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                showHints ? "bg-primary-600/15 text-primary-400 border border-primary-500/25" : "bg-white/[0.05] text-white/40 border border-white/[0.08]"
              }`}>
              {showHints ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              Hints
            </button>

            <button onClick={handleReset} className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.09] rounded-lg text-xs text-white/50 font-medium transition-all">
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button onClick={() => generateResumePDF(editedSections)} className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.09] rounded-lg text-xs text-white/50 font-medium transition-all">
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>

            {/* Save status indicator */}
            <motion.span
              initial={false}
              animate={{ opacity: saveStatus === "saved" ? 1 : isDirty ? 0.8 : 0 }}
              className="flex items-center gap-1.5 text-xs font-medium whitespace-nowrap"
              style={{ color: saveStatus === "saved" ? "#4ade80" : "rgba(255,255,255,0.35)" }}
            >
              {saveStatus === "saved" ? (
                <><CheckCircle2 className="w-3.5 h-3.5" /> Saved</>
              ) : isDirty ? (
                <><CloudOff className="w-3.5 h-3.5" /> Unsaved</>
              ) : null}
            </motion.span>

            <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-1.5 px-3 sm:px-4 py-1.5 bg-primary-600 hover:bg-primary-500 rounded-lg text-xs text-white font-semibold transition-all shadow-md shadow-primary-600/20 disabled:opacity-60 hover:scale-[1.02] active:scale-[0.98]">
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>
          </div>
        </header>

        {/* ── Split pane body ─────────────────────────────── */}
        <div className="flex-1 flex overflow-hidden">
          {/* ── LEFT: section nav ─────────────────────────── */}
          <aside className="hidden lg:flex flex-col w-44 flex-shrink-0 border-r border-white/[0.07] overflow-y-auto py-4 px-2">
            <p className="text-label-xs text-white/20 px-2 mb-3">Sections</p>
            {editedSections.map((section) => {
              const hint = sectionHints.find((h) => h.sectionId === section.id);
              return (
                <button key={section.id} onClick={() => {
                  setActiveSection(section.id);
                  document.getElementById(`sec-${section.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-all mb-0.5 text-left ${
                    activeSection === section.id
                      ? "bg-primary-600/15 text-white border border-primary-500/20"
                      : "text-white/40 hover:text-white/70 hover:bg-white/[0.05]"
                  }`}>
                  <span className="text-sm">{SECTION_ICONS[section.type] ?? "📄"}</span>
                  <span className="truncate flex-1">{section.title}</span>
                  {hint?.type === "warning" && <span className="w-1.5 h-1.5 rounded-full bg-warning-500 flex-shrink-0" />}
                  {hint?.type === "success" && <span className="w-1.5 h-1.5 rounded-full bg-accent-500 flex-shrink-0" />}
                </button>
              );
            })}
          </aside>

          {/* ── CENTRE: editor ────────────────────────────── */}
          <main className="flex-1 overflow-y-auto px-5 py-5 space-y-4 resume-editor">
            {editedSections.map((section, idx) => (
              <motion.div
                key={section.id}
                id={`sec-${section.id}`}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => setActiveSection(section.id)}
                className={`rounded-2xl border transition-colors ${
                  activeSection === section.id
                    ? "border-primary-500/35 bg-primary-500/[0.04] ring-1 ring-primary-500/12 shadow-lg shadow-primary-500/5"
                    : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.03]"
                }`}>
                {/* Section header */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.05]">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{SECTION_ICONS[section.type] ?? "📄"}</span>
                    {section.type === "header" ? (
                      <span className="text-xs font-semibold text-white/70">Contact Information</span>
                    ) : (
                      <input type="text" value={section.title}
                        onChange={(e) => updateSectionTitle(section.id, e.target.value)}
                        className="bg-transparent text-xs font-semibold text-white/70 focus:text-white outline-none border-b border-transparent focus:border-primary-500/40 transition-colors" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={(e) => { e.stopPropagation(); handleReview(section); }} disabled={isReviewing}
                      className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 rounded-lg text-xs text-amber-400 transition-all disabled:opacity-40">
                      {isReviewing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Eye className="w-3 h-3" />}
                      Review
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleRewrite(section); }} disabled={isRewriting}
                      className="flex items-center gap-1 px-2.5 py-1 bg-primary-600/15 border border-primary-500/25 hover:bg-primary-600/25 rounded-lg text-xs text-primary-400 transition-all disabled:opacity-40">
                      {isRewriting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      Rewrite
                    </button>
                  </div>
                </div>
                {/* Textarea */}
                <div className="p-4">
                  <SectionTextarea section={section} onUpdate={updateSection} onFocus={(id) => setActiveSection(id)}
                    rewriteVersion={rewriteVersions[section.id] ?? 0} />
                </div>
              </motion.div>
            ))}
            <div className="h-8" />
          </main>

          {/* ── RIGHT: hints panel ────────────────────────── */}
          {showHints && (
            <aside className="hidden xl:flex flex-col w-72 flex-shrink-0 border-l border-white/[0.07] overflow-y-auto">
              {/* Score card */}
              <div className="p-5 border-b border-white/[0.07]">
                <p className="text-label-xs text-white/20 mb-4">Live score</p>
                <div className="flex items-center gap-4">
                  <MiniScoreRing score={score} />
                  <div>
                    <p className="text-xs text-white/35 mb-1">ATS Score</p>
                    <p className={`text-xl font-bold ${scoreColor}`} style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                      {score}<span className="text-sm text-white/25 font-normal"> / 100</span>
                    </p>
                    <p className="text-xs text-white/25 mt-1">{currentAnalysis?.jobTitle}</p>
                  </div>
                </div>
                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {[
                    { label: "Words", value: totalWords },
                    { label: "Bullets", value: totalBullets },
                    { label: "Sections", value: editedSections.length },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center p-2 rounded-lg bg-white/[0.04]">
                      <p className="text-sm font-semibold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{stat.value}</p>
                      <p className="text-xs text-white/25">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active section hints */}
              <div className="p-4 flex-1">
                <p className="text-label-xs text-white/20 mb-3">AI hints</p>
                {activeHint && activeSec ? (
                  <HintCard hint={activeHint} sectionTitle={activeSec.title} />
                ) : (
                  <p className="text-xs text-white/25 p-3 bg-white/[0.03] rounded-xl border border-white/[0.07]">
                    Click any section to see AI suggestions.
                  </p>
                )}

                {/* General tips */}
                <div className="mt-4 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <p className="text-label-xs text-white/20 mb-3">General tips</p>
                  <div className="space-y-2">
                    {[
                      "Use keywords from the job description naturally",
                      "Add numbers and metrics to show impact",
                      "Start bullets with strong action verbs",
                      "Keep your resume to 1–2 pages",
                    ].map((tip, i) => (
                      <p key={i} className="text-xs text-white/35 leading-relaxed flex items-start gap-2">
                        <span className="text-primary-500/60 flex-shrink-0">→</span>
                        {tip}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Section health */}
                <div className="mt-4 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <p className="text-label-xs text-white/20 mb-3">Section health</p>
                  <div className="space-y-1.5">
                    {editedSections.map((s) => {
                      const h = sectionHints.find((x) => x.sectionId === s.id);
                      return (
                        <button key={s.id} onClick={() => setActiveSection(s.id)}
                          className="w-full flex items-center gap-2 text-xs text-left hover:text-white/70 text-white/40 transition-colors">
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                            h?.type === "success" ? "bg-accent-500" : h?.type === "warning" ? "bg-warning-500" : "bg-primary-400"
                          }`} />
                          <span className="truncate">{s.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>

        {/* ── Rewrite modal ───────────────────────────────── */}
        {rewriteModal && (
          <Modal title="✍️ AI Rewrite — review before applying" onClose={() => setRewriteModal(false)}
            actions={
              <>
                <button onClick={() => setRewriteModal(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-sm text-white/60 hover:text-white transition-colors">Reject</button>
                <button onClick={acceptRewrite}
                  className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-sm text-white font-medium transition-all hover:scale-[1.02] active:scale-[0.98]">Accept & Apply</button>
              </>
            }>
            <pre className="whitespace-pre-wrap text-sm text-white/75 leading-7">{rewriteText}</pre>
          </Modal>
        )}

        {/* ── Review modal ────────────────────────────────── */}
        {reviewModal && (
          <Modal title="✨ AI Review" onClose={() => setReviewModal(false)}
            actions={
              <button onClick={() => setReviewModal(false)}
                className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-500 text-sm text-white font-medium transition-all">Close</button>
            }>
            <pre className="whitespace-pre-wrap text-sm text-white/70 leading-7">{reviewText}</pre>
          </Modal>
        )}
      </div>
    </AppLayout>
  );
}
