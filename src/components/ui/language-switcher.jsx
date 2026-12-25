'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Globe, Loader2, Search } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';
import { useSitePreferences } from '@/context/site-preferences-context';

/**
 * Modern custom multilingual dropdown supporting English + 12 Indian languages
 * with smooth Framer Motion spring transitions, glassmorphic backdrop, and live search.
 */
export function LanguageSwitcher({ compact = false, align = 'right', className = '' }) {
    const { lang, langMeta, setLang, t, isTranslating } = useSitePreferences();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [highlightIdx, setHighlightIdx] = useState(0);
    const rootRef = useRef(null);
    const searchInputRef = useRef(null);
    const listboxId = useId();
    const shouldReduceMotion = useReducedMotion();

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return SUPPORTED_LANGUAGES;
        return SUPPORTED_LANGUAGES.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                item.nativeLabel.toLowerCase().includes(q) ||
                item.code.toLowerCase().includes(q)
        );
    }, [search]);

    useEffect(() => {
        if (!open) return;
        const onClickOutside = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const onEsc = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onClickOutside);
        document.addEventListener('keydown', onEsc);
        return () => {
            document.removeEventListener('mousedown', onClickOutside);
            document.removeEventListener('keydown', onEsc);
        };
    }, [open]);

    const handleToggle = () => {
        setOpen((prev) => {
            const next = !prev;
            if (next) {
                setSearch('');
                const idx = SUPPORTED_LANGUAGES.findIndex((l) => l.code === lang);
                setHighlightIdx(idx >= 0 ? idx : 0);
            }
            return next;
        });
    };

    const handleSelect = (code) => {
        setLang(code);
        setOpen(false);
    };

    const handleKeyDown = (e) => {
        if (!open) {
            if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggle();
            }
            return;
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const pick = filtered[highlightIdx];
            if (pick) handleSelect(pick.code);
        } else if (e.key === 'Escape') {
            setOpen(false);
        }
    };

    const alignCls = align === 'left' ? 'left-0' : 'right-0';

    return (
        <div ref={rootRef} data-no-translate className={`relative inline-flex ${className}`}>
            <motion.button
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-controls={listboxId}
                aria-label={`${t('languageLabel')}: ${langMeta.displayLabel}`}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                onClick={handleToggle}
                onKeyDown={handleKeyDown}
                className={`inline-flex items-center gap-1.5 rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    compact
                        ? 'px-2.5 py-1 text-[11px] bg-white/[0.05] border-white/15 text-neutral-200 hover:border-teal-500/50 hover:text-white'
                        : 'px-2.5 sm:px-3 py-1.5 text-xs font-medium bg-white/[0.05] border-white/10 text-neutral-200 hover:border-teal-500/50 hover:text-white hover:bg-teal-500/10'
                } ${open ? 'border-teal-400/60 bg-teal-500/15 text-teal-200 shadow-[0_0_16px_rgba(20,184,166,0.2)]' : ''}`}
            >
                {isTranslating ? (
                    <Loader2 size={compact ? 12 : 14} className="text-teal-400 shrink-0 animate-spin" aria-hidden="true" />
                ) : (
                    <Globe size={compact ? 12 : 14} className="text-teal-400 shrink-0" aria-hidden="true" />
                )}
                <span className={compact ? 'max-w-[58px] truncate leading-none' : 'hidden sm:inline max-w-[86px] truncate leading-none'}>
                    {langMeta.nativeLabel}
                </span>
                <ChevronDown
                    size={compact ? 11 : 12}
                    aria-hidden="true"
                    className={`text-neutral-400 shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-teal-300' : ''}`}
                />
            </motion.button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }}
                        className={`absolute top-full ${alignCls} mt-2.5 z-[160] w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-neutral-700/90 bg-[#0b0f17]/95 backdrop-blur-xl p-2 shadow-[0_24px_60px_rgba(0,0,0,0.9)] ring-1 ring-teal-500/15`}
                    >
                        <div className="relative mb-1.5">
                            <Search
                                size={12}
                                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500"
                                aria-hidden="true"
                            />
                            <input
                                ref={searchInputRef}
                                type="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setHighlightIdx(0);
                                }}
                                onKeyDown={handleKeyDown}
                                placeholder={t('searchLanguage')}
                                aria-label={t('searchLanguage')}
                                className="w-full pl-7 pr-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                            />
                        </div>

                        <ul
                            id={listboxId}
                            role="listbox"
                            aria-label={t('languageLabel')}
                            className="max-h-64 overflow-y-auto chatbot-scroll space-y-0.5 pr-0.5"
                        >
                            {filtered.map((item, idx) => {
                                const isSelected = item.code === lang;
                                const isHighlighted = idx === highlightIdx;
                                return (
                                    <li key={item.code} role="option" aria-selected={isSelected}>
                                        <button
                                            type="button"
                                            dir={item.dir}
                                            onMouseEnter={() => setHighlightIdx(idx)}
                                            onClick={() => handleSelect(item.code)}
                                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs transition-all duration-150 ${
                                                isSelected
                                                    ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 text-teal-200 border border-teal-500/35 font-semibold'
                                                    : isHighlighted
                                                      ? 'bg-white/[0.07] text-neutral-100 border border-white/[0.06] translate-x-0.5'
                                                      : 'text-neutral-300 hover:bg-white/[0.05] border border-transparent'
                                            }`}
                                        >
                                            <span className="truncate">{item.displayLabel}</span>
                                            <span className="inline-flex items-center gap-1 shrink-0">
                                                {item.dir === 'rtl' && (
                                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/20 border border-purple-500/30 text-purple-300 font-mono">
                                                        RTL
                                                    </span>
                                                )}
                                                {isSelected && <Check size={13} className="text-teal-400" aria-hidden="true" />}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
