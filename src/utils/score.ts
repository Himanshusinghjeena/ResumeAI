/**
 * score.ts
 * Shared score utility functions — eliminates duplication across Dashboard, HistoryPage, ResultsPage, LandingPage.
 */

/** Hex color for SVG-based score rings */
export function getScoreHex(score: number): string {
  if (score >= 80) return "#22c55e";
  if (score >= 60) return "#f59e0b";
  return "#ef4444";
}

/** Human-readable label for a score value */
export function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Good";
  return "Needs Work";
}

/** Tailwind class set for a score badge (for pill/badge display) */
export function getScoreBadgeStyle(score: number): string {
  if (score >= 80) return "bg-accent-500/10 text-accent-400 border-accent-500/20";
  if (score >= 60) return "bg-warning-500/10 text-warning-500 border-warning-500/20";
  return "bg-danger-500/10 text-danger-500 border-danger-500/20";
}

/** Priority badge style for suggestions */
export function getPriorityStyle(p: string): string {
  const map: Record<string, string> = {
    high: "bg-danger-500/10 text-danger-400 border-danger-500/20",
    medium: "bg-warning-500/10 text-warning-500 border-warning-500/20",
    low: "bg-accent-500/10 text-accent-500 border-accent-500/20",
  };
  return map[p] ?? "bg-white/10 text-white/60";
}

/** Background color for score ring track */
export function getScoreRingBg(score: number): string {
  if (score >= 80) return "rgba(34,197,94,0.25)";
  if (score >= 60) return "rgba(245,158,11,0.25)";
  return "rgba(239,68,68,0.25)";
}
