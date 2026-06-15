import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  Upload,
  X,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  ClipboardPaste,
  CheckCircle2,
  FileUp,
  Search,
  Target,
  BarChart3,
  Lightbulb,
  Zap,
  ChevronRight,
  File,
  FileCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import useStore from "../store/useStore";
import type { Suggestion, RewriteSuggestion } from "../store/useStore";
import { extractText } from "../utils/resumeParser";
import { aiParseResume } from "@/services/aiParserService";
import { getAIFeedback, aiAnalyzeResume } from "../services/aiService";
import { toast } from "@/components/ui/Toast";
import AppLayout from "./layout/AppLayout";
import { useSeo } from "@/utils/seo";
import { useFormValidation } from "@/hooks/useFormValidation";
import { FieldError } from "@/components/ui/FieldError";

// ── Constants ──────────────────────────────────────────────────
const ACCEPTED_TYPES = [".pdf", ".docx", ".doc"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// ── Processing step config ─────────────────────────────────────
interface ProcessingStep {
  id: string;
  label: string;
  icon: React.ReactNode;
  status: "pending" | "processing" | "completed";
}

const INITIAL_STEPS: Omit<ProcessingStep, "status">[] = [
  { id: "parse", label: "Parsing resume structure...", icon: <FileText className="w-5 h-5" /> },
  { id: "extract", label: "Extracting keywords & skills...", icon: <Search className="w-5 h-5" /> },
  { id: "match", label: "Matching with job requirements...", icon: <Target className="w-5 h-5" /> },
  { id: "analyze", label: "Analyzing each section...", icon: <BarChart3 className="w-5 h-5" /> },
  { id: "score", label: "Calculating ATS score...", icon: <Zap className="w-5 h-5" /> },
  { id: "suggest", label: "Generating AI suggestions...", icon: <Lightbulb className="w-5 h-5" /> },
];

const STEP_DURATIONS = [400, 500, 600, 500, 400, 500];

// ── File icon helper ───────────────────────────────────────────
function FileTypeIcon({ fileName }: { fileName: string }) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return <FileCheck className="w-5 h-5 text-danger-400" />;
  if (ext === "docx" || ext === "doc") return <FileText className="w-5 h-5 text-primary-400" />;
  return <File className="w-5 h-5 text-white/40" />;
}

