/**
 * Persistent Multi-Backend Storage for Ishan Portfolio Visits, Chatbot Users,
 * Conversations, Feedback & Direct Enquiries.
 *
 * Automatic priority order (zero config needed locally, 1-click native cloud on Vercel):
 * 1. Upstash Redis (Vercel Marketplace — instant <10ms serverless read/write)
 *    Reads UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL + KV_REST_API_TOKEN).
 * 2. Vercel Blob (Native First-Party Private Store)
 *    Reads BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID (uses `access: 'private'` by default).
 * 3. Private GitHub Gist (`GITHUB_STORAGE_TOKEN` with `gist` scope + optional `GITHUB_STORAGE_GIST_ID`).
 * 4. Local JSON Store (`.data/ishan-ai-logs.json`, gitignored) — automatic local dev fallback.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import { get as blobGet, put as blobPut } from '@vercel/blob';
import { classifyVisitTraffic } from '@/lib/visitor-classifier';

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'ishan-ai-logs.json');
const REDIS_STORE_ID = 'ishan_portfolio:ai_logs_v1';
const BLOB_PATHNAME = 'ishan-ai/logs.json';
const GIST_FILENAME = 'ishan-portfolio-ai-logs.json';
const GIST_DESCRIPTION = 'Ishan Portfolio — Private Visitor Visits, Ishan AI Conversations, Leads, Feedback & Enquiries';

const MAX_CONVERSATIONS = 400;
const MAX_FEEDBACK = 500;
const MAX_ENQUIRIES = 400;
const MAX_VISITORS = 500;
const MAX_VISITS = 800;
const MAX_AI_USAGE = 1000;

const EMPTY_STORE = () => ({
    visits: [],
    conversations: [],
    visitors: [],
    feedback: [],
    enquiries: [],
    aiUsage: [],
});

const memoryStore = globalThis.__ishanAiMemoryStore || EMPTY_STORE();
globalThis.__ishanAiMemoryStore = memoryStore;

let cachedResolvedGistId = globalThis.__ishanAiGistId || '';
let cachedRedisClient = null;

// ─── Lazy Backend Detectors (build-time safe!) ───────────────────────────────
function getUpstashConfig() {
    const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim();
    const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
    if (url && token) return { url, token };
    return null;
}

function getRedisClient() {
    const cfg = getUpstashConfig();
    if (!cfg) return null;
    if (!cachedRedisClient) {
        cachedRedisClient = new Redis({ url: cfg.url, token: cfg.token });
    }
    return cachedRedisClient;
}

function hasVercelBlobConfig() {
    return Boolean(
        (process.env.BLOB_READ_WRITE_TOKEN || '').trim() ||
        (process.env.BLOB_STORE_ID || '').trim()
    );
}

function getGithubGistConfig() {
    const token = (process.env.GITHUB_STORAGE_TOKEN || '').trim();
    if (!token) return null;
    const gistId = (process.env.GITHUB_STORAGE_GIST_ID || cachedResolvedGistId || '').trim();
    return { token, gistId };
}

export function getStorageMode() {
    if (getUpstashConfig()) return 'upstash_redis';
    if (hasVercelBlobConfig()) return 'vercel_blob';
    if (getGithubGistConfig()) return 'github_gist';
    return 'local_json';
}

export function getActiveGistId() {
    return (process.env.GITHUB_STORAGE_GIST_ID || cachedResolvedGistId || '').trim() || null;
}

export function hashVisitorIp(ip) {
    const salt = process.env.ADMIN_DASHBOARD_SECRET || 'ishan-portfolio-salt';
    return crypto.createHash('sha256').update(`${ip}:${salt}`).digest('hex').slice(0, 12);
}

export function classifyTrafficSource(referrer, utmSource = '') {
    const utm = String(utmSource || '').trim();
    if (utm) return utm.slice(0, 60);
    const raw = String(referrer || '').trim();
    if (!raw) return 'Direct';
    try {
        const host = new URL(raw).hostname.replace(/^www\./i, '').toLowerCase();
        if (!host || host === 'localhost' || host === '127.0.0.1' || host === '::1') return 'Direct';
        if (host.includes('linkedin.com') || host === 'lnkd.in') return 'LinkedIn';
        if (host.includes('github.com') || host.includes('github.io')) return 'GitHub';
        if (host.includes('google.')) return 'Google';
        if (host === 't.co' || host.includes('twitter.com') || host.includes('x.com')) return 'X / Twitter';
        if (host.includes('instagram.com')) return 'Instagram';
        if (host.includes('youtube.com') || host === 'youtu.be') return 'YouTube';
        if (host.includes('bing.com')) return 'Bing';
        if (host.includes('reddit.com')) return 'Reddit';
        if (host.includes('vercel.app') && host.includes('ishan-portfolio')) return 'Direct';
        return host.slice(0, 80);
    } catch {
        return 'Direct';
    }
}

export function extractVisitorMeta(request, ip) {
    const city = request.headers.get('x-vercel-ip-city') || '';
    const country = request.headers.get('x-vercel-ip-country') || '';
    const region = request.headers.get('x-vercel-ip-country-region') || '';
    const timezone = request.headers.get('x-vercel-ip-timezone') || '';
    let decodedCity = city;
    try {
        decodedCity = decodeURIComponent(city);
    } catch {
        decodedCity = city;
    }
    const locationParts = [decodedCity, region, country].filter(Boolean);
    const location = locationParts.length > 0 ? locationParts.join(', ') : 'Local / Direct';

    const ua = (request.headers.get('user-agent') || '').slice(0, 260);
    let deviceType = 'Desktop';
    if (/ipad|tablet/i.test(ua)) deviceType = 'Tablet';
    else if (/mobile|android|iphone|ipod/i.test(ua)) deviceType = 'Mobile';

    let os = 'Unknown OS';
    if (/windows nt/i.test(ua)) os = 'Windows';
    else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
    else if (/android/i.test(ua)) os = 'Android';
    else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
    else if (/cros/i.test(ua)) os = 'ChromeOS';
    else if (/linux/i.test(ua)) os = 'Linux';

    let browser = 'Browser';
    if (/edg\//i.test(ua)) browser = 'Edge';
    else if (/opr\/|opera/i.test(ua)) browser = 'Opera';
    else if (/chrome\/|crios/i.test(ua)) browser = 'Chrome';
    else if (/firefox\/|fxios/i.test(ua)) browser = 'Firefox';
    else if (/safari/i.test(ua)) browser = 'Safari';

    const cleanIp = String(ip || '').trim().slice(0, 64);
    const referer = (request.headers.get('referer') || '').slice(0, 400);

    return {
        ip: cleanIp,
        ipHash: hashVisitorIp(cleanIp || 'unknown'),
        location,
        timezone: String(timezone || '').slice(0, 80),
        browser,
        os,
        deviceType,
        userAgent: `${browser} · ${os} · ${deviceType}`,
        referer,
    };
}

function normalizeStore(parsed) {
    return {
        visits: Array.isArray(parsed?.visits) ? parsed.visits : [],
        conversations: Array.isArray(parsed?.conversations) ? parsed.conversations : [],
        visitors: Array.isArray(parsed?.visitors) ? parsed.visitors : [],
        feedback: Array.isArray(parsed?.feedback) ? parsed.feedback : [],
        enquiries: Array.isArray(parsed?.enquiries) ? parsed.enquiries : [],
        aiUsage: Array.isArray(parsed?.aiUsage) ? parsed.aiUsage : [],
    };
}

// ─── 1. Upstash Redis Storage Helpers ────────────────────────────────────────
async function readUpstashStore() {
    const redis = getRedisClient();
    if (!redis) return null;
    const raw = await redis.get(REDIS_STORE_ID);
    if (!raw) return EMPTY_STORE();
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const normalized = normalizeStore(parsed);
    Object.assign(memoryStore, normalized);
    return normalized;
}

async function writeUpstashStore(store) {
    const redis = getRedisClient();
    if (!redis) return false;
    await redis.set(REDIS_STORE_ID, JSON.stringify(store));
    Object.assign(memoryStore, store);
    return true;
}

// ─── 2. Vercel Blob (Private Store) Helpers ──────────────────────────────────
async function readVercelBlobStore() {
    const access = process.env.BLOB_ACCESS_MODE === 'public' ? 'public' : 'private';
    let result = null;
    try {
        result = await blobGet(BLOB_PATHNAME, {
            access,
            useCache: false,
        });
    } catch (err) {
        if (err?.name === 'BlobNotFoundError' || /not found|404/i.test(String(err?.message || ''))) {
            return EMPTY_STORE();
        }
        throw err;
    }
    if (!result || result.statusCode !== 200 || !result.stream) {
        return EMPTY_STORE();
    }
    const text = await new Response(result.stream).text();
    const normalized = normalizeStore(JSON.parse(text));
    Object.assign(memoryStore, normalized);
    return normalized;
}

async function writeVercelBlobStore(store) {
    const access = process.env.BLOB_ACCESS_MODE === 'public' ? 'public' : 'private';
    await blobPut(BLOB_PATHNAME, JSON.stringify(store, null, 2), {
        access,
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 0,
        contentType: 'application/json',
    });
    Object.assign(memoryStore, store);
    return true;
}

// ─── 3. Private GitHub Gist Storage Helpers ──────────────────────────────────
function ghHeaders(token) {
    return {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'ishan-portfolio-store',
        'Content-Type': 'application/json',
    };
}

async function resolveOrCreateGistId(token, existingId) {
    if (existingId) return existingId;

    try {
        const listRes = await fetch('https://api.github.com/gists?per_page=30', {
            headers: ghHeaders(token),
            signal: AbortSignal.timeout(8000),
            cache: 'no-store',
        });
        if (listRes.ok) {
            const gists = await listRes.json();
            const found = (gists || []).find((g) => g?.files?.[GIST_FILENAME]);
            if (found?.id) {
                cachedResolvedGistId = found.id;
                globalThis.__ishanAiGistId = found.id;
                return found.id;
            }
        }
    } catch {
        /* continue to create */
    }

    const createRes = await fetch('https://api.github.com/gists', {
        method: 'POST',
        headers: ghHeaders(token),
        body: JSON.stringify({
            description: GIST_DESCRIPTION,
            public: false,
            files: {
                [GIST_FILENAME]: {
                    content: JSON.stringify(EMPTY_STORE(), null, 2),
                },
            },
        }),
        signal: AbortSignal.timeout(10000),
    });

    if (!createRes.ok) {
        throw new Error(`GitHub Gist create failed (${createRes.status})`);
    }
    const created = await createRes.json();
    cachedResolvedGistId = created.id;
    globalThis.__ishanAiGistId = created.id;
    return created.id;
}

