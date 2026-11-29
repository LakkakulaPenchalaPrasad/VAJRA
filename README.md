# VAJRA: AI-Powered Web Security Scanner

> **Industry Specialization Project (2026 – 2027 ODD SEMESTER)**  
> **Authors:**  
> • P SIVA RAMA KRISHNA (`99230040908`)  
> • L PENCHALA PRASAD (`99230040982`)  
---

## 🛡️ Project Overview

**VAJRA** bridges the gap between vulnerability detection and developer-friendly remediation through an end-to-end, four-stage workflow: **Scan $\rightarrow$ Understand $\rightarrow$ Fix $\rightarrow$ Verify**.

Existing web scanners (such as Nikto, Burp Suite, or OWASP ZAP) produce voluminous vulnerability reports that are difficult for developers to interpret, lack contextual code fixes, and require context switching across security manuals. **VAJRA** solves this by:
1. **Safe & Authorized Scanning**: Requiring domain ownership verification (HTML `<meta>` tag, `/.well-known/` challenge file, or DNS `TXT` record) before allowing scans.
2. **Non-Destructive Passive Auditing**: Safely testing TLS configurations, HTTP security headers, cookie attributes, and observable information leaks without active exploitation, fuzzing, or DDoS.
3. **Concrete Evidence Capture**: Recording exact raw headers, cookies, and TLS certificate metadata as incontrovertible proof for every finding.
4. **AI-Powered Grounded Remediation**: Leveraging LLM grounding and an application security knowledge base to explain the root cause and real-world impact, providing copy-pasteable configuration snippets (Nginx, Apache, Express.js, FastAPI, Django).
5. **Instant Re-Scan & Verification ("Verify Fix")**: Allowing developers to re-test single issues on demand with one click to confirm when fixes are active and dynamically update security health scores.
6. **Privacy by Default & Data Control**: Including a scan history dashboard with 1-click permanent deletion of stored records.

---

## 🏛️ System Architecture

```
+-----------------------------------------------------------------------------------------+
|                                    VAJRA Frontend                                       |
|                  React 18 + Vite + Tailwind CSS + Lucide Icons                          |
|  [ Target Input ] -> [ Domain Verification Modal ] -> [ Scan Dashboard ] -> [ History ]|
+--------------------------------------------+--------------------------------------------+
                                             | REST JSON (Axios)
                                             v
+-----------------------------------------------------------------------------------------+
|                                 FastAPI Backend Server                                  |
|                                                                                         |
|  1. Domain Authorization Engine                                                         |
|     - HTML Meta Tag: <meta name="vajra-verification" content="...">                    |
|     - Well-Known File: https://<domain>/.well-known/vajra-challenge.txt                 |
|     - DNS TXT Record: _vajra-challenge.<domain>                                         |
|                                                                                         |
|  2. Non-Destructive Scanner Modules                                                     |
|     - TLS/SSL: Expiry, validity, protocol versions (TLS 1.2/1.3), HTTP->HTTPS redirects |
|     - Security Headers: HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer   |
|     - Cookie Security: Secure, HttpOnly, SameSite attributes                            |
|     - Observable Indicators: Server banner leaks, X-Powered-By, RFC 9116 security.txt  |
|                                                                                         |
|  3. Evidence Extractor & AI Remediation Engine                                          |
|     - Strict Pydantic Grounding (Gemini API + Deterministic AppSec Knowledge Base)      |
|     - Multi-framework code snippets (Nginx, Apache, Express.js, FastAPI, Django)       |
|                                                                                         |
|  4. Fix Verification Engine & History Controller                                        |
|     - Targeted single-finding re-scan endpoint ("Verify Fix")                           |
|     - One-click GDPR-compliant scan history purge                                      |
+--------------------------------------------+--------------------------------------------+
                                             |
                               +-------------+-------------+
                               |                           |
                               v                           v
                      [ SQLite Database ]         [ Gemini / LLM API ]
                     (Scans, Audits, Evidence)   (Strict Grounded Prompts)
```

