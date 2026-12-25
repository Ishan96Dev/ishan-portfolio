import { NextResponse } from 'next/server';
import { getClientIp, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { extractVisitorMeta, recordPortfolioVisit } from '@/lib/chat-store';
import { resolveNetworkIntel } from '@/lib/network-intel';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BOT_UA_PATTERN =
    /googlebot|bingbot|yandexbot|baiduspider|duckduckbot|slurp|semrushbot|ahrefsbot|mj12bot|dotbot|facebookexternalhit|twitterbot|linkedinbot|whatsapp|applebot|petalbot/i;

// Dedicated lightweight per-IP sliding window for visit beacons (max 90/hr)
const visitRateBuckets = globalThis.__ishanVisitRateBuckets || new Map();
globalThis.__ishanVisitRateBuckets = visitRateBuckets;

function checkVisitRate(ip) {
    const now = Date.now();
    const hourAgo = now - 60 * 60 * 1000;
    const prev = (visitRateBuckets.get(ip) || []).filter((ts) => ts > hourAgo);
    if (prev.length >= 90) {
        return false;
    }
    prev.push(now);
    visitRateBuckets.set(ip, prev);
    if (visitRateBuckets.size > 400) {
        const first = visitRateBuckets.keys().next().value;
        if (first) visitRateBuckets.delete(first);
    }
    return true;
}

/**
 * Records portfolio page visits & activity heartbeats (sections viewed, duration,
 * referrer, UTM tags, device/OS/browser, geo location, and whether the visitor opened/used Ishan AI).
 * Supports both `fetch` JSON and `navigator.sendBeacon` payloads.
 */
export async function POST(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const ua = request.headers.get('user-agent') || '';
    if (BOT_UA_PATTERN.test(ua)) {
        return NextResponse.json({ ok: true, skipped: 'bot' }, { status: 200 });
    }

    const ip = getClientIp(request);
    if (!checkVisitRate(ip)) {
        return NextResponse.json({ ok: true, skipped: 'rate_limited' }, { status: 200 });
    }

    let body = {};
    try {
        const raw = await request.text();
        if (raw.length > 8192) {
            return NextResponse.json({ error: 'Payload too large.' }, { status: 413 });
        }
        body = raw ? JSON.parse(raw) : {};
    } catch {
        return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const pagePath = sanitizeText(body?.path || '/', 200);
    // Never log visits to Ishan's own private admin routes
    if (pagePath.startsWith('/admin')) {
        return NextResponse.json({ ok: true, skipped: 'admin_route' }, { status: 200 });
    }

    const meta = extractVisitorMeta(request, ip);
    const net = await resolveNetworkIntel(request, ip);
    const resolvedLocation =
        meta.location && meta.location !== 'Local / Direct'
            ? meta.location
            : net.geoFallback?.location || meta.location;
    const resolvedTimezone = meta.timezone || net.geoFallback?.timezone || '';

    const saved = await recordPortfolioVisit({
        visitId: sanitizeText(body?.visitId || '', 80),
        visitorId: sanitizeText(body?.visitorId || '', 80),
        path: pagePath || '/',
        pageTitle: sanitizeText(body?.pageTitle || '', 140),
        pagesVisited: Array.isArray(body?.pagesVisited) ? body.pagesVisited.slice(0, 24) : [pagePath || '/'],
        incrementPageView: Boolean(body?.incrementPageView),
        referrer: sanitizeText(body?.referrer || meta.referer || '', 400),
        utmSource: sanitizeText(body?.utmSource || '', 80),
        utmMedium: sanitizeText(body?.utmMedium || '', 80),
        utmCampaign: sanitizeText(body?.utmCampaign || '', 80),
        screen: sanitizeText(body?.screen || '', 32),
        language: sanitizeText(body?.language || '', 32),
        clientTimezone: sanitizeText(body?.timezone || '', 80),
        clientConnection: sanitizeText(body?.clientConnection || '', 80),
        sectionsViewed: Array.isArray(body?.sectionsViewed) ? body.sectionsViewed.slice(0, 16) : ['hero'],
        maxScrollPct: Number(body?.maxScrollPct || 0),
        events: Array.isArray(body?.events) ? body.events.slice(-30) : [],
        isReturning: Boolean(body?.isReturning),
        durationSec: Number(body?.durationSec || 0),
        chatbotOpened: Boolean(body?.chatbotOpened),
        usedChatbot: Boolean(body?.usedChatbot),
        sessionId: sanitizeText(body?.sessionId || '', 80),
        visitorName: sanitizeText(body?.visitorName || '', 120),
        visitorEmail: sanitizeText(body?.visitorEmail || '', 254),
        visitorCompany: sanitizeText(body?.visitorCompany || '', 120),
        ip: net.ip || meta.ip,
        ipVersion: net.ipVersion,
        networkIp: net.networkIp,
        networkIpChain: net.networkIpChain,
        reverseDns: net.reverseDns,
        networkDomain: net.networkDomain,
        isp: net.isp,
        org: net.org,
        asn: net.asn,
        edgePop: net.edgePop,
        ipHash: meta.ipHash,
        location: resolvedLocation,
        timezone: resolvedTimezone,
        browser: meta.browser,
        os: meta.os,
        deviceType: meta.deviceType,
        userAgent: meta.userAgent,
    });

    return NextResponse.json(
        { ok: true, visitId: saved?.visitId || null },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
}
