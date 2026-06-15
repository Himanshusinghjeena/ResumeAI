import { Loader2 } from "lucide-react";

export default function RouteLoading() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 animate-fadeIn">
        <div className="relative">
          <div className="absolute inset-0 w-16 h-16 bg-primary-500/20 rounded-full animate-ping" />
          <div className="relative w-14 h-14 bg-primary-500/10 rounded-2xl flex items-center justify-center border border-primary-500/20">
            <Loader2 className="w-7 h-7 text-primary-400 animate-spin" />
          </div>
        </div>
        <p className="text-sm text-white/40 font-medium">Loading...</p>
      </div>
    </div>
  );
}
