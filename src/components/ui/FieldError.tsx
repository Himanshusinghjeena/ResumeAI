import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

interface FieldErrorProps {
  message: string | null | undefined;
}

/**
 * Animated inline field error message.
 * Renders nothing when message is null/undefined/empty.
 */
export function FieldError({ message }: FieldErrorProps) {
  return (
    <AnimatePresence mode="wait">
      {message ? (
        <motion.div
          key="error"
          initial={{ opacity: 0, height: 0, y: -4 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -4 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className="flex items-center gap-1.5 mt-1.5 pl-0.5">
            <AlertCircle className="w-3 h-3 text-danger-500 flex-shrink-0" />
            <span className="text-xs text-danger-500 leading-tight">{message}</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
