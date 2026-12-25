'use client';

import { useEffect, useRef } from 'react';

const VISITOR_STORAGE_ID = 'ishan_ai_visitor_id_v1';
const VISIT_SESSION_ID = 'ishan_portfolio_visit_id_v1';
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
    try {
        visitorId = window.localStorage.getItem(VISITOR_STORAGE_ID) || '';
        if (!visitorId) {
            visitorId = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
            window.localStorage.setItem(VISITOR_STORAGE_ID, visitorId);
        }
        visitId = window.sessionStorage.getItem(VISIT_SESSION_ID) || '';
        if (!visitId) {
            visitId = `pv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
            window.sessionStorage.setItem(VISIT_SESSION_ID, visitId);
        }
    } catch {
        visitorId = visitorId || `v_${Date.now().toString(36)}`;
        visitId = visitId || `pv_${Date.now().toString(36)}`;
    }
    return { visitorId, visitId };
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

/**
 * Passive, zero-UI portfolio visit telemetry tracker.
 * Automatically records every portfolio visitor (referrer, UTM, screen, language,
 * timezone, sections scrolled, time on page, and chatbot engagement) to /api/analytics/visit.
 */
export function PortfolioVisitTracker() {
    const startedAtRef = useRef(0);
    const sectionsRef = useRef(new Set(['hero']));
    const chatbotStateRef = useRef({ opened: false, used: false, sessionId: '' });
    const idsRef = useRef({ visitorId: '', visitId: '' });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (window.location.pathname.startsWith('/admin')) return;

        startedAtRef.current = Date.now();
        idsRef.current = getOrCreateIds();

        const params = new URLSearchParams(window.location.search);
        const utmSource = params.get('utm_source') || '';
        const utmMedium = params.get('utm_medium') || '';
        const utmCampaign = params.get('utm_campaign') || '';
        const referrer = document.referrer || '';
        const screenStr = `${window.screen?.width || 0}x${window.screen?.height || 0}`;
        const language = navigator.language || '';
        let timezone = '';
        try {
            timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        } catch {
            /* ignore */
        }
        const readClientConnection = () => {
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
        };

        const buildPayload = () => {
            const prof = readSavedProfile();
            const durationSec = Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000));
            return {
                visitId: idsRef.current.visitId,
                visitorId: idsRef.current.visitorId,
                path: window.location.pathname || '/',
                referrer,
                utmSource,
                utmMedium,
                utmCampaign,
                screen: screenStr,
                language,
                timezone,
                clientConnection: readClientConnection(),
                sectionsViewed: Array.from(sectionsRef.current),
                durationSec,
                chatbotOpened: chatbotStateRef.current.opened,
                usedChatbot: chatbotStateRef.current.used,
                sessionId: chatbotStateRef.current.sessionId,
                visitorName: prof.name,
                visitorEmail: prof.email,
                visitorCompany: prof.company,
            };
        };

        const sendVisit = (useBeacon = false) => {
            const payload = JSON.stringify(buildPayload());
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

        // 1. Initial visit capture
        sendVisit(false);

        // 2. Track viewed sections passively via IntersectionObserver
        let observer = null;
        if (typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                (entries) => {
                    for (const entry of entries) {
                        if (entry.isIntersecting && entry.target?.id) {
                            sectionsRef.current.add(entry.target.id);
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

        // 3. Listen to IshanChatbot engagement events (open / check-in / message sent)
        const onChatbotActivity = (evt) => {
            const detail = evt?.detail || {};
            let changed = false;
            if (detail.opened && !chatbotStateRef.current.opened) {
                chatbotStateRef.current.opened = true;
                changed = true;
            }
            if (detail.used && !chatbotStateRef.current.used) {
                chatbotStateRef.current.used = true;
                chatbotStateRef.current.opened = true;
                changed = true;
            }
            if (detail.sessionId) {
                chatbotStateRef.current.sessionId = String(detail.sessionId);
            }
            if (changed) {
                sendVisit(false);
            }
        };
        window.addEventListener('ishan-chatbot-activity', onChatbotActivity);

        // 4. Flush final sections viewed & duration when visitor leaves or switches tabs
        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                sendVisit(true);
            }
        };
        const onPageHide = () => sendVisit(true);
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);

        return () => {
            observer?.disconnect();
            window.removeEventListener('ishan-chatbot-activity', onChatbotActivity);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
        };
    }, []);

    return null;
}
