import React, { useState } from 'react';
import {
  Shield,
  BookOpen,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Info,
} from 'lucide-react';
import { PASSIVE_CHAPTERS, BEYOND_URL_ATTACKS } from '../data/owaspDetailedGuide';
import {
  HttpsDiagram,
  ClickjackingDiagram,
  CookieDiagram,
  DdosDiagram,
  SqlInjectionDiagram,
  ScanCheckDiagram,
} from './GuideDiagrams';

const DIAGRAM_MAP = {
  https: HttpsDiagram,
  clickjacking: ClickjackingDiagram,
  cookie: CookieDiagram,
  ddos: DdosDiagram,
  sqli: SqlInjectionDiagram,
};

const SEVERITY_TEXT = {
  Critical: 'text-rose-700 bg-rose-50 border-rose-200',
  High: 'text-orange-700 bg-orange-50 border-orange-200',
  Medium: 'text-amber-700 bg-amber-50 border-amber-200',
  Low: 'text-blue-700 bg-blue-50 border-blue-200',
  Info: 'text-slate-600 bg-slate-100 border-slate-200',
};

export const OwaspGuideView = ({ onBack, backLabel = 'Back to Scanner' }) => {
  const [activeSection, setActiveSection] = useState('overview');

  const scrollTo = (id) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#111827]">VAJRA</span>
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium border border-slate-200">
              OWASP &amp; Security Guide
            </span>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>
        </div>
      </header>

      {/* Left-Anchored 3-Column Editorial Layout (GfG / TUF Style) */}
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Sticky Table of Contents */}
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-24 border-b lg:border-b-0 lg:border-r border-slate-200 pb-6 lg:pb-0 lg:pr-6 space-y-6">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Guide Contents
            </div>
            <p className="text-xs text-slate-500">
              Plain-English explanations for everyone
            </p>
          </div>

          <nav className="space-y-1 text-sm">
            <button
              type="button"
              onClick={() => scrollTo('overview')}
              className={`w-full text-left px-3 py-2 rounded-lg transition font-medium ${
                activeSection === 'overview'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              Overview: How VAJRA Works
            </button>

            <div className="pt-3 pb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              26 Passive Checks
            </div>
            {PASSIVE_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollTo(ch.id)}
                className={`w-full text-left px-3 py-2 rounded-lg transition text-xs font-medium ${
                  activeSection === ch.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {ch.number}: {ch.title}
              </button>
            ))}

            <div className="pt-3 pb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Beyond URL Scanning
            </div>
            <button
              type="button"
              onClick={() => scrollTo('beyond-url')}
              className={`w-full text-left px-3 py-2 rounded-lg transition text-xs font-medium ${
                activeSection === 'beyond-url'
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              DDoS, SQLi, XSS &amp; More (7 Attacks)
            </button>
          </nav>
        </aside>

        {/* Main Full-Width Reading Article */}
        <article className="flex-1 min-w-0 space-y-16">
          {/* Overview Section */}
          <section id="overview" className="scroll-mt-24 space-y-5 border-b border-slate-200 pb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-medium">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Complete Web Security &amp; OWASP Learning Guide</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Understanding Website Security Without the Jargon
            </h1>

            <p className="text-base text-slate-600 leading-relaxed">
              Think of a website like a house or a store. Security isn’t just one giant lock—it is a
              combination of locked doors, clear house rules, safe visitor wristbands, and making sure
              private blueprints aren’t taped to the front window.
            </p>

            <div className="p-5 rounded-xl bg-blue-50/60 border border-blue-100 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-blue-900">
                <Info className="w-4 h-4 text-blue-600" />
                <span>Why VAJRA Runs 26 Safe Checks (and Not Attacks Like DDoS)</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                When you give VAJRA a website URL, it acts like a polite building inspector walking
                around the outside with a clipboard. It checks <strong>26 public signals</strong>{' '}
                (encryption, certificates, browser security rules, cookies, and accidental server
                clues) without ever trying to break in or overload the site. Attacks like{' '}
                <strong>DDoS</strong> or <strong>SQL Injection</strong> cannot be tested safely from
                just a URL—those are explained in detail in the second half of this guide so you
                understand the full picture.
              </p>
            </div>
          </section>

          {/* 4 Passive Chapters (All 26 Checks) */}
          {PASSIVE_CHAPTERS.map((chapter) => {
            const DiagramComponent = chapter.diagram ? DIAGRAM_MAP[chapter.diagram] : null;
            return (
              <section
                key={chapter.id}
                id={chapter.id}
                className="scroll-mt-24 space-y-8 border-b border-slate-200 pb-12"
              >
                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    {chapter.number}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    {chapter.title}
                  </h2>
                  <p className="text-base text-slate-600 leading-relaxed">{chapter.intro}</p>
                </div>

                {DiagramComponent && <DiagramComponent />}

                <div className="divide-y divide-slate-200">
                  {chapter.items.map((item) => (
                    <div key={item.id} className="py-7 first:pt-2 last:pb-0 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            SEVERITY_TEXT[item.severity] || SEVERITY_TEXT.Info
                          }`}
                        >
                          {item.severity} Priority
                        </span>
                      </div>

                      <ScanCheckDiagram checkId={item.id} />

                      <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                        <p>
                          <strong className="text-slate-900">What it is: </strong>
                          {item.whatIsIt}
                        </p>
                        <p>
                          <strong className="text-rose-700">Why it makes your webpage weak: </strong>
                          {item.whyItMakesWeak}
                        </p>
                        <div className="pl-4 border-l-2 border-amber-400 bg-amber-50/40 py-2.5 pr-3 rounded-r-lg">
                          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>Real-Life Example</span>
                          </div>
                          <p className="text-sm text-slate-700">{item.realLifeExample}</p>
                        </div>
                        <div className="pl-4 border-l-2 border-emerald-500 bg-emerald-50/40 py-2.5 pr-3 rounded-r-lg">
                          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>How to Overcome It</span>
                          </div>
                          <p className="text-sm text-slate-700">{item.howToOvercome}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          {/* Part 5: Attacks That Cannot Be Done By Having Only a URL */}
          <section id="beyond-url" className="scroll-mt-24 space-y-8 pb-12">
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Part 5 • Beyond Passive URL Scanning
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Major Web Attacks That Cannot Be Tested From Just a URL
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Many people ask why a URL scanner doesn’t test for attacks like{' '}
                <strong>DDoS</strong>, <strong>SQL Injection</strong>, or{' '}
                <strong>Brute Force</strong>. Those attacks require actively flooding a server,
                submitting harmful commands into databases, or logging into user accounts—which
                would damage live websites. Below is a clear breakdown of how each one works and
                how websites defend against them.
              </p>
            </div>

            <div className="divide-y divide-slate-200">
              {BEYOND_URL_ATTACKS.map((atk) => {
                const DiagramComponent = atk.diagram ? DIAGRAM_MAP[atk.diagram] : null;
                return (
                  <div key={atk.id} className="py-8 first:pt-2 space-y-4">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-blue-600">{atk.category}</span>
                      <h3 className="text-xl font-bold text-slate-900">{atk.name}</h3>
                    </div>

                    {DiagramComponent && <DiagramComponent />}

                    <div className="p-3.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                      <strong className="text-slate-900">
                        Why a URL-only scanner cannot test this:{' '}
                      </strong>
                      {atk.whyUrlCannotTest}
                    </div>

                    <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                      <p>
                        <strong className="text-slate-900">What it is: </strong>
                        {atk.whatIsIt}
                      </p>
                      <p>
                        <strong className="text-rose-700">Why it makes your webpage weak: </strong>
                        {atk.whyItMakesWeak}
                      </p>
                      <div className="pl-4 border-l-2 border-amber-400 bg-amber-50/40 py-2.5 pr-3 rounded-r-lg">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Real-Life Example</span>
                        </div>
                        <p className="text-sm text-slate-700">{atk.realLifeExample}</p>
                      </div>
                      <div className="pl-4 border-l-2 border-emerald-500 bg-emerald-50/40 py-2.5 pr-3 rounded-r-lg">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>How to Overcome It</span>
                        </div>
                        <p className="text-sm text-slate-700">{atk.howToOvercome}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </article>

        {/* Slim Right Rail (TUF / GfG / W3Schools Sponsored Links) */}
        <aside className="hidden xl:flex w-64 shrink-0 flex-col gap-5 sticky top-24 pr-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Sponsored</span>
              <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
                Ad
              </span>
            </div>
            <h4 className="text-sm font-bold text-[#111827]">takeUforward (TUF)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              DSA, System Design, and Core CS prep for engineering interviews.
            </p>
            <a
              href="https://takeuforward.org/"
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Visit takeuforward.org →
            </a>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Sponsored</span>
              <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
                Ad
              </span>
            </div>
            <h4 className="text-sm font-bold text-[#111827]">GeeksforGeeks Security</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Secure programming and cyber security articles for developers.
            </p>
            <a
              href="https://www.geeksforgeeks.org/cyber-security-tutorial/"
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Explore GeeksforGeeks →
            </a>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Sponsored</span>
              <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
                Ad
              </span>
            </div>
            <h4 className="text-sm font-bold text-[#111827]">W3Schools Cyber Security</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Interactive web security, HTTP, and safe coding tutorials.
            </p>
            <a
              href="https://www.w3schools.com/cybersecurity/"
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Learn on W3Schools →
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};
