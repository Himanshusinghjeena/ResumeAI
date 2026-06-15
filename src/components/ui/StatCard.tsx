/**
 * StatCard.tsx
 * Single canonical StatCard — replaces duplicate definitions in Dashboard.tsx and HistoryPage.tsx.
 */

import type { ReactNode } from "react";
import { FONT_DISPLAY } from "@/utils/constants";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}

export function StatCard({ icon, label, value, sub, color }: StatCardProps) {
  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.13] transition-colors">
      <div className={`w-8 sm:w-9 h-8 sm:h-9 rounded-xl flex items-center justify-center mb-3 sm:mb-4 ${color}`}>
        {icon}
      </div>
      <p
        className="text-xl sm:text-2xl font-bold text-white mb-1"
        style={{ fontFamily: FONT_DISPLAY, letterSpacing: "-0.02em" }}
      >
        {value}
      </p>
      <p className="text-xs text-white/35 font-medium">{label}</p>
      {sub && <p className="text-xs text-white/25 mt-0.5">{sub}</p>}
    </div>
  );
}
