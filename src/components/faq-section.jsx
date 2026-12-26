'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
    ChevronDown,
    Download,
    HelpCircle,
    Loader2,
    Search,
    Sparkles,
    X,
    ArrowUpRight,
} from 'lucide-react';
import { FAQ_CATEGORIES, getDynamicFaqs } from '@/lib/faq-data';
import { useSitePreferences } from '@/context/site-preferences-context';

const FAQ_TR_CACHE_PREFIX = 'ishan_faq_tr_v2_';

const CAT_LABEL_KEYS = {
    all: 'faqCatAll',
    career: 'faqCatCareer',
    ai: 'faqCatAi',
    projects: 'faqCatProjects',
    hiring: 'faqCatHiring',
};

function readFaqTrCache(lang) {
    if (typeof window === 'undefined' || lang === 'en') return {};
    try {
        const raw = window.localStorage.getItem(`${FAQ_TR_CACHE_PREFIX}${lang}`);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function saveFaqTrCache(lang, map) {
    if (typeof window === 'undefined' || lang === 'en') return;
    try {
        window.localStorage.setItem(`${FAQ_TR_CACHE_PREFIX}${lang}`, JSON.stringify(map));
    } catch {
        /* ignore storage quota */
    }
}

function chunkTexts(items, maxItems = 8, maxChars = 1100) {
    const chunks = [];
    let cur = [];
    let chars = 0;
    for (const item of items) {
        if (cur.length > 0 && (cur.length >= maxItems || chars + item.length > maxChars)) {
            chunks.push(cur);
            cur = [];
            chars = 0;
        }
        cur.push(item);
        chars += item.length;
    }
    if (cur.length > 0) chunks.push(cur);
    return chunks;
}

export function FaqSection() {
    const shouldReduceMotion = useReducedMotion();
    const { lang, t } = useSitePreferences();

    const allFaqs = useMemo(() => getDynamicFaqs(), []);
    const [activeCategory, setActiveCategory] = useState('all');
    const [query, setQuery] = useState('');
    const [openId, setOpenId] = useState(() => allFaqs[0]?.id || '');
    const [highlightedId, setHighlightedId] = useState('');
    const [trMap, setTrMap] = useState({});
    const [translatingFaqs, setTranslatingFaqs] = useState(false);

    // Direct React-state translation for ALL 12 FAQ questions, answers & tags in priority parallel batches.
    // Prevents accordion collapse/expand from reverting to English and makes FAQ translation instantaneous.
    useEffect(() => {
        if (lang === 'en') {
            setTrMap({});
            setTranslatingFaqs(false);
            return;
        }

        let cancelled = false;
        const controller = new AbortController();

        const cached = readFaqTrCache(lang);
        setTrMap({ ...cached });

        // Collect all FAQ strings in priority order: open FAQ first, then all questions, tags, and remaining answers
        const ordered = [];
        const seen = new Set();
        const pushStr = (s) => {
            const clean = String(s || '').trim();
            if (!clean || seen.has(clean)) return;
            seen.add(clean);
            ordered.push(clean);
        };

        const firstFaq = allFaqs[0];
        if (firstFaq) {
            pushStr(firstFaq.question);
            pushStr(firstFaq.answer);
            firstFaq.tags.forEach(pushStr);
        }
        for (const f of allFaqs) pushStr(f.question);
        for (const f of allFaqs) f.tags.forEach(pushStr);
        for (const f of allFaqs) pushStr(f.answer);

        const missing = ordered.filter((s) => !cached[s]);
        if (missing.length === 0) {
            setTranslatingFaqs(false);
            return;
        }

        setTranslatingFaqs(true);
        const batches = chunkTexts(missing, 8, 1100);
        const working = { ...cached };
        let cursor = 0;

        const runWorker = async () => {
            while (!cancelled) {
                const idx = cursor++;
                if (idx >= batches.length) break;
                const batch = batches[idx];
                try {
                    const res = await fetch('/api/translate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ language: lang, texts: batch }),
                        signal: controller.signal,
                    });
                    if (!res.ok) continue;
                    const json = await res.json();
                    const map = json?.translations || {};
                    let changed = false;
                    for (const [k, v] of Object.entries(map)) {
                        if (v && v !== k) {
                            working[k] = v;
                            changed = true;
                        }
                    }
                    if (changed && !cancelled) {
                        saveFaqTrCache(lang, working);
                        setTrMap({ ...working });
                    }
                } catch {
                    /* ignore abort or single-batch error */
                }
            }
        };

        Promise.all(Array.from({ length: Math.min(4, batches.length) }, () => runWorker())).finally(() => {
            if (!cancelled) setTranslatingFaqs(false);
        });

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [lang, allFaqs]);

    const localizedFaqs = useMemo(() => {
        if (lang === 'en') return allFaqs;
        return allFaqs.map((item) => ({
            ...item,
            displayQuestion: trMap[item.question] || item.question,
            displayAnswer: trMap[item.answer] || item.answer,
            displayTags: item.tags.map((tg) => trMap[tg] || tg),
        }));
    }, [allFaqs, lang, trMap]);

    const filteredFaqs = useMemo(() => {
        const q = query.trim().toLowerCase();
        return localizedFaqs.filter((item) => {
            if (activeCategory !== 'all' && item.category !== activeCategory) return false;
            if (!q) return true;
            const dQ = item.displayQuestion || item.question;
            const dA = item.displayAnswer || item.answer;
            const dT = (item.displayTags || item.tags).join(' ');
            const hay = `${item.question} ${item.answer} ${item.tags.join(' ')} ${dQ} ${dA} ${dT}`.toLowerCase();
            return hay.includes(q);
        });
    }, [localizedFaqs, activeCategory, query]);

    // Listen for live agentic actions from Ishan AI (e.g., open_faq)
    useEffect(() => {
        const onAgentAction = (event) => {
            const detail = event?.detail;
            if (!detail || detail.action !== 'open_faq') return;
            const targetId = detail.faqId;
            const targetCategory = detail.category;
            const targetQuery = detail.query;

            if (targetCategory && FAQ_CATEGORIES.some((c) => c.id === targetCategory)) {
                setActiveCategory(targetCategory);
            } else {
                setActiveCategory('all');
            }
            if (typeof targetQuery === 'string' && !targetId) {
                setQuery(targetQuery);
            } else {
                setQuery('');
            }

            const matched =
                allFaqs.find((f) => f.id === targetId) ||
                allFaqs.find((f) =>
                    targetQuery
                        ? `${f.question} ${f.answer} ${f.tags.join(' ')}`
                              .toLowerCase()
                              .includes(String(targetQuery).toLowerCase())
                        : false
                );

            if (matched) {
                setOpenId(matched.id);
                setHighlightedId(matched.id);
                setTimeout(() => setHighlightedId(''), 3200);
            }

            const el = document.getElementById('faq');
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        };

        window.addEventListener('ishan-agent-action', onAgentAction);
        return () => window.removeEventListener('ishan-agent-action', onAgentAction);
    }, [allFaqs]);

    // Dynamic FAQPage JSON-LD structured data for search engines
    const faqJsonLd = useMemo(
        () => ({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: allFaqs.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: item.answer,
                },
            })),
        }),
        [allFaqs]
    );

    const triggerAskAi = (prompt) => {
        if (typeof window === 'undefined') return;
        window.dispatchEvent(
            new CustomEvent('ishan-ask-ai', {
                detail: { prompt },
            })
        );
    };

    return (
        <section
            id="faq"
            data-no-translate
            aria-labelledby="faq-heading"
            className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative bg-neutral-950/90 overflow-hidden border-t border-white/[0.06]"
        >
            {/* Dynamic FAQPage SEO Structured Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
            />

            {/* Subtle background grid & glow */}
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808010_1px,transparent_1px),linear-gradient(to_bottom,#80808010_1px,transparent_1px)] bg-[size:28px_28px] opacity-50" />
                <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[520px] h-56 bg-teal-500/[0.06] rounded-full blur-[110px]" />
            </div>

            <div className="container mx-auto max-w-4xl relative z-10">
                {/* Section Heading */}
                <motion.div
                    initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                    className="text-center space-y-3 mb-10"
                >
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/25 text-xs font-semibold text-teal-300">
                        {translatingFaqs ? (
                            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                        ) : (
                            <HelpCircle size={13} aria-hidden="true" />
                        )}
                        <span>{translatingFaqs ? t('faqTranslating') : t('faqBadge')}</span>
                    </div>
                    <h2
                        id="faq-heading"
                        className="text-3xl md:text-5xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-neutral-100 to-neutral-400"
                    >
                        {t('faqHeading')}
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
                        {t('faqSub')}
                    </p>
                </motion.div>

                {/* Live Search & Category Filter Controls */}
                <div className="space-y-4 mb-8">
                    <div className="relative">
                        <Search
                            size={15}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t('faqSearchPlaceholder')}
                            aria-label={t('faqSearchPlaceholder')}
                            className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#0b1019]/90 border border-neutral-800 hover:border-neutral-700 focus:border-teal-500/60 focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-sm text-neutral-100 placeholder:text-neutral-500 transition-all"
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                aria-label="Clear FAQ search"
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-neutral-400 hover:text-neutral-100 hover:bg-white/10 transition-colors"
                            >
                                <X size={14} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div
                        className="flex flex-wrap items-center justify-center gap-1.5"
                        role="tablist"
                        aria-label={t('faqHeading')}
                    >
                        {FAQ_CATEGORIES.map((cat) => {
                            const isActive = activeCategory === cat.id;
                            const count =
                                cat.id === 'all'
                                    ? allFaqs.length
                                    : allFaqs.filter((f) => f.category === cat.id).length;
                            const catLabel = t(CAT_LABEL_KEYS[cat.id] || 'faqCatAll');
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setActiveCategory(cat.id)}
                                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                                        isActive
                                            ? 'border-teal-500/50 text-teal-200'
                                            : 'bg-neutral-900/70 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                                    }`}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId="faq-active-tab"
                                            transition={
                                                shouldReduceMotion
                                                    ? { duration: 0 }
                                                    : { type: 'spring', stiffness: 420, damping: 32 }
                                            }
                                            className="absolute inset-0 rounded-full bg-teal-500/15 -z-10"
                                            aria-hidden="true"
                                        />
                                    )}
                                    <span>
                                        {catLabel}{' '}
                                        <span className="opacity-70 font-mono text-[11px]">({count})</span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Dynamic Accordion List */}
                {filteredFaqs.length === 0 ? (
                    <div className="rounded-2xl border border-neutral-800 bg-[#0b1019]/80 p-8 text-center space-y-3">
                        <p className="text-sm text-neutral-300">
                            {t('faqNoMatch')} &ldquo;{query}&rdquo;
                        </p>
                        <button
                            type="button"
                            onClick={() => triggerAskAi(query)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 text-neutral-950 font-semibold text-xs hover:brightness-110 transition-all"
                        >
                            <Sparkles size={13} aria-hidden="true" />
                            <span>{t('faqAskDirect')}</span>
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filteredFaqs.map((item) => {
                            const isOpen = openId === item.id;
                            const isHighlighted = highlightedId === item.id;
                            const panelId = `faq-panel-${item.id}`;
                            const btnId = `faq-btn-${item.id}`;
                            const questionText = item.displayQuestion || item.question;
                            const answerText = item.displayAnswer || item.answer;
                            const tagsList = item.displayTags || item.tags;

                            return (
                                <div
                                    key={item.id}
                                    className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                                        isHighlighted
                                            ? 'bg-teal-500/[0.08] border-teal-400/70 shadow-[0_0_28px_rgba(20,184,166,0.22)]'
                                            : isOpen
                                                ? 'bg-[#0c121d]/95 border-teal-500/40 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
                                                : 'bg-[#090d15]/85 border-neutral-800/90 hover:border-neutral-700'
                                    }`}
                                >
                                    <h3 className="m-0">
                                        <button
                                            id={btnId}
                                            type="button"
                                            aria-expanded={isOpen}
                                            aria-controls={panelId}
                                            onClick={() => setOpenId(isOpen ? '' : item.id)}
                                            className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-400"
                                        >
                                            <span className="text-sm sm:text-[15px] font-semibold text-neutral-100 leading-snug">
                                                {questionText}
                                            </span>
                                            <ChevronDown
                                                size={17}
                                                aria-hidden="true"
                                                className={`shrink-0 text-teal-400 transition-transform duration-200 ${
                                                    isOpen ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </button>
                                    </h3>

                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                id={panelId}
                                                role="region"
                                                aria-labelledby={btnId}
                                                initial={shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                                transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: 'easeOut' }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-5 pb-5 pt-1 border-t border-neutral-800/70 space-y-3.5">
                                                    <p className="text-sm text-neutral-300 leading-relaxed pt-2">
                                                        {answerText}
                                                    </p>

                                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {tagsList.map((tag, ti) => (
                                                                <span
                                                                    key={`${item.id}-tag-${ti}`}
                                                                    className="text-[11px] px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300/90 font-medium"
                                                                >
                                                                    {tag}
                                                                </span>
                                                            ))}
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {item.resumeAction && (
                                                                <a
                                                                    href="/Ishan_Chakraborty_Resume.pdf"
                                                                    download="Ishan_Chakraborty_Resume.pdf"
                                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25 text-xs font-medium transition-colors"
                                                                >
                                                                    <Download size={12} aria-hidden="true" />
                                                                    <span>{t('downloadResume')}</span>
                                                                </a>
                                                            )}
                                                            {item.sectionLink && (
                                                                <a
                                                                    href={`#${item.sectionLink}`}
                                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.04] border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white text-xs font-medium transition-colors"
                                                                >
                                                                    <span>{t('faqViewSection')}</span>
                                                                    <ArrowUpRight size={12} aria-hidden="true" />
                                                                </a>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => triggerAskAi(questionText)}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-200 hover:bg-teal-500/25 text-xs font-semibold transition-colors"
                                                            >
                                                                <Sparkles size={12} aria-hidden="true" />
                                                                <span>{t('faqAskAi')}</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}
