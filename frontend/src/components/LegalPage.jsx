import React from 'react';
import { Shield, ArrowLeft, FileText, Lock, Scale, CheckCircle2 } from 'lucide-react';

export const LegalPage = ({
  activeDoc = 'privacy', // 'privacy' | 'terms'
  onSwitchDoc,
  onBack,
  backLabel = 'Back to Home',
}) => {
  const isPrivacy = activeDoc === 'privacy';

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
              Legal &amp; Indian IT Compliance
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

      <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Navigation Sidebar */}
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-24 space-y-3">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
              Legal Documents
            </div>
            <button
              type="button"
              onClick={() => onSwitchDoc('privacy')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isPrivacy
                  ? 'bg-blue-50 text-[#1D4ED8]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-[#111827]'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Privacy Policy</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchDoc('terms')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                !isPrivacy
                  ? 'bg-blue-50 text-[#1D4ED8]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-[#111827]'
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>Terms &amp; Conditions</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-600">
            <div className="font-bold text-[#111827]">Governing Framework</div>
            <p className="leading-relaxed">
              Drafted in accordance with the Information Technology Act, 2000 (India), IT Rules 2011
              &amp; 2021, and the Digital Personal Data Protection Act, 2023.
            </p>
          </div>
        </aside>

        {/* Main Document Content */}
        <article className="flex-1 min-w-0 bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-8">
          {isPrivacy ? (
            <>
              <div className="border-b border-slate-200 pb-6 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                  <FileText className="w-4 h-4" />
                  <span>Privacy Policy (India IT Rules &amp; DPDP Act 2023)</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827]">
                  Privacy Policy
                </h1>
                <p className="text-xs text-slate-500">
                  Last Updated: December 2026 • Applies to VAJRA Web Security Scanner
                </p>
              </div>

              <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    1. Statutory Compliance &amp; Scope
                  </h2>
                  <p>
                    This Privacy Policy is published in compliance with Section 43A of the{' '}
                    <strong>Information Technology Act, 2000</strong>, Rule 4 of the{' '}
                    <strong>
                      Information Technology (Reasonable Security Practices and Procedures and
                      Sensitive Personal Data or Information) Rules, 2011
                    </strong>
                    , and the <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong> of
                    India. It explains how <strong>VAJRA</strong> collects, processes, stores, and
                    protects user data.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    2. Information We Collect
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Account &amp; Authentication Data:</strong> When you sign in via
                      Supabase Auth (Google OAuth, GitHub OAuth, or Email/Password), we collect your
                      email address, display name/username, and authentication provider identifier.
                    </li>
                    <li>
                      <strong>Domain Verification Records:</strong> Domain names and verification
                      challenge tokens generated to confirm ownership before scanning.
                    </li>
                    <li>
                      <strong>Passive Scan Results:</strong> Target URLs, HTTP response headers, TLS
                      certificate metadata, cookie attributes, and computed health scores. VAJRA
                      never collects visitor passwords, private databases, or internal application
                      files.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    3. Purpose &amp; Lawful Basis of Processing
                  </h2>
                  <p>
                    Your personal data is processed strictly with your explicit consent to
                    authenticate your workspace, verify domain authorization, generate plain-English
                    remediation guidance, and maintain your personal scan history. We do not sell,
                    rent, or trade your data to third-party advertisers.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    4. Reasonable Security Practices &amp; Data Retention
                  </h2>
                  <p>
                    In accordance with Section 43A of the IT Act, 2000, VAJRA enforces HTTPS/TLS
                    encryption in transit, Row Level Security (RLS) isolation in Supabase, and
                    strict access controls. Under the DPDP Act, 2023, you retain the{' '}
                    <strong>Right to Erasure</strong>: you may permanently delete individual scan
                    records or purge your entire scan history at any time from your Personal
                    Workspace with one click.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    5. Third-Party Processors
                  </h2>
                  <p>
                    VAJRA integrates with <strong>Supabase</strong> (authentication and database
                    services) and <strong>Google Gemini API</strong> (grounded remediation
                    explanations). Only observable header/finding metadata—never your personal
                    credentials—is sent for remediation enrichment.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    6. Grievance Officer &amp; Rights Notice
                  </h2>
                  <p>
                    In accordance with the Information Technology (Intermediary Guidelines and
                    Digital Media Ethics Code) Rules, 2021, any privacy inquiries or data deletion
                    requests may be directed to the VAJRA project maintainers:{' '}
                    <strong>
                      L. Penchala Prasad, P. Siva Rama Krishna, and N. Bala Sai Prakash
                    </strong>
                    .
                  </p>
                </section>
              </div>
            </>
          ) : (
            <>
              <div className="border-b border-slate-200 pb-6 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                  <Scale className="w-4 h-4" />
                  <span>Terms &amp; Conditions (Information Technology Act, 2000)</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111827]">
                  Terms and Conditions
                </h1>
                <p className="text-xs text-slate-500">
                  Last Updated: December 2026 • Applicable to All Users of VAJRA
                </p>
              </div>

              <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    1. Acceptance &amp; Legal Framework
                  </h2>
                  <p>
                    By accessing or using <strong>VAJRA</strong>, you agree to be bound by these
                    Terms and Conditions, governed by the laws of India including the{' '}
                    <strong>Information Technology Act, 2000</strong> and rules framed thereunder.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    2. Authorized Scanning Only (Section 43 &amp; Section 66 Compliance)
                  </h2>
                  <p>
                    Under <strong>Sections 43 and 66 of the Information Technology Act, 2000</strong>,
                    unauthorized access or testing of computer systems without the owner’s permission
                    is a punishable offense. You explicitly warrant that you will only scan websites
                    and domains that you own or have written authorization to test. VAJRA enforces
                    mandatory <strong>Domain Ownership Verification</strong> (via HTML Meta Tag,
                    /.well-known/ file, or DNS TXT record) prior to scanning public domains.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    3. Strictly Non-Destructive Passive Inspection
                  </h2>
                  <p>
                    VAJRA performs read-only, passive inspection of publicly served HTTP headers,
                    TLS/SSL certificates, cookies, and observable metadata. It does not perform
                    Denial-of-Service (DDoS), brute-force password guessing, SQL injection payloads,
                    or active exploitation.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    4. Intellectual Property &amp; Reserved Rights
                  </h2>
                  <p>
                    All software architecture, scanner modules, user interface designs,
                    documentation, and branding of <strong>VAJRA</strong> are the intellectual
                    property of and all rights are reserved to{' '}
                    <strong>
                      L. Penchala Prasad, P. Siva Rama Krishna, and N. Bala Sai Prakash
                    </strong>
                    .
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    5. Disclaimer &amp; Limitation of Liability
                  </h2>
                  <p>
                    VAJRA is provided for defensive auditing and educational purposes on an
                    &ldquo;as-is&rdquo; basis. A high Security Health Score reflects passive header
                    and transport hygiene and does not guarantee immunity against all security
                    threats. The authors are not liable for any indirect or consequential damages
                    arising from misuse of the tool or unverified third-party remediation changes.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="text-lg font-bold text-[#111827]">
                    6. Governing Law &amp; Jurisdiction
                  </h2>
                  <p>
                    These Terms shall be governed by and construed in accordance with the laws of
                    India, and any disputes shall be subject to the exclusive jurisdiction of the
                    competent courts in India.
                  </p>
                </section>
              </div>
            </>
          )}

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>Compliant with Indian IT Act, 2000 &amp; DPDP Act, 2023</span>
            </div>
            <div>
              © 2026 VAJRA • All rights reserved to L. Penchala Prasad, P. Siva Rama Krishna, and
              N. Bala Sai Prakash.
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
