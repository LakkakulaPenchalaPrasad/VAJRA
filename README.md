# VAJRA — Safe Web Security Scanner & Learning Platform

**Live Application:** [https://vajra-blush.vercel.app/](https://vajra-blush.vercel.app/)

> **Industry Specialization Project (2026 – 2027)**  
> **Authors & Rights Reserved:** L. Penchala Prasad • P. Siva Rama Krishna • N. Bala Sai Prakash

---

## What is VAJRA? (In Plain English)

Imagine walking around the outside of a house with a checklist to see if the front door has a deadbolt, if the windows are shut, and if the alarm sticker is visible—**without ever trying to break in**.

**VAJRA** does the exact same thing for websites. It is a **safe, look-only ("passive") web security scanner** built so that both developers and non-technical website owners can:

1. **Scan** — Safely check a website’s public security settings using **26 non-destructive checks**.
2. **Understand** — Read plain-English explanations (with everyday analogies) of what is wrong and why it matters.
3. **Fix** — Get step-by-step instructions, configuration snippets, and a **ready-to-copy AI Agent Prompt** to paste into ChatGPT, Claude, Cursor, or Copilot to fix the issue automatically.
4. **Verify** — Re-test any single issue with one click (**Verify Fix**) after deploying changes and watch your **0–100 Security Health Score** update in real time.

---

## Live Demo & Key Features

- **Live Web App:** [https://vajra-blush.vercel.app/](https://vajra-blush.vercel.app/)
- **Static Landing Page & Interactive OWASP Guide:**
  - Learn how all **26 passive checks** work with visual before/after diagrams and real-life examples.
  - Understand **7 major attacks beyond URL-only scanning** (such as **DDoS**, **SQL Injection**, **XSS**, **Brute Force**, **CSRF**, **Broken Access Control / IDOR**, and **Phishing**) and why ethical scanners never run destructive attacks on live sites.
- **Secure Accounts via Supabase Auth:**
  - Sign up and sign in with **Google**, **GitHub**, or **Email & Password** (with duplicate-email protection, **Forgot Password** email recovery, and mandatory **Privacy Policy & Terms** consent).
- **Personal Security Workspace:**
  - Mandatory **Domain Ownership Verification** (HTML `<meta>` tag, `/.well-known/vajra-challenge.txt`, or DNS `TXT` record) before scanning any public domain.
  - **AI-Grounded Reports (Google Gemini + Deterministic Security KB):** Plain-English impact analysis, framework snippets, and a 1-click **Copy Prompt for Another AI Agent** button.
  - **Audit-Safe Scan History:** Users can remove scans from their personal view while the database retains a soft-delete audit flag (`is_deleted`, `deleted_at`) for administrative review if any policy violation occurs.
- **Indian IT Rules & Privacy Compliance:**
  - Dedicated **Privacy Policy** and **Terms & Conditions** pages aligned with the **Information Technology Act, 2000** (Sections 43, 43A, 66), **IT Rules 2011 & 2021**, and the **DPDP Act, 2023**.

---

## What VAJRA Checks (26 Passive Checks in 4 Areas)

| Area | Checks | What It Means in Everyday Terms |
| :--- | :---: | :--- |
| **1. Encryption & Certificates (TLS / SSL)** | **6** | Checks if the site uses locked `https://`, redirects `http://` visitors automatically, has a valid (non-expired, trusted) digital certificate, and uses modern TLS 1.2 / 1.3. |
| **2. Browser Security Rules (HTTP Headers)** | **11** | Checks if the website sends safety rules to your browser (`HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) to block clickjacking and script injection. |
| **3. Cookie & Session Safety** | **4** | Checks if login cookies have `Secure`, `HttpOnly`, and `SameSite` flags so attackers cannot intercept or steal user sessions. |
| **4. Information Leaks & Clues** | **5** | Checks if the server accidentally reveals exact software versions (`Server`, `X-Powered-By`, fingerprint headers), loads insecure `http://` assets inside an `https://` page, or lacks a `security.txt` contact file. |

### How the 0–100 Security Health Score Works
Every scan starts at **100 points**, and points are deducted per finding:
- **Critical:** `-25` points
- **High:** `-15` points
- **Medium:** `-8` points
- **Low:** `-3` points
- **Info:** `0` points *(informational notices, such as confirming TLS 1.3 is active)*

---

## System Architecture & Tech Stack

```
+-------------------------------------------------------------------------+
|                   Frontend (Vercel — React + Vite)                      |
|   Landing Page • OWASP Visual Guide • Legal Pages • Personal Workspace  |
|   Auth: Supabase (Google OAuth, GitHub OAuth, Email/Password, Recovery) |
+------------------------------------+------------------------------------+
                                     | REST API (Axios / JSON)
                                     v
+-------------------------------------------------------------------------+
|                    Backend (Render — Python FastAPI)                    |
|   Domain Verification Engine • 4 Concurrent Passive Scanner Modules     |
|   Gemini AI Remediation + Knowledge Base • Fix Verifier • Audit History |
+------------------------------------+------------------------------------+
                                     | SQLAlchemy Async + Alembic
                                     v
+-------------------------------------------------------------------------+
|         Database (Supabase PostgreSQL / Local SQLite Fallback)          |
+-------------------------------------------------------------------------+
```

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, `@supabase/supabase-js`, Axios
- **Backend:** Python 3.10+, FastAPI, Uvicorn, SQLAlchemy (Async), Alembic, HTTPX, DNSPython, Cryptography, Google GenAI SDK (`google-genai`)
- **Database & Auth:** Supabase (PostgreSQL + OAuth + RLS) with automatic SQLite fallback (`aiosqlite`) for offline local development

---

## Project Structure

```
VAJRA/
├── backend/
│   ├── alembic/                     # Database migrations (initial schema + soft-delete audit)
│   ├── app/
│   │   ├── api/                     # FastAPI routes (verify, scan, history & admin audit)
│   │   ├── models/                  # SQLAlchemy ORM models (DomainVerification, Scan, Finding)
│   │   ├── scanners/                # 4 passive scanners (tls, headers, cookies, indicators)
│   │   ├── schemas/                 # Pydantic v2 request/response schemas
│   │   ├── services/                # Verification, orchestrator, AI remediation, fix verifier
│   │   ├── config.py                # Environment settings
│   │   ├── database.py              # Async engine (PostgreSQL/asyncpg + SQLite fallback)
│   │   └── main.py                  # FastAPI entrypoint & lifespan
│   ├── tests/                       # Self-contained automated test suites
│   ├── .env.example                 # Backend environment template
│   └── requirements.txt             # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/              # LandingPage, OwaspGuideView, AuthPage, PersonalizedPanel, LegalPage, etc.
│   │   ├── data/                    # Plain-English catalog & OWASP guide content
│   │   ├── lib/supabase.js          # Supabase client initialization
│   │   ├── services/api.js          # Backend API client
│   │   └── App.jsx                  # Main router & security guards
│   ├── .env.example                 # Frontend environment template
│   ├── vercel.json                  # Vercel SPA rewrite configuration
│   └── package.json
├── scripts/
│   ├── supabase_setup.sql           # Supabase tables, RLS policies, profile trigger & email check RPC
│   └── migrate_sqlite_to_postgres.py
├── run_vajra.ps1                    # Windows 1-click launcher (auto-bootstraps venv & node_modules)
├── run_vajra.bat                    # Windows batch wrapper
├── docker-compose.yml               # Optional local PostgreSQL 16 container
├── SUPABASE_SETUP.md                # Step-by-step Supabase OAuth & DB setup guide
└── VAJRA_SCANS_GUIDE.md             # Plain-English reference of all 26 checks
```

---

## Running Locally

### Option A: 1-Click Launch (Windows)
Double-click `run_vajra.bat` or run in PowerShell:
```powershell
.\run_vajra.ps1
```
This automatically creates `backend\venv`, copies `backend\.env`, installs `frontend\node_modules` if missing, runs database migrations, and starts both servers (`http://127.0.0.1:5173` and `http://127.0.0.1:8000`).

### Option B: Manual Setup

1. **Backend (FastAPI):**
   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\pip install -r requirements.txt
   copy .env.example .env
   .\venv\Scripts\python -m alembic upgrade head
   .\venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```

2. **Frontend (React + Vite):**
   ```powershell
   cd frontend
   npm install
   copy .env.example .env
   npm run dev
   ```

---

## Running Automated Tests

All backend tests run against isolated test databases and self-contained local mock servers:

```powershell
# Phase 1: Domain verification & 4 passive scanner modules
.\backend\venv\Scripts\python.exe -u backend\tests\test_phase1.py

# Phases 2 & 3: AI remediation, Verify Fix engine & soft-delete audit history
.\backend\venv\Scripts\python.exe -u backend\tests\test_phase2_3.py
```

---

## Security & Legal Notice

- **Strictly Non-Destructive:** VAJRA only performs read-only passive inspections of public HTTP responses, cookies, and TLS handshakes.
- **Authorized Testing Only:** Scanning third-party domains without explicit permission is prohibited under Sections 43 and 66 of the **Information Technology Act, 2000 (India)**.
- **License / Rights:** © 2026 VAJRA. All rights reserved to **L. Penchala Prasad**, **P. Siva Rama Krishna**, and **N. Bala Sai Prakash**.
