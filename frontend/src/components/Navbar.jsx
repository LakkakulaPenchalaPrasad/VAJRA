import React from 'react';
import { ShieldCheck, History, BookOpen, Sun, Moon, CheckCircle } from 'lucide-react';

export const Navbar = ({ onOpenHistory, onOpenVerify, isDark, setIsDark, verifiedDomain }) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 shadow-lg shadow-blue-500/20">
            <ShieldCheck className="w-6 h-6 text-white" />
            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-white">VAJRA</span>
              <span className="text-xs px-2 py-0.5 rounded font-mono font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">v1.0</span>
            </div>
            <p className="text-[11px] text-slate-400 tracking-wide">AI-POWERED WEB SECURITY SCANNER</p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Active Verified Domain Badge if any */}
          {verifiedDomain && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Authorized: {verifiedDomain}</span>
            </div>
          )}

          {/* Domain Verification Button */}
          <button
            onClick={onOpenVerify}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700/80 hover:border-blue-500/50 hover:bg-slate-850 hover:text-white transition-all shadow-sm"
          >
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Domain Auth</span>
          </button>

          {/* Scan History Button */}
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700/80 hover:border-slate-600 hover:bg-slate-850 hover:text-white transition-all shadow-sm"
          >
            <History className="w-4 h-4 text-slate-400" />
            <span>Scan History</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            aria-label="Toggle Theme"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
          </button>
        </div>

      </div>
    </header>
  );
};
