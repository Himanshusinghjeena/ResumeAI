import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface ExpandableTextProps {
  /** Full text content to display */
  text: string;
  /** Number of lines to show before truncation. Default: 3 */
  clampLines?: number;
  /** Custom label for the read-more trigger */
  readMoreLabel?: string;
  /** Custom label for the close button in modal */
  closeLabel?: string;
  /** Optional title shown in the modal header */
  modalTitle?: string;
  /** Additional CSS classes for the container */
  className?: string;
  /** CSS classes for the text content */
  textClassName?: string;
  /** Tailwind text color class for the truncated preview. Default: "text-white/65" */
  previewColor?: string;
}

/**
 * ExpandableText clamps long text to a configurable number of lines and
 * reveals a "Read more…" link that opens a modal with the full content.
 */
export function ExpandableText({
  text,
  clampLines = 3,
  readMoreLabel = "Read more",
  closeLabel = "Close",
  modalTitle,
  className = "",
  textClassName = "",
  previewColor = "text-white/65",
}: ExpandableTextProps) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  // Detect whether the text actually overflows
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;

    const checkOverflow = () => {
      setIsOverflowing(el.scrollHeight > el.clientHeight + 1);
    };

    checkOverflow();

    // Re-check on resize (e.g. window/parent width changes)
    const ro = new ResizeObserver(checkOverflow);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text, clampLines]);

  const close = useCallback(() => setExpanded(false), []);

  // Escape key closes modal + lock body scroll
  useEffect(() => {
    if (!expanded) return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = prev;
    };
  }, [expanded, close]);

  if (!text) return null;

  return (
    <>
      {/* Truncated preview */}
      <div className={`relative ${className}`}>
        <div
          ref={textRef}
          className={`text-sm leading-7 whitespace-pre-wrap ${previewColor} ${textClassName}`}
          style={{
            display: "-webkit-box",
            WebkitBoxOrient: "vertical",
            WebkitLineClamp: clampLines,
            overflow: "hidden",
          }}
        >
          {text}
        </div>

        {isOverflowing && (
          <button
            onClick={() => setExpanded(true)}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary-400 hover:text-primary-300 transition-colors group"
          >
            {readMoreLabel}
            <span className="inline-block transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </button>
        )}
      </div>

      {/* Full-text modal – portaled to body so it escapes transformed ancestors */}
      {createPortal(
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-label={modalTitle || "Full text"}
            >
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={close}
              />

              {/* Dialog */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
                className="relative w-full max-w-2xl max-h-[80vh] flex flex-col bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
                  {modalTitle && (
                    <h3 className="text-sm font-semibold text-white">
                      {modalTitle}
                    </h3>
                  )}
                  {!modalTitle && <div />}
                  <button
                    onClick={close}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white/40 hover:text-white transition-all"
                    aria-label={closeLabel}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  <div className="whitespace-pre-wrap text-sm text-white/75 leading-7">
                    {text}
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3 border-t border-white/[0.07] flex justify-end">
                  <button
                    onClick={close}
                    className="px-4 py-2 rounded-xl text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-white/60 hover:text-white transition-all"
                  >
                    {closeLabel}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
