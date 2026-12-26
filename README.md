# Ishan Chakraborty — AI/ML, Full Stack & FinTech Portfolio (`v1.0.1`)

> **Live Production Site:** [ishan-portfolio-blond.vercel.app](https://ishan-portfolio-blond.vercel.app/) · **Latest Release:** [`v1.0.1`](https://github.com/Ishan96Dev/ishan-portfolio/releases/tag/v1.0.1) · **Full HD Video:** [`docs/portfolio-walkthrough.mp4`](./docs/portfolio-walkthrough.mp4)

[![Ishan Chakraborty Portfolio — Live Walkthrough](./public/portfolio-demo.webp)](https://ishan-portfolio-blond.vercel.app/)

[![CI — Build, Lint, Security, GIGW & Accessibility](https://github.com/Ishan96Dev/ishan-portfolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Ishan96Dev/ishan-portfolio/actions/workflows/deploy.yml)
[![Release v1.0.1](https://img.shields.io/badge/release-v1.0.1-14b8a6.svg)](https://github.com/Ishan96Dev/ishan-portfolio/releases/tag/v1.0.1)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![GIGW 3.0 & WCAG 2.1 AA](https://img.shields.io/badge/GIGW%203.0-WCAG%202.1%20AA-10b981.svg)](https://ishan-portfolio-blond.vercel.app/accessibility-statement)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel)](https://ishan-portfolio-blond.vercel.app/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

Official developer portfolio of **Ishan Chakraborty** — **AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer** and **Sr. Executive (Technology) at Metropolitan Stock Exchange of India (MSE)**.

Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **Tailwind CSS**, **Framer Motion**, **Free NVIDIA NIM AI Streaming**, **Private Vercel Blob Cloud Storage**, **13-Language Full-Site Localization (with Urdu RTL)**, **Shimmering Glassmorphic Skeletons**, and **GIGW 3.0 / WCAG 2.1 AA** compliance.

---

## Highlights & Features

### 1. Ishan AI — Intercom-Style Multi-Model Assistant
- **100% Free NVIDIA NIM Multimodal & Text Model Switcher (13 Models)**: Categorized, searchable selector (`All` · `Multimodal` · `Text` · `Instant`) covering every free NVIDIA NIM Multimodal, Omni (Audio/Vision/Text), Text, Code, and Translation endpoint:
  - **Instant Live (~300–520ms TTFB)**: `nvidia/nemotron-3.5-super-vl-120b-a12b`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` *(Omni Audio/Vision/Text + Reasoning)*, `thinkingmachines/inkling-2-mini` *(Multimodal + Reasoning)*, and `poolside/laguna-xs-2.1` *(Code & Architecture)*.
  - **Free Preview Endpoints (with transparent auto-failover if NVIDIA's shared preview queue is busy)**: `thinkingmachines/inkling-2-small`, `moonshotai/kimi-k3.1-pro` *(1M Ctx)*, `minimaxai/minimax-m3.1-flash` *(Agentic)*, `qwen/qwen4-35b-a3b` *(1M Ctx)*, `z-ai/glm-5.3-flash`, `stepfun-ai/step-5-preview`, `nvidia/nemotron-3.5-bolt-e4b`, and `nvidia/riva-translate-4b-instruct-v2` *(Translation)*.
  - **Voice (STT & TTS)**: Built-in 13-language Web Speech API Microphone (STT) & Read-Aloud (TTS) alongside Omni Audio/Vision reasoning (NVIDIA's standalone Parakeet/Canary/Whisper/Magpie speech NIMs are downloadable GPU containers rather than serverless free endpoints).
- **60fps Silky-Smooth SSE Streaming**: `requestAnimationFrame` delta batching, memoized Markdown/GFM/Table/Code rendering (`React.memo`), smart sticky auto-scroll, shimmering glassmorphic message & prompt skeletons, and zero main-thread storage jank.
- **8 Live Grounded AI Tool Calls**: Project Search, Side-by-Side App Comparator, Experience & Company Profiles, Technical Skills Matrix, Interactive **JD Fit Scorer**, Live GitHub Activity, Guided Portfolio Tour, and 1-Click Resume & Contact Cards.
- **Full Messenger UX**: Home / Chat / Contact tabs, Overview / Recruiter / Engineer personas, Slash Commands (`/mse`, `/projects`, `/compare`, `/jd`, `/skills`, `/github`, `/tour`, `/resume`, `/contact`, `/clear`), Web Speech API Voice Input, TTS Read-Aloud, Dynamic AI Quick Prompts, Compulsory Visitor Check-In Gate, Markdown Export, and Recorded 👍/👎 Feedback.

### 2. Custom GA4 Analytics, AI Token Telemetry & Visitor Inbox (`/admin`)
- **Owner-Only Authentication**: Restricted to authorized admin emails via HMAC-SHA256 signed `HttpOnly` session cookies.
- **Custom GA4 + AI Observability**: Interactive smooth cubic Bézier Area + Bar SVG time-series charts, animated Donut Rings (Device & Token split), shimmering Framer Motion progress bars, Active Now (5m), Pages & Section Reach, Visitor-to-AI Conversion Funnel, Tracked Click Events, Per-Model & Per-Person Token Leaderboards, and paginated AI Requests Ledger.
- **Automated Bot & Cloud Crawler Filtering**: Classifies and hides AWS EC2 / GCP / Azure / headless `800×600` preview bots by default with a toggle + 1-click **Purge Bots** action, while enriching genuine human visitors with readable titles, Client IP, Network Proxy Chain, Reverse DNS (`PTR`), ISP/ASN, Geo/Timezone, Device/OS/Browser/Screen, Pages Visited, Scroll %, Duration, and Click Events.
- **Private Cloud Persistence**: Connected to **Vercel Blob (Private Store)** with automatic support for Upstash Redis, Private GitHub Gist, and local `.data/` JSON fallback.

### 3. Complete 13-Language Localization (with Urdu RTL) & GIGW 3.0 Accessibility
- **13 Languages**: English + 12 Indian languages (**Hindi, Marathi, Gujarati, Bengali, Kannada, Tamil, Telugu, Punjabi, Malayalam, Oriya, Assamese, and Urdu with automatic `dir="rtl"`**).
- **100% Full-Site Native Script Coverage**: Route-aware character-budgeted translation with recursive recovery translates every section, paragraph, single-word label, SVG architecture diagram label, form placeholder, legal page, and brand/technical acronym (`Ishan Chakraborty` → `ईशान चक्रवर्ती`, `Ishan AI` → `ईशान एआई`, `AI/ML` → `एआई/एमएल`, `MSE` → `एमएसई`, etc. — preserving only URLs and emails).
- **GIGW 3.0 Accessibility Utility**: Instant non-jank Font Scaling (`85%–130%`), Contrast Modes (High Contrast, Grayscale, Invert), Highlight Links, Readable Spacing, Pause Animations, Strong Focus Ring, and Screen Reader Access guide.
- **Complete Legal & Compliance Routes**: [`/privacy-policy`](https://ishan-portfolio-blond.vercel.app/privacy-policy), [`/terms`](https://ishan-portfolio-blond.vercel.app/terms), [`/disclaimer`](https://ishan-portfolio-blond.vercel.app/disclaimer), [`/accessibility-statement`](https://ishan-portfolio-blond.vercel.app/accessibility-statement), [`/security-policy`](https://ishan-portfolio-blond.vercel.app/security-policy), [`/sitemap`](https://ishan-portfolio-blond.vercel.app/sitemap), dynamic `/sitemap.xml`, `/robots.txt`, and `/.well-known/security.txt`.

### 4. Modern Custom UI Primitives, Shimmering Skeletons & Security Hardening
- **Shimmering Glassmorphic Skeletons**: Dark teal/cyan gradient wave loaders across full-page routes (`app/loading.jsx`, `app/admin/loading.jsx`), GitHub Activity, Admin Dashboard, Ishan AI message/prompt generation, and Live Link Preview tooltips.
- **Zero Legacy Browser Controls**: Auto-flipping `CustomSelect` dropdowns, animated `CustomPagination` with custom `- / numeric / +` stepper (zero OS spin arrows), spring-sliding `layoutId` skill tabs, top glowing Scroll Reading Progress bar, Circular Progress Back-to-Top button, Glassmorphic Toast notifications, and SSRF-safe live URL/image `PreviewTooltip` cards.
- **6-Job Automated CI/CD Security & Compliance Pipeline**: ESLint, Next.js Build, `npm audit`, Trivy CVE scan, Gitleaks secret detection, **40-check GIGW 3.0 / VA / CA / SAST / Optimization Scanner**, and `pa11y-ci` WCAG 2.1 AA audit across all 7 public routes.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Runtime** | Next.js 16 (App Router, Turbopack, SSR), React 19, Node.js 20 |
| **Styling & Motion** | Tailwind CSS v3, Framer Motion 12, Lucide React, Self-hosted `next/font/google` |
| **AI & Localization** | Free NVIDIA NIM API (`Super 120B`, `Lightning 30B`, `Omni 30B Reasoning`, `Laguna XS 2.1`), SSE Streaming, Tool Calling, Character-Budgeted 13-Language Translator |
| **Storage & Analytics** | Vercel Blob (Private Store), Upstash Redis (optional), Private GitHub Gist (optional), Custom GA4 Telemetry + DNS/ISP Resolver + Bot Classifier |
| **Security & Compliance** | CSP, HSTS, COOP/CORP, HMAC-SHA256 Auth, SSRF/CSRF Guards, Trivy, Gitleaks, `pa11y-ci`, Custom 40-check GIGW/VA/CA Scanner |

---

## Project Structure

```text
ishan-portfolio/
├── app/
│   ├── layout.jsx                  # Root layout, SEO metadata, JSON-LD, self-hosted fonts, Scroll UX & Toasts
│   ├── loading.jsx                 # Shimmering glassmorphic route loading skeleton
│   ├── page.jsx                    # Home page (SSR)
│   ├── globals.css                 # Theme tokens, scrollbar, GIGW a11y styles & skeleton wave keyframes
│   ├── sitemap.js & robots.js      # Dynamic XML sitemap & robots.txt
│   ├── admin/                      # Owner-only Analytics, AI Tokens & Visitor Inbox (/admin + loading.jsx)
│   ├── api/                        # chat, prompts, translate, analytics/visit, admin, contact, github, link-preview
│   ├── privacy-policy/             # DPDP Act 2023 & GDPR privacy policy
│   ├── terms/                      # Terms & Conditions
│   ├── disclaimer/                 # Legal Disclaimer
│   ├── accessibility-statement/    # GIGW 3.0 & WCAG 2.1 AA Screen Reader Access statement
│   ├── security-policy/            # Vulnerability disclosure & security controls
│   └── sitemap/                    # Human-readable HTML Sitemap
├── src/
│   ├── components/
│   │   ├── chatbot/                # Ishan AI Intercom widget, free model selector, Markdown & tool widgets
│   │   ├── admin/                  # Custom GA4 + AI Token charts, animated donuts & ledger
│   │   ├── legal/                  # Shared legal page shell
│   │   ├── ui/                     # Skeletons, ScrollUxControls, ToastViewport, CustomSelect, CustomPagination, PreviewTooltip, LanguageSwitcher, AccessibilityMenu, Navbar, Footer
│   │   └── *-section.jsx           # Hero, About, Skills, Experience, Projects, GitHub Activity, Architecture, Contact
│   ├── context/                    # SitePreferencesProvider (route-aware 13-language DOM translator + GIGW a11y)
│   ├── data/                       # resume.js, translations.js (13 languages in authentic native script)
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

## Getting Started (Local Development)

```bash
# 1. Clone and install dependencies
git clone https://github.com/Ishan96Dev/ishan-portfolio.git
cd ishan-portfolio
npm ci

# 2. (Optional) Create .env.local for live AI chat, 13-language translation & /admin
# NVIDIA_API_KEY=nvapi-...
# ADMIN_DASHBOARD_SECRET=your-strong-32-char-secret
# ADMIN_ALLOWED_EMAILS=ishanrock1234@gmail.com,ishanchakraborty2496@gmail.com

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the portfolio and [http://localhost:3000/admin](http://localhost:3000/admin) for the owner dashboard. Without cloud storage keys, local dev safely persists to `.data/ishan-ai-logs.json` (gitignored).

Run the full quality, security, and compliance suite locally:

```bash
npm run lint
npm audit --audit-level=high
npm run build
npm run scan:compliance
```

---

## Deployment

This project is built for **Vercel SSR** with automatic production deployments on every push to `main` and preview URLs on Pull Requests.

### 1. Deploy to Vercel (Recommended)
1. Go to [vercel.com/new](https://vercel.com/new) and import `Ishan96Dev/ishan-portfolio` (Vercel auto-detects **Next.js 16**).
2. Attach **Persistent Cloud Storage** for `/admin` analytics, visitor visits, AI token logs, and chat history:
   - Open your Vercel Project → **Storage** → **Create Database** → **Blob** (select **Private** access and Mumbai `bom1` or nearest region).
   - Vercel automatically injects `BLOB_READ_WRITE_TOKEN` across Production, Preview, and Development environments.
   - *(Optional alternatives supported automatically by [`src/lib/chat-store.js`](./src/lib/chat-store.js): **Upstash Redis** via `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, or a **Private GitHub Gist** via `GITHUB_STORAGE_TOKEN`.)*
3. Configure **Environment Variables** in **Vercel Project → Settings → Environment Variables**:
   - `NVIDIA_API_KEY` — Free NVIDIA NIM API key (`nvapi-...`) for Ishan AI, 13-language translation, and AI quick prompts.
   - `ADMIN_DASHBOARD_SECRET` — Strong 32+ character password/signing secret for `/admin`.
   - `ADMIN_ALLOWED_EMAILS` — Comma-separated owner emails authorized to log in to `/admin`.
   - `GITHUB_TOKEN` *(optional)* — Raises GitHub REST API rate limits for live repository stats.
4. Click **Deploy**. To sync Vercel env vars to your local machine later:
   ```bash
   npx -y vercel link --yes
   npx -y vercel env pull .env.local
   ```

See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) for the complete operational reference.

---

## After Deployment

Complete this post-deployment checklist whenever deploying to a new Vercel project or custom domain:

1. **Update Canonical & Metadata URLs** *(if your domain differs from `ishan-portfolio-blond.vercel.app`)*:
   - `metadataBase`, `openGraph.url`, `alternates.canonical`, and JSON-LD `url` in [`app/layout.jsx`](./app/layout.jsx)
   - `SITE_URL` in [`app/sitemap.js`](./app/sitemap.js) and [`app/robots.js`](./app/robots.js)
   - `Canonical:` URL in [`public/.well-known/security.txt`](./public/.well-known/security.txt)
   - Allowed origin domain check in [`src/lib/chat-security.js`](./src/lib/chat-security.js) (`validateOrigin`)
2. **Verify Owner Admin Dashboard (`/admin`)**:
   - Visit `/admin`, sign in with your authorized email and `ADMIN_DASHBOARD_SECRET`, and confirm the storage pill reads **`Vercel Blob (Private)`** (or `Upstash Redis`).
   - If automated cloud preview crawlers hit the site during initial build, click **Purge Bots** in the Analytics toolbar to keep visitor records clean.
3. **Verify Live AI & 13-Language Translation**:
   - Switch the header Language dropdown to Hindi (`हिन्दी`) and Urdu (`اردو` RTL) across `/` and `/privacy-policy` to confirm full native-script rendering and `0px` horizontal overflow.
   - Open Ishan AI, switch between the 4 free NVIDIA NIM models, and confirm smooth streaming + accurate model attribution in `/admin`.
4. **Verify Security & CI/CD Gates**:
   - Confirm all 6 jobs in **GitHub Actions** pass green (Build & Lint, `npm audit`, Trivy, Gitleaks, 40-check GIGW/VA/CA Scanner, and `pa11y-ci` WCAG 2.1 AA).
   - Enable **Vercel Analytics** and **Speed Insights** in your Vercel Project dashboard.

---

## Customization

| What to Customize | File(s) to Edit |
| --- | --- |
| **Personal Bio, Experience, Projects & Skills** | [`src/data/resume.js`](./src/data/resume.js) and [`src/lib/portfolio-knowledge.js`](./src/lib/portfolio-knowledge.js) *(keeps Ishan AI & portfolio cards in sync)* |
| **13-Language Static UI Strings & Native Names** | [`src/data/translations.js`](./src/data/translations.js) and [`src/lib/languages.js`](./src/lib/languages.js) |
| **Free NVIDIA NIM Chat Models** | [`src/lib/chat-models.js`](./src/lib/chat-models.js) *(update `CHAT_MODELS`, `DEFAULT_CHAT_MODEL`, and `enableThinking`)* |
| **Chatbot Guardrails, Tools & Prompts** | [`src/lib/chat-security.js`](./src/lib/chat-security.js), [`src/lib/chat-tools.js`](./src/lib/chat-tools.js), and [`app/api/chat/prompts/route.js`](./app/api/chat/prompts/route.js) |
| **SEO, Open Graph, Twitter & JSON-LD** | [`app/layout.jsx`](./app/layout.jsx), [`app/sitemap.js`](./app/sitemap.js), and [`app/robots.js`](./app/robots.js) |
| **Theme Colors, Scrollbar & Skeleton Shimmer** | [`app/globals.css`](./app/globals.css) and [`tailwind.config.js`](./tailwind.config.js) |
| **Profile Photo, Admin Icon & Project Snapshots** | Replace `src/assets/profile1.jpeg`, `public/admin-icon.jpeg`, `src/assets/logos/*`, and `src/assets/*.png`; update PDF at `public/Ishan_Chakraborty_Resume.pdf` |
| **Admin Authorized Emails & Bot Rules** | `ADMIN_ALLOWED_EMAILS` env var, [`src/lib/admin-auth.js`](./src/lib/admin-auth.js), and [`src/lib/visitor-classifier.js`](./src/lib/visitor-classifier.js) |
| **GIGW 3.0, VA/CA & WCAG Audit Rules** | [`scripts/compliance-security-scan.mjs`](./scripts/compliance-security-scan.mjs) and [`.pa11yci.json`](./.pa11yci.json) |

---

## Documentation

- [**System Architecture**](./docs/ARCHITECTURE.md) — AI streaming pipeline, cloud storage topology, bot classification & security layers
- [**Deployment & Operations Guide**](./docs/DEPLOYMENT.md) — Vercel setup, Private Blob storage, environment variables & CI/CD gates
- [**Changelog (`v1.0.1`)**](./CHANGELOG.md) — Complete release history and feature breakdown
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
