/**
 * Shared client + server visitor traffic classifier & human-readable identity formatter.
 * Separates automated headless/cloud datacenter crawlers (e.g., AWS EC2 800x600 preview bots)
 * from genuine human visitors and formats meaningful, actionable visitor titles for /admin.
 */

const BOT_UA_RE =
    /bot|crawler|spider|slurp|headless|playwright|puppeteer|phantomjs|lighthouse|vercel-screenshot|vercel|prerender|uptime|pingdom|checkly|statuscake|datadog|curl\/|wget\/|python-|axios\/|node-fetch|go-http|gptbot|claudebot|bytespider|ccbot|semrush|ahrefs|mj12|petalbot|facebookexternalhit|linkedinbot|twitterbot|whatsapp/i;

const CLOUD_HOST_RE = [
    { re: /amazonaws\.com|amazon\.com|AS16509|AS14618|ec2-/i, label: 'AWS EC2' },
    { re: /googleusercontent\.com|google cloud|AS15169|AS396982/i, label: 'Google Cloud' },
    { re: /azure|microsoft corporation|AS8075/i, label: 'Microsoft Azure' },
    { re: /digitalocean|AS14061/i, label: 'DigitalOcean' },
    { re: /hetzner|AS24940/i, label: 'Hetzner Cloud' },
    { re: /ovh\.|AS16276/i, label: 'OVH Cloud' },
    { re: /vultr|choopa|AS20473/i, label: 'Vultr Cloud' },
    { re: /linode|akamai connected cloud|AS63949/i, label: 'Linode / Akamai' },
    { re: /oracle cloud|AS31898/i, label: 'Oracle Cloud' },
    { re: /alibaba|AS45102/i, label: 'Alibaba Cloud' },
];

export function classifyVisitTraffic(visit = {}) {
    const hasIdentity = Boolean(
        String(visit.visitorName || '').trim() ||
        String(visit.visitorEmail || '').trim() ||
        visit.usedChatbot
    );

    if (hasIdentity) {
        return { isBot: false, botReason: '', visitorType: 'verified_lead' };
    }

    if (visit.isBot) {
        return {
            isBot: true,
            botReason: String(visit.botReason || 'Automated Bot'),
            visitorType: 'automated_bot',
        };
    }

    const uaStr = `${visit.rawUserAgent || ''} ${visit.userAgent || ''}`;
    if (BOT_UA_RE.test(uaStr)) {
        return { isBot: true, botReason: 'Bot User-Agent', visitorType: 'automated_bot' };
    }

    const netHaystack = `${visit.reverseDns || ''} ${visit.isp || ''} ${visit.org || ''} ${visit.asn || ''} ${visit.networkDomain || ''}`;
    const cloudMatch = CLOUD_HOST_RE.find((c) => c.re.test(netHaystack));

    const screen = String(visit.screen || '').toLowerCase();
    const os = String(visit.os || visit.userAgent || '').toLowerCase();
    const dur = Number(visit.durationSec || 0);
    const scroll = Number(visit.maxScrollPct || 0);
    const eventsLen = Array.isArray(visit.events) ? visit.events.length : 0;

    // Classic headless screenshot / preview crawler fingerprint: cloud datacenter OR 800x600 Linux 0s hit
    if (cloudMatch) {
        if (dur <= 3 && eventsLen === 0) {
            return {
                isBot: true,
                botReason: `${cloudMatch.label} Crawler`,
                visitorType: 'automated_bot',
            };
        }
        if (screen === '800x600' || (os.includes('linux') && scroll <= 10 && dur <= 5)) {
            return {
                isBot: true,
                botReason: `${cloudMatch.label} Headless`,
                visitorType: 'automated_bot',
            };
        }
    }

    if (screen === '800x600' && os.includes('linux') && dur <= 2 && eventsLen === 0) {
        return {
            isBot: true,
            botReason: 'Headless Preview Bot',
            visitorType: 'automated_bot',
        };
    }

    return { isBot: false, botReason: '', visitorType: 'human_visitor' };
}

/**
 * Formats a clear, meaningful visitor headline & subtitle instead of cryptic `Visitor #ca04df`.
 */
export function formatVisitorDisplayIdentity(visit = {}) {
    const cls = classifyVisitTraffic(visit);
    const name = String(visit.visitorName || '').trim();
    const email = String(visit.visitorEmail || '').trim();
    const company = String(visit.visitorCompany || '').trim();

    if (name || email) {
        return {
            ...cls,
            title: name || email,
            subtitle: [email, company, visit.location].filter(Boolean).join(' · '),
            isVerified: true,
        };
    }

    const cleanLocation =
        visit.location && visit.location !== 'Local / Direct' ? visit.location : 'Direct Visitor';
    const cleanIsp = String(visit.isp || visit.org || '')
        .replace(/,\s*Inc\.?$/i, '')
        .replace(/\bPvt\.?\s*Ltd\.?/i, '')
        .replace(/\bLimited\b/i, '')
        .trim();
    const deviceLabel = [visit.browser, visit.os].filter(Boolean).join(' on ') || visit.userAgent || 'Web Browser';

    if (cls.isBot) {
        return {
            ...cls,
            title: `${cls.botReason} (${cleanLocation})`,
            subtitle: [visit.ip ? `IP ${visit.ip}` : '', visit.reverseDns || cleanIsp, visit.screen].filter(Boolean).join(' · '),
            isVerified: false,
        };
    }

    const primaryDetail = cleanIsp && cleanIsp !== 'Local / Private Network' ? cleanIsp : deviceLabel;
    const title = `${cleanLocation} · ${primaryDetail}`;
    const subtitle = [
        deviceLabel,
        visit.deviceType || '',
        visit.screen || '',
        visit.ip ? `IP ${visit.ip}` : '',
        visit.trafficSource && visit.trafficSource !== 'Direct' ? `via ${visit.trafficSource}` : '',
    ]
        .filter(Boolean)
        .join(' · ');

    return {
        ...cls,
        title,
        subtitle,
        isVerified: false,
    };
}
