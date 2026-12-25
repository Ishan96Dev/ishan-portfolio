import { NextResponse } from 'next/server';
import { getClientIp, checkRateLimit, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { extractVisitorMeta, recordContactEnquiry } from '@/lib/chat-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`enq:${ip}`);
    if (!limit.allowed) {
        return NextResponse.json({ error: 'Too many submissions. Please wait a minute.' }, { status: 429 });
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
    const inquiryType = sanitizeText(body?.inquiryType || 'General Inquiry', 80);
    const message = sanitizeText(body?.message || '', 2000);
    const source = sanitizeText(body?.source || 'chatbot_contact_tab', 40);

    if (!name || !email || !message) {
        return NextResponse.json({ error: 'Name, email, and message are required.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const meta = extractVisitorMeta(request, ip);
    const saved = await recordContactEnquiry({
        name,
        email,
        company,
        inquiryType,
        message,
        source,
        ipHash: meta.ipHash,
        location: meta.location,
        userAgent: meta.userAgent,
    });

    return NextResponse.json({ ok: true, id: saved.id }, { status: 200 });
}
