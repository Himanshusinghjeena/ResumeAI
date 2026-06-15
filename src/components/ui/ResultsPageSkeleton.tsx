import { Skeleton } from "./Skeleton";

/**
 * Loading skeleton that matches the actual ResultsPage layout.
 * Shown while analysis data is being loaded or transitioned.
 */
export function ResultsPageSkeleton() {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ── Top bar skeleton ─────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-slate-950/90 backdrop-blur-xl px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Skeleton width={36} height={36} rounded="lg" />
          <div className="space-y-1.5">
            <Skeleton width={160} height={16} />
            <Skeleton width={120} height={11} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton width={60} height={32} rounded="lg" />
          <Skeleton width={60} height={32} rounded="lg" />
          <Skeleton width={60} height={32} rounded="lg" />
          <Skeleton width={90} height={32} rounded="lg" />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* ── Hero section: score ring + job info + section scores ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
          {/* Score ring card */}
          <div className="lg:col-span-1 flex flex-col items-center justify-center p-8 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
            <Skeleton width={140} height={140} rounded="full" />
            <Skeleton width={160} height={11} rounded="md" className="mt-4" />
          </div>

          {/* Job info + mini stats */}
          <div className="lg:col-span-2 space-y-4">
            {/* Job title card */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <Skeleton width="60%" height={24} />
                  <Skeleton width="40%" height={12} />
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="text-center space-y-1">
                      <Skeleton width={36} height={20} />
                      <Skeleton width={48} height={10} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Section scores card */}
            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
              <div className="flex items-center justify-between mb-4">
                <Skeleton width={100} height={11} />
                <Skeleton width={60} height={10} />
              </div>
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton width={80} height={12} />
                    <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
                      <Skeleton width={`${50 + i * 10}%`} height={8} rounded="full" />
                    </div>
                    <Skeleton width={28} height={12} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Tab bar skeleton ───────────────────────────── */}
        <div className="flex items-center gap-1 p-1 bg-white/[0.04] rounded-xl border border-white/[0.07] mb-4 sm:mb-6 overflow-x-auto">
          {[80, 100, 100, 85, 80, 80, 95, 110].map((w, i) => (
            <Skeleton key={i} width={w} height={36} rounded="lg" />
          ))}
        </div>

        {/* ── Tab content skeleton (overview cards) ──────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Quick wins card */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton width={28} height={28} rounded="lg" />
              <Skeleton width={90} height={14} />
            </div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] space-y-2">
                <Skeleton width="85%" height={11} />
                <Skeleton width="60%" height={10} />
              </div>
            ))}
          </div>

          {/* Missing keywords card */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton width={28} height={28} rounded="lg" />
              <Skeleton width={130} height={14} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} width={60 + (i % 3) * 15} height={26} rounded="full" />
              ))}
            </div>
          </div>

          {/* Matched keywords card (full width) */}
          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <Skeleton width={28} height={28} rounded="lg" />
              <Skeleton width={160} height={14} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} width={55 + (i % 4) * 12} height={26} rounded="full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