---

## 📂 Directory Structure

```
isp_project/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI application entrypoint & middleware
│   │   ├── config.py                # App configuration, settings, environment
│   │   ├── database.py              # SQLite async engine and session factory
│   │   ├── models/                  # SQLAlchemy ORM models (Scan, Finding, DomainVerification)
│   │   ├── schemas/                 # Pydantic v2 schemas for requests & responses
│   │   ├── scanners/                # Passive non-destructive scanner modules
│   │   │   ├── base.py              # Base abstract scanner
│   │   │   ├── tls_scanner.py       # TLS/SSL, certificate expiry, HTTPS redirects
│   │   │   ├── headers_scanner.py   # HSTS, CSP, XFO, XCTO, Referrer-Policy
│   │   │   ├── cookies_scanner.py   # Secure, HttpOnly, SameSite attributes
│   │   │   └── indicators.py        # Server banners, X-Powered-By, security.txt
│   │   ├── services/
│   │   │   ├── verification.py      # Meta tag, .well-known, and DNS TXT verification
│   │   │   ├── scanner_orchestrator.py # Concurrent async scanner execution & scoring
│   │   │   ├── ai_remediation.py    # Grounded AI explanation & multi-framework snippets
│   │   │   └── fix_verifier.py      # Re-test specific finding ("Verify Fix")
│   │   └── api/
│   │       ├── routes_verify.py     # Domain verification endpoints
│   │       ├── routes_scan.py       # Scan execution & "Verify Fix" endpoints
│   │       └── routes_history.py    # Scan history & privacy purge endpoints
│   ├── tests/
│   │   ├── test_phase1.py           # Core scanner & domain verification test suite
│   │   └── test_phase2_3.py         # AI remediation, verify fix & history test suite
│   ├── requirements.txt             # Python dependencies
│   └── .env.example                 # Environment configuration template
│
├── frontend/
│   ├── index.html                   # HTML5 template with dark theme
│   ├── package.json                 # React, Vite, Tailwind CSS, Lucide icons
│   ├── vite.config.js               # Vite configuration (port 5173)
│   ├── tailwind.config.js           # Custom theme colors and dark mode
│   └── src/
│       ├── components/
│       │   ├── Navbar.jsx           # Top navigation with status badge & theme toggle
│       │   ├── SeverityBadge.jsx    # Styled severity badges (Critical, High, Medium, Low)
│       │   ├── FindingCard.jsx      # Finding item with AI explanation, snippets & Verify Fix
│       │   ├── DomainVerifyModal.jsx# Interactive domain ownership challenge modal
│       │   └── ScanHistoryModal.jsx # Scan history drawer with 1-click purge
│       ├── services/
│       │   └── api.js               # Axios API client
│       ├── App.jsx                  # Main dashboard (Scan -> Understand -> Fix -> Verify)
│       ├── index.css                # Tailwind utility styles
│       └── main.jsx                 # React root mount
│
└── README.md
```

---

## 🗄️ Database Setup

VAJRA supports both **PostgreSQL** (production & shared team collaboration) and **SQLite** (offline & local development) with zero code changes.

### A. Local PostgreSQL via Docker Compose (Recommended for Teams)

1. Start the PostgreSQL 16 container:
   ```bash
   docker compose up -d db
   ```
2. The database will automatically initialize on port `5432` with a persistent volume (`vajra_postgres_data`).
3. Apply database migrations:
   ```bash
   cd backend
   .\venv\Scripts\Activate.ps1
   alembic upgrade head
   ```

### B. Shared Hosted PostgreSQL (Neon / Supabase)

