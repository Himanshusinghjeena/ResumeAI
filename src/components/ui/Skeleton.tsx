interface SkeletonProps {
  width?: string | number;
  height?: number;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
  className?: string;
}

// ─── Base atom ───────────────────────────────────────────────
export function Skeleton({ width = '100%', height = 14, rounded = 'md', className = '' }: SkeletonProps) {
  const radiusMap = { sm: '4px', md: '6px', lg: '12px', full: '9999px' };
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius: radiusMap[rounded],
        flexShrink: 0,
      }}
    />
  );
}

// ─── Analysis history card (matches HistoryPage card layout) ──
export function SkeletonCard() {
  return (
    <div className="group relative flex items-center gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
      {/* Checkbox spacer (matches card structure) */}
      <div className="flex-shrink-0">
        <div className="w-4 h-4" />
      </div>

      {/* Score ring */}
      <Skeleton width={52} height={52} rounded="full" />

      {/* Info block */}
      <div className="min-w-0 flex-1">
        {/* Title row with badge */}
        <div className="flex items-center gap-2 flex-wrap">
          <Skeleton width="45%" height={16} />
          <Skeleton width={70} height={18} rounded="full" className="hidden sm:block" />
        </div>
        {/* Company */}
        <div className="flex items-center gap-1.5 mt-0.5">
          <div className="w-1.5 h-1.5 rounded-full bg-primary-400/20 flex-shrink-0" />
          <Skeleton width="30%" height={12} />
        </div>
        {/* Stats row: date pill · keywords · sections */}
        <div className="flex items-center gap-3 mt-2 text-xs text-white/30">
          <span className="flex items-center gap-1.5 bg-white/[0.04] px-2 py-0.5 rounded-md">
            <Skeleton width={55} height={22} rounded="sm" />
            <Skeleton width={50} height={10} />
          </span>
          <span className="w-1 h-1 rounded-full bg-white/15" />
          <span className="flex items-center gap-1">
            <Skeleton width={70} height={10} />
          </span>
          <span className="w-1 h-1 rounded-full bg-white/15" />
          <span className="flex items-center gap-1">
            <Skeleton width={55} height={10} />
          </span>
        </div>
      </div>

      {/* Actions (only badge hidden on small screens, like real card) */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span className="hidden sm:inline-block">
          <Skeleton width={68} height={28} rounded="lg" />
        </span>
        <div className="flex items-center gap-0.5">
          <Skeleton width={32} height={32} rounded="lg" />
          <Skeleton width={32} height={32} rounded="lg" />
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard stat card ──────────────────────────────────────
export function SkeletonStatCard() {
  return (
    <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
      {/* Icon wrapper */}
      <div className="w-9 h-9 rounded-xl bg-white/[0.05] flex items-center justify-center mb-4">
        <Skeleton width={16} height={16} rounded="sm" />
      </div>
      {/* Value */}
      <div className="mb-1">
        <Skeleton width="40%" height={24} />
      </div>
      {/* Label */}
      <Skeleton width="60%" height={12} />
    </div>
  );
}