// ── Main component ─────────────────────────────────────────────
export default function AnalyzePage() {
  const navigate = useNavigate();
  useSeo({ title: 'New Analysis', description: 'Upload your resume and paste a job description to get an instant ATS compatibility score.' });
  const {
    currentResumeFile,
    setResumeFile,
    currentResumeText,
    setResumeText,
    currentJobDescription,
    setJobDescription,
    setParsedResume,
    setIsAnalyzing,
    setCurrentAnalysis,
    addToHistory,
    isAnalyzing,
    historyCount,
    setSidebarOpen,
  } = useStore();

  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");

  const { errors, handleBlur, getFieldError, hasError, isShaking, validateAll } = useFormValidation({
    jobTitle: { required: true },
    jobDescription: { required: true },
  });
  const [dragActive, setDragActive] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [extracting, setExtracting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  // Processing steps state
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>([]);
  const [currentProcessingStep, setCurrentProcessingStep] = useState(0);

  // ── Drag & drop handlers ────────────────────────────────────
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (!ACCEPTED_TYPES.includes(`.${ext}`)) {
        toast.error("Please upload a PDF or DOCX file.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error("File size must be less than 5MB.");
        return;
      }

      setResumeFile(file);
      setExtracting(true);

      // Clear previous analysis data since this is a new resume
      setJobDescription("");
      setJobTitle("");
      setCompany("");

      try {
        const text = await extractText(file);
        if (!text.trim()) {
          toast.error("Could not extract text from the file. The file might be image-based or corrupted.");
          setExtracting(false);
          return;
        }
        setResumeText(text);
        setParsedResume(null);
        toast.success("Resume text extracted successfully!");
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to extract text from file.';
        toast.error(message);
      }

      setExtracting(false);
    },
    [setResumeFile, setResumeText, setParsedResume],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
    },
    [handleFile],
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setJobDescription(text);
        toast.info("Pasted job description from clipboard.");
      }
    } catch {
      toast.error("Unable to access clipboard.");
    }
  };

  // ── Processing steps animation ──────────────────────────────
  useEffect(() => {
    if (!isAnalyzing) {
      setProcessingSteps([]);
      setCurrentProcessingStep(0);
      return;
    }

    let stepIndex = 0;
    setProcessingSteps(
      INITIAL_STEPS.map((s, i) => ({ ...s, status: i === 0 ? "processing" : "pending" })),
    );

    const timeouts: NodeJS.Timeout[] = [];
    let totalDelay = 0;

    for (let i = 0; i < STEP_DURATIONS.length - 1; i++) {
      totalDelay += STEP_DURATIONS[i];
      timeouts.push(setTimeout(() => {
        stepIndex++;
        setCurrentProcessingStep(stepIndex);
        setProcessingSteps((prev) =>
          prev.map((s, i) => ({
            ...s,
            status: i < stepIndex ? "completed" : i === stepIndex ? "processing" : "pending",
          })),
        );
      }, totalDelay));
    }

    return () => timeouts.forEach((t) => clearTimeout(t));
  }, [isAnalyzing]);

  // ── Analyze action ──────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!currentResumeText.trim()) { toast.error("Please upload a resume first."); return; }
    if (!validateAll({ jobTitle, jobDescription: currentJobDescription })) return;

    setIsAnalyzing(true);

    try {


      const parsed = await aiParseResume(currentResumeText);
      setParsedResume(parsed);

      const [aiResult, aiFeedbackRes] = await Promise.all([
        aiAnalyzeResume(currentResumeText, currentJobDescription),
        getAIFeedback(currentResumeText, currentJobDescription).catch(() => ({ feedback: '' })),
      ]);

      const analysisData = aiResult.data;
      const genId = () => Math.random().toString(36).substring(2, 11);

      const result = {
        id: genId(),
        date: new Date().toISOString(),
        jobTitle: jobTitle.trim() || analysisData.jobTitle || 'Unknown Position',
        company: company.trim() || analysisData.company || 'Unknown Company',
        atsScore: analysisData.atsScore || 50,
        overallFeedback: analysisData.overallFeedback || '',
        aiFeedback: aiFeedbackRes.feedback || '',
        matchedKeywords: analysisData.matchedKeywords || [],
        missingKeywords: analysisData.missingKeywords || [],          suggestions: (analysisData.suggestions || []).map((s: Partial<Suggestion> & { section: string }) => ({
            ...s,
            id: s.id || genId(),
          })),
        skillsGap: analysisData.skillsGap || { have: [], missing: [], partial: [] },
        sectionScores: analysisData.sectionScores || [],
        rewriteSuggestions: (analysisData.rewriteSuggestions || []).map((rw: Partial<RewriteSuggestion> & { section: string }) => ({
          ...rw,
          id: rw.id || genId(),
        })),
        resumeText: currentResumeText,
        jobDescription: currentJobDescription,
        parsedResume: parsed,
      };

      setCurrentAnalysis(result);
      await addToHistory(result);

      toast.success('Analysis complete! Your ATS score is ready.');
      navigate('/results');
      setJobTitle('');
      setCompany('');      } catch (err: unknown) {
        console.error(err);
        const axiosMsg = err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
        toast.error(axiosMsg || (err instanceof Error ? err.message : 'Failed to analyze resume.'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ── Word count helper ───────────────────────────────────────
  const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

  // ════════════════════════════════════════════════════════════════
  //                         RENDER
  // ════════════════════════════════════════════════════════════════

  // ── Processing overlay ─────────────────────────────────────
  if (isAnalyzing && processingSteps.length > 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background mesh pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.08)_0%,_transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(168,85,247,0.05)_0%,_transparent_60%)] pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-lg animate-fadeIn">
          {/* Animated header */}
          <div className="text-center mb-10">
            <div className="relative inline-flex items-center justify-center mb-6">
              <div className="absolute w-24 h-24 bg-primary-500/20 rounded-full animate-ping" />
              <div className="absolute w-20 h-20 bg-primary-500/30 rounded-full animate-pulse" />
              <div className="relative w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-primary-500/30">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-heading-lg text-white mb-2">Analyzing Your Resume</h2>
            <p className="text-sm text-white/50 max-w-sm mx-auto">
              Our AI is carefully reviewing your resume against the job description to provide detailed feedback
            </p>
          </div>

          {/* Processing steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] rounded-2xl p-6 space-y-3"
          >
            {processingSteps.map((step, idx) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{
                  opacity: step.status === "pending" ? 0.35 : 1,
                  x: 0,
                  scale: step.status === "processing" ? 1.02 : 1,
                }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`flex items-center gap-4 p-4 rounded-xl transition-colors duration-500 ${
                  step.status === "completed"
                    ? "bg-accent-500/10 border border-accent-500/20"
                    : step.status === "processing"
                      ? "bg-primary-500/10 border border-primary-500/30 shadow-lg shadow-primary-500/10"
                      : "bg-white/[0.03] border border-white/[0.05]"
                }`}
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    step.status === "completed"
                      ? "bg-accent-500/20 text-accent-400"
                      : step.status === "processing"
                        ? "bg-primary-500/20 text-primary-400"
                        : "bg-white/[0.06] text-white/30"
                  }`}
                >
                  {step.status === "completed" ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : step.status === "processing" ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    step.icon
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      step.status === "completed"
                        ? "text-accent-400"
                        : step.status === "processing"
                          ? "text-white"
                          : "text-white/35"
                    }`}
                  >
                    {step.label}
                  </p>
                  {step.status === "processing" && (
                    <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500 rounded-full animate-pulse" style={{ width: "60%" }} />
                    </div>
                  )}
                </div>
                {step.status === "completed" && (
                  <span className="text-xs text-accent-400 font-medium">Done</span>
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* Progress dots */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 flex items-center justify-center gap-2"
          >
            {processingSteps.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx <= currentProcessingStep ? "w-8 bg-primary-500" : "w-2 bg-white/15"
                }`}
              />
            ))}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center text-xs text-white/25 mt-4"
          >
            This usually takes a few seconds...
          </motion.p>
        </div>
      </div>
    );
  }

  // ── Main page ──────────────────────────────────────────────
  return (            <AppLayout historyCount={historyCount}>
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-slate-950/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 text-white/40 hover:text-white transition-colors"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8h16M4 16h16" /></svg>
            </button>
            <div>
              <h1 className="text-base font-semibold text-white flex items-center gap-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                <Sparkles className="w-4 h-4 text-primary-400" />
                New Analysis
              </h1>
              <p className="text-xs text-white/30 hidden sm:block">
                Upload your resume and get an ATS compatibility score
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/60 hover:text-white text-sm font-medium transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
        </header>

        <div className="px-4 sm:px-6 py-6 sm:py-8 max-w-3xl mx-auto relative">
          {/* ── Step progress indicator ─────────────────────── */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10">
            <div
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                step === 1
                  ? "bg-primary-600/20 text-primary-400 border border-primary-500/30 shadow-lg shadow-primary-500/10"
                  : currentResumeText
                    ? "bg-accent-500/10 text-accent-400 border border-accent-500/20"
                    : "bg-white/[0.03] text-white/40 border border-white/[0.07]"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === 1
                    ? "bg-primary-500/30 text-primary-300"
                    : currentResumeText
                      ? "bg-accent-500/20 text-accent-400"
                      : "bg-white/10 text-white/40"
                }`}
              >
                {currentResumeText ? <CheckCircle2 className="w-3.5 h-3.5" /> : "1"}
              </div>
              <span>Upload Resume</span>
            </div>

            <div className="flex items-center gap-1.5">
              <div className={`hidden sm:block w-12 h-px ${step === 2 ? "bg-primary-500/50" : "bg-white/10"}`} />
              <ChevronRight className={`w-3.5 h-3.5 ${step === 2 ? "text-primary-400" : "text-white/15"}`} />
              <div className={`hidden sm:block w-12 h-px ${step === 2 ? "bg-primary-500/50" : "bg-white/10"}`} />
            </div>

            <div
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                step === 2
                  ? "bg-primary-600/20 text-primary-400 border border-primary-500/30 shadow-lg shadow-primary-500/10"
                  : "bg-white/[0.03] text-white/40 border border-white/[0.07]"
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  step === 2 ? "bg-primary-500/30 text-primary-300" : "bg-white/10 text-white/40"
                }`}
              >
                2
              </div>
              <span>Job Description</span>
            </div>
          </div>

          {/* ════════════════════ Step 1: Upload Resume ════════════════════ */}
          {step === 1 && (
            <div className="animate-slideUp" key="step-1">
              <div className="text-center mb-8">
                <h2 className="text-heading-md text-white mb-2">Upload Your Resume</h2>
                <p className="text-sm text-white/40">
                  Drag and drop or click to upload your PDF or DOCX resume
                </p>
              </div>

              {/* Drop zone */}
              <motion.div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                animate={{
                  borderColor: dragActive
                    ? 'rgba(99,102,241,1)'
                    : currentResumeFile
                      ? 'rgba(34,197,94,0.4)'
                      : 'rgba(255,255,255,0.12)',
                  scale: dragActive ? 1.01 : 1,
                }}
                transition={{ duration: 0.2 }}
                className={`relative overflow-hidden border-2 border-dashed rounded-2xl p-6 sm:p-10 text-center cursor-pointer group transition-colors duration-300
                  ${
                    dragActive
                      ? "bg-primary-500/10"
                      : currentResumeFile
                        ? "bg-accent-500/5"
                        : "hover:bg-white/[0.03]"
                  }`}
                onClick={() => !extracting && document.getElementById("file-input")?.click()}
              >
                <input
                  id="file-input"
                  type="file"
                  accept={ACCEPTED_TYPES.join(",")}
                  onChange={handleFileInput}
                  className="hidden"
                />

                {/* Background gradient orb */}
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

                {extracting ? (
                  <div className="space-y-5 relative z-10">
                    <div className="relative inline-flex items-center justify-center">
                      <div className="absolute w-16 h-16 bg-primary-500/20 rounded-full animate-ping" />
                      <div className="w-14 h-14 bg-primary-500/10 rounded-2xl flex items-center justify-center">
                        <Loader2 className="w-7 h-7 text-primary-400 animate-spin" />
                      </div>
                    </div>
                    <div>
                      <p className="text-white font-medium">Extracting text from your resume...</p>
                      <p className="text-xs text-white/30 mt-1">This should only take a moment</p>
                    </div>
                  </div>
                ) : currentResumeFile ? (
                  <div className="space-y-5 relative z-10">
                    <div className="w-16 h-16 mx-auto bg-accent-500/10 rounded-2xl flex items-center justify-center">
                      <FileUp className="w-8 h-8 text-accent-400" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-lg">{currentResumeFile.name}</p>
                      <div className="flex items-center justify-center gap-3 mt-2 text-xs text-white/30">
                        <span>{(currentResumeFile.size / 1024).toFixed(1)} KB</span>
                        <span className="w-1 h-1 rounded-full bg-white/20" />
                        <span>{wordCount(currentResumeText)} words extracted</span>
                      </div>
                    </div>

                    {/* Extracted text preview toggle */}
                    <div className="max-w-md mx-auto">
                      <button
                        onClick={(e) => { e.stopPropagation(); setShowPreview(!showPreview); }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-white/40 hover:text-white/70 bg-white/5 hover:bg-white/10 rounded-lg transition-all"
                      >
                        {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {showPreview ? "Hide preview" : "Show preview"}
                      </button>

                      {showPreview && (
                        <div className="mt-3 p-3 rounded-lg bg-white/[0.03] border border-white/[0.06] max-h-32 overflow-y-auto text-left">
                          <p className="text-[11px] text-white/20 uppercase tracking-wider font-semibold mb-1.5">Extracted text</p>
                          <pre className="text-xs text-white/50 whitespace-pre-wrap font-sans leading-relaxed">
                            {currentResumeText.substring(0, 600)}
                            {currentResumeText.length > 600 ? "..." : ""}
                          </pre>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); setResumeFile(null); setResumeText(""); setParsedResume(null); setShowPreview(false); }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm text-white/50 hover:text-danger-400 bg-white/5 hover:bg-danger-500/10 border border-white/10 hover:border-danger-500/30 rounded-xl transition-all"
                    >
                      <X className="w-3.5 h-3.5" /> Remove file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5 relative z-10">
                    <div className="relative inline-flex items-center justify-center">
                      <div className="w-16 h-16 bg-white/[0.04] rounded-2xl flex items-center justify-center group-hover:bg-primary-500/10 transition-colors">
                        <Upload className="w-8 h-8 text-white/30 group-hover:text-primary-400 transition-colors" />
                      </div>
                    </div>
                    <div>
                      <p className="text-white font-medium text-lg">
                        <span className="text-primary-400">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-white/30 mt-2">PDF, DOCX up to 5MB</p>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8">
                <button
                  onClick={() => navigate("/dashboard")}
                  className="flex items-center gap-2 px-5 py-2.5 text-sm text-white/50 hover:text-white/70 bg-white/5 hover:bg-white/10 rounded-xl transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Dashboard
                </button>

                <button
                  onClick={() => setStep(2)}
                  disabled={!currentResumeText}
                  className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-500 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-medium text-white transition-all shadow-lg shadow-primary-600/20"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ════════════════════ Step 2: Job Description ════════════════════ */}
          {step === 2 && (
            <div className="animate-slideUp" key="step-2">
              <div className="text-center mb-8">
                <h2 className="text-heading-md text-white mb-2">Job Description</h2>
                <p className="text-sm text-white/40">
                  Paste the job description you're targeting for the best match analysis
                </p>
              </div>

              <div className="space-y-5">
                {/* Job Title + Company */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-label-md text-white/50 mb-1.5 block">
                      Job Title <span className="text-danger-500">*</span>
                    </label>
                    <input
                      id="job-title"
                      name="job-title"
                      type="text"
                      placeholder="e.g. Frontend Engineer"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      onBlur={() => handleBlur('jobTitle', jobTitle)}
                      autoComplete="organization-title"
                      className={`w-full px-4 py-2.5 bg-white/[0.04] rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:bg-primary-500/[0.03] transition-all ${
                        isShaking('jobTitle') ? 'animate-shake' : ''
                        } ${
                        hasError('jobTitle')
                          ? 'border-danger-500/60 focus:border-danger-500'
                          : 'border-white/[0.08] focus:border-primary-500/50'
                      }`}
                    />
                    <FieldError message={getFieldError('jobTitle')} />
                  </div>

                  <div>
                    <label className="text-label-md text-white/50 mb-1.5 block">
                      Company Name
                    </label>
                    <input
                      id="company-name"
                      name="company-name"
                      type="text"
                      placeholder="e.g. Google"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      autoComplete="organization"
                      className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-primary-500/50 focus:bg-primary-500/[0.03] transition-all"
                    />
                  </div>
                </div>

                {/* Job Description */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-label-md text-white/50">
                      Job Description <span className="text-danger-500">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const sample = "We are looking for a Senior Full Stack Developer to join our growing team. You will be responsible for designing, building, and maintaining scalable web applications using React, Node.js, TypeScript, and PostgreSQL.\n\nRequirements:\n• 5+ years of experience in full stack development\n• Strong proficiency in React, TypeScript, and Node.js\n• Experience with PostgreSQL and database design\n• Familiarity with cloud services (AWS/GCP)\n• Understanding of CI/CD pipelines\n• Excellent problem-solving skills\n\nNice to have:\n• Experience with GraphQL\n• Knowledge of Docker and Kubernetes\n• Contributions to open source projects\n\nWe offer competitive salary, equity package, remote-first culture, and comprehensive benefits.";
                          setJobDescription(sample);
                          toast.info("Sample JD loaded!");
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/30 rounded-lg text-xs text-amber-400/70 hover:text-amber-400 transition-all"
                        title="Load sample job description for testing"
                      >
                        <Zap className="w-3 h-3" />
                        Sample
                      </button>
                      <button
                        onClick={handlePaste}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs text-white/50 hover:text-white transition-all"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5" />
                        Paste
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <textarea
                      value={currentJobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      onBlur={() => handleBlur('jobDescription', currentJobDescription)}
                      placeholder={`Paste the full job description here...\n\nExample:\nWe are looking for a Senior Full Stack Developer with experience in React, Node.js, and cloud technologies...`}
                      className={`w-full h-72 p-5 bg-white/[0.04] rounded-2xl text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-primary-500/30 resize-none transition-all text-sm leading-relaxed ${
                        isShaking('jobDescription') ? 'animate-shake' : ''
                        } ${
                        hasError('jobDescription')
                          ? 'border-danger-500/60 focus:border-danger-500'
                          : 'border-white/[0.08] focus:border-primary-500/50'
                      }`}
                    />
                    <FieldError message={getFieldError('jobDescription')} />
                    <div className="absolute bottom-3 right-3 flex items-center gap-2">
                      <span className="text-[11px] text-white/25">
                        {wordCount(currentJobDescription)} words
                      </span>
                      {wordCount(currentJobDescription) > 50 && (
                        <span className="text-[11px] text-accent-400/60">✓ Good length</span>
                      )}
                      {wordCount(currentJobDescription) > 0 && wordCount(currentJobDescription) <= 50 && (
                        <span className="text-[11px] text-warning-500/60">Short description</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Summary info */}
                {currentResumeText && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                    <FileTypeIcon fileName={currentResumeFile?.name || ""} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/50 truncate">
                        Resume: <span className="text-white/70">{currentResumeFile?.name}</span>
                      </p>
                      <p className="text-[11px] text-white/25">
                        {wordCount(currentResumeText)} words extracted
                      </p>
                    </div>
                    <button
                      onClick={() => setStep(1)}
                      className="text-xs text-primary-400 hover:text-primary-300 transition-colors font-medium"
                    >
                      Change
                    </button>
                  </div>
                )}
              </div>

              {/* ── Review summary card ──────────────────────── */}
              {currentJobDescription.trim() && (
                <div className="p-5 rounded-2xl bg-gradient-to-br from-primary-500/5 via-transparent to-purple-500/5 border border-primary-500/15 animate-fadeIn mt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-primary-500/15 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-primary-400" />
                    </div>
                    <h3 className="text-sm font-semibold text-white">Ready to analyze</h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <p className="text-[11px] text-white/30 uppercase tracking-wider font-semibold mb-1">Resume</p>
                      <p className="text-sm text-white/80 font-medium truncate">
                        {currentResumeFile?.name || "Uploaded"}
                      </p>
                      <p className="text-[11px] text-white/30 mt-0.5">{wordCount(currentResumeText)} words</p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <p className="text-[11px] text-white/30 uppercase tracking-wider font-semibold mb-1">Job Title</p>
                      <p className="text-sm text-white/80 font-medium truncate">
                        {jobTitle || <span className="text-white/30 italic">Not specified</span>}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <p className="text-[11px] text-white/30 uppercase tracking-wider font-semibold mb-1">JD Length</p>
                      <p className="text-sm text-white/80 font-medium">{wordCount(currentJobDescription)} words</p>
                      <p className="text-[11px] text-white/30 mt-0.5">
                        {wordCount(currentJobDescription) > 100
                          ? "Detailed description ✓"
                          : wordCount(currentJobDescription) > 50
                            ? "Medium length"
                            : "Short description"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10">
                    <Lightbulb className="w-4 h-4 text-amber-400/70 flex-shrink-0" />
                    <p className="text-xs text-amber-400/60">
                      For best results, make sure your JD includes key requirements, qualifications, and responsibilities.
                    </p>
                  </div>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 px-5 py-2.5 text-sm text-white/50 hover:text-white/70 bg-white/5 hover:bg-white/10 rounded-xl transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                <button
                  onClick={handleAnalyze}
                  disabled={!currentJobDescription.trim() || isAnalyzing}
                  className={`flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl font-semibold text-white transition-all shadow-lg shadow-primary-600/30 hover:shadow-primary-500/40 hover:scale-[1.02] active:scale-[0.98] ${
                    !isAnalyzing && Object.keys(errors).length > 0 ? 'animate-submit-glow' : ''
                  }`}
                >
                  {isAnalyzing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom spacer */}
        <div className="h-12" />
    </AppLayout>
  );
}