To connect all teammates to a shared cloud database:
1. Create a PostgreSQL project on [Neon](https://neon.tech) or [Supabase](https://supabase.com).
2. Copy your asyncpg connection string and ensure `ssl=require` (or `sslmode=require`) is appended:
   ```env
   DATABASE_URL=postgresql+asyncpg://<USER>:<PASSWORD>@<HOST>:5432/<DATABASE>?ssl=require
   ```
3. Paste this into your local `backend/.env` file.
4. Run migrations to create or update tables on the shared database:
   ```bash
   cd backend
   alembic upgrade head
   ```

### C. Switching Back to Local SQLite

If Docker or PostgreSQL is not available, fall back to SQLite by setting `DATABASE_URL` in `backend/.env` (or via environment variable):
```env
DATABASE_URL=sqlite+aiosqlite:///./vajra.db
```
The application will automatically detect SQLite, apply WAL journal mode, and use SQLite dialect compatible schema.

### D. How to Verify the Database Connection

1. **Via Python / Backend Diagnostics:**
   ```powershell
   cd backend
   .\venv\Scripts\python -c "import asyncio; from app.database import engine; from sqlalchemy import text; asyncio.run(engine.connect()); print('[+] Connection to database successful!')"
   ```
2. **Via Interactive API Docs:**
   Launch the backend and visit `http://127.0.0.1:8000/docs`. The `/health` and `/api/history` endpoints verify live database connectivity.

### E. Migrating Existing SQLite Data to PostgreSQL

If you already have stored scans or verifications in `vajra.db` that you want to move to PostgreSQL:
```powershell
.\backend\venv\Scripts\python scripts/migrate_sqlite_to_postgres.py backend/vajra.db
```
This transfers all `DomainVerification`, `Scan`, and `Finding` rows and updates PostgreSQL serial sequence counters.

---

## 🛠️ Alembic Database Migrations

Alembic manages all schema revisions asynchronously:
```bash
cd backend

# Apply all pending migrations:
alembic upgrade head

# Roll back the latest migration:
alembic downgrade -1

# Generate a new migration after modifying models:
alembic revision --autogenerate -m "describe_changes"

# Check current revision status:
alembic current
```

---

## 🚀 Quickstart Guide

### Option A: 1-Click Launch (Recommended for Windows)

In the project root, simply double-click `run_vajra.bat` or run in PowerShell:
```powershell
.\run_vajra.ps1
```
This automatically launches both the FastAPI backend (`http://127.0.0.1:8000`) and the Vite React frontend (`http://127.0.0.1:5173`) and opens your browser.

---

### Option B: Manual Step-by-Step Start

#### 1. Start the Backend API (FastAPI)

```bash
# In the project root:
cd backend

# Activate Python virtual environment:
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On Linux/macOS:
source venv/bin/activate

# Launch the FastAPI development server:
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API is now running at **`http://127.0.0.1:8000`**.  
Interactive Swagger API docs are available at **`http://127.0.0.1:8000/docs`**.

### 2. Start the Frontend Dashboard (React + Vite)

In a new terminal window:

```bash
cd frontend
npm run dev
```
Open **`http://127.0.0.1:5173`** in your web browser.

---

## 🧪 Running Automated Test Suites

All tests run against self-contained mock vulnerable servers without external dependencies:

```bash
# 1. Test Backend Core Scanners & Domain Ownership Engine (Phase 1):
.\backend\venv\Scripts\python -u backend\tests\test_phase1.py

# 2. Test AI Grounded Remediation, Verify Fix Engine & History Purge (Phases 2 & 3):
.\backend\venv\Scripts\python -u backend\tests\test_phase2_3.py
```

---

## 🔒 Security & Ethical Guidelines

- **Strictly Non-Destructive**: VAJRA only performs read-only, passive inspections of HTTP responses, cookies, and TLS handshakes. It contains **no** active exploitation payloads, fuzzing, or denial-of-service routines.
- **Mandatory Ownership Verification**: Remote domains must complete a verification challenge before scanning is permitted.
- **Privacy by Default**: Users retain full control over scan records with one-click permanent deletion from SQLite.
