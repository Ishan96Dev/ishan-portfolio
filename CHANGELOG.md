# Changelog

All notable changes to **Ishan Chakraborty's Portfolio** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0/).

---

## [1.0.1] — 2026-12-26

Patch release adding shimmering glassmorphic skeleton loaders across all routes, admin, tooltips, and chatbot; complete 100% native-script 13-language translation across every page/section/paragraph (including `Ishan AI`, `AI/ML`, `FinTech`, and `MSE`); modern scroll UX & glassmorphic toast notifications; and updated Deployment / After Deployment / Customization documentation.

### Added
- **Shimmering Glassmorphic Skeleton Suite** (`src/components/ui/skeleton.jsx`, `app/globals.css`):
  - Reusable dark teal/cyan wave sweep skeletons respecting `prefers-reduced-motion` and `.a11y-reduce-motion`.
  - Next.js App Router route skeletons (`app/loading.jsx`, `app/admin/loading.jsx`).
  - Live component skeletons wired into **GitHub Activity** (`GitHubActivitySkeleton`), **Admin Dashboard** (`AdminDashboardSkeleton`), **Ishan AI Chatbot** (`ChatbotMessageSkeleton` & `ChatbotPromptsSkeleton`), and **Live Link Preview Tooltips** (`LinkPreviewSkeleton`).
- **Modern Custom Scroll UX & Glassmorphic Toasts**:
  - Top glowing teal-to-cyan **Scroll Reading Progress Bar** + circular SVG-ring **Back-to-Top** floating button (`src/components/ui/scroll-ux.jsx`).
  - Spring-animated **Glassmorphic Toast Notifications** (`src/components/ui/toast-provider.jsx`) triggered on language changes and admin actions.
  - Framer Motion `layoutId` spring-sliding active pill indicator on Technical Skills tabs (`src/components/skills-section.jsx`).
- **Updated README Documentation** (`README.md`):
  - Added complete, up-to-date **Deployment**, **After Deployment**, and **Customization** guides covering Vercel SSR, Private Vercel Blob / Upstash Redis / GitHub Gist, env vars, canonical URLs, `/admin` post-deploy checks, and every customization entry point.

### Fixed
- **100% Complete 13-Language Translation Across All Sections, Paragraphs, Legal Pages & Chatbot**:
  - Added native-script transliterations for `Ishan AI` (`brandAiName`), `Ishan Chakraborty` (`fullName`), and all acronyms (`AI/ML`, `RAG`, `MSE`, `PDF`, `JD`, `GIGW 3.0`, `WCAG 2.1 AA`, `GitHub API`) across all 13 languages in `src/data/translations.js` (0 leftover Latin strings in non-English dictionaries).
  - Replaced fixed 32-item translation batches with **character-budgeted concurrent batching** (max 10 strings / 1,400 chars, 3 concurrent workers) and added **recursive half-split server recovery** (`max_tokens: 4096`) in `app/api/translate/route.js` so long paragraphs never truncate or stay in English.
  - Added `usePathname()` route-awareness to `SitePreferencesProvider` so navigating between `/` and `/privacy-policy`, `/terms`, `/disclaimer`, `/accessibility-statement`, `/security-policy`, and `/sitemap` translates every page automatically, raised max node length from 550 → 4,000 chars, included SVG architecture diagram `<text>` labels, and added a sleek bottom-left live translation status pill.
  - Updated Ishan AI chat & quick-prompt system directives (`src/lib/chat-security.js`, `app/api/chat/route.js`, `app/api/chat/prompts/route.js`) to naturally transliterate names & technical acronyms into the selected language's native script (keeping only URLs & emails in Latin script).

---

## [1.0.0] — 2026-12-26

First major production release of the Next.js 16 SSR Portfolio, **Ishan AI** multi-model Intercom-style assistant, 13-language localization engine, GIGW 3.0 & WCAG 2.1 AA compliance suite, custom GA4 + NVIDIA NIM Token Analytics Admin Dashboard, and full CI/CD security pipeline.

