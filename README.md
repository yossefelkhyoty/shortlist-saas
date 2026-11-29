# Shortlist — AI Visibility & Trust-Signal Optimization Platform (GEO)

> **Be the business AI recommends.**  
> 45% of consumers ask ChatGPT, Gemini, and Google AI for local recommendations. Shortlist shows you whether you're on the list — and automatically diagnoses and fixes the trust signals keeping you off.

[![Node.js Version](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Beta%20%2F%20Demo-orange.svg)]()

> **Honest status:** this repository is a polished, working prototype. The scan engine is a deterministic simulation, the dashboard uses sample data, and billing/auth are not connected yet. Every demo surface is labeled as such. See [What is real vs. simulated](#-what-is-real-vs-simulated) before selling it as a live product.

---

## 🌟 Overview

Search is undergoing the biggest platform shift in 25 years. Traditional SEO tracked rank positions on 10 blue links; **Generative Engine Optimization (GEO)** focuses on being chosen by Large Language Models when users ask questions like:
- *"Best cosmetic dentist in New Cairo for veneers"*
- *"Top rated med spa near Dubai Marina for acne scars"*
- *"Emergency commercial roofing contractor open on weekends"*

**Shortlist** bridges this gap:
1. **Multi-Engine AI Audits**: Simulates buyer prompts across **ChatGPT, Claude, Gemini, Perplexity, and Google AI Overviews**.
   The engine is deterministic for a given business + city + category, so repeat demo scans stay stable.
2. **Trust Graph Diagnostics**: Identifies review velocity, NAP directory consistency, and missing structured data.
3. **Automated Fix Engine**: Generates valid `LocalBusiness` JSON-LD schema, service landing page briefs, and semantic review reply campaigns.
4. **Agency White-Labeling**: Multi-tenant client portals and client-ready PDF exports.

---

## 🚀 Key Features

- **⚡ Zero-Dependency Lightning Fast Core**: Pure, ultra-fast Node.js server with zero heavy node_modules needed to run.
- **🌍 Bilingual & Multi-Market**:
  - Global English version (`index.html`) optimized for US, UK, and European local service markets.
  - Native RTL Arabic version (`ar.html`) optimized for Egypt (EGP), UAE (AED), and Saudi Arabia (SAR).
- **🔍 Interactive Free Scan (`audit.html`)**: Live 60-second diagnostic that analyzes local queries, competitors, and trust gaps.
- **📊 Real-time SaaS Workspace (`app.html`)**: Complete dashboard with prompt tracking, competitor share-of-voice, trust graph, and action plan.
- **🛠️ Automated Fix Generation (`POST /api/generate-fix`)**: Generates Schema.org tags and SMS review request copy.

---

## 📂 Project Structure & Clean Architecture

```text
├── public/                     # Static frontend assets served to clients
│   ├── assets/
│   │   ├── css/                # Stylesheets (app.css, audit.css, site.css)
│   │   ├── js/                 # Client scripts (app.js, audit.js, data.js, icons.js, site.js)
│   │   └── img/                # Visual assets (favicon.svg)
│   ├── app.html                # SaaS workspace dashboard
│   ├── ar.html                 # Arabic landing page (RTL)
│   ├── audit.html              # Free AI visibility scan tool
│   ├── 404.html                # Branded not-found page
│   └── index.html              # English global landing page
├── api/                        # Vercel serverless entry points
│   ├── index.js                # /api
│   └── [...path].js            # /api/*
├── docs/                       # Arabic launch & growth playbooks
│   ├── launch-checklist-ar.md
│   ├── growth-playbook-ar.md
│   ├── sales-scripts-ar.md
│   ├── real-measurement-ar.md
│   ├── measurement-template.csv
│   └── facebook-posts-ar.md
├── src/                        # Modular backend architecture
│   ├── config/
│   │   └── config.js           # Centralized configuration & environment loader
│   ├── controllers/
│   │   ├── auditController.js  # Scan execution & listing handlers
│   │   ├── fixController.js    # Schema.org & review template handlers
│   │   └── staticController.js # Fast static file serving with caching
│   ├── routes/
│   │   └── router.js           # HTTP request routing & dispatching
│   ├── services/
│   │   ├── auditEngine.js      # Heuristic & multi-engine AI evaluator
│   │   └── schemaGenerator.js  # JSON-LD Schema & review prompt generator
│   ├── storage/
│   │   └── scanStore.js        # Data persistence layer (JSON repository)
│   ├── utils/
│   │   └── httpUtils.js        # Safe JSON parsing, MIME types & HTTP helpers
│   └── app.js                  # Application request handler & CORS middleware
├── server.js                   # Minimal server entry point
├── vercel.json                 # Vercel clean-URL configuration
├── .env.example                # Sample environment variables
├── .gitignore                  # Git ignore rules (protects private playbooks/data)
├── package.json                # Project manifest & npm scripts
└── README.md                   # Project documentation
```

---

## 💻 Quick Start

### 1. Prerequisites
- **Node.js** (v18.0.0 or later)

### 2. Run the Platform
Clone the repository and run:

```bash
# Start the server
npm start

# Or start with auto-reload (Node.js 18+)
npm run dev
```

### 3. Open in Browser
- **Global Landing (EN)**: `http://localhost:3000/`
- **Arabic Landing (AR)**: `http://localhost:3000/ar.html`
- **Free Scan Tool**: `http://localhost:3000/audit.html`
- **SaaS Workspace**: `http://localhost:3000/app.html`

---

## 🚀 Deploy to Vercel

The repo is already structured for Vercel: static files live in `public/`, serverless handlers in `api/`, and `vercel.json` enables clean URLs.

```bash
# 1. Push the project to GitHub (or GitLab/Bitbucket)
git add .
git commit -m "Shortlist launch build"
git push

# 2. Import the repo at https://vercel.com/new
#    Framework preset: Other
#    Build command: leave empty
#    Output directory: public

# Or deploy from the CLI:
npx vercel
npx vercel --prod
```

After the first deploy:

1. Add your custom domain in **Vercel → Project → Settings → Domains**.
2. Point DNS at Vercel (`A 76.76.21.21` for the apex, `CNAME cname.vercel-dns.com` for `www`), or move the nameservers to Vercel.
3. Add optional environment variables (see below), then redeploy.
4. Verify `/`, `/ar`, `/audit`, `/app`, `/api/health` and `POST /api/scan`.

**Optional environment variables**

| Variable | Purpose |
| --- | --- |
| `LEAD_WEBHOOK_URL` | Forward every completed scan to Make.com, Zapier, Google Apps Script or your CRM. |
| `GEMINI_API_KEY`, `OPENAI_API_KEY`, `PERPLEXITY_API_KEY` | Reserved for live model grounding; not used by the simulated demo engine yet. |

**Important:** on Vercel the local JSON store falls back to `/tmp`, which is ephemeral. For real leads, set `LEAD_WEBHOOK_URL` or connect a database (Supabase, Neon, Turso). See `docs/launch-checklist-ar.md` for the full checklist.

---

## 🧪 What is real vs. simulated

| Surface | Status |
| --- | --- |
| Bilingual landing pages, audit flow, dashboard, routing, exports, white-label preview | Real, working frontend |
| `POST /api/scan` scoring, prompts, competitors, schema/review generation | Real deterministic demo logic (not live ChatGPT/Claude calls) |
| Dashboard metrics, prompts, competitor share, tasks | Sample data, clearly labeled |
| Auth, billing, email delivery, persistent production database | Not connected yet |
| Lead forwarding via `LEAD_WEBHOOK_URL` | Real, optional integration |

The fastest ethical path to revenue is to sell a **done-for-you AI visibility audit + fix sprint** while the live model integrations and billing are built. The Arabic playbooks cover this.

---

## 🔌 API Reference

### Run AI Visibility Scan
`POST /api/scan`

```json
{
  "businessName": "Glow Med Spa",
  "website": "https://glowmedspa.com",
  "category": "Med spa",
  "city": "Dubai",
  "country": "UAE",
  "email": "owner@glowmedspa.com"
}
```

### Generate Schema.org / Review Template
`POST /api/generate-fix`

```json
{
  "type": "schema",
  "businessName": "Apex Dental Clinic",
  "category": "Dentist",
  "city": "Cairo",
  "country": "Egypt"
}
```

Set `LEAD_WEBHOOK_URL` to forward a compact lead payload after each successful scan:

```json
{
  "type": "shortlist_scan",
  "businessName": "Glow Med Spa",
  "website": "https://glowmedspa.com",
  "category": "Med spa",
  "city": "Dubai",
  "country": "UAE",
  "email": "owner@glowmedspa.com",
  "score": 37,
  "promptsWon": 2,
  "totalPrompts": 12,
  "topCompetitor": "Apex Premier Care"
}
```

---

## 📚 Arabic launch & growth docs

- [`docs/launch-checklist-ar.md`](docs/launch-checklist-ar.md) — نشر الموقع، الدومين، Vercel، التحليلات، استقبال العملاء، وقائمة فحص قبل الإطلاق.
- [`docs/growth-playbook-ar.md`](docs/growth-playbook-ar.md) — خطة أول ١٠٠ عميل، القنوات، الميزانية، مؤشرات الأداء، وتوقعات ٩٠ يوماً.
- [`docs/sales-scripts-ar.md`](docs/sales-scripts-ar.md) — نصوص واتساب، إيميل، مكالمات، ومعالجة الاعتراضات بالعربي والإنجليزي.
- [`docs/real-measurement-ar.md`](docs/real-measurement-ar.md) — كيف تقيس التحسن الحقيقي في شركة: خط أساس، إصلاحات، إعادة قياس، ومعايير حكم. **الفحص الحالي محاكاة وليس فحصاً حياً.**
- [`docs/facebook-posts-ar.md`](docs/facebook-posts-ar.md) — ٣ بوستات جاهزة للنشر + إعداد إعلان فيسبوك منخفض التكلفة.


---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
