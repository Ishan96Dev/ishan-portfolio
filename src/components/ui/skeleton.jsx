'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Base Shimmering Glassmorphic Skeleton block with dark teal/cyan wave sweep.
 * Respects OS reduced-motion and GIGW `.a11y-reduce-motion` automatically via CSS.
 */
export function Skeleton({ className = '' }) {
    return <div aria-hidden="true" className={cn('skeleton-glass rounded-xl', className)} />;
}

/**
 * Full-page Portfolio Loading Skeleton (used in app/loading.jsx)
 */
export function PortfolioPageSkeleton() {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading portfolio"
            className="min-h-screen bg-[#07090d] text-neutral-100 px-4 sm:px-6 lg:px-12 pt-6 pb-16"
        >
            {/* Floating Navbar Pill Skeleton */}
            <div className="max-w-3xl mx-auto mb-14 flex items-center justify-center">
                <div className="h-12 w-full max-w-2xl rounded-full skeleton-glass flex items-center justify-between px-4 gap-3">
                    <div className="flex items-center gap-2.5">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Skeleton key={i} className="h-6 w-12 sm:w-14 rounded-full" />
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-7 w-20 rounded-full" />
                        <Skeleton className="h-7 w-7 rounded-full" />
                    </div>
                </div>
            </div>

            {/* Hero Split Skeleton */}
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center mb-20">
                <div className="md:col-span-7 space-y-5 order-2 md:order-1">
                    <Skeleton className="h-7 w-48 rounded-full" />
                    <div className="space-y-3">
                        <Skeleton className="h-14 sm:h-16 w-56 rounded-2xl" />
                        <Skeleton className="h-14 sm:h-16 w-80 max-w-full rounded-2xl" />
                    </div>
                    <div className="space-y-2 pt-2">
                        <Skeleton className="h-5 w-full max-w-xl rounded-lg" />
                        <Skeleton className="h-4 w-5/6 max-w-lg rounded-lg" />
                    </div>
                    <div className="flex items-center gap-3 pt-1">
                        <Skeleton className="h-11 w-11 rounded-full" />
                        <Skeleton className="h-11 w-11 rounded-full" />
                        <Skeleton className="h-11 w-11 rounded-full" />
                    </div>
                    <Skeleton className="h-11 w-44 rounded-full" />
                </div>

                <div className="md:col-span-5 flex justify-center md:justify-end order-1 md:order-2">
                    <Skeleton className="w-full max-w-[340px] aspect-[3/4] rounded-2xl" />
                </div>
            </div>

            {/* Stat Strip Skeleton */}
            <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="rounded-2xl border border-teal-500/15 bg-[#0c111b]/80 p-5 flex flex-col items-center gap-2.5"
                    >
                        <Skeleton className="h-7 w-7 rounded-lg" />
                        <Skeleton className="h-8 w-16 rounded-lg" />
                        <Skeleton className="h-3.5 w-24 rounded-md" />
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Shimmering Glassmorphic Skeleton for GitHub Activity Section
 */
export function GitHubActivitySkeleton() {
    return (
        <div role="status" aria-live="polite" aria-label="Loading GitHub activity" className="space-y-10">
            {/* 8 Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div
                        key={i}
                        className="rounded-2xl border border-neutral-800/90 bg-[#0b1019]/80 p-5 min-h-[120px] flex flex-col items-center justify-center gap-2.5"
                    >
                        <Skeleton className="h-6 w-6 rounded-lg" />
                        <Skeleton className="h-7 w-14 rounded-lg" />
                        <Skeleton className="h-3 w-24 rounded-md" />
                    </div>
                ))}
            </div>

            {/* Contribution Graph + Language Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 rounded-2xl border border-neutral-800/90 bg-[#0b1019]/80 p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <Skeleton className="h-5 w-40 rounded-lg" />
                        <Skeleton className="h-4 w-44 rounded-full" />
                    </div>
                    <Skeleton className="h-28 w-full rounded-xl" />
                    <div className="flex justify-end gap-1.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Skeleton key={i} className="h-3 w-3 rounded-[2px]" />
                        ))}
                    </div>
                </div>
                <div className="rounded-2xl border border-neutral-800/90 bg-[#0b1019]/80 p-5 space-y-4">
                    <Skeleton className="h-5 w-40 rounded-lg" />
                    <Skeleton className="h-3 w-full rounded-full" />
                    <div className="grid grid-cols-2 gap-3 pt-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className="h-4 w-full rounded-md" />
                        ))}
                    </div>
                </div>
            </div>

            {/* 6 Paginated Repo Card Skeletons */}
            <div className="space-y-4">
                <Skeleton className="h-5 w-48 rounded-lg" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div
                            key={i}
                            className="rounded-xl border border-neutral-800/90 bg-[#0b1019]/80 p-5 min-h-[148px] flex flex-col justify-between gap-3"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <Skeleton className="h-4 w-36 rounded-md" />
                                <Skeleton className="h-4 w-4 rounded" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-full rounded" />
                                <Skeleton className="h-3 w-4/5 rounded" />
                            </div>
                            <div className="flex items-center gap-3 pt-1">
                                <Skeleton className="h-3.5 w-16 rounded-full" />
                                <Skeleton className="h-3.5 w-10 rounded-full" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

/**
 * Full Shimmering Glassmorphic Skeleton for Admin & GA4 Analytics Dashboard
 */
export function AdminDashboardSkeleton() {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading admin analytics dashboard"
            className="min-h-screen bg-[#07090d] text-neutral-100"
        >
            {/* Top Sticky Command Bar Skeleton */}
            <div className="border-b border-neutral-800/90 bg-[#07090d]/95">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-24 rounded-lg" />
                        <Skeleton className="h-9 w-9 rounded-full" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-28 rounded-md" />
                            <Skeleton className="h-3 w-44 rounded hidden md:block" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-8 w-20 rounded-lg hidden sm:block" />
                        <Skeleton className="h-8 w-24 rounded-lg" />
                        <Skeleton className="h-8 w-20 rounded-lg" />
                    </div>
                </div>
            </div>

            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
                {/* Tabs & Search Skeleton */}
                <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Skeleton key={i} className="h-9 w-28 rounded-xl" />
                        ))}
                    </div>
                    <Skeleton className="h-9 w-full sm:w-80 rounded-xl" />
                </div>

                {/* 6 KPI Cards Skeleton */}
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div
                            key={i}
                            className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-4 sm:p-5 space-y-3"
                        >
                            <div className="flex items-center justify-between">
                                <Skeleton className="h-3.5 w-20 rounded" />
                                <Skeleton className="h-7 w-7 rounded-lg" />
                            </div>
                            <Skeleton className="h-7 w-16 rounded-lg" />
                            <Skeleton className="h-3 w-28 rounded" />
                        </div>
                    ))}
                </div>

                {/* Hybrid Area+Bar Chart Card Skeleton */}
                <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <div className="space-y-2">
                            <Skeleton className="h-5 w-56 rounded-lg" />
                            <Skeleton className="h-3 w-72 max-w-full rounded" />
                        </div>
                        <Skeleton className="h-9 w-40 rounded-xl" />
                    </div>
                    <Skeleton className="h-[235px] w-full rounded-xl" />
                </div>

                {/* 2-Column Analytics Breakdown Skeletons */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {Array.from({ length: 2 }).map((_, i) => (
                        <div
                            key={i}
                            className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-3.5"
                        >
                            <Skeleton className="h-5 w-48 rounded-lg" />
                            {Array.from({ length: 4 }).map((__, j) => (
                                <div key={j} className="space-y-1.5">
                                    <div className="flex justify-between">
                                        <Skeleton className="h-3.5 w-36 rounded" />
                                        <Skeleton className="h-3.5 w-14 rounded" />
                                    </div>
                                    <Skeleton className="h-2 w-full rounded-full" />
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

/**
 * Shimmering Glassmorphic Skeleton for Ishan AI Chatbot Message Generation
 */
export function ChatbotMessageSkeleton({ label = 'Preparing answer…' }) {
    return (
        <div role="status" aria-live="polite" className="py-1 space-y-2.5">
            <div className="flex items-center gap-2">
                <span className="inline-flex h-2 w-2 rounded-full bg-teal-400 motion-safe:animate-ping" aria-hidden="true" />
                <span className="text-[11px] font-medium text-teal-300/90">{label}</span>
            </div>
            <div className="space-y-2">
                <Skeleton className="h-3 w-[92%] rounded-md" />
                <Skeleton className="h-3 w-[78%] rounded-md" />
                <Skeleton className="h-3 w-[61%] rounded-md" />
            </div>
            <div className="flex items-center gap-1.5 pt-0.5">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
            </div>
        </div>
    );
}

/**
 * Shimmering Skeleton Chips when regenerating AI Quick Prompts in Chatbot
 */
export function ChatbotPromptsSkeleton({ count = 3 }) {
    return (
        <div role="status" aria-live="polite" aria-label="Generating prompts" className="space-y-1.5">
            {Array.from({ length: count }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full rounded-xl" />
            ))}
        </div>
    );
}

/**
 * Shimmering Glassmorphic Skeleton inside Live Link Preview Tooltip
 */
export function LinkPreviewSkeleton({ domain = '' }) {
    return (
        <div className="absolute inset-0 p-3 flex flex-col justify-between bg-[#090d15]">
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-4 w-28 rounded-md" />
                    <Skeleton className="h-4 w-14 rounded-full" />
                </div>
                <Skeleton className="h-24 w-full rounded-xl" />
            </div>
            <div className="space-y-1.5">
                <Skeleton className="h-3 w-3/4 rounded" />
                <div className="flex items-center justify-between">
                    <Skeleton className="h-2.5 w-1/2 rounded" />
                    <span className="text-[10px] font-mono text-teal-300/80 truncate max-w-[140px]">
                        {domain || 'Loading…'}
                    </span>
                </div>
            </div>
        </div>
    );
}
