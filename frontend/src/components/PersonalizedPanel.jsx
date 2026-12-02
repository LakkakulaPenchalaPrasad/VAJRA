import React, { useState, useEffect } from 'react';
import {
  Shield,
  Globe,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  History,
  Trash2,
  LogOut,
  BookOpen,
  Home,
  ShieldCheck,
  Clock,
  ExternalLink,
  Search,
} from 'lucide-react';
import { api } from '../services/api';
import { FindingCard } from './FindingCard';
import { DomainVerifyModal } from './DomainVerifyModal';
import { ScanHistorySkeleton, ScanResultsSkeleton } from './SkeletonLoaders';

export const PersonalizedPanel = ({
  user,
  initialTargetUrl = '',
  onSignOut,
  onOpenLanding,
  onOpenOwasp,
}) => {
  const [targetUrl, setTargetUrl] = useState(initialTargetUrl || 'http://127.0.0.1:8000');
  const [isScanning, setIsScanning] = useState(false);
  const [scanData, setScanData] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [authorizedDomain, setAuthorizedDomain] = useState(null);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null); // null | { type: 'single', id, url } | { type: 'all' }

  const displayName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.username ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Developer';

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const data = await api.getHistory();
      setHistory(data || []);
    } catch {
      // Keep existing history if backend unreachable
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleStartScan = async (e) => {
    e?.preventDefault();
    if (!targetUrl.trim()) return;

    setIsScanning(true);
    setScanError(null);

    const isLocal = ['localhost', '127.0.0.1', '0.0.0.0'].some((d) =>
      targetUrl.includes(d)
    );

    try {
      const data = await api.runScan(targetUrl.trim(), isLocal);
      setScanData(data);
      setAuthorizedDomain(data.domain);
      setActiveCategory('all');
      loadHistory();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setScanError(detail || 'Security scan failed. Verify backend connectivity.');
      if (err.response?.status === 403) {
        setShowVerifyModal(true);
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectPastScan = async (scanId) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const data = await api.getScan(scanId);
      setScanData(data);
      setTargetUrl(data.target_url);
      setAuthorizedDomain(data.domain);
      setActiveCategory('all');
    } catch {
      setScanError('Failed to load past scan record.');
    } finally {
      setIsScanning(false);
    }
  };

  const requestDeleteScan = (e, item) => {
    e.stopPropagation();
    setDeleteConfirm({ type: 'single', id: item.id, url: item.target_url });
  };

  const confirmDeleteAction = async () => {
    if (!deleteConfirm) return;
    try {
      if (deleteConfirm.type === 'single') {
        await api.deleteScan(deleteConfirm.id);
        setHistory((prev) => prev.filter((item) => item.id !== deleteConfirm.id));
        if (scanData?.id === deleteConfirm.id) {
          setScanData(null);
        }
      } else {
        await api.purgeAllHistory();
        setHistory([]);
        setScanData(null);
      }
    } catch {
      setScanError('Failed to delete scan record.');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const handleStatusUpdated = (verifyRes) => {
    if (!scanData) return;
    const updatedFindings = scanData.findings.map((f) =>
      f.id === verifyRes.finding_id
        ? {
            ...f,
            verification_status: verifyRes.new_status,
            verified_at: verifyRes.timestamp,
          }
        : f
    );

    let newScore = scanData.score;
    if (
      verifyRes.new_status === 'verified_fixed' &&
      verifyRes.previous_status !== 'verified_fixed'
    ) {
      newScore = Math.min(100, newScore + 10);
    }

    setScanData({
      ...scanData,
      score: newScore,
      findings: updatedFindings,
    });
    loadHistory();
  };

  const filteredFindings = (scanData?.findings || []).filter((f) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'fixed') return f.verification_status === 'verified_fixed';
    return f.category === activeCategory;
  });

  const getScoreBadge = (score) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-rose-700 bg-rose-50 border-rose-200';
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#111827]">VAJRA</span>
            <span className="hidden sm:inline-block text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium border border-slate-200">
              Personal Workspace
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenLanding}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={onOpenOwasp}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>OWASP Guides</span>
            </button>

            <button
              type="button"
              onClick={() => setShowVerifyModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-blue-600 bg-blue-50 border border-blue-100 hover:bg-blue-100 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Domain Auth</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center uppercase">
                {displayName.charAt(0)}
              </div>
              <div className="text-left leading-tight">
                <div className="text-xs font-semibold text-slate-800">{displayName}</div>
                <div className="text-[10px] text-slate-400">{user?.email}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSignOutConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Welcome & Quick Stats */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Welcome back, {displayName}
            </h1>
            <p className="text-sm text-slate-500">
              Run authorized security scans, review AI-grounded fixes, and track your scan history.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-bold text-slate-900">{history.length}</div>
              <div className="text-[11px] text-slate-500">Saved Scans</div>
            </div>
            {authorizedDomain && (
              <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Authorized: {authorizedDomain}</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Scanner Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Run Live Security Scan
            </h2>
            <span className="text-xs text-slate-400">26 passive, non-destructive checks</span>
          </div>

          <form onSubmit={handleStartScan} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Globe className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="Enter website URL (e.g. https://yourdomain.com or http://127.0.0.1:8000)"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 font-mono focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              type="submit"
              disabled={isScanning || !targetUrl.trim()}
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition flex items-center justify-center gap-2 shrink-0 shadow-sm"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Start Scan</span>
                </>
              )}
            </button>
          </form>

          {scanError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{scanError}</span>
            </div>
          )}
        </div>

        {/* Main Grid: Scan Results + Scan History */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Scan History */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900">Your Scan History</h2>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeleteConfirm({ type: 'all' })}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Clear All
                </button>
              )}
            </div>

            {loadingHistory ? (
              <ScanHistorySkeleton />
            ) : history.length === 0 ? (
              <div className="py-8 text-center space-y-1.5">
                <p className="text-sm font-medium text-slate-700">No scans yet</p>
                <p className="text-xs text-slate-400">
                  Run your first scan above to see results and history here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectPastScan(item.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition flex items-start justify-between gap-2 ${
                      scanData?.id === item.id
                        ? 'border-blue-500 bg-blue-50/50'
                        : 'border-slate-200 hover:border-blue-300 bg-white'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-semibold text-slate-900 truncate font-mono">
                        {item.target_url}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(item.created_at).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-bold border ${getScoreBadge(
                          item.score
                        )}`}
                      >
                        {item.score}/100
                      </span>
                      <button
                        type="button"
                        onClick={(e) => requestDeleteScan(e, item)}
                        title="Delete scan"
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>

          {/* Right: Active Scan Findings */}
          <section className="lg:col-span-8 space-y-5">
            {isScanning ? (
              <ScanResultsSkeleton />
            ) : !scanData ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-100">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Select a past scan or start a new one
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Click any item in <strong>Your Scan History</strong> on the left to inspect its
                  findings, or enter a URL above to run a fresh security check.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Score Summary Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>Scan #{scanData.id}</span>
                      <span>•</span>
                      <span>{scanData.duration_seconds}s</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 font-mono break-all">
                        {scanData.target_url}
                      </h3>
                      <a
                        href={scanData.target_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-blue-600"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1 text-xs">
                      <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-medium">
                        Critical: {scanData.critical_count}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-700 font-medium">
                        High: {scanData.high_count}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-medium">
                        Medium: {scanData.medium_count}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                        Low: {scanData.low_count}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`px-5 py-3 rounded-2xl border text-center shrink-0 ${getScoreBadge(
                      scanData.score
                    )}`}
                  >
                    <div className="text-2xl font-extrabold">{scanData.score}/100</div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider">
                      Health Score
                    </div>
                  </div>
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: `All (${scanData.findings?.length || 0})` },
                    { id: 'tls', label: 'TLS / SSL' },
                    { id: 'headers', label: 'Headers' },
                    { id: 'cookies', label: 'Cookies' },
                    { id: 'indicators', label: 'Indicators' },
                    { id: 'fixed', label: 'Verified Fixed' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCategory(tab.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                        activeCategory === tab.id
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Findings List (FindingCard uses dark styling cleanly as contrast cards) */}
                <div className="space-y-3">
                  {filteredFindings.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                      <p className="text-sm font-semibold text-slate-900">
                        No findings in this category
                      </p>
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
          </section>
        </div>
      </main>

      <DomainVerifyModal
        isOpen={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        domainInput={targetUrl}
        onVerifiedSuccess={(verifiedDomain) => {
          setAuthorizedDomain(verifiedDomain);
        }}
      />

      {/* Sign Out Confirmation Modal */}
      {showSignOutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-slate-100 text-[#111827] shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#111827]">Sign out of VAJRA?</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Are you sure you want to sign out of your personal workspace?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSignOutConfirm(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
              >
                No, Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSignOutConfirm(false);
                  onSignOut();
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Scan Confirmation Modal (Soft-Delete Audit Notice) */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#111827]">
                  {deleteConfirm.type === 'all'
                    ? 'Clear all scan history?'
                    : 'Are you sure you want to delete this scan?'}
                </h3>
                {deleteConfirm.type === 'single' && (
                  <p className="text-xs font-mono text-slate-700 break-all">
                    {deleteConfirm.url}
                  </p>
                )}
                <p className="text-xs text-slate-600 leading-relaxed">
                  It will be removed from your history view, but retained with a{' '}
                  <span className="font-semibold text-[#111827]">deleted</span> audit flag in the
                  database so administrators can retrieve it if any violation occurs.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
              >
                No, Keep It
              </button>
              <button
                type="button"
                onClick={confirmDeleteAction}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
