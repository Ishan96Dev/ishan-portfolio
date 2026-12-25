# Deployment & Operations Guide

This guide covers local development, Vercel production deployment, cloud storage configuration, environment variables, and CI/CD checks for **Ishan Portfolio (`v1.0.0`)**.

---

## 1. Environment Variables

Create `.env.local` in the project root for local development (never commit `.env.local`). Add the same variables in **Vercel Dashboard → Project → Settings → Environment Variables**.

| Variable | Required | Description |
| --- | --- | --- |
| `NVIDIA_API_KEY` | Recommended | Free NVIDIA NIM API key (`nvapi-...`) powering Ishan AI chat, 13-language translation, and dynamic quick prompts. Falls back cleanly to grounded offline portfolio answers if omitted. |
| `ADMIN_DASHBOARD_SECRET` | Required for `/admin` | Strong random secret (32+ chars) used as both the owner login password and HMAC-SHA256 cookie signing key. |
| `ADMIN_ALLOWED_EMAILS` | Optional | Comma-separated owner emails allowed to sign in to `/admin` (defaults to `ishanrock1234@gmail.com,ishanchakraborty2496@gmail.com`). |
| `BLOB_READ_WRITE_TOKEN` | Recommended (Prod) | Auto-provisioned when attaching a **Private Vercel Blob Store** (`ishan-portfolio-ai-logs`) to your Vercel project. |
| `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` | Optional | Alternative sub-10ms Redis backend (takes priority over Vercel Blob if both are configured). |
| `GITHUB_STORAGE_TOKEN` & `GITHUB_STORAGE_GIST_ID` | Optional | Alternative private GitHub Gist persistence backend (`gist` scope PAT). |
| `GITHUB_TOKEN` | Optional | Increases GitHub API rate limit for the live GitHub Activity section & AI GitHub tool. |

---

## 2. Local Development

```bash
git clone https://github.com/Ishan96Dev/ishan-portfolio.git
cd ishan-portfolio
npm ci
npm run dev
```

- Portfolio: `http://localhost:3000`
- Owner Admin & Analytics: `http://localhost:3000/admin`
- Local testing without cloud env vars writes safely to `.data/ishan-ai-logs.json` (gitignored).

---

## 3. Production Deployment on Vercel

1. **Connect Repository**: Import `Ishan96Dev/ishan-portfolio` into Vercel (framework preset: **Next.js**).
2. **Attach Persistent Cloud Storage**:
   - In Vercel Project → **Storage** → **Create Database** → **Blob** (choose **Private** access and Mumbai `bom1` or nearest region).
   - Vercel automatically injects `BLOB_READ_WRITE_TOKEN` across Production, Preview, and Development environments.
3. **Add Required Secrets**:
   - Set `NVIDIA_API_KEY` and `ADMIN_DASHBOARD_SECRET` in **Settings → Environment Variables**.
4. **Pull Environment Variables Locally (optional)**:
   ```bash
   npx -y vercel link --yes
   npx -y vercel env pull .env.local
   ```
5. **Deploy**: Every push to `main` triggers automatic Vercel Production deployment and runs the 6-job GitHub Actions CI pipeline.

---

## 4. Running Security, GIGW 3.0 & Accessibility Audits Locally

```bash
# 1. Static analysis (must be 0 errors, 0 warnings)
npm run lint

# 2. Dependency Vulnerability Assessment (VA)
npm audit --audit-level=high

# 3. Production Next.js build
npm run build

# 4. 40-check GIGW 3.0, VA/CA Cyber Security, SAST, Legal & Optimization Scan
npm run scan:compliance
```

---

## 5. CI/CD Pipeline (`.github/workflows/deploy.yml`)

Every push and PR to `main` executes 6 automated gates:
1. **Build & Lint** — `npm ci`, ESLint (`0` errors), `next build`, and `.next` artifact upload (`include-hidden-files: true`).
2. **Dependency Vulnerability Audit (VA)** — `npm audit --audit-level=high`.
3. **Trivy CVE Scan (VA)** — Filesystem CRITICAL/HIGH CVE inspection.
4. **Secret Detection (Gitleaks)** — Full git history secret scan.
5. **GIGW 3.0, VA/CA Security & Optimization Scan** — 40-check compliance scanner against the live production build.
6. **Accessibility Audit (`pa11y-ci` WCAG 2.1 AA)** — Automated WCAG 2.1 AA crawl across all 7 public routes via `.pa11yci.json`.
