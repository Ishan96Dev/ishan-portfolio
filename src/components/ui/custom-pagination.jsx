'use client';

import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Minus, Plus } from 'lucide-react';
import { CustomSelect } from '@/components/ui/custom-select';
import { useSitePreferences } from '@/context/site-preferences-context';

/**
 * Modern Custom Pagination with tactile motion effects, active glow pill,
 * smart ellipsis, custom numeric stepper (zero native browser spin arrows),
 * and viewport-aware upward-flipping CustomSelect.
 */
export function CustomPagination({
    totalItems = 0,
    page = 1,
    pageSize = 10,
    pageSizeOptions = [6, 10, 20],
    allowAll = false,
    compact = false,
    onPageChange,
    onPageSizeChange,
    ariaLabel = 'Pagination navigation',
    className = '',
}) {
    const { t } = useSitePreferences();
    const shouldReduceMotion = useReducedMotion();
    const effectiveSize = pageSize === 'all' ? Math.max(1, totalItems) : Math.max(1, Number(pageSize) || 10);
    const totalPages = Math.max(1, Math.ceil(totalItems / effectiveSize));
    const safePage = Math.max(1, Math.min(totalPages, Number(page) || 1));

    const [jumpInput, setJumpInput] = useState(String(safePage));
    const [editingJump, setEditingJump] = useState(false);

    const startIdx = totalItems === 0 ? 0 : (safePage - 1) * effectiveSize + 1;
    const endIdx = Math.min(totalItems, safePage * effectiveSize);

    const pageNumbers = useMemo(() => {
        if (totalPages <= 5) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }
        const pages = [1];
        const left = Math.max(2, safePage - 1);
        const right = Math.min(totalPages - 1, safePage + 1);
        if (left > 2) pages.push('…l');
        for (let p = left; p <= right; p++) pages.push(p);
        if (right < totalPages - 1) pages.push('…r');
        pages.push(totalPages);
        return pages;
    }, [safePage, totalPages]);

    const sizeOptions = useMemo(() => {
        const opts = pageSizeOptions.map((n) => ({
            value: String(n),
            label: `${n} / ${t('pgPage').toLowerCase()}`,
        }));
        if (allowAll) {
            opts.push({ value: 'all', label: `${t('pgAll')} (${totalItems})` });
        }
        return opts;
    }, [pageSizeOptions, allowAll, totalItems, t]);

    if (totalItems === 0) return null;

    const goTo = (next) => {
        const clamped = Math.max(1, Math.min(totalPages, Number(next) || 1));
        setJumpInput(String(clamped));
        if (clamped !== safePage) {
            onPageChange?.(clamped);
        }
    };

    const handleJumpSubmit = (e) => {
        e.preventDefault();
        goTo(parseInt(jumpInput, 10) || safePage);
        setEditingJump(false);
    };

    const handleJumpKeyDown = (e) => {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            goTo(safePage + 1);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            goTo(safePage - 1);
        }
    };

    const displayJumpValue = editingJump ? jumpInput : String(safePage);
    const tapAnim = shouldReduceMotion ? undefined : { scale: 0.94 };

    return (
        <nav
            aria-label={ariaLabel}
            className={`rounded-2xl border border-neutral-800/90 bg-[#0c1018]/90 backdrop-blur-md ${
                compact
                    ? 'px-3.5 py-2.5 flex flex-col items-stretch gap-2.5'
                    : 'px-4 sm:px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3'
            } shadow-[0_8px_30px_rgba(0,0,0,0.35)] ${className}`}
        >
            {/* Left: Displaying X–Y of N records + Auto-flipping Page Size Select */}
            <div
                className={`flex flex-wrap items-center ${
                    compact ? 'justify-between' : 'justify-between md:justify-start'
                } gap-3 text-xs text-neutral-400`}
            >
                <p className="tabular-nums">
                    {t('pgDisplaying')}{' '}
                    <strong className="text-neutral-100">
                        {startIdx}–{endIdx}
                    </strong>{' '}
                    {t('pgOf')}{' '}
                    <strong className="text-neutral-100">{totalItems.toLocaleString()}</strong>{' '}
                    {t('pgRecords')}
                </p>

                {onPageSizeChange && (
                    <div className={compact ? 'w-32 shrink-0' : 'w-36 shrink-0'}>
                        <CustomSelect
                            ariaLabel={t('pgPerPage')}
                            placement="auto"
                            value={String(pageSize)}
                            onChange={(val) => {
                                onPageSizeChange(val === 'all' ? 'all' : Number(val));
                                onPageChange?.(1);
                            }}
                            options={sizeOptions}
                        />
                    </div>
                )}
            </div>

            {/* Right: First | Prev | Page Pills | Modern Custom Numeric Stepper | Next | Last */}
            <div
                className={`flex flex-wrap items-center ${
                    compact ? 'justify-between' : 'justify-center md:justify-end'
                } gap-1.5`}
            >
                <motion.button
                    type="button"
                    whileTap={safePage > 1 ? tapAnim : undefined}
                    onClick={() => goTo(1)}
                    disabled={safePage <= 1}
                    aria-label={t('pgFirst')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/50 hover:text-teal-300 hover:bg-teal-500/[0.06] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronsLeft size={13} aria-hidden="true" />
                    {!compact && <span className="hidden sm:inline">{t('pgFirst')}</span>}
                </motion.button>

                <motion.button
                    type="button"
                    whileTap={safePage > 1 ? tapAnim : undefined}
                    onClick={() => goTo(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label={t('pgPrev')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/50 hover:text-teal-300 hover:bg-teal-500/[0.06] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronLeft size={13} aria-hidden="true" />
                    {!compact && <span className="hidden sm:inline">{t('pgPrev')}</span>}
                </motion.button>

                {/* Numbered pills */}
                {!compact && (
                <div className="hidden lg:flex items-center gap-1">
                    {pageNumbers.map((item) =>
                        typeof item === 'string' ? (
                            <span key={item} className="px-1.5 text-xs text-neutral-500" aria-hidden="true">
                                …
                            </span>
                        ) : (
                            <motion.button
                                key={item}
                                type="button"
                                whileTap={tapAnim}
                                onClick={() => goTo(item)}
                                aria-current={item === safePage ? 'page' : undefined}
                                aria-label={`${t('pgPage')} ${item}`}
                                className={`min-w-[32px] h-8 px-2 rounded-xl text-xs font-semibold tabular-nums transition-all border ${
                                    item === safePage
                                        ? 'bg-gradient-to-br from-teal-500/25 to-cyan-500/15 border-teal-400/60 text-teal-200 shadow-[0_0_14px_rgba(20,184,166,0.22)]'
                                        : 'bg-neutral-950/70 border-neutral-800/80 text-neutral-400 hover:text-neutral-100 hover:border-neutral-700 hover:bg-white/[0.04]'
                                }`}
                            >
                                {item}
                            </motion.button>
                        )
                    )}
                </div>
                )}

                {/* Modern Custom Numeric Stepper (Zero native browser up/down arrows!) */}
                <form
                    onSubmit={handleJumpSubmit}
                    className="inline-flex items-center gap-1.5 px-1 text-xs text-neutral-400"
                >
                    <span className="hidden sm:inline">{t('pgPage')}</span>
                    <div className="inline-flex items-center h-8 rounded-xl bg-neutral-950/95 border border-neutral-800 focus-within:border-teal-500/60 focus-within:ring-1 focus-within:ring-teal-500/25 transition-all overflow-hidden shadow-inner">
                        <motion.button
                            type="button"
                            whileTap={safePage > 1 ? { scale: 0.88 } : undefined}
                            onClick={() => goTo(safePage - 1)}
                            disabled={safePage <= 1}
                            aria-label={`Decrease ${t('pgPage').toLowerCase()}`}
                            className="h-full w-6 flex items-center justify-center text-neutral-400 hover:text-teal-300 hover:bg-teal-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors border-r border-neutral-800/80"
                        >
                            <Minus size={11} aria-hidden="true" />
                        </motion.button>
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            autoComplete="off"
                            aria-label={`${t('pgPage')} (1-${totalPages})`}
                            value={displayJumpValue}
                            onFocus={() => {
                                setJumpInput(String(safePage));
                                setEditingJump(true);
                            }}
                            onChange={(e) => setJumpInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                            onKeyDown={handleJumpKeyDown}
                            onBlur={() => {
                                goTo(parseInt(jumpInput, 10) || safePage);
                                setEditingJump(false);
                            }}
                            className="w-9 h-full bg-transparent text-center text-xs font-semibold text-neutral-100 tabular-nums focus:outline-none selection:bg-teal-500/30"
                        />
                        <motion.button
                            type="button"
                            whileTap={safePage < totalPages ? { scale: 0.88 } : undefined}
                            onClick={() => goTo(safePage + 1)}
                            disabled={safePage >= totalPages}
                            aria-label={`Increase ${t('pgPage').toLowerCase()}`}
                            className="h-full w-6 flex items-center justify-center text-neutral-400 hover:text-teal-300 hover:bg-teal-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors border-l border-neutral-800/80"
                        >
                            <Plus size={11} aria-hidden="true" />
                        </motion.button>
                    </div>
                    <span className="tabular-nums whitespace-nowrap">
                        {t('pgOf')} <strong className="text-neutral-200">{totalPages}</strong>
                    </span>
                </form>

                <motion.button
                    type="button"
                    whileTap={safePage < totalPages ? tapAnim : undefined}
                    onClick={() => goTo(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label={t('pgNext')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/50 hover:text-teal-300 hover:bg-teal-500/[0.06] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
                >
                    {!compact && <span className="hidden sm:inline">{t('pgNext')}</span>}
                    <ChevronRight size={13} aria-hidden="true" />
                </motion.button>

                <motion.button
                    type="button"
                    whileTap={safePage < totalPages ? tapAnim : undefined}
                    onClick={() => goTo(totalPages)}
                    disabled={safePage >= totalPages}
                    aria-label={t('pgLast')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/50 hover:text-teal-300 hover:bg-teal-500/[0.06] disabled:opacity-35 disabled:cursor-not-allowed transition-all"
                >
                    {!compact && <span className="hidden sm:inline">{t('pgLast')}</span>}
                    <ChevronsRight size={13} aria-hidden="true" />
                </motion.button>
            </div>
        </nav>
    );
}
