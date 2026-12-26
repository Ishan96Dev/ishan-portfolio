<div align="center">

# Ishan Chakraborty — Portfolio & Agentic AI Platform

**AI/ML, Frontend & Backend Engineer · FinTech Specialist · QA Engineer**  
*Sr. Executive (Technology) at Metropolitan Stock Exchange of India (MSE)*

<p>
  <a href="https://ishan-portfolio-blond.vercel.app/"><strong>Live Site</strong></a> ·
  <a href="./docs/portfolio-walkthrough.mp4"><strong>Walkthrough Video</strong></a> ·
  <a href="https://github.com/Ishan96Dev/ishan-portfolio/releases"><strong>Releases</strong></a> ·
  <a href="https://github.com/Ishan96Dev/ishan-portfolio/issues/new?template=bug_report.yml"><strong>Report Bug</strong></a> ·
  <a href="https://github.com/Ishan96Dev/ishan-portfolio/issues/new?template=feature_request.yml"><strong>Request Feature</strong></a>
</p>

<p>
  <a href="https://github.com/Ishan96Dev/ishan-portfolio/actions/workflows/deploy.yml"><img src="https://github.com/Ishan96Dev/ishan-portfolio/actions/workflows/deploy.yml/badge.svg" alt="CI — Build, Lint, Security, GIGW &amp; Accessibility" /></a>
  <a href="https://github.com/Ishan96Dev/ishan-portfolio/releases/tag/v1.0.1"><img src="https://img.shields.io/badge/release-v1.0.1-14b8a6.svg" alt="Release v1.0.1" /></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16-000000?logo=next.js" alt="Next.js 16" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-20232a?logo=react&amp;logoColor=61dafb" alt="React 19" /></a>
  <a href="https://ishan-portfolio-blond.vercel.app/accessibility-statement"><img src="https://img.shields.io/badge/GIGW%203.0-WCAG%202.1%20AA-10b981.svg" alt="GIGW 3.0 &amp; WCAG 2.1 AA" /></a>
  <a href="https://ishan-portfolio-blond.vercel.app/"><img src="https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel" alt="Deployed on Vercel" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-3b82f6.svg" alt="License: MIT" /></a>
</p>

<br />

