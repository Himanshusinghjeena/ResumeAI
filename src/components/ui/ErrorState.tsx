/**
 * ErrorState.tsx
 * Consistent error + empty state components for every page.
 *
 * Usage:
 *   <ErrorState message="Failed to load analyses." onRetry={fetchData} />
 *   <EmptyState ... />
 *   <InlineError message={error} />
 *   <ErrorBoundaryFallback onReset={resetErrorBoundary} />
 */

import { AlertTriangle, FileText, Search, RefreshCw, Plus, ArrowRight } from 'lucide-react';

// ─── Empty state variants ─────────────────────────────────────
type EmptyVariant = 'no-analyses' | 'no-results' | 'no-history' | 'search-empty';

interface EmptyStateProps {
  variant: EmptyVariant;
  searchTerm?: string;
  onAction?: () => void;
}

const EMPTY_CONFIG: Record<EmptyVariant, {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel: string;
  actionIcon: React.ReactNode;
}> = {
  'no-analyses': {
    icon: <FileText className="w-8 h-8 text-white/20" />,
    title: 'No analyses yet',
    description: "Upload your resume and paste a job description to get your first ATS score.",
    actionLabel: 'Start your first analysis',
    actionIcon: <ArrowRight className="w-4 h-4" />,
  },
  'no-results': {
    icon: <FileText className="w-8 h-8 text-white/20" />,
    title: 'No analysis results',
    description: "Run an analysis first, then come back here to see your score.",
    actionLabel: 'Analyze a resume',
    actionIcon: <Plus className="w-4 h-4" />,
  },
  'no-history': {
    icon: <FileText className="w-8 h-8 text-white/20" />,
    title: 'No history yet',
    description: "Your past analyses will appear here so you can track your progress over time.",
    actionLabel: 'New analysis',
    actionIcon: <Plus className="w-4 h-4" />,
  },
  'search-empty': {
    icon: <Search className="w-8 h-8 text-white/20" />,
    title: 'No matching results',
    description: "Try a different search term or clear the filter.",
    actionLabel: 'Clear search',
    actionIcon: <RefreshCw className="w-4 h-4" />,
  },
};

export function EmptyState({ variant, searchTerm, onAction }: EmptyStateProps) {
  const cfg = EMPTY_CONFIG[variant];

  // Override title for search to show what was searched
  const title = variant === 'search-empty' && searchTerm
    ? `No results for "${searchTerm}"`
    : cfg.title;

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-fadeIn">
      {/* Icon in a soft ring */}
      <div className="relative mb-6">
        <div className="absolute inset-0 w-20 h-20 rounded-full bg-white/5 scale-110" />
        <div className="relative w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
          {cfg.icon}
        </div>
      </div>

      <h3 className="text-heading-sm text-white mb-2">{title}</h3>
      <p className="text-sm text-white/40 max-w-xs leading-relaxed mb-8">
        {cfg.description}
      </p>

      {onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-500 rounded-xl text-sm text-white font-medium transition-colors shadow-lg shadow-primary-600/20"
        >
          {cfg.actionIcon}
          {cfg.actionLabel}
        </button>
      )}
    </div>
  );
}

// ─── Error boundary fallback ──────────────────────────────────
export function ErrorBoundaryFallback({ onReset }: { onReset?: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-danger-500/10 border border-danger-500/20 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-7 h-7 text-danger-400" />
        </div>
        <h2 className="text-heading-lg text-white mb-3">Something went wrong</h2>
        <p className="text-sm text-white/50 leading-relaxed mb-8">
          An unexpected error occurred. Your data is safe — try refreshing the page or clicking below to recover.
        </p>
        <div className="flex gap-3 justify-center">
          {onReset && (
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-500 rounded-xl text-sm text-white font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Try to recover
            </button>
          )}
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-white/70 hover:text-white transition-all"
          >
            Reload page
          </button>
        </div>
      </div>
    </div>
  );
}