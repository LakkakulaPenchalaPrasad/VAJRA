import React, { useEffect, useState } from 'react';
import { X, Trash2, History, ExternalLink, ShieldCheck, AlertTriangle, ShieldAlert, ArrowRight } from 'lucide-react';
import { api } from '../services/api';

export const ScanHistoryModal = ({ isOpen, onClose, onSelectScan }) => {
  if (!isOpen) return null;

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purging, setPurging] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await api.deleteScan(id);
      setHistory(history.filter(item => item.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handlePurgeAll = async () => {
    if (!window.confirm('Are you sure you want to permanently delete all scan records and findings?')) return;
    setPurging(true);
    try {
      await api.purgeAllHistory();
      setHistory([]);
    } catch (err) {
      console.error(err);
    } finally {
      setPurging(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Scan History & Privacy Data Control</h3>
              <p className="text-xs text-slate-400">Review past scans or execute one-click permanent GDPR deletion</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List Body */}
        <div className="p-6 overflow-y-auto space-y-3">
          {loading ? (
            <div className="py-12 text-center text-slate-400 text-sm">Loading scan records...</div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-slate-400 text-sm">No stored scan history found.</p>
              <p className="text-xs text-slate-500">Run a security scan to track vulnerabilities over time.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectScan && onSelectScan(item.id);
                  onClose();
                }}
                className="group p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-850 cursor-pointer transition flex items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-sm group-hover:text-blue-400 transition">
                      {item.domain}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">({item.target_url})</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{new Date(item.created_at).toLocaleString()}</span>
                    <span>•</span>
                    <span>{item.duration_seconds}s</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-semibold">
                      Score: 
                      <span className={item.score >= 80 ? 'text-emerald-400' : (item.score >= 50 ? 'text-amber-400' : 'text-rose-400')}>
                        {item.score}/100
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2 text-xs">
                    {item.critical_count > 0 && (
                      <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
                        {item.critical_count} Crit
                      </span>
                    )}
                    {item.high_count > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                        {item.high_count} High
                      </span>
                    )}
                  </div>

                  <button
                    onClick={(e) => handleDelete(item.id, e)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                    title="Delete Record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with 1-Click Purge */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition"
          >
            Close
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handlePurgeAll}
              disabled={purging}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition flex items-center gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Purge All Records</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
