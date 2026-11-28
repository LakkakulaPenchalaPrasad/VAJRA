import React, { useState } from 'react';
import { X, ShieldCheck, Copy, Check, ExternalLink, AlertTriangle, RefreshCw, Globe, FileCode2, Terminal } from 'lucide-react';
import { api } from '../services/api';

export const DomainVerifyModal = ({ isOpen, onClose, domainInput, onVerifiedSuccess }) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState('meta');
  const [domain, setDomain] = useState(domainInput || '');
  const [challenge, setChallenge] = useState(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const isLocal = ['localhost', '127.0.0.1', '0.0.0.0'].some(d => domain.toLowerCase().includes(d));

  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleGenerateChallenge = async (e) => {
    e?.preventDefault();
    if (!domain.trim()) return;
    setLoadingChallenge(true);
    setVerifyResult(null);
    try {
      const data = await api.createChallenge(domain.trim());
      setChallenge(data);
      if (data.is_verified) {
        setVerifyResult({
          success: true,
          message: `${data.domain} is already verified and authorized for security scanning.`
        });
        onVerifiedSuccess && onVerifiedSuccess(data.domain);
      }
    } catch (err) {
      setVerifyResult({
        success: false,
        message: err.response?.data?.detail || 'Failed to generate verification challenge.'
      });
    } finally {
      setLoadingChallenge(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!challenge) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await api.checkVerification(challenge.domain, activeTab === 'meta' ? 'meta_tag' : (activeTab === 'wellknown' ? 'well_known' : 'dns_txt'));
      if (res.is_verified) {
        setVerifyResult({
          success: true,
          message: res.message || 'Domain successfully verified and authorized!'
        });
        onVerifiedSuccess && onVerifiedSuccess(challenge.domain);
      } else {
        setVerifyResult({
          success: false,
          message: res.message || 'Verification check failed. Please ensure the record is live.'
        });
      }
    } catch (err) {
      setVerifyResult({
        success: false,
        message: err.response?.data?.detail || 'Error verifying domain ownership.'
      });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">Domain Ownership Verification</h3>
              <p className="text-xs text-slate-400">Mandatory verification to enforce safe, authorized, and non-destructive testing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Domain Input Form */}
          <form onSubmit={handleGenerateChallenge} className="flex gap-2">
            <div className="relative flex-1">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Enter target domain or URL (e.g., example.com, myapp.dev)"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono transition"
              />
            </div>
            <button
              type="submit"
              disabled={loadingChallenge || !domain.trim()}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2 shadow-sm"
            >
              {loadingChallenge ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Get Challenge'}
            </button>
          </form>

          {/* Localhost Notice Banner */}
          {isLocal && (
            <div className="p-4 rounded-xl bg-blue-950/40 border border-blue-800/40 flex items-start gap-3">
              <Terminal className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div className="text-xs text-blue-200/90 leading-relaxed">
                <span className="font-semibold text-white">Local Development Domain:</span> Targets running on <code className="px-1.5 py-0.5 rounded bg-blue-900/50 text-blue-300 font-mono">127.0.0.1</code> or <code className="px-1.5 py-0.5 rounded bg-blue-900/50 text-blue-300 font-mono">localhost</code> are automatically authorized so you can test local services immediately without external verification challenges.
              </div>
            </div>
          )}

          {/* Challenge Tabs & Content */}
          {challenge && (
            <div className="space-y-4">
              <div className="flex border-b border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('meta')}
                  className={`pb-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${activeTab === 'meta' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                >
                  <FileCode2 className="w-4 h-4" />
                  1. HTML Meta Tag
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('wellknown')}
                  className={`pb-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${activeTab === 'wellknown' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                >
                  <Globe className="w-4 h-4" />
                  2. /.well-known/ File
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('dns')}
                  className={`pb-3 px-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition ${activeTab === 'dns' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                >
                  <Terminal className="w-4 h-4" />
                  3. DNS TXT Record
                </button>
              </div>

              {/* Tab 1: Meta Tag */}
              {activeTab === 'meta' && (
                <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <p className="text-xs text-slate-300">
                    Add the following HTML tag to the <code className="text-blue-400">&lt;head&gt;</code> section of your homepage (<code className="text-slate-400 font-mono">https://{challenge.domain}/</code>):
                  </p>
                  <div className="relative group">
                    <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-cyan-300 overflow-x-auto">
                      {challenge.meta_tag}
                    </pre>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(challenge.meta_tag, 'meta')}
                      className="absolute right-2 top-2 p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs flex items-center gap-1 transition"
                    >
                      {copiedKey === 'meta' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: /.well-known/ */}
              {activeTab === 'wellknown' && (
                <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <p className="text-xs text-slate-300">
                    Upload a plaintext file accessible publicly at:
                  </p>
                  <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-blue-300 break-all">
                    {challenge.well_known_path}
                  </div>
                  <p className="text-xs text-slate-400">File contents (raw token):</p>
                  <div className="relative">
                    <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-cyan-300">
                      {challenge.well_known_content}
                    </pre>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(challenge.well_known_content, 'token')}
                      className="absolute right-2 top-2 p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs flex items-center gap-1 transition"
                    >
                      {copiedKey === 'token' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 3: DNS TXT */}
              {activeTab === 'dns' && (
                <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <p className="text-xs text-slate-300">
                    Create a DNS <code className="text-blue-400 font-bold">TXT</code> record in your DNS registrar (Cloudflare, Route53, Namecheap):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                      <div className="text-slate-400 text-[10px] mb-1 font-sans">Host / Name:</div>
                      <div className="text-cyan-300">{challenge.dns_txt_name}</div>
                    </div>
                    <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                      <div className="text-slate-400 text-[10px] mb-1 font-sans">Value:</div>
                      <div className="text-cyan-300">{challenge.dns_txt_record}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Verification Feedback Banner */}
              {verifyResult && (
                <div className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-3 ${verifyResult.success ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300' : 'bg-rose-950/40 border-rose-800/50 text-rose-300'}`}>
                  {verifyResult.success ? <Check className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />}
                  <div>
                    <div className="font-semibold mb-0.5">{verifyResult.success ? 'Authorization Confirmed' : 'Verification Incomplete'}</div>
                    {verifyResult.message}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition"
          >
            Close
          </button>
          {challenge && !verifyResult?.success && (
            <button
              type="button"
              onClick={handleCheckVerification}
              disabled={verifying}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition flex items-center gap-2 shadow-sm"
            >
              {verifying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>Verify Ownership Now</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
