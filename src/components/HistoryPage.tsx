import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Trash2,
  Search,
  Filter,
  X,
  Sparkles,
  BarChart3,
  Target,
  Award,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import useStore from "../store/useStore";
import {
  getResumeById,
  getMyResumes,
} from "../services/resumeService";
import { SkeletonCard, SkeletonStatCard } from "./ui/Skeleton";
import { EmptyState } from "./ui/ErrorState";
import { StatCard } from "@/components/ui/StatCard";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { HamburgerButton } from "@/components/ui/HamburgerButton";
import { toast } from "@/components/ui/Toast";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { FONT_DISPLAY } from "@/utils/constants";
import { getScoreLabel, getScoreBadgeStyle } from "@/utils/score";
import AppLayout from "./layout/AppLayout";
import { useSeo } from "@/utils/seo";

const ITEMS_PER_PAGE = 8;

// ── Main component ───────────────────────────────────────────
export default function HistoryPage() {
  const navigate = useNavigate();
  useSeo({ title: 'Analysis History', description: 'Browse and manage your past resume analyses and track your ATS score progress.' });
  const { user, setCurrentAnalysis, setResumeText, setJobDescription, setParsedResume, deleteFromHistory, setHistoryCount, setSidebarOpen } = useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState<"date" | "score" | "company">("date");
  const [visibleCount, setVisibleCount] = useState<number>(ITEMS_PER_PAGE);

  // Reset pagination when search or sort changes
  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
  }, [searchTerm, sortBy]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        if (!user?.id) {
          setLoading(false);
          return;
        }
        const response = await getMyResumes();
        setHistory(response.data);
        setHistoryCount(response.data?.length || 0);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  const stats = useMemo(() => {
    if (history.length === 0)
      return { total: 0, avgScore: 0, bestScore: 0, latestScore: 0, delta: null as number | null };
    const scores = history.map((a) => a.atsScore);
    const avg = Math.round(scores.reduce((s, v) => s + v, 0) / scores.length);
    const best = Math.max(...scores);
    const latest = scores[0];
    const prev = scores[1];
    return {
      total: history.length,
      avgScore: avg,
      bestScore: best,
      latestScore: latest,
      delta: prev !== undefined ? latest - prev : null,
    };
  }, [history]);


  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return history
      .filter((a) => {
        if (!term) return true;
        return (
          a.title?.toLowerCase().includes(term) ||
          a.company?.toLowerCase().includes(term) ||
          a.jobTitle?.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => {
        if (sortBy === "score") return b.atsScore - a.atsScore;
        if (sortBy === "company") {
          const ca = (a.company || "").toLowerCase();
          const cb = (b.company || "").toLowerCase();
          return ca.localeCompare(cb);
        }
        return (
          new Date(b.createdAt || b.date).getTime() -
          new Date(a.createdAt || a.date).getTime()
        );
      });
  }, [history, searchTerm, sortBy]);

  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  const handleDelete = async (id: string) => {
    if (deletingIds.has(id)) return;
    setDeletingIds((prev) => new Set(prev).add(id));
    try {
      // Also delete from the store to keep Dashboard count in sync
      await deleteFromHistory(id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      toast.info("Analysis deleted.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete analysis.");
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    for (const id of selectedIds) {
      await handleDelete(id);
    }
    toast.info(`Deleted ${count} ${count === 1 ? "analysis" : "analyses"}.`);
    setSelectedIds(new Set());
    setConfirmBulkDelete(false);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleOpenAnalysis = async (analysisId: string) => {
    try {
      const response = await getResumeById(analysisId);
      const analysis = response.data;
      // Map backend _id to id, and createdAt to date (so ResultsPage doesn't show Invalid Date)
      setCurrentAnalysis({ ...analysis, id: analysis._id || analysis.id, date: analysis.date || analysis.createdAt });
      setResumeText(analysis.resumeText);
      setJobDescription(analysis.jobDescription);
      setParsedResume(analysis.parsedResume);
      navigate("/results");
    } catch (error) {
      console.error(error);
      toast.error("Failed to open analysis.");
    }
  };

  const handleLoadMore = () => {
    setVisibleCount((prev: number) => prev + ITEMS_PER_PAGE);
  };

  return (
    <AppLayout historyCount={history.length}>
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-slate-950/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <HamburgerButton onClick={() => setSidebarOpen(true)} />

            <div>
              <h1
                className="text-base font-semibold text-white flex items-center gap-2"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                <Clock className="w-4 h-4 text-primary-400" />
                Analysis History
              </h1>
              <p className="text-xs text-white/30 hidden sm:block">
                {history.length} total {history.length === 1 ? "analysis" : "analyses"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/60 hover:text-white text-sm font-medium transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>

            <button
              onClick={() => navigate("/analyze")}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-xl text-white text-sm font-medium transition-colors shadow-lg shadow-primary-600/20"
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline">New analysis</span>
            </button>
          </div>
        </header>

        {/* Page body */}
        <div className="p-4 sm:p-6 w-full max-w-6xl mx-auto">
          {/* ── Stats bar ──────────────────────────────── */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 stagger-children">
              {[1, 2, 3, 4].map((i) => (
                <SkeletonStatCard key={i} />
              ))}
            </div>
          ) : history.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 stagger-children">
              <StatCard
                icon={<BarChart3 className="w-4 h-4" />}
                label="Total analyses"
                value={stats.total}
                color="bg-primary-500/10 text-primary-400"
              />
              <StatCard
                icon={<Target className="w-4 h-4" />}
                label="Latest score"
                value={stats.latestScore || "—"}
                sub={stats.latestScore ? getScoreLabel(stats.latestScore) : undefined}
                color={
                  stats.latestScore >= 80
                    ? "bg-accent-500/10 text-accent-400"
                    : stats.latestScore >= 60
                      ? "bg-warning-500/10 text-warning-500"
                      : "bg-white/5 text-white/30"
                }
              />
              <StatCard
                icon={<Award className="w-4 h-4" />}
                label="Best score"
                value={stats.bestScore || "—"}
                sub={stats.bestScore ? getScoreLabel(stats.bestScore) : undefined}
                color="bg-purple-500/10 text-purple-400"
              />
              <StatCard
                icon={<TrendingUp className="w-4 h-4" />}
                label="Avg score"
                value={stats.avgScore || "—"}
                sub={
                  stats.delta !== null
                    ? `${stats.delta >= 0 ? "↑" : "↓"} ${Math.abs(stats.delta)} pts from first`
                    : undefined
                }
                color="bg-cyan-500/10 text-cyan-400"
              />
            </div>
          ) : null}

          {/* ── Search & Filter ────────────────────────── */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
            <div className="relative flex-1 group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary-400 transition-colors" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by job title or company..."
                className="w-full pl-10 pr-10 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-primary-500/50 focus:bg-primary-500/[0.03] transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-white/30 hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-white/30 flex-shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort analyses"
                className="bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm px-3 py-2.5 pr-8 focus:outline-none focus:border-primary-500/50 appearance-none cursor-pointer transition-colors"
              >
                <option value="date" className="bg-slate-900">
                  Latest First
                </option>
                <option value="score" className="bg-slate-900">
                  Highest Score
                </option>
                <option value="company" className="bg-slate-900">
                  Company A-Z
                </option>
              </select>
            </div>

            {/* Bulk delete */}
            {selectedIds.size > 0 && (
              <button
                onClick={() => setConfirmBulkDelete(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-danger-500/15 hover:bg-danger-500/25 border border-danger-500/30 rounded-xl text-danger-400 text-sm font-medium transition-all"
              >
                <Trash2 className="w-4 h-4" />
                Delete ({selectedIds.size})
              </button>
            )}
          </div>

          {/* ── Results ────────────────────────────────── */}
          {loading ? (
            <div className="space-y-3 stagger-children">
              {[1, 2, 3, 4, 5].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="animate-fadeIn">
              <EmptyState
                variant={searchTerm ? "search-empty" : "no-history"}
                searchTerm={searchTerm}
                onAction={
                  searchTerm
                    ? () => setSearchTerm("")
                    : () => navigate("/analyze")
                }
              />
            </div>
          ) : (
            <>
              {/* Results meta */}
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-white/30">
                  Showing {visibleItems.length} of {filtered.length}{" "}
                  {filtered.length === 1 ? "result" : "results"}
                </p>
                {filtered.length > ITEMS_PER_PAGE && (
                  <label className="flex items-center gap-2 text-xs text-white/30">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === visibleItems.length && visibleItems.length > 0}
                      onChange={() => {
                        if (selectedIds.size === visibleItems.length) {
                          setSelectedIds(new Set());
                        } else {
                          setSelectedIds(
                            new Set(visibleItems.map((a) => a._id))
                          );
                        }
                      }}
                      className="rounded border-white/20 bg-white/5 text-primary-500 focus:ring-primary-500"
                    />
                    {selectedIds.size === visibleItems.length && visibleItems.length > 0 ? "Deselect all" : "Select all"}
                  </label>
                )}
              </div>

              {/* Cards */}
              <div className="space-y-3 stagger-children">
                {visibleItems.map((analysis) => {
                  const score = analysis.atsScore;
                  const isDeleting = deletingIds.has(analysis._id);
                  const isSelected = selectedIds.has(analysis._id);
                  const date = new Date(
                    analysis.createdAt || analysis.date
                  );
                  const now = new Date();
                  const diffDays = Math.floor(
                    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
                  );

                  let relativeDate: string;
                  if (diffDays === 0) relativeDate = "Today";
                  else if (diffDays === 1) relativeDate = "Yesterday";
                  else if (diffDays < 7)
                    relativeDate = `${diffDays}d ago`;
                  else if (diffDays < 30)
                    relativeDate = `${Math.floor(diffDays / 7)}w ago`;
                  else relativeDate = date.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });

                  return (
                    <motion.div
                      key={analysis._id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      whileHover={{ x: 4, y: -2 }}
                      className={`group relative flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl border transition-all duration-200 cursor-pointer
                        ${
                          isSelected
                            ? "bg-primary-500/10 border-primary-500/30 shadow-lg shadow-primary-500/5"
                            : "bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.05] hover:border-white/[0.15] hover:shadow-lg hover:shadow-black/20"
                        }
                        ${isDeleting ? "opacity-50 pointer-events-none" : ""}
                      `}
                      onClick={() =>
                        !isDeleting && handleOpenAnalysis(analysis._id)
                      }
                    >
                      {/* Select checkbox */}
                      <div
                        className="flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(analysis._id)}
                          className="rounded border-white/20 bg-white/5 text-primary-500 focus:ring-primary-500 opacity-0 group-hover:opacity-100 transition-opacity checked:opacity-100"
                        />
                      </div>

                      {/* Score ring */}
                      <ScoreRing score={score} />

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3                              className="font-semibold text-white truncate max-w-[200px] sm:max-w-[300px]"
                            style={{ fontFamily: FONT_DISPLAY }}
                          >
                            {analysis.title || analysis.jobTitle || "Untitled"}
                          </h3>
                          {score >= 80 && (
                            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-accent-500/10 text-accent-400 rounded-full text-[10px] font-semibold border border-accent-500/20">
                              <CheckCircle2 className="w-3 h-3" />
                              Top match
                            </span>
                          )}
                          {score < 50 && (
                            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 bg-danger-500/10 text-danger-500 rounded-full text-[10px] font-semibold border border-danger-500/20">
                              <AlertTriangle className="w-3 h-3" />
                              Needs work
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-white/50 mt-0.5 truncate flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-400/50 flex-shrink-0" />
                          {analysis.company || "Unknown company"}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-white/30">
                          <span className="flex items-center gap-1.5 bg-white/[0.04] px-2 py-0.5 rounded-md">
                            <Clock className="w-3 h-3 text-white/30" />
                            {relativeDate}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-white/15" />
                          <span className="flex items-center gap-1">
                            <span className="text-primary-400/70 font-semibold">{analysis.matchedKeywords?.length || 0}</span> keywords
                          </span>
                          {analysis.sectionScores?.length > 0 && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-white/15" />
                              <span className="flex items-center gap-1">
                                <span className="text-primary-400/70 font-semibold">{analysis.sectionScores.length}</span> sections
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div
                        className="flex items-center gap-1.5 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >                          <span
                            className={`hidden sm:inline-block px-3 py-1.5 rounded-lg text-xs font-semibold border ${getScoreBadgeStyle(score)}`}
                          >
                            {getScoreLabel(score)}
                          </span>

                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleOpenAnalysis(analysis._id); }}
                            className="p-2 text-white/20 hover:text-primary-400 transition-all rounded-lg hover:bg-primary-500/10 hover:scale-110 active:scale-95"
                            title="Open analysis"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDeleteId(analysis._id);
                            }}
                            disabled={isDeleting}
                            className="p-2 text-white/20 hover:text-danger-500 transition-all rounded-lg hover:bg-danger-500/10 hover:scale-110 active:scale-95 disabled:opacity-30"
                            title="Delete"
                          >
                            {isDeleting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Load more */}
              {hasMore && (
                <div className="mt-6 text-center">
                  <button
                    onClick={handleLoadMore}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/[0.15] rounded-xl text-sm text-white/50 hover:text-white/80 font-medium transition-all"
                  >
                    <ChevronDown className="w-4 h-4" />
                    Show {Math.min(ITEMS_PER_PAGE, filtered.length - visibleCount)} more
                  </button>
                </div>
              )}

              {/* Footer */}
              <div className="mt-6 text-center text-xs text-white/20">
                {filtered.length} {filtered.length === 1 ? "analysis" : "analyses"} found
                {!searchTerm && ` · ${history.length} total`}
              </div>
            </>
          )}
        </div>

        {/* Bottom spacer */}
        <div className="h-12" />

        {/* Confirm dialogs */}
        <ConfirmDialog
          open={!!confirmDeleteId}
          title="Delete analysis?"
          message="This will permanently remove this analysis from your history. This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
          onConfirm={() => { if (confirmDeleteId) { handleDelete(confirmDeleteId); setConfirmDeleteId(null); } }}
          onCancel={() => setConfirmDeleteId(null)}
        />
        <ConfirmDialog
          open={confirmBulkDelete}
          title={`Delete ${selectedIds.size} analyses?`}
          message={`This will permanently remove ${selectedIds.size} ${selectedIds.size === 1 ? 'analysis' : 'analyses'} from your history. This action cannot be undone.`}
          confirmLabel="Delete all"
          variant="danger"
          onConfirm={handleBulkDelete}
          onCancel={() => setConfirmBulkDelete(false)}
        />
    </AppLayout>
  );
}
