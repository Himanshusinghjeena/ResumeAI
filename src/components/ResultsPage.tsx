import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Target,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  BarChart3,
  Pencil,
  Download,
  Printer,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  XCircle,
  MinusCircle,
  Shield,
  Clock,
  Award,
  Zap,
  MessagesSquare,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import useStore from "../store/useStore";
import AppLayout from "./layout/AppLayout";
import { getInterviewQuestions, getCoverLetter } from "../services/aiService";
import { updateResume } from "../services/resumeService";
import { generateAnalysisPDF } from "../utils/pdfGenerator";
import { toast } from "@/components/ui/Toast";
import { getFriendlyErrorMessage } from "@/utils/errorMessages";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { HamburgerButton } from "@/components/ui/HamburgerButton";
import { ResultsPageSkeleton } from "@/components/ui/ResultsPageSkeleton";
import { FONT_DISPLAY } from "@/utils/constants";
import { getPriorityStyle } from "@/utils/score";
import { ExpandableText } from "@/components/ui/ExpandableText";

type TabType = "overview" | "keywords" | "suggestions" | "skills" | "rewrites" | "ai" | "interview" | "cover-letter";

// ── Keyword pill ─────────────────────────────────────────────
function KeywordPill({ word, matched }: { word: string; matched: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
      style={{
        background: matched ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.07)",
        color: matched ? "#4ade80" : "#f87171",
        border: `1px solid ${matched ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`,
      }}
    >
      {matched
        ? <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
        : <XCircle className="w-3 h-3 flex-shrink-0" />
      }
      {word}
    </span>
  );
}

