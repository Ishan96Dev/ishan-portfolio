# Contributing to Ishan Chakraborty's Portfolio

Thank you for your interest in contributing, reporting issues, or suggesting improvements!

## Getting Started

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/Ishan96Dev/ishan-portfolio.git
   cd ishan-portfolio
   npm ci
   ```
2. **Create a branch** from `main`:
   ```bash
   git checkout -b feat/your-change-name
   ```
3. **Configure local environment variables** (optional — the portfolio runs cleanly without API keys using grounded fallbacks and local `.data/` storage):
   ```bash
   # .env.local (never commit this file!)
   NVIDIA_API_KEY=nvapi-...
   ADMIN_DASHBOARD_SECRET=your-strong-local-secret
   ```
4. **Run locally**:
   ```bash
   npm run dev
   ```

## Engineering & Quality Standards

Every Pull Request is automatically audited by **6 GitHub Actions jobs** (`.github/workflows/deploy.yml`). Before pushing, please verify locally:

```bash
npm run lint
npm audit --audit-level=high
npm run build
npm run scan:compliance
```

### Key Guardrails
- **Modern Custom UI Only**: Never introduce raw native `<select>` dropdowns or OS browser number spinners — use [`CustomSelect`](src/components/ui/custom-select.jsx) and [`CustomPagination`](src/components/ui/custom-pagination.jsx).
- **Accessibility (GIGW 3.0 & WCAG 2.1 AA)**: Respect `useReducedMotion()`, preserve keyboard navigation (`Tab`, `Enter`, `Escape`, `ArrowUp`/`ArrowDown`), visible focus rings, proper landmark roles, and `>= 4.5:1` contrast.
- **13-Language & RTL Support**: Never hardcode user-facing English strings in navigation, hero, pagination, chatbot chrome, or legal components without registering keys in [`src/data/translations.js`](src/data/translations.js). Verify Urdu (`dir="rtl"`) has zero horizontal overflow.
- **Security First**: Never commit secrets, API keys, `.env.local`, `.data/`, or unescaped HTML (`dangerouslySetInnerHTML` is restricted strictly to static JSON-LD). All API routes must validate origin, enforce rate limits, and sanitize user inputs.
- **Responsive Design**: Test changes across Desktop (`1440px`), Laptop (`1280px`), Tablet (`768px`), and Mobile (`375px`).

## Pull Request Process

1. Keep commits clean and descriptive using Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`, `perf:`, `chore:`).
2. Fill out the [Pull Request Template](.github/PULL_REQUEST_TEMPLATE.md) with verification checks and screenshots for UI changes.
3. Ensure all CI checks pass green before requesting review from `@Ishan96Dev`.
