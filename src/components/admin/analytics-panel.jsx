'use client';

import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
    Activity,
    BarChart3,
    Bot,
    BrainCircuit,
    Building2,
    Clock,
    Compass,
    Cpu,
    Eye,
    FileText,
    Layers,
    Laptop,
    MapPin,
    MousePointerClick,
    Network,
    Smartphone,
    Sparkles,
    Tablet,
    Timer,
    Trash2,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';
import { CustomPagination } from '@/components/ui/custom-pagination';
import { classifyVisitTraffic, formatVisitorDisplayIdentity } from '@/lib/visitor-classifier';

const RANGE_OPTIONS = [
    { id: '24h', label: '24H', ms: 24 * 60 * 60 * 1000 },
    { id: '7d', label: '7D', ms: 7 * 24 * 60 * 60 * 1000 },
    { id: '30d', label: '30D', ms: 30 * 24 * 60 * 60 * 1000 },
    { id: 'all', label: 'All Time', ms: Infinity },
];

const EVENT_LABELS = {
    resume_download: 'Resume Downloads',
    github_click: 'GitHub Clicks',
    linkedin_click: 'LinkedIn Clicks',
    email_click: 'Email Clicks',
    outbound_link_click: 'Live Demo / Outbound',
    chatbot_opened: 'Chatbot Opens',
    chatbot_used: 'Verified AI Chats',
};

function fmtNum(n) {
    const v = Number(n) || 0;
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 10_000) return `${(v / 1_000).toFixed(1)}K`;
    return v.toLocaleString();
}

