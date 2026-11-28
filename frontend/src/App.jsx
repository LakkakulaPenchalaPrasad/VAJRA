import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Sparkles, 
  ArrowRight, 
  Lock, 
  Globe, 
  SlidersHorizontal,
  Layers,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { FindingCard } from './components/FindingCard';
import { DomainVerifyModal } from './components/DomainVerifyModal';
import { ScanHistoryModal } from './components/ScanHistoryModal';
import { api } from './services/api';

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [targetUrl, setTargetUrl] = useState('http://127.0.0.1:8000');
  const [isScanning, setIsScanning] = useState(false);
  const [scanData, setScanData] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  
  // Modals
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [authorizedDomain, setAuthorizedDomain] = useState(null);

  // Sync dark mode class to root html element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const handleStartScan = async (e) => {
    e?.preventDefault();
    if (!targetUrl.trim()) return;

    setIsScanning(true);
    setScanError(null);

    const isLocal = ['localhost', '127.0.0.1', '0.0.0.0'].some(d => targetUrl.includes(d));

    try {
      const data = await api.runScan(targetUrl.trim(), isLocal);
      setScanData(data);
      setAuthorizedDomain(data.domain);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setScanError(detail || 'Security scan failed. Verify server connectivity.');
      if (err.response?.status === 403) {
        // Domain not authorized -> prompt verification modal
        setShowVerifyModal(true);
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleStatusUpdated = (verifyRes) => {
    if (!scanData) return;
    
    // Update the finding in local state
    const updatedFindings = scanData.findings.map(f => {
      if (f.id === verifyRes.finding_id) {
        return {
          ...f,
          verification_status: verifyRes.new_status,
          verified_at: verifyRes.timestamp
        };
      }
      return f;
    });

    // Recompute score if newly fixed
    let newScore = scanData.score;
    if (verifyRes.new_status === 'verified_fixed' && verifyRes.previous_status !== 'verified_fixed') {
      newScore = Math.min(100, newScore + 10);
    }

    setScanData({
      ...scanData,
      score: newScore,
      findings: updatedFindings
    });
  };

  const handleSelectPastScan = async (scanId) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const data = await api.getScan(scanId);
      setScanData(data);
      setTargetUrl(data.target_url);
      setAuthorizedDomain(data.domain);
    } catch (err) {
      setScanError('Failed to load past scan record.');
    } finally {
      setIsScanning(false);
    }
  };

  // Filter findings by category / status
  const filteredFindings = (scanData?.findings || []).filter(f => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'fixed') return f.verification_status === 'verified_fixed';
    return f.category === activeCategory;
  });

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (score >= 60) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      
      {/* Navigation */}
      <Navbar
        onOpenVerify={() => setShowVerifyModal(true)}
        onOpenHistory={() => setShowHistoryModal(true)}
        isDark={isDark}
        setIsDark={setIsDark}
        verifiedDomain={authorizedDomain}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Hero & 4-Phase Progress Indicator */}
        <div className="space-y-6 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI-Driven Remediation & Verification</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Secure Web Applications with <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Confidence</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-400">
            A safe, non-destructive web security scanner that bridges vulnerability detection with developer-friendly remediation and automated fix verification.
          </p>

          {/* 4-Step Visual Workflow */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            {[
              { step: '1', title: 'Scan', desc: 'Passive non-destructive audit' },
              { step: '2', title: 'Understand', desc: 'AI root cause & impact' },
              { step: '3', title: 'Fix', desc: 'Copy-paste code snippets' },
              { step: '4', title: 'Verify', desc: 'Instant live re-testing' },
            ].map((s, idx) => (
              <div 
                key={s.step} 
                className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-left flex items-start gap-2.5 transition hover:border-slate-700"
              >
                <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-bold shrink-0 mt-0.5">
                  {s.step}
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white tracking-wide">{s.title}</div>
                  <div className="text-[10px] text-slate-400 leading-tight">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scan Input Bar */}
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleStartScan} className="relative group">
            <div className="relative flex items-center bg-slate-900 border-2 border-slate-800 focus-within:border-blue-500 rounded-2xl shadow-xl transition-all overflow-hidden p-1.5">
              <div className="pl-3 pr-2 text-slate-400 flex items-center gap-1.5 shrink-0">
                <Globe className="w-5 h-5 text-blue-400" />
              </div>
              <input
                type="text"
                placeholder="Enter website URL (e.g. https://example.com or http://localhost:8000)"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="w-full py-3 px-2 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
              />
              <button
                type="submit"
                disabled={isScanning || !targetUrl.trim()}
                className="px-6 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2 shadow-lg shadow-blue-500/20 shrink-0"
              >
                {isScanning ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Auditing...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Launch Scan</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Scan Error Banner */}
          {scanError && (
            <div className="mt-4 p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs text-rose-300 flex items-start justify-between gap-3 animate-in fade-in">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-rose-200">Security Scan Notice:</div>
                  <div>{scanError}</div>
                </div>
              </div>
              {scanError.includes('verified') && (
                <button
                  onClick={() => setShowVerifyModal(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-900/60 hover:bg-rose-800 text-white shrink-0 transition"
                >
                  Verify Domain
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scan Results Dashboard */}
        {scanData && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Overview Metric Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              {/* Security Health Score */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-400">Security Health Score</div>
                  <div className="text-3xl font-extrabold text-white mt-1">
                    {scanData.score}
                    <span className="text-xs text-slate-500 font-normal"> / 100</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">Non-destructive evaluation</div>
                </div>
                <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center font-extrabold text-lg ${getScoreColor(scanData.score)}`}>
                  {scanData.score >= 80 ? 'A' : (scanData.score >= 60 ? 'B' : (scanData.score >= 40 ? 'C' : 'F'))}
                </div>
              </div>

              {/* Target & Duration */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                <div className="text-xs font-medium text-slate-400">Target Evaluated</div>
                <div className="text-base font-bold text-white truncate font-mono mt-1" title={scanData.target_url}>
                  {scanData.domain}
                </div>
                <div className="text-xs text-slate-400">
                  Audit took <span className="text-blue-400 font-semibold">{scanData.duration_seconds}s</span>
                </div>
              </div>

              {/* Severity Breakdown */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 col-span-1 md:col-span-2 flex flex-col justify-between">
                <div className="text-xs font-medium text-slate-400 mb-2">Findings Breakdown</div>
                <div className="grid grid-cols-5 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400 font-medium">Critical</div>
                    <div className="text-lg font-bold text-rose-400">{scanData.critical_count}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400 font-medium">High</div>
                    <div className="text-lg font-bold text-amber-400">{scanData.high_count}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400 font-medium">Medium</div>
                    <div className="text-lg font-bold text-yellow-300">{scanData.medium_count}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400 font-medium">Low</div>
                    <div className="text-lg font-bold text-blue-400">{scanData.low_count}</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="text-xs text-slate-400 font-medium">Info</div>
                    <div className="text-lg font-bold text-slate-400">{scanData.info_count}</div>
                  </div>
                </div>
              </div>

            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: `All Findings (${scanData.findings.length})` },
                  { id: 'tls', label: 'TLS & HTTPS' },
                  { id: 'headers', label: 'Security Headers' },
                  { id: 'cookies', label: 'Cookies' },
                  { id: 'indicators', label: 'Indicators & Leaks' },
                  { id: 'fixed', label: 'Verified Fixed' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition shrink-0 ${
                      activeCategory === tab.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-400">
                Showing <span className="font-bold text-white">{filteredFindings.length}</span> issue(s)
              </div>
            </div>

            {/* Findings List */}
            <div className="space-y-3">
              {filteredFindings.length === 0 ? (
                <div className="py-12 text-center rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p className="text-sm font-semibold text-white">No findings in this category</p>
                  <p className="text-xs text-slate-400">Configurations adhere to secure web standards.</p>
                </div>
              ) : (
                filteredFindings.map((finding) => (
                  <FindingCard
                    key={finding.id}
                    finding={finding}
                    onStatusUpdated={handleStatusUpdated}
                  />
                ))
              )}
            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">VAJRA</span>
            <span>• Industry Specialization Project 2026 – 2027</span>
          </div>
          <div className="text-slate-400">
            Engineered by P Siva Rama Krishna, L Penchala Prasad, N Bala Sai Prakash
          </div>
        </div>
      </footer>

      {/* Modals */}
      <DomainVerifyModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        domainInput={targetUrl}
        onVerifiedSuccess={(verifiedDomain) => {
          setAuthorizedDomain(verifiedDomain);
        }}
      />

      <ScanHistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        onSelectScan={handleSelectPastScan}
      />

    </div>
  );
}
