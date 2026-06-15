import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, CheckCircle2, AlertCircle, Loader2, ArrowLeft, Sparkles, Mail, Shield } from 'lucide-react';
import useStore from '../store/useStore';
import { useSeo } from '@/utils/seo';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const { user, resendVerificationEmail } = useStore();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your email...');
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  useSeo({
    title: 'Verify Email',
    description: 'Verify your ResumeAI account email address.',
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
      setStatus('error');
      setMessage('No verification token found. Check your email for the correct link.');
      return;
    }

    const verify = async () => {
      try {
        const { verifyEmail } = await import('../services/authService');
        const result = await verifyEmail(token);
        if (result.success) {
          setStatus('success');
          setMessage('Email verified successfully! 🎉');
        } else {
          setStatus('error');
          setMessage(result.message || 'Verification failed.');
        }
      } catch (err: any) {
        setStatus('error');
        setMessage(err?.response?.data?.message || 'Invalid or expired verification link.');
      }
    };

    verify();
  }, []);

  const handleResend = async () => {
    if (!user?.email) return;
    setResending(true);
    const ok = await resendVerificationEmail(user.email);
    if (ok) setResent(true);
    setResending(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-primary-950 to-slate-950 flex items-center justify-center p-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-primary-600/20 rounded-full blur-[120px]"
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.3, 0.2] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-purple-600/15 rounded-full blur-[100px]"
          animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative w-full max-w-md"
      >
        {/* Mobile logo */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold text-white">ResumeAI</span>
        </div>

        <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl p-8 shadow-2xl text-center">
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            {status === 'verifying' && (
              <div className="w-16 h-16 rounded-2xl bg-primary-500/15 border border-primary-500/20 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary-400 animate-spin" aria-hidden="true" />
              </div>
            )}
            {status === 'success' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className="w-16 h-16 rounded-2xl bg-accent-500/15 border border-accent-500/20 flex items-center justify-center"
              >
                <CheckCircle2 className="w-8 h-8 text-accent-400" aria-hidden="true" />
              </motion.div>
            )}
            {status === 'error' && (
              <div className="w-16 h-16 rounded-2xl bg-danger-500/15 border border-danger-500/20 flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-danger-400" aria-hidden="true" />
              </div>
            )}
          </div>

          {/* Content */}
          <h1 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {status === 'verifying' && 'Verifying your email...'}
            {status === 'success' && 'Email verified!'}
            {status === 'error' && 'Verification failed'}
          </h1>
          <p className="text-sm text-white/50 mb-6 leading-relaxed">{message}</p>

          {/* Actions */}
          {status === 'success' && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/dashboard')}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 rounded-xl font-semibold text-white text-sm transition-all shadow-lg shadow-primary-600/25"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Go to Dashboard
            </motion.button>
          )}

          {status === 'error' && (
            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleResend}
                disabled={resending || resent}
                className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 rounded-xl font-semibold text-white text-sm transition-all shadow-lg shadow-primary-600/25"
              >
                {resending ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : resent ? (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Mail className="w-4 h-4" aria-hidden="true" />
                )}
                {resending ? 'Sending...' : resent ? 'Sent!' : 'Resend verification email'}
              </motion.button>

              <button
                onClick={() => navigate('/dashboard')}
                className="w-full flex items-center justify-center gap-2 py-2.5 text-sm text-white/40 hover:text-white/70 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Dashboard
              </button>
            </div>
          )}

          {status === 'verifying' && (
            <p className="text-xs text-white/25">Please wait while we verify your email address...</p>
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
