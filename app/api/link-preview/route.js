import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const PRIVATE_HOST_PATTERNS = [
    /^localhost$/i,
    /^127\./,
    /^10\./,
    /^192\.168\./,
    /^169\.254\./,
    /^0\./,
    /^172\.(1[6-9]|2\d|3[0-1])\./,
    /^\[?::1\]?$/,
    /^\[?fc/i,
    /^\[?fd/i,
    /^\[?fe80/i,
    /\.local$/i,
    /\.internal$/i,
];

const BLOCKED_PAGE_PATTERN =
    /you have been blocked|access denied|attention required|just a moment|403 forbidden|error 1020|verify you are human|security check/i;

const BROWSER_UA =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_IMG_CACHE = 48;
const MAX_META_CACHE = 80;

const imgCache = globalThis.__ishanLinkPreviewImgCache || new Map();
globalThis.__ishanLinkPreviewImgCache = imgCache;

const metaCache = globalThis.__ishanLinkPreviewMetaCache || new Map();
globalThis.__ishanLinkPreviewMetaCache = metaCache;

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function isPublicHttpUrl(raw) {
    if (!raw || typeof raw !== 'string' || raw.length > 500) return null;
    try {
        const parsed = new URL(raw);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
        const host = parsed.hostname;
        if (!host || !host.includes('.')) return null;
        if (PRIVATE_HOST_PATTERNS.some((re) => re.test(host))) return null;
        return parsed.toString();
    } catch {
        return null;
    }
}

function decodeHtmlEntities(str) {
    return String(str || '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
}

async function fetchLiveMeta(targetUrl) {
    const cached = metaCache.get(targetUrl);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
        return cached.data;
    }

    let title = '';
    let description = '';
    let ogImage = '';
    try {
        const res = await fetch(targetUrl, {
            headers: {
                'User-Agent': BROWSER_UA,
                Accept: 'text/html,application/xhtml+xml',
            },
            signal: AbortSignal.timeout(6000),
            redirect: 'follow',
        });
        if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) {
            const html = (await res.text()).slice(0, 60000);
            const ogTitle =
                html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
                html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);
            const docTitle = html.match(/<title[^>]*>([^<]+)<\/title>/i);
            const ogDesc =
                html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
                html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:description["']/i);
            const metaDesc =
                html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
                html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
            const ogImgMatch =
                html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
                html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
                html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i) ||
                html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i);

            const parsedTitle = decodeHtmlEntities(ogTitle?.[1] || docTitle?.[1] || '').slice(0, 120);
            if (!BLOCKED_PAGE_PATTERN.test(parsedTitle)) {
                title = parsedTitle;
                description = decodeHtmlEntities(ogDesc?.[1] || metaDesc?.[1] || '').slice(0, 240);
            }
            const rawImg = decodeHtmlEntities(ogImgMatch?.[1] || '');
            if (rawImg) {
                try {
                    const resolvedImg = new URL(rawImg, targetUrl).toString();
                    if (isPublicHttpUrl(resolvedImg)) {
                        ogImage = resolvedImg;
                    }
                } catch {
                    /* ignore invalid og:image URL */
                }
            }
        }
    } catch {
        /* ignore metadata fetch timeout */
    }

    const data = { title, description, ogImage, url: targetUrl };
    if (metaCache.size >= MAX_META_CACHE) {
        const firstKey = metaCache.keys().next().value;
        if (firstKey) metaCache.delete(firstKey);
    }
    metaCache.set(targetUrl, { ts: Date.now(), data });
    return data;
}

async function fetchBinaryImage(url, timeoutMs = 11000, minBytes = 10000) {
    const upstream = await fetch(url, {
        headers: { 'User-Agent': BROWSER_UA },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'follow',
    });
    if (!upstream.ok) return null;
    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    if (!contentType.startsWith('image/') || contentType.includes('image/gif')) return null;
    const buf = Buffer.from(await upstream.arrayBuffer());
    if (buf.byteLength < minBytes) return null;
    return { buf, contentType };
}

/**
 * Tier 1: WordPress mShots (free, reliable, handles WAF & modern SPAs).
 * On first hit for an uncached URL, mShots queues rendering and returns a tiny placeholder GIF.
 * We detect `image/gif` and poll up to 3 times until the rendered JPEG is ready.
 */
async function fetchViaMshots(targetUrl) {
    const encoded = encodeURIComponent(targetUrl);
    const mshotsUrl = `https://s.wordpress.com/mshots/v1/${encoded}?w=1200&h=900`;
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const upstream = await fetch(mshotsUrl, {
                headers: { 'User-Agent': BROWSER_UA },
                signal: AbortSignal.timeout(10000),
                redirect: 'follow',
            });
            if (!upstream.ok) return null;
            const ct = (upstream.headers.get('content-type') || '').toLowerCase();
            if (ct.includes('image/jpeg') || ct.includes('image/png') || ct.includes('image/webp')) {
                const buf = Buffer.from(await upstream.arrayBuffer());
                if (buf.byteLength >= 10000) {
                    return { buf, contentType: ct, source: 'mshots' };
                }
            }
            // mShots returns image/gif while rendering in background — wait briefly and retry
            if (attempt < 2) {
                await sleep(2200);
            }
        } catch {
            return null;
        }
    }
    return null;
}

