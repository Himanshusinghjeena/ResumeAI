/**
 * ScoreRing.tsx
 * Single canonical ScoreRing component — used by ResultsPage, HistoryPage, LandingPage.
 * Uses a fixed viewBox="0 0 120 120" coordinate system so the ring scales cleanly at ANY size.
 * Supports animated fill, configurable size, and auto-color based on score.
 */

import { useState, useEffect } from "react";
import { FONT_DISPLAY } from "@/utils/constants";
import { getScoreHex, getScoreRingBg, getScoreLabel } from "@/utils/score";

interface ScoreRingProps {
  score: number;
  size?: number;
  animate?: boolean;
  showLabel?: boolean;
}

export function ScoreRing({ score, size = 52, animate = true, showLabel = false }: ScoreRingProps) {
  const [displayed, setDisplayed] = useState(0);

  const R = 54;           // fixed circle radius in viewBox coordinates
  const CIRC = 2 * Math.PI * R;
  const OFFSET = CIRC - (displayed / 100) * CIRC;
  const color = getScoreHex(score);
  const bgColor = getScoreRingBg(score);

  useEffect(() => {
    if (!animate) { setDisplayed(score); return; }
    let frame: number;
    let start: number | null = null;
    const duration = 1400;
    const animateFn = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplayed(Math.round(ease * score));
      if (p < 1) frame = requestAnimationFrame(animateFn);
    };
    frame = requestAnimationFrame(animateFn);
    return () => cancelAnimationFrame(frame);
  }, [score, animate]);

  return (
    <div className="relative flex items-center justify-center flex-shrink-0">
      {/* Pulse ring — only for large rings */}
      {size >= 80 && (
        <div
          className="absolute inset-0 rounded-full animate-pulse-ring"
          style={{ border: `2px solid ${color}`, opacity: 0.25 }}
        />
      )}

      {/* SVG — fixed viewBox 120×120, actual size controlled by width/height */}
      <svg width={size} height={size} viewBox="0 0 120 120" className="transform -rotate-90">
        {/* Track */}
        <circle cx="60" cy="60" r={R} fill="none" stroke={bgColor} strokeWidth="8" />
        {/* Fill arc */}
        <circle
          cx="60" cy="60" r={R}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={OFFSET}
          style={{ transition: animate ? "stroke-dashoffset 0.7s cubic-bezier(0.4,0,0.2,1)" : "none" }}
        />
      </svg>

      {/* Score number overlaid — NOT rotated, centered */}
      <span
        className="absolute inset-0 flex items-center justify-center font-bold text-white pointer-events-none"
        style={{ fontFamily: FONT_DISPLAY, fontSize: size * 0.28 }}
      >
        {displayed}
      </span>

      {/* Optional label below — uses top-full to always sit below regardless of size */}
      {showLabel && size >= 80 && (
        <span
          className="absolute top-full mt-2 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
          style={{
            background: `${color}18`,
            color,
            border: `1px solid ${color}35`,
          }}
        >
          {getScoreLabel(score)}
        </span>
      )}
    </div>
  );
}
