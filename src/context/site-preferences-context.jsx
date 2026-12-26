'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getLanguageMeta, normalizeLanguageCode } from '@/lib/languages';
import { getTranslation } from '@/data/translations';
import { showAppToast } from '@/components/ui/toast-provider';

const LANG_STORAGE_ID = 'ishan_site_lang_v1';
const A11Y_STORAGE_ID = 'ishan_site_a11y_v1';
const TR_CACHE_PREFIX = 'ishan_tr_v5_';

const DEFAULT_A11Y = {
    fontScale: 100, // 85..130 in steps of 5
    contrast: 'normal', // 'normal' | 'high' | 'grayscale' | 'invert'
    underlineLinks: false,
    readableSpacing: false,
    reduceMotion: false,
    focusBoost: false,
};

const SitePreferencesContext = createContext({
    lang: 'en',
    langMeta: getLanguageMeta('en'),
    setLang: () => {},
    t: (k) => getTranslation('en', k),
    isTranslating: false,
    a11y: DEFAULT_A11Y,
    increaseFont: () => {},
    decreaseFont: () => {},
    resetFont: () => {},
    setContrast: () => {},
    toggleA11yFlag: () => {},
    resetAllA11y: () => {},
});

function readStoredLang() {
    if (typeof window === 'undefined') return 'en';
    try {
        return normalizeLanguageCode(window.localStorage.getItem(LANG_STORAGE_ID) || 'en');
    } catch {
        return 'en';
    }
}

function readStoredA11y() {
    if (typeof window === 'undefined') return DEFAULT_A11Y;
    try {
        const raw = window.localStorage.getItem(A11Y_STORAGE_ID);
        if (!raw) return DEFAULT_A11Y;
        const parsed = JSON.parse(raw);
        return {
            fontScale: Math.max(85, Math.min(130, Number(parsed?.fontScale) || 100)),
            contrast: ['normal', 'high', 'grayscale', 'invert'].includes(parsed?.contrast)
                ? parsed.contrast
                : 'normal',
            underlineLinks: Boolean(parsed?.underlineLinks),
            readableSpacing: Boolean(parsed?.readableSpacing),
            reduceMotion: Boolean(parsed?.reduceMotion),
            focusBoost: Boolean(parsed?.focusBoost),
        };
    } catch {
        return DEFAULT_A11Y;
    }
}

function readLangCache(code) {
    try {
        const raw = window.localStorage.getItem(`${TR_CACHE_PREFIX}${code}`);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveLangCache(code, map) {
    try {
        const entries = Object.entries(map).slice(-900);
        window.localStorage.setItem(`${TR_CACHE_PREFIX}${code}`, JSON.stringify(Object.fromEntries(entries)));
    } catch {
        /* ignore quota */
    }
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'NOSCRIPT', 'INPUT', 'TEXTAREA', 'OPTION']);
const NON_TRANSLATABLE_RE =
    /^([\d\s.,:+%–—\-/|@#()[\]•·©]+|https?:\/\/\S+|\S+@\S+\.\S+|#[a-z0-9_-]+|\/[a-z0-9/_-]*|IC\.)$/i;

/**
 * Translate ALL visible English text (including AI/ML, FinTech, MSE, Ishan AI, single words,
 * and long legal/bio paragraphs up to 4000 chars) — skipping ONLY URLs, emails, paths, and numbers.
 */
function shouldTranslateText(str) {
    const trimmed = str.trim();
    if (trimmed.length < 2 || trimmed.length > 4000) return false;
    if (NON_TRANSLATABLE_RE.test(trimmed)) return false;
    // Must contain at least 2 ASCII Latin letters (skip already-translated Indic/Urdu nodes!)
    if (!/[A-Za-z]{2,}/.test(trimmed)) return false;
    // Preserve pure website domain URLs (e.g., mseindia.com, katonic.ai) — NOT tech names like Next.js or Node.js!
    if (!trimmed.includes(' ') && /^[a-z0-9-]+\.(com|org|net|io|ai|app|dev|in|gov|edu|co|xyz|me)(\.[a-z]{2,})?$/i.test(trimmed)) return false;
    return true;
}

function collectTranslatableNodes() {
    if (typeof document === 'undefined') return [];
    const roots = Array.from(document.querySelectorAll('main, footer'));
    const nodes = [];
    for (const root of roots) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent) return NodeFilter.FILTER_REJECT;
                const tag = parent.tagName.toUpperCase();
                if (SKIP_TAGS.has(tag)) return NodeFilter.FILTER_REJECT;
                if (parent.closest('[data-no-translate], code, pre')) return NodeFilter.FILTER_REJECT;
                // Inside SVG, allow translating <text>/<tspan> diagram labels only
                if (parent.closest('svg') && tag !== 'TEXT' && tag !== 'TSPAN') {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            },
        });
        let cur;
        while ((cur = walker.nextNode())) {
            nodes.push(cur);
        }
    }
    return nodes;
}

