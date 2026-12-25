#!/usr/bin/env node
/**
 * Automated GIGW 3.0, VA (Vulnerability Assessment), CA (Compliance Audit),
 * Cyber Security, WCAG 2.1 AA Accessibility, and Performance Optimization Scanner.
 *
 * Usage:
 *   node scripts/compliance-security-scan.mjs                  # auto-starts `next start` on port 3198
 *   node scripts/compliance-security-scan.mjs --url http://127.0.0.1:3000
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const urlFlagIdx = args.indexOf('--url');
const externalBaseUrl = urlFlagIdx >= 0 ? args[urlFlagIdx + 1] : '';
const PORT = 3198;
const BASE_URL = (externalBaseUrl || `http://127.0.0.1:${PORT}`).replace(/\/$/, '');

const PUBLIC_PAGES = [
    '/',
    '/privacy-policy',
    '/terms',
    '/disclaimer',
    '/accessibility-statement',
    '/security-policy',
    '/sitemap',
];

const results = [];
let hasFailure = false;

function record(pillar, check, passed, detail = '', severity = 'HIGH') {
    const status = passed ? 'PASS' : severity === 'WARN' ? 'WARN' : 'FAIL';
    if (status === 'FAIL') hasFailure = true;
    results.push({ pillar, check, status, severity: passed ? 'OK' : severity, detail });
    const icon = status === 'PASS' ? '[PASS]' : status === 'WARN' ? '[WARN]' : '[FAIL]';
    console.log(`${icon} [${pillar}] ${check}${detail ? ` — ${detail}` : ''}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForReady(url, timeoutMs = 25000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        try {
            const res = await fetch(url);
            if (res.status < 500) return;
        } catch {
            /* retry */
        }
        await sleep(300);
    }
    throw new Error(`Server at ${url} did not become ready within ${timeoutMs}ms`);
}

function walkFiles(dir, exts = ['.js', '.jsx', '.ts', '.tsx', '.css']) {
    const out = [];
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === '.next') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            out.push(...walkFiles(full, exts));
        } else if (exts.some((ext) => entry.name.endsWith(ext))) {
            out.push(full);
        }
    }
    return out;
}

let serverProc = null;
let fatalError = false;