### Added
- **Ishan AI Intercom-Style Assistant** (`src/components/chatbot/`):
  - Lower-right expandable messenger with **Home / Chat / Contact** tabs, **Overview / Recruiter / Engineer** personas, multi-thread saved conversations, slash commands (`/mse`, `/projects`, `/compare`, `/jd`, `/skills`, `/github`, `/tour`, `/resume`, `/contact`, `/clear`), Web Speech API voice input, TTS read-aloud, Markdown/GFM/code/table rendering, Markdown transcript export, and recorded 👍/👎 feedback.
  - **100% Free Verified NVIDIA NIM Model Switcher** (`src/lib/chat-models.js`, `src/components/chatbot/model-selector.jsx`): Strictly live, zero-cost NVIDIA NIM endpoints (`nvidia/nemotron-3.5-super-vl-120b-a12b`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, and `poolside/laguna-xs-2.1`) with strict user-selected model enforcement and per-message model badges.
  - **8 Live AI Tool Calls** (`src/lib/chat-tools.js`): `search_projects`, `compare_projects`, `get_experience`, `get_skills`, `match_job_description` (interactive JD fit scorer), `get_live_github_activity`, `navigate_to_section` (guided tour), and `get_resume_and_contact` — rendering rich inline widgets & live full-page URL previews.
  - **Compulsory Visitor Check-In Gate**: Captures verified Name, Email, and optional Company before unlocking chat, synced seamlessly to `/admin`.
  - **Dynamic AI Quick Prompts** (`app/api/chat/prompts/route.js`): Instant section-aware & language-aware suggested questions as visitors scroll.
- **Custom GA4 Analytics, AI Token Observability & Visitor Inbox (`/admin`)**:
  - Owner-only login (`app/admin/page.jsx`, `src/lib/admin-auth.js`) restricted to authorized emails via HMAC-SHA256 `HttpOnly` cookies, with Profile Image 2 branding & favicon (`app/admin/layout.jsx`).
  - **Custom GA4 + AI Token Telemetry** (`src/components/admin/analytics-panel.jsx`): Smooth cubic Bézier Area + Bar SVG time-series chart, animated Donut Rings (Device & Token split), shimmering Framer Motion progress bars, 6 KPI cards, Active Now (5m), Traffic Acquisition, Pages & Sections Reach, Visitor-to-AI Conversion Funnel, Geography/ISP/Reverse DNS, Tracked Click Events, Per-Model & Per-Person Token Leaderboards, and paginated AI Requests Ledger.
  - **Automated Bot & Cloud Crawler Filtering** (`src/lib/visitor-classifier.js`): Automatically detects and filters AWS EC2 / GCP / Azure / headless `800×600` preview bots with a toggle + 1-click **Purge Bots** action, and formats genuine human visitors with rich readable titles, IP, Network Proxy chain, Reverse DNS (PTR), ISP/ASN, Device/OS/Screen, Pages, Sections, Scroll %, Duration, and Events.
  - **Multi-Backend Cloud Storage** (`src/lib/chat-store.js`): Production-wired to **Vercel Blob (Private Store)** with automatic support for Upstash Redis, Private GitHub Gist, and local `.data/` JSON fallback.
- **13-Language Localization & RTL Support** (`src/data/translations.js`, `app/api/translate/route.js`, `src/context/site-preferences-context.jsx`):
  - Full-site translation across **English + 12 Indian languages** (Hindi, Marathi, Gujarati, Bengali, Kannada, Tamil, Telugu, Punjabi, Malayalam, Oriya, Assamese, and Urdu with automatic `dir="rtl"`), including native-script name transliteration (`ISHAN CHAKRABORTY` → `ईशान चक्रवर्ती`, etc.), single-word UI labels, form placeholders, and native-script AI chatbot replies.
