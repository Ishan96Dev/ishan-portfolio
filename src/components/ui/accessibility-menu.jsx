'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
    Accessibility,
    Contrast,
    Eye,
    Focus,
    Link2,
    PauseCircle,
    RotateCcw,
    Sparkles,
    Type,
    Volume2,
} from 'lucide-react';
import { useSitePreferences } from '@/context/site-preferences-context';

/**
 * GIGW 3.0 & WCAG 2.1 AA+ Accessibility Utility Dropdown.
 * Provides live Font Size scaling (A- / Reset / A+), High Contrast / Grayscale / Invert,
 * Link Highlighting, Readable Spacing, Pause Animations, Strong Focus Ring, and
 * direct Screen Reader Access documentation link.
 */
export function AccessibilityMenu({ compact = false, align = 'right', className = '' }) {
    const {
        t,
        a11y,
        increaseFont,
        decreaseFont,
        resetFont,
        setContrast,
        toggleA11yFlag,
        resetAllA11y,
    } = useSitePreferences();
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const panelId = useId();
    const shouldReduceMotion = useReducedMotion();

    const hasCustomA11y =
        a11y.fontScale !== 100 ||
        a11y.contrast !== 'normal' ||
        a11y.underlineLinks ||
        a11y.readableSpacing ||
        a11y.reduceMotion ||
        a11y.focusBoost;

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

    const alignCls = align === 'left' ? 'left-0' : 'right-0';

    return (
        <div ref={rootRef} className={`relative inline-flex ${className}`}>
            <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                aria-label={t('a11yLabel')}
                title={t('a11yLabel')}
                onClick={() => setOpen((v) => !v)}
                className={`relative inline-flex items-center justify-center rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    compact ? 'w-7 h-7' : 'w-8 h-8'
                } ${
                    open || hasCustomA11y
                        ? 'bg-teal-500/20 border-teal-500/50 text-teal-300'
                        : 'bg-white/[0.05] border-white/10 text-neutral-200 hover:border-teal-500/45 hover:text-teal-300'
                }`}
            >
                <Accessibility size={compact ? 14 : 16} aria-hidden="true" />
                {hasCustomA11y && (
                    <span
                        className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-teal-400 ring-2 ring-[#07090d]"
                        aria-hidden="true"
                    />
                )}
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        id={panelId}
                        role="dialog"
                        aria-label={t('a11yLabel')}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
                        transition={{ duration: 0.14 }}
                        className={`absolute top-full ${alignCls} mt-2 z-[150] w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-neutral-700/90 bg-[#0b0f17] p-3.5 shadow-[0_22px_60px_rgba(0,0,0,0.9)] ring-1 ring-white/5 space-y-3.5`}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-100">
                                <Accessibility size={14} className="text-teal-400" aria-hidden="true" />
                                {t('a11yLabel')}
                            </span>
                            {hasCustomA11y && (
                                <button
                                    type="button"
                                    onClick={resetAllA11y}
                                    className="inline-flex items-center gap-1 text-[10.5px] text-rose-300 hover:text-rose-200 font-medium"
                                >
                                    <RotateCcw size={11} aria-hidden="true" />
                                    {t('a11yResetAll')}
                                </button>
                            )}
                        </div>

                        {/* Font Size (GIGW A+ / Reset / A-) */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-neutral-300 inline-flex items-center gap-1.5">
                                    <Type size={12} className="text-cyan-400" aria-hidden="true" />
                                    {t('a11yFontSize')}
                                </span>
                                <span className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-teal-300 tabular-nums">
                                    {a11y.fontScale}%
                                </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t('a11yFontSize')}>
                                <button
                                    type="button"
                                    onClick={decreaseFont}
                                    disabled={a11y.fontScale <= 85}
                                    aria-label="Decrease font size"
                                    className="py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-200 hover:border-teal-500/50 hover:text-teal-300 disabled:opacity-40 transition-colors"
                                >
                                    A-
                                </button>
                                <button
                                    type="button"
                                    onClick={resetFont}
                                    aria-label="Reset font size"
                                    className={`py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                                        a11y.fontScale === 100
                                            ? 'bg-teal-500/15 border-teal-500/40 text-teal-300'
                                            : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                                    }`}
                                >
                                    {t('a11yReset')}
                                </button>
                                <button
                                    type="button"
                                    onClick={increaseFont}
                                    disabled={a11y.fontScale >= 130}
                                    aria-label="Increase font size"
                                    className="py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-200 hover:border-teal-500/50 hover:text-teal-300 disabled:opacity-40 transition-colors"
                                >
                                    A+
                                </button>
                            </div>
                        </div>

                        {/* Contrast & Vision Modes */}
                        <div className="space-y-1.5">
                            <span className="font-semibold text-[11px] text-neutral-300 inline-flex items-center gap-1.5">
                                <Contrast size={12} className="text-amber-400" aria-hidden="true" />
                                {t('a11yContrast')}
                            </span>
                            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={t('a11yContrast')}>
                                {[
                                    { id: 'normal', label: t('a11yNormal') },
                                    { id: 'high', label: t('a11yHighContrast') },
                                    { id: 'grayscale', label: t('a11yGrayscale') },
                                    { id: 'invert', label: t('a11yInvert') },
                                ].map((opt) => (
                                    <button
                                        key={opt.id}
                                        type="button"
                                        aria-pressed={a11y.contrast === opt.id}
                                        onClick={() => setContrast(opt.id)}
                                        className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-colors truncate ${
                                            a11y.contrast === opt.id
                                                ? 'bg-teal-500/15 border-teal-500/45 text-teal-200 font-semibold'
                                                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Reading & Navigation Aids */}
                        <div className="space-y-1.5">
                            <span className="font-semibold text-[11px] text-neutral-300 inline-flex items-center gap-1.5">
                                <Eye size={12} className="text-purple-400" aria-hidden="true" />
                                {t('a11yReadingAids')}
                            </span>
                            <div className="grid grid-cols-2 gap-1.5">
                                {[
                                    { key: 'underlineLinks', label: t('a11yUnderlineLinks'), icon: Link2 },
                                    { key: 'readableSpacing', label: t('a11yReadableSpacing'), icon: Sparkles },
                                    { key: 'reduceMotion', label: t('a11yReduceMotion'), icon: PauseCircle },
                                    { key: 'focusBoost', label: t('a11yFocusBoost'), icon: Focus },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    const active = Boolean(a11y[item.key]);
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => toggleA11yFlag(item.key)}
                                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition-colors text-left ${
                                                active
                                                    ? 'bg-teal-500/15 border-teal-500/45 text-teal-200'
                                                    : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                                            }`}
                                        >
                                            <Icon size={12} className="shrink-0" aria-hidden="true" />
                                            <span className="truncate">{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* GIGW 3.0 Screen Reader Access Link */}
                        <div className="pt-2 border-t border-neutral-800 flex items-center justify-between">
                            <Link
                                href="/accessibility-statement"
                                onClick={() => setOpen(false)}
                                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-400 hover:text-teal-300 transition-colors"
                            >
                                <Volume2 size={12} aria-hidden="true" />
                                {t('a11yScreenReader')}
                            </Link>
                            <span className="text-[10px] text-neutral-500 font-mono">WCAG 2.1 AA</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
