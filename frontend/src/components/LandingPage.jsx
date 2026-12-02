import React, { useState } from 'react';
import {
  Shield,
  Globe,
  Lock,
  Code2,
  Server,
  Check,
  ArrowRight,
  BookOpen,
  LogIn,
  UserPlus,
  LayoutDashboard,
  AlertCircle,
  Info,
  ShieldCheck,
  Search,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { COVERAGE_CATEGORIES, WORKFLOW_STEPS } from '../data/scannerCatalog';

const ICON_MAP = {
  tls: Lock,
  headers: Shield,
  cookies: Code2,
  indicators: Server,
};

const WORKFLOW_ICONS = [ShieldCheck, Search, Sparkles, CheckCircle2];

const SEVERITY_PILL = {
  Critical: 'text-rose-700 bg-rose-50 border-rose-200',
  High: 'text-orange-700 bg-orange-50 border-orange-200',
  Medium: 'text-amber-700 bg-amber-50 border-amber-200',
  Low: 'text-slate-700 bg-slate-100 border-slate-200',
  Info: 'text-slate-600 bg-slate-50 border-slate-200',
};

export const LandingPage = ({
  user,
  onOpenAuth,
  onOpenOwasp,
  onOpenLegal,
  onOpenPanel,
}) => {
  const [previewUrl, setPreviewUrl] = useState('');
  const [authorizedChecked, setAuthorizedChecked] = useState(true);
  const [staticNotice, setStaticNotice] = useState(false);
  const [activeTaskTab, setActiveTaskTab] = useState('tls');

  const handleStaticAnalyze = (e) => {
    e.preventDefault();
    if (user) {
      onOpenPanel(previewUrl.trim());
      return;
    }
    setStaticNotice(true);
  };

  const activeCategory =
    COVERAGE_CATEGORIES.find((c) => c.id === activeTaskTab) || COVERAGE_CATEGORIES[0];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#111827]">VAJRA</span>
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium border border-slate-200">
              v1.0
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#coverage" className="hover:text-[#111827] transition">
              Coverage
            </a>
            <a href="#checks" className="hover:text-[#111827] transition">
              All 26 Checks
            </a>
            <a href="#workflow" className="hover:text-[#111827] transition">
              Workflow
            </a>
            <button
              type="button"
              onClick={onOpenOwasp}
              className="hover:text-[#111827] transition"
            >
              OWASP Guides
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <button
                type="button"
                onClick={() => onOpenPanel('')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#111827] text-white hover:bg-slate-800 transition"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>My Panel</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-[#111827] hover:bg-slate-100 transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Get Started</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="w-full flex flex-col xl:flex-row gap-8 items-start">
          {/* Left / Main Content Column (Uses full left & center space) */}
          <div className="flex-1 min-w-0 space-y-12">
            {/* Hero Section (2-Column Split utilizing middle/right space) */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Headline & Static Scan Bar */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    <span>Developer Security Platform • Scan, Understand, Fix, Verify</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#111827] leading-[1.12]">
                    Know how secure your website really is.
                  </h1>

                  <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                    Run safe, automated security checks on your live URL. Understand observable
                    risks in plain English, see why they matter, and resolve them with verified
                    guidance.
                  </p>

                  {/* Static Scan Bar (Preview only on landing page) */}
                  <div className="space-y-3.5 pt-2">
                    <form
                      onSubmit={handleStaticAnalyze}
                      className="flex items-center bg-white border border-slate-300 rounded-xl p-1.5 shadow-xs focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-blue-100 transition"
                    >
                      <div className="pl-3.5 pr-2 text-slate-400">
                        <Globe className="w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        value={previewUrl}
                        onChange={(e) => {
                          setPreviewUrl(e.target.value);
                          if (staticNotice) setStaticNotice(false);
                        }}
                        placeholder="Enter a web page URL, e.g. https://example.com"
                        className="flex-1 py-2.5 px-2 text-sm text-[#111827] placeholder-slate-400 bg-transparent focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition shrink-0"
                      >
                        Analyze
                      </button>
                    </form>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 px-1">
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={authorizedChecked}
                          onChange={(e) => setAuthorizedChecked(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8]"
                        />
                        <span>I confirm I own or am authorized to test this website.</span>
                      </label>

                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">Try:</span>
                        {['github.com', 'example.com', 'google.com'].map((sample) => (
                          <button
                            key={sample}
                            type="button"
                            onClick={() => setPreviewUrl(`https://${sample}`)}
                            className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-[#111827] transition"
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    </div>

                    {staticNotice && (
                      <div className="mt-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5 text-xs text-slate-700">
                          <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-[#111827]">
                              Sign in to run live security scans
                            </p>
                            <p className="text-slate-600">
                              The landing page bar is a static preview. Sign in with Google, GitHub,
                              or Email to open your personal workspace and save scan history.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenAuth('login', previewUrl.trim())}
                          className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition shrink-0"
                        >
                          Sign In to Scan
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Sample Security Audit Preview (fills middle/right space cleanly) */}
                <div className="lg:col-span-5 bg-[#FAFAFA] border border-slate-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Sample Audit Report
                      </div>
                      <div className="text-xs font-mono font-semibold text-[#111827] mt-0.5">
                        https://example.com
                      </div>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-center">
                      <div className="text-base font-bold text-emerald-700">84/100</div>
                      <div className="text-[10px] font-medium text-emerald-600">Health Score</div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                      <div className="flex items-center gap-2 font-medium text-[#111827]">
                        <Lock className="w-3.5 h-3.5 text-emerald-600" />
                        <span>TLS / HTTPS Encryption</span>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        TLS 1.3 Active
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                      <div className="flex items-center gap-2 font-medium text-[#111827]">
                        <Shield className="w-3.5 h-3.5 text-amber-600" />
                        <span>HTTP Security Headers</span>
                      </div>
                      <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                        CSP Recommended
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                      <div className="flex items-center gap-2 font-medium text-[#111827]">
                        <Code2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Cookie &amp; Session Flags</span>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        HttpOnly • Secure
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200">
                      <div className="flex items-center gap-2 font-medium text-[#111827]">
                        <Server className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Server Banner Clues</span>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        No Leaks
                      </span>
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Includes AI plain-English fix guide</span>
                    <button
                      type="button"
                      onClick={onOpenOwasp}
                      className="font-semibold text-[#1D4ED8] hover:underline"
                    >
                      View OWASP Guide →
                    </button>
                  </div>
                </div>
              </div>

              {/* Key Pillars Strip */}
              <div className="mt-10 pt-7 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 text-[#111827] shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#111827]">26 Passive Checks</div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Audits TLS, security headers, cookies, and leaks without touching live data.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 text-[#111827] shrink-0">
                    <BookOpen className="w-4 h-4 text-[#1D4ED8]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#111827]">Plain-English Reports</div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Clear explanations anyone can understand, plus ready-to-copy AI agent prompts.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 text-[#111827] shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#1D4ED8]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#111827]">1-Click Fix Verification</div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Re-test any finding after deploying a fix and update your score instantly.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Phase 1 Detection Coverage Section */}
            <section id="coverage" className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                    Detection Coverage
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
                    What VAJRA Inspects on Every Scan
                  </h2>
                </div>
                <p className="text-sm text-slate-600 max-w-md">
                  Four non-destructive modules inspect public HTTP responses, TLS certificates,
                  cookies, and exposed server metadata.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {COVERAGE_CATEGORIES.map((cat) => {
                  const IconComp = ICON_MAP[cat.id] || Shield;
                  return (
                    <div
                      key={cat.id}
                      className="p-6 rounded-xl bg-white border border-slate-200 space-y-4 hover:border-slate-300 transition"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="p-2.5 rounded-lg bg-slate-100 text-[#1D4ED8] border border-slate-200/80 shrink-0">
                          <IconComp className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#111827]">{cat.title}</h3>
                          <p className="text-xs text-slate-500">{cat.subtitle}</p>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">{cat.description}</p>

                      <ul className="space-y-2 pt-2 border-t border-slate-100">
                        {cat.bullets.map((b, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                          >
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Clean Editorial Table of All 26 Checks */}
            <section id="checks" className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                    Complete Check Reference
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
                    All 26 Security Checks in Plain English
                  </h2>
                  <p className="text-sm text-slate-600">
                    Switch categories to see what each check tests and what goes wrong if it fails.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start">
                  {COVERAGE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveTaskTab(cat.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                        activeTaskTab === cat.id
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-slate-600 hover:text-[#111827]'
                      }`}
                    >
                      {cat.title.split(' ')[0]} ({cat.tasks.length})
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 bg-white">
                {activeCategory.tasks.map((task, idx) => (
                  <div
                    key={idx}
                    className="p-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start hover:bg-slate-50/70 transition"
                  >
                    <div className="lg:col-span-4 flex items-start justify-between lg:justify-start gap-3">
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-[#111827]">{task.name}</h4>
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            SEVERITY_PILL[task.severity] || SEVERITY_PILL.Info
                          }`}
                        >
                          {task.severity}
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      <span className="font-semibold text-[#111827]">Checks: </span>
                      {task.plainEnglish}
                    </div>

                    <div className="lg:col-span-4 text-xs sm:text-sm text-slate-600 leading-relaxed flex items-start gap-1.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#111827]">Risk: </strong>
                        {task.issuesRaised}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Workflow Section */}
            <section id="workflow" className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Process
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
                  How VAJRA Works
                </h2>
                <p className="text-sm text-slate-600 max-w-2xl">
                  A structured four-stage workflow designed so developers and non-technical owners
                  can collaborate safely.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {WORKFLOW_STEPS.map((item, index) => {
                  const StepIcon = WORKFLOW_ICONS[index] || Shield;
                  return (
                    <div key={item.step} className="space-y-2.5 border-t-2 border-slate-200 pt-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#1D4ED8]">
                          STEP {item.step}
                        </span>
                        <StepIcon className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#111827]">{item.title}</h3>
                        <p className="text-xs font-medium text-slate-500">{item.subtitle}</p>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* OWASP Guides & Account CTA */}
            <section className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-6 sm:p-8 rounded-xl bg-white border border-slate-200">
              <div className="space-y-1.5 max-w-xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                  <BookOpen className="w-4 h-4" />
                  <span>OWASP Knowledge Base &amp; Personal Workspace</span>
                </div>
                <h3 className="text-xl font-bold text-[#111827]">
                  Learn how common web attacks work or sign in to scan your site.
                </h3>
                <p className="text-sm text-slate-600">
                  Read our plain-English OWASP guide covering all 26 checks plus DDoS, SQL
                  Injection, and XSS—or sign in with Google, GitHub, or Email.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onOpenOwasp}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-white border border-slate-300 text-[#111827] hover:bg-slate-50 transition"
                >
                  <span>Read OWASP Guide</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => (user ? onOpenPanel('') : onOpenAuth('signup'))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition"
                >
                  <span>{user ? 'Open My Panel' : 'Create Free Account'}</span>
                </button>
              </div>
            </section>
          </div>

          {/* Slim Right Sidebar (TUF / GfG / W3Schools Sponsored & Learning Links) */}
          <aside className="hidden xl:flex w-72 shrink-0 flex-col gap-5 sticky top-24 pr-1">
            {/* Ad 1: TakeUForward (TUF) */}
            <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <span>Sponsored • Learning</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">Ad</span>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-[#111827]">
                  takeUforward (TUF)
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Structured DSA, System Design, and core Computer Science interview preparation for
                  developers.
                </p>
              </div>
              <a
                href="https://takeuforward.org/"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#111827] text-white hover:bg-slate-800 transition flex items-center justify-center gap-1.5"
              >
                <span>Visit takeuforward.org</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Ad 2: GeeksforGeeks Secure Programming */}
            <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <span>Sponsored • Security</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">Ad</span>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-[#111827]">
                  GeeksforGeeks Cyber Security
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Secure programming tutorials, network defense guides, and OWASP vulnerability
                  walkthroughs.
                </p>
              </div>
              <a
                href="https://www.geeksforgeeks.org/cyber-security-tutorial/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                <span>Explore GeeksforGeeks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Ad 3: W3Schools */}
            <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <span>Sponsored • Web Docs</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">Ad</span>
              </div>
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-[#111827]">
                  W3Schools Cyber Security
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Beginner-friendly tutorials on HTTP, TLS, web security, and safe coding
                  fundamentals.
                </p>
              </div>
              <a
                href="https://www.w3schools.com/cybersecurity/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                <span>Learn on W3Schools</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </div>
      </main>

      {/* Rich Multi-Column Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200">
            {/* Column 1: Brand & Mission */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#1D4ED8] flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <span className="text-base font-bold text-[#111827]">VAJRA</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                An AI-assisted, non-destructive web security scanner built to bridge vulnerability
                detection with plain-English education and verified fixes.
              </p>
              <div className="text-xs font-medium text-slate-500">
                Scan • Understand • Fix • Verify
              </div>
            </div>

            {/* Column 2: Platform */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
                Platform
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <a href="#coverage" className="hover:text-[#1D4ED8] transition">
                    Detection Coverage (4 Modules)
                  </a>
                </li>
                <li>
                  <a href="#checks" className="hover:text-[#1D4ED8] transition">
                    All 26 Security Checks
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:text-[#1D4ED8] transition">
                    4-Stage Verification Workflow
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => (user ? onOpenPanel('') : onOpenAuth('login'))}
                    className="hover:text-[#1D4ED8] transition"
                  >
                    {user ? 'Personal Security Panel' : 'Sign In / Create Account'}
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Security Guides */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
                Learning &amp; OWASP
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={onOpenOwasp}
                    className="hover:text-[#1D4ED8] transition"
                  >
                    OWASP &amp; Plain-English Guide
                  </button>
                </li>
                <li>
                  <a
                    href="https://owasp.org/www-project-top-ten/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#1D4ED8] transition"
                  >
                    OWASP Top 10 Reference
                  </a>
                </li>
                <li>
                  <a
                    href="https://letsencrypt.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#1D4ED8] transition"
                  >
                    SSL/TLS &amp; HTTPS Best Practices
                  </a>
                </li>
                <li>
                  <a
                    href="https://securitytxt.org/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#1D4ED8] transition"
                  >
                    RFC 9116 security.txt Standard
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Legal & Compliance */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
                Legal &amp; Indian IT Compliance
              </h4>
              <ul className="space-y-2 text-xs text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenLegal && onOpenLegal('privacy')}
                    className="hover:text-[#1D4ED8] transition"
                  >
                    Privacy Policy (IT Rules &amp; DPDP Act)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenLegal && onOpenLegal('terms')}
                    className="hover:text-[#1D4ED8] transition"
                  >
                    Terms &amp; Conditions (IT Act, 2000)
                  </button>
                </li>
              </ul>
              <p className="text-xs text-slate-500 leading-relaxed pt-1">
                Strictly passive inspection—domain ownership verification is enforced prior to
                scanning.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              © 2026 VAJRA. All rights reserved to{' '}
              <span className="font-semibold text-[#111827]">
                L. Penchala Prasad, P. Siva Rama Krishna, and N. Bala Sai Prakash
              </span>
              .
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenLegal && onOpenLegal('privacy')}
                className="hover:text-[#1D4ED8] transition"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal && onOpenLegal('terms')}
                className="hover:text-[#1D4ED8] transition"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
