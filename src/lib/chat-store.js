/**
 * Persistent Multi-Backend Storage for Ishan AI Conversations, Visitors, Feedback & Enquiries.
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

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'ishan-ai-logs.json');
const REDIS_STORE_ID = 'ishan_portfolio:ai_logs_v1';
const BLOB_PATHNAME = 'ishan-ai/logs.json';
const GIST_FILENAME = 'ishan-portfolio-ai-logs.json';
const GIST_DESCRIPTION = 'Ishan Portfolio — Private Ishan AI Visitor Logs, Conversations, Feedback & Enquiries';

const MAX_CONVERSATIONS = 400;
const MAX_FEEDBACK = 500;
const MAX_ENQUIRIES = 400;
const MAX_VISITORS = 500;

const EMPTY_STORE = () => ({
    conversations: [],
    visitors: [],
    feedback: [],
    enquiries: [],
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

export function extractVisitorMeta(request, ip) {
    const city = request.headers.get('x-vercel-ip-city') || '';
    const country = request.headers.get('x-vercel-ip-country') || '';
    const region = request.headers.get('x-vercel-ip-country-region') || '';
    let decodedCity = city;
    try {
        decodedCity = decodeURIComponent(city);
    } catch {
        decodedCity = city;
    }
    const locationParts = [decodedCity, region, country].filter(Boolean);
    const location = locationParts.length > 0 ? locationParts.join(', ') : 'Local / Direct';

    const ua = (request.headers.get('user-agent') || '').slice(0, 180);
    let device = 'Desktop';
    if (/mobile|android|iphone|ipad/i.test(ua)) device = 'Mobile';
    let browser = 'Browser';
    if (/edg\//i.test(ua)) browser = 'Edge';
    else if (/chrome\//i.test(ua)) browser = 'Chrome';
    else if (/firefox\//i.test(ua)) browser = 'Firefox';
    else if (/safari\//i.test(ua)) browser = 'Safari';

    return {
        ipHash: hashVisitorIp(ip),
        location,
        userAgent: `${browser} · ${device}`,
    };
}

function normalizeStore(parsed) {
    return {
        conversations: Array.isArray(parsed?.conversations) ? parsed.conversations : [],
        visitors: Array.isArray(parsed?.visitors) ? parsed.visitors : [],
        feedback: Array.isArray(parsed?.feedback) ? parsed.feedback : [],
        enquiries: Array.isArray(parsed?.enquiries) ? parsed.enquiries : [],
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
    const result = await blobGet(BLOB_PATHNAME, {
        access,
        useCache: false,
    });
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

function upsertVisitorInStore(store, { visitorId, sessionId, name, email, company, ipHash, location, userAgent, activeSection, now }) {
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
            ipHash,
            location,
            userAgent,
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
        if (location) existing.location = location;
        if (userAgent) existing.userAgent = userAgent;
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

    return existing;
}

// ─── Record Immediate Visitor Profile Update ─────────────────────────────────
export async function recordVisitorProfile({
    sessionId = '',
    visitorId = '',
    name = '',
    email = '',
    company = '',
    activeSection = 'hero',
    ipHash = '',
    location = '',
    userAgent = '',
}) {
    const now = new Date().toISOString();
    const { store } = await readStore();
    const saved = upsertVisitorInStore(store, {
        visitorId,
        sessionId,
        name,
        email,
        company,
        ipHash,
        location,
        userAgent,
        activeSection,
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
    visitorName = '',
    visitorEmail = '',
    visitorCompany = '',
    mode,
    activeSection,
    model,
    ipHash,
    location,
    userAgent,
    userMessage,
    assistantMessage,
    reasoning,
    toolsUsed = [],
    durationMs = 0,
}) {
    const now = new Date().toISOString();
    const safeSessionId = String(sessionId || `s_${ipHash}_${Date.now()}`).slice(0, 80);
    const cleanName = String(visitorName || '').trim().slice(0, 120);
    const cleanEmail = String(visitorEmail || '').trim().slice(0, 254);
    const cleanCompany = String(visitorCompany || '').trim().slice(0, 120);

    const turn = {
        id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        ts: now,
        userMessage: String(userMessage || '').slice(0, 4000),
        assistantMessage: String(assistantMessage || '').slice(0, 8000),
        reasoning: String(reasoning || '').slice(0, 4000),
        toolsUsed: Array.isArray(toolsUsed) ? toolsUsed : [],
        model: String(model || ''),
        mode: String(mode || 'overview'),
        activeSection: String(activeSection || 'hero'),
        durationMs: Number(durationMs || 0),
    };

    const { store } = await readStore();
    let convo = store.conversations.find((c) => c.sessionId === safeSessionId);
    if (!convo) {
        convo = {
            sessionId: safeSessionId,
            visitorId: String(visitorId || ipHash).slice(0, 80),
            visitorName: cleanName,
            visitorEmail: cleanEmail,
            visitorCompany: cleanCompany,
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
    if (cleanName) convo.visitorName = cleanName;
    if (cleanEmail) convo.visitorEmail = cleanEmail;
    if (cleanCompany) convo.visitorCompany = cleanCompany;
    convo.turns.push(turn);

    store.conversations = store.conversations
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, MAX_CONVERSATIONS);

    upsertVisitorInStore(store, {
        visitorId: visitorId || ipHash,
        sessionId: safeSessionId,
        name: cleanName,
        email: cleanEmail,
        company: cleanCompany,
        ipHash,
        location,
        userAgent,
        activeSection,
        now,
    });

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
        now,
    });

    await persistStore(store);
    return entry;
}

// ─── Fetch Full Dashboard Data for Ishan (/admin/chats) ──────────────────────
export async function getAdminDashboardData() {
    const { mode, store } = await readStore();
    const totalTurns = store.conversations.reduce((sum, c) => sum + (c.turns?.length || 0), 0);
    const upCount = store.feedback.filter((f) => f.rating === 'up').length;
    const downCount = store.feedback.filter((f) => f.rating === 'down').length;
    const uniqueVisitors = new Set([
        ...store.conversations.map((c) => c.ipHash),
        ...store.visitors.map((v) => v.ipHash || v.email),
        ...store.enquiries.map((e) => e.ipHash || e.email),
    ]).size;

    return {
        storageMode: mode,
        gistId: getActiveGistId(),
        stats: {
            totalConversations: store.conversations.length,
            totalQuestions: totalTurns,
            totalVisitors: store.visitors.length,
            totalEnquiries: store.enquiries.length,
            uniqueVisitors,
            thumbsUp: upCount,
            thumbsDown: downCount,
        },
        conversations: store.conversations,
        visitors: store.visitors,
        feedback: store.feedback,
        enquiries: store.enquiries,
    };
}

export async function deleteAdminRecord({ type, id }) {
    const { store } = await readStore();
    if (type === 'conversation') {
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
