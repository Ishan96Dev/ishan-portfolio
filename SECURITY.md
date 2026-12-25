# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `v1.x` (`main`) | Yes (Active production on Vercel) |
| `< 1.0.0` | No |

## Built-In Security Controls

This portfolio implements defense-in-depth security verified automatically on every push via CI/CD:

- **HTTP Security Headers** ([`next.config.js`](next.config.js)): Strict `Content-Security-Policy`, `Strict-Transport-Security` (HSTS preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and `Cross-Origin-Resource-Policy` (`poweredByHeader: false`).
- **API Hardening** ([`src/lib/chat-security.js`](src/lib/chat-security.js)): Same-origin CSRF validation, sliding-window per-IP rate limiting, strict payload byte caps, input sanitization, and SSRF protection (`block private/loopback/link-local hosts` in link previews).
- **Owner-Only Admin Authentication** ([`src/lib/admin-auth.js`](src/lib/admin-auth.js)): HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax`, `Secure` session cookies restricted strictly to authorized owner emails with constant-time secret verification.
- **Automated VA/CA & Secret Scanning**: `npm audit --audit-level=high`, Trivy filesystem CVE scan, Gitleaks full-history secret detection, and custom 40-check GIGW 3.0 + VA/CA scanner (`npm run scan:compliance`).
- **RFC 9116 Discovery**: Published at [`/.well-known/security.txt`](public/.well-known/security.txt) and [`/security-policy`](https://ishan-portfolio-blond.vercel.app/security-policy).

## Reporting a Vulnerability

**Please do NOT report security vulnerabilities through public GitHub issues.**

Instead, please email **Ishan Chakraborty** directly at:
- **Email**: `ishanchakraborty2496@gmail.com`
- **Subject**: `[SECURITY] ishan-portfolio — <short summary>`

Please include:
1. Affected route, API endpoint, or component.
2. Clear reproduction steps or proof-of-concept payload.
3. Estimated severity and potential impact.

### Response Timeline
- **Acknowledgement**: Within 48 hours.
- **Triage & Fix Plan**: Within 5 business days.
- **Disclosure**: Coordinated disclosure once patched in production.
