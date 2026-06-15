import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, TrendingUp, Target,
  BarChart3, History, Trash2,
  ChevronRight, Award, Crown
} from 'lucide-react';
import useStore from '../store/useStore';
import {
  Area, AreaChart, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts';
import { EmptyState } from '@/components/ui/ErrorState';
import { StatCard } from '@/components/ui/StatCard';
import { SkeletonStatCard, Skeleton } from '@/components/ui/Skeleton';
import { HamburgerButton } from '@/components/ui/HamburgerButton';
import { FONT_DISPLAY } from '@/utils/constants';
import { getScoreLabel, getScoreBadgeStyle } from '@/utils/score';
import AppLayout from './layout/AppLayout';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { useSeo } from '@/utils/seo';

// ── Main ─────────────────────────────────────────────────────
export default function Dashboard() {
  useSeo({ title: 'Dashboard', description: 'View your resume analyses, track your ATS score progress, and start new analyses.' });
  const {
    user, analysisHistory, isHistoryLoading,
    clearCurrent, deleteFromHistory, loadAnalysis,
    historyCount,
  } = useStore();
  const navigate = useNavigate();

  const handleNewAnalysis = () => {
    clearCurrent();
    navigate('/analyze');
  };

  // Chart data — oldest first
  const chartData = [...analysisHistory]
    .reverse()
    .slice(-12)
    .map((a, idx) => ({
      name: `#${idx + 1}`,
      score: a.atsScore,
      date: new Date(a.date || a.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      jobTitle: a.jobTitle?.substring(0, 22) ?? 'Untitled',
    }));

  const avgScore = analysisHistory.length > 0
    ? Math.round(analysisHistory.reduce((s, a) => s + a.atsScore, 0) / analysisHistory.length)
    : 0;
  const bestScore = analysisHistory.length > 0
    ? Math.max(...analysisHistory.map(a => a.atsScore))
    : 0;
  const latestScore = analysisHistory[0]?.atsScore ?? 0;
  const prevScore = analysisHistory[1]?.atsScore ?? null;
  const scoreDelta = prevScore !== null ? latestScore - prevScore : null;


  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const { setSidebarOpen } = useStore();

  // ── Render ─────────────────────────────────────────────────
  return (
    <AppLayout historyCount={historyCount}>

        {/* Top bar */}          <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-slate-950/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
                <HamburgerButton onClick={() => setSidebarOpen(true)} />

            <div>
              <h1 className="text-base font-semibold text-white" style={{ fontFamily: FONT_DISPLAY }}>
                Overview
              </h1>
              <p className="text-xs text-white/30 hidden sm:block">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Plan badge */}
            <button
              onClick={() => navigate('/subscription')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                user?.plan === 'pro'
                  ? 'bg-primary-600/10 border-primary-500/25 text-primary-400'
                  : user?.plan === 'team'
                    ? 'bg-purple-600/10 border-purple-500/25 text-purple-400'
                    : 'bg-white/5 border-white/10 text-white/40 hover:border-primary-500/30 hover:text-primary-400'
              }`}
            >
              <Crown className={`w-3 h-3 ${user?.plan === 'free' ? 'opacity-50' : ''}`} />
              <span className="capitalize">{user?.plan || 'free'}</span>
            </button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNewAnalysis}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-xl text-white text-sm font-medium transition-colors shadow-lg shadow-primary-600/20"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New analysis</span>
              <span className="sm:hidden">New</span>
            </motion.button>
          </div>
        </header>

        {/* Page body */}
        <div className="p-4 sm:p-6 w-full">

          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="mb-8"
          >              <h2 className="text-xl md:text-2xl font-bold text-white mb-1" style={{ fontFamily: FONT_DISPLAY }}>
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h2>
            <p className="text-xs sm:text-sm text-white/35">
              {isHistoryLoading
                ? 'Loading your analyses...'
                : analysisHistory.length === 0
                  ? 'Run your first analysis to get started.'
                  : `You have ${analysisHistory.length} past ${analysisHistory.length === 1 ? 'analysis' : 'analyses'}.`}
            </p>
          </motion.div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {isHistoryLoading ? (
              <>
                {[1, 2, 3, 4].map(i => <SkeletonStatCard key={i} />)}
              </>
            ) : (
              <>
                <StatCard
                  icon={<BarChart3 className="w-4 h-4" />}
                  label="Total analyses"
                  value={analysisHistory.length}
                  color="bg-primary-500/10 text-primary-400"
                />
                <StatCard
                  icon={<Target className="w-4 h-4" />}
                  label="Latest score"
                  value={latestScore || '—'}
                  sub={latestScore ? getScoreLabel(latestScore) : undefined}
                  color={latestScore >= 80 ? 'bg-accent-500/10 text-accent-400' : latestScore >= 60 ? 'bg-warning-500/10 text-warning-500' : 'bg-white/5 text-white/30'}
                />
                <StatCard
                  icon={<Award className="w-4 h-4" />}
                  label="Best score"
                  value={bestScore || '—'}
                  sub={bestScore ? getScoreLabel(bestScore) : undefined}
                  color="bg-purple-500/10 text-purple-400"
                />
                <StatCard
                  icon={<TrendingUp className="w-4 h-4" />}
                  label="Avg score"
                  value={avgScore || '—'}
                  sub={scoreDelta !== null
                    ? `${scoreDelta >= 0 ? '+' : ''}${scoreDelta} from last`
                    : undefined}
                  color="bg-cyan-500/10 text-cyan-400"
                />
              </>
            )}
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">              {[
                {
                  icon: <Plus className="w-5 h-5" />,
                  title: 'New analysis',
                  desc: 'Upload resume & paste a JD',
                  color: 'text-primary-400',
                  bg: 'bg-primary-500/8 border-primary-500/15 hover:border-primary-500/35',
                  action: handleNewAnalysis,
                },
                {
                  icon: <History className="w-5 h-5" />,
                  title: 'View history',
                  desc: 'Browse all past analyses',
                  color: 'text-amber-400',
                  bg: 'bg-amber-500/8 border-amber-500/15 hover:border-amber-500/35',
                  action: () => navigate('/history'),
                },
              ].map((item, i) => (
                <motion.button
                  key={i}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={item.action}
                  className={`group p-5 rounded-2xl border text-left transition-colors duration-200 ${item.bg}`}
                >
                  <div className={`${item.color} mb-3 group-hover:scale-110 transition-transform duration-200`}>
                    {item.icon}
                  </div>
                  <p className="text-sm font-semibold text-white mb-1"
                    style={{ fontFamily: FONT_DISPLAY }}>
                    {item.title}
                  </p>
                  <p className="text-xs text-white/35 leading-relaxed">{item.desc}</p>
                </motion.button>
              ))}
          </div>

          {/* Chart + Recent analyses — side by side */}
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 sm:gap-6 mb-8">

            {/* Chart — takes 3 cols */}
            <div className={`xl:col-span-3 p-4 sm:p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex flex-col ${chartData.length < 2 ? 'items-center justify-center min-h-[200px] sm:min-h-[260px]' : ''}`}>
              {chartData.length < 2 ? (
                <div className="text-center">
                  <p className="text-sm font-semibold text-white mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Score progress</p>
                  <p className="text-xs text-white/30">Run at least 2 analyses to see your trend.</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-sm font-semibold text-white" style={{ fontFamily: FONT_DISPLAY }}>
                        Score progress
                      </h3>
                      <p className="text-xs text-white/30 mt-0.5">Last {chartData.length} analyses</p>
                    </div>
                    {scoreDelta !== null && (
                      <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg ${
                        scoreDelta >= 0
                          ? 'bg-accent-500/10 text-accent-400 border border-accent-500/20'
                          : 'bg-danger-500/10 text-danger-400 border border-danger-500/20'
                      }`}>
                        {scoreDelta >= 0 ? '↑' : '↓'} {Math.abs(scoreDelta)} pts
                      </span>
                    )}
                  </div>
                  <div className="h-52 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                        <defs>
                          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                            <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.15)" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis domain={[0, 100]} stroke="rgba(255,255,255,0.15)" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{
                            background: 'rgba(15,23,42,0.95)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '10px',
                            color: 'white',
                            fontSize: 12,
                            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                          }}
                          formatter={(value) => [`${value} / 100`, 'ATS Score']}
                          labelFormatter={(label) => {
                            const d = chartData.find(x => x.name === label);
                            return d ? `${d.date} — ${d.jobTitle}` : label;
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="score"
                          stroke="#6366f1"
                          strokeWidth={2}
                          fill="url(#scoreGrad)"
                          dot={{ fill: '#6366f1', r: 3, strokeWidth: 0 }}
                          activeDot={{ r: 5, fill: '#818cf8' }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </div>

            {/* Recent analyses — takes 2 cols */}
          <div className="xl:col-span-2 rounded-2xl bg-white/[0.03] border border-white/[0.07] flex flex-col">
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/[0.07]">
              <h3 className="text-sm font-semibold text-white" style={{ fontFamily: FONT_DISPLAY }}>
                Recent analyses
              </h3>
              {analysisHistory.length > 5 && (
                <button
                  onClick={() => navigate('/history')}
                  className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors font-medium"
                >
                  View all <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isHistoryLoading ? (
              <div className="divide-y divide-white/[0.05]">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3 sm:py-4">
                    <Skeleton width={48} height={48} rounded="lg" />
                    <div className="min-w-0 flex-1">
                      <Skeleton width="55%" height={14} />
                      <div className="mt-1.5"><Skeleton width="35%" height={10} /></div>
                    </div>
                    <Skeleton width={64} height={28} rounded="lg" className="hidden sm:block" />
                  </div>
                ))}
              </div>
            ) : analysisHistory.length === 0 ? (
              <EmptyState variant="no-analyses" onAction={handleNewAnalysis} />
            ) : (
              <div className="divide-y divide-white/[0.05] overflow-y-auto flex-1">
                {analysisHistory.slice(0, 6).map((a, idx) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    whileHover={{ x: 4 }}
                    className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3 sm:py-4 hover:bg-white/[0.03] transition-colors group cursor-pointer"
                    onClick={() => { loadAnalysis(a.id); navigate('/results'); }}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm border flex-shrink-0 ${getScoreBadgeStyle(a.atsScore)}`}
                      style={{ fontFamily: FONT_DISPLAY }}>
                      {a.atsScore}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">
                        {a.jobTitle || 'Untitled role'}
                      </p>
                      <p className="text-xs text-white/30 mt-0.5">
                        {a.company && `${a.company} · `}
                        {new Date(a.date || a.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className={`hidden sm:inline-block px-2.5 py-1 rounded-lg text-xs font-medium ${getScoreBadgeStyle(a.atsScore)}`}>
                        {getScoreLabel(a.atsScore)}
                      </span>

                      <ChevronRight className="w-4 h-4 text-white/15 group-hover:text-white/40 transition-colors" />

                      <button
                        onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(a.id); }}
                        className="p-1.5 text-white/15 hover:text-danger-400 transition-colors opacity-0 group-hover:opacity-100 rounded-lg hover:bg-danger-500/10"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          </div>{/* end grid */}

          {/* Bottom spacer */}
          <div className="h-12" />
        </div>

        <ConfirmDialog
          open={!!confirmDeleteId}
          title="Delete analysis?"
          message="This will permanently remove this analysis from your history. This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
          onConfirm={() => { if (confirmDeleteId) { deleteFromHistory(confirmDeleteId); setConfirmDeleteId(null); } }}
          onCancel={() => setConfirmDeleteId(null)}
        />
    </AppLayout>
  );
} 