import { forwardRef, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText, History, LayoutDashboard, Sparkles, LogOut, X, Crown,
} from "lucide-react";
import useStore from "../../store/useStore";
import { ConfirmDialog } from "../ui/ConfirmDialog";

// ── NavItem ───────────────────────────────────────────────────
function NavItem({
  icon, label, active, onClick, badge, mobile = false,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  badge?: number;
  mobile?: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.98 }}
      className={`
        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
        transition-colors duration-150 group relative
        ${active
          ? "bg-primary-600/15 text-white border border-primary-500/20"
          : "text-white/45 hover:text-white/80 hover:bg-white/[0.05]"
        }
      `}
    >
      {active && (
        <motion.span
          layoutId={mobile ? "mobile-activeNavIndicator" : "activeNavIndicator"}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary-400 rounded-full"
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
        />
      )}
      <span className={`transition-colors ${active ? "text-primary-400" : "text-white/30 group-hover:text-white/60"}`}>
        {icon}
      </span>
      {label}
      {badge !== undefined && badge > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-auto px-1.5 py-0.5 bg-primary-600/30 text-primary-300 rounded-md text-xs font-semibold"
        >
          {badge}
        </motion.span>
      )}
    </motion.button>
  );
}

// ── Nav item type ─────────────────────────────────────────────
interface NavItemConfig {
  icon: React.ReactNode;
  label: string;
  page: string;
  badge?: number;
}

const NAV_ITEMS: Omit<NavItemConfig, 'badge'>[] = [
  { icon: <LayoutDashboard className="w-4 h-4" />, label: "Overview",     page: "/dashboard" },
  { icon: <Sparkles        className="w-4 h-4" />, label: "New analysis", page: "/analyze"   },
  { icon: <History         className="w-4 h-4" />, label: "History",      page: "/history"   },
  { icon: <Crown          className="w-4 h-4" />, label: "Subscription", page: "/subscription" },
] as const;

// ── Sidebar (extracted OUTSIDE AppLayout to prevent remount on every keystroke) ──
interface SidebarProps {
  navItems: NavItemConfig[];
  activePage: string;
  user: { name?: string; email?: string } | null;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  mobile?: boolean;
}

function Sidebar({ navItems, activePage, user, onNavigate, onLogout, mobile = false }: SidebarProps) {
  return (
    <div className={`flex flex-col h-full ${mobile ? "p-4" : "p-5"} overflow-y-auto`}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-8 px-1">
        <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <FileText className="w-4 h-4 text-white" />
        </div>
        <span className="text-base font-bold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          ResumeAI
        </span>
      </div>

      {/* Nav */}
      <nav className="space-y-1 flex-1">
        <p className="text-label-xs text-white/20 px-3 mb-3">Menu</p>
        {navItems.map((item) => (
          <NavItem
            key={item.page}
            icon={item.icon}
            label={item.label}
            active={item.page === activePage}
            badge={item.badge}
            onClick={() => onNavigate(item.page)}
            mobile={mobile}
          />
        ))}
      </nav>

      {/* User block */}
      <div className="mt-6 pt-5 border-t border-white/[0.07]">
        <div className="flex items-center gap-3 px-1 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase() ?? "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-white/30 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-white/35 hover:text-white/70 hover:bg-white/[0.05] transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}

// ── Props ─────────────────────────────────────────────────────
interface AppLayoutProps {
  historyCount?: number;
  fullHeight?: boolean;
  children: React.ReactNode;
}

// ── Layout ────────────────────────────────────────────────────
const AppLayout = forwardRef<HTMLDivElement, AppLayoutProps>(
  ({ historyCount = 0, fullHeight = false, children }, ref) => {
    const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, refreshUser, sidebarOpen, setSidebarOpen } = useStore();
  const [confirmLogout, setConfirmLogout] = useState(false);

    // Refresh user data from backend on mount (fixes stale localStorage plan data)
    useEffect(() => {
      if (user) {
        refreshUser();
      }
    }, []);

    // Lock body scroll when mobile sidebar is open
    useEffect(() => {
      if (sidebarOpen) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
      return () => {
        document.body.style.overflow = "";
      };
    }, [sidebarOpen]);

    const navItems: NavItemConfig[] = NAV_ITEMS.map((item) => ({
      ...item,
      badge: item.page === "history" ? historyCount : undefined,
    }));

    const handleNavigate = (path: string) => {
      navigate(path);
      setSidebarOpen(false);
    };

    return (
      <div
        className={`${fullHeight ? "h-screen overflow-hidden" : "min-h-screen"} bg-slate-950 flex`}
        ref={ref}
      >
        {/* ── Desktop sidebar ───────────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-56 flex-shrink-0 border-r border-white/[0.07] bg-slate-950 sticky top-0 h-screen">
          <Sidebar
            navItems={navItems}
            activePage={location.pathname}
            user={user}
            onNavigate={handleNavigate}
            onLogout={() => setConfirmLogout(true)}
          />
        </aside>

        {/* ── Mobile sidebar overlay ────────────────────────── */}
        <motion.div
          className="fixed inset-0 z-50 lg:hidden"
          initial={{ opacity: 0, pointerEvents: "none" }}
          animate={sidebarOpen
            ? { opacity: 1, pointerEvents: "auto" as const }
            : { opacity: 0, pointerEvents: "none" as const }
          }
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            initial={{ opacity: 0 }}
            animate={sidebarOpen ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.aside
            className="absolute left-0 top-0 bottom-0 w-64 bg-slate-900 border-r border-white/[0.07] z-10"
            initial={{ x: -280 }}
            animate={sidebarOpen ? { x: 0 } : { x: -280 }}
            transition={{ type: "spring", stiffness: 400, damping: 35 }}
            drag={sidebarOpen ? "x" : false}
            dragConstraints={{ left: -280, right: 0 }}
            dragElastic={{ left: 0.4, right: 0 }}
            dragMomentum={false}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) {
                setSidebarOpen(false);
              }
            }}
            whileDrag={{
              boxShadow: "-8px 0 32px rgba(0,0,0,0.3)",
              transition: { duration: 0.1 },
            }}
          >
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-white/40 hover:text-white transition-colors z-20"
            >
              <X className="w-4 h-4" />
            </button>
            <Sidebar
              navItems={navItems}
              activePage={location.pathname}
              user={user}
              onNavigate={handleNavigate}
              onLogout={() => setConfirmLogout(true)}
              mobile
            />
          </motion.aside>
        </motion.div>

        {/* ── Main content ──────────────────────────────────── */}
        <main className="flex-1 min-w-0 relative flex flex-col">
          {/* Background glow effects */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/3 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-purple-500/3 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-accent-500/3 rounded-full blur-[120px] pointer-events-none" />

          {children}
        </main>

        <ConfirmDialog
          open={confirmLogout}
          title="Sign out?"
          message="You will be signed out of your account. You can sign back in anytime."
          confirmLabel="Sign out"
          variant="danger"
          onConfirm={() => { setConfirmLogout(false); logout(); navigate("/"); }}
          onCancel={() => setConfirmLogout(false)}
        />
      </div>
    );
  },
);

AppLayout.displayName = "AppLayout";
export default AppLayout;
