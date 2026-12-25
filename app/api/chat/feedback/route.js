import { NextResponse } from 'next/server';
import { getClientIp, checkRateLimit, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { extractVisitorMeta, recordChatFeedback } from '@/lib/chat-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`fb:${ip}`);
    if (!limit.allowed) {
        return NextResponse.json({ error: 'Too many feedback submissions. Please wait.' }, { status: 429 });
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const rating = body?.rating === 'up' || body?.rating === 'down' ? body.rating : null;
    if (!rating) {
        return NextResponse.json({ error: 'Rating must be "up" or "down".' }, { status: 400 });
    }

    const meta = extractVisitorMeta(request, ip);
    const vp = body?.visitorProfile && typeof body.visitorProfile === 'object' ? body.visitorProfile : {};
    const saved = await recordChatFeedback({
        sessionId: sanitizeText(body.sessionId || '', 80),
        messageId: sanitizeText(body.messageId || '', 80),
        rating,
        comment: sanitizeText(body.comment || '', 600),
        question: sanitizeText(body.question || '', 500),
        answerSnippet: sanitizeText(body.answerSnippet || '', 600),
        visitorName: sanitizeText(vp.name || '', 120),
        visitorEmail: sanitizeText(vp.email || '', 254),
        visitorCompany: sanitizeText(vp.company || '', 120),
        ipHash: meta.ipHash,
        location: meta.location,
    });

    return NextResponse.json({ ok: true, id: saved.id }, { status: 200 });
}
