/**
 * Server-side IP, Network Proxy Chain, Reverse DNS (PTR), and ISP / ASN Resolver.
 * Cached in-memory (24h LRU) so repeat beacons & chat turns add 0ms latency.
 */

import dns from 'node:dns/promises';

const NETWORK_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_NETWORK_CACHE = 256;

const networkCache = globalThis.__ishanNetworkIntelCache || new Map();
globalThis.__ishanNetworkIntelCache = networkCache;

const PRIVATE_IP_PATTERNS = [
    /^127\./,
    /^10\./,
    /^192\.168\./,
    /^169\.254\./,
    /^0\./,
    /^172\.(1[6-9]|2\d|3[0-1])\./,
    /^::1$/,
    /^fc/i,
    /^fd/i,
    /^fe80/i,
];

export function normalizeIp(raw) {
    let ip = String(raw || '').trim();
    if (!ip) return '';
    // Strip IPv4-mapped IPv6 prefix `::ffff:1.2.3.4`
    if (ip.toLowerCase().startsWith('::ffff:')) {
        ip = ip.slice(7);
    }
    // Strip optional brackets around IPv6
    if (ip.startsWith('[') && ip.endsWith(']')) {
        ip = ip.slice(1, -1);
    }
    return ip.slice(0, 64);
}

export function isPrivateOrLocalIp(ip) {
    const clean = normalizeIp(ip);
    if (!clean) return true;
    return PRIVATE_IP_PATTERNS.some((re) => re.test(clean));
}

export function extractNetworkHeaders(request, primaryIp) {
    const cleanPrimary = normalizeIp(primaryIp || '127.0.0.1');
    const ipVersion = cleanPrimary.includes(':') ? 'IPv6' : 'IPv4';

    // Collect full network/proxy IP hop chain
    const rawHops = [];
    const headerNames = [
        'cf-connecting-ip',
        'x-vercel-forwarded-for',
        'x-forwarded-for',
        'x-real-ip',
        'x-vercel-proxied-for',
    ];
    for (const h of headerNames) {
        const val = request.headers.get(h);
        if (!val) continue;
        for (const part of val.split(',')) {
            const hop = normalizeIp(part);
            if (hop && !rawHops.includes(hop)) {
                rawHops.push(hop);
            }
        }
    }
    if (cleanPrimary && !rawHops.includes(cleanPrimary)) {
        rawHops.unshift(cleanPrimary);
    }

    // Parse Vercel edge PoP (e.g., `bom1::...` -> `bom1`)
    const vercelId = request.headers.get('x-vercel-id') || '';
    const edgePopMatch = vercelId.match(/^([a-z]{3}\d)(?::|$)/i);
    const edgePop = edgePopMatch ? edgePopMatch[1].toLowerCase() : '';

    // Secondary network/proxy IP (next hop in chain if behind proxy/CDN, else same primary IP)
    const networkIpChain = rawHops.slice(0, 5);
    const networkIp = networkIpChain.length > 1 ? networkIpChain.join(' → ') : cleanPrimary;

    return {
        ip: cleanPrimary,
        ipVersion,
        isPrivate: isPrivateOrLocalIp(cleanPrimary),
        networkIp,
        networkIpChain,
        edgePop,
        requestHost: (request.headers.get('host') || '').slice(0, 120),
    };
}

async function resolvePtrWithTimeout(ip, timeoutMs = 1500) {
    try {
        const hosts = await Promise.race([
            dns.reverse(ip),
            new Promise((_, reject) => setTimeout(() => reject(new Error('DNS timeout')), timeoutMs)),
        ]);
        if (Array.isArray(hosts) && hosts.length > 0) {
            return String(hosts[0]).trim().slice(0, 160);
        }
        return '';
    } catch {
        return '';
    }
}

async function fetchIpWhois(ip, timeoutMs = 1800) {
    try {
        const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
            headers: { 'User-Agent': 'ishan-portfolio-telemetry/1.0' },
            signal: AbortSignal.timeout(timeoutMs),
            cache: 'no-store',
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || data.success === false) return null;
        const conn = data.connection || {};
        return {
            asn: conn.asn ? `AS${conn.asn}` : '',
            org: String(conn.org || '').trim().slice(0, 120),
            isp: String(conn.isp || '').trim().slice(0, 120),
            networkDomain: String(conn.domain || '').trim().slice(0, 120),
            ipType: String(data.type || '').trim().slice(0, 16),
            city: String(data.city || '').trim().slice(0, 80),
            region: String(data.region || '').trim().slice(0, 80),
            country: String(data.country_code || data.country || '').trim().slice(0, 60),
            timezone: String(data.timezone?.id || '').trim().slice(0, 80),
        };
    } catch {
        return null;
    }
}

/**
 * Resolves Reverse DNS (PTR) + ISP/ASN/Network Domain for a visitor's IP address.
 * - Private/local IPs resolve instantly without external calls.
 * - Public IPs run PTR + ipwho.is in parallel with strict timeouts and 24h LRU caching.
 */
export async function resolveNetworkIntel(request, primaryIp) {
    const net = extractNetworkHeaders(request, primaryIp);

    if (net.isPrivate) {
        return {
            ...net,
            reverseDns: net.ip === '127.0.0.1' || net.ip === '::1' ? 'localhost' : 'private.local',
            networkDomain: 'local',
            isp: 'Local / Private Network',
            org: 'Loopback / LAN',
            asn: '',
            geoFallback: null,
        };
    }

    const cached = networkCache.get(net.ip);
    if (cached && Date.now() - cached.ts < NETWORK_CACHE_TTL_MS) {
        return {
            ...net,
            ...cached.data,
        };
    }

    const [ptrHost, whois] = await Promise.all([
        resolvePtrWithTimeout(net.ip, 1500),
        fetchIpWhois(net.ip, 1800),
    ]);

    const resolved = {
        reverseDns: ptrHost || (whois?.networkDomain ? `*.${whois.networkDomain}` : 'No PTR record'),
        networkDomain: whois?.networkDomain || '',
        isp: whois?.isp || whois?.org || '',
        org: whois?.org || '',
        asn: whois?.asn || '',
        geoFallback: whois
            ? {
                  location: [whois.city, whois.region, whois.country].filter(Boolean).join(', '),
                  timezone: whois.timezone || '',
              }
            : null,
    };

    if (networkCache.size >= MAX_NETWORK_CACHE) {
        const oldest = networkCache.keys().next().value;
        if (oldest) networkCache.delete(oldest);
    }
    networkCache.set(net.ip, { ts: Date.now(), data: resolved });

    return {
        ...net,
        ...resolved,
    };
}
