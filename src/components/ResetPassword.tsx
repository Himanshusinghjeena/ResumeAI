import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Lock, Eye, EyeOff, Loader2, CheckCircle2, Sparkles, ArrowLeft, Shield } from 'lucide-react';
import useStore from '../store/useStore';
import { toast } from '@/components/ui/Toast';
import { useFormValidation } from '@/hooks/useFormValidation';
import { FieldError } from '@/components/ui/FieldError';
import { useSeo } from '@/utils/seo';

export default function ResetPassword() {
  const navigate = useNavigate();
  const { resetPassword } = useStore();
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useSeo({
    title: 'Set New Password',
    description: 'Set a new password for your ResumeAI account.',
  });

  const { errors, handleBlur, getFieldError, hasError, isShaking, validateAll } = useFormValidation({
    password: { required: true, minLength: 6 },
    confirmPassword: {
      required: true,
      custom: (val) => val !== password ? 'Passwords do not match' : null,
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('token');
    if (!t) {
      toast.error('Invalid reset link. No token found.');
    }
    setToken(t);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      toast.error('Invalid reset link.');
      return;
    }

    if (!validateAll({ password, confirmPassword })) return;

    setLoading(true);
    const result = await resetPassword(token, password);
    if (result.success) {
      setSuccess(true);
    } else {
      toast.error(result.message || 'Failed to reset password. The link may have expired.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-primary-950 to-slate-950 flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/3 left-1/3 w-[350px] h-[350px] bg-purple-600/15 rounded-full blur-[100px]"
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

        {!success && (
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors mb-6 text-sm"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to sign in
          </button>
        )}

        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl p-8 shadow-2xl">

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-accent-500/15 border border-accent-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-accent-400" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Password reset!</h2>
              <p className="text-sm text-white/50 mb-6">Your password has been updated successfully.</p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/login')}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 rounded-xl font-semibold text-white text-sm transition-all shadow-lg shadow-primary-600/25"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Sign in with new password
              </motion.button>
            </motion.div>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary-500/15 border border-primary-500/20 mb-4">
                  <Lock className="w-6 h-6 text-primary-400" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-white mb-1">Set new password</h2>
                <p className="text-sm text-white/50">Enter your new password below.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="new-password" className="block text-xs font-medium text-white/60 mb-1.5">New Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary-400 transition-colors" />
                    <input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onBlur={() => handleBlur('password', password)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className={`w-full pl-10 pr-10 py-3 bg-white/5 rounded-xl text-white text-sm placeholder:text-white/25 focus:outline-none focus:bg-white/[0.07] transition-all ${
                        isShaking('password') ? 'animate-shake' : ''
                        } ${
                        hasError('password')
                          ? 'border-danger-500/60 focus:border-danger-500'
                          : 'border-white/10 focus:border-primary-500/50'
                      }`}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                    </button>
                  </div>
                  <FieldError message={getFieldError('password')} />
                </div>

                <div>
                  <label htmlFor="confirm-password" className="block text-xs font-medium text-white/60 mb-1.5">Confirm Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-primary-400 transition-colors" />
                    <input
                      id="confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      onBlur={() => handleBlur('confirmPassword', confirmPassword)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className={`w-full pl-10 pr-4 py-3 bg-white/5 rounded-xl text-white text-sm placeholder:text-white/25 focus:outline-none focus:bg-white/[0.07] transition-all ${
                        isShaking('confirmPassword') ? 'animate-shake' : ''
                        } ${
                        hasError('confirmPassword')
                          ? 'border-danger-500/60 focus:border-danger-500'
                          : 'border-white/10 focus:border-primary-500/50'
                      }`}
                      required
                      minLength={6}
                    />
                  </div>
                  <FieldError message={getFieldError('confirmPassword')} />
                </div>

                <motion.button
                  type="submit"
                  disabled={loading || !token}
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                  className={`w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 disabled:opacity-50 rounded-xl font-semibold text-white text-sm transition-all shadow-lg shadow-primary-600/25 ${
                    !loading && Object.keys(errors).length > 0 ? 'animate-submit-glow' : ''
                  }`}
                >
                  {loading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Resetting...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" aria-hidden="true" /> Reset password</>
                  )}
                </motion.button>
              </form>
            </>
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
