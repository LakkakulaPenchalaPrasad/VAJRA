import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Copy, 
  Check, 
  Terminal, 
  CheckCircle2, 
  RefreshCw, 
  AlertCircle, 
  Code2, 
  Eye, 
  ShieldAlert 
} from 'lucide-react';
import { SeverityBadge } from './SeverityBadge';
import { api } from '../services/api';

export const FindingCard = ({ finding, onStatusUpdated }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [activeSnippetTab, setActiveSnippetTab] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const isFixed = finding.verification_status === 'verified_fixed';
  const allSnippets = finding.ai_remediation_snippets || {};
  const snippetKeys = Object.keys(allSnippets).filter((k) => k !== 'AI Agent Prompt');
  const snippets = allSnippets;

  const agentPrompt =
    allSnippets['AI Agent Prompt'] ||
    `Fix the following web security issue detected by VAJRA:\n- Issue: ${finding.title} (rule: ${finding.rule_id}, severity: ${finding.severity})\n- Problem Summary: ${finding.ai_explanation || finding.description}\n- Fix Guidance: ${finding.ai_remediation_guide || 'Apply industry best-practice configuration.'}\n- Observed Evidence: ${JSON.stringify(finding.evidence || {})}\n\nPlease inspect my project configuration/codebase, apply the minimal secure fix, and explain what you changed.`;

  const handleVerifyFix = async () => {
    setVerifying(true);
    setVerificationFeedback(null);
    try {
      const res = await api.verifyFix(finding.id);
      setVerificationFeedback(res);
      if (onStatusUpdated) {
        onStatusUpdated(res);
      }
    } catch (err) {
      setVerificationFeedback({
        new_status: 'error',
        message: err.response?.data?.detail || 'Failed to verify finding fix.'
      });
    } finally {
      setVerifying(false);
    }
  };

  const copySnippet = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(agentPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div
      className={`rounded-xl border transition-all duration-200 overflow-hidden ${
        isFixed
          ? 'bg-emerald-50/40 border-emerald-200'
          : 'bg-white border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Card Header */}
      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 flex-1">
          <div className="mt-0.5">
            <SeverityBadge severity={finding.severity} isFixed={isFixed} />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-base font-bold text-[#111827] tracking-tight">
                {finding.title}
              </h4>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                {finding.rule_id}
              </span>
              <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-blue-50 text-[#1D4ED8] border border-blue-100">
                {finding.category}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">{finding.description}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 self-end md:self-center shrink-0">
          <button
            onClick={handleVerifyFix}
            disabled={verifying}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              isFixed
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                : 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
            }`}
          >
            {verifying ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Re-Testing...</span>
              </>
            ) : isFixed ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Verify Fix</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#111827] bg-slate-100 hover:bg-slate-200 border border-slate-200 transition"
            aria-label="Toggle Details"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Verification Feedback Banner */}
      {verificationFeedback && (
        <div
          className={`mx-5 mb-4 p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
            verificationFeedback.new_status === 'verified_fixed'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {verificationFeedback.new_status === 'verified_fixed' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{verificationFeedback.message}</span>
          </div>
          <span className="text-[10px] opacity-75 font-mono">
            {new Date(verificationFeedback.timestamp || Date.now()).toLocaleTimeString()}
          </span>
        </div>
      )}

      {/* Expanded Accordion Body (Understand & Fix) */}
      {isExpanded && (
        <div className="px-5 pb-5 pt-4 border-t border-slate-200 space-y-5 bg-[#FAFAFA]">
          {/* Plain-English Explanation & Impact Box */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Plain-English Explanation &amp; Impact</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="space-y-1">
                <span className="text-slate-500 font-semibold">What This Means:</span>
                <p className="text-slate-700 leading-relaxed">
                  {finding.ai_explanation || finding.description}
                </p>
              </div>
              <div className="space-y-1">
                <span className="text-rose-700 font-semibold">What Could Go Wrong:</span>
                <p className="text-slate-700 leading-relaxed">
                  {finding.ai_impact || 'Exposes application to passive interception or exploitation.'}
                </p>
              </div>
            </div>

            {finding.ai_remediation_guide && (
              <div className="pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-700">
                <span className="font-semibold text-emerald-700">How to Fix It: </span>
                {finding.ai_remediation_guide}
              </div>
            )}
          </div>

          {/* Ready-to-Copy Prompt for Another AI Agent */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#111827] flex items-center gap-1.5 uppercase tracking-wider">
                <Terminal className="w-4 h-4 text-[#1D4ED8]" />
                Prompt for Another AI Agent (Cursor / ChatGPT / Claude / Copilot)
              </span>
              <button
                type="button"
                onClick={copyPrompt}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-[#1D4ED8] border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Prompt Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Prompt</span>
                  </>
                )}
              </button>
            </div>
            <pre className="rounded-xl bg-slate-900 border border-slate-800 p-4 font-mono text-xs text-slate-100 whitespace-pre-wrap leading-relaxed">
              {agentPrompt}
            </pre>
          </div>

          {/* Remediation Code Snippets */}
          {snippetKeys.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#111827] flex items-center gap-1.5 uppercase tracking-wider">
                  <Code2 className="w-4 h-4 text-[#1D4ED8]" />
                  Technical Configuration Snippets
                </span>
                <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                  {snippetKeys.map((key, idx) => (
                    <button
                      key={key}
                      onClick={() => setActiveSnippetTab(idx)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                        activeSnippetTab === idx
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-slate-600 hover:text-[#111827]'
                      }`}
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative group rounded-xl bg-slate-900 border border-slate-800 p-4 font-mono text-xs overflow-x-auto text-emerald-300">
                <pre>{snippets[snippetKeys[activeSnippetTab]]}</pre>
                <button
                  onClick={() => copySnippet(snippets[snippetKeys[activeSnippetTab]])}
                  className="absolute right-3 top-3 p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:text-white border border-slate-700 text-xs flex items-center gap-1 transition"
                  title="Copy Code"
                >
                  {copiedSnippet ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[10px] text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="text-[10px]">Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Concrete Raw Evidence Viewer */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <button
              onClick={() => setShowEvidence(!showEvidence)}
              className="w-full px-4 py-2.5 bg-white text-xs font-semibold text-slate-600 hover:text-[#111827] flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Captured Raw Evidence &amp; Response Attributes</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {showEvidence ? 'Hide Evidence' : 'Show Evidence'}
              </span>
            </button>

            {showEvidence && (
              <div className="p-4 bg-slate-900 border-t border-slate-200 font-mono text-[11px] text-slate-200 overflow-x-auto max-h-60">
                <pre>{JSON.stringify(finding.evidence || {}, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