function fmtDuration(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

function fmtTimeShort(iso) {
    if (!iso) return '—';
    try {
        return new Date(iso).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    } catch {
        return iso;
    }
}

function tallyBy(items, getKey, limit = 8) {
    const map = new Map();
    for (const item of items) {
        const raw = getKey(item);
        const k = String(raw || '').trim();
        if (!k) continue;
        map.set(k, (map.get(k) || 0) + 1);
    }
    return Array.from(map.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
}

/**
 * Modern glossy animated progress bar with Framer Motion growth, subtle glow, and shimmer sweep.
 */
function ProgressRow({ label, sub, count, total, accent = 'from-teal-400 to-cyan-400', glow = 'rgba(45,212,191,0.35)' }) {
    const shouldReduceMotion = useReducedMotion();
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    const widthPct = Math.max(pct, count > 0 ? 5 : 0);

    return (
        <div className="group rounded-xl px-2.5 py-2 -mx-1 hover:bg-white/[0.025] transition-colors space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs min-w-0">
                <div className="min-w-0 flex items-center gap-1.5">
                    <span className="text-neutral-200 font-medium truncate group-hover:text-white transition-colors" title={label}>
                        {label}
                    </span>
                    {sub && (
                        <span className="text-[10.5px] text-neutral-500 truncate hidden sm:inline">
                            {sub}
                        </span>
                    )}
                </div>
                <span className="text-[11px] font-mono text-neutral-300 shrink-0 tabular-nums">
                    {count.toLocaleString()}{' '}
                    <span className="text-teal-300/80 font-semibold">({pct}%)</span>
                </span>
            </div>
            <div className="relative h-2 w-full rounded-full bg-neutral-900/95 border border-white/[0.04] overflow-hidden">
                <motion.div
                    initial={shouldReduceMotion ? { width: `${widthPct}%` } : { width: 0 }}
                    animate={{ width: `${widthPct}%` }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    style={{ boxShadow: count > 0 ? `0 0 12px ${glow}` : undefined }}
                    className={`relative h-full rounded-full bg-gradient-to-r ${accent} overflow-hidden`}
                >
                    {!shouldReduceMotion && count > 0 && (
                        <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-bar-shimmer"
                        />
                    )}
                </motion.div>
            </div>
        </div>
    );
}

/**
 * Modern animated SVG Donut Ring Chart with glowing segments and centered metric.
 */
function AnimatedDonutChart({ segments, centerLabel, centerValue, size = 128 }) {
    const shouldReduceMotion = useReducedMotion();
    const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
    const stroke = 13;
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;

    const computedSegments = segments.reduce((acc, seg) => {
        const prevEnd = acc.length ? acc[acc.length - 1].endFraction : 0;
        const fraction = seg.value / total;
        acc.push({ ...seg, fraction, startFraction: prevEnd, endFraction: prevEnd + fraction });
        return acc;
    }, []);

    return (
        <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label={centerLabel}>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth={stroke}
                />
                {computedSegments.map((seg) => {
                    if (seg.value <= 0) return null;
                    const segLen = Math.max(0, seg.fraction * circ - 3);
                    const dashOffset = -seg.startFraction * circ;
                    return (
                        <motion.circle
                            key={seg.label}
                            cx={size / 2}
                            cy={size / 2}
                            r={r}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth={stroke}
                            strokeLinecap="round"
                            strokeDasharray={`${segLen} ${circ}`}
                            initial={shouldReduceMotion ? { strokeDashoffset: dashOffset } : { strokeDashoffset: circ }}
                            animate={{ strokeDashoffset: dashOffset }}
                            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                            style={{ filter: `drop-shadow(0 0 6px ${seg.glow || seg.color})` }}
                        />
                    );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-base font-bold text-neutral-100 tabular-nums leading-none">{centerValue}</span>
                <span className="text-[10px] text-neutral-400 mt-1">{centerLabel}</span>
            </div>
        </div>
    );
}

/**
 * Build smooth cubic Bézier path through points (monotone-friendly Catmull-Rom curve)
 */
function buildSmoothPath(pts, yKey) {
    if (!pts.length) return '';
    if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0][yKey].toFixed(1)}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0][yKey].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const midX = ((p0.x + p1.x) / 2).toFixed(1);
        d += ` C ${midX} ${p0[yKey].toFixed(1)}, ${midX} ${p1[yKey].toFixed(1)}, ${p1.x.toFixed(1)} ${p1[yKey].toFixed(1)}`;
    }
    return d;
}

/**
 * Modern Smooth Animated Hybrid Area + Bar + Neon-Glow SVG Time-Series Chart
 */
function InteractiveTimeSeriesChart({ buckets, mode }) {
    const [activeIndex, setActiveIndex] = useState(null);
    const shouldReduceMotion = useReducedMotion();

    const maxValue = useMemo(() => {
        if (!buckets.length) return 1;
        const vals = buckets.map((b) =>
            mode === 'traffic' ? Math.max(b.visits, b.uniqueVisitors) : b.totalTokens
        );
        return Math.max(1, ...vals);
    }, [buckets, mode]);

    const effectiveIdx =
        activeIndex !== null && activeIndex >= 0 && activeIndex < buckets.length
            ? activeIndex
            : buckets.length - 1;
    const focused = buckets[effectiveIdx] || null;

    const width = 920;
    const height = 240;
    const padX = 32;
    const padTop = 24;
    const padBottom = 32;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;
    const baseY = padTop + plotH;

    const stepX = buckets.length > 1 ? plotW / (buckets.length - 1) : 0;
    const barW = buckets.length > 1 ? Math.max(8, Math.min(26, stepX * 0.42)) : 26;

    const points = buckets.map((b, i) => {
        const x = buckets.length > 1 ? padX + i * stepX : width / 2;
        const primaryVal = mode === 'traffic' ? b.visits : b.totalTokens;
        const secondaryVal = mode === 'traffic' ? b.uniqueVisitors : b.promptTokens;
        const y1 = baseY - (primaryVal / maxValue) * plotH;
        const y2 = baseY - (secondaryVal / maxValue) * plotH;
        const barH = Math.max(primaryVal > 0 ? 4 : 0, (primaryVal / maxValue) * plotH);
        return { x, y1, y2, barH, primaryVal, b };
    });

    const primaryCurve = buildSmoothPath(points, 'y1');
    const secondaryCurve = buildSmoothPath(points, 'y2');
    const primaryArea =
        points.length > 1
            ? `${primaryCurve} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`
            : '';

    const accentStroke = mode === 'traffic' ? '#2dd4bf' : '#c084fc';
    const accentSecondary = mode === 'traffic' ? '#60a5fa' : '#22d3ee';

    return (
        <div className="space-y-3.5">
            {/* Live Interactive Readout Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs px-4 py-3 rounded-xl bg-gradient-to-r from-neutral-950/90 via-[#0d1420]/90 to-neutral-950/90 border border-neutral-800/90">
                <span className="inline-flex items-center gap-2 text-neutral-300 font-semibold">
                    <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: accentStroke, boxShadow: `0 0 10px ${accentStroke}` }}
                    />
                    {focused ? focused.fullLabel : 'No data in window'}
                </span>
                {focused && mode === 'traffic' && (
                    <div className="flex flex-wrap items-center gap-3.5 tabular-nums">
                        <span className="inline-flex items-center gap-1.5 text-teal-300 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-teal-400" />
                            {focused.visits} {focused.visits === 1 ? 'session' : 'sessions'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-blue-300 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-blue-400" />
                            {focused.uniqueVisitors} unique
                        </span>
                        <span className="text-neutral-400">{focused.pageViews} views</span>
                    </div>
                )}
                {focused && mode === 'tokens' && (
                    <div className="flex flex-wrap items-center gap-3 tabular-nums">
                        <span className="inline-flex items-center gap-1.5 text-purple-300 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-purple-400" />
                            {fmtNum(focused.totalTokens)} total tok
                        </span>
                        <span className="text-cyan-300">{fmtNum(focused.promptTokens)} in</span>
                        <span className="text-amber-300">{fmtNum(focused.reasoningTokens)} reason</span>
                        <span className="text-emerald-300">{fmtNum(focused.completionTokens)} out</span>
                        <span className="text-neutral-400">({focused.aiCalls} calls)</span>
                    </div>
                )}
            </div>

            {/* Smooth Animated Hybrid Area + Bar SVG Chart */}
            <div className="w-full overflow-hidden rounded-xl bg-[#070b12]/80 border border-neutral-800/70 px-2 pt-2 pb-1">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="w-full h-[205px] sm:h-[235px] select-none"
                    role="img"
                    aria-label={mode === 'traffic' ? 'Portfolio traffic over time' : 'AI token usage over time'}
                >
                    <defs>
                        <linearGradient id="gaPrimaryArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={accentStroke} stopOpacity="0.34" />
                            <stop offset="65%" stopColor={accentStroke} stopOpacity="0.08" />
                            <stop offset="100%" stopColor={accentStroke} stopOpacity="0.0" />
                        </linearGradient>
                        <linearGradient id="gaBarFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={accentStroke} stopOpacity="0.28" />
                            <stop offset="100%" stopColor={accentStroke} stopOpacity="0.03" />
                        </linearGradient>
                        <filter id="gaNeonGlow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="3.2" result="blur" />
                            <feMerge>
                                <feMergeNode in="blur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Horizontal Grid Lines + Scale Labels */}
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                        const y = baseY - frac * plotH;
                        return (
                            <g key={frac}>
                                <line
                                    x1={padX}
                                    x2={width - padX}
                                    y1={y}
                                    y2={y}
                                    stroke="rgba(255,255,255,0.06)"
                                    strokeDasharray={frac === 0 ? undefined : '3 5'}
                                />
                            </g>
                        );
                    })}

                    {/* Translucent Modern Bar Backdrop */}
                    {points.map((p, i) => {
                        if (p.barH <= 0) return null;
                        const isSelected = i === effectiveIdx;
                        return (
                            <motion.rect
                                key={`bar-${p.b.key}`}
                                x={p.x - barW / 2}
                                width={barW}
                                rx={4}
                                initial={shouldReduceMotion ? { y: baseY - p.barH, height: p.barH } : { y: baseY, height: 0 }}
                                animate={{ y: baseY - p.barH, height: p.barH }}
                                transition={{ duration: 0.5, delay: Math.min(i * 0.02, 0.3), ease: 'easeOut' }}
                                fill="url(#gaBarFill)"
                                opacity={isSelected ? 0.95 : 0.45}
                            />
                        );
                    })}

                    {/* Smooth Cubic Bézier Area + Glowing Curves */}
                    {points.length > 1 && (
                        <>
                            <motion.path
                                key={`area-${mode}`}
                                d={primaryArea}
                                fill="url(#gaPrimaryArea)"
                                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.55 }}
                            />
                            <path
                                d={secondaryCurve}
                                fill="none"
                                stroke={accentSecondary}
                                strokeWidth="1.75"
                                strokeDasharray="4 4"
                                opacity="0.8"
                            />
                            <motion.path
                                key={`line-${mode}`}
                                d={primaryCurve}
                                fill="none"
                                stroke={accentStroke}
                                strokeWidth="2.6"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                                filter="url(#gaNeonGlow)"
                                initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                            />
                        </>
                    )}

                    {/* Interactive Hit Targets, Active Pulse Ring & X-Axis Labels */}
                    {points.map((p, i) => {
                        const isSelected = i === effectiveIdx;
                        const showLabel =
                            buckets.length <= 8 ||
                            i === 0 ||
                            i === buckets.length - 1 ||
                            i % Math.ceil(buckets.length / 6) === 0;
                        const hitW = buckets.length > 1 ? Math.max(18, stepX) : plotW;

                        return (
                            <g
                                key={p.b.key}
                                onMouseEnter={() => setActiveIndex(i)}
                                onClick={() => setActiveIndex(i)}
                                className="cursor-pointer"
                            >
                                <rect
                                    x={p.x - hitW / 2}
                                    y={padTop}
                                    width={hitW}
                                    height={plotH + padBottom}
                                    fill="transparent"
                                />
                                {isSelected && (
                                    <>
                                        <line
                                            x1={p.x}
                                            x2={p.x}
                                            y1={padTop}
                                            y2={baseY}
                                            stroke={accentStroke}
                                            strokeOpacity="0.45"
                                            strokeWidth="1.2"
                                            strokeDasharray="3 3"
                                        />
                                        <circle
                                            cx={p.x}
                                            cy={p.y1}
                                            r={10}
                                            fill={accentStroke}
                                            opacity="0.18"
                                        />
                                    </>
                                )}
                                <circle
                                    cx={p.x}
                                    cy={p.y1}
                                    r={isSelected ? 5 : 3}
                                    fill={accentStroke}
                                    stroke="#07090d"
                                    strokeWidth="2"
                                />
                                {showLabel && (
                                    <text
                                        x={p.x}
                                        y={height - 8}
                                        textAnchor="middle"
                                        fill={isSelected ? '#f3f4f6' : '#6b7280'}
                                        fontWeight={isSelected ? '700' : '400'}
                                        fontSize="10"
                                        fontFamily="ui-monospace, monospace"
                                    >
                                        {p.b.shortLabel}
                                    </text>
                                )}
                            </g>
                        );
                    })}
                </svg>
            </div>
        </div>
    );
}

