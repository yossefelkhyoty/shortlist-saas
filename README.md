# Shortlist — AI Visibility & Trust-Signal Optimization Platform (GEO)

> **Be the business AI recommends.**  
> 45% of consumers ask ChatGPT, Gemini, and Google AI for local recommendations. Shortlist shows you whether you're on the list — and automatically diagnoses and fixes the trust signals keeping you off.

[![Node.js Version](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Status](https://img.shields.io/badge/Status-Production%20Ready-orange.svg)]()

---

## 🌟 Overview

Search is undergoing the biggest platform shift in 25 years. Traditional SEO tracked rank positions on 10 blue links; **Generative Engine Optimization (GEO)** focuses on being chosen by Large Language Models when users ask questions like:
- *"Best cosmetic dentist in New Cairo for veneers"*
- *"Top rated med spa near Dubai Marina for acne scars"*
- *"Emergency commercial roofing contractor open on weekends"*

**Shortlist** bridges this gap:
1. **Multi-Engine AI Audits**: Simulates buyer prompts across **ChatGPT, Gemini, Perplexity, and Google AI Overviews**.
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

## 📂 Project Structure

```text
├── assets/
│   ├── css/
│   │   ├── app.css        # Dashboard styling & layout
│   │   ├── audit.css      # Scan view & report styles
│   │   └── site.css       # Landing page editorial design
│   ├── img/
│   │   └── favicon.svg    # Brand icon
│   └── js/
│       ├── app.js         # Workspace state & UI interactivity
│       ├── audit.js       # Scan engine & results renderer
│       ├── data.js        # Default demo benchmarks & metrics
│       ├── icons.js       # Feather SVG icon library
│       └── site.js        # Landing page scripts & interactions
├── app.html               # SaaS dashboard & client portal
├── ar.html                # Arabic landing page (RTL)
├── audit.html             # Free AI visibility scan tool
├── index.html             # English global landing page
├── package.json           # Project manifest & run scripts
├── server.js              # High-performance HTTP server & API
├── .gitignore             # Ignored private data & playbooks
└── README.md              # Documentation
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

---

## 📄 License
This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