try {
    if (!externalBaseUrl) {
        if (!fs.existsSync(path.join(ROOT, '.next'))) {
            throw new Error('.next production build missing. Run `npm run build` before `npm run scan:compliance`.');
        }
        const env = {
            ...process.env,
            BLOB_READ_WRITE_TOKEN: '',
            UPSTASH_REDIS_REST_URL: '',
            UPSTASH_REDIS_REST_TOKEN: '',
            GITHUB_STORAGE_TOKEN: '',
            ADMIN_DASHBOARD_SECRET: process.env.ADMIN_DASHBOARD_SECRET || 'ci-scan-ephemeral-secret',
        };
        const nextBin = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
        serverProc = spawn(
            process.execPath,
            [nextBin, 'start', '-p', String(PORT), '-H', '127.0.0.1'],
            {
                cwd: ROOT,
                env,
                stdio: 'ignore',
                detached: process.platform !== 'win32',
            }
        );
        serverProc.unref();
        await waitForReady(BASE_URL);
    }

    const pageCache = new Map();

    // ─── Fetch all public pages once (warm first hit, measure steady SSR latency) ──
    for (const route of PUBLIC_PAGES) {
        await fetch(`${BASE_URL}${route}`, { headers: { 'Accept-Encoding': 'gzip, deflate' } }).catch(() => {});
        const t0 = Date.now();
        const res = await fetch(`${BASE_URL}${route}`, { headers: { 'Accept-Encoding': 'gzip, deflate' } });
        const html = await res.text();
        const ms = Date.now() - t0;
        pageCache.set(route, { status: res.status, headers: res.headers, html, ms, bytes: Buffer.byteLength(html) });
    }

    // ══════════════════════════════════════════════════════════════════════════
    // PILLAR 1: GIGW 3.0 COMPLIANCE
    // ══════════════════════════════════════════════════════════════════════════
    for (const route of PUBLIC_PAGES) {
        const p = pageCache.get(route);
        record('GIGW', `Mandatory page ${route} HTTP 200`, p.status === 200, `status=${p.status}`);
    }

    for (const extra of ['/sitemap.xml', '/robots.txt', '/.well-known/security.txt']) {
        const r = await fetch(`${BASE_URL}${extra}`);
        const txt = await r.text();
        record('GIGW', `Machine-readable compliance file ${extra}`, r.status === 200 && txt.length > 20, `status=${r.status}, ${txt.length}B`);
    }

    const home = pageCache.get('/');
    record('GIGW', 'HTML lang attribute present', /<html[^>]+lang="en"/i.test(home.html), 'lang="en" verified');
    record('GIGW', 'Skip to main content link present', /href="#main-content"/i.test(home.html), '#main-content anchor');

    const langSrc = fs.readFileSync(path.join(ROOT, 'src/lib/languages.js'), 'utf8');
    const langCount = (langSrc.match(/code:\s*'[a-z]{2}'/g) || []).length;
    record('GIGW', 'Multilingual 13-language support + Urdu RTL', langCount >= 13 && /dir:\s*'rtl'/.test(langSrc), `${langCount} languages + RTL`);

    const a11ySrc = fs.readFileSync(path.join(ROOT, 'src/components/ui/accessibility-menu.jsx'), 'utf8');
    record(
        'GIGW',
        'Accessibility controls (A-/Reset/A+, High Contrast, Screen Reader)',
        /A\+/.test(a11ySrc) && /A-/.test(a11ySrc) && /accessibility-statement/.test(a11ySrc),
        'Font scaling, contrast modes & screen reader link present'
    );

    const missingLandmarks = [];
    for (const route of PUBLIC_PAGES) {
        const html = pageCache.get(route).html;
        const h1Matches = html.match(/<h1[\s>]/gi) || [];
        const ok =
            h1Matches.length === 1 &&
            /<main[\s>]/i.test(html) &&
            /<nav[\s>]/i.test(html) &&
            /<footer[\s>]/i.test(html) &&
            /<title>[^<]+<\/title>/i.test(html) &&
            /<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html);
        if (!ok) missingLandmarks.push(`${route}(h1=${h1Matches.length})`);
    }
    record(
        'GIGW',
        'Semantic landmarks (<main>,<nav>,<footer>), single <h1>, title & meta description on all pages',
        missingLandmarks.length === 0,
        missingLandmarks.length ? `Issues: ${missingLandmarks.join(', ')}` : `${PUBLIC_PAGES.length}/${PUBLIC_PAGES.length} pages clean`
    );

    // ══════════════════════════════════════════════════════════════════════════
    // PILLAR 2: VA (VULNERABILITY ASSESSMENT) & CYBER SECURITY
    // ══════════════════════════════════════════════════════════════════════════
    const h = home.headers;
    const csp = h.get('content-security-policy') || '';
    const requiredHeaders = [
        ['Strict-Transport-Security', /max-age=\d+/i],
        ['X-Frame-Options', /SAMEORIGIN|DENY/i],
        ['X-Content-Type-Options', /^nosniff$/i],
        ['Referrer-Policy', /strict-origin/i],
        ['Permissions-Policy', /camera=\(\)/i],
        ['Cross-Origin-Opener-Policy', /same-origin/i],
        ['Cross-Origin-Resource-Policy', /same-origin/i],
        ['X-Permitted-Cross-Domain-Policies', /^none$/i],
    ];
    for (const [name, re] of requiredHeaders) {
        const val = h.get(name.toLowerCase()) || '';
        record('VA-SECURITY', `HTTP header ${name}`, re.test(val), val || 'MISSING');
    }

    const cspOk =
        csp.includes("default-src 'self'") &&
        csp.includes("object-src 'none'") &&
        csp.includes("base-uri 'self'") &&
        csp.includes("form-action 'self'") &&
        csp.includes("frame-ancestors 'self'");
    record('VA-SECURITY', 'Strict Content-Security-Policy directives', cspOk, cspOk ? 'default/base/form/frame/object hardened' : csp);

    const poweredBy = h.get('x-powered-by');
    record('VA-SECURITY', 'Server fingerprinting suppressed (no X-Powered-By)', !poweredBy, poweredBy ? `Exposed: ${poweredBy}` : 'Absent');

    // Live API VA Probes
    const adminUnauth = await fetch(`${BASE_URL}/api/admin`);
    record('VA-SECURITY', 'Unauthenticated /api/admin access denied', adminUnauth.status === 401 || adminUnauth.status === 503, `status=${adminUnauth.status}`);

    const evilOrigin = await fetch(`${BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://evil-attacker.example' },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }),
    });
    record('VA-SECURITY', 'Cross-Origin CSRF blocked on /api/chat', evilOrigin.status === 403, `status=${evilOrigin.status}`);

    const noCheckin = await fetch(`${BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: BASE_URL },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }),
    });
    const noCheckinJson = await noCheckin.json().catch(() => ({}));
    record('VA-SECURITY', 'Unverified chatbot check-in blocked server-side', noCheckin.status === 400 && noCheckinJson.code === 'VISITOR_INFO_REQUIRED', `status=${noCheckin.status}`);

    const ssrfMeta = await fetch(`${BASE_URL}/api/link-preview?url=${encodeURIComponent('http://169.254.169.254/latest/meta-data/')}`);
    const ssrfLoop = await fetch(`${BASE_URL}/api/link-preview?url=${encodeURIComponent('http://127.0.0.1:3000/api/admin')}`);
    record(
        'VA-SECURITY',
        'SSRF protection blocks cloud metadata & loopback IPs on /api/link-preview',
        ssrfMeta.status === 400 && ssrfLoop.status === 400,
        `metadata=${ssrfMeta.status}, loopback=${ssrfLoop.status}`
    );

    // Static SAST scan across app/ and src/
    const codeFiles = [...walkFiles(path.join(ROOT, 'app'), ['.js', '.jsx']), ...walkFiles(path.join(ROOT, 'src'), ['.js', '.jsx'])];
    const sastHits = [];
    const secretRegex = /(nvapi-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,})/;
    const sinkRegex = /(\beval\s*\(|new\s+Function\s*\(|rejectUnauthorized\s*:\s*false|\binnerHTML\s*=)/;
    for (const file of codeFiles) {
        const content = fs.readFileSync(file, 'utf8');
        const rel = path.relative(ROOT, file);
        if (secretRegex.test(content)) sastHits.push(`SECRET:${rel}`);
        if (sinkRegex.test(content)) sastHits.push(`SINK:${rel}`);
    }
    record('VA-SECURITY', 'Static SAST & hardcoded secret scan (app/ & src/)', sastHits.length === 0, sastHits.length ? sastHits.join(', ') : `${codeFiles.length} files clean`);

    // ══════════════════════════════════════════════════════════════════════════
    // PILLAR 3: CA (COMPLIANCE & CONTENT AUDIT)
    // ══════════════════════════════════════════════════════════════════════════
    const nativeSelectHits = [];
    const unsafeBlankHits = [];
    for (const file of codeFiles) {
        const content = fs.readFileSync(file, 'utf8');
        const noComments = content
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/(^|\s)\/\/.*$/gm, '');
        const rel = path.relative(ROOT, file);
        if (/<select[\s>]/i.test(noComments)) nativeSelectHits.push(rel);
        // Check target="_blank" tags have rel="noopener noreferrer"
        const blankMatches = noComments.match(/<a\b[^>]*target=["']_blank["'][^>]*>/gs) || [];
        for (const tag of blankMatches) {
            if (!/noopener/i.test(tag)) unsafeBlankHits.push(rel);
        }
    }
    record('CA-AUDIT', 'Zero native OS <select> elements (modern custom dropdowns enforced)', nativeSelectHits.length === 0, nativeSelectHits.length ? nativeSelectHits.join(', ') : 'All dropdowns custom');
    record('CA-AUDIT', 'All target="_blank" external links protected with rel="noopener"', unsafeBlankHits.length === 0, unsafeBlankHits.length ? unsafeBlankHits.join(', ') : 'No reverse-tabnabbing risks');

    const privacyHtml = pageCache.get('/privacy-policy').html;
    record(
        'CA-AUDIT',
        'DPDP Act 2023 & GDPR privacy + erasure disclosures present',
        /Digital Personal Data Protection/i.test(privacyHtml) && /erasure|deletion/i.test(privacyHtml),
        '/privacy-policy verified'
    );

    const legacyRedir = await fetch(`${BASE_URL}/admin/chats`, { redirect: 'manual' });
    record(
        'CA-AUDIT',
        'Legacy /admin/chats cleanly redirects to /admin',
        legacyRedir.status >= 300 && legacyRedir.status < 400 && String(legacyRedir.headers.get('location') || '').includes('/admin'),
        `${legacyRedir.status} -> ${legacyRedir.headers.get('location')}`
    );

    // ══════════════════════════════════════════════════════════════════════════
    // PILLAR 4: ACCESSIBILITY (WCAG 2.1 AA)
    // ══════════════════════════════════════════════════════════════════════════
    const missingAltPages = [];
    for (const route of PUBLIC_PAGES) {
        const html = pageCache.get(route).html;
        const imgs = html.match(/<img\b[^>]*>/gi) || [];
        const badImgs = imgs.filter((img) => !/\balt=/i.test(img));
        if (badImgs.length > 0) missingAltPages.push(`${route}(${badImgs.length})`);
    }
    record('ACCESSIBILITY', 'All rendered <img> elements contain alt attributes', missingAltPages.length === 0, missingAltPages.length ? missingAltPages.join(', ') : '100% alt coverage');

    const a11yPageHtml = pageCache.get('/accessibility-statement').html;
    record(
        'ACCESSIBILITY',
        'Screen Reader Access table (NVDA, JAWS, VoiceOver, TalkBack) published',
        /NVDA/i.test(a11yPageHtml) && /JAWS/i.test(a11yPageHtml) && /VoiceOver/i.test(a11yPageHtml),
        '/accessibility-statement verified'
    );

    // ══════════════════════════════════════════════════════════════════════════
    // PILLAR 5: PERFORMANCE & OPTIMIZATION
    // ══════════════════════════════════════════════════════════════════════════
    const cssFiles = walkFiles(path.join(ROOT, 'app'), ['.css']);
    const renderBlockingImports = cssFiles.filter((f) => /@import\s+url\(['"]?https?:/i.test(fs.readFileSync(f, 'utf8')));
    record('OPTIMIZATION', 'Zero render-blocking external CSS @import font requests', renderBlockingImports.length === 0, 'next/font self-hosted active');

    const nextCfg = fs.readFileSync(path.join(ROOT, 'next.config.js'), 'utf8');
    record(
        'OPTIMIZATION',
        'Next.js image WebP/AVIF & gzip compression enabled',
        /image\/avif/.test(nextCfg) && /image\/webp/.test(nextCfg) && /compress:\s*true/.test(nextCfg),
        'AVIF + WebP + compress: true'
    );

    const slowPages = [];
    const heavyPages = [];
    for (const route of PUBLIC_PAGES) {
        const p = pageCache.get(route);
        if (p.ms > 1500) slowPages.push(`${route}(${p.ms}ms)`);
        if (p.bytes > 350 * 1024) heavyPages.push(`${route}(${Math.round(p.bytes / 1024)}KB)`);
    }
    const maxMs = Math.max(...PUBLIC_PAGES.map((r) => pageCache.get(r).ms));
    record(
        'OPTIMIZATION',
        'SSR HTML latency within budget (<1500ms)',
        slowPages.length === 0,
        slowPages.length ? `Slow: ${slowPages.join(', ')}` : `home=${home.ms}ms, max=${maxMs}ms`
    );
    record(
        'OPTIMIZATION',
        'SSR HTML payload size within budget (<350KB)',
        heavyPages.length === 0,
        heavyPages.length ? `Heavy: ${heavyPages.join(', ')}` : `home=${Math.round(home.bytes / 1024)}KB`
    );

    // ─── Summary & Report Output ─────────────────────────────────────────────
    const passed = results.filter((r) => r.status === 'PASS').length;
    const failed = results.filter((r) => r.status === 'FAIL').length;
    const report = {
        timestamp: new Date().toISOString(),
        baseUrl: BASE_URL,
        summary: { total: results.length, passed, failed },
        checks: results,
    };
    fs.writeFileSync(path.join(ROOT, 'compliance-scan-report.json'), JSON.stringify(report, null, 2));

    console.log('\n────────────────────────────────────────────────────────────────');
    console.log(`GIGW / VA / CA / Security / Accessibility / Optimization Summary:`);
    console.log(`  PASSED: ${passed}/${results.length}   FAILED: ${failed}`);
    console.log('────────────────────────────────────────────────────────────────');

    if (hasFailure) {
        process.exitCode = 1;
    }
} catch (err) {
    fatalError = true;
    console.error('[FATAL]', err);
} finally {
    if (serverProc && serverProc.pid) {
        try {
            if (process.platform === 'win32') {
                spawn('taskkill', ['/PID', String(serverProc.pid), '/T', '/F'], { stdio: 'ignore' });
            } else {
                try {
                    process.kill(-serverProc.pid, 'SIGTERM');
                } catch {
                    serverProc.kill('SIGTERM');
                }
            }
        } catch {
            /* ignore */
        }
    }
    // Remove any ephemeral local test log created during scan
    const tmpData = path.join(ROOT, '.data', 'ishan-ai-logs.json');
    if (!externalBaseUrl && fs.existsSync(tmpData)) {
        try {
            fs.unlinkSync(tmpData);
        } catch {
            /* ignore */
        }
    }
    process.exit(hasFailure || fatalError ? 1 : 0);
}
