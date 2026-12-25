import { NextResponse } from 'next/server';
import {
    ADMIN_COOKIE_NAME,
    getAdminSecret,
    verifyAdminCredentials,
    createAdminSessionToken,
    parseAdminSessionCookie,
} from '@/lib/admin-auth';
import { getClientIp, checkRateLimit, validateOrigin } from '@/lib/chat-security';
import { getAdminDashboardData, deleteAdminRecord, purgeBotVisits } from '@/lib/chat-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getSession(request) {
    const cookieVal = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    return parseAdminSessionCookie(cookieVal);
}

export async function GET(request) {
    if (!getAdminSecret()) {
        return NextResponse.json(
            { error: 'ADMIN_DASHBOARD_SECRET is not configured on the server.' },
            { status: 503 }
        );
    }

    const session = getSession(request);
    if (!session) {
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const data = await getAdminDashboardData();
    return NextResponse.json(
        { authenticated: true, adminEmail: session.email, ...data },
        {
            status: 200,
            headers: { 'Cache-Control': 'no-store' },
        }
    );
}

export async function POST(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`admin_login:${ip}`);
    if (!limit.allowed) {
        return NextResponse.json({ error: 'Too many login attempts. Please wait a minute.' }, { status: 429 });
    }

    if (!getAdminSecret()) {
        return NextResponse.json(
            { error: 'ADMIN_DASHBOARD_SECRET is not set in environment variables.' },
            { status: 503 }
        );
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const verified = verifyAdminCredentials(body?.email, body?.passphrase);
    if (!verified.ok) {
        return NextResponse.json(
            { error: 'Access denied. Invalid email or admin password.' },
            { status: 401 }
        );
    }

    const token = createAdminSessionToken(verified.email);
    const isHttps =
        request.headers.get('x-forwarded-proto') === 'https' ||
        request.url.startsWith('https://');
    const res = NextResponse.json(
        { authenticated: true, adminEmail: verified.email },
        { status: 200 }
    );
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: isHttps,
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
    });
    return res;
}

export async function DELETE(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'logout') {
        const res = NextResponse.json({ ok: true }, { status: 200 });
        res.cookies.delete(ADMIN_COOKIE_NAME);
        return res;
    }

    if (!getSession(request)) {
        return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

    if (action === 'purge_bots') {
        const removed = await purgeBotVisits();
        return NextResponse.json({ ok: true, removed }, { status: 200 });
    }

    const type = searchParams.get('type');
    const id = searchParams.get('id');
    if (!type || !id || !['visit', 'conversation', 'visitor', 'feedback', 'enquiry', 'ai_usage'].includes(type)) {
        return NextResponse.json({ error: 'Invalid type or id.' }, { status: 400 });
    }

    await deleteAdminRecord({ type, id });
    return NextResponse.json({ ok: true }, { status: 200 });
}