function collectPlaceholderFields() {
    if (typeof document === 'undefined') return [];
    const fields = Array.from(document.querySelectorAll('main input[placeholder], main textarea[placeholder]'));
    return fields.filter((el) => !el.closest('[data-no-translate]'));
}

/**
 * Character-budgeted batcher (max 10 strings OR 1,400 chars per request) so long paragraphs
 * never overflow LLM output token limits and never drop translations.
 */
function buildCharBudgetedChunks(items, maxItems = 10, maxChars = 1400) {
    const chunks = [];
    let current = [];
    let chars = 0;

    for (const text of items) {
        if (current.length > 0 && (current.length >= maxItems || chars + text.length > maxChars)) {
            chunks.push(current);
            current = [];
            chars = 0;
        }
        current.push(text);
        chars += text.length;
    }
    if (current.length > 0) chunks.push(current);
    return chunks;
}

export function SitePreferencesProvider({ children }) {
    const pathname = usePathname();
    const [lang, setLangState] = useState('en');
    const [a11y, setA11y] = useState(DEFAULT_A11Y);
    const [hydrated, setHydrated] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);

    // Map each translated DOM text node & input placeholder back to its exact original English string
    const origTextMapRef = useRef(new WeakMap());
    const translatedNodesRef = useRef(new Set());
    const origPlaceholderMapRef = useRef(new WeakMap());
    const translatedPlaceholdersRef = useRef(new Set());
    const trAbortRef = useRef(null);

    // Hydrate from localStorage asynchronously after mount so SSR HTML matches first render
    useEffect(() => {
        const id = window.requestAnimationFrame(() => {
            setLangState(readStoredLang());
            setA11y(readStoredA11y());
            setHydrated(true);
        });
        return () => window.cancelAnimationFrame(id);
    }, []);

    // Sync HTML lang, dir (RTL for Urdu), and GIGW accessibility classes with instant non-sluggish snap
    useEffect(() => {
        const meta = getLanguageMeta(lang);
        const root = document.documentElement;
        root.lang = meta.code;
        root.dir = meta.dir;

        root.classList.add('a11y-instant');
        root.style.fontSize = a11y.fontScale === 100 ? '' : `${a11y.fontScale}%`;

        root.classList.toggle('a11y-high-contrast', a11y.contrast === 'high');
        root.classList.toggle('a11y-grayscale', a11y.contrast === 'grayscale');
        root.classList.toggle('a11y-invert', a11y.contrast === 'invert');
        root.classList.toggle('a11y-underline-links', Boolean(a11y.underlineLinks));
        root.classList.toggle('a11y-readable-spacing', Boolean(a11y.readableSpacing));
        root.classList.toggle('a11y-reduce-motion', Boolean(a11y.reduceMotion));
        root.classList.toggle('a11y-focus-boost', Boolean(a11y.focusBoost));

        const timer = window.setTimeout(() => {
            root.classList.remove('a11y-instant');
        }, 90);

        if (hydrated) {
            try {
                window.localStorage.setItem(LANG_STORAGE_ID, meta.code);
                window.localStorage.setItem(A11Y_STORAGE_ID, JSON.stringify(a11y));
            } catch {
                /* ignore storage quota */
            }
        }
        return () => window.clearTimeout(timer);
    }, [lang, a11y, hydrated]);

    // Full-site dynamic prose translator across ALL routes (Home + Legal pages + dynamic tabs/pagination)
    useEffect(() => {
        if (typeof window === 'undefined' || !hydrated) return;
        if (pathname?.startsWith('/admin') || window.location.pathname.startsWith('/admin')) return;

        const restoreOriginals = () => {
            for (const node of translatedNodesRef.current) {
                const orig = origTextMapRef.current.get(node);
                if (orig !== undefined && node.isConnected) {
                    node.nodeValue = orig;
                }
            }
            translatedNodesRef.current.clear();
            for (const el of translatedPlaceholdersRef.current) {
                const orig = origPlaceholderMapRef.current.get(el);
                if (orig !== undefined && el.isConnected) {
                    el.setAttribute('placeholder', orig);
                }
            }
            translatedPlaceholdersRef.current.clear();
        };

        trAbortRef.current?.abort();

        if (lang === 'en') {
            restoreOriginals();
            setIsTranslating(false);
            return;
        }

        let cancelled = false;
        const controller = new AbortController();
        trAbortRef.current = controller;

        let runningPass = false;
        let queuedRescan = false;

        const runTranslationPass = async () => {
            if (runningPass) {
                queuedRescan = true;
                return;
            }
            runningPass = true;
            try {
                const nodes = collectTranslatableNodes();
                const fields = collectPlaceholderFields();
                const cache = readLangCache(lang);
                const workItems = [];
                const placeholderItems = [];
                const missingSet = new Set();

                for (const node of nodes) {
                    let orig = origTextMapRef.current.get(node);
                    if (orig === undefined) {
                        orig = node.nodeValue || '';
                        if (!shouldTranslateText(orig)) continue;
                        origTextMapRef.current.set(node, orig);
                    }
                    const trimmed = orig.trim();
                    if (!trimmed) continue;
                    const lead = orig.match(/^\s*/)?.[0] || '';
                    const trail = orig.match(/\s*$/)?.[0] || '';
                    workItems.push({ node, orig, trimmed, lead, trail });
                    if (!cache[trimmed]) {
                        missingSet.add(trimmed);
                    }
                }

                for (const el of fields) {
                    let orig = origPlaceholderMapRef.current.get(el);
                    if (orig === undefined) {
                        orig = el.getAttribute('placeholder') || '';
                        if (!shouldTranslateText(orig)) continue;
                        origPlaceholderMapRef.current.set(el, orig);
                    }
                    const trimmed = orig.trim();
                    if (!trimmed) continue;
                    placeholderItems.push({ el, trimmed });
                    if (!cache[trimmed]) {
                        missingSet.add(trimmed);
                    }
                }

                const applyCache = () => {
                    for (const item of workItems) {
                        if (cache[item.trimmed] && item.node.isConnected) {
                            item.node.nodeValue = `${item.lead}${cache[item.trimmed]}${item.trail}`;
                            translatedNodesRef.current.add(item.node);
                        }
                    }
                    for (const item of placeholderItems) {
                        if (cache[item.trimmed] && item.el.isConnected) {
                            item.el.setAttribute('placeholder', cache[item.trimmed]);
                            translatedPlaceholdersRef.current.add(item.el);
                        }
                    }
                };

                // Prioritize visible/near-viewport strings FIRST so scrolled sections translate immediately
                const vh = window.innerHeight || 800;
                const prioritizedItems = [...workItems].sort((a, b) => {
                    const ra = a.node.parentElement?.getBoundingClientRect?.();
                    const rb = b.node.parentElement?.getBoundingClientRect?.();
                    const da = ra ? Math.abs(ra.top - vh * 0.35) : 99999;
                    const db = rb ? Math.abs(rb.top - vh * 0.35) : 99999;
                    return da - db;
                });
                const prioritizedMissing = [];
                const seenMissing = new Set();
                for (const item of prioritizedItems) {
                    if (missingSet.has(item.trimmed) && !seenMissing.has(item.trimmed)) {
                        seenMissing.add(item.trimmed);
                        prioritizedMissing.push(item.trimmed);
                    }
                }
                for (const s of missingSet) {
                    if (!seenMissing.has(s)) {
                        seenMissing.add(s);
                        prioritizedMissing.push(s);
                    }
                }

                // Apply cached entries instantaneously (0ms)
                applyCache();

                const missing = prioritizedMissing;
                if (missing.length === 0) return;

                setIsTranslating(true);
                const chunks = buildCharBudgetedChunks(missing, 8, 900);
                let cursor = 0;
                const CONCURRENCY = 5;

                const worker = async () => {
                    while (!cancelled) {
                        const idx = cursor++;
                        if (idx >= chunks.length) break;
                        const chunk = chunks[idx];
                        try {
                            const res = await fetch('/api/translate', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ language: lang, texts: chunk }),
                                signal: controller.signal,
                            });
                            if (!res.ok) continue;
                            const json = await res.json();
                            const map = json?.translations || {};
                            let updated = false;
                            for (const [k, v] of Object.entries(map)) {
                                if (v && v !== k) {
                                    cache[k] = v;
                                    updated = true;
                                }
                            }
                            if (updated && !cancelled) {
                                saveLangCache(lang, cache);
                                applyCache();
                            }
                        } catch {
                            /* ignore single-chunk abort/error */
                        }
                    }
                };

                await Promise.all(
                    Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, () => worker())
                );
            } catch {
                /* aborted or offline — keep graceful fallback */
            } finally {
                runningPass = false;
                if (!cancelled && queuedRescan) {
                    queuedRescan = false;
                    runTranslationPass();
                } else if (!cancelled) {
                    setIsTranslating(false);
                }
            }
        };

        restoreOriginals();
        const startTimer = window.setTimeout(runTranslationPass, 90);

        let mutTimer = null;
        const mainEl = document.querySelector('main');
        let observer = null;
        if (mainEl && typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(() => {
                if (mutTimer) window.clearTimeout(mutTimer);
                mutTimer = window.setTimeout(() => {
                    if (!cancelled) runTranslationPass();
                }, 280);
            });
            observer.observe(mainEl, { childList: true, subtree: true });
        }

        return () => {
            cancelled = true;
            controller.abort();
            window.clearTimeout(startTimer);
            if (mutTimer) window.clearTimeout(mutTimer);
            observer?.disconnect();
        };
    }, [lang, hydrated, pathname]);

    const setLang = useCallback((nextCode) => {
        const normalized = normalizeLanguageCode(nextCode);
        setLangState((prev) => {
            if (prev !== normalized) {
                const meta = getLanguageMeta(normalized);
                showAppToast({
                    title: `${meta.nativeLabel} (${meta.name})`,
                    description: normalized === 'en' ? 'Restored original English' : getTranslation(normalized, 'translatingSite'),
                    tone: 'teal',
                    durationMs: 2200,
                });
            }
            return normalized;
        });
    }, []);

    const increaseFont = useCallback(() => {
        setA11y((prev) => ({ ...prev, fontScale: Math.min(130, prev.fontScale + 5) }));
    }, []);

    const decreaseFont = useCallback(() => {
        setA11y((prev) => ({ ...prev, fontScale: Math.max(85, prev.fontScale - 5) }));
    }, []);

    const resetFont = useCallback(() => {
        setA11y((prev) => ({ ...prev, fontScale: 100 }));
    }, []);

    const setContrast = useCallback((mode) => {
        if (!['normal', 'high', 'grayscale', 'invert'].includes(mode)) return;
        setA11y((prev) => ({ ...prev, contrast: mode }));
    }, []);

    const toggleA11yFlag = useCallback((flag) => {
        if (!['underlineLinks', 'readableSpacing', 'reduceMotion', 'focusBoost'].includes(flag)) return;
        setA11y((prev) => ({ ...prev, [flag]: !prev[flag] }));
    }, []);

    const resetAllA11y = useCallback(() => {
        setA11y(DEFAULT_A11Y);
    }, []);

    // Listen for live agentic language & accessibility actions from Ishan AI
    useEffect(() => {
        const onAgentAction = (event) => {
            const detail = event?.detail;
            if (!detail) return;
            if (detail.action === 'switch_language' && detail.languageCode) {
                setLang(detail.languageCode);
            } else if (detail.action === 'set_accessibility' && detail.accessibilitySetting) {
                const s = detail.accessibilitySetting;
                if (s === 'high_contrast') setContrast('high');
                else if (s === 'normal_contrast') setContrast('normal');
                else if (s === 'grayscale') setContrast('grayscale');
                else if (s === 'increase_font') increaseFont();
                else if (s === 'decrease_font') decreaseFont();
                else if (s === 'reset_font') resetFont();
                else if (s === 'readable_spacing') toggleA11yFlag('readableSpacing');
                else if (s === 'highlight_links') toggleA11yFlag('underlineLinks');
                else if (s === 'reduce_motion') toggleA11yFlag('reduceMotion');
                else if (s === 'reset_all') resetAllA11y();
                showAppToast({
                    title: 'Accessibility Updated',
                    description: 'Applied live by Ishan AI',
                    tone: 'teal',
                });
            }
        };
        window.addEventListener('ishan-agent-action', onAgentAction);
        return () => window.removeEventListener('ishan-agent-action', onAgentAction);
    }, [setLang, setContrast, increaseFont, decreaseFont, resetFont, toggleA11yFlag, resetAllA11y]);

    const langMeta = useMemo(() => getLanguageMeta(lang), [lang]);
    const t = useCallback((key) => getTranslation(lang, key), [lang]);

    const value = useMemo(
        () => ({
            lang,
            langMeta,
            setLang,
            t,
            isTranslating,
            a11y,
            increaseFont,
            decreaseFont,
            resetFont,
            setContrast,
            toggleA11yFlag,
            resetAllA11y,
        }),
        [
            lang,
            langMeta,
            setLang,
            t,
            isTranslating,
            a11y,
            increaseFont,
            decreaseFont,
            resetFont,
            setContrast,
            toggleA11yFlag,
            resetAllA11y,
        ]
    );

    return (
        <SitePreferencesContext.Provider value={value}>
            {children}
            {isTranslating && (
                <div
                    role="status"
                    aria-live="polite"
                    data-no-translate
                    data-translating="true"
                    className="fixed bottom-3 left-3 sm:bottom-4 sm:left-4 z-[85] inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0b1019]/95 border border-teal-500/40 text-xs font-medium text-teal-200 shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md"
                >
                    <Loader2 size={13} className="text-teal-400 animate-spin shrink-0" aria-hidden="true" />
                    <span>{t('translatingSite')}</span>
                </div>
            )}
        </SitePreferencesContext.Provider>
    );
}

export function useSitePreferences() {
    return useContext(SitePreferencesContext);
}
