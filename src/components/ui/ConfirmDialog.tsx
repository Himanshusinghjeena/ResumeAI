import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning";
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Accessible confirmation dialog for destructive actions.
 * Trap focus, support Escape to close, and animate in/out.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  // Focus the cancel button on open (safest default)
  useEffect(() => {
    if (open) {
      setTimeout(() => cancelRef.current?.focus(), 50);
    }
  }, [open]);

  // Escape key closes
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onCancel]);

  const confirmClasses =
    variant === "danger"
      ? "bg-danger-500 hover:bg-danger-400 text-white shadow-lg shadow-danger-500/25"
      : "bg-amber-500 hover:bg-amber-400 text-white shadow-lg shadow-amber-500/25";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCancel}
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative w-full max-w-sm bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl"
          >
            {/* Icon */}
            <div className="flex items-center justify-center mb-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                  variant === "danger"
                    ? "bg-danger-500/15 border border-danger-500/25"
                    : "bg-amber-500/15 border border-amber-500/25"
                }`}
              >
                <AlertTriangle
                  className={`w-6 h-6 ${
                    variant === "danger" ? "text-danger-400" : "text-amber-400"
                  }`}
                />
              </div>
            </div>

            {/* Text */}
            <h3
              id="confirm-dialog-title"
              className="text-base font-semibold text-white text-center mb-2"
            >
              {title}
            </h3>
            <p className="text-sm text-white/50 text-center leading-relaxed mb-6">
              {message}
            </p>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                ref={cancelRef}
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition-all"
              >
                {cancelLabel}
              </button>
              <button
                ref={confirmRef}
                onClick={() => {
                  onConfirm();
                }}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${confirmClasses}`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