[![Ishan Chakraborty Portfolio — Live Walkthrough](./public/portfolio-demo.webp)](https://ishan-portfolio-blond.vercel.app/)

*Click the preview above to visit the live site, or download the full HD recording at [`docs/portfolio-walkthrough.mp4`](./docs/portfolio-walkthrough.mp4).*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
  - [1. Ishan AI: Multi-Model Reasoning and Agentic Assistant](#1-ishan-ai-multi-model-reasoning-and-agentic-assistant)
  - [2. Dynamic Data-Driven FAQ and SEO Schema](#2-dynamic-data-driven-faq-and-seo-schema)
  - [3. Custom GA4 Analytics, AI Token Telemetry, and Visitor Inbox](#3-custom-ga4-analytics-ai-token-telemetry-and-visitor-inbox)
  - [4. 13-Language Localization and GIGW 3.0 Accessibility](#4-13-language-localization-and-gigw-30-accessibility)
  - [5. Modern Custom UI Primitives and Security Pipeline](#5-modern-custom-ui-primitives-and-security-pipeline)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Available Scripts](#available-scripts)
- [Deployment](#deployment)
- [After Deployment](#after-deployment)
- [Customization](#customization)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## Overview

This repository powers the official production portfolio of **Ishan Chakraborty** at [ishan-portfolio-blond.vercel.app](https://ishan-portfolio-blond.vercel.app/). Built with **Next.js 16 (App Router + Turbopack SSR)** and **React 19**, it combines a responsive developer portfolio with:

- An expandable Intercom-style **Agentic & Reasoning AI Assistant (`Ishan AI`)** featuring strict selected-model execution, 13 live tools, interactive clarifying Q&A cards, and 60fps SSE streaming.
- A searchable **Dynamic FAQ** section derived directly from live portfolio data with `FAQPage` JSON-LD SEO schema.
- An owner-only **Custom GA4 + AI Token Observability Dashboard (`/admin`)** backed by **Private Vercel Blob** cloud storage.
- **13-language full-site localization** (English + 12 Indian languages, including automatic Urdu RTL) and **GIGW 3.0 / WCAG 2.1 AA** compliance audited by a 6-job CI/CD pipeline.

---

## Key Features

### 1. Ishan AI: Multi-Model Reasoning and Agentic Assistant

- **Categorized & Searchable Model Selector (`All` · `Reasoning` · `Multimodal` · `Text`)**: Strictly lists **7 live low-latency models** with **`Reasoning`** and **`Agentic`** badges. Requests execute exclusively on the user's selected model with automatic retries on transient upstream blips and zero silent model switching.

| Model | Modality | Capabilities |
| --- | --- | --- |
| **Nemotron 3.5 Super VL 120B** | Multimodal | Flagship · Agentic · 13 Languages |
| **Nemotron 3.5 Super VL 120B Reasoning** | Multimodal | Visible Thought Process · Flagship Think · Agentic |
| **Nemotron 3 Nano 30B Reasoning** | Multimodal | Visible Thought Process · Deep Think · Agentic |
| **Nemotron 3.5 Lightning 30B Reasoning** | Text | Visible Thought Process · Fast Think · Agentic |
| **Inkling 2 Mini** | Multimodal | Visible Thought Process · MoE · Agentic |
| **Nemotron 3.5 Lightning 30B** | Text | Ultra-Fast · Instant Streaming · Agentic |
| **Poolside Laguna XS 2.1** | Text | Code · System Design · Agentic |

- **13 Live Agentic Tools & Page Actions**:

| Category | Tools | What It Does |
| --- | --- | --- |
| **Interactive Q&A** | `ask_clarifying_question` | Renders a modern custom Q&A card (`A / B / C / D` choices + custom reply input) whenever a question is ambiguous or asks about topics outside Ishan's portfolio data |
| **Live UI Control** | `control_portfolio_ui`, `navigate_to_section` | Filters Skills or Projects live on the page, switches site language (13 languages), toggles accessibility modes, expands matching FAQs, and runs Guided Portfolio Tours |
| **Recruiter & Hiring** | `execute_recruiter_action`, `draft_direct_enquiry`, `match_job_description`, `get_resume_and_contact` | Triggers Resume PDF download, opens pre-filled Contact/Hire form, copies contact details, scores Job Descriptions with domain bars, and drafts inline editable enquiries with human-in-the-loop **Confirm & Send** |
| **Portfolio & Live Data** | `search_projects`, `compare_projects`, `get_experience`, `get_skills`, `get_live_github_activity`, `search_faq` | Renders interactive project cards, side-by-side app comparisons, MSE/Katonic/Sectona profiles, skills matrices, live GitHub stats, and dynamic FAQ cards |

- **Messenger UX**: 60fps `requestAnimationFrame` SSE streaming, Home / Chat / Contact tabs, Overview / Recruiter / Engineer personas, Slash Commands (`/mse`, `/projects`, `/compare`, `/jd`, `/skills`, `/github`, `/tour`, `/faq`, `/resume`, `/contact`, `/clear`), Web Speech API voice input & read-aloud, dynamic section-aware quick prompts, compulsory visitor check-in gate, Markdown export, and recorded feedback.

### 2. Dynamic Data-Driven FAQ and SEO Schema

- **Single Source of Truth**: [`src/lib/faq-data.js`](./src/lib/faq-data.js) derives categorized FAQs directly from Ishan's live profile, experience, skills, projects, education, and certifications so answers stay synced automatically.
- **Interactive Search & AI Handoff**: [`src/components/faq-section.jsx`](./src/components/faq-section.jsx) includes live search, spring-animated category tabs, WCAG 2.1 AA accordions, live agentic expansion (`open_faq`), an **Ask Ishan AI** button per answer, and embedded `FAQPage` JSON-LD structured data.

### 3. Custom GA4 Analytics, AI Token Telemetry, and Visitor Inbox

- **Owner-Only Portal (`/admin`)**: Protected by HMAC-SHA256 signed `HttpOnly` cookies restricted to authorized owner emails.
- **Custom GA4 + AI Observability**: Smooth Bézier Area + Bar SVG time-series charts, animated Donut Rings (Device & Token split), shimmering progress bars, Active Now (5m), Pages & Section Scroll Reach, Visitor-to-AI Conversion Funnel, Tracked Click Events, Per-Model & Per-Person Token Leaderboards, and a paginated AI Requests Ledger tracking both `requestedModel` and executed `model`.
- **Automated Bot Filtering & Network Intel**: Classifies and filters cloud/headless crawlers with a `Real People Only` toggle and 1-click **Purge Bots**, while recording Client IP, Network Proxy Chain, Reverse DNS (`PTR`), ISP/ASN, Geo/Timezone, Device/OS/Browser/Screen, Scroll %, and Session Duration.
- **Cloud Storage Backends**: Production-wired to **Vercel Blob (Private Store)** with automatic support for **Upstash Redis**, **Private GitHub Gist**, and local `.data/` JSON fallback.

### 4. 13-Language Localization and GIGW 3.0 Accessibility

- **13 Languages + Automatic RTL**: English, Hindi, Marathi, Gujarati, Bengali, Kannada, Tamil, Telugu, Punjabi, Malayalam, Oriya, Assamese, and Urdu (`dir="rtl"`).
- **Full-Site Native Script Translation**: Route-aware, character-budgeted concurrent translation with recursive recovery translates sections, paragraphs, single-word labels, SVG diagram text, form placeholders, legal pages, and brand/technical terms while preserving URLs and emails.
- **GIGW 3.0 & WCAG 2.1 AA Suite**: Font Scaling (`85%–130%`), Contrast Modes (High Contrast, Grayscale, Invert), Highlight Links, Readable Spacing, Pause Animations, Strong Focus Ring, and full compliance routes: [`/privacy-policy`](https://ishan-portfolio-blond.vercel.app/privacy-policy), [`/terms`](https://ishan-portfolio-blond.vercel.app/terms), [`/disclaimer`](https://ishan-portfolio-blond.vercel.app/disclaimer), [`/accessibility-statement`](https://ishan-portfolio-blond.vercel.app/accessibility-statement), [`/security-policy`](https://ishan-portfolio-blond.vercel.app/security-policy), [`/sitemap`](https://ishan-portfolio-blond.vercel.app/sitemap), `/sitemap.xml`, `/robots.txt`, and `/.well-known/security.txt`.

### 5. Modern Custom UI Primitives and Security Pipeline

- **Zero Native Browser Controls**: Shimmering glassmorphic skeletons (`app/loading.jsx`, `app/admin/loading.jsx`, GitHub, Admin, Chatbot, Link Previews), auto-flipping `CustomSelect`, `CustomPagination` with custom `- / input / +` stepper, Scroll Reading Progress bar, Circular Back-to-Top button, Glassmorphic Toasts, and SSRF-safe live URL/image `PreviewTooltip` cards.
- **6-Job Automated CI/CD Pipeline**: ESLint, Next.js Build, `npm audit`, Trivy CVE scan, Gitleaks secret detection, a **40-check GIGW 3.0 / VA / CA / SAST / Optimization Scanner**, and `pa11y-ci` WCAG 2.1 AA audit across all public pages.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Runtime** | Next.js 16 (App Router, Turbopack, SSR), React 19, Node.js 20 |
| **Styling & Animation** | Tailwind CSS v3, Framer Motion 12, Lucide React, Self-hosted `next/font/google` |
| **AI, Reasoning & i18n** | OpenAI-compatible SSE Streaming, Reasoning + Agentic Tool Calling (13 tools), 13-Language Translator |
| **Storage & Analytics** | Vercel Blob (Private Store), Upstash Redis (optional), Private GitHub Gist (optional), Custom GA4 Telemetry + DNS/ISP Resolver |
| **Security & Quality** | CSP, HSTS, COOP/CORP, HMAC-SHA256 Auth, SSRF/CSRF Guards, ESLint, Trivy, Gitleaks, `pa11y-ci`, Custom 40-check Scanner |

---

## Project Structure

<details>
<summary><strong>Click to expand directory tree</strong></summary>

```text
ishan-portfolio/
├── app/
│   ├── layout.jsx                    # Root layout, SEO metadata, JSON-LD, self-hosted fonts, Scroll UX & Toasts
│   ├── loading.jsx                   # Shimmering glassmorphic route loading skeleton
│   ├── page.jsx                      # Home page (SSR)
│   ├── globals.css                   # Theme tokens, scrollbar, GIGW a11y styles & skeleton wave keyframes
│   ├── sitemap.js & robots.js        # Dynamic XML sitemap & robots.txt
│   ├── admin/                        # Owner-only Analytics, AI Tokens & Visitor Inbox (/admin + loading.jsx)
│   ├── api/                          # chat, prompts, translate, analytics/visit, admin, contact, github, link-preview
│   ├── privacy-policy/               # DPDP Act 2023 & GDPR privacy policy
│   ├── terms/                        # Terms & Conditions
│   ├── disclaimer/                   # Legal Disclaimer
│   ├── accessibility-statement/      # GIGW 3.0 & WCAG 2.1 AA Screen Reader Access statement
│   ├── security-policy/              # Vulnerability disclosure & security controls
│   └── sitemap/                      # Human-readable HTML Sitemap
├── src/
│   ├── components/
│   │   ├── chatbot/                  # Ishan AI widget, model selector, Markdown renderer, Q&A & agentic widgets
│   │   ├── admin/                    # Custom GA4 + AI Token charts, animated donuts & ledger
│   │   ├── legal/                    # Shared legal page shell
│   │   ├── ui/                       # Skeletons, ScrollUxControls, ToastViewport, CustomSelect, CustomPagination, PreviewTooltip, LanguageSwitcher, AccessibilityMenu, Navbar, Footer
│   │   └── *-section.jsx             # Hero, About, Skills, Experience, Projects, GitHub, Architecture, Exploring, FAQ, Contact
│   ├── context/                      # SitePreferencesProvider (route-aware 13-language DOM translator, GIGW a11y & agentic listener)
│   ├── data/                         # resume.js, translations.js (13 native-script dictionaries)
│   └── lib/                          # chat-models, chat-security, chat-tools, chat-store, faq-data, portfolio-knowledge, admin-auth, network-intel, visitor-classifier, languages
├── scripts/
│   └── compliance-security-scan.mjs  # 40-check GIGW 3.0, VA/CA, SAST, Legal & Optimization Scanner
├── docs/
│   ├── ARCHITECTURE.md               # System architecture & Mermaid diagrams
│   ├── DEPLOYMENT.md                 # Environment variables, Vercel Blob setup & CI/CD guide
│   └── portfolio-walkthrough.mp4     # Full HD 1280×720 portfolio walkthrough video
├── .github/
│   ├── workflows/deploy.yml          # 6-job CI/CD pipeline
│   ├── ISSUE_TEMPLATE/               # YAML Issue Forms (Bug, Feature, Security/A11y, Config)
│   ├── PULL_REQUEST_TEMPLATE.md      # Structured PR checklist
│   ├── dependabot.yml                # Grouped dependency update rules
│   └── CODEOWNERS                    # Code ownership rules
├── CHANGELOG.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
└── LICENSE
```

</details>

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20.x`
- **npm** `>= 10.x`

### Installation

```bash
git clone https://github.com/Ishan96Dev/ishan-portfolio.git
cd ishan-portfolio
npm ci
```

Create a `.env.local` file in the project root (see [Environment Variables](#environment-variables) below), then start the development server:

```bash
npm run dev
```

- Portfolio: [http://localhost:3000](http://localhost:3000)
- Admin Dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)

*(Without cloud storage credentials, local development automatically persists analytics and chat logs to `.data/ishan-ai-logs.json`, which is gitignored.)*

### Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NVIDIA_API_KEY` | Recommended | Enables live AI chat streaming, Reasoning models, AI quick prompts, and 13-language dynamic translation |
| `ADMIN_DASHBOARD_SECRET` | Recommended | Strong 32+ character signing secret & passphrase for `/admin` |
| `ADMIN_ALLOWED_EMAILS` | Recommended | Comma-separated owner emails authorized to sign in to `/admin` |
| `BLOB_READ_WRITE_TOKEN` | Production | Auto-injected when attaching a **Private Vercel Blob** store for persistent cloud logs |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional | Alternative cloud storage backend via Upstash Redis |
| `GITHUB_STORAGE_TOKEN` | Optional | Alternative cloud storage backend via Private GitHub Gist |
| `GITHUB_TOKEN` | Optional | Raises GitHub REST API rate limits for live repository stats |

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js 16 Turbopack development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint across `app/` and `src/` |
| `npm run scan:compliance` | Run the 40-check GIGW 3.0, VA/CA Security, SAST, Accessibility & Optimization scanner |

---

## Deployment

This project is architected for **Vercel SSR** with automatic production deployments from `main` and preview deployments on Pull Requests.

1. Import `Ishan96Dev/ishan-portfolio` at [vercel.com/new](https://vercel.com/new) (Next.js 16 is auto-detected).
2. Attach **Persistent Cloud Storage**:
   - Open your Vercel Project → **Storage** → **Create Database** → **Blob** (choose **Private** access and your nearest region, e.g., Mumbai `bom1`).
   - Vercel automatically injects `BLOB_READ_WRITE_TOKEN` across Production, Preview, and Development.
   - *(Alternatively, configure Upstash Redis or a Private GitHub Gist — [`src/lib/chat-store.js`](./src/lib/chat-store.js) auto-detects the active backend.)*
3. Add the environment variables from the [table above](#environment-variables) under **Settings → Environment Variables**.
4. Deploy. To pull Vercel environment variables locally later:
   ```bash
   npx -y vercel link --yes
   npx -y vercel env pull .env.local
   ```

For deeper operational instructions, see [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

---

## After Deployment

Complete this checklist whenever deploying to a new Vercel project or custom domain:

1. **Update Canonical & Origin URLs** *(if using a domain other than `ishan-portfolio-blond.vercel.app`)*:
   - `metadataBase`, `openGraph.url`, `alternates.canonical`, and JSON-LD `url` in [`app/layout.jsx`](./app/layout.jsx)
   - `SITE_URL` in [`app/sitemap.js`](./app/sitemap.js) and [`app/robots.js`](./app/robots.js)
   - `Canonical:` URL in [`public/.well-known/security.txt`](./public/.well-known/security.txt)
   - Allowed origin domain check in [`src/lib/chat-security.js`](./src/lib/chat-security.js) (`validateOrigin`)
2. **Verify Owner Admin Portal (`/admin`)**:
   - Sign in with your authorized email + `ADMIN_DASHBOARD_SECRET` and confirm the storage pill shows **`Vercel Blob (Private)`** (or your chosen cloud store).
   - Click **Purge Bots** in the Analytics toolbar if initial preview crawlers were logged during deployment.
3. **Verify AI Models, Agentic Actions & 13 Languages**:
   - Switch the header Language dropdown to Hindi (`हिन्दी`) and Urdu (`اردو` RTL) across `/` and `/privacy-policy` to confirm full native-script translation and `0px` horizontal overflow.
   - Open Ishan AI, test Reasoning & Instant models, trigger a live UI action (e.g., *"Filter skills to AI/ML"*), and confirm exact model telemetry in `/admin`.
4. **Verify CI/CD & Vercel Observability**:
   - Confirm all 6 GitHub Actions jobs pass green (`Build & Lint`, `npm audit`, `Trivy`, `Gitleaks`, `GIGW/VA/CA Scanner`, `pa11y-ci`).
   - Enable **Vercel Analytics** and **Speed Insights** in your Vercel Project dashboard.

---

## Customization

| Area | File(s) to Update |
| --- | --- |
| **Bio, Experience, Projects & Skills** | [`src/data/resume.js`](./src/data/resume.js) and [`src/lib/portfolio-knowledge.js`](./src/lib/portfolio-knowledge.js) |
| **Dynamic FAQ Content & Categories** | [`src/lib/faq-data.js`](./src/lib/faq-data.js) and [`src/components/faq-section.jsx`](./src/components/faq-section.jsx) |
| **13-Language UI Strings & Native Names** | [`src/data/translations.js`](./src/data/translations.js) and [`src/lib/languages.js`](./src/lib/languages.js) |
| **Chat Models & Reasoning Presets** | [`src/lib/chat-models.js`](./src/lib/chat-models.js) |
| **Agentic Tools, Clarifying Q&A & Guardrails** | [`src/lib/chat-tools.js`](./src/lib/chat-tools.js), [`src/lib/chat-security.js`](./src/lib/chat-security.js), and [`src/components/chatbot/chat-widgets.jsx`](./src/components/chatbot/chat-widgets.jsx) |
| **SEO, Open Graph & Sitemap** | [`app/layout.jsx`](./app/layout.jsx), [`app/sitemap.js`](./app/sitemap.js), and [`app/robots.js`](./app/robots.js) |
| **Theme Tokens, Scrollbars & Skeletons** | [`app/globals.css`](./app/globals.css) and [`tailwind.config.js`](./tailwind.config.js) |
| **Assets & Resume PDF** | `src/assets/profile1.jpeg`, `public/admin-icon.jpeg`, `src/assets/logos/*`, `src/assets/*.webp`, and `public/Ishan_Chakraborty_Resume.pdf` |
| **Admin Auth & Bot Classification** | `ADMIN_ALLOWED_EMAILS`, [`src/lib/admin-auth.js`](./src/lib/admin-auth.js), and [`src/lib/visitor-classifier.js`](./src/lib/visitor-classifier.js) |
| **Compliance & Accessibility Audit Rules** | [`scripts/compliance-security-scan.mjs`](./scripts/compliance-security-scan.mjs) and [`.pa11yci.json`](./.pa11yci.json) |

---

## Documentation

- [**System Architecture**](./docs/ARCHITECTURE.md) — AI streaming pipeline, storage topology, bot classification & security layers
- [**Deployment & Operations Guide**](./docs/DEPLOYMENT.md) — Vercel setup, Private Blob storage, env vars & CI/CD gates
- [**Changelog**](./CHANGELOG.md) — Release history and detailed feature notes
- [**Contributing Guidelines**](./CONTRIBUTING.md) — Coding standards, accessibility checks & PR workflow
- [**Security Policy**](./SECURITY.md) — Vulnerability disclosure and defense-in-depth controls
- [**Code of Conduct**](./CODE_OF_CONDUCT.md) — Community standards

---

## Contributing

Contributions, issues, and feature requests are welcome. Please review [`CONTRIBUTING.md`](./CONTRIBUTING.md) and ensure `npm run lint`, `npm run build`, and `npm run scan:compliance` pass before opening a Pull Request.

---

## License

Distributed under the **MIT License**. See [`LICENSE`](./LICENSE) for details.

---

## Contact

- **Email:** [ishanchakraborty2496@gmail.com](mailto:ishanchakraborty2496@gmail.com)
- **LinkedIn:** [linkedin.com/in/ishan-chakraborty-0085571a1](https://www.linkedin.com/in/ishan-chakraborty-0085571a1)
- **GitHub:** [@Ishan96Dev](https://github.com/Ishan96Dev)
- **Portfolio:** [ishan-portfolio-blond.vercel.app](https://ishan-portfolio-blond.vercel.app/)
