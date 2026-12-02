import React, { useState } from 'react';
import {
  Shield,
  Globe,
  Lock,
  Code2,
  Server,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  LogIn,
  UserPlus,
  LayoutDashboard,
  AlertCircle,
  Info,
} from 'lucide-react';
import { COVERAGE_CATEGORIES, WORKFLOW_STEPS } from '../data/scannerCatalog';

const ICON_MAP = {
  tls: Lock,
  headers: Shield,
  cookies: Code2,
  indicators: Server,
};

const COLOR_STYLES = {
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  rose: 'bg-rose-50 text-rose-600 border-rose-100',
};

const SEVERITY_BADGE = {
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-blue-50 text-blue-700 border-blue-200',
  Info: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const LandingPage = ({
  user,
  onOpenAuth,
  onOpenOwasp,
  onOpenPanel,
}) => {
  // Static preview state only — never executes a scan from the landing page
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
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navbar matching Screenshots 1 & 2 */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">VAJRA X</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium border border-slate-200">
              Phase 1
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-500">
            <a href="#coverage" className="hover:text-slate-900 transition">
              Coverage
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition">
              Workflow
            </a>
            <button
              type="button"
              onClick={onOpenOwasp}
              className="hover:text-slate-900 transition"
            >
              OWASP Guides
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <button
                type="button"
                onClick={() => onOpenPanel('')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>My Panel</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Get Started</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section matching Screenshot 1 */}
        <section className="w-full px-4 sm:px-8 lg:px-12 pt-20 pb-24 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-medium">
            <Shield className="w-3.5 h-3.5" />
            <span>Developer Security Platform • Scan. Understand. Fix. Verify.</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-slate-900 leading-[1.12]">
            Know how secure your website
            <br />
            really is.
          </h1>

          <p className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Run safe, automated security checks on your live URL. Understand observable risks,
            why they exist, and learn how to resolve them with clear, actionable code.
          </p>

          {/* Static Scan Bar (No live scan executed from landing page) */}
          <div className="max-w-2xl mx-auto space-y-4 pt-2">
            <form
              onSubmit={handleStaticAnalyze}
              className="flex items-center bg-white border border-slate-200 rounded-full p-1.5 shadow-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition"
            >
              <div className="pl-4 pr-2 text-slate-400">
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
                className="flex-1 py-2.5 px-2 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm shrink-0"
              >
                Analyze
              </button>
            </form>

            <label className="inline-flex items-center gap-2 text-xs text-slate-500 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={authorizedChecked}
                onChange={(e) => setAuthorizedChecked(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>I confirm I own or am authorized to test this website.</span>
            </label>

            <div className="flex items-center justify-center flex-wrap gap-2 text-xs text-slate-400">
              <span>Sample URLs:</span>
              {['github.com', 'example.com', 'google.com'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setPreviewUrl(`https://${sample}`)}
                  className="px-3 py-1 rounded-full border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600 transition"
                >
                  {sample}
                </button>
              ))}
            </div>

            {staticNotice && (
              <div className="mt-3 p-4 rounded-2xl bg-blue-50 border border-blue-100 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-xs text-slate-700">
                  <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      Sign in required to run live security scans
                    </p>
                    <p className="text-slate-600">
                      The landing page preview is static. Sign in with Google, GitHub, or Email to
                      open your personal scanner panel and save scan history.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login', previewUrl.trim())}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition shrink-0"
                >
                  Sign In to Scan
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Phase 1 Detection Coverage Section matching Screenshot 2 */}
        <section id="coverage" className="border-t border-slate-100 bg-slate-50/50 py-20">
          <div className="w-full px-4 sm:px-8 lg:px-12 space-y-10">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Phase 1 Detection Coverage
              </h2>
              <p className="text-sm sm:text-base text-slate-500">
                High-value security signals evaluated safely from public web endpoints—26 passive
                checks across 4 core areas.
              </p>
            </div>

            {/* 4 Coverage Cards matching Screenshot 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {COVERAGE_CATEGORIES.map((cat) => {
                const IconComp = ICON_MAP[cat.id] || Shield;
                return (
                  <div
                    key={cat.id}
                    className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 hover:border-slate-300 transition"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`p-2.5 rounded-xl border ${COLOR_STYLES[cat.color]} shrink-0`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{cat.title}</h3>
                        <p className="text-xs text-slate-400">{cat.subtitle}</p>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                      {cat.description}
                    </p>

                    <ul className="space-y-2 pt-1">
                      {cat.bullets.map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Plain-English Task-by-Task Breakdown */}
            <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Every Check Explained in Plain English
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Select a category below to see each task VAJRA runs and what problems happen if
                    it fails—no technical background required.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold border border-blue-100 self-start">
                  26 Total Checks
                </span>
              </div>

              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2">
                {COVERAGE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveTaskTab(cat.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition border ${
                      activeTaskTab === cat.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cat.title} ({cat.tasks.length})
                  </button>
                ))}
              </div>

              {/* Tasks List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeCategory.tasks.map((task, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{task.name}</h4>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                          SEVERITY_BADGE[task.severity] || SEVERITY_BADGE.Info
                        }`}
                      >
                        {task.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800">What it checks: </span>
                      {task.plainEnglish}
                    </p>
                    <div className="flex items-start gap-1.5 text-xs text-slate-600 leading-relaxed pt-1">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-800">Issue if missing: </strong>
                        {task.issuesRaised}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="py-20 bg-white border-t border-slate-100">
          <div className="w-full px-4 sm:px-8 lg:px-12 space-y-10">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                How VAJRA X Works
              </h2>
              <p className="text-sm sm:text-base text-slate-500 max-w-2xl">
                Built around a safe four-step lifecycle so anyone can audit a website, understand the
                risks, apply the fix, and verify the result.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl bg-white border border-slate-200 space-y-3 hover:border-blue-200 transition"
                >
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold border border-blue-100">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs font-medium text-blue-600">{item.subtitle}</p>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* OWASP Guides & Account CTA Banner */}
        <section className="border-t border-slate-100 bg-slate-50/60 py-16 px-4 sm:px-8 lg:px-12">
          <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-8 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                <BookOpen className="w-4 h-4" />
                <span>OWASP Knowledge Base &amp; Personal Dashboard</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Explore OWASP security guides or sign in to scan your site.
              </h3>
              <p className="text-sm text-slate-500">
                Sign in with Google, GitHub, or Email &amp; Password to unlock your personal
                security panel, verify domains, and track your scan history.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenOwasp}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600 transition"
              >
                <span>OWASP Guides</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => (user ? onOpenPanel('') : onOpenAuth('signup'))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
              >
                <span>{user ? 'Open My Panel' : 'Create Free Account'}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-8 bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">VAJRA X</span>
            <span>• Safe, Non-Destructive Web Security Scanner</span>
          </div>
          <div>Industry Specialization Project 2026 – 2027</div>
        </div>
      </footer>
    </div>
  );
};
