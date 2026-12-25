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
 * Widened to w-80 so all controls render with zero label truncation, with smooth
 * spring entrance animations and zero sluggish layout reflows.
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
    const tapAnim = shouldReduceMotion ? undefined : { scale: 0.96 };

    return (
        <div ref={rootRef} data-no-translate className={`relative inline-flex ${className}`}>
            <motion.button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                aria-label={t('a11yLabel')}
                title={t('a11yLabel')}
                whileTap={tapAnim}
                onClick={() => setOpen((v) => !v)}
                className={`relative inline-flex items-center justify-center rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    compact ? 'w-7 h-7' : 'w-8 h-8'
                } ${
                    open || hasCustomA11y
                        ? 'bg-teal-500/20 border-teal-400/60 text-teal-300 shadow-[0_0_16px_rgba(20,184,166,0.25)]'
                        : 'bg-white/[0.05] border-white/10 text-neutral-200 hover:border-teal-500/50 hover:text-teal-300 hover:bg-teal-500/10'
                }`}
            >
                <Accessibility size={compact ? 14 : 16} aria-hidden="true" />
                {hasCustomA11y && (
                    <span
                        className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-teal-400 ring-2 ring-[#07090d]"
                        aria-hidden="true"
                    />
                )}
            </motion.button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        id={panelId}
                        role="dialog"
                        aria-label={t('a11yLabel')}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }}
                        className={`absolute top-full ${alignCls} mt-2.5 z-[160] w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-neutral-700/90 bg-[#0b0f17]/95 backdrop-blur-xl p-4 shadow-[0_24px_64px_rgba(0,0,0,0.92)] ring-1 ring-teal-500/15 space-y-4`}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-neutral-800">
                            <span className="inline-flex items-center gap-2 text-xs font-bold text-neutral-100">
                                <span className="w-6 h-6 rounded-lg bg-teal-500/15 border border-teal-500/35 flex items-center justify-center text-teal-400">
                                    <Accessibility size={13} aria-hidden="true" />
                                </span>
                                {t('a11yLabel')}
                            </span>
                            {hasCustomA11y && (
                                <motion.button
                                    type="button"
                                    whileTap={tapAnim}
                                    onClick={resetAllA11y}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[10.5px] text-rose-300 hover:bg-rose-500/20 font-medium transition-colors"
                                >
                                    <RotateCcw size={11} aria-hidden="true" />
                                    {t('a11yResetAll')}
                                </motion.button>
                            )}
                        </div>

                        {/* Font Size (GIGW A- / Reset / A+) */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-neutral-300 inline-flex items-center gap-1.5">
                                    <Type size={12} className="text-cyan-400" aria-hidden="true" />
                                    {t('a11yFontSize')}
                                </span>
                                <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-md bg-teal-500/10 border border-teal-500/25 text-teal-300 tabular-nums">
                                    {a11y.fontScale}%
                                </span>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t('a11yFontSize')}>
                                <motion.button
                                    type="button"
                                    whileTap={tapAnim}
                                    onClick={decreaseFont}
                                    disabled={a11y.fontScale <= 85}
                                    aria-label="Decrease font size"
                                    className="py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-200 hover:border-teal-500/50 hover:text-teal-300 hover:bg-teal-500/[0.06] disabled:opacity-40 transition-all"
                                >
                                    A-
                                </motion.button>
                                <motion.button
                                    type="button"
                                    whileTap={tapAnim}
                                    onClick={resetFont}
                                    aria-label="Reset font size"
                                    className={`py-2 rounded-xl border text-xs font-semibold transition-all ${
                                        a11y.fontScale === 100
                                            ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 border-teal-500/45 text-teal-200 shadow-[0_0_12px_rgba(20,184,166,0.16)]'
                                            : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                                    }`}
                                >
                                    {t('a11yReset')}
                                </motion.button>
                                <motion.button
                                    type="button"
                                    whileTap={tapAnim}
                                    onClick={increaseFont}
                                    disabled={a11y.fontScale >= 130}
                                    aria-label="Increase font size"
                                    className="py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-200 hover:border-teal-500/50 hover:text-teal-300 hover:bg-teal-500/[0.06] disabled:opacity-40 transition-all"
                                >
                                    A+
                                </motion.button>
                            </div>
                        </div>

                        {/* Contrast & Vision Modes */}
                        <div className="space-y-2">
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
                                    <motion.button
                                        key={opt.id}
                                        type="button"
                                        whileTap={tapAnim}
                                        aria-pressed={a11y.contrast === opt.id}
                                        onClick={() => setContrast(opt.id)}
                                        className={`px-3 py-2 rounded-xl border text-[11.5px] font-medium transition-all ${
                                            a11y.contrast === opt.id
                                                ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 border-teal-500/45 text-teal-200 font-semibold shadow-[0_0_12px_rgba(20,184,166,0.16)]'
                                                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:bg-white/[0.04]'
                                        }`}
                                    >
                                        {opt.label}
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Reading & Navigation Aids */}
                        <div className="space-y-2">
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
                                        <motion.button
                                            key={item.key}
                                            type="button"
                                            whileTap={tapAnim}
                                            aria-pressed={active}
                                            onClick={() => toggleA11yFlag(item.key)}
                                            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-[11px] font-medium transition-all text-left leading-tight ${
                                                active
                                                    ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 border-teal-500/45 text-teal-200 shadow-[0_0_12px_rgba(20,184,166,0.16)]'
                                                    : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:bg-white/[0.04]'
                                            }`}
                                        >
                                            <Icon size={13} className="shrink-0" aria-hidden="true" />
                                            <span>{item.label}</span>
                                        </motion.button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* GIGW 3.0 Screen Reader Access Link */}
                        <div className="pt-2.5 border-t border-neutral-800 flex items-center justify-between">
                            <Link
                                href="/accessibility-statement"
                                onClick={() => setOpen(false)}
                                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-teal-400 hover:text-teal-300 transition-colors"
                            >
                                <Volume2 size={13} aria-hidden="true" />
                                {t('a11yScreenReader')}
                            </Link>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.04] border border-neutral-800 text-neutral-400 font-mono">
                                WCAG 2.1 AA
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