async function readGistStore(cfg) {
    const gistId = await resolveOrCreateGistId(cfg.token, cfg.gistId);
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
        headers: ghHeaders(cfg.token),
        signal: AbortSignal.timeout(8000),
        cache: 'no-store',
    });
    if (!res.ok) {
        throw new Error(`GitHub Gist read failed (${res.status})`);
    }
    const gist = await res.json();
    const file = gist?.files?.[GIST_FILENAME];
    if (!file) return EMPTY_STORE();

    let content = file.content || '';
    if (file.truncated && file.raw_url) {
        const rawRes = await fetch(file.raw_url, {
            headers: ghHeaders(cfg.token),
            signal: AbortSignal.timeout(8000),
            cache: 'no-store',
        });
        if (rawRes.ok) content = await rawRes.text();
    }

    try {
        const normalized = normalizeStore(JSON.parse(content));
        Object.assign(memoryStore, normalized);
        return normalized;
    } catch {
        return EMPTY_STORE();
    }
}

async function writeGistStore(cfg, store) {
    const gistId = await resolveOrCreateGistId(cfg.token, cfg.gistId);
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
        method: 'PATCH',
        headers: ghHeaders(cfg.token),
        body: JSON.stringify({
            description: GIST_DESCRIPTION,
            files: {
                [GIST_FILENAME]: {
                    content: JSON.stringify(store, null, 2),
                },
            },
        }),
        signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
        throw new Error(`GitHub Gist write failed (${res.status})`);
    }
    Object.assign(memoryStore, store);
}

