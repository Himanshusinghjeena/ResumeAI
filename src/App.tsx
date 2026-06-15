import { useEffect, useState, useCallback, Suspense, lazy } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import SearchModal from "./components/SearchModal";
import RouteLoading from "./components/ui/RouteLoading";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./components/NotFound";
import AuthCallback from "./components/AuthCallback";
import { ToastContainer } from "@/components/ui/Toast";
import useStore from "./store/useStore";

// Lazy-loaded pages for code splitting
const LandingPage = lazy(() => import("./components/LandingPage"));
const AuthPage = lazy(() => import("./components/AuthPage"));
const Dashboard = lazy(() => import("./components/Dashboard"));
const AnalyzePage = lazy(() => import("./components/AnalyzePage"));
const ResultsPage = lazy(() => import("./components/ResultsPage"));
const ResumeEditor = lazy(() => import("./components/ResumeEditor"));
const HistoryPage = lazy(() => import("./components/HistoryPage"));
const VerifyEmail = lazy(() => import("./components/VerifyEmail"));
const ForgotPassword = lazy(() => import("./components/ForgotPassword"));
const ResetPassword = lazy(() => import("./components/ResetPassword"));
const SubscriptionPage = lazy(() => import("./components/SubscriptionPage"));

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const { setSidebarOpen, sidebarOpen } = useStore();

  // ── Global keyboard shortcuts ──────────────────────────────
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Escape — close sidebar or search modal
    if (e.key === "Escape") {
      if (searchOpen) {
        setSearchOpen(false);
      } else if (sidebarOpen) {
        setSidebarOpen(false);
      }
      return;
    }

    // Ctrl+K / Cmd+K — open search
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      setSearchOpen((prev) => !prev);
    }
  }, [searchOpen, sidebarOpen, setSidebarOpen]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <ErrorBoundary>
      <ScrollToTop />
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/analyze" element={<ProtectedRoute><AnalyzePage /></ProtectedRoute>} />
          <Route path="/results" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
          <Route path="/editor" element={<ProtectedRoute><ResumeEditor /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route path="/subscription" element={<ProtectedRoute><SubscriptionPage /></ProtectedRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <ToastContainer />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </ErrorBoundary>
  );
}
