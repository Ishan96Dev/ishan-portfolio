'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const VISITOR_STORAGE_ID = 'ishan_ai_visitor_id_v1';
const VISIT_SESSION_ID = 'ishan_portfolio_visit_id_v1';
const VISIT_COUNT_STORAGE_ID = 'ishan_portfolio_visit_count_v1';
const VISIT_COUNTED_SESSION_ID = 'ishan_portfolio_visit_counted_v1';
const PROFILE_STORAGE_ID = 'ishan_ai_visitor_profile_v1';

const TRACKED_SECTIONS = [
    'hero',
    'about',
    'skills',
    'experience',
    'projects',
    'github',
    'architecture',
    'exploring',
    'contact',
];

function getOrCreateIds() {
    let visitorId = '';
    let visitId = '';
    let isReturning = false;
    try {
        visitorId = window.localStorage.getItem(VISITOR_STORAGE_ID) || '';
        if (!visitorId) {
            visitorId = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
            window.localStorage.setItem(VISITOR_STORAGE_ID, visitorId);
        }

        visitId = window.sessionStorage.getItem(VISIT_SESSION_ID) || '';
        const isNewSession = !visitId;
        if (isNewSession) {
            visitId = `pv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
            window.sessionStorage.setItem(VISIT_SESSION_ID, visitId);
        }

        const prevCount = parseInt(window.localStorage.getItem(VISIT_COUNT_STORAGE_ID) || '0', 10) || 0;
        const alreadyCounted = window.sessionStorage.getItem(VISIT_COUNTED_SESSION_ID) === visitId;
        let nextCount = prevCount;
        if (!alreadyCounted) {
            nextCount = prevCount + 1;
            window.localStorage.setItem(VISIT_COUNT_STORAGE_ID, String(nextCount));
            window.sessionStorage.setItem(VISIT_COUNTED_SESSION_ID, visitId);
        }
        isReturning = nextCount > 1;
    } catch {
        visitorId = visitorId || `v_${Date.now().toString(36)}`;
        visitId = visitId || `pv_${Date.now().toString(36)}`;
    }
    return { visitorId, visitId, isReturning };
}

function readSavedProfile() {
    try {
        const raw = window.localStorage.getItem(PROFILE_STORAGE_ID);
        if (!raw) return { name: '', email: '', company: '' };
        const p = JSON.parse(raw);
        return {
            name: String(p?.name || '').trim(),
            email: String(p?.email || '').trim(),
            company: String(p?.company || '').trim(),
        };
    } catch {
        return { name: '', email: '', company: '' };
    }
}

function getCurrentPageRoute() {
    if (typeof window === 'undefined') return '/';
    const p = window.location.pathname || '/';
    const h = window.location.hash || '';
    return h ? `${p}${h}` : p;
}

function computeScrollPct() {
    try {
        const doc = document.documentElement;
        const scrollTop = window.scrollY || doc.scrollTop || 0;
        const viewportH = window.innerHeight || doc.clientHeight || 0;
        const totalH = Math.max(doc.scrollHeight || 0, document.body?.scrollHeight || 0, 1);
        if (totalH <= viewportH + 20) return 100;
        return Math.max(0, Math.min(100, Math.round(((scrollTop + viewportH) / totalH) * 100)));
    } catch {
        return 0;
    }
}

function readClientConnection() {
    try {
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (!conn) return '';
        const parts = [];
        if (conn.type && conn.type !== 'unknown') parts.push(conn.type);
        if (conn.effectiveType) parts.push(String(conn.effectiveType).toUpperCase());
        if (typeof conn.downlink === 'number' && conn.downlink > 0) parts.push(`${conn.downlink} Mbps`);
        if (typeof conn.rtt === 'number' && conn.rtt > 0) parts.push(`${conn.rtt}ms RTT`);
        return parts.join(' · ').slice(0, 80);
    } catch {
        return '';
    }
}

/**
 * Global, passive, zero-UI custom GA4-style portfolio analytics tracker.
 * Mounted in RootLayout so every non-admin route hit on the portfolio is logged
 * automatically with pages visited, scroll depth %, key conversion/outbound clicks,
 * sections viewed, duration, active heartbeat, and chatbot engagement.
 */
export function PortfolioVisitTracker() {
    const pathname = usePathname();
    const startedAtRef = useRef(0);
    const sectionsRef = useRef(new Set(['hero']));
    const pagesRef = useRef(new Set());
    const maxScrollRef = useRef(0);
    const eventsRef = useRef([]);
    const dirtyRef = useRef(false);
    const lastSentDurationRef = useRef(0);
    const chatbotStateRef = useRef({ opened: false, used: false, sessionId: '' });
    const idsRef = useRef({ visitorId: '', visitId: '', isReturning: false });
    const sendFnRef = useRef(null);

    // Track SPA pathname changes globally
    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (!pathname || pathname.startsWith('/admin')) return;
        const route = getCurrentPageRoute();
        if (!pagesRef.current.has(route)) {
            pagesRef.current.add(route);
            if (sendFnRef.current) {
                sendFnRef.current({ useBeacon: false, incrementPageView: true });
            }
        }
    }, [pathname]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (window.location.pathname.startsWith('/admin')) return;
        // Skip automated headless browser crawlers / screenshot bots (Playwright, Puppeteer, preview scrapers)
        if (navigator.webdriver || /HeadlessChrome|PhantomJS|Playwright|Puppeteer/i.test(navigator.userAgent || '')) {
            return;
        }

        startedAtRef.current = Date.now();
        idsRef.current = getOrCreateIds();
        pagesRef.current.add(getCurrentPageRoute());
        maxScrollRef.current = Math.max(maxScrollRef.current, computeScrollPct());

        const params = new URLSearchParams(window.location.search);
        const utmSource = params.get('utm_source') || '';
        const utmMedium = params.get('utm_medium') || '';
        const utmCampaign = params.get('utm_campaign') || '';
        const referrer = document.referrer || '';
        const screenStr = `${window.screen?.width || 0}x${window.screen?.height || 0}`;
        const viewportStr = `${window.innerWidth || 0}x${window.innerHeight || 0}`;
        const language = navigator.language || '';
        const cpuCores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 0;
        const colorScheme = window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'Light' : 'Dark';
        let timezone = '';
        try {
            timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        } catch {
            /* ignore */
        }

        const buildPayload = (incrementPageView = false) => {
            const prof = readSavedProfile();
            const durationSec = Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000));
            return {
                visitId: idsRef.current.visitId,
                visitorId: idsRef.current.visitorId,
                isReturning: idsRef.current.isReturning,
                path: window.location.pathname || '/',
                pageTitle: document.title || '',
                pagesVisited: Array.from(pagesRef.current),
                incrementPageView,
                referrer,
                utmSource,
                utmMedium,
                utmCampaign,
                screen: screenStr,
                viewport: viewportStr,
                cpuCores,
                colorScheme,
                language,
                timezone,
                clientConnection: readClientConnection(),
                sectionsViewed: Array.from(sectionsRef.current),
                maxScrollPct: maxScrollRef.current,
                events: eventsRef.current.slice(-30),
                durationSec,
                chatbotOpened: chatbotStateRef.current.opened,
                usedChatbot: chatbotStateRef.current.used,
                sessionId: chatbotStateRef.current.sessionId,
                visitorName: prof.name,
                visitorEmail: prof.email,
                visitorCompany: prof.company,
            };
        };

        const sendVisit = ({ useBeacon = false, incrementPageView = false } = {}) => {
            if (window.location.pathname.startsWith('/admin')) return;
            const payloadObj = buildPayload(incrementPageView);
            lastSentDurationRef.current = payloadObj.durationSec;
            dirtyRef.current = false;
            const payload = JSON.stringify(payloadObj);

            if (useBeacon && navigator.sendBeacon) {
                try {
                    const blob = new Blob([payload], { type: 'application/json' });
                    navigator.sendBeacon('/api/analytics/visit', blob);
                    return;
                } catch {
                    /* fall through to fetch */
                }
            }
            fetch('/api/analytics/visit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: payload,
                keepalive: true,
            }).catch(() => {});
        };

        sendFnRef.current = sendVisit;

        const recordEvent = (type, label, flushImmediately = false) => {
            eventsRef.current.push({
                type: String(type).slice(0, 40),
                label: String(label || '').slice(0, 100),
                ts: new Date().toISOString(),
            });
            if (eventsRef.current.length > 40) {
                eventsRef.current = eventsRef.current.slice(-40);
            }
            dirtyRef.current = true;
            if (flushImmediately) {
                sendVisit({ useBeacon: false });
            }
        };

        // 1. Initial visit capture
        sendVisit({ useBeacon: false });

        // 2. Track viewed sections passively via IntersectionObserver
        let observer = null;
        if (typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                (entries) => {
                    for (const entry of entries) {
                        if (entry.isIntersecting && entry.target?.id) {
                            if (!sectionsRef.current.has(entry.target.id)) {
                                sectionsRef.current.add(entry.target.id);
                                dirtyRef.current = true;
                            }
                        }
                    }
                },
                { threshold: 0.2 }
            );
            for (const id of TRACKED_SECTIONS) {
                const el = document.getElementById(id);
                if (el) observer.observe(el);
            }
        }

        // 3. Throttled max scroll depth tracker
        let scrollTimer = null;
        const onScroll = () => {
            if (scrollTimer) return;
            scrollTimer = window.setTimeout(() => {
                scrollTimer = null;
                const pct = computeScrollPct();
                if (pct > maxScrollRef.current) {
                    maxScrollRef.current = pct;
                    dirtyRef.current = true;
                }
            }, 250);
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        // 4. Track hash navigation as distinct page views (/#projects, /#experience, etc.)
        const onHashChange = () => {
            const route = getCurrentPageRoute();
            const isNew = !pagesRef.current.has(route);
            pagesRef.current.add(route);
            dirtyRef.current = true;
            if (isNew) {
                sendVisit({ useBeacon: false, incrementPageView: true });
            }
        };
        window.addEventListener('hashchange', onHashChange);

        // 5. Delegated outbound & key conversion click tracker (Resume, GitHub, LinkedIn, Email, Live Demos)
        const onDocumentClick = (e) => {
            const target = e.target?.closest?.('a');
            if (!target) return;
            const href = target.getAttribute('href') || '';
            if (!href || href.startsWith('#')) return;
            const textLabel = (target.textContent || target.getAttribute('aria-label') || href).trim().replace(/\s+/g, ' ').slice(0, 60);

            if (target.hasAttribute('download') || /resume\.pdf/i.test(href)) {
                recordEvent('resume_download', textLabel || 'Resume PDF', true);
                return;
            }
            if (href.startsWith('mailto:')) {
                recordEvent('email_click', href.replace(/^mailto:/i, '').split('?')[0], true);
                return;
            }
            if (/^https?:\/\//i.test(href)) {
                try {
                    const u = new URL(href);
                    if (u.origin === window.location.origin) return;
                    const host = u.hostname.replace(/^www\./, '').toLowerCase();
                    if (host.includes('github.com')) {
                        recordEvent('github_click', `${textLabel} (${host})`, true);
                    } else if (host.includes('linkedin.com')) {
                        recordEvent('linkedin_click', `${textLabel} (${host})`, true);
                    } else {
                        recordEvent('outbound_link_click', `${textLabel} (${host})`, true);
                    }
                } catch {
                    /* ignore invalid URLs */
                }
            }
        };
        document.addEventListener('click', onDocumentClick, { capture: true });

        // 6. Listen to IshanChatbot engagement events (open / check-in / message sent)
        const onChatbotActivity = (evt) => {
            const detail = evt?.detail || {};
            let changed = false;
            if (detail.opened && !chatbotStateRef.current.opened) {
                chatbotStateRef.current.opened = true;
                recordEvent('chatbot_opened', 'Ishan AI Opened', false);
                changed = true;
            }
            if (detail.used && !chatbotStateRef.current.used) {
                chatbotStateRef.current.used = true;
                chatbotStateRef.current.opened = true;
                recordEvent('chatbot_used', 'Verified & Chatted', false);
                changed = true;
            }
            if (detail.sessionId) {
                chatbotStateRef.current.sessionId = String(detail.sessionId);
            }
            if (changed) {
                sendVisit({ useBeacon: false });
            }
        };
        window.addEventListener('ishan-chatbot-activity', onChatbotActivity);

        // 7. Periodic 25s active heartbeat (keeps Active Now + duration + scroll accurate in /admin)
        const heartbeatId = window.setInterval(() => {
            if (document.visibilityState !== 'visible') return;
            const currentDur = Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000));
            if (dirtyRef.current || currentDur - lastSentDurationRef.current >= 20) {
                sendVisit({ useBeacon: false });
            }
        }, 25000);

        // 8. Flush final sections viewed, scroll depth, events & duration on exit
        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                sendVisit({ useBeacon: true });
            }
        };
        const onPageHide = () => sendVisit({ useBeacon: true });
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);

        return () => {
            sendFnRef.current = null;
            observer?.disconnect();
            if (scrollTimer) window.clearTimeout(scrollTimer);
            window.clearInterval(heartbeatId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('hashchange', onHashChange);
            document.removeEventListener('click', onDocumentClick, { capture: true });
            window.removeEventListener('ishan-chatbot-activity', onChatbotActivity);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
        };
    }, []);

    return null;
}
