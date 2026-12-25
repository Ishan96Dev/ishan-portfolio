# System Architecture — Ishan Portfolio (`v1.0.0`)

This document outlines the technical architecture, data flow, AI streaming pipeline, cloud storage topology, and security posture of **Ishan Chakraborty's Portfolio**.

---

## 1. High-Level System Overview

```mermaid
flowchart LR
    U["Visitor Browser\n(Desktop / Tablet / Mobile · 13 Languages · RTL)"] --> EDGE["Vercel Edge & Next.js 16 App Router\n(SSR + CSP + Security Headers)"]

    EDGE --> PAGES["Public Pages\n/, /privacy-policy, /terms, /disclaimer,\n/accessibility-statement, /security-policy, /sitemap"]
    EDGE --> ADMIN["Protected Owner Dashboard\n/admin (HMAC-SHA256 Cookie Auth)"]

    EDGE --> API_CHAT["/api/chat\nSSE Streaming + 8 Tools"]
    EDGE --> API_TR["/api/translate\n13-Language Batch Translator"]
    EDGE --> API_PROMPTS["/api/chat/prompts\nDynamic AI Prompt Gen"]
    EDGE --> API_TRACK["/api/analytics/visit\nBot Classifier + IP/DNS/ISP"]
    EDGE --> API_PREVIEW["/api/link-preview\nSSRF-Safe Live Metadata"]

    API_CHAT --> NIM["Free NVIDIA NIM API\nSuper 120B · Lightning 30B\nOmni 30B Reasoning · Laguna XS 2.1"]
    API_TR --> NIM
    API_PROMPTS --> NIM

    API_CHAT --> BLOB["Private Cloud Store\n1. Upstash Redis\n2. Vercel Blob (Private - Active)\n3. Private GitHub Gist\n4. Local .data/ JSON"]
    API_TRACK --> BLOB
    ADMIN --> BLOB
```

---

## 2. Core Subsystems

### A. Next.js 16 App Router & UI Architecture
- **Rendering**: Server-side root layout ([`app/layout.jsx`](../app/layout.jsx)) with self-hosted `next/font/google` (`Inter`, `JetBrains Mono`), full Open Graph / Twitter metadata, JSON-LD `Person` schema, dynamic [`app/sitemap.js`](../app/sitemap.js), and [`app/robots.js`](../app/robots.js).
- **Global Preferences Provider** ([`src/context/site-preferences-context.jsx`](../src/context/site-preferences-context.jsx)):
  - Manages active language (`lang` across 13 languages + automatic `dir="rtl"` for Urdu) and GIGW 3.0 accessibility flags (`fontScale`, `contrast`, `underlineLinks`, `readableSpacing`, `reduceMotion`, `focusBoost`).
  - Uses instant `.a11y-instant` transition suppression so accessibility toggles snap cleanly without sluggish CSS lag.
  - Dynamically translates prose text nodes and form placeholders inside `<main>` and `<footer>` via `/api/translate` with `localStorage` caching (`ishan_tr_v2_*`) and `MutationObserver` re-translation on pagination or tab changes.
- **Custom UI Primitives** (`src/components/ui/`):
  - `CustomSelect`: Viewport-aware auto-flip (`top` / `bottom`), keyboard accessible, spring Framer Motion popover, zero native `<select>`.
  - `CustomPagination`: Animated active pill, smart ellipsis, and custom `- / numeric input / +` stepper (zero native browser spin arrows).
  - `PreviewTooltip`: Hover preview cards for links (live OG/meta + screenshot fetched through SSRF-protected `/api/link-preview`), project images, and rich details.

### B. Ishan AI Chatbot & Streaming Pipeline
- **Frontend** ([`src/components/chatbot/ishan-chatbot.jsx`](../src/components/chatbot/ishan-chatbot.jsx)):
  - 3-tab Intercom shell (`Home`, `Chat`, `Contact`) + 3 persona modes (`Overview`, `Recruiter`, `Engineer`).
  - Compulsory check-in gate (`Name` + valid `Email`, optional `Company`) enforced both client-side and server-side before chat access.
  - **60fps Streaming Architecture**: Incoming SSE `token` and `thinking` chunks are buffered in a mutable ref and flushed at display refresh cadence via `requestAnimationFrame`. `localStorage` persistence pauses during active streaming, `<ChatMarkdown>` is wrapped in `React.memo`, and auto-scroll pins directly via `scrollTop = scrollHeight` while respecting manual upward scrolling.
- **Backend** ([`app/api/chat/route.js`](../app/api/chat/route.js)):
  - Strictly executes the free NVIDIA NIM model selected in [`src/lib/chat-models.js`](../src/lib/chat-models.js) (`nvidia/nemotron-3.5-super-vl-120b-a12b`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, `poolside/laguna-xs-2.1`).
  - Multi-round OpenAI-compatible function calling (up to 3 rounds) executing 8 grounded portfolio tools in [`src/lib/chat-tools.js`](../src/lib/chat-tools.js) and streaming inline interactive widget cards.
  - Automatic native-script verification (`hasNativeScript`) on Indic/Urdu turns to prevent Romanized responses.
  - Exact NVIDIA NIM `stream_options.include_usage` prompt/reasoning/completion token telemetry persisted per turn.

### C. Visitor Telemetry, Bot Classification & Admin Observability
- **Passive Tracker** ([`src/components/portfolio-visit-tracker.jsx`](../src/components/portfolio-visit-tracker.jsx)):
  - Automatically skips `navigator.webdriver` / headless crawler sessions.
  - Tracks route hits, section reach (`IntersectionObserver`), max scroll depth %, active heartbeat duration, outbound/conversion clicks (`resume_download`, `github_click`, `linkedin_click`, `email_click`, `outbound_link_click`, `chatbot_opened`, `chatbot_used`), and screen/viewport/language/connection metadata.
- **Network Intelligence & Bot Filter** ([`src/lib/network-intel.js`](../src/lib/network-intel.js), [`src/lib/visitor-classifier.js`](../src/lib/visitor-classifier.js)):
  - Resolves Client IP, Proxy Chain, Reverse DNS (`dns.reverse` PTR), ISP, ASN, and Edge PoP with 24-hour in-memory LRU caching.
  - Classifies cloud datacenter preview bots (AWS EC2, GCP, Azure, DigitalOcean, headless `800×600` 0s hits) separately from real human visitors, dropping new bot hits at ingestion and allowing 1-click purging of historical bot records in `/admin`.
- **Multi-Backend Storage Abstraction** ([`src/lib/chat-store.js`](../src/lib/chat-store.js)):
  - Automatically selects the highest-priority configured backend: **Upstash Redis** → **Vercel Blob (Private Store)** → **Private GitHub Gist** → **Local JSON (`.data/ishan-ai-logs.json`)**.

### D. Security & Compliance Architecture
- **Defense-in-Depth Headers**: Enforced globally via `next.config.js` (`CSP`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `COOP`, `CORP`).
- **Automated Verification**: [`scripts/compliance-security-scan.mjs`](../scripts/compliance-security-scan.mjs) audits 40 automated checks across GIGW 3.0, VA/Security headers + API SSRF/CSRF/Auth + SAST, CA Audit, WCAG 2.1 AA, and Optimization in CI/CD.
