'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Globe, Search } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';
import { useSitePreferences } from '@/context/site-preferences-context';

/**
 * Modern custom multilingual dropdown supporting English + 12 Indian languages
 * (Hindi, Marathi, Gujarati, Bengali, Kannada, Tamil, Telugu, Punjabi, Malayalam,
 * Oriya, Assamese, Urdu with RTL). Zero native <select>.
 */
export function LanguageSwitcher({ compact = false, align = 'right', className = '' }) {
    const { lang, langMeta, setLang, t } = useSitePreferences();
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
        <div ref={rootRef} className={`relative inline-flex ${className}`}>
            <button
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-controls={listboxId}
                aria-label={`${t('languageLabel')}: ${langMeta.displayLabel}`}
                onClick={handleToggle}
                onKeyDown={handleKeyDown}
                className={`inline-flex items-center gap-1.5 rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    compact
                        ? 'px-2 py-1 text-[11px] bg-white/[0.05] border-white/15 text-neutral-200 hover:border-teal-500/50 hover:text-white'
                        : 'px-2.5 sm:px-3 py-1.5 text-xs font-medium bg-white/[0.05] border-white/10 text-neutral-200 hover:border-teal-500/45 hover:text-white'
                } ${open ? 'border-teal-500/60 bg-teal-500/15 text-teal-200' : ''}`}
            >
                <Globe size={compact ? 12 : 14} className="text-teal-400 shrink-0" aria-hidden="true" />
                <span className={compact ? 'max-w-[54px] truncate' : 'hidden sm:inline max-w-[82px] truncate'}>
                    {langMeta.nativeLabel}
                </span>
                <ChevronDown
                    size={compact ? 11 : 12}
                    aria-hidden="true"
                    className={`text-neutral-400 shrink-0 transition-transform duration-150 ${open ? 'rotate-180 text-teal-300' : ''}`}
                />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
                        transition={{ duration: 0.14 }}
                        className={`absolute top-full ${alignCls} mt-2 z-[150] w-60 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-neutral-700/90 bg-[#0b0f17] p-2 shadow-[0_20px_54px_rgba(0,0,0,0.88)] ring-1 ring-white/5`}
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
                                className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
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
                                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors ${
                                                isSelected
                                                    ? 'bg-teal-500/15 text-teal-200 border border-teal-500/35 font-semibold'
                                                    : isHighlighted
                                                      ? 'bg-white/[0.06] text-neutral-100 border border-transparent'
                                                      : 'text-neutral-300 hover:bg-white/[0.05] border border-transparent'
                                            }`}
                                        >
                                            <span className="truncate">{item.displayLabel}</span>
                                            <span className="inline-flex items-center gap-1 shrink-0">
                                                {item.dir === 'rtl' && (
                                                    <span className="text-[9px] px-1 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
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
