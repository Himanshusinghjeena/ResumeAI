/**
 * Toast.tsx
 * Lightweight toast notification system — no external library needed.
 *
 * Setup:
 *   1. Add <ToastContainer /> once in App.tsx (at the root level)
 *   2. Call toast.success / toast.error / toast.info anywhere
 *
 * Usage:
 *   import { toast } from '@/components/ui/Toast';
 *   toast.success('Resume analyzed!');
 *   toast.error('Something went wrong. Please try again.');
 *   toast.info('Tip: Add more keywords from the job description.');
 *   toast.warning('Your score dropped — check the suggestions tab.');
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────
type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
}

// ─── Global event bus (no context/provider needed) ────────────
type ToastListener = (toast: ToastItem) => void;
const listeners: ToastListener[] = [];

function emit(item: ToastItem) {
  listeners.forEach(fn => fn(item));
}

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

// ─── Public API ───────────────────────────────────────────────
export const toast = {
  success: (message: string, duration = 4000) =>
    emit({ id: uid(), type: 'success', message, duration }),
  error: (message: string, duration = 5000) =>
    emit({ id: uid(), type: 'error', message, duration }),
  warning: (message: string, duration = 4500) =>
    emit({ id: uid(), type: 'warning', message, duration }),
  info: (message: string, duration = 4000) =>
    emit({ id: uid(), type: 'info', message, duration }),
};

// ─── Single toast item ────────────────────────────────────────
const CONFIG: Record<ToastType, { icon: React.ReactNode; bar: string; border: string; bg: string }> = {
  success: {
    icon: <CheckCircle2 className="w-4 h-4 text-accent-400 flex-shrink-0 mt-0.5" />,
    bar: 'bg-accent-500',
    border: 'border-accent-500/20',
    bg: 'bg-accent-500/10',
  },
  error: {
    icon: <XCircle className="w-4 h-4 text-danger-500 flex-shrink-0 mt-0.5" />,
    bar: 'bg-danger-500',
    border: 'border-danger-500/20',
    bg: 'bg-danger-500/10',
  },
  warning: {
    icon: <AlertTriangle className="w-4 h-4 text-warning-500 flex-shrink-0 mt-0.5" />,
    bar: 'bg-warning-500',
    border: 'border-warning-500/20',
    bg: 'bg-warning-500/10',
  },
  info: {
    icon: <Info className="w-4 h-4 text-primary-400 flex-shrink-0 mt-0.5" />,
    bar: 'bg-primary-500',
    border: 'border-primary-500/20',
    bg: 'bg-primary-500/10',
  },
};

import type { Variants } from "framer-motion";

const toastItemVariants: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.95 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.95,
    transition: { duration: 0.2 },
  },
};

function ToastItem({ item, onRemove }: { item: ToastItem; onRemove: (id: string) => void }) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cfg = CONFIG[item.type];

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onRemove(item.id);
    }, item.duration);

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, [item.id, item.duration, onRemove]);

  const dismiss = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    onRemove(item.id);
  };

  return (
    <motion.div
      variants={toastItemVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      layout
      className={`
        relative overflow-hidden flex items-start gap-3
        px-4 py-3 rounded-xl border backdrop-blur-xl
        shadow-xl shadow-black/30
        ${cfg.bg} ${cfg.border}
      `}
      style={{ minWidth: 280, maxWidth: 380 }}
    >
      {/* Type indicator bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${cfg.bar}`} />

      {cfg.icon}

      <p className="text-sm text-white/90 leading-snug flex-1 pr-2">
        {item.message}
      </p>

      <button
        onClick={dismiss}
        className="text-white/30 hover:text-white/70 transition-colors flex-shrink-0 mt-0.5"
        aria-label="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Auto-dismiss progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/5">
        <motion.div
          className={`h-full ${cfg.bar} opacity-40`}
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{ duration: item.duration / 1000, ease: "linear" }}
        />
      </div>
    </motion.div>
  );
}

// ─── Container — add once in App.tsx ─────────────────────────
export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    const handler: ToastListener = (item) => {
      setToasts(prev => [...prev.slice(-4), item]); // max 5 at once
    };
    listeners.push(handler);
    return () => {
      const idx = listeners.indexOf(handler);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  return (
    <div
      className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem item={t} onRemove={remove} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}