- **GIGW 3.0 & WCAG 2.1 AA Accessibility Suite + Legal Pages**:
  - Global Accessibility Panel (`src/components/ui/accessibility-menu.jsx`) with instant non-jank Font Scaling (`85%–130%`), Contrast modes (High Contrast, Grayscale, Invert), Highlight Links, Readable Spacing, Pause Animations, and Strong Focus Ring.
  - Full compliance routes: `/privacy-policy`, `/terms`, `/disclaimer`, `/accessibility-statement`, `/security-policy`, `/sitemap`, dynamic `app/sitemap.js`, `app/robots.js`, and `public/.well-known/security.txt`.
  - Automated 40-check **GIGW 3.0, VA/CA Cyber Security, SAST, Legal & Optimization Scanner** (`scripts/compliance-security-scan.mjs`).
- **Modern Custom UI Components**:
  - Viewport-aware auto-flipping [`CustomSelect`](src/components/ui/custom-select.jsx), animated [`CustomPagination`](src/components/ui/custom-pagination.jsx) with custom numeric `- / input / +` stepper (zero native browser spin arrows), and live web/image [`PreviewTooltip`](src/components/ui/preview-tooltip.jsx) backed by SSRF-safe `/api/link-preview`.
- **Career, Experience & Live Projects Refresh** (`src/data/resume.js`):
  - Added **Sr. Executive (Technology)** at **Metropolitan Stock Exchange of India (MSE)** (MDash, MDash Copilot, MSE Website, Inspection App, standalone `.exe` utilities, VAPT remediation, MS SQL & Linux ops), company metadata bars with live website previews, Profile Image 2 update, and live project snapshots (**Creator Nexus Studio**, **RelayNest**, **YesBill**, **DocForge**, **MCP OpenAI Image Generator**, **SentimentScope**).
- **GitHub Repository Templates & Documentation**:
  - YAML Issue Forms (`bug_report.yml`, `feature_request.yml`, `security_accessibility.yml`, `config.yml`), PR template, Dependabot config, `CODEOWNERS`, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `docs/ARCHITECTURE.md`, and `docs/DEPLOYMENT.md`.

### Changed & Optimized
- **60fps Silky-Smooth Chatbot Streaming**: Replaced per-token synchronous `localStorage` serialization and per-byte `setState` with `requestAnimationFrame` delta batching, memoized Markdown rendering (`React.memo`), smart sticky bottom scroll, and instant 318ms–520ms first-token streaming on free NVIDIA NIM models.
- **Responsive Layout Polish**: Audited and perfected alignment across Desktop, Laptop (`1280×720`), Tablet (`768×1024`, `1024×768`), Mobile (`375×812`), and Urdu RTL (`0px` overflow), including pixel-centered hero availability badge and 12-column responsive footer.
- **Self-Hosted Typography & Security Hardening**: Migrated Google Fonts to `next/font/google`, hardened CSP/COOP/CORP/Permissions-Policy headers, and removed legacy static `public/robots.txt` & `public/sitemap.xml` in favor of dynamic Next.js route handlers.

### Fixed
- **CI/CD Build Artifact Download Error**: Added `include-hidden-files: true` to `actions/upload-artifact@v4` for `.next` in `.github/workflows/deploy.yml` and added `.pa11yci.json` with `--no-sandbox` Chrome flags so all 6 CI jobs pass cleanly on Ubuntu runners.
- **Model Selection & Admin Logging Accuracy**: Enforced exact user-selected free NVIDIA NIM model execution and accurate per-turn model attribution in both chat messages and `/admin`.
- **Dynamic Tool Status Tense**: Completed tool badges dynamically transition from active (`Searching…`) to completed (`Searched…`) cleanly.
- **Admin Dropdown Overflow**: Auto-flipping `CustomSelect` opens upward when near viewport bottom so all options remain visible.
