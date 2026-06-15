import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Target, TrendingUp, Shield, Zap, BarChart3,
  ArrowRight, Sparkles, CheckCircle2, ChevronRight,
  Star, Upload, Clipboard, Award, Users, Menu, X,
} from 'lucide-react';
import useStore from '../store/useStore';
import { useSeo } from '../utils/seo';
import { ScoreRing } from './ui/ScoreRing';

function FloatOrb({ className, size = 'w-64 h-64', color = 'bg-primary-500/10', style }: { className?: string; size?: string; color?: string; style?: React.CSSProperties }) {
  return (
    <div className={`absolute ${size} ${color} rounded-full blur-[100px] animate-float pointer-events-none ${className || ''}`}
      style={{ animation: 'float 8s ease-in-out infinite', ...style }} />
  );
}

function HeroDemoCard() {
  const scores = [42, 68, 87];
  const [idx, setIdx] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const t = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setIdx(i => (i + 1) % scores.length);
        setAnimating(false);
      }, 400);
    }, 2800);
    return () => clearInterval(t);
  }, []);

  const score = scores[idx];
  const keywords = [
    { word: 'React', match: true },
    { word: 'TypeScript', match: true },
    { word: 'Node.js', match: idx >= 1 },
    { word: 'AWS', match: idx >= 2 },
    { word: 'Docker', match: idx >= 1 },
    { word: 'GraphQL', match: idx >= 2 },
  ];

  const suggestions = [
    idx >= 0 && 'Add more action verbs',
    idx >= 1 && 'Quantify achievements with metrics',
    idx >= 2 && 'Highlight cloud infrastructure experience',
  ].filter(Boolean);

  return (
    <div className="relative w-full max-w-sm mx-auto group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 via-purple-500/10 to-transparent blur-3xl rounded-3xl scale-110 pointer-events-none transition-opacity duration-700 group-hover:opacity-80" />
      <div className="relative rounded-2xl bg-slate-900/90 border border-white/[0.08] backdrop-blur-xl overflow-hidden shadow-2xl shadow-primary-500/10 transition-all duration-500 group-hover:shadow-primary-500/20 group-hover:border-white/[0.15]">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-white/[0.03]">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
          <div className="flex items-center gap-1.5 ml-3">
            <Sparkles className="w-3 h-3 text-primary-400" />
            <span className="text-[11px] text-white/25 font-mono">resume_analysis.ai</span>
          </div>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-5 mb-5">
            <div style={{ opacity: animating ? 0.3 : 1, transition: 'opacity 0.4s' }}>
              <ScoreRing score={score} size={100} showLabel />
            </div>
            <div className="flex-1">
              <p className="text-[11px] text-white/30 mb-1 font-medium uppercase tracking-wider">ATS Score</p>
              <div
                className="text-4xl font-bold text-white"
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  opacity: animating ? 0 : 1,
                  transform: animating ? 'translateY(8px)' : 'translateY(0)',
                  transition: 'opacity 0.4s, transform 0.4s'
                }}
              >
                {score}<span className="text-lg text-white/25">/100</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${score >= 80 ? 'bg-accent-500' : score >= 60 ? 'bg-warning-500' : 'bg-danger-500'}`} />
                <span className={`text-xs font-medium ${score >= 80 ? 'text-accent-400' : score >= 60 ? 'text-warning-500' : 'text-danger-500'}`}>
                  {idx === 0 ? 'Needs improvement' : idx === 1 ? 'Getting better' : 'Strong match'}
                </span>
              </div>
            </div>
          </div>
          <div className="mb-4 ">
            <p className="text-[11px] text-white/25 mb-2 font-medium mt-10">Keywords matched</p>
            <div className="flex flex-wrap gap-1.5">
              {keywords.map(k => (
                <span
                  key={k.word}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium transition-all duration-700"
                  style={{
                    background: k.match ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.04)',
                    color: k.match ? '#4ade80' : 'rgba(255,255,255,0.25)',
                    border: `1px solid ${k.match ? 'rgba(34,197,94,0.22)' : 'rgba(255,255,255,0.06)'}`,
                  }}
                >
                  {k.match && <CheckCircle2 className="w-2.5 h-2.5 inline mr-1 -mt-0.5" />}
                  {k.word}
                </span>
              ))}
            </div>
          </div>
          <div className="mb-4 p-3 rounded-xl bg-amber-500/[0.06] border border-amber-500/10">
            <p className="text-[11px] text-amber-400/70 mb-2 font-medium">Suggestions</p>
            <div className="space-y-1.5">
              {suggestions.map((s, i) => (
                <div key={i} className="flex items-start gap-2 text-[11px] text-amber-300/60">
                  <div className="w-1 h-1 rounded-full bg-amber-400/40 mt-1.5 flex-shrink-0" />
                  {s}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs text-white/25 mb-1.5">
              <span>Overall match</span>
              <span className="font-semibold" style={{ color: score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444' }}>{score}%</span>
            </div>
            <div className="h-2 bg-white/8 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${score}%`,
                  background: `linear-gradient(90deg, ${score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444'}, ${score >= 80 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171'})`,
                  transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
                }}
              />
            </div>
          </div>
        </div>
        <div className="px-5 pb-4 flex items-center gap-1.5">
          {scores.map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-500"
              style={{
                width: i === idx ? 20 : 6,
                height: 6,
                background: i === idx ? '#6366f1' : 'rgba(255,255,255,0.12)',
              }}
            />
          ))}
          <span className="text-[11px] text-white/15 ml-auto">Live demo · cycling scores</span>
        </div>
      </div>
    </div>
  );
}

function AnimateIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: delay / 1000, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useSeo({
    title: undefined,
    description: 'Upload your resume, paste a job description, and get an instant ATS compatibility score with AI-powered improvement suggestions.',
  });

  const features = [
    {
      icon: <Upload className="w-5 h-5" />,
      title: 'Smart resume parsing',
      desc: 'Upload PDF or DOCX. Every section, bullet point, and skill is extracted and understood by our AI.',
      color: 'text-primary-400', bg: 'bg-primary-500/10', border: 'border-primary-500/20',
      gradient: 'from-primary-500/10 via-transparent to-transparent',
    },
    {
      icon: <Target className="w-5 h-5" />,
      title: 'ATS score (0–100)',
      desc: 'Precise compatibility score based on keyword density, formatting, content quality, and section structure.',
      color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20',
      gradient: 'from-purple-500/10 via-transparent to-transparent',
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: 'AI-powered suggestions',
      desc: 'Actionable rewrites for every weak section — not generic tips, specific improvements you can apply.',
      color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20',
      gradient: 'from-pink-500/10 via-transparent to-transparent',
    },
    {
      icon: <BarChart3 className="w-5 h-5" />,
      title: 'Skills gap analysis',
      desc: 'See exactly which skills the job requires that your resume is missing, with prioritization.',
      color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20',
      gradient: 'from-cyan-500/10 via-transparent to-transparent',
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: 'Live resume editor',
      desc: 'Edit your resume with real-time AI hints. Your ATS score updates as you type each word.',
      color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20',
      gradient: 'from-amber-500/10 via-transparent to-transparent',
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      title: 'Progress tracking',
      desc: 'Every analysis is saved. Watch your ATS score climb over time with beautiful charts.',
      color: 'text-accent-400', bg: 'bg-accent-500/10', border: 'border-accent-500/20',
      gradient: 'from-accent-500/10 via-transparent to-transparent',
    },
  ];

  const steps = [
    { icon: <Upload className="w-5 h-5" />, step: '01', title: 'Upload your resume', desc: 'PDF or DOCX — drag & drop or click to browse. We extract every detail.' },
    { icon: <Clipboard className="w-5 h-5" />, step: '02', title: 'Paste the job description', desc: 'Copy from LinkedIn, Naukri, Indeed, or any job portal.' },
    { icon: <Award className="w-5 h-5" />, step: '03', title: 'Get your ATS score', desc: 'Instant analysis showing keywords, gaps, section scores, and AI feedback.' },
    { icon: <Sparkles className="w-5 h-5" />, step: '04', title: 'Edit & improve', desc: 'Use the AI editor to rewrite your resume and watch your score rise.' },
  ];

  const testimonials = [
    { name: 'Priya Sharma', role: 'Software Engineer at Flipkart', avatar: 'PS', color: 'bg-purple-500/20 text-purple-300', gradient: 'from-purple-500/5', text: 'My score went from 41 to 89 after following the suggestions. Got a callback from Flipkart within a week. The keyword matching is incredibly accurate.', stars: 5 },
    { name: 'Rahul Mehta', role: 'Data Analyst at Zomato', avatar: 'RM', color: 'bg-primary-500/20 text-primary-300', gradient: 'from-primary-500/5', text: 'I finally understand why my resume was being rejected by ATS. The detailed breakdown showed me exactly what I was missing. Landed my dream role in 3 weeks.', stars: 5 },
    { name: 'Aisha Khan', role: 'Product Manager at Paytm', avatar: 'AK', color: 'bg-pink-500/20 text-pink-300', gradient: 'from-pink-500/5', text: 'Used it for 3 applications and landed 2 interviews. The AI suggestions are actually useful, not generic. The resume editor is a game changer.', stars: 5 },
  ];

  const plans = [
    { name: 'Free', price: '₹0', period: 'forever', desc: 'Get started and see your score', features: ['3 analyses per month', 'ATS score & keyword report', 'Basic improvement tips', 'PDF export'], cta: 'Get started free', highlighted: false },
    { name: 'Pro', price: '₹499', period: 'per month', desc: 'For serious job seekers', features: ['Unlimited analyses', 'AI resume editor with live score', 'Skills gap analysis', 'Interview question predictor', 'Progress tracking charts', 'Priority support'], cta: 'Start Pro — ₹499/mo', highlighted: true },
    { name: 'Team', price: '₹1,499', period: 'per month', desc: 'For placement cells & coaches', features: ['Everything in Pro', 'Up to 10 team members', 'Bulk resume analysis', 'Admin dashboard', 'Custom branding'], cta: 'Contact us', highlighted: false },
  ];

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden relative">
      {/* Skip to main content — accessibility */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary-600 focus:text-white focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400">
        Skip to main content
      </a>
      <div className="fixed inset-0 opacity-[0.03] pointer-events-none z-0"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`
        }}
      />
      <FloatOrb className="top-0 left-0" size="w-[600px] h-[600px]" color="bg-primary-600/8" />
      <FloatOrb className="top-1/3 right-0" size="w-[400px] h-[400px]" color="bg-purple-600/8" style={{ animationDelay: '2s' }} />
      <FloatOrb className="bottom-0 left-1/3" size="w-[500px] h-[500px]" color="bg-accent-500/5" style={{ animationDelay: '4s' }} />

      <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-600/20">
              <FileText className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>ResumeAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/50">
            {['Features', 'How it works', 'Pricing'].map(item => (
              <button key={item} onClick={() => scrollTo(item.toLowerCase().replace(/\s+/g, '-'))} className="hover:text-white transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-px after:bg-primary-400 after:transition-all hover:after:w-full">{item}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-lg text-sm font-medium transition-all shadow-lg shadow-primary-600/20">Dashboard <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" /></button>
            ) : (
              <>
                <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="md:hidden p-2 text-white/50 hover:text-white transition-colors" aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}>
                  {mobileNavOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
                </button>
                <div className="hidden md:flex items-center gap-3">
                  <button onClick={() => navigate('/login')} className="px-4 py-2 text-sm text-white/60 hover:text-white transition-colors font-medium">Sign in</button>
                  <button onClick={() => navigate('/register')} className="px-5 py-2 bg-primary-600 hover:bg-primary-500 rounded-lg text-sm font-medium transition-all shadow-lg shadow-primary-600/20 hover:scale-[1.02] active:scale-[0.98]">Get started free</button>
                </div>
              </>
            )}
          </div>
        </div>
        <AnimatePresence>
          {mobileNavOpen && !isAuthenticated && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
              className="md:hidden border-t border-white/[0.06] bg-slate-900/95 backdrop-blur-xl overflow-hidden"
            >
              <div className="px-6 py-4 space-y-3">
                {['Features', 'How it works', 'Pricing'].map(item => (
                  <button key={item} onClick={() => scrollTo(item.toLowerCase().replace(/\s+/g, '-'))} className="block w-full text-left py-2 text-sm text-white/60 hover:text-white transition-colors">{item}</button>
                ))}
                <div className="pt-3 border-t border-white/[0.06] space-y-2">
                  <button onClick={() => navigate('/login')} className="w-full py-2.5 text-sm text-white/60 hover:text-white border border-white/10 rounded-lg transition-colors">Sign in</button>
                  <button onClick={() => navigate('/register')} className="w-full py-2.5 bg-primary-600 hover:bg-primary-500 rounded-lg text-sm font-medium transition-colors">Get started free</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main id="main-content">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-12 md:pt-24 md:pb-20 lg:pt-32 lg:pb-28">
        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }} className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary-500/30 bg-primary-500/10 text-primary-300 text-xs font-medium mb-6 lg:mb-8 hover:bg-primary-500/15 transition-colors mx-auto lg:mx-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              AI-powered ATS optimization
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="text-display-sm lg:text-display-md mb-6 leading-[1.1]" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800 }}>
              Stop getting rejected
              <span className="block gradient-text">by ATS filters.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="text-body-lg text-white/55 mb-8 lg:mb-10 max-w-lg leading-relaxed mx-auto lg:mx-0">
              Upload your resume, paste any job description, and get an instant score with exactly what to fix — so your resume reaches a human, not the rejection pile.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="flex flex-col sm:flex-row gap-3 mb-10 lg:mb-12 justify-center lg:justify-start">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate(isAuthenticated ? '/analyze' : '/register')} className="group flex items-center justify-center gap-2 px-7 py-3.5 bg-primary-600 hover:bg-primary-500 rounded-xl font-semibold text-base transition-all shadow-xl shadow-primary-600/30 hover:shadow-primary-500/40">
                Analyze my resume — free
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => scrollTo('how-it-works')} className="flex items-center justify-center gap-2 px-7 py-3.5 bg-white/[0.05] hover:bg-white/10 border border-white/[0.08] rounded-xl font-medium text-sm text-white/70 hover:text-white transition-all">
                See how it works
              </motion.button>
            </motion.div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.5 }} className="flex items-center gap-4 justify-center lg:justify-start">
              <div className="flex -space-x-2">
                {['PS', 'RM', 'AK', 'VJ'].map((init, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.08 }} whileHover={{ scale: 1.15, borderColor: 'rgba(99,102,241,0.5)' }} className="w-8 h-8 rounded-full border-2 border-slate-950 bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-[10px] font-bold transition-colors">{init}</motion.div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5 mb-0.5">{[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />)}</div>
                <p className="text-xs text-white/40">Trusted by <span className="text-white/60 font-medium">2,400+ job seekers</span></p>
              </div>
            </motion.div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }} className="flex justify-center" aria-hidden="true">
            <HeroDemoCard />
          </motion.div>
        </div>
        </div>

      <AnimateIn>
        <div className="border-y border-white/[0.05] py-8 bg-white/[0.015]">
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-center text-[11px] text-white/20 uppercase tracking-[0.15em] mb-6 font-medium">Optimized for roles at</p>
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14">
              {['Google', 'Amazon', 'Flipkart', 'Infosys', 'TCS', 'Zomato', 'Paytm', 'Microsoft'].map((co, i) => (
                <span key={co} className="text-sm font-semibold text-white/15 hover:text-white/40 transition-all duration-300 cursor-default hover:scale-110" style={{ transitionDelay: `${i * 50}ms` }}>{co}</span>
              ))}
            </div>
          </div>
        </div>
      </AnimateIn>

      <section id="features" className="max-w-7xl mx-auto px-6 py-16 md:py-24 lg:py-28">
        <AnimateIn>
          <div className="text-center mb-16">
            <p className="text-label-xs text-primary-400 mb-3">Features</p>
            <h2 className="text-heading-xl mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Everything you need to get past ATS</h2>
            <p className="text-white/45 text-body-lg max-w-xl mx-auto">Built specifically for the Indian job market — understands JD formats from Naukri, LinkedIn, and direct company portals.</p>
          </div>
        </AnimateIn>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {features.map((f, i) => (
            <AnimateIn key={i} delay={i * 80}>
              <motion.div whileHover={{ y: -4, scale: 1.02 }} transition={{ duration: 0.25, ease: 'easeOut' }} className="group relative p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/20 hover:bg-white/[0.06] transition-colors duration-300 hover:shadow-xl hover:shadow-black/20">
                <motion.div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
                <motion.div whileHover={{ rotate: [0, -10, 10, -5, 0], transition: { duration: 0.4 } }} className={`relative w-10 h-10 rounded-xl ${f.bg} border ${f.border} flex items-center justify-center ${f.color} mb-5`}>{f.icon}</motion.div>
                <h3 className="relative text-heading-sm text-white mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{f.title}</h3>
                <p className="relative text-sm text-white/45 leading-relaxed group-hover:text-white/55 transition-colors">{f.desc}</p>
              </motion.div>
            </AnimateIn>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-white/[0.015] border-y border-white/[0.05] py-16 md:py-24 lg:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <AnimateIn>
            <div className="text-center mb-16">
              <p className="text-label-xs text-primary-400 mb-3">How it works</p>
              <h2 className="text-heading-xl mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>From upload to offer in 4 steps</h2>
            </div>
          </AnimateIn>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {steps.map((s, i) => (
              <AnimateIn key={i} delay={i * 120}>
                <motion.div whileHover={{ y: -4, scale: 1.02 }} transition={{ duration: 0.25, ease: 'easeOut' }} className="relative group">
                  {i < steps.length - 1 && (<div className="hidden lg:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-white/10 to-transparent z-0 -translate-y-px" />)}
                  <div className="relative z-10 p-6 rounded-2xl bg-slate-900/60 border border-white/[0.06] hover:border-white/15 transition-all duration-300">
                    <div className="flex items-center gap-3 mb-4">
                      <motion.div whileHover={{ rotate: [0, -5, 5, 0], transition: { duration: 0.3 } }} className="w-10 h-10 rounded-xl bg-primary-600/15 border border-primary-500/20 flex items-center justify-center text-primary-400">{s.icon}</motion.div>
                      <span className="text-label-xs text-white/20">Step {s.step}</span>
                    </div>
                    <h3 className="text-base font-semibold text-white mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{s.title}</h3>
                    <p className="text-sm text-white/40 leading-relaxed group-hover:text-white/50 transition-colors">{s.desc}</p>
                  </div>
                </motion.div>
              </AnimateIn>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16 md:py-24 lg:py-28">
        <AnimateIn>
          <div className="text-center mb-12 lg:mb-16">
            <p className="text-label-xs text-primary-400 mb-3">Testimonials</p>
            <h2 className="text-heading-xl" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Real results from real people</h2>
          </div>
        </AnimateIn>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {testimonials.map((t, i) => (
            <AnimateIn key={i} delay={i * 100}>
              <motion.div whileHover={{ y: -4, scale: 1.02 }} transition={{ duration: 0.25, ease: 'easeOut' }} className="group relative p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-white/15 transition-colors duration-300">
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${t.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
                <div className="relative">
                  <div className="text-3xl text-primary-400/20 font-serif leading-none mb-2">"</div>
                  <div className="flex items-center gap-1 mb-4">{[...Array(t.stars)].map((_, j) => (<Star key={j} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />))}</div>
                  <p className="text-sm text-white/65 leading-relaxed mb-5 italic">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full ${t.color} flex items-center justify-center text-xs font-bold`}>{t.avatar}</div>
                    <div><p className="text-sm font-medium text-white">{t.name}</p><p className="text-xs text-white/35">{t.role}</p></div>
                  </div>
                </div>
              </motion.div>
            </AnimateIn>
          ))}
        </div>
      </section>

      <section id="pricing" className="bg-white/[0.015] border-y border-white/[0.05] py-16 md:py-24 lg:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <AnimateIn>
            <div className="text-center mb-16">
              <p className="text-label-xs text-primary-400 mb-3">Pricing</p>
              <h2 className="text-heading-xl mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Simple, transparent pricing</h2>
              <p className="text-white/45 max-w-md mx-auto text-sm">Start free. Upgrade when you're ready. No hidden fees.</p>
            </div>
          </AnimateIn>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-5 max-w-5xl mx-auto items-start">
            {plans.map((plan, i) => (
              <AnimateIn key={i} delay={i * 100}>
                <motion.div whileHover={{ y: -6, scale: 1.02 }} transition={{ duration: 0.25, ease: 'easeOut' }} className={`relative p-7 rounded-2xl border transition-colors duration-300 ${plan.highlighted ? 'bg-primary-600/10 border-primary-500/40 shadow-2xl shadow-primary-500/15' : 'bg-white/[0.03] border-white/[0.07] hover:border-white/15'}`}>
                  {plan.highlighted && (<div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-600 rounded-full text-xs font-semibold text-white shadow-lg shadow-primary-600/30">Most popular</div>)}
                  <div className="mb-6">
                    <h3 className="text-base font-semibold text-white mb-1" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{plan.name}</h3>
                    <p className="text-xs text-white/40 mb-4">{plan.desc}</p>
                    <div className="flex items-baseline gap-1"><span className="text-3xl font-bold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{plan.price}</span><span className="text-sm text-white/35">/{plan.period}</span></div>
                  </div>
                  <div className="space-y-2.5 mb-8">{plan.features.map((f, j) => (<div key={j} className="flex items-start gap-2.5"><CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${plan.highlighted ? 'text-primary-400' : 'text-accent-500'}`} /><span className="text-sm text-white/60">{f}</span></div>))}</div>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate(isAuthenticated ? '/dashboard' : '/register')} className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-colors ${plan.highlighted ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/25' : 'bg-white/[0.05] hover:bg-white/10 border border-white/10 text-white/70 hover:text-white'}`}>{plan.cta}</motion.button>
                </motion.div>
              </AnimateIn>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-16 md:py-24 lg:py-28 text-center">
        <AnimateIn>
          <div className="relative p-8 md:p-12 rounded-3xl bg-gradient-to-b from-primary-900/40 to-purple-900/30 border border-primary-500/20 overflow-hidden group">
            <div className="absolute inset-0 bg-primary-600/8 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative">
              <div className="w-12 h-12 bg-primary-500/15 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-primary-500/20"><Sparkles className="w-6 h-6 text-primary-400" aria-hidden="true" /></div>
              <h2 className="text-heading-xl mb-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Your dream job is one optimized resume away</h2>
              <p className="text-white/45 mb-6 md:mb-8 text-sm leading-relaxed max-w-md mx-auto">Join 2,400+ job seekers who improved their ATS score and started getting callbacks.</p>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate(isAuthenticated ? '/analyze' : '/register')} className="group inline-flex items-center gap-2 px-8 py-3.5 bg-primary-600 hover:bg-primary-500 rounded-xl font-semibold text-base transition-all shadow-xl shadow-primary-600/30">
                Start for free — no card needed
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </AnimateIn>
      </section>
      </main>

      <footer className="border-t border-white/[0.05] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center"><FileText className="w-3.5 h-3.5 text-white" /></div>
            <span className="font-bold text-sm" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>ResumeAI</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-white/25">
            <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" aria-hidden="true" /> Secure & private</span>
            <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" aria-hidden="true" /> 2,400+ users</span>
            <span className="hidden sm:flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" aria-hidden="true" /> Avg score: +34 pts</span>
          </div>
          <p className="text-xs text-white/20">© 2026 ResumeAI</p>
        </div>
      </footer>
    </div>
  );
}