// ─── 4. Local JSON File Helpers ──────────────────────────────────────────────
async function readLocalStore() {
    try {
        const raw = await fs.readFile(DATA_FILE, 'utf8');
        const normalized = normalizeStore(JSON.parse(raw));
        Object.assign(memoryStore, normalized);
        return normalized;
    } catch {
        return normalizeStore(memoryStore);
    }
}

async function writeLocalStore(store) {
    Object.assign(memoryStore, store);
    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
        const tmp = `${DATA_FILE}.${Date.now()}.tmp`;
        await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
        await fs.rename(tmp, DATA_FILE);
    } catch {
        // Read-only filesystem fallback: stays in memoryStore
    }
}

// ─── Unified Read / Write Router ─────────────────────────────────────────────
async function readStore() {
    if (getUpstashConfig()) {
        try {
            const store = await readUpstashStore();
            if (store) return { mode: 'upstash_redis', store };
        } catch {
            /* fall through */
        }
    }
    if (hasVercelBlobConfig()) {
        try {
            const store = await readVercelBlobStore();
            return { mode: 'vercel_blob', store };
        } catch {
            /* fall through */
        }
    }
    const gistCfg = getGithubGistConfig();
    if (gistCfg) {
        try {
            return { mode: 'github_gist', store: await readGistStore(gistCfg) };
        } catch {
            /* fall through */
        }
    }
    return { mode: 'local_json', store: await readLocalStore() };
}

async function persistStore(store) {
    if (getUpstashConfig()) {
        try {
            await writeUpstashStore(store);
            return 'upstash_redis';
        } catch {
            /* fall through */
        }
    }
    if (hasVercelBlobConfig()) {
        try {
            await writeVercelBlobStore(store);
            return 'vercel_blob';
        } catch {
            /* fall through */
        }
    }
    const gistCfg = getGithubGistConfig();
    if (gistCfg) {
        try {
            await writeGistStore(gistCfg, store);
            return 'github_gist';
        } catch {
            /* fall through */
        }
    }
    await writeLocalStore(store);
    return 'local_json';
}