/**
 * Tier 2: Thum.io live headless capture with SPA hydration wait.
 */
async function fetchViaThumio(targetUrl) {
    try {
        const thumUrl = `https://image.thum.io/get/width/1200/crop/960/wait/4/noanimate/${targetUrl}`;
        const shot = await fetchBinaryImage(thumUrl, 14000, 12000);
        return shot ? { ...shot, source: 'thumio' } : null;
    } catch {
        return null;
    }
}

/**
 * Tier 3: Microlink JSON-verified live capture (rejects HTTP >= 400 or WAF block screens).
 */
async function fetchViaMicrolink(targetUrl) {
    try {
        const encoded = encodeURIComponent(targetUrl);
        const mlUrl = `https://api.microlink.io/?url=${encoded}&screenshot=true&screenshot.type=jpeg&viewport.width=1280&viewport.height=1024&viewport.isMobile=false`;
        const res = await fetch(mlUrl, {
            headers: { 'User-Agent': BROWSER_UA },
            signal: AbortSignal.timeout(12000),
        });
        if (!res.ok) return null;
        const json = await res.json();
        if (json?.status !== 'success') return null;
        if (typeof json?.statusCode === 'number' && json.statusCode >= 400) return null;
        const pageTitle = String(json?.data?.title || '');
        if (BLOCKED_PAGE_PATTERN.test(pageTitle)) return null;
        const shotUrl = json?.data?.screenshot?.url;
        if (!shotUrl || !isPublicHttpUrl(shotUrl)) return null;
        const shot = await fetchBinaryImage(shotUrl, 10000, 10000);
        return shot ? { ...shot, source: 'microlink' } : null;
    } catch {
        return null;
    }
}

/**
 * Tier 4: Live OpenGraph / Twitter Card image scraped directly from target HTML.
 */
async function fetchViaOgImage(targetUrl) {
    try {
        const meta = await fetchLiveMeta(targetUrl);
        if (!meta.ogImage) return null;
        const shot = await fetchBinaryImage(meta.ogImage, 8000, 5000);
        return shot ? { ...shot, source: 'og-image' } : null;
    } catch {
        return null;
    }
}

function storeInCache(targetUrl, result) {
    if (imgCache.size >= MAX_IMG_CACHE) {
        const firstKey = imgCache.keys().next().value;
        if (firstKey) imgCache.delete(firstKey);
    }
    imgCache.set(targetUrl, {
        ts: Date.now(),
        buf: result.buf,
        contentType: result.contentType,
        source: result.source,
    });
}

/**
 * Same-origin SSRF-safe Live Website Preview API.
 * - `?url=...`         -> Streams a live rendered webpage screenshot via
 *                         WordPress mShots -> Thum.io -> WAF-checked Microlink -> Live og:image
 * - `?url=...&meta=1`  -> Extracts live page title & description dynamically
 * Cached in-memory + CDN for 24h while keeping strict CSP `img-src 'self' data: blob:` intact.
 */
export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const targetUrl = isPublicHttpUrl(searchParams.get('url'));
    if (!targetUrl) {
        return NextResponse.json({ error: 'Invalid or disallowed URL.' }, { status: 400 });
    }

    if (searchParams.get('meta') === '1') {
        const meta = await fetchLiveMeta(targetUrl);
        return NextResponse.json(
            { title: meta.title, description: meta.description, url: meta.url },
            {
                status: 200,
                headers: {
                    'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
                },
            }
        );
    }

    // Serve from warm in-memory LRU cache if fresh
    const cached = imgCache.get(targetUrl);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
        return new Response(cached.buf, {
            status: 200,
            headers: {
                'Content-Type': cached.contentType,
                'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
                'X-Preview-Source': `${cached.source}-cached`,
                'X-Content-Type-Options': 'nosniff',
            },
        });
    }

    const tiers = [fetchViaMshots, fetchViaThumio, fetchViaMicrolink, fetchViaOgImage];
    for (const fetcher of tiers) {
        const result = await fetcher(targetUrl);
        if (result) {
            storeInCache(targetUrl, result);
            return new Response(result.buf, {
                status: 200,
                headers: {
                    'Content-Type': result.contentType,
                    'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800',
                    'X-Preview-Source': result.source,
                    'X-Content-Type-Options': 'nosniff',
                },
            });
        }
    }

    return NextResponse.json({ error: 'Live preview unavailable' }, { status: 502 });
}
