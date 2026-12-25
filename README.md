# Ishan Chakraborty — AI/ML, Full Stack & FinTech Portfolio (`v1.0.0`)

> **Live Production Site:** [ishan-portfolio-blond.vercel.app](https://ishan-portfolio-blond.vercel.app/) · **Release:** [`v1.0.0`](https://github.com/Ishan96Dev/ishan-portfolio/releases/tag/v1.0.0) · **Full HD Video:** [`docs/portfolio-walkthrough.mp4`](./docs/portfolio-walkthrough.mp4)

[![Ishan Chakraborty Portfolio — Live Walkthrough](./public/portfolio-demo.webp)](https://ishan-portfolio-blond.vercel.app/)

[![CI — Build, Lint, Security, GIGW & Accessibility](https://github.com/Ishan96Dev/ishan-portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Ishan96Dev/ishan-portfolio/actions/workflows/deploy.yml)
[![Release v1.0.0](https://img.shields.io/badge/release-v1.0.0-14b8a6.svg)](https://github.com/Ishan96Dev/ishan-portfolio/releases/tag/v1.0.0)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![GIGW 3.0 & WCAG 2.1 AA](https://img.shields.io/badge/GIGW%203.0-WCAG%202.1%20AA-10b981.svg)](https://ishan-portfolio-blond.vercel.app/accessibility-statement)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel)](https://ishan-portfolio-blond.vercel.app/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Official developer portfolio of **Ishan Chakraborty** — **AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer** and **Sr. Executive (Technology) at Metropolitan Stock Exchange of India (MSE)**.

Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Tailwind CSS**, **Framer Motion**, **Free NVIDIA NIM AI Streaming**, **Private Vercel Blob Cloud Storage**, **13-Language Localization (with Urdu RTL)**, and **GIGW 3.0 / WCAG 2.1 AA** compliance.

---

## Highlights & Features

### 1. Ishan AI — Intercom-Style Multi-Model Assistant
- **100% Free Verified NVIDIA NIM Model Switcher**: Switch seamlessly between 4 live, zero-cost NVIDIA NIM models with strict selected-model enforcement and per-reply model badges:
  - `nvidia/nemotron-3.5-super-vl-120b-a12b` *(Flagship 120B MoE — best accuracy & all 13 languages, ~320ms TTFB)*
  - `nvidia/nemotron-3.5-lightning-30b-a3b` *(Ultra-fast 30B MoE — instant streaming & tool calls)*
  - `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` *(Step-by-step visible Thought Process before final answer & JD scoring)*
  - `poolside/laguna-xs-2.1` *(Fast code & software architecture specialist)*
- **60fps Silky-Smooth SSE Streaming**: `requestAnimationFrame` delta batching, memoized Markdown/GFM/Table/Code rendering (`React.memo`), smart sticky auto-scroll, and zero main-thread storage jank.
- **8 Live Grounded AI Tool Calls**: Project Search, Side-by-Side App Comparator, Experience & Company Profiles, Technical Skills Matrix, Interactive **JD Fit Scorer**, Live GitHub Activity, Guided Portfolio Tour, and 1-Click Resume & Contact Cards.
- **Full Messenger UX**: Home / Chat / Contact tabs, Overview / Recruiter / Engineer personas, Slash Commands (`/mse`, `/projects`, `/compare`, `/jd`, `/skills`, `/github`, `/tour`, `/resume`, `/contact`, `/clear`), Web Speech API Voice Input, TTS Read-Aloud, Dynamic AI Quick Prompts, Compulsory Visitor Check-In Gate, Markdown Export, and Recorded 👍/👎 Feedback.

### 2. Custom GA4 Analytics, AI Token Telemetry & Visitor Inbox (`/admin`)
- **Owner-Only Authentication**: Restricted to authorized admin emails via HMAC-SHA256 signed `HttpOnly` session cookies.
- **Custom GA4 + AI Observability**: Interactive smooth cubic Bézier Area + Bar SVG time-series charts, animated Donut Rings (Device & Token split), shimmering Framer Motion progress bars, Active Now (5m), Pages & Section Reach, Visitor-to-AI Conversion Funnel, Tracked Click Events, Per-Model & Per-Person Token Leaderboards, and paginated AI Requests Ledger.
- **Automated Bot & Cloud Crawler Filtering**: Classifies and hides AWS EC2 / GCP / Azure / headless `800×600` preview bots by default with a toggle + 1-click **Purge Bots** action, while enriching genuine human visitors with readable titles, Client IP, Network Proxy Chain, Reverse DNS (`PTR`), ISP/ASN, Geo/Timezone, Device/OS/Browser/Screen, Pages Visited, Scroll %, Duration, and Click Events.
- **Private Cloud Persistence**: Connected to **Vercel Blob (Private Store)** with automatic support for Upstash Redis, Private GitHub Gist, and local `.data/` JSON fallback.

### 3. 13-Language Localization (with Urdu RTL) & GIGW 3.0 Accessibility
- **13 Languages**: English + 12 Indian languages (**Hindi, Marathi, Gujarati, Bengali, Kannada, Tamil, Telugu, Punjabi, Malayalam, Oriya, Assamese, and Urdu with automatic `dir="rtl"`**). Translates the entire portfolio including native-script name transliteration (`ISHAN CHAKRABORTY` → `ईशान चक्रवर्ती`, `ঈশান চক্রবর্তী`, `ایشان چکرورتی`, etc.), UI labels, form placeholders, and native-script AI chatbot responses.
- **GIGW 3.0 Accessibility Utility**: Instant non-jank Font Scaling (`85%–130%`), Contrast Modes (High Contrast, Grayscale, Invert), Highlight Links, Readable Spacing, Pause Animations, Strong Focus Ring, and dedicated Screen Reader Access table.
- **Complete Legal & Compliance Routes**: [`/privacy-policy`](https://ishan-portfolio-blond.vercel.app/privacy-policy), [`/terms`](https://ishan-portfolio-blond.vercel.app/terms), [`/disclaimer`](https://ishan-portfolio-blond.vercel.app/disclaimer), [`/accessibility-statement`](https://ishan-portfolio-blond.vercel.app/accessibility-statement), [`/security-policy`](https://ishan-portfolio-blond.vercel.app/security-policy), [`/sitemap`](https://ishan-portfolio-blond.vercel.app/sitemap), dynamic `/sitemap.xml`, `/robots.txt`, and `/.well-known/security.txt`.

### 4. Modern Custom UI Primitives & Security Hardening
- **Zero Legacy Browser Controls**: Auto-flipping `CustomSelect` dropdowns, animated `CustomPagination` with custom `- / numeric / +` stepper (zero OS spin arrows), and SSRF-safe live URL & image `PreviewTooltip` cards.
- **6-Job Automated CI/CD Security & Compliance Pipeline**: ESLint, Next.js Build, `npm audit`, Trivy CVE scan, Gitleaks secret detection, **40-check GIGW 3.0 / VA / CA / SAST / Optimization Scanner**, and `pa11y-ci` WCAG 2.1 AA audit across all 7 public routes.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Runtime** | Next.js 16 (App Router, Turbopack, SSR), React 19, Node.js 20 |
| **Styling & Motion** | Tailwind CSS v3, Framer Motion 12, Lucide React, Self-hosted `next/font/google` |
| **AI & Localization** | Free NVIDIA NIM API (`Super 120B`, `Lightning 30B`, `Omni 30B Reasoning`, `Laguna XS 2.1`), SSE Streaming, Tool Calling |
| **Storage & Analytics** | Vercel Blob (Private Store), Upstash Redis (optional), Private GitHub Gist (optional), Custom GA4 Telemetry + DNS/ISP Resolver |
| **Security & Compliance** | CSP, HSTS, COOP/CORP, HMAC-SHA256 Auth, SSRF/CSRF Guards, Trivy, Gitleaks, `pa11y-ci`, Custom 40-check GIGW/VA/CA Scanner |

---

## Project Structure

```text
ishan-portfolio/
├── app/
│   ├── layout.jsx                  # Root layout, SEO metadata, JSON-LD, self-hosted fonts
│   ├── page.jsx                    # Home page (SSR)
│   ├── globals.css                 # Theme tokens, scrollbar, GIGW accessibility styles
│   ├── sitemap.js & robots.js      # Dynamic XML sitemap & robots.txt
│   ├── admin/                      # Owner-only Analytics, AI Tokens & Visitor Inbox (/admin)
│   ├── api/                        # chat, prompts, translate, analytics/visit, admin, contact, github, link-preview
│   ├── privacy-policy/             # DPDP Act 2023 & GDPR privacy policy
│   ├── terms/                      # Terms & Conditions
│   ├── disclaimer/                 # Legal Disclaimer
│   ├── accessibility-statement/    # GIGW 3.0 & WCAG 2.1 AA Screen Reader Access statement
│   ├── security-policy/            # Vulnerability disclosure & security controls
│   └── sitemap/                    # Human-readable HTML Sitemap
├── src/
│   ├── components/
│   │   ├── chatbot/                # Ishan AI Intercom widget, model selector, Markdown & tool widgets
│   │   ├── admin/                  # Custom GA4 + AI Token charts, animated donuts & ledger
│   │   ├── legal/                  # Shared legal page shell
│   │   ├── ui/                     # CustomSelect, CustomPagination, PreviewTooltip, LanguageSwitcher, AccessibilityMenu, Navbar, Footer
│   │   └── *-section.jsx           # Hero, About, Skills, Experience, Projects, GitHub Activity, Architecture, Contact
│   ├── context/                    # SitePreferencesProvider (13-language DOM translator + GIGW a11y)
│   ├── data/                       # resume.js, translations.js (13 languages)
│   └── lib/                        # chat-models, chat-security, chat-tools, chat-store, admin-auth, network-intel, visitor-classifier, languages
├── scripts/
│   └── compliance-security-scan.mjs # 40-check GIGW 3.0, VA/CA, SAST, Legal & Optimization Scanner
├── docs/
│   ├── ARCHITECTURE.md             # System architecture & Mermaid diagrams
│   ├── DEPLOYMENT.md               # Environment variables, Vercel Blob setup & CI/CD guide
│   └── portfolio-walkthrough.mp4   # Full HD 1280×720 portfolio walkthrough video
├── .github/
│   ├── workflows/deploy.yml        # 6-job CI/CD pipeline
│   ├── ISSUE_TEMPLATE/             # YAML Issue Forms (Bug, Feature, Security/A11y, Config)
│   ├── PULL_REQUEST_TEMPLATE.md    # Structured PR verification checklist
│   ├── dependabot.yml              # Weekly npm & GitHub Actions dependency updates
│   └── CODEOWNERS                  # Repository ownership rules
├── CONTRIBUTING.md
├── SECURITY.md
├── CODE_OF_CONDUCT.md
└── CHANGELOG.md
```

---

## Quick Start

```bash
# 1. Clone and install dependencies
git clone https://github.com/Ishan96Dev/ishan-portfolio.git
cd ishan-portfolio
npm ci

# 2. (Optional) Configure local .env.local
# NVIDIA_API_KEY=nvapi-...
# ADMIN_DASHBOARD_SECRET=your-32-char-secret

# 3. Run development server
npm run dev
```

Run the full quality, security, and compliance suite locally:

```bash
npm run lint
npm audit --audit-level=high
npm run build
npm run scan:compliance
```

---

## Documentation

- [**System Architecture**](./docs/ARCHITECTURE.md) — AI streaming pipeline, cloud storage topology, bot classification & security layers
- [**Deployment & Operations Guide**](./docs/DEPLOYMENT.md) — Vercel setup, Private Blob storage, environment variables & CI/CD gates
- [**Changelog (`v1.0.0`)**](./CHANGELOG.md) — Complete release history and feature breakdown
- [**Contributing Guidelines**](./CONTRIBUTING.md) — Coding standards, accessibility guardrails & PR workflow
- [**Security Policy**](./SECURITY.md) — Vulnerability disclosure process & defense-in-depth controls
- [**Code of Conduct**](./CODE_OF_CONDUCT.md) — Community standards

---

## Contact

- **Email:** [ishanchakraborty2496@gmail.com](mailto:ishanchakraborty2496@gmail.com)
- **LinkedIn:** [Ishan Chakraborty](https://www.linkedin.com/in/ishan-chakraborty-0085571a1)
- **GitHub:** [@Ishan96Dev](https://github.com/Ishan96Dev)
- **Live Site:** [ishan-portfolio-blond.vercel.app](https://ishan-portfolio-blond.vercel.app/)

---

**Built by [Ishan Chakraborty](https://github.com/Ishan96Dev)**
