import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Mail, ArrowLeft, Loader2, CheckCircle2, Sparkles, Shield } from 'lucide-react';
import useStore from '../store/useStore';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FieldError } from '@/components/ui/FieldError';
import { useSeo } from '@/utils/seo';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { forgotPassword } = useStore();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  useSeo({
    title: 'Reset Password',
    description: 'Reset your ResumeAI account password.',
  });

  const { errors, handleBlur, getFieldError, hasError, isShaking, validateAll } = useFormValidation({
    email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMessage: 'Please enter a valid email address' },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll({ email })) return;
    setLoading(true);
    await forgotPassword(email);
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-primary-950 to-slate-950 flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/3 right-1/3 w-[350px] h-[350px] bg-primary-600/15 rounded-full blur-[100px]"
          animate={{ scale: [1, 1.12, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative w-full max-w-[420px]"
      >
        {/* Mobile logo */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold text-white">ResumeAI</span>
        </div>

        {/* Back */}
        <button
          onClick={() => navigate('/login')}
          className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to sign in
        </button>

        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl p-8 shadow-2xl">

          {!sent ? (
            <>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary-500/15 border border-primary-500/20 mb-4">
                  <Mail className="w-6 h-6 text-primary-400" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-white mb-1">Forgot password?</h2>
                <p className="text-sm text-white/50">Enter your email and we'll send you a reset link.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="reset-email" className="block text-xs font-medium text-white/60 mb-1.5">Email Address</label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary-400 transition-colors" />
                    <input
                      id="reset-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => handleBlur('email', email)}
                      placeholder="you@example.com"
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

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className={`w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 disabled:opacity-50 rounded-xl font-semibold text-white text-sm transition-all shadow-lg shadow-primary-600/25 ${
                    !loading && Object.keys(errors).length > 0 ? 'animate-submit-glow' : ''
                  }`}
                >
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Sending...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" aria-hidden="true" /> Send reset link</>
                  )}
                </motion.button>
              </form>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-accent-500/15 border border-accent-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-accent-400" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
              <p className="text-sm text-white/50 mb-6 leading-relaxed">
                If an account exists for <strong className="text-white/70">{email}</strong>, we've sent a password reset link.
              </p>
              <button
                onClick={() => navigate('/login')}
                className="flex items-center justify-center gap-2 mx-auto py-2.5 text-sm text-primary-400 hover:text-primary-300 transition-colors font-medium"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to sign in
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Footer */}
      <div className="absolute bottom-6 left-0 right-0 text-center">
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
  );
}
