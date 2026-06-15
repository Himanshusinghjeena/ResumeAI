import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, LayoutDashboard, Sparkles, History, Crown, ArrowRight, X } from "lucide-react";
import useStore from "../store/useStore";

interface SearchItem {
  icon: React.ReactNode;
  label: string;
  description: string;
  path: string;
}

const NAVIGATION_ITEMS: SearchItem[] = [
  { icon: <LayoutDashboard className="w-4 h-4" />, label: "Dashboard", description: "Overview & analytics", path: "/dashboard" },
  { icon: <Sparkles className="w-4 h-4" />, label: "New Analysis", description: "Upload resume & analyze", path: "/analyze" },
  { icon: <History className="w-4 h-4" />, label: "History", description: "Past analyses", path: "/history" },
  { icon: <Crown className="w-4 h-4" />, label: "Subscription", description: "Manage your plan", path: "/subscription" },
];

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const navigate = useNavigate();
  const { isAuthenticated } = useStore();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = NAVIGATION_ITEMS.filter((item) => {
    if (!isAuthenticated && item.path !== "/") return false;
    const q = query.toLowerCase();
    return item.label.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
  });

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = useCallback((item: SearchItem) => {
    navigate(item.path);
    onClose();
  }, [navigate, onClose]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      handleSelect(filtered[selectedIndex]);
    } else if (e.key === "Escape") {
      onClose();
    }
  }, [filtered, selectedIndex, handleSelect, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] p-4"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
            className="relative w-full max-w-lg bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.07]">
              <Search className="w-5 h-5 text-white/30 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Navigate to..."
                className="flex-1 bg-transparent text-white text-sm placeholder:text-white/25 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="p-1 text-white/30 hover:text-white/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results */}
            <div className="p-2 max-h-72 overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-sm text-white/30">No matching pages</p>
                </div>
              ) : (
                filtered.map((item, i) => (
                  <button
                    key={item.path}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(i)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                      i === selectedIndex
                        ? "bg-primary-600/15 text-white"
                        : "text-white/60 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className={`flex-shrink-0 ${i === selectedIndex ? "text-primary-400" : "text-white/30"}`}>
                      {item.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-white/30 mt-0.5">{item.description}</p>
                    </div>
                    {i === selectedIndex && (
                      <ArrowRight className="w-3.5 h-3.5 text-primary-400 flex-shrink-0" />
                    )}
                  </button>
                ))
              )}
            </div>

            {/* Footer hint */}
            <div className="flex items-center gap-4 px-5 py-2.5 border-t border-white/[0.07] bg-white/[0.02]">
              <span className="flex items-center gap-1.5 text-[11px] text-white/20">
                <kbd className="px-1.5 py-0.5 bg-white/[0.06] border border-white/10 rounded text-[10px]">↑↓</kbd>
                navigate
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-white/20">
                <kbd className="px-1.5 py-0.5 bg-white/[0.06] border border-white/10 rounded text-[10px]">↵</kbd>
                select
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-white/20">
                <kbd className="px-1.5 py-0.5 bg-white/[0.06] border border-white/10 rounded text-[10px]">esc</kbd>
                close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