export function AnalyticsPanel({ data, onDeleteAiUsage, onJumpToVisit, onPurgeBots, query = '' }) {
    const shouldReduceMotion = useReducedMotion();
    const [range, setRange] = useState('7d');
    const [anchorMs, setAnchorMs] = useState(() => Date.now());
    const [chartMode, setChartMode] = useState('traffic');
    const [endpointFilter, setEndpointFilter] = useState('all');
    const [hideBots, setHideBots] = useState(true);
    const [ledgerPage, setLedgerPage] = useState(1);
    const [ledgerSize, setLedgerSize] = useState(10);

    const visitsAll = useMemo(() => data?.visits || [], [data]);
    const aiUsageAll = useMemo(() => data?.aiUsage || [], [data]);
    const enquiriesAll = useMemo(() => data?.enquiries || [], [data]);

    const botVisitsCount = useMemo(
        () => visitsAll.filter((v) => classifyVisitTraffic(v).isBot).length,
        [visitsAll]
    );

    const cutoffMs = useMemo(() => {
        const opt = RANGE_OPTIONS.find((o) => o.id === range) || RANGE_OPTIONS[1];
        if (!Number.isFinite(opt.ms)) return 0;
        return anchorMs - opt.ms;
    }, [range, anchorMs]);

    const visits = useMemo(() => {
        const base = hideBots ? visitsAll.filter((v) => !classifyVisitTraffic(v).isBot) : visitsAll;
        if (!cutoffMs) return base;
        return base.filter((v) => new Date(v.lastSeen || v.firstSeen || 0).getTime() >= cutoffMs);
    }, [visitsAll, cutoffMs, hideBots]);

    const aiLogs = useMemo(() => {
        if (!cutoffMs) return aiUsageAll;
        return aiUsageAll.filter((a) => new Date(a.ts || 0).getTime() >= cutoffMs);
    }, [aiUsageAll, cutoffMs]);

    const enquiries = useMemo(() => {
        if (!cutoffMs) return enquiriesAll;
        return enquiriesAll.filter((e) => new Date(e.ts || 0).getTime() >= cutoffMs);
    }, [enquiriesAll, cutoffMs]);

    const summary = useMemo(() => {
        const totalSessions = visits.length;
        const totalPageViews = visits.reduce((s, v) => s + Math.max(1, Number(v.pageViews || 1)), 0);
        const uniqueSet = new Set(visits.map((v) => v.visitorId || v.ipHash).filter(Boolean));
        const identifiedCount = visits.filter((v) => v.visitorName || v.visitorEmail).length;
        const returningCount = visits.filter((v) => v.isReturning).length;
        const newCount = Math.max(0, totalSessions - returningCount);
        const engagedCount = visits.filter(
            (v) => v.engaged || v.usedChatbot || (v.durationSec || 0) >= 10 || (v.sectionsViewed || []).length >= 2
        ).length;
        const bounceRate = totalSessions > 0 ? Math.round(((totalSessions - engagedCount) / totalSessions) * 100) : 0;
        const avgDurationSec =
            totalSessions > 0
                ? Math.round(visits.reduce((s, v) => s + Number(v.durationSec || 0), 0) / totalSessions)
                : 0;
        const avgScrollPct =
            totalSessions > 0
                ? Math.round(visits.reduce((s, v) => s + Number(v.maxScrollPct || 0), 0) / totalSessions)
                : 0;

        const allEvents = visits.flatMap((v) => v.events || []);

        const totalTokens = aiLogs.reduce((s, a) => s + Number(a.totalTokens || 0), 0);
        const promptTokens = aiLogs.reduce((s, a) => s + Number(a.promptTokens || 0), 0);
        const reasoningTokens = aiLogs.reduce((s, a) => s + Number(a.reasoningTokens || 0), 0);
        const completionTokens = aiLogs.reduce((s, a) => s + Number(a.completionTokens || 0), 0);
        const avgLatencyMs =
            aiLogs.length > 0
                ? Math.round(aiLogs.reduce((s, a) => s + Number(a.latencyMs || 0), 0) / aiLogs.length)
                : 0;
        const exactCount = aiLogs.filter((a) => a.usageSource === 'exact').length;

        return {
            totalSessions,
            totalPageViews,
            uniqueVisitors: uniqueSet.size,
            identifiedPct: totalSessions > 0 ? Math.round((identifiedCount / totalSessions) * 100) : 0,
            returningCount,
            newCount,
            engagedCount,
            bounceRate,
            avgDurationSec,
            avgScrollPct,
            totalEvents: allEvents.length,
            totalAiCalls: aiLogs.length,
            totalTokens,
            promptTokens,
            reasoningTokens,
            completionTokens,
            avgLatencyMs,
            exactCount,
        };
    }, [visits, aiLogs]);

    const timeBuckets = useMemo(() => {
        const now = new Date(anchorMs);
        const buckets = [];
        const byKey = new Map();

        if (range === '24h') {
            for (let h = 23; h >= 0; h--) {
                const d = new Date(now.getTime() - h * 3600 * 1000);
                d.setMinutes(0, 0, 0);
                const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}`;
                const hr = d.getHours();
                const shortLabel = `${hr === 0 ? 12 : hr > 12 ? hr - 12 : hr}${hr >= 12 ? 'p' : 'a'}`;
                const fullLabel = d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
                const bucket = { key, shortLabel, fullLabel, visits: 0, pageViews: 0, uniqueSet: new Set(), aiCalls: 0, totalTokens: 0, promptTokens: 0, reasoningTokens: 0, completionTokens: 0 };
                buckets.push(bucket);
                byKey.set(key, bucket);
            }
        } else {
            const days = range === '7d' ? 7 : range === '30d' ? 30 : 14;
            for (let i = days - 1; i >= 0; i--) {
                const d = new Date(now.getTime() - i * 86400 * 1000);
                d.setHours(0, 0, 0, 0);
                const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
                const shortLabel = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                const fullLabel = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
                const bucket = { key, shortLabel, fullLabel, visits: 0, pageViews: 0, uniqueSet: new Set(), aiCalls: 0, totalTokens: 0, promptTokens: 0, reasoningTokens: 0, completionTokens: 0 };
                buckets.push(bucket);
                byKey.set(key, bucket);
            }
        }

        const toKey = (iso) => {
            const d = new Date(iso || 0);
            if (Number.isNaN(d.getTime())) return '';
            return range === '24h'
                ? `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-${d.getHours()}`
                : `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        };

        for (const v of visits) {
            const b = byKey.get(toKey(v.lastSeen || v.firstSeen));
            if (!b) continue;
            b.visits += 1;
            b.pageViews += Math.max(1, Number(v.pageViews || 1));
            b.uniqueSet.add(v.visitorId || v.ipHash || v.visitId);
        }

        for (const a of aiLogs) {
            const b = byKey.get(toKey(a.ts));
            if (!b) continue;
            b.aiCalls += 1;
            b.totalTokens += Number(a.totalTokens || 0);
            b.promptTokens += Number(a.promptTokens || 0);
            b.reasoningTokens += Number(a.reasoningTokens || 0);
            b.completionTokens += Number(a.completionTokens || 0);
        }

        return buckets.map((b) => ({
            key: b.key,
            shortLabel: b.shortLabel,
            fullLabel: b.fullLabel,
            visits: b.visits,
            pageViews: b.pageViews,
            uniqueVisitors: b.uniqueSet.size,
            aiCalls: b.aiCalls,
            totalTokens: b.totalTokens,
            promptTokens: b.promptTokens,
            reasoningTokens: b.reasoningTokens,
            completionTokens: b.completionTokens,
        }));
    }, [visits, aiLogs, range, anchorMs]);

    const trafficSources = useMemo(() => tallyBy(visits, (v) => v.trafficSource || 'Direct', 6), [visits]);
    const topLocations = useMemo(() => tallyBy(visits, (v) => v.location || 'Local / Direct', 6), [visits]);
    const topIsps = useMemo(
        () => tallyBy(visits, (v) => [v.asn, v.isp || v.org].filter(Boolean).join(' · ') || v.reverseDns || 'Standard Network', 5),
        [visits]
    );
    const topBrowsers = useMemo(() => tallyBy(visits, (v) => v.browser || 'Unknown', 5), [visits]);
    const topOs = useMemo(() => tallyBy(visits, (v) => v.os || 'Unknown', 5), [visits]);
    const topScreens = useMemo(() => tallyBy(visits, (v) => v.screen || 'Unknown', 5), [visits]);

    const deviceBreakdown = useMemo(() => {
        const counts = { Desktop: 0, Tablet: 0, Mobile: 0 };
        for (const v of visits) {
            const d = v.deviceType === 'Mobile' ? 'Mobile' : v.deviceType === 'Tablet' ? 'Tablet' : 'Desktop';
            counts[d] += 1;
        }
        return counts;
    }, [visits]);

    const pagesBreakdown = useMemo(() => {
        const map = new Map();
        for (const v of visits) {
            const pages = Array.isArray(v.pagesVisited) && v.pagesVisited.length > 0 ? v.pagesVisited : [v.path || '/'];
            for (const p of pages) {
                const key = String(p || '/');
                const entry = map.get(key) || { label: key, count: 0, visitors: new Set() };
                entry.count += 1;
                entry.visitors.add(v.visitorId || v.ipHash || v.visitId);
                map.set(key, entry);
            }
        }
        return Array.from(map.values())
            .map((e) => ({ label: e.label, count: e.count, unique: e.visitors.size }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 8);
    }, [visits]);

    const sectionReach = useMemo(() => {
        const order = ['hero', 'about', 'skills', 'experience', 'projects', 'github', 'architecture', 'exploring', 'contact'];
        const counts = new Map(order.map((s) => [s, 0]));
        for (const v of visits) {
            const seen = new Set(v.sectionsViewed || ['hero']);
            for (const sec of seen) {
                counts.set(sec, (counts.get(sec) || 0) + 1);
            }
        }
        return Array.from(counts.entries())
            .map(([label, count]) => ({ label: `#${label}`, count }))
            .filter((s) => s.count > 0 || visits.length === 0);
    }, [visits]);

    const eventBreakdown = useMemo(() => {
        const map = new Map();
        for (const v of visits) {
            for (const ev of v.events || []) {
                const k = ev.type || 'event';
                const prev = map.get(k) || { type: k, label: EVENT_LABELS[k] || k, count: 0, lastLabel: '' };
                prev.count += 1;
                if (ev.label) prev.lastLabel = ev.label;
                map.set(k, prev);
            }
        }
        return Array.from(map.values()).sort((a, b) => b.count - a.count);
    }, [visits]);

    const conversionFunnel = useMemo(() => {
        const total = visits.length;
        const engaged = summary.engagedCount;
        const openedBot = visits.filter((v) => v.chatbotOpened || v.usedChatbot).length;
        const verified = visits.filter((v) => Boolean(v.visitorName || v.visitorEmail)).length;
        const chatted = visits.filter((v) => v.usedChatbot).length;
        const converted =
            visits.filter((v) =>
                (v.events || []).some((e) =>
                    ['resume_download', 'email_click', 'github_click', 'linkedin_click', 'outbound_link_click'].includes(e.type)
                )
            ).length + enquiries.length;

        return [
            { label: 'Visited Portfolio', count: total, accent: 'from-cyan-400 to-blue-400', glow: 'rgba(34,211,238,0.35)' },
            { label: 'Engaged Session (≥10s / ≥25% Scroll)', count: engaged, accent: 'from-teal-400 to-cyan-400', glow: 'rgba(45,212,191,0.35)' },
            { label: 'Opened Ishan AI Widget', count: openedBot, accent: 'from-emerald-400 to-teal-400', glow: 'rgba(52,211,153,0.35)' },
            { label: 'Verified Check-In (Name + Email)', count: verified, accent: 'from-blue-400 to-indigo-400', glow: 'rgba(96,165,250,0.35)' },
            { label: 'Active AI Chat Session', count: chatted, accent: 'from-purple-400 to-fuchsia-400', glow: 'rgba(192,132,252,0.35)' },
            { label: 'Key Action (Resume / Outbound / Enquiry)', count: Math.min(total || converted, converted), accent: 'from-amber-400 to-orange-400', glow: 'rgba(251,191,36,0.35)' },
        ];
    }, [visits, summary.engagedCount, enquiries.length]);

    const modelStats = useMemo(() => {
        const map = new Map();
        for (const a of aiLogs) {
            const m = a.model || 'unknown';
            const prev = map.get(m) || {
                model: m,
                calls: 0,
                totalTokens: 0,
                promptTokens: 0,
                reasoningTokens: 0,
                completionTokens: 0,
                latencySum: 0,
                fallbackCalls: 0,
                endpoints: new Set(),
            };
            prev.calls += 1;
            prev.totalTokens += Number(a.totalTokens || 0);
            prev.promptTokens += Number(a.promptTokens || 0);
            prev.reasoningTokens += Number(a.reasoningTokens || 0);
            prev.completionTokens += Number(a.completionTokens || 0);
            prev.latencySum += Number(a.latencyMs || 0);
            if (a.isFallback) prev.fallbackCalls += 1;
            prev.endpoints.add(a.endpoint || 'chat');
            map.set(m, prev);
        }
        return Array.from(map.values())
            .map((m) => ({
                ...m,
                avgTokens: m.calls ? Math.round(m.totalTokens / m.calls) : 0,
                avgLatency: m.calls ? Math.round(m.latencySum / m.calls) : 0,
                endpointsList: Array.from(m.endpoints),
            }))
            .sort((a, b) => b.totalTokens - a.totalTokens);
    }, [aiLogs]);

    const aiUserStats = useMemo(() => {
        const map = new Map();
        for (const a of aiLogs) {
            const key = (a.visitorEmail || a.visitorId || a.ip || 'anonymous').toLowerCase();
            const prev = map.get(key) || {
                key,
                name: a.visitorName || (a.endpoint === 'prompts' ? 'Auto Prompt Gen' : 'Anonymous'),
                email: a.visitorEmail || '',
                company: a.visitorCompany || '',
                location: a.location || '',
                calls: 0,
                promptTokens: 0,
                reasoningTokens: 0,
                completionTokens: 0,
                totalTokens: 0,
                lastTs: a.ts,
            };
            if (a.visitorName) prev.name = a.visitorName;
            if (a.visitorEmail) prev.email = a.visitorEmail;
            if (a.visitorCompany) prev.company = a.visitorCompany;
            prev.calls += 1;
            prev.promptTokens += Number(a.promptTokens || 0);
            prev.reasoningTokens += Number(a.reasoningTokens || 0);
            prev.completionTokens += Number(a.completionTokens || 0);
            prev.totalTokens += Number(a.totalTokens || 0);
            if (new Date(a.ts || 0).getTime() > new Date(prev.lastTs || 0).getTime()) {
                prev.lastTs = a.ts;
            }
            map.set(key, prev);
        }
        return Array.from(map.values())
            .sort((a, b) => b.totalTokens - a.totalTokens)
            .slice(0, 10);
    }, [aiLogs]);

    const filteredAiLedger = useMemo(() => {
        let list = aiLogs;
        if (endpointFilter !== 'all') {
            list = list.filter((a) => a.endpoint === endpointFilter);
        }
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((a) =>
            `${a.visitorName || ''} ${a.visitorEmail || ''} ${a.visitorCompany || ''} ${a.model || ''} ${a.requestedModel || ''} ${a.endpoint || ''} ${a.mode || ''} ${a.activeSection || ''} ${a.location || ''} ${a.ip || ''} ${(a.toolsUsed || []).join(' ')}`
                .toLowerCase()
                .includes(q)
        );
    }, [aiLogs, endpointFilter, query]);

    const paginatedLedger = useMemo(() => {
        if (ledgerSize === 'all') return filteredAiLedger;
        const sz = Math.max(1, Number(ledgerSize) || 10);
        const maxPg = Math.max(1, Math.ceil(filteredAiLedger.length / sz));
        const safe = Math.min(ledgerPage, maxPg);
        return filteredAiLedger.slice((safe - 1) * sz, safe * sz);
    }, [filteredAiLedger, ledgerPage, ledgerSize]);

    const activeNow = data?.stats?.activeNow ?? 0;

    const kpiCards = [
        {
            label: 'Pageviews',
            value: fmtNum(summary.totalPageViews),
            sub: `${summary.totalSessions} sessions · ${summary.newCount} new / ${summary.returningCount} ret`,
            icon: Eye,
            iconCls: 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400',
            topBar: 'from-cyan-400/70 via-blue-400/40 to-transparent',
        },
        {
            label: 'Unique People',
            value: fmtNum(summary.uniqueVisitors),
            sub: `${summary.identifiedPct}% identified leads`,
            icon: Users,
            iconCls: 'bg-blue-500/10 border-blue-500/25 text-blue-400',
            topBar: 'from-blue-400/70 via-indigo-400/40 to-transparent',
        },
        {
            label: 'Avg. Engagement',
            value: fmtDuration(summary.avgDurationSec),
            sub: `Bounce rate: ${summary.bounceRate}%`,
            icon: Timer,
            iconCls: 'bg-teal-500/10 border-teal-500/25 text-teal-400',
            topBar: 'from-teal-400/70 via-emerald-400/40 to-transparent',
        },
        {
            label: 'Scroll & Events',
            value: `${summary.avgScrollPct}%`,
            sub: `${summary.totalEvents} tracked click events`,
            icon: MousePointerClick,
            iconCls: 'bg-amber-500/10 border-amber-500/25 text-amber-400',
            topBar: 'from-amber-400/70 via-orange-400/40 to-transparent',
        },
        {
            label: 'AI Tokens Used',
            value: fmtNum(summary.totalTokens),
            sub: `${fmtNum(summary.promptTokens)} in · ${fmtNum(summary.completionTokens)} out`,
            icon: BrainCircuit,
            iconCls: 'bg-purple-500/10 border-purple-500/25 text-purple-400',
            topBar: 'from-purple-400/70 via-fuchsia-400/40 to-transparent',
            valueCls: 'text-purple-200',
        },
        {
            label: 'AI Calls & Speed',
            value: fmtNum(summary.totalAiCalls),
            sub: `Avg ${summary.avgLatencyMs ? `${(summary.avgLatencyMs / 1000).toFixed(2)}s` : '—'} · ${summary.exactCount} exact`,
            icon: Zap,
            iconCls: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
            topBar: 'from-emerald-400/70 via-teal-400/40 to-transparent',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Top Analytics Control Strip */}
            <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018]/90 backdrop-blur-md p-4 sm:px-5 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.16)]">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        Active Now (5m): <strong className="tabular-nums">{activeNow}</strong>
                    </span>
                    <button
                        type="button"
                        onClick={() => setHideBots((v) => !v)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
                            hideBots
                                ? 'bg-teal-500/15 border-teal-500/35 text-teal-300 hover:bg-teal-500/25'
                                : 'bg-amber-500/15 border-amber-500/35 text-amber-300 hover:bg-amber-500/25'
                        }`}
                    >
                        <Bot size={12} />
                        {hideBots
                            ? `Real People Only${botVisitsCount > 0 ? ` (${botVisitsCount} bots hidden)` : ''}`
                            : `Showing All (+${botVisitsCount} bots)`}
                    </button>
                    {botVisitsCount > 0 && onPurgeBots && (
                        <button
                            type="button"
                            onClick={onPurgeBots}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 transition-colors"
                        >
                            <Trash2 size={11} />
                            Purge {botVisitsCount} Bot{botVisitsCount === 1 ? '' : 's'}
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 self-start md:self-auto shrink-0">
                    {RANGE_OPTIONS.map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                                setRange(opt.id);
                                setAnchorMs(Date.now());
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                                range === opt.id
                                    ? 'bg-gradient-to-r from-teal-500/25 to-cyan-500/15 text-teal-200 border border-teal-500/45 shadow-[0_0_12px_rgba(20,184,166,0.18)]'
                                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* 6 Animated KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
                {kpiCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <motion.div
                            key={card.label}
                            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
                            animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, delay: i * 0.04 }}
                            whileHover={shouldReduceMotion ? undefined : { y: -3, transition: { duration: 0.18 } }}
                            className="relative overflow-hidden rounded-2xl bg-[#0c1018] border border-neutral-800/90 hover:border-teal-500/35 hover:shadow-[0_10px_28px_rgba(20,184,166,0.08)] transition-all p-4 sm:p-5 space-y-3 min-w-0"
                        >
                            <span
                                aria-hidden="true"
                                className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r ${card.topBar}`}
                            />
                            <div className="flex items-center justify-between gap-2 min-w-0">
                                <span className="text-xs font-medium text-neutral-400 truncate">{card.label}</span>
                                <span className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${card.iconCls}`}>
                                    <Icon size={14} />
                                </span>
                            </div>
                            <div className="min-w-0">
                                <p className={`text-2xl font-bold tabular-nums ${card.valueCls || 'text-neutral-100'}`}>
                                    {card.value}
                                </p>
                                <p className="text-[11px] text-neutral-500 truncate mt-1">{card.sub}</p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Interactive Smooth Hybrid Chart Card */}
            <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="text-sm sm:text-base font-bold text-neutral-100 flex items-center gap-2">
                            <TrendingUp size={16} className="text-teal-400 shrink-0" />
                            <span>{chartMode === 'traffic' ? 'Traffic & Unique Visitors Over Time' : 'AI Token Consumption Over Time'}</span>
                        </h2>
                        <p className="text-xs text-neutral-500 mt-1">
                            Smooth cubic area &amp; bar telemetry — hover or tap any point for exact {range === '24h' ? 'hourly' : 'daily'} details
                        </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto shrink-0">
                        <button
                            type="button"
                            onClick={() => setChartMode('traffic')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                                chartMode === 'traffic'
                                    ? 'bg-gradient-to-r from-teal-500/25 to-cyan-500/15 text-teal-200 border border-teal-500/40 shadow-[0_0_12px_rgba(20,184,166,0.2)]'
                                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                            }`}
                        >
                            <Activity size={13} /> Traffic
                        </button>
                        <button
                            type="button"
                            onClick={() => setChartMode('tokens')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                                chartMode === 'tokens'
                                    ? 'bg-gradient-to-r from-purple-500/25 to-fuchsia-500/15 text-purple-200 border border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.2)]'
                                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                            }`}
                        >
                            <Cpu size={13} /> AI Tokens
                        </button>
                    </div>
                </div>

                <InteractiveTimeSeriesChart buckets={timeBuckets} mode={chartMode} />
            </section>

            {/* 2-Column GA4 Breakdowns: Pages & Sections + Acquisition & Conversion Funnel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2 min-w-0">
                            <FileText size={15} className="text-cyan-400 shrink-0" />
                            <span className="truncate">Pages &amp; Portfolio Sections Visited</span>
                        </h3>
                        <span className="text-[11px] text-neutral-500 shrink-0">
                            {pagesBreakdown.length} routes · {sectionReach.length} sections
                        </span>
                    </div>

                    <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                            Pages / URL Routes Hit
                        </p>
                        {pagesBreakdown.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-3">No page views recorded in this range.</p>
                        ) : (
                            pagesBreakdown.map((p) => (
                                <ProgressRow
                                    key={p.label}
                                    label={p.label}
                                    sub={`${p.unique} unique`}
                                    count={p.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-cyan-400 to-blue-500"
                                    glow="rgba(34,211,238,0.35)"
                                />
                            ))
                        )}
                    </div>

                    <div className="pt-4 border-t border-neutral-800/80 space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            Section Scroll Reach (% of Visitors)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                            {sectionReach.map((s) => (
                                <ProgressRow
                                    key={s.label}
                                    label={s.label}
                                    count={s.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-teal-400 to-emerald-400"
                                    glow="rgba(52,211,153,0.32)"
                                />
                            ))}
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2 min-w-0">
                            <Compass size={15} className="text-blue-400 shrink-0" />
                            <span className="truncate">Traffic Acquisition &amp; Conversion Funnel</span>
                        </h3>
                        <span className="text-[11px] text-neutral-500 shrink-0">{visits.length} visits</span>
                    </div>

                    <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                            Top Acquisition Sources
                        </p>
                        {trafficSources.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-3">No acquisition sources yet.</p>
                        ) : (
                            trafficSources.map((s) => (
                                <ProgressRow
                                    key={s.label}
                                    label={s.label}
                                    count={s.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-blue-400 to-indigo-400"
                                    glow="rgba(96,165,250,0.35)"
                                />
                            ))
                        )}
                    </div>

                    <div className="pt-4 border-t border-neutral-800/80 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                            Visitor → AI Lead Conversion Funnel
                        </p>
                        {conversionFunnel.map((stage) => (
                            <ProgressRow
                                key={stage.label}
                                label={stage.label}
                                count={stage.count}
                                total={Math.max(1, visits.length)}
                                accent={stage.accent}
                                glow={stage.glow}
                            />
                        ))}
                    </div>
                </section>
            </div>

            {/* 3-Column Audience & Tech Grid with Animated Device Donut */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-5 min-w-0">
                    <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                        <MapPin size={15} className="text-teal-400 shrink-0" />
                        Geography, ISPs &amp; Networks
                    </h3>
                    <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 mb-2">
                            Top Locations
                        </p>
                        {topLocations.length === 0 ? (
                            <p className="text-xs text-neutral-500">No location data yet.</p>
                        ) : (
                            topLocations.map((loc) => (
                                <ProgressRow
                                    key={loc.label}
                                    label={loc.label}
                                    count={loc.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-teal-400 to-cyan-400"
                                />
                            ))
                        )}
                    </div>
                    <div className="pt-4 border-t border-neutral-800/80 space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-2">
                            <Network size={11} /> Top ISPs / ASN / Reverse DNS
                        </p>
                        {topIsps.length === 0 ? (
                            <p className="text-xs text-neutral-500">No network records yet.</p>
                        ) : (
                            topIsps.map((isp) => (
                                <ProgressRow
                                    key={isp.label}
                                    label={isp.label}
                                    count={isp.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-cyan-400 to-blue-400"
                                />
                            ))
                        )}
                    </div>
                </section>

                {/* Tech, Devices (Animated Donut) & Screens */}
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-5 min-w-0">
                    <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                        <Laptop size={15} className="text-purple-400 shrink-0" />
                        Tech, Devices &amp; Screens
                    </h3>
                    <div className="flex items-center gap-5">
                        <AnimatedDonutChart
                            size={112}
                            centerValue={visits.length}
                            centerLabel="Sessions"
                            segments={[
                                { label: 'Desktop', value: deviceBreakdown.Desktop, color: '#2dd4bf', glow: 'rgba(45,212,191,0.5)' },
                                { label: 'Tablet', value: deviceBreakdown.Tablet, color: '#60a5fa', glow: 'rgba(96,165,250,0.5)' },
                                { label: 'Mobile', value: deviceBreakdown.Mobile, color: '#c084fc', glow: 'rgba(192,132,252,0.5)' },
                            ]}
                        />
                        <div className="flex-1 space-y-2.5 min-w-0">
                            {[
                                { label: 'Desktop', count: deviceBreakdown.Desktop, icon: Laptop, dot: 'bg-teal-400', text: 'text-teal-300' },
                                { label: 'Tablet', count: deviceBreakdown.Tablet, icon: Tablet, dot: 'bg-blue-400', text: 'text-blue-300' },
                                { label: 'Mobile', count: deviceBreakdown.Mobile, icon: Smartphone, dot: 'bg-purple-400', text: 'text-purple-300' },
                            ].map((d) => {
                                const pct = visits.length ? Math.round((d.count / visits.length) * 100) : 0;
                                return (
                                    <div key={d.label} className="flex items-center justify-between gap-2 text-xs">
                                        <span className="inline-flex items-center gap-2 text-neutral-300">
                                            <span className={`w-2 h-2 rounded-full ${d.dot}`} />
                                            {d.label}
                                        </span>
                                        <span className={`font-mono font-semibold tabular-nums ${d.text}`}>
                                            {pct}% <span className="text-neutral-500 font-normal">({d.count})</span>
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-800/80">
                        <div className="space-y-1.5 min-w-0">
                            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500">Browsers</p>
                            {topBrowsers.map((b) => (
                                <ProgressRow
                                    key={b.label}
                                    label={b.label}
                                    count={b.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-purple-400 to-blue-400"
                                    glow="rgba(168,85,247,0.32)"
                                />
                            ))}
                        </div>
                        <div className="space-y-1.5 min-w-0">
                            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500">Operating Systems</p>
                            {topOs.map((o) => (
                                <ProgressRow
                                    key={o.label}
                                    label={o.label}
                                    count={o.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-blue-400 to-teal-400"
                                    glow="rgba(96,165,250,0.32)"
                                />
                            ))}
                        </div>
                    </div>

                    {topScreens.length > 0 && (
                        <div className="pt-3 border-t border-neutral-800/80 flex flex-wrap gap-1.5">
                            {topScreens.map((sc) => (
                                <span
                                    key={sc.label}
                                    className="text-[10.5px] font-mono px-2.5 py-1 rounded-md bg-white/[0.04] border border-neutral-800 text-neutral-300"
                                >
                                    {sc.label} ({sc.count})
                                </span>
                            ))}
                        </div>
                    )}
                </section>

                {/* Key Events & Recent Visitors */}
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-6 space-y-5 min-w-0">
                    <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                        <MousePointerClick size={15} className="text-amber-400 shrink-0" />
                        Key Events &amp; Recent Visitors
                    </h3>

                    <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            Tracked Outbound &amp; Conversion Events
                        </p>
                        {eventBreakdown.length === 0 ? (
                            <p className="text-xs text-neutral-500">
                                Resume downloads, GitHub/LinkedIn clicks, and AI engagements appear here.
                            </p>
                        ) : (
                            eventBreakdown.map((ev) => (
                                <div
                                    key={ev.type}
                                    className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80 hover:border-amber-500/30 transition-colors text-xs"
                                >
                                    <div className="min-w-0">
                                        <p className="font-medium text-neutral-200 truncate">{ev.label}</p>
                                        {ev.lastLabel && (
                                            <p className="text-[10px] text-neutral-500 truncate mt-0.5">{ev.lastLabel}</p>
                                        )}
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold tabular-nums text-[11px] shrink-0">
                                        {ev.count}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="pt-4 border-t border-neutral-800/80 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                                Latest Portfolio Visitors
                            </p>
                            {onJumpToVisit && (
                                <button
                                    type="button"
                                    onClick={onJumpToVisit}
                                    className="text-[11px] text-teal-400 hover:text-teal-300 font-medium"
                                >
                                    View all →
                                </button>
                            )}
                        </div>
                        <div className="space-y-2.5">
                            {visits.length === 0 ? (
                                <p className="text-xs text-neutral-500 py-3">
                                    {botVisitsCount > 0 && hideBots
                                        ? `Only automated cloud crawlers (${botVisitsCount}) recorded so far — click "Purge Bots" or wait for real visitor sessions.`
                                        : 'No real visitor sessions recorded in this timeframe yet.'}
                                </p>
                            ) : (
                                visits.slice(0, 5).map((v) => {
                                    const idMeta = formatVisitorDisplayIdentity(v);
                                    const pagesCount = Array.isArray(v.pagesVisited) ? v.pagesVisited.length : 1;
                                    return (
                                        <button
                                            key={v.visitId || v.id}
                                            type="button"
                                            onClick={() => onJumpToVisit?.(v.ip || v.visitorEmail || v.visitorName || '')}
                                            className="w-full text-left px-3.5 py-2.5 rounded-xl bg-neutral-950/85 border border-neutral-800/80 hover:border-teal-500/40 hover:bg-neutral-900/80 transition-all space-y-1"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    <span className="text-xs font-semibold text-neutral-100 truncate">
                                                        {idMeta.title}
                                                    </span>
                                                    {idMeta.isVerified ? (
                                                        <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 shrink-0 font-semibold">
                                                            Verified
                                                        </span>
                                                    ) : idMeta.isBot ? (
                                                        <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 shrink-0 font-semibold">
                                                            Bot
                                                        </span>
                                                    ) : null}
                                                </div>
                                                <span className="text-[10.5px] font-mono text-teal-300 shrink-0 tabular-nums">
                                                    {fmtDuration(v.durationSec)} · {v.maxScrollPct || 0}%
                                                </span>
                                            </div>
                                            <p className="text-[10.5px] text-neutral-400 truncate">
                                                {idMeta.subtitle}
                                            </p>
                                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-neutral-500">
                                                <span className="truncate">
                                                    {v.trafficSource || 'Direct'} · {pagesCount} {pagesCount === 1 ? 'page' : 'pages'} · {(v.sectionsViewed || []).length} sections
                                                </span>
                                                <span className="tabular-nums shrink-0">{fmtTimeShort(v.lastSeen || v.firstSeen)}</span>
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </section>
            </div>

            {/* ═══════════════════════════════════════════════════════════════ */}
            {/* DETAILED AI MODEL & TOKEN TELEMETRY SECTION                     */}
            {/* ═══════════════════════════════════════════════════════════════ */}
            <section className="rounded-2xl border border-purple-500/25 bg-[#0c1018] p-5 sm:p-6 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-neutral-800/90">
                    <div className="flex items-center gap-4 min-w-0">
                        <AnimatedDonutChart
                            size={86}
                            centerValue={fmtNum(summary.totalTokens)}
                            centerLabel="Tokens"
                            segments={[
                                { label: 'Prompt', value: summary.promptTokens, color: '#22d3ee', glow: 'rgba(34,211,238,0.5)' },
                                { label: 'Reasoning', value: summary.reasoningTokens, color: '#fbbf24', glow: 'rgba(251,191,36,0.5)' },
                                { label: 'Output', value: summary.completionTokens, color: '#34d399', glow: 'rgba(52,211,153,0.5)' },
                            ]}
                        />
                        <div className="space-y-1 min-w-0">
                            <h2 className="text-base font-bold text-neutral-100 flex items-center gap-2">
                                <Sparkles size={16} className="text-purple-400 shrink-0" />
                                Detailed AI Model &amp; Token Telemetry
                            </h2>
                            <p className="text-xs text-neutral-400 max-w-xl">
                                Exact + estimated token accounting across every AI chat model and quick-prompt invocation
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                        <span className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 font-mono tabular-nums">
                            In: {fmtNum(summary.promptTokens)}
                        </span>
                        <span className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 font-mono tabular-nums">
                            Reason: {fmtNum(summary.reasoningTokens)}
                        </span>
                        <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-mono tabular-nums">
                            Out: {fmtNum(summary.completionTokens)}
                        </span>
                        <span className="px-3 py-1.5 rounded-lg bg-purple-500/15 border border-purple-500/35 text-purple-200 font-mono font-bold tabular-nums">
                            Total: {fmtNum(summary.totalTokens)}
                        </span>
                    </div>
                </div>

                {/* Model Breakdown + Per-Person AI Token Leaderboard */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="rounded-xl border border-neutral-800/90 bg-[#080c13] p-4 sm:p-5 space-y-3.5 min-w-0">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                            <Layers size={13} className="text-purple-400" /> Usage by AI Model
                        </h3>
                        {modelStats.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-4 text-center">
                                No AI model invocations logged in this window yet.
                            </p>
                        ) : (
                            <div className="space-y-2.5">
                                {modelStats.map((m) => (
                                    <div
                                        key={m.model}
                                        className="rounded-xl bg-neutral-950/90 border border-neutral-800/80 hover:border-purple-500/35 transition-colors p-3 space-y-2"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-xs font-semibold text-teal-300 truncate">
                                                {m.model}
                                            </span>
                                            <div className="flex items-center gap-1.5 shrink-0">
                                                {m.fallbackCalls > 0 && (
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
                                                        {m.fallbackCalls} failover
                                                    </span>
                                                )}
                                                <span className="text-[11px] font-bold text-purple-200 font-mono tabular-nums">
                                                    {fmtNum(m.totalTokens)} tok
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400 tabular-nums">
                                            <span>
                                                {m.calls} {m.calls === 1 ? 'call' : 'calls'} · ~{fmtNum(m.avgTokens)} tok/req
                                            </span>
                                            <span>
                                                Avg {m.avgLatency}ms · {m.endpointsList.join(', ')}
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-neutral-900 overflow-hidden flex border border-white/[0.04]">
                                            <motion.div
                                                initial={shouldReduceMotion ? undefined : { width: 0 }}
                                                animate={{ width: `${m.totalTokens ? (m.promptTokens / m.totalTokens) * 100 : 0}%` }}
                                                transition={{ duration: 0.6 }}
                                                className="bg-gradient-to-r from-cyan-400 to-blue-400 h-full"
                                                title={`Prompt: ${m.promptTokens}`}
                                            />
                                            <motion.div
                                                initial={shouldReduceMotion ? undefined : { width: 0 }}
                                                animate={{ width: `${m.totalTokens ? (m.reasoningTokens / m.totalTokens) * 100 : 0}%` }}
                                                transition={{ duration: 0.6 }}
                                                className="bg-gradient-to-r from-amber-400 to-orange-400 h-full"
                                                title={`Reasoning: ${m.reasoningTokens}`}
                                            />
                                            <motion.div
                                                initial={shouldReduceMotion ? undefined : { width: 0 }}
                                                animate={{ width: `${m.totalTokens ? (m.completionTokens / m.totalTokens) * 100 : 0}%` }}
                                                transition={{ duration: 0.6 }}
                                                className="bg-gradient-to-r from-emerald-400 to-teal-400 h-full"
                                                title={`Completion: ${m.completionTokens}`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="rounded-xl border border-neutral-800/90 bg-[#080c13] p-4 sm:p-5 space-y-3.5 min-w-0">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                            <Bot size={13} className="text-teal-400" /> AI Token Usage by Person
                        </h3>
                        {aiUserStats.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-4 text-center">
                                Verified chatbot visitors and their token footprints appear here.
                            </p>
                        ) : (
                            <div className="space-y-2 max-h-[280px] overflow-y-auto chatbot-scroll pr-1">
                                {aiUserStats.map((u) => (
                                    <div
                                        key={u.key}
                                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-neutral-950/90 border border-neutral-800/80 hover:border-teal-500/30 transition-colors text-xs"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="font-semibold text-neutral-100 truncate">{u.name}</span>
                                                {u.company && (
                                                    <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 border border-blue-500/25 text-blue-300">
                                                        <Building2 size={9} /> {u.company}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10.5px] text-neutral-500 truncate">
                                                {u.email || u.location || 'Automated / System'} · {u.calls} calls
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0 tabular-nums">
                                            <p className="font-mono font-bold text-purple-200">{fmtNum(u.totalTokens)} tok</p>
                                            <p className="text-[10px] text-neutral-500">
                                                {fmtNum(u.promptTokens)} in / {fmtNum(u.completionTokens)} out
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Detailed AI Requests Ledger */}
                <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                            <BarChart3 size={13} className="text-cyan-400" />
                            Recent AI Requests Ledger ({filteredAiLedger.length})
                        </h3>
                        <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto">
                            {[
                                { id: 'all', label: 'All Calls' },
                                { id: 'chat', label: 'Chat Turns' },
                                { id: 'prompts', label: 'Quick Prompts' },
                            ].map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    onClick={() => {
                                        setEndpointFilter(f.id);
                                        setLedgerPage(1);
                                    }}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                                        endpointFilter === f.id
                                            ? 'bg-gradient-to-r from-purple-500/25 to-fuchsia-500/15 text-purple-200 border border-purple-500/40'
                                            : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                                    }`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredAiLedger.length === 0 ? (
                        <div className="rounded-xl border border-neutral-800/80 bg-[#080c13] py-10 text-center text-xs text-neutral-500">
                            No matching AI requests found in this timeframe.
                        </div>
                    ) : (
                        <div className="rounded-xl border border-neutral-800/90 bg-[#080c13] overflow-x-auto chatbot-scroll">
                            <table className="w-full min-w-[780px] text-left border-collapse text-xs">
                                <thead>
                                    <tr className="border-b border-neutral-800/90 text-[10.5px] uppercase tracking-wider text-neutral-500 bg-neutral-950/60">
                                        <th className="py-3 px-3.5 font-semibold">Time</th>
                                        <th className="py-3 px-3.5 font-semibold">Visitor</th>
                                        <th className="py-3 px-3.5 font-semibold">Endpoint &amp; Model</th>
                                        <th className="py-3 px-3.5 font-semibold text-right">Prompt</th>
                                        <th className="py-3 px-3.5 font-semibold text-right">Reason</th>
                                        <th className="py-3 px-3.5 font-semibold text-right">Output</th>
                                        <th className="py-3 px-3.5 font-semibold text-right">Total Tok</th>
                                        <th className="py-3 px-3.5 font-semibold text-right">Latency</th>
                                        <th className="py-3 px-3.5 font-semibold text-right">Act</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-800/60">
                                    {paginatedLedger.map((a) => (
                                        <tr key={a.id} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="py-3 px-3.5 text-neutral-400 whitespace-nowrap tabular-nums">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock size={10} className="text-neutral-600" />
                                                    {fmtTimeShort(a.ts)}
                                                </span>
                                            </td>
                                            <td className="py-3 px-3.5 max-w-[190px]">
                                                <p className="font-medium text-neutral-200 truncate">
                                                    {a.visitorName || (a.endpoint === 'prompts' ? 'Portfolio Auto-Prompts' : 'Anonymous')}
                                                </p>
                                                <p className="text-[10.5px] text-neutral-500 truncate">
                                                    {a.visitorEmail || a.location || a.ip || '—'}
                                                </p>
                                            </td>
                                            <td className="py-3 px-3.5">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span
                                                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase ${
                                                            a.endpoint === 'prompts'
                                                                ? 'bg-blue-500/15 text-blue-300 border border-blue-500/25'
                                                                : 'bg-teal-500/15 text-teal-300 border border-teal-500/25'
                                                        }`}
                                                    >
                                                        {a.endpoint}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-neutral-300 truncate max-w-[230px]" title={a.model}>
                                                        {a.model}
                                                    </span>
                                                    {a.isFallback && (
                                                        <span
                                                            className="text-[9.5px] px-1 py-0.5 rounded bg-amber-500/15 text-amber-300"
                                                            title={a.requestedModel ? `Requested: ${a.requestedModel}` : 'Failover'}
                                                        >
                                                            failover
                                                        </span>
                                                    )}
                                                </div>
                                                {a.isFallback && a.requestedModel && a.requestedModel !== a.model && (
                                                    <p className="text-[10px] text-amber-300/80 font-mono mt-0.5 truncate max-w-[260px]" title={`Requested: ${a.requestedModel}`}>
                                                        requested: {a.requestedModel}
                                                    </p>
                                                )}
                                                {a.toolsUsed?.length > 0 && (
                                                    <p className="text-[10px] text-neutral-500 font-mono mt-0.5 truncate max-w-[250px]">
                                                        tools: {a.toolsUsed.join(', ')}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="py-3 px-3.5 text-right font-mono text-cyan-300 tabular-nums">
                                                {a.promptTokens.toLocaleString()}
                                            </td>
                                            <td className="py-3 px-3.5 text-right font-mono text-amber-300 tabular-nums">
                                                {a.reasoningTokens.toLocaleString()}
                                            </td>
                                            <td className="py-3 px-3.5 text-right font-mono text-emerald-300 tabular-nums">
                                                {a.completionTokens.toLocaleString()}
                                            </td>
                                            <td className="py-3 px-3.5 text-right font-mono font-bold text-purple-200 whitespace-nowrap tabular-nums">
                                                {a.totalTokens.toLocaleString()}{' '}
                                                <span
                                                    className={`text-[9.5px] font-sans font-semibold px-1 py-0.5 rounded ${
                                                        a.usageSource === 'exact'
                                                            ? 'bg-emerald-500/15 text-emerald-300'
                                                            : 'bg-neutral-800 text-neutral-400'
                                                    }`}
                                                >
                                                    {a.usageSource === 'exact' ? 'Exact' : 'Est'}
                                                </span>
                                            </td>
                                            <td className="py-3 px-3.5 text-right font-mono text-neutral-400 whitespace-nowrap tabular-nums">
                                                {a.latencyMs ? `${a.latencyMs}ms` : '—'}
                                            </td>
                                            <td className="py-3 px-3.5 text-right">
                                                {onDeleteAiUsage && (
                                                    <button
                                                        type="button"
                                                        onClick={() => onDeleteAiUsage(a.id)}
                                                        aria-label="Delete AI usage record"
                                                        className="p-1 rounded-md text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <CustomPagination
                        ariaLabel="AI requests ledger pagination"
                        totalItems={filteredAiLedger.length}
                        page={ledgerPage}
                        pageSize={ledgerSize}
                        pageSizeOptions={[10, 20, 50]}
                        allowAll
                        onPageChange={setLedgerPage}
                        onPageSizeChange={(sz) => {
                            setLedgerSize(sz);
                            setLedgerPage(1);
                        }}
                    />
                </div>
            </section>
        </div>
    );
}