// ── Section score bar ────────────────────────────────────────
function SectionBar({ label, score }: { label: string; score: number }) {
  const [width, setWidth] = useState(0);
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444";

  useEffect(() => {
    const t = setTimeout(() => setWidth(score), 120);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div className="flex items-center gap-3 group">
      <span className="text-xs text-white/50 w-20 sm:w-28 truncate flex-shrink-0 group-hover:text-white/70 transition-colors">{label}</span>
      <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${width}%`,
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
            transition: "width 1s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
      </div>
      <span className="text-xs font-bold w-8 text-right flex-shrink-0" style={{ color }}>
        {score}
      </span>
    </div>
  );
}

// ── Cover Letter Tab (state lifted to parent) ────────────────
function CoverLetterTab({ 
  coverLetter, 
  loading, 
  onGenerate 
}: { 
  coverLetter: string | null; 
  loading: boolean; 
  onGenerate: () => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!coverLetter) return;
    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const handleDownload = () => {
    if (!coverLetter) return;
    const blob = new Blob([coverLetter], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cover-letter.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-4">
            <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          </div>
          <p className="text-sm text-white/50">Writing your cover letter...</p>
          <p className="text-xs text-white/25 mt-1">Tailoring it to your resume and the job description</p>
        </div>
      )}

      {!loading && !coverLetter && (
        <div className="flex flex-col items-center justify-center py-14">
          <div className="w-14 h-14 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-4">
            <FileText className="w-7 h-7 text-primary-400" />
          </div>
          <p className="text-sm text-white/50 mb-1">Could not generate cover letter</p>
          <button onClick={onGenerate} className="mt-2 px-5 py-2 bg-primary-600 hover:bg-primary-500 rounded-xl text-xs text-white font-medium transition-colors">Try again</button>
        </div>
      )}

      {coverLetter && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white" style={{ fontFamily: FONT_DISPLAY }}>Cover Letter</h3>
                <p className="text-xs text-white/30">Tailored to the job description</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl text-xs text-white/60 hover:text-white transition-all font-medium"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-accent-400" /> : <Sparkles className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl text-xs text-white/60 hover:text-white transition-all font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
              <button
                onClick={onGenerate}
                disabled={loading}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-primary-600/20 hover:bg-primary-600/30 border border-primary-500/25 rounded-xl text-xs text-primary-400 hover:text-primary-300 transition-all font-medium"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Regenerate
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
            <div className="prose prose-invert max-w-none">
              <div className="whitespace-pre-wrap text-sm text-white/75 leading-7 font-serif tracking-wide">
                {coverLetter}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/10">
            <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <p className="text-xs text-amber-300/70 leading-relaxed">
              Review and personalize the cover letter before sending. Add specific details about the company 
              and role to make it stand out. Replace any [bracketed placeholders] with actual information.
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}


// ── Interview Question Item (accordion) ───────────────────────
function InterviewQuestionItem({ question, whyAsked, tips, defaultOpen }: { question: string; whyAsked: string; tips: string; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-white/[0.07] rounded-xl overflow-hidden bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-3 p-4 text-left"
      >
        <div className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${open ? 'bg-primary-500/20 text-primary-400' : 'bg-white/[0.05] text-white/30'}`}>
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </div>
        <p className="text-sm font-medium text-white/80 leading-relaxed flex-1">{question}</p>
      </button>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="px-4 pb-4 pt-0 space-y-3">
            <div className="pl-9 space-y-3">
              <div className="p-3 rounded-lg bg-primary-500/5 border border-primary-500/10">
                <p className="text-[11px] text-primary-400 font-semibold uppercase tracking-wider mb-1">Why it's asked</p>
                <p className="text-xs text-white/60 leading-relaxed">{whyAsked}</p>
              </div>
              <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                <p className="text-[11px] text-amber-400 font-semibold uppercase tracking-wider mb-1">Tips</p>
                <p className="text-xs text-amber-300/70 leading-relaxed">{tips}</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}


// ── Interview Questions Tab (state lifted to parent) ──────────
function InterviewQuestionsTab({ 
  questions, 
  loading, 
  onGenerate 
}: { 
  questions: string | null; 
  loading: boolean; 
  onGenerate: () => Promise<void>;
}) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // Parse the markdown into categories with their questions
  const parsedCategories = useMemo(() => {
    if (!questions) return [];
    
    const sections = questions.split(/\n(?=## )/);
    return sections.map(section => {
      const headerMatch = section.match(/^## (.+)/);
      const header = headerMatch ? headerMatch[1].trim() : 'General Questions';
      const body = headerMatch ? section.replace(/^## .+\n?/, '') : section;
      
      // Parse individual questions from the body
      const qBlocks = body.split(/\n\s*\n/).filter(b => b.trim().startsWith('**Q:'));
      const questions = qBlocks.map(block => {
        const qMatch = block.match(/\*\*Q:\*\*\s*([\s\S]*?)(?=\n\*\*Why it's asked)/);
        const whyMatch = block.match(/\*\*Why it's asked:\*\*\s*([\s\S]*?)(?=\n\*\*Tips)/);
        const tipsMatch = block.match(/\*\*Tips:\*\*\s*([\s\S]*)/);
        return {
          question: qMatch ? qMatch[1].trim() : block.replace(/^\*\*Q:\*\*\s*/, '').trim(),
          whyAsked: whyMatch ? whyMatch[1].trim() : '',
          tips: tipsMatch ? tipsMatch[1].trim() : '',
        };
      });
      
      return { header, questions };
    });
  }, [questions]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {loading && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-4">
            <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
          </div>
          <p className="text-sm text-white/50">Generating interview questions...</p>
          <p className="text-xs text-white/25 mt-1">Analyzing your resume against the job description</p>
        </div>
      )}

      {!loading && !questions && (
        <div className="flex flex-col items-center justify-center py-14">
          <div className="w-14 h-14 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-4">
            <MessagesSquare className="w-7 h-7 text-primary-400" />
          </div>
          <p className="text-sm text-white/50 mb-1">Could not load questions</p>
          <button
            onClick={onGenerate}
            className="mt-2 px-5 py-2 bg-primary-600 hover:bg-primary-500 rounded-xl text-xs text-white font-medium transition-colors"
          >
            Try again
          </button>
        </div>
      )}

      {questions && parsedCategories.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center">
                <MessagesSquare className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white" style={{ fontFamily: FONT_DISPLAY }}>
                  Interview Questions
                </h3>
                <p className="text-xs text-white/30">Tailored to your resume and the job description</p>
              </div>
            </div>
            <button
              onClick={onGenerate}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl text-xs text-white/60 hover:text-white transition-all font-medium"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Regenerate
            </button>
          </div>

          {/* Categories & Questions */}
          <div className="space-y-4">
            {parsedCategories.map((category, ci) => {
              const isExpanded = expandedCategory === category.header || expandedCategory === null;
              return (
                <div key={ci} className="rounded-2xl bg-white/[0.03] border border-white/[0.07] overflow-hidden">
                  {/* Category header */}
                  <button
                    onClick={() => setExpandedCategory(isExpanded ? null : category.header)}
                    className="w-full flex items-center justify-between gap-3 p-5 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isExpanded ? 'bg-primary-500/15 text-primary-400' : 'bg-white/[0.05] text-white/30'}`}>
                        <MessagesSquare className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-sm font-semibold text-white" style={{ fontFamily: FONT_DISPLAY }}>
                          {category.header}
                        </h4>
                        <p className="text-xs text-white/30">{category.questions.length} {category.questions.length === 1 ? 'question' : 'questions'}</p>
                      </div>
                    </div>
                    {isExpanded
                      ? <ChevronUp className="w-4 h-4 text-white/20 flex-shrink-0" />
                      : <ChevronDown className="w-4 h-4 text-white/20 flex-shrink-0" />
                    }
                  </button>

                  {/* Questions accordion */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-5 pb-5 space-y-2">
                        {category.questions.length > 0 ? (
                          category.questions.map((q, qi) => (
                            <InterviewQuestionItem
                              key={qi}
                              question={q.question}
                              whyAsked={q.whyAsked}
                              tips={q.tips}
                              defaultOpen={qi === 0}
                            />
                          ))
                        ) : (
                          <div className="p-4 rounded-xl bg-white/[0.03] text-center">
                            <p className="text-xs text-white/40 italic">No questions parsed in this category.</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/10">
            <Lightbulb className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <p className="text-xs text-amber-300/70 leading-relaxed">
              These questions are AI-generated based on your resume and the job description. 
              Use them to practice your responses. For best results, prepare STAR-method answers 
              referencing specific experiences from your resume.
            </p>
          </div>
        </div>
      )}

      {/* Fallback for legacy format (plain text without parsed categories) */}
      {questions && parsedCategories.length === 0 && (
        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
          <div className="whitespace-pre-wrap text-sm text-white/65 leading-7">{questions}</div>
        </div>
      )}
    </motion.div>
  );
}


// ── Main ─────────────────────────────────────────────────────
export default function ResultsPage() {
  const navigate = useNavigate();
  const { currentAnalysis, historyCount, setSidebarOpen, isRefreshing } = useStore();
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [expandedSuggestion, setExpandedSuggestion] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(() => useStore.persist.hasHydrated());
  const printRef = useRef<HTMLDivElement>(null);

  const setCurrentAnalysis = useStore((s) => s.setCurrentAnalysis);
  const updateHistoryItem = useStore((s) => s.updateHistoryItem);

  // Lifted state for Interview Questions & Cover Letter
  const [interviewQuestions, setInterviewQuestions] = useState<string | null>(null);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [coverLetterData, setCoverLetterData] = useState<string | null>(null);
  const [coverLetterLoading, setCoverLetterLoading] = useState(false);

  const generateInterviewQuestions = useCallback(async () => {
    if (!currentAnalysis) return;
    setInterviewLoading(true);
    try {
      const data = await getInterviewQuestions(currentAnalysis.resumeText, currentAnalysis.jobDescription);
      const questions = data.questions;
      setInterviewQuestions(questions);
      // Persist to store
      const updated = { ...currentAnalysis, interviewQuestions: questions };
      setCurrentAnalysis(updated);
      // Also update the matching history item so it persists across sessions
      updateHistoryItem(currentAnalysis.id, { interviewQuestions: questions });
      // Persist to DB if we have a backend id
      if (currentAnalysis.id && currentAnalysis.id.length > 10) {
        updateResume(currentAnalysis.id, { interviewQuestions: questions }).catch(() => {
          toast.warning("Couldn't save interview questions to the server. They'll still be available in this session.");
        });
      }
    } catch (err: unknown) {
      toast.error(getFriendlyErrorMessage(err, "Failed to generate questions. Please try again."));
    }
    setInterviewLoading(false);
  }, [currentAnalysis, setCurrentAnalysis]);

  const generateCoverLetter = useCallback(async () => {
    if (!currentAnalysis) return;
    setCoverLetterLoading(true);
    try {
      const data = await getCoverLetter(currentAnalysis.resumeText, currentAnalysis.jobDescription);
      const letter = data.coverLetter;
      setCoverLetterData(letter);
      // Persist to store
      const updated = { ...currentAnalysis, coverLetter: letter };
      setCurrentAnalysis(updated);
      // Also update the matching history item so it persists across sessions
      updateHistoryItem(currentAnalysis.id, { coverLetter: letter });
      // Persist to DB if we have a backend id
      if (currentAnalysis.id && currentAnalysis.id.length > 10) {
        updateResume(currentAnalysis.id, { coverLetter: letter }).catch(() => {
          toast.warning("Couldn't save cover letter to the server. It'll still be available in this session.");
        });
      }
    } catch (err: unknown) {
      toast.error(getFriendlyErrorMessage(err, "Failed to generate cover letter. Please try again."));
    }
    setCoverLetterLoading(false);
  }, [currentAnalysis, setCurrentAnalysis]);

  // Mark as hydrated only after Zustand persist has rehydrated from storage
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    // In case it already hydrated before this effect runs
    if (useStore.persist.hasHydrated()) {
      setHydrated(true);
    }
    return unsub;
  }, []);

  // Sync local interview/cover-letter state from persisted currentAnalysis after hydration
  useEffect(() => {
    if (hydrated && currentAnalysis) {
      setInterviewQuestions(currentAnalysis.interviewQuestions || null);
      setCoverLetterData(currentAnalysis.coverLetter || null);
    }
  }, [hydrated, currentAnalysis?.id]);

  // Auto-generate on first visit to each tab — only if not already persisted
  useEffect(() => {
    if (activeTab === "interview" && !interviewQuestions && !interviewLoading) {
      generateInterviewQuestions();
    }
    if (activeTab === "cover-letter" && !coverLetterData && !coverLetterLoading) {
      generateCoverLetter();
    }
  }, [activeTab]);

  // Show skeleton while Zustand persist hydrates or while loadAnalysis fetches fresh backend data
  if (!currentAnalysis || isRefreshing) {
    return (
      <AppLayout historyCount={historyCount}>
        {!hydrated || isRefreshing ? <ResultsPageSkeleton /> : (
          <div className="flex items-center justify-center min-h-[80vh]">
            <div className="text-center animate-fadeIn">
              <div className="w-16 h-16 bg-white/[0.04] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/[0.07]">
                <FileText className="w-8 h-8 text-white/30" />
              </div>
              <p className="text-white/50 mb-6 text-sm">No analysis found. Run an analysis first.</p>
              <button onClick={() => navigate("/analyze")}
                className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-500 rounded-xl text-white text-sm font-medium transition-all shadow-lg shadow-primary-600/20">
                <Sparkles className="w-4 h-4" />
                New Analysis
              </button>
            </div>
          </div>
        )}
      </AppLayout>
    );
  }

  const {
    atsScore, overallFeedback, missingKeywords, matchedKeywords,
    suggestions, skillsGap, sectionScores, rewriteSuggestions,
  } = currentAnalysis;

  const getScoreRingColor = (s: number) =>
    s >= 80 ? "#22c55e" : s >= 60 ? "#f59e0b" : "#ef4444";

  // ── Print handler ──────────────────────────────────────────
  const handlePrint = () => window.print();

  // ── Download HTML report ───────────────────────────────────
  const handleExportReport = () => {
    const scoreColor = getScoreRingColor(atsScore);
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Resume Analysis — ${currentAnalysis.jobTitle}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#0f172a;color:#e2e8f0;padding:40px 20px}
    .wrap{max-width:860px;margin:0 auto}
    .card{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:20px;padding:28px;margin-bottom:20px}
    h1{font-size:28px;font-weight:700;color:#818cf8;margin-bottom:4px}
    .meta{color:rgba(255,255,255,0.4);font-size:13px;margin-bottom:24px}
    .score-wrap{display:flex;align-items:center;gap:32px;margin-bottom:24px}
    .score-circle{width:120px;height:120px;border-radius:50%;border:8px solid ${scoreColor};background:${scoreColor}18;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0}
    .score-num{font-size:42px;font-weight:700;color:${scoreColor};line-height:1}
    .score-sub{font-size:11px;color:rgba(255,255,255,0.4);margin-top:2px}
    .feedback{font-size:15px;line-height:1.7;color:rgba(255,255,255,0.65)}
    h2{font-size:17px;font-weight:600;margin-bottom:16px;display:flex;align-items:center;gap:8px}
    .pills{display:flex;flex-wrap:wrap;gap:8px}
    .pill{padding:5px 12px;border-radius:999px;font-size:12px;font-weight:500}
    .pill-green{background:rgba(34,197,94,0.12);color:#4ade80;border:1px solid rgba(34,197,94,0.25)}
    .pill-red{background:rgba(239,68,68,0.1);color:#f87171;border:1px solid rgba(239,68,68,0.25)}
    .bar-row{margin-bottom:10px}
    .bar-label{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px}
    .bar-track{height:6px;background:rgba(255,255,255,0.08);border-radius:3px;overflow:hidden}
    .bar-fill{height:100%;border-radius:3px}
    .suggestion{padding:14px;background:rgba(255,255,255,0.03);border-radius:10px;border-left:3px solid;margin-bottom:10px}
    .badge{padding:2px 8px;border-radius:5px;font-size:11px;font-weight:600;text-transform:uppercase;margin-right:8px}
    .stext{font-size:13px;color:rgba(255,255,255,0.65);margin-top:6px;line-height:1.6}
    .skill-col h4{font-size:13px;margin-bottom:10px}
    .skill-item{padding:7px 10px;border-radius:8px;font-size:12px;margin-bottom:6px;border-left:2px solid}
    .rw{padding:18px;background:rgba(255,255,255,0.03);border-radius:12px;margin-bottom:14px}
    .rw-label{font-size:11px;padding:2px 8px;border-radius:4px;font-weight:600;margin-right:8px}
    .rw-before{font-size:13px;color:rgba(255,255,255,0.35);text-decoration:line-through;margin-bottom:8px}
    .rw-after{font-size:13px;color:rgba(255,255,255,0.8)}
    .rw-note{font-size:12px;color:#22c55e;margin-top:8px;font-style:italic}
    .footer{text-align:center;padding:24px;color:rgba(255,255,255,0.25);font-size:12px;margin-top:12px}
    @media print{body{background:#fff;color:#1e293b}.card{background:#f8fafc;border-color:#e2e8f0}.feedback,.stext,.rw-after{color:#334155}}
  </style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>ResumeAI Analysis Report</h1>
    <p class="meta">${currentAnalysis.jobTitle} · ${currentAnalysis.company} · ${new Date(currentAnalysis.date).toLocaleDateString()}</p>
    <div class="score-wrap">
      <div class="score-circle"><div class="score-num">${atsScore}</div><div class="score-sub">/ 100</div></div>
      <p class="feedback">${overallFeedback}</p>
    </div>
  </div>

  <div class="card">
    <h2>📈 Section Scores</h2>
    ${sectionScores.map(s => `
    <div class="bar-row">
      <div class="bar-label"><span>${s.section}</span><span style="color:${getScoreRingColor(s.score)}">${s.score}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${s.score}%;background:${getScoreRingColor(s.score)}"></div></div>
    </div>`).join("")}
  </div>

  <div class="card">
    <h2>✅ Matched Keywords (${matchedKeywords.length})</h2>
    <div class="pills">${matchedKeywords.map(k => `<span class="pill pill-green">✓ ${k}</span>`).join("")}</div>
  </div>

  <div class="card">
    <h2>❌ Missing Keywords (${missingKeywords.length})</h2>
    <div class="pills">${missingKeywords.map(k => `<span class="pill pill-red">✗ ${k}</span>`).join("")}</div>
  </div>

  <div class="card">
    <h2>💡 Suggestions</h2>
    ${suggestions.map(s => `
    <div class="suggestion" style="border-color:${s.priority==="high"?"#ef4444":s.priority==="medium"?"#f59e0b":"#22c55e"}">
      <span class="badge" style="background:${s.priority==="high"?"rgba(239,68,68,0.15)":"rgba(245,158,11,0.15)"};color:${s.priority==="high"?"#ef4444":"#f59e0b"}">${s.priority}</span>
      <span style="font-size:12px;color:#818cf8">${s.section}</span>
      <p class="stext">${s.text}</p>
    </div>`).join("")}
  </div>

  <div class="card">
    <h2>🎯 Skills Gap</h2>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
      <div class="skill-col"><h4 style="color:#22c55e">✓ Have</h4>${skillsGap.have.map(s=>`<div class="skill-item" style="border-color:#22c55e;background:rgba(34,197,94,0.05);color:rgba(255,255,255,0.7)">${s}</div>`).join("")||"<p style='font-size:12px;color:rgba(255,255,255,0.3)'>None</p>"}</div>
      <div class="skill-col"><h4 style="color:#f59e0b">◐ Partial</h4>${skillsGap.partial.map(s=>`<div class="skill-item" style="border-color:#f59e0b;background:rgba(245,158,11,0.05);color:rgba(255,255,255,0.7)">${s}</div>`).join("")||"<p style='font-size:12px;color:rgba(255,255,255,0.3)'>None</p>"}</div>
      <div class="skill-col"><h4 style="color:#ef4444">✗ Missing</h4>${skillsGap.missing.map(s=>`<div class="skill-item" style="border-color:#ef4444;background:rgba(239,68,68,0.05);color:rgba(255,255,255,0.7)">${s}</div>`).join("")||"<p style='font-size:12px;color:rgba(255,255,255,0.3)'>None</p>"}</div>
    </div>
  </div>

  ${rewriteSuggestions.length > 0 ? `
  <div class="card">
    <h2>✨ AI Rewrites</h2>
    ${rewriteSuggestions.map(rw => `
    <div class="rw">
      <div style="font-size:11px;color:#818cf8;margin-bottom:10px">${rw.section}</div>
      <p class="rw-before"><span class="rw-label" style="background:rgba(239,68,68,0.15);color:#f87171">Before</span>${rw.original}</p>
      <p class="rw-after"><span class="rw-label" style="background:rgba(34,197,94,0.15);color:#4ade80">After</span>${rw.rewritten}</p>
      <p class="rw-note">💡 ${rw.improvement}</p>
    </div>`).join("")}
  </div>` : ""}

  <div class="footer">Generated by ResumeAI · ${new Date().toLocaleString()}</div>
</div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resume-analysis-${(currentAnalysis.jobTitle || "resume")
      .replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${new Date().toISOString().split("T")[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: "overview",     label: "Overview",    icon: <BarChart3   className="w-3.5 h-3.5" /> },
    { id: "keywords",     label: "Keywords",    icon: <Target      className="w-3.5 h-3.5" /> },
    { id: "suggestions",  label: "Suggestions", icon: <Lightbulb   className="w-3.5 h-3.5" /> },
    { id: "skills",       label: "Skills gap",  icon: <Shield      className="w-3.5 h-3.5" /> },
    { id: "rewrites",     label: "Rewrites",    icon: <Sparkles    className="w-3.5 h-3.5" /> },
    { id: "ai",           label: "AI Coach",    icon: <Sparkles        className="w-3.5 h-3.5" /> },
    { id: "interview",     label: "Interview",   icon: <MessagesSquare   className="w-3.5 h-3.5" /> },
    { id: "cover-letter",  label: "Cover Letter", icon: <FileText         className="w-3.5 h-3.5" /> },
  ];

  const keywordMatchRate = Math.round(
    (matchedKeywords.length / Math.max(1, matchedKeywords.length + missingKeywords.length)) * 100
  );

  return (
    <AppLayout ref={printRef} historyCount={historyCount}>

      {/* ── Print styles injected ───────────────────────── */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; color: #1e293b !important; }
          .print-card { background: #f8fafc !important; border-color: #e2e8f0 !important; }
          .print-card * { color: #334155 !important; }
        }
      `}</style>

        {/* ── Top bar ────────────────────────────────────── */}
        <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-slate-950/90 backdrop-blur-xl px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <HamburgerButton onClick={() => setSidebarOpen(true)} />

            <div>
              <h1 className="text-base font-semibold text-white flex items-center gap-2" style={{ fontFamily: FONT_DISPLAY }}>
                <Award className="w-4 h-4 text-primary-400" />
                Analysis Results
              </h1>
              <p className="text-xs text-white/30 hidden sm:block">
                {currentAnalysis.jobTitle} · {currentAnalysis.company}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Download PDF */}
            <button
              onClick={() => generateAnalysisPDF(currentAnalysis)}
              className="no-print flex items-center gap-1.5 px-3.5 py-2 bg-accent-600/15 hover:bg-accent-600/25 border border-accent-500/25 rounded-xl text-xs text-accent-400 hover:text-accent-300 transition-all font-medium"
              title="Download analysis as PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>

            {/* Print */}
            <button
              onClick={handlePrint}
              className="no-print flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl text-xs text-white/60 hover:text-white transition-all font-medium"
              title="Print this report"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>

            {/* Download HTML */}
            <button
              onClick={handleExportReport}
              className="no-print flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] rounded-xl text-xs text-white/60 hover:text-white transition-all font-medium"
              title="Download HTML report"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">HTML</span>
            </button>

            {/* Edit resume */}
            <button
              onClick={() => navigate("/editor")}
              className="no-print flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-xl text-xs text-white font-semibold transition-colors shadow-lg shadow-primary-600/20"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit Resume</span>
              <span className="sm:hidden">Edit</span>
            </button>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 relative">

          {/* ── Hero score section ───────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8 stagger-children">

            {/* Score ring card */}
            <div className="lg:col-span-1 print-card flex flex-col items-center justify-center p-8 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
              <ScoreRing score={atsScore} />
              <div className="mt-4 max-w-[220px] mx-auto">
                <ExpandableText
                  text={overallFeedback}
                  clampLines={3}
                  readMoreLabel="Read more"
                  closeLabel="Close"
                  modalTitle="Overall Feedback"
                  previewColor="text-white/35"
                  textClassName="text-center text-xs leading-relaxed"
                  className="text-center"
                />
              </div>
            </div>

            {/* Job info + mini stats */}
            <div className="lg:col-span-2 space-y-4">

              {/* Job title + company */}
              <div className="print-card p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-white"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      {currentAnalysis.jobTitle}
                    </h2>
                    <p className="text-xs text-white/35 mt-1 flex items-center gap-2">
                      <span>{currentAnalysis.company}</span>
                      <span className="w-1 h-1 rounded-full bg-white/20" />
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(currentAnalysis.date || currentAnalysis.createdAt || Date.now()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </p>
                  </div>

                  {/* Keyword mini stats */}
                  <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
                    <div className="text-center">
                      <p className="text-base sm:text-lg font-bold text-accent-400"
                        style={{ fontFamily: FONT_DISPLAY }}>
                        {matchedKeywords.length}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-white/30">matched</p>
                    </div>
                    <div className="w-px h-6 sm:h-8 bg-white/10" />
                    <div className="text-center">
                      <p className="text-base sm:text-lg font-bold text-danger-500"
                        style={{ fontFamily: FONT_DISPLAY }}>
                        {missingKeywords.length}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-white/30">missing</p>
                    </div>
                    <div className="w-px h-6 sm:h-8 bg-white/10" />
                    <div className="text-center">
                      <p className="text-base sm:text-lg font-bold text-primary-400"
                        style={{ fontFamily: FONT_DISPLAY }}>
                        {keywordMatchRate}%
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-white/30">match rate</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section scores */}
              <div className="print-card p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-label-xs text-white/25">Section breakdown</p>
                  <span className="text-[11px] text-white/20">{sectionScores.length} sections</span>
                </div>
                <div className="space-y-3">
                  {sectionScores.map((s, i) => (
                    <SectionBar key={i} label={s.section} score={s.score} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Tabs ────────────────────────────────────── */}
          <div className="no-print flex items-center gap-1 p-1 bg-white/[0.04] rounded-xl border border-white/[0.07] mb-4 sm:mb-6 overflow-x-auto">
            {tabs.map(tab => (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`relative flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "text-white"
                    : "text-white/40 hover:text-white/70 hover:bg-white/[0.05]"
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-primary-600 rounded-lg shadow-md"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {tab.icon}
                  {tab.label}
                </span>
              </motion.button>
            ))}
          </div>

          {/* ── Tab content ─────────────────────────────── */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
            >

            {/* Overview */}
            {activeTab === "overview" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                {/* Quick wins */}
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    <div className="w-7 h-7 rounded-lg bg-accent-500/10 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-accent-400" />
                    </div>
                    Quick wins
                  </h3>
                  <div className="space-y-2.5">
                    {suggestions.filter(s => s.priority === "high").slice(0, 5).map(s => (
                      <div key={s.id} className="flex items-start gap-2.5 p-3 rounded-xl bg-warning-500/5 border border-warning-500/10">
                        <AlertTriangle className="w-3.5 h-3.5 text-warning-500 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-white/65 leading-relaxed">{s.text}</p>
                      </div>
                    ))}
                    {suggestions.filter(s => s.priority === "high").length === 0 && (
                      <div className="flex items-center gap-2 p-3 rounded-xl bg-accent-500/5 border border-accent-500/10 text-accent-400 text-xs">
                        <CheckCircle2 className="w-4 h-4" />
                        No critical issues found!
                      </div>
                    )}
                  </div>
                </div>

                {/* Top missing */}
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    <div className="w-7 h-7 rounded-lg bg-danger-500/10 flex items-center justify-center">
                      <Target className="w-4 h-4 text-danger-500" />
                    </div>
                    Top missing keywords
                  </h3>
                  {missingKeywords.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {missingKeywords.slice(0, 14).map((kw, i) => (
                        <KeywordPill key={i} word={kw} matched={false} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-accent-500/5 border border-accent-500/10 text-accent-400 text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      All important keywords present!
                    </div>
                  )}
                </div>

                {/* Matched keywords */}
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] lg:col-span-2">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"
                    style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    <div className="w-7 h-7 rounded-lg bg-accent-500/10 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-accent-400" />
                    </div>
                    Matched keywords ({matchedKeywords.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedKeywords.map((kw, i) => <KeywordPill key={i} word={kw} matched />)}
                    {matchedKeywords.length === 0 && (
                      <p className="text-xs text-white/35">No matching keywords found.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Keywords */}
            {activeTab === "keywords" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 stagger-children">
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-accent-500/10 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-accent-400" />
                    </div>
                    Found ({matchedKeywords.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedKeywords.map((kw, i) => <KeywordPill key={i} word={kw} matched />)}
                    {matchedKeywords.length === 0 && (
                      <p className="text-xs text-white/35">No keywords matched.</p>
                    )}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-danger-500/10 flex items-center justify-center">
                      <XCircle className="w-4 h-4 text-danger-500" />
                    </div>
                    Missing ({missingKeywords.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {missingKeywords.map((kw, i) => <KeywordPill key={i} word={kw} matched={false} />)}
                    {missingKeywords.length === 0 && (
                      <p className="text-xs text-white/35">No missing keywords!</p>
                    )}
                  </div>
                </div>

                {/* Match rate mini visual */}
                <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] lg:col-span-2">
                  <div className="flex items-center gap-6">
                    <div className="relative w-20 h-20 flex-shrink-0">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                        <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                        <circle cx="40" cy="40" r="32" fill="none" stroke="#6366f1" strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 32}
                          strokeDashoffset={2 * Math.PI * 32 * (1 - keywordMatchRate / 100)}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-base font-bold text-white"
                          style={{ fontFamily: FONT_DISPLAY }}>
                          {keywordMatchRate}%
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-accent-500" />
                        <span className="text-xs text-white/50">Matched: {matchedKeywords.length}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-danger-500" />
                        <span className="text-xs text-white/50">Missing: {missingKeywords.length}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />
                        <span className="text-xs text-white/50">Total: {matchedKeywords.length + missingKeywords.length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Suggestions */}
            {activeTab === "suggestions" && (
              <div className="space-y-2.5 stagger-children">
                {suggestions.map(s => (
                  <div
                    key={s.id}
                    className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.14] hover:bg-white/[0.05] transition-all cursor-pointer"
                    onClick={() => setExpandedSuggestion(expandedSuggestion === s.id ? null : s.id)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <span className={`px-2 py-0.5 rounded-md text-xs font-semibold border flex-shrink-0 mt-0.5 ${getPriorityStyle(s.priority)}`}>
                          {s.priority}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium text-primary-400">{s.section}</span>
                            <span className="text-white/20 text-xs">·</span>
                            <span className="text-xs text-white/25 capitalize">{s.type}</span>
                          </div>
                          <p className={`text-xs text-white/65 leading-relaxed ${expandedSuggestion === s.id ? "" : "line-clamp-2"}`}>
                            {s.text}
                          </p>
                        </div>
                      </div>
                      {expandedSuggestion === s.id
                        ? <ChevronUp className="w-3.5 h-3.5 text-white/25 flex-shrink-0 mt-0.5" />
                        : <ChevronDown className="w-3.5 h-3.5 text-white/25 flex-shrink-0 mt-0.5" />
                      }
                    </div>
                  </div>
                ))}
                {suggestions.length === 0 && (
                  <div className="text-center py-14">
                    <div className="w-14 h-14 bg-accent-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-accent-500/20">
                      <CheckCircle2 className="w-7 h-7 text-accent-400" />
                    </div>
                    <p className="text-sm text-white/50">No major suggestions. Your resume looks strong!</p>
                  </div>
                )}
              </div>
            )}

            {/* Skills gap */}
            {activeTab === "skills" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 stagger-children">
                {[
                  { title: "Skills you have", icon: <CheckCircle2 className="w-4 h-4 text-accent-400" />, items: skillsGap.have, accent: "border-l-accent-500" },
                  { title: "Partial match",   icon: <MinusCircle  className="w-4 h-4 text-warning-500" />, items: skillsGap.partial, accent: "border-l-warning-500" },
                  { title: "Skills missing",  icon: <TrendingDown className="w-4 h-4 text-danger-500"  />, items: skillsGap.missing, accent: "border-l-danger-500" },
                ].map(col => (
                  <div key={col.title} className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2"
                      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/[0.04]">
                        {col.icon}
                      </div>
                      {col.title} ({col.items.length})
                    </h3>
                    <div className="space-y-1.5">
                      {col.items.map((skill, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border-l-2 border-white/[0.1] text-xs text-white/65 hover:bg-white/[0.05] transition-colors"
                        >
                          {skill}
                        </div>
                      ))}
                      {col.items.length === 0 && (
                        <p className="text-xs text-white/25 italic">None detected</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Rewrites */}
            {activeTab === "rewrites" && (
              <div className="space-y-4 stagger-children">
                <p className="text-xs text-white/35 mb-2 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-primary-400" />
                  AI-powered rewrites to make your bullet points stronger
                </p>
                {rewriteSuggestions.map(rw => (
                  <div key={rw.id} className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-6 h-6 rounded-lg bg-primary-500/10 flex items-center justify-center">
                        <Sparkles className="w-3 h-3 text-primary-400" />
                      </div>
                      <span className="text-xs font-medium text-primary-400">{rw.section}</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 rounded-xl bg-danger-500/5 border border-danger-500/10">
                        <span className="text-xs text-danger-400 font-semibold bg-danger-500/10 px-2 py-0.5 rounded flex-shrink-0 mt-0.5">Before</span>
                        <p className="text-xs text-white/40 line-through leading-relaxed">{rw.original}</p>
                      </div>
                      <div className="flex items-start gap-3 p-3 rounded-xl bg-accent-500/5 border border-accent-500/10">
                        <span className="text-xs text-accent-400 font-semibold bg-accent-500/10 px-2 py-0.5 rounded flex-shrink-0 mt-0.5">After</span>
                        <p className="text-xs text-white/75 leading-relaxed">{rw.rewritten}</p>
                      </div>
                      <p className="text-xs text-accent-400/70 italic flex items-center gap-1.5 pl-1">
                        <Lightbulb className="w-3 h-3" />
                        {rw.improvement}
                      </p>
                    </div>
                  </div>
                ))}
                {rewriteSuggestions.length === 0 && (
                  <div className="text-center py-14">
                    <div className="w-14 h-14 bg-primary-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary-500/20">
                      <Sparkles className="w-7 h-7 text-primary-400" />
                    </div>
                    <p className="text-sm text-white/50">Your bullet points look strong!</p>
                  </div>
                )}
              </div>
            )}

            {/* Interview Prep */}
            {activeTab === "interview" && (
              <InterviewQuestionsTab
                questions={interviewQuestions}
                loading={interviewLoading}
                onGenerate={generateInterviewQuestions}
              />
            )}

            {/* Cover Letter */}
            {activeTab === "cover-letter" && (
              <CoverLetterTab
                coverLetter={coverLetterData}
                loading={coverLetterLoading}
                onGenerate={generateCoverLetter}
              />
            )}

            {/* AI Coach */}
            {activeTab === "ai" && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07]"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white"
                      style={{ fontFamily: FONT_DISPLAY }}>
                      AI Career Coach
                    </h3>
                    <p className="text-xs text-white/30">Personalized feedback for your resume</p>
                  </div>
                </div>
                <ExpandableText
                  text={currentAnalysis.aiFeedback || "No AI feedback available."}
                  clampLines={4}
                  readMoreLabel="Read full feedback"
                  closeLabel="Close"
                  modalTitle="AI Career Coach Feedback"
                />
              </motion.div>
            )}
            </motion.div>
          </AnimatePresence>

          {/* ── Bottom CTA ───────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="no-print mt-8 p-6 rounded-2xl bg-gradient-to-r from-primary-900/40 to-purple-900/30 border border-primary-500/20 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/15 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white"
                  style={{ fontFamily: FONT_DISPLAY }}>
                  Want to improve your score?
                </h3>
                <p className="text-xs text-white/40 mt-0.5">Edit your resume with AI-powered suggestions</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/editor")}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-500 rounded-xl text-sm font-semibold text-white transition-colors shadow-lg shadow-primary-600/25"
            >
              <Pencil className="w-4 h-4" />
              Edit Resume
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>

          <div className="h-10" />
        </div>
    </AppLayout>
  );
}