function upsertVisitorInStore(
    store,
    {
        visitorId,
        visitId = '',
        sessionId,
        name,
        email,
        company,
        ip = '',
        ipVersion = '',
        networkIp = '',
        reverseDns = '',
        networkDomain = '',
        isp = '',
        asn = '',
        edgePop = '',
        ipHash,
        location,
        userAgent,
        activeSection,
        usedChatbot = false,
        incrementQuestions = 0,
        referrer = '',
        trafficSource = '',
        now,
    }
) {
    const cleanName = String(name || '').trim().slice(0, 120);
    const cleanEmail = String(email || '').trim().slice(0, 254);
    const cleanCompany = String(company || '').trim().slice(0, 120);
    if (!cleanName && !cleanEmail && !cleanCompany) return null;

    const keyId = String(visitorId || ipHash || sessionId || '').slice(0, 80);
    let existing = store.visitors.find(
        (v) =>
            (cleanEmail && v.email && v.email.toLowerCase() === cleanEmail.toLowerCase()) ||
            (keyId && v.visitorId === keyId)
    );

    if (!existing) {
        existing = {
            id: `vis_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            visitorId: keyId,
            name: cleanName,
            email: cleanEmail,
            company: cleanCompany,
            ip: String(ip || '').slice(0, 64),
            ipVersion: String(ipVersion || '').slice(0, 16),
            networkIp: String(networkIp || ip || '').slice(0, 160),
            reverseDns: String(reverseDns || '').slice(0, 160),
            networkDomain: String(networkDomain || '').slice(0, 120),
            isp: String(isp || '').slice(0, 120),
            asn: String(asn || '').slice(0, 32),
            edgePop: String(edgePop || '').slice(0, 24),
            ipHash,
            location,
            userAgent,
            referrer: String(referrer || '').slice(0, 400),
            trafficSource: String(trafficSource || '').slice(0, 80),
            usedChatbot: Boolean(usedChatbot),
            questionsCount: Number(incrementQuestions || 0),
            lastSection: activeSection || 'hero',
            sessions: sessionId ? [sessionId] : [],
            firstSeen: now,
            lastSeen: now,
        };
        store.visitors.unshift(existing);
    } else {
        if (cleanName) existing.name = cleanName;
        if (cleanEmail) existing.email = cleanEmail;
        if (cleanCompany) existing.company = cleanCompany;
        if (ip) existing.ip = String(ip).slice(0, 64);
        if (ipVersion) existing.ipVersion = String(ipVersion).slice(0, 16);
        if (networkIp) existing.networkIp = String(networkIp).slice(0, 160);
        if (reverseDns) existing.reverseDns = String(reverseDns).slice(0, 160);
        if (networkDomain) existing.networkDomain = String(networkDomain).slice(0, 120);
        if (isp) existing.isp = String(isp).slice(0, 120);
        if (asn) existing.asn = String(asn).slice(0, 32);
        if (edgePop) existing.edgePop = String(edgePop).slice(0, 24);
        if (location) existing.location = location;
        if (userAgent) existing.userAgent = userAgent;
        if (referrer && !existing.referrer) existing.referrer = String(referrer).slice(0, 400);
        if (trafficSource && !existing.trafficSource) existing.trafficSource = String(trafficSource).slice(0, 80);
        if (usedChatbot) existing.usedChatbot = true;
        if (incrementQuestions) {
            existing.questionsCount = Number(existing.questionsCount || 0) + Number(incrementQuestions);
        }
        if (activeSection) existing.lastSection = activeSection;
        if (sessionId && !existing.sessions.includes(sessionId)) {
            existing.sessions.unshift(sessionId);
            existing.sessions = existing.sessions.slice(0, 20);
        }
        existing.lastSeen = now;
    }

    store.visitors = store.visitors
        .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime())
        .slice(0, MAX_VISITORS);

    for (const c of store.conversations) {
        if ((sessionId && c.sessionId === sessionId) || (keyId && c.visitorId === keyId)) {
            if (cleanName) c.visitorName = cleanName;
            if (cleanEmail) c.visitorEmail = cleanEmail;
            if (cleanCompany) c.visitorCompany = cleanCompany;
        }
    }

    for (const visit of store.visits) {
        const isExactVisit = Boolean(visitId && visit.visitId === visitId);
        const isSameBrowserVisitor = Boolean(visitorId && visit.visitorId === visitorId);
        if (!isExactVisit && !isSameBrowserVisitor) continue;

        if (cleanName) visit.visitorName = cleanName;
        if (cleanEmail) visit.visitorEmail = cleanEmail;
        if (cleanCompany) visit.visitorCompany = cleanCompany;

        // Only flag chatbot usage on the exact visit session (or same visitor when no visitId was provided)
        if (usedChatbot && (isExactVisit || !visitId)) {
            visit.usedChatbot = true;
            visit.chatbotOpened = true;
        }
        if (sessionId && (isExactVisit || !visitId)) {
            if (!Array.isArray(visit.chatSessions)) visit.chatSessions = [];
            if (!visit.chatSessions.includes(sessionId)) {
                visit.chatSessions.unshift(sessionId);
                visit.chatSessions = visit.chatSessions.slice(0, 12);
            }
        }
    }

    return existing;
}

// ─── Record Portfolio Page Visit / Activity Heartbeat ────────────────────────
export async function recordPortfolioVisit({
    visitId = '',
    visitorId = '',
    path: pagePath = '/',
    pageTitle = '',
    pagesVisited = [],
    incrementPageView = false,
    referrer = '',
    utmSource = '',
    utmMedium = '',
    utmCampaign = '',
    screen = '',
    viewport = '',
    colorScheme = '',
    cpuCores = 0,
    language = '',
    clientTimezone = '',
    clientConnection = '',
    sectionsViewed = [],
    maxScrollPct = 0,
    events = [],
    isReturning = false,
    durationSec = 0,
    chatbotOpened = false,
    usedChatbot = false,
    sessionId = '',
    visitorName = '',
    visitorEmail = '',
    visitorCompany = '',
    ip = '',
    ipVersion = '',
    networkIp = '',
    networkIpChain = [],
    reverseDns = '',
    networkDomain = '',
    isp = '',
    org = '',
    asn = '',
    edgePop = '',
    ipHash = '',
    location = '',
    timezone = '',
    browser = '',
    os = '',
    deviceType = '',
    userAgent = '',
}) {
    const now = new Date().toISOString();
    const safeVisitId = String(visitId || `pv_${ipHash}_${Date.now()}`).slice(0, 80);
    const safeVisitorId = String(visitorId || ipHash || safeVisitId).slice(0, 80);
    const cleanPath = String(pagePath || '/').slice(0, 200);
    const cleanRef = String(referrer || '').trim().slice(0, 400);
    const cleanUtmSource = String(utmSource || '').trim().slice(0, 80);
    const cleanUtmMedium = String(utmMedium || '').trim().slice(0, 80);
    const cleanUtmCampaign = String(utmCampaign || '').trim().slice(0, 80);
    const trafficSource = classifyTrafficSource(cleanRef, cleanUtmSource);

    const safeSections = Array.isArray(sectionsViewed)
        ? [...new Set(sectionsViewed.map((s) => String(s || '').replace(/^#/, '').slice(0, 32)).filter(Boolean))].slice(0, 16)
        : [];
    const safePages = Array.isArray(pagesVisited)
        ? [...new Set(pagesVisited.map((p) => String(p || '').trim().slice(0, 160)).filter(Boolean))].slice(0, 24)
        : [];
    if (cleanPath && !safePages.includes(cleanPath)) safePages.unshift(cleanPath);

    const safeEvents = Array.isArray(events)
        ? events
              .filter((ev) => ev && typeof ev === 'object' && ev.type)
              .slice(-30)
              .map((ev) => ({
                  type: String(ev.type).slice(0, 40),
                  label: String(ev.label || '').slice(0, 100),
                  ts: String(ev.ts || now).slice(0, 40),
              }))
        : [];
    const safeScroll = Math.max(0, Math.min(100, Math.round(Number(maxScrollPct) || 0)));

    const { store } = await readStore();

    const hadEarlierVisit = store.visits.some(
        (v) => v.visitId !== safeVisitId && safeVisitorId && v.visitorId === safeVisitorId
    );
    const resolvedReturning = Boolean(isReturning || hadEarlierVisit);

    const knownVisitor = store.visitors.find(
        (v) =>
            (safeVisitorId && v.visitorId === safeVisitorId) ||
            (visitorEmail && v.email && v.email.toLowerCase() === visitorEmail.toLowerCase())
    );
    const resolvedName = String(visitorName || knownVisitor?.name || '').trim().slice(0, 120);
    const resolvedEmail = String(visitorEmail || knownVisitor?.email || '').trim().slice(0, 254);
    const resolvedCompany = String(visitorCompany || knownVisitor?.company || '').trim().slice(0, 120);

    let entry = store.visits.find((v) => v.visitId === safeVisitId);
    if (!entry) {
        const dur = Math.max(0, Math.min(86400, Math.round(Number(durationSec) || 0)));
        const secs = safeSections.length > 0 ? safeSections : ['hero'];
        entry = {
            id: safeVisitId,
            visitId: safeVisitId,
            visitorId: safeVisitorId,
            ip: String(ip || '').slice(0, 64),
            ipVersion: String(ipVersion || '').slice(0, 16),
            networkIp: String(networkIp || ip || '').slice(0, 160),
            networkIpChain: Array.isArray(networkIpChain) ? networkIpChain.slice(0, 5) : [],
            reverseDns: String(reverseDns || '').slice(0, 160),
            networkDomain: String(networkDomain || '').slice(0, 120),
            isp: String(isp || '').slice(0, 120),
            org: String(org || '').slice(0, 120),
            asn: String(asn || '').slice(0, 32),
            edgePop: String(edgePop || '').slice(0, 24),
            clientConnection: String(clientConnection || '').slice(0, 80),
            ipHash,
            location: location || 'Local / Direct',
            timezone: String(timezone || clientTimezone || '').slice(0, 80),
            browser: String(browser || '').slice(0, 40),
            os: String(os || '').slice(0, 40),
            deviceType: String(deviceType || 'Desktop').slice(0, 24),
            userAgent: String(userAgent || '').slice(0, 120),
            path: cleanPath,
            pageTitle: String(pageTitle || '').slice(0, 140),
            pagesVisited: safePages.length > 0 ? safePages : [cleanPath],
            pageViews: 1,
            referrer: cleanRef,
            trafficSource,
            utmSource: cleanUtmSource,
            utmMedium: cleanUtmMedium,
            utmCampaign: cleanUtmCampaign,
            screen: String(screen || '').slice(0, 32),
            viewport: String(viewport || '').slice(0, 32),
            colorScheme: String(colorScheme || '').slice(0, 16),
            cpuCores: Math.max(0, Math.min(128, Math.round(Number(cpuCores) || 0))),
            language: String(language || '').slice(0, 32),
            sectionsViewed: secs,
            maxScrollPct: safeScroll,
            events: safeEvents,
            isReturning: resolvedReturning,
            durationSec: dur,
            engaged: Boolean(dur >= 10 || secs.length >= 2 || safeScroll >= 25 || usedChatbot || safeEvents.length > 0),
            chatbotOpened: Boolean(chatbotOpened || usedChatbot),
            usedChatbot: Boolean(usedChatbot),
            chatSessions: sessionId ? [String(sessionId).slice(0, 80)] : [],
            visitorName: resolvedName,
            visitorEmail: resolvedEmail,
            visitorCompany: resolvedCompany,
            firstSeen: now,
            lastSeen: now,
        };
        store.visits.unshift(entry);
    } else {
        entry.lastSeen = now;
        if (ip) entry.ip = String(ip).slice(0, 64);
        if (ipVersion) entry.ipVersion = String(ipVersion).slice(0, 16);
        if (networkIp) entry.networkIp = String(networkIp).slice(0, 160);
        if (Array.isArray(networkIpChain) && networkIpChain.length > 0) {
            entry.networkIpChain = networkIpChain.slice(0, 5);
        }
        if (reverseDns) entry.reverseDns = String(reverseDns).slice(0, 160);
        if (networkDomain) entry.networkDomain = String(networkDomain).slice(0, 120);
        if (isp) entry.isp = String(isp).slice(0, 120);
        if (org) entry.org = String(org).slice(0, 120);
        if (asn) entry.asn = String(asn).slice(0, 32);
        if (edgePop) entry.edgePop = String(edgePop).slice(0, 24);
        if (clientConnection) entry.clientConnection = String(clientConnection).slice(0, 80);
        if (location && location !== 'Local / Direct') entry.location = location;
        if (timezone || clientTimezone) entry.timezone = String(timezone || clientTimezone).slice(0, 80);
        if (screen) entry.screen = String(screen).slice(0, 32);
        if (viewport) entry.viewport = String(viewport).slice(0, 32);
        if (colorScheme) entry.colorScheme = String(colorScheme).slice(0, 16);
        if (cpuCores) entry.cpuCores = Math.max(0, Math.min(128, Math.round(Number(cpuCores) || 0)));
        if (language) entry.language = String(language).slice(0, 32);
        if (pageTitle) entry.pageTitle = String(pageTitle).slice(0, 140);
        if (safePages.length > 0) {
            entry.pagesVisited = [...new Set([...(entry.pagesVisited || [entry.path || '/']), ...safePages])].slice(0, 24);
        }
        if (incrementPageView) {
            entry.pageViews = Number(entry.pageViews || 1) + 1;
        }
        if (safeSections.length > 0) {
            entry.sectionsViewed = [...new Set([...(entry.sectionsViewed || []), ...safeSections])].slice(0, 16);
        }
        if (safeScroll > (entry.maxScrollPct || 0)) {
            entry.maxScrollPct = safeScroll;
        }
        if (safeEvents.length > 0) {
            const prevEvents = Array.isArray(entry.events) ? entry.events : [];
            const seenKeys = new Set(prevEvents.map((e) => `${e.type}:${e.label}:${e.ts}`));
            const merged = [...prevEvents];
            for (const ev of safeEvents) {
                const k = `${ev.type}:${ev.label}:${ev.ts}`;
                if (!seenKeys.has(k)) {
                    seenKeys.add(k);
                    merged.push(ev);
                }
            }
            entry.events = merged.slice(-40);
        }
        if (resolvedReturning) entry.isReturning = true;
        const nextDur = Math.max(0, Math.min(86400, Math.round(Number(durationSec) || 0)));
        if (nextDur > (entry.durationSec || 0)) {
            entry.durationSec = nextDur;
        }
        if (chatbotOpened) entry.chatbotOpened = true;
        if (usedChatbot) {
            entry.usedChatbot = true;
            entry.chatbotOpened = true;
        }
        entry.engaged = Boolean(
            entry.engaged ||
            (entry.durationSec || 0) >= 10 ||
            (entry.sectionsViewed || []).length >= 2 ||
            (entry.maxScrollPct || 0) >= 25 ||
            entry.usedChatbot ||
            (entry.events || []).length > 0
        );
        if (sessionId) {
            if (!Array.isArray(entry.chatSessions)) entry.chatSessions = [];
            if (!entry.chatSessions.includes(sessionId)) {
                entry.chatSessions.unshift(String(sessionId).slice(0, 80));
                entry.chatSessions = entry.chatSessions.slice(0, 12);
            }
        }
        if (resolvedName) entry.visitorName = resolvedName;
        if (resolvedEmail) entry.visitorEmail = resolvedEmail;
        if (resolvedCompany) entry.visitorCompany = resolvedCompany;
    }

    store.visits = store.visits
        .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime())
        .slice(0, MAX_VISITS);

    await persistStore(store);
    return entry;
}

// ─── Record Detailed AI Token Usage Event (Chat & Prompt Gen) ────────────────
function buildAiUsageEntry({
    endpoint = 'chat',
    model = '',
    requestedModel = '',
    isFallback = false,
    status = 'ok',
    visitorName = '',
    visitorEmail = '',
    visitorCompany = '',
    visitorId = '',
    sessionId = '',
    ip = '',
    location = '',
    mode = 'overview',
    activeSection = 'hero',
    promptTokens = 0,
    reasoningTokens = 0,
    completionTokens = 0,
    totalTokens = 0,
    usageSource = 'estimated',
    latencyMs = 0,
    toolsUsed = [],
    now,
}) {
    const p = Math.max(0, Math.round(Number(promptTokens) || 0));
    const r = Math.max(0, Math.round(Number(reasoningTokens) || 0));
    const c = Math.max(0, Math.round(Number(completionTokens) || 0));
    const t = Math.max(p + c, Math.round(Number(totalTokens) || p + c + r));
    return {
        id: `ai_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ts: now || new Date().toISOString(),
        endpoint: String(endpoint || 'chat').slice(0, 24),
        model: String(model || 'unknown').slice(0, 80),
        requestedModel: String(requestedModel || model || '').slice(0, 80),
        isFallback: Boolean(isFallback),
        status: String(status || 'ok').slice(0, 24),
        visitorName: String(visitorName || '').trim().slice(0, 120),
        visitorEmail: String(visitorEmail || '').trim().slice(0, 254),
        visitorCompany: String(visitorCompany || '').trim().slice(0, 120),
        visitorId: String(visitorId || '').slice(0, 80),
        sessionId: String(sessionId || '').slice(0, 80),
        ip: String(ip || '').slice(0, 64),
        location: String(location || '').slice(0, 120),
        mode: String(mode || 'overview').slice(0, 32),
        activeSection: String(activeSection || 'hero').slice(0, 40),
        promptTokens: p,
        reasoningTokens: r,
        completionTokens: c,
        totalTokens: t,
        usageSource: usageSource === 'exact' ? 'exact' : 'estimated',
        latencyMs: Math.max(0, Math.round(Number(latencyMs) || 0)),
        toolsUsed: Array.isArray(toolsUsed) ? toolsUsed.slice(0, 8) : [],
    };
}

export async function recordAiUsageEvent(params) {
    const now = new Date().toISOString();
    const entry = buildAiUsageEntry({ ...params, now });
    const { store } = await readStore();
    store.aiUsage.unshift(entry);
    store.aiUsage = store.aiUsage.slice(0, MAX_AI_USAGE);
    await persistStore(store);
    return entry;
}

// ─── Record Immediate Visitor Profile Update (Compulsory Chatbot Check-In) ───
export async function recordVisitorProfile({
    sessionId = '',
    visitorId = '',
    visitId = '',
    name = '',
    email = '',
    company = '',
    activeSection = 'hero',
    usedChatbot = true,
    referrer = '',
    ip = '',
    ipVersion = '',
    networkIp = '',
    reverseDns = '',
    networkDomain = '',
    isp = '',
    asn = '',
    edgePop = '',
    ipHash = '',
    location = '',
    userAgent = '',
}) {
    const now = new Date().toISOString();
    const { store } = await readStore();
    const saved = upsertVisitorInStore(store, {
        visitorId,
        visitId,
        sessionId,
        name,
        email,
        company,
        ip,
        ipVersion,
        networkIp,
        reverseDns,
        networkDomain,
        isp,
        asn,
        edgePop,
        ipHash,
        location,
        userAgent,
        activeSection,
        usedChatbot,
        referrer,
        trafficSource: classifyTrafficSource(referrer),
        now,
    });
    if (saved) {
        await persistStore(store);
    }
    return saved;
}

// ─── Record a Chat Turn ──────────────────────────────────────────────────────
export async function recordChatTurn({
    sessionId,
    visitorId,
    visitId = '',
    visitorName = '',
    visitorEmail = '',
    visitorCompany = '',
    mode,
    activeSection,
    model,
    requestedModel = '',
    ip = '',
    ipVersion = '',
    networkIp = '',
    reverseDns = '',
    networkDomain = '',
    isp = '',
    asn = '',
    edgePop = '',
    ipHash,
    location,
    userAgent,
    referrer = '',
    userMessage,
    assistantMessage,
    reasoning,
    toolsUsed = [],
    durationMs = 0,
    isFallback = false,
    aiStatus = 'ok',
    usage = null,
}) {
    const now = new Date().toISOString();
    const safeSessionId = String(sessionId || `s_${ipHash}_${Date.now()}`).slice(0, 80);
    const cleanName = String(visitorName || '').trim().slice(0, 120);
    const cleanEmail = String(visitorEmail || '').trim().slice(0, 254);
    const cleanCompany = String(visitorCompany || '').trim().slice(0, 120);

    const estPrompt = Math.max(1, Math.ceil((String(userMessage || '').length + 1400) / 4));
    const estReasoning = Math.ceil(String(reasoning || '').length / 4);
    const estCompletion = Math.max(1, Math.ceil(String(assistantMessage || '').length / 4));
    const normalizedUsage = {
        promptTokens: Math.max(0, Math.round(Number(usage?.promptTokens ?? estPrompt))),
        reasoningTokens: Math.max(0, Math.round(Number(usage?.reasoningTokens ?? estReasoning))),
        completionTokens: Math.max(0, Math.round(Number(usage?.completionTokens ?? estCompletion))),
        totalTokens: Math.max(
            0,
            Math.round(
                Number(
                    usage?.totalTokens ??
                        (Number(usage?.promptTokens ?? estPrompt) +
                            Number(usage?.completionTokens ?? estCompletion) +
                            Number(usage?.reasoningTokens ?? estReasoning))
                )
            )
        ),
        usageSource: usage?.usageSource === 'exact' ? 'exact' : 'estimated',
    };

    const turn = {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ts: now,
        userMessage: String(userMessage || '').slice(0, 4000),
        assistantMessage: String(assistantMessage || '').slice(0, 8000),
        reasoning: String(reasoning || '').slice(0, 4000),
        toolsUsed: Array.isArray(toolsUsed) ? toolsUsed : [],
        model: String(model || ''),
        requestedModel: String(requestedModel || model || ''),
        mode: String(mode || 'overview'),
        activeSection: String(activeSection || 'hero'),
        durationMs: Number(durationMs || 0),
        usage: normalizedUsage,
    };

    const { store } = await readStore();
    let convo = store.conversations.find((c) => c.sessionId === safeSessionId);
    if (!convo) {
        convo = {
            sessionId: safeSessionId,
            visitorId: String(visitorId || ipHash).slice(0, 80),
            visitId: String(visitId || '').slice(0, 80),
            visitorName: cleanName,
            visitorEmail: cleanEmail,
            visitorCompany: cleanCompany,
            ip: String(ip || '').slice(0, 64),
            ipVersion: String(ipVersion || '').slice(0, 16),
            networkIp: String(networkIp || ip || '').slice(0, 160),
            reverseDns: String(reverseDns || '').slice(0, 160),
            networkDomain: String(networkDomain || '').slice(0, 120),
            isp: String(isp || '').slice(0, 120),
            asn: String(asn || '').slice(0, 32),
            edgePop: String(edgePop || '').slice(0, 24),
            ipHash,
            location,
            userAgent,
            startedAt: now,
            updatedAt: now,
            title: turn.userMessage.slice(0, 72),
            turns: [],
        };
        store.conversations.unshift(convo);
    }
    convo.updatedAt = now;
    convo.location = location || convo.location;
    if (ip) convo.ip = String(ip).slice(0, 64);
    if (networkIp) convo.networkIp = String(networkIp).slice(0, 160);
    if (reverseDns) convo.reverseDns = String(reverseDns).slice(0, 160);
    if (isp) convo.isp = String(isp).slice(0, 120);
    if (asn) convo.asn = String(asn).slice(0, 32);
    if (cleanName) convo.visitorName = cleanName;
    if (cleanEmail) convo.visitorEmail = cleanEmail;
    if (cleanCompany) convo.visitorCompany = cleanCompany;
    convo.turns.push(turn);

    store.conversations = store.conversations
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, MAX_CONVERSATIONS);

    upsertVisitorInStore(store, {
        visitorId: visitorId || ipHash,
        visitId,
        sessionId: safeSessionId,
        name: cleanName,
        email: cleanEmail,
        company: cleanCompany,
        ip,
        ipVersion,
        networkIp,
        reverseDns,
        networkDomain,
        isp,
        asn,
        edgePop,
        ipHash,
        location,
        userAgent,
        activeSection,
        usedChatbot: true,
        incrementQuestions: 1,
        referrer,
        trafficSource: classifyTrafficSource(referrer),
        now,
    });

    store.aiUsage.unshift(
        buildAiUsageEntry({
            endpoint: 'chat',
            model: model || 'unknown',
            requestedModel: requestedModel || model || '',
            isFallback,
            status: aiStatus,
            visitorName: cleanName,
            visitorEmail: cleanEmail,
            visitorCompany: cleanCompany,
            visitorId: visitorId || ipHash,
            sessionId: safeSessionId,
            ip,
            location,
            mode,
            activeSection,
            promptTokens: normalizedUsage.promptTokens,
            reasoningTokens: normalizedUsage.reasoningTokens,
            completionTokens: normalizedUsage.completionTokens,
            totalTokens: normalizedUsage.totalTokens,
            usageSource: normalizedUsage.usageSource,
            latencyMs: durationMs,
            toolsUsed,
            now,
        })
    );
    store.aiUsage = store.aiUsage.slice(0, MAX_AI_USAGE);

    await persistStore(store);
    return turn;
}

