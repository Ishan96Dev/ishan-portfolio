import { NextResponse } from 'next/server';
import { getClientIp, checkRateLimit, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { extractVisitorMeta, recordVisitorProfile } from '@/lib/chat-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Immediately syncs a visitor's optional Name, Email & Company from the chatbot's
 * Quick Intro card straight to Ishan's /admin/chats inbox (and backfills their active session).
 */
export async function POST(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`vis:${ip}`);
    if (!limit.allowed) {
        return NextResponse.json({ error: 'Too many updates. Please wait a moment.' }, { status: 429 });
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const name = sanitizeText(body?.name || '', 120);
    const email = sanitizeText(body?.email || '', 254);
    const company = sanitizeText(body?.company || '', 120);
    const sessionId = sanitizeText(body?.sessionId || '', 80);
    const visitorId = sanitizeText(body?.visitorId || '', 80);
    const activeSection = sanitizeText(body?.activeSection || 'hero', 40);

    if (!name && !email && !company) {
        return NextResponse.json({ ok: true, skipped: true }, { status: 200 });
    }
    if (email && !EMAIL_RE.test(email)) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const meta = extractVisitorMeta(request, ip);
    const saved = await recordVisitorProfile({
        sessionId,
        visitorId,
        name,
        email,
        company,
        activeSection,
        ipHash: meta.ipHash,
        location: meta.location,
        userAgent: meta.userAgent,
    });

    return NextResponse.json({ ok: true, id: saved?.id || null }, { status: 200 });
}
