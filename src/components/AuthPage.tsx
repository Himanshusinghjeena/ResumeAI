import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Mail, Lock, User, Eye, EyeOff, ArrowLeft, Loader2, CheckCircle2, Sparkles, Shield, Zap, Target } from 'lucide-react';
import useStore from '../store/useStore';
import { toast } from '@/components/ui/Toast';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FieldError } from '@/components/ui/FieldError';

interface AuthPageProps {
  mode: 'login' | 'register';
}

import { useSeo } from '@/utils/seo';

export default function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const { login, register } = useStore();

  useSeo({
    title: mode === 'login' ? 'Sign In' : 'Create Account',
    description: mode === 'login' ? 'Sign in to your ResumeAI account to access your analyses.' : 'Create a free ResumeAI account to start optimizing your resume.',
  });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validationRules = {
    ...(mode === 'register' ? { name: { required: true, minLength: 2 } } : {}),
    email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMessage: 'Please enter a valid email address' },
    password: { required: true, minLength: 6 },
  };

  const { errors, handleBlur, getFieldError, hasError, isShaking, validateAll } = useFormValidation(validationRules);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const values: Record<string, string> = { email, password };
    if (mode === 'register') values.name = name;

    if (!validateAll(values)) return;

    setLoading(true);

    if (mode === 'login') {
      const result = await login(email, password);
      if (!result.success) {
        toast.error(result.message || 'Invalid email or password. Please try again.');
      }
    } else {
      const result = await register(name, email, password);
      if (result.success) {
        toast.success('Account created! Check your email to verify.');
      } else {
        toast.error(result.message || 'This email is already registered. Try signing in instead.');
      }
    }

    setLoading(false);
  };

  const features = [
    { icon: <Target className="w-5 h-5" />, text: 'ATS Score Analysis', desc: 'Get accurate scoring' },
    { icon: <Sparkles className="w-5 h-5" />, text: 'AI Suggestions', desc: 'Smart improvements' },
    { icon: <Zap className="w-5 h-5" />, text: 'Instant Results', desc: 'Real-time analysis' },
    { icon: <Shield className="w-5 h-5" />, text: 'Secure & Private', desc: 'Your data is safe' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-primary-950 to-slate-950">
      <div className="min-h-screen flex">
        {/* Left Panel - Branding */}
        <div className="hidden lg:flex lg:w-[50%] relative overflow-hidden p-8">
          {/* Background effects */}
          <motion.div
            className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-primary-600/20 rounded-full blur-[120px]"
            animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.3, 0.2] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-1/3 right-1/4 w-[300px] h-[300px] bg-purple-600/15 rounded-full blur-[100px]"
            animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
          
          <div className="relative z-10 flex flex-col justify-between w-full max-w-xl mx-auto py-8">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
                <FileText className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">ResumeAI</span>
            </div>

            {/* Main content */}
            <div className="flex-1 flex flex-col justify-center py-12">
              <h1 className="text-4xl font-bold text-white leading-tight mb-4">
                Land Your Dream Job
                <span className="block bg-gradient-to-r from-primary-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mt-1">
                  with AI Precision
                </span>
              </h1>
              <p className="text-base text-white/60 leading-relaxed mb-8 max-w-md">
                Get instant ATS score analysis, missing keywords detection, and AI-powered suggestions to optimize your resume.
              </p>

              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-3">
                {features.map((feature, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.03, x: 3 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.06] hover:border-white/20 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center text-primary-400 flex-shrink-0">
                      {feature.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{feature.text}</p>
                      <p className="text-xs text-white/40">{feature.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-6 pt-6 border-t border-white/10">
              <div>
                <div className="text-2xl font-bold text-white">50K+</div>
                <div className="text-xs text-white/40">Resumes Analyzed</div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <div className="text-2xl font-bold text-white">98%</div>
                <div className="text-xs text-white/40">Accuracy Rate</div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <div className="text-2xl font-bold text-white">4.9★</div>
                <div className="text-xs text-white/40">User Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Auth Form */}
        <div className="w-full lg:w-[50%] flex items-center justify-center p-6 sm:p-8">
          <div className="w-full max-w-[420px]">
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <span className="text-xl font-bold text-white">ResumeAI</span>
            </div>

            {/* Back button */}
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors mb-6 text-sm"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to home
            </button>

            {/* Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
              className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl"
            >
              {/* Header */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/20 mb-4">
                  {mode === 'login' ? (
                    <Lock className="w-6 h-6 text-primary-400" aria-hidden="true" />
                  ) : (
                    <User className="w-6 h-6 text-primary-400" aria-hidden="true" />
                  )}
                </div>
                <h2 className="text-xl font-bold text-white mb-1">
                  {mode === 'login' ? 'Welcome back!' : 'Create account'}
                </h2>
                <p className="text-white/50 text-sm">
                  {mode === 'login'
                    ? 'Sign in to continue optimizing'
                    : 'Start your journey today'
                  }
                </p>
              </div>

              {/* Social Login (Google) */}
              <a
                href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google`}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 rounded-xl text-sm text-white/70 hover:text-white transition-all font-medium"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </a>

              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs text-white/30">or continue with email</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label htmlFor="fullname" className="block text-xs font-medium text-white/60 mb-1.5">Full Name</label>
                    <div className="relative group">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary-400 transition-colors" />
                      <input
                        id="fullname"
                        name="fullname"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onBlur={() => handleBlur('name', name)}
                        placeholder="John Doe"
                        autoComplete="name"
                        className={`w-full pl-10 pr-4 py-3 bg-white/5 rounded-xl text-white text-sm placeholder:text-white/25 focus:outline-none focus:bg-white/[0.07] transition-all ${
                          isShaking('name') ? 'animate-shake' : ''
                          } ${
                          hasError('name')
                            ? 'border-danger-500/60 focus:border-danger-500'
                            : 'border-white/10 focus:border-primary-500/50'
                        }`}
                        required
                      />
                    </div>
                    <FieldError message={getFieldError('name')} />
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-xs font-medium text-white/60 mb-1.5">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary-400 transition-colors" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => handleBlur('email', email)}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className={`w-full pl-10 pr-4 py-3 bg-white/5 rounded-xl text-white text-sm placeholder:text-white/25 focus:outline-none focus:bg-white/[0.07] transition-all ${
                        isShaking('email') ? 'animate-shake' : ''
                        } ${
                        hasError('email')
                          ? 'border-danger-500/60 focus:border-danger-500'
                          : 'border-white/10 focus:border-primary-500/50'
                      }`}
                      required
                    />
                  </div>
                  <FieldError message={getFieldError('email')} />
                </div>

                <div>
                  <label htmlFor="password" className="block text-xs font-medium text-white/60 mb-1.5">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary-400 transition-colors" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => handleBlur('password', password)}
                      placeholder="••••••••"
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      className={`w-full pl-10 pr-10 py-3 bg-white/5 rounded-xl text-white text-sm placeholder:text-white/25 focus:outline-none focus:bg-white/[0.07] transition-all ${
                        isShaking('password') ? 'animate-shake' : ''
                        } ${
                        hasError('password')
                          ? 'border-danger-500/60 focus:border-danger-500'
                          : 'border-white/10 focus:border-primary-500/50'
                      }`}
                      required
                      minLength={6}
                    />                      <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                    </button>
                  </div>
                  <FieldError message={getFieldError('password')} />
                  {mode === 'login' ? (
                    <div className="flex items-center justify-end mt-1.5">
                      <button
                        type="button"
                        onClick={() => navigate('/forgot-password')}
                        className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                      >
                        Forgot password?
                      </button>
                    </div>
                  ) : (
                    !hasError('password') && (
                      <p className="text-xs text-white/30 mt-1.5">At least 6 characters</p>
                    )
                  )}
                </div>

                {mode === 'register' && (
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-primary-500/5 border border-primary-500/10">
                    <CheckCircle2 className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-white/50 leading-relaxed">
                      By creating an account, you agree to our Terms & Privacy Policy.
                    </p>
                  </div>
                )}

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className={`w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-white text-sm transition-all shadow-lg shadow-primary-600/25 hover:shadow-primary-500/30 mt-2 ${
                    !loading && Object.keys(errors).length > 0 ? 'animate-submit-glow' : ''
                  }`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {mode === 'login' ? 'Signing in...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      {mode === 'login' ? 'Sign In' : 'Create Account'}
                      <span className="ml-1">→</span>
                    </>
                  )}
                </motion.button>
              </form>

              {/* Switch mode */}
              <div className="text-center">
                <p className="text-sm text-white/40">
                  {mode === 'login' ? (
                    <>
                      New here?{' '}
                      <button onClick={() => navigate('/register')} className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                        Create account
                      </button>
                    </>
                  ) : (
                    <>
                      Have an account?{' '}
                      <button onClick={() => navigate('/login')} className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </div>
            </motion.div>

            {/* Footer */}
            <div className="mt-6 text-center">
              <div className="flex items-center justify-center gap-4 text-white/25 text-xs">
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3" aria-hidden="true" />
                  SSL Encrypted
                </span>
                <span>•</span>
                <span>SOC 2 Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