// ─── Record Chatbot Feedback ─────────────────────────────────────────────────
export async function recordChatFeedback({
    sessionId,
    messageId,
    rating,
    comment = '',
    question = '',
    answerSnippet = '',
    visitorName = '',
    visitorEmail = '',
    visitorCompany = '',
    ipHash,
    location,
}) {
    const now = new Date().toISOString();
    const entry = {
        id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ts: now,
        sessionId: String(sessionId || '').slice(0, 80),
        messageId: String(messageId || '').slice(0, 80),
        rating: rating === 'down' ? 'down' : 'up',
        comment: String(comment || '').trim().slice(0, 600),
        question: String(question || '').trim().slice(0, 500),
        answerSnippet: String(answerSnippet || '').trim().slice(0, 600),
        visitorName: String(visitorName || '').trim().slice(0, 120),
        visitorEmail: String(visitorEmail || '').trim().slice(0, 254),
        visitorCompany: String(visitorCompany || '').trim().slice(0, 120),
        ipHash,
        location,
    };

    const { store } = await readStore();
    const existingIdx = store.feedback.findIndex(
        (f) => f.messageId && f.messageId === entry.messageId && f.sessionId === entry.sessionId
    );
    if (existingIdx >= 0) {
        store.feedback[existingIdx] = { ...store.feedback[existingIdx], ...entry };
    } else {
        store.feedback.unshift(entry);
    }
    store.feedback = store.feedback.slice(0, MAX_FEEDBACK);

    upsertVisitorInStore(store, {
        visitorId: ipHash,
        sessionId,
        name: entry.visitorName,
        email: entry.visitorEmail,
        company: entry.visitorCompany,
        ipHash,
        location,
        usedChatbot: true,
        now,
    });

    await persistStore(store);
    return entry;
}

