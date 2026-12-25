'use client';

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { CustomSelect } from '@/components/ui/custom-select';
import { useSitePreferences } from '@/context/site-preferences-context';

/**
 * Modern Custom Pagination component combining:
 * - "Displaying X–Y of N records" status
 * - First / Prev / Smart Page Pills / Page Jump Input / Next / Last
 * - Modern CustomSelect page-size picker (zero native <select>)
 * Fully keyboard & screen-reader accessible (WCAG 2.1 AA) and responsive across all screens.
 */
export function CustomPagination({
    totalItems = 0,
    page = 1,
    pageSize = 10,
    pageSizeOptions = [6, 10, 20],
    allowAll = false,
    onPageChange,
    onPageSizeChange,
    ariaLabel = 'Pagination navigation',
    className = '',
}) {
    const { t } = useSitePreferences();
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

    const displayJumpValue = editingJump ? jumpInput : String(safePage);

    return (
        <nav
            aria-label={ariaLabel}
            className={`rounded-2xl border border-neutral-800/90 bg-[#0c1018]/90 px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3 ${className}`}
        >
            {/* Left: Displaying X–Y of N records + Page size selector */}
            <div className="flex flex-wrap items-center justify-between md:justify-start gap-2.5 text-xs text-neutral-400">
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
                    <div className="w-32 shrink-0">
                        <CustomSelect
                            ariaLabel={t('pgPerPage')}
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

            {/* Right: First | Prev | Page Pills | Page Jump | Next | Last */}
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-1.5">
                <button
                    type="button"
                    onClick={() => goTo(1)}
                    disabled={safePage <= 1}
                    aria-label={t('pgFirst')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/45 hover:text-teal-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronsLeft size={13} aria-hidden="true" />
                    <span className="hidden sm:inline">{t('pgFirst')}</span>
                </button>

                <button
                    type="button"
                    onClick={() => goTo(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label={t('pgPrev')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/45 hover:text-teal-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronLeft size={13} aria-hidden="true" />
                    <span className="hidden sm:inline">{t('pgPrev')}</span>
                </button>

                {/* Desktop/Tablet numbered pills */}
                <div className="hidden lg:flex items-center gap-1">
                    {pageNumbers.map((item) =>
                        typeof item === 'string' ? (
                            <span key={item} className="px-1.5 text-xs text-neutral-500" aria-hidden="true">
                                …
                            </span>
                        ) : (
                            <button
                                key={item}
                                type="button"
                                onClick={() => goTo(item)}
                                aria-current={item === safePage ? 'page' : undefined}
                                aria-label={`${t('pgPage')} ${item}`}
                                className={`min-w-[30px] h-8 px-2 rounded-xl text-xs font-semibold tabular-nums transition-colors border ${
                                    item === safePage
                                        ? 'bg-teal-500/20 border-teal-500/50 text-teal-200 shadow-sm'
                                        : 'bg-neutral-950/70 border-neutral-800/80 text-neutral-400 hover:text-neutral-100 hover:border-neutral-700'
                                }`}
                            >
                                {item}
                            </button>
                        )
                    )}
                </div>

                {/* Direct Page Jump Input (NSE-style "Page [ 1 ] of N") */}
                <form onSubmit={handleJumpSubmit} className="inline-flex items-center gap-1.5 px-1 text-xs text-neutral-400">
                    <span className="hidden sm:inline">{t('pgPage')}</span>
                    <input
                        type="number"
                        min={1}
                        max={totalPages}
                        inputMode="numeric"
                        aria-label={`${t('pgPage')} (1-${totalPages})`}
                        value={displayJumpValue}
                        onFocus={() => {
                            setJumpInput(String(safePage));
                            setEditingJump(true);
                        }}
                        onChange={(e) => setJumpInput(e.target.value)}
                        onBlur={() => {
                            goTo(parseInt(jumpInput, 10) || safePage);
                            setEditingJump(false);
                        }}
                        className="w-12 h-8 px-2 text-center rounded-xl bg-neutral-950 border border-neutral-800 text-xs font-semibold text-neutral-100 tabular-nums focus:outline-none focus:border-teal-500/60"
                    />
                    <span className="tabular-nums whitespace-nowrap">
                        {t('pgOf')} <strong className="text-neutral-200">{totalPages}</strong>
                    </span>
                </form>

                <button
                    type="button"
                    onClick={() => goTo(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label={t('pgNext')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/45 hover:text-teal-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                    <span className="hidden sm:inline">{t('pgNext')}</span>
                    <ChevronRight size={13} aria-hidden="true" />
                </button>

                <button
                    type="button"
                    onClick={() => goTo(totalPages)}
                    disabled={safePage >= totalPages}
                    aria-label={t('pgLast')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-neutral-800 bg-neutral-950/90 text-xs font-medium text-neutral-300 hover:border-teal-500/45 hover:text-teal-300 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                >
                    <span className="hidden sm:inline">{t('pgLast')}</span>
                    <ChevronsRight size={13} aria-hidden="true" />
                </button>
            </div>
        </nav>
    );
}
