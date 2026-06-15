import { create } from "zustand";
import { persist } from "zustand/middleware";
import { saveAnalysis, deleteResume, getMyResumes, getResumeById } from "../services/resumeService";
import {
  registerUser,
  loginUser,
  resendVerification,
  forgotPassword,
  resetPassword,
  getCurrentUser,
} from "../services/authService";

export interface HeaderItem {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

export interface ExperienceItem {
  title?: string;
  company?: string;
  duration?: string;
  bullets?: string[];
}

export interface EducationItem {
  degree?: string;
  name?: string;
  year?: string;
  cgpa?: string;
}

export interface SkillCategory {
  name: string;
  skills?: string[];
}

export interface SkillsItem {
  categories?: SkillCategory[];
  name?: string;
  skills?: string[];
}

export interface ProjectItem {
  title?: string;
  description?: string;
  url?: string;
  github?: string;
  bullets?: string[];
  technologies?: string[];
}

export interface CertificationItem {
  name?: string;
  issuer?: string;
}

export type SectionItem =
  | HeaderItem
  | ExperienceItem
  | EducationItem
  | SkillsItem
  | ProjectItem
  | CertificationItem;

export interface AIResumeSection {
  id: string;
  type:
    | "header"
    | "summary"
    | "experience"
    | "education"
    | "skills"
    | "projects"
    | "certifications"
    | "other";
  title: string;
  content: string | null;
  items?: SectionItem[];
}

export interface AIParsedResume {
  name: string;
  sections: AIResumeSection[];
}

export interface AnalysisResult {
  id: string;
  date: string;
  createdAt?: string;
  jobTitle: string;
  company: string;
  atsScore: number;
  overallFeedback: string;
  aiFeedback?: string;
  missingKeywords: string[];
  matchedKeywords: string[];
  suggestions: Suggestion[];
  skillsGap: SkillsGap;
  sectionScores: SectionScore[];
  rewriteSuggestions: RewriteSuggestion[];
  resumeText: string;
  jobDescription: string;
  parsedResume: AIParsedResume;
  interviewQuestions?: string;
  coverLetter?: string;
}

export interface Suggestion {
  id: string;
  section: string;
  priority: "high" | "medium" | "low";
  text: string;
  type: "add" | "improve" | "remove" | "reformat";
}

export interface SkillsGap {
  have: string[];
  missing: string[];
  partial: string[];
}

export interface SectionScore {
  section: string;
  score: number;
  feedback: string;
}

export interface RewriteSuggestion {
  id: string;
  original: string;
  rewritten: string;
  section: string;
  improvement: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isVerified?: boolean;
  plan?: "free" | "pro" | "team";
}

interface AppState {
  // Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  fetchHistory: () => Promise<void>;
  isHistoryLoading: boolean;
  resendVerificationEmail: (email: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPassword: (token: string, password: string) => Promise<{ success: boolean; message?: string }>;

  // User management
  updateUserPlan: (plan: "free" | "pro" | "team") => void;
  refreshUser: () => Promise<void>;

  // Current analysis
  currentResumeFile: File | null;
  currentResumeText: string;
  currentParsedResume: AIParsedResume | null;
  currentJobDescription: string;
  currentAnalysis: AnalysisResult | null;
  isAnalyzing: boolean;
  isRefreshing: boolean;

  // History
  analysisHistory: AnalysisResult[];
  historyCount: number;

  // Actions
  setResumeFile: (file: File | null) => void;
  setResumeText: (text: string) => void;
  setParsedResume: (parsed: AIParsedResume | null) => void;
  setJobDescription: (jd: string) => void;
  setCurrentAnalysis: (analysis: AnalysisResult | null) => void;
  setIsAnalyzing: (val: boolean) => void;
  addToHistory: (analysis: AnalysisResult) => Promise<void>;
  deleteFromHistory: (id: string) => void;
  setHistoryCount: (count: number) => void;
  loadAnalysis: (id: string) => Promise<void>;
  updateHistoryItem: (id: string, updates: Partial<AnalysisResult>) => void;
  clearCurrent: () => void;

  // Sidebar (mobile)
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      token: null,
      isAuthenticated: false,
      login: async (email: string, password: string) => {
        try {
          const response = await loginUser(email, password);
          set({
            user: response.data,
            token: response.token,
            isAuthenticated: true,
            analysisHistory: [],
            historyCount: 0,
          });
          // Fetch user-specific history after login
          get().fetchHistory();
          return { success: true };
        } catch (error: any) {
          const message = error?.response?.data?.message || "Invalid email or password.";
          return { success: false, message };
        }
      },      register: async (name: string, email: string, password: string) => {
        try {
          if (!name.trim()) return { success: false, message: "Please enter your full name" };
          if (password.length < 6) return { success: false, message: "Password must be at least 6 characters long" };
          const response = await registerUser(name, email, password);
          set({
            user: response.data,
            token: response.token,
            isAuthenticated: true,
            analysisHistory: [],
            historyCount: 0,
          });
          // Fetch user-specific history after registration
          get().fetchHistory();
          return { success: true, message: "Account created! Check your email to verify." };
        } catch (error: any) {
          return { success: false, message: error?.response?.data?.message || "Something went wrong." };
        }
      },
      logout: () => {
        // Wipe persisted storage to avoid leaking data between users on shared devices
        localStorage.removeItem("resume-analyzer-storage");
        set({
          user: null, token: null, isAuthenticated: false,
          currentResumeFile: null, currentResumeText: "", currentParsedResume: null,
          currentJobDescription: "", currentAnalysis: null,
          analysisHistory: [], historyCount: 0, isHistoryLoading: false,
        });
      },
      isHistoryLoading: false,
      fetchHistory: async () => {
        try {
          set({ isHistoryLoading: true });
          const response = await getMyResumes();
          const data = (response.data || []).map((item: any) => ({
            ...item,
            id: item._id || item.id,
          }));
          set({ analysisHistory: data, historyCount: data.length, isHistoryLoading: false });
        } catch {
          set({ isHistoryLoading: false });
        }
      },
      resendVerificationEmail: async (email: string) => {
        try { await resendVerification(email); return true; } catch { return false; }
      },
      forgotPassword: async (email: string) => {
        try { await forgotPassword(email); return true; } catch { return false; }
      },
      resetPassword: async (token: string, password: string) => {
        try { await resetPassword(token, password); return { success: true }; }
        catch (error: any) { return { success: false, message: error?.response?.data?.message || "Invalid or expired reset link." }; }
      },

      // Subscription
      updateUserPlan: (plan) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, plan } });
        }
      },
      refreshUser: async () => {
        try {
          const res = await getCurrentUser();
          if (res.success && res.data) {
            set({
              user: {
                id: res.data.id,
                name: res.data.name,
                email: res.data.email,
                isVerified: res.data.isVerified,
                plan: res.data.plan || 'free',
              },
            });
          }
        } catch {
          // Silently fail — user can still use the app with cached data
        }
      },

      // Current
      currentResumeFile: null,
      currentResumeText: "",
      currentParsedResume: null,
      currentJobDescription: "",
      currentAnalysis: null,
      isAnalyzing: false,
      isRefreshing: false,

      // History
      analysisHistory: [],
      historyCount: 0,

      // Actions
      setResumeFile: (file) => set({ currentResumeFile: file }),
      setResumeText: (text) => set({ currentResumeText: text }),
      setParsedResume: (parsed) => set({ currentParsedResume: parsed }),
      setJobDescription: (jd) => set({ currentJobDescription: jd }),
      setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),
      setIsAnalyzing: (val) => set({ isAnalyzing: val }),
      setHistoryCount: (count) => set({ historyCount: count }),
      addToHistory: async (analysis) => {
        try {
          const response = await saveAnalysis(analysis, get().user?.id || "");
          // Use the backend _id as the canonical id
          const savedId = response?.data?._id || analysis.id;
          const savedAnalysis = { ...analysis, id: savedId };
          set((state) => ({
            analysisHistory: [savedAnalysis, ...state.analysisHistory],
            historyCount: state.historyCount + 1,
            // Also update currentAnalysis with the backend id so updateResume works
            currentAnalysis: state.currentAnalysis?.id === analysis.id ? savedAnalysis : state.currentAnalysis,
          }));
        } catch {
          set((state) => ({ 
            analysisHistory: [analysis, ...state.analysisHistory],
            historyCount: state.historyCount + 1,
          }));
        }
      },
      deleteFromHistory: async (id) => {
        try {
          await deleteResume(id);
        } catch {
          // Silently fail if backend delete fails — still remove from local state
        }
        set((state) => ({ 
          analysisHistory: state.analysisHistory.filter((a) => a.id !== id),
          historyCount: Math.max(0, state.historyCount - 1),
        }));
      },
      loadAnalysis: async (id) => {
        // First set from local history for instant display, atomically with isRefreshing
        const local = get().analysisHistory.find((a) => a.id === id);
        if (local) {
          set({
            currentAnalysis: local, currentResumeText: local.resumeText,
            currentJobDescription: local.jobDescription, currentParsedResume: local.parsedResume,
            isRefreshing: true,
          });
        } else {
          set({ isRefreshing: true });
        }
        try {
          const response = await getResumeById(id);
          if (response?.data) {
            const backend = response.data;
            // Merge: prefer backend values, but fall back to local for fields
            // that may not have been saved yet (e.g. interviewQuestions, coverLetter)
            const full = {
              ...backend,
              id: backend._id || backend.id || id,
              date: backend.date || backend.createdAt || local?.date || new Date().toISOString(),
              interviewQuestions: backend.interviewQuestions || local?.interviewQuestions || undefined,
              coverLetter: backend.coverLetter || local?.coverLetter || undefined,
            };
            set({
              currentAnalysis: full, currentResumeText: full.resumeText,
              currentJobDescription: full.jobDescription, currentParsedResume: full.parsedResume,
            });
            // Also update the history item in-place
            set((state) => ({
              analysisHistory: state.analysisHistory.map(a => a.id === id ? { ...a, ...full } : a),
            }));
          }
        } catch {
          // Backend fetch failed — local data already set above
        } finally {
          set({ isRefreshing: false });
        }
      },
      updateHistoryItem: (id, updates) => {
        set((state) => ({
          analysisHistory: state.analysisHistory.map(a =>
            a.id === id ? { ...a, ...updates } : a
          ),
        }));
      },
      clearCurrent: () =>
        set({ currentResumeFile: null, currentResumeText: "", currentParsedResume: null, currentJobDescription: "", currentAnalysis: null }),

      // Sidebar (mobile)
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: "resume-analyzer-storage",
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          // v0 → v1: Remove fields now reconstructed from currentAnalysis via onRehydrateStorage
          const { currentResumeText, currentParsedResume, currentJobDescription, ...rest } = persistedState;
          return rest;
        }
        return persistedState;
      },
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        analysisHistory: state.analysisHistory,
        historyCount: state.historyCount,
        currentAnalysis: state.currentAnalysis,
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) return;
        // Reconstruct derived fields from persisted currentAnalysis
        const analysis = useStore.getState().currentAnalysis;
        if (analysis) {
          useStore.setState({
            currentResumeText: analysis.resumeText,
            currentParsedResume: analysis.parsedResume,
            currentJobDescription: analysis.jobDescription,
          });
        }
      },
    }
  )
);

export default useStore;