// ─── Record Direct Visitor Enquiry ───────────────────────────────────────────
export async function recordContactEnquiry({
    name,
    email,
    company = '',
    inquiryType = 'General Inquiry',
    message,
    source = 'chatbot_contact_tab',
    ipHash,
    location,
    userAgent,
}) {
    const now = new Date().toISOString();
    const entry = {
        id: `enq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ts: now,
        name: String(name || '').trim().slice(0, 120),
        email: String(email || '').trim().slice(0, 254),
        company: String(company || '').trim().slice(0, 120),
        inquiryType: String(inquiryType || 'General Inquiry').trim().slice(0, 80),
        message: String(message || '').trim().slice(0, 2000),
        source: String(source || 'chatbot_contact_tab').slice(0, 40),
        ipHash,
        location,
        userAgent,
    };

    const { store } = await readStore();
    store.enquiries.unshift(entry);
    store.enquiries = store.enquiries.slice(0, MAX_ENQUIRIES);

    upsertVisitorInStore(store, {
        visitorId: ipHash,
        name: entry.name,
        email: entry.email,
        company: entry.company,
        ipHash,
        location,
        userAgent,
        activeSection: 'contact',
        usedChatbot: source === 'chatbot_contact_tab',
        now,
    });

    await persistStore(store);
    return entry;
}

// ─── Fetch Full Dashboard Data for Ishan (/admin/chats) ──────────────────────
export async function getAdminDashboardData() {
    const { mode, store } = await readStore();
    const nowMs = Date.now();
    const fiveMinAgo = nowMs - 5 * 60 * 1000;
    const totalTurns = store.conversations.reduce((sum, c) => sum + (c.turns?.length || 0), 0);
    const upCount = store.feedback.filter((f) => f.rating === 'up').length;
    const downCount = store.feedback.filter((f) => f.rating === 'down').length;
    const uniquePortfolioVisitors = new Set(
        store.visits.map((v) => v.visitorId || v.ipHash).filter(Boolean)
    ).size;
    const chatbotUsersCount = store.visitors.filter(
        (v) => v.usedChatbot || (v.sessions && v.sessions.length > 0)
    ).length;
    const uniqueVisitors = new Set(
        [
            ...store.visits.map((v) => v.visitorId || v.ipHash),
            ...store.conversations.map((c) => c.visitorId || c.ipHash),
            ...store.visitors.map((v) => v.email || v.visitorId || v.ipHash),
            ...store.enquiries.map((e) => e.email || e.ipHash),
        ].filter(Boolean)
    ).size;

    const activeNow = new Set(
        store.visits
            .filter((v) => new Date(v.lastSeen || v.firstSeen || 0).getTime() >= fiveMinAgo)
            .map((v) => v.visitorId || v.ipHash)
            .filter(Boolean)
    ).size;

    const totalPageViews = store.visits.reduce((sum, v) => sum + Math.max(1, Number(v.pageViews || 1)), 0);
    const returningVisitors = store.visits.filter((v) => v.isReturning).length;
    const engagedVisits = store.visits.filter((v) => v.engaged || v.usedChatbot || (v.durationSec || 0) >= 10).length;
    const bounceRate =
        store.visits.length > 0 ? Math.round(((store.visits.length - engagedVisits) / store.visits.length) * 100) : 0;
    const avgDurationSec =
        store.visits.length > 0
            ? Math.round(store.visits.reduce((s, v) => s + Number(v.durationSec || 0), 0) / store.visits.length)
            : 0;
    const avgScrollPct =
        store.visits.length > 0
            ? Math.round(store.visits.reduce((s, v) => s + Number(v.maxScrollPct || 0), 0) / store.visits.length)
            : 0;

    // Combine recorded aiUsage with any older conversation turns recorded before aiUsage existed
    const aiLogs = [...store.aiUsage];
    const totalTokens = aiLogs.reduce((s, a) => s + Number(a.totalTokens || 0), 0);
    const promptTokens = aiLogs.reduce((s, a) => s + Number(a.promptTokens || 0), 0);
    const reasoningTokens = aiLogs.reduce((s, a) => s + Number(a.reasoningTokens || 0), 0);
    const completionTokens = aiLogs.reduce((s, a) => s + Number(a.completionTokens || 0), 0);

    return {
        storageMode: mode,
        gistId: getActiveGistId(),
        stats: {
            totalVisits: store.visits.length,
            totalPageViews,
            uniquePortfolioVisitors,
            activeNow,
            returningVisitors,
            bounceRate,
            avgDurationSec,
            avgScrollPct,
            chatbotUsersCount,
            totalConversations: store.conversations.length,
            totalQuestions: totalTurns,
            totalVisitors: store.visitors.length,
            totalEnquiries: store.enquiries.length,
            uniqueVisitors,
            thumbsUp: upCount,
            thumbsDown: downCount,
            totalAiCalls: aiLogs.length,
            totalTokens,
            promptTokens,
            reasoningTokens,
            completionTokens,
        },
        visits: store.visits,
        aiUsage: aiLogs,
        conversations: store.conversations,
        visitors: store.visitors,
        feedback: store.feedback,
        enquiries: store.enquiries,
    };
}

export async function deleteAdminRecord({ type, id }) {
    const { store } = await readStore();
    if (type === 'visit') {
        store.visits = store.visits.filter((v) => v.visitId !== id && v.id !== id);
    } else if (type === 'ai_usage') {
        store.aiUsage = store.aiUsage.filter((a) => a.id !== id);
    } else if (type === 'conversation') {
        store.conversations = store.conversations.filter((c) => c.sessionId !== id);
    } else if (type === 'visitor') {
        store.visitors = store.visitors.filter((v) => v.id !== id);
    } else if (type === 'feedback') {
        store.feedback = store.feedback.filter((f) => f.id !== id);
    } else if (type === 'enquiry') {
        store.enquiries = store.enquiries.filter((e) => e.id !== id);
    }
    await persistStore(store);
    return true;
}

export async function purgeBotVisits() {
    const { store } = await readStore();
    const before = store.visits.length;
    store.visits = store.visits.filter((v) => !classifyVisitTraffic(v).isBot);
    const removed = before - store.visits.length;
    if (removed > 0) {
        await persistStore(store);
    }
    return removed;
}
