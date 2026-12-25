'use client';

import React, { useMemo, useState } from 'react';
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

function ProgressRow({ label, sub, count, total, accent = 'from-teal-400 to-cyan-400' }) {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex items-center gap-1.5">
                    <span className="text-neutral-200 font-medium truncate" title={label}>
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
                    <span className="text-neutral-500">({pct}%)</span>
                </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-neutral-900 overflow-hidden">
                <div
                    className={`h-full rounded-full bg-gradient-to-r ${accent} transition-all duration-300`}
                    style={{ width: `${Math.max(pct, count > 0 ? 4 : 0)}%` }}
                />
            </div>
        </div>
    );
}

function InteractiveTimeSeriesChart({ buckets, mode }) {
    const [activeIndex, setActiveIndex] = useState(null);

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

    const width = 680;
    const height = 190;
    const padX = 22;
    const padTop = 18;
    const padBottom = 28;
    const plotW = width - padX * 2;
    const plotH = height - padTop - padBottom;

    const stepX = buckets.length > 1 ? plotW / (buckets.length - 1) : 0;

    const points = buckets.map((b, i) => {
        const x = buckets.length > 1 ? padX + i * stepX : width / 2;
        const primaryVal = mode === 'traffic' ? b.visits : b.totalTokens;
        const secondaryVal = mode === 'traffic' ? b.uniqueVisitors : b.promptTokens;
        const y1 = padTop + plotH - (primaryVal / maxValue) * plotH;
        const y2 = padTop + plotH - (secondaryVal / maxValue) * plotH;
        return { x, y1, y2, b };
    });

    const linePath = (pts, key) =>
        pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p[key].toFixed(1)}`).join(' ');

    const areaPath = (pts, key) => {
        if (!pts.length) return '';
        const baseY = padTop + plotH;
        return `${linePath(pts, key)} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
    };

    return (
        <div className="space-y-3">
            {/* Live Focused Bucket Readout */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-3 py-2 rounded-xl bg-neutral-950/80 border border-neutral-800/80">
                <span className="text-neutral-400 font-medium">
                    {focused ? focused.fullLabel : 'No data in window'}
                </span>
                {focused && mode === 'traffic' && (
                    <div className="flex flex-wrap items-center gap-3 tabular-nums">
                        <span className="inline-flex items-center gap-1.5 text-teal-300 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-teal-400" />
                            {focused.visits} {focused.visits === 1 ? 'session' : 'sessions'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-blue-300 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-blue-400" />
                            {focused.uniqueVisitors} unique
                        </span>
                        <span className="text-neutral-400">
                            {focused.pageViews} views
                        </span>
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

            {/* Responsive SVG Chart */}
            <div className="w-full overflow-hidden">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="w-full h-[185px] sm:h-[210px] select-none"
                    role="img"
                    aria-label={mode === 'traffic' ? 'Portfolio traffic over time' : 'AI token usage over time'}
                >
                    <defs>
                        <linearGradient id="gaPrimaryFill" x1="0" y1="0" x2="0" y2="1">
                            <stop
                                offset="0%"
                                stopColor={mode === 'traffic' ? '#2dd4bf' : '#a855f7'}
                                stopOpacity="0.32"
                            />
                            <stop
                                offset="100%"
                                stopColor={mode === 'traffic' ? '#2dd4bf' : '#a855f7'}
                                stopOpacity="0.01"
                            />
                        </linearGradient>
                    </defs>

                    {/* Horizontal Grid Lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                        const y = padTop + plotH - frac * plotH;
                        return (
                            <line
                                key={frac}
                                x1={padX}
                                x2={width - padX}
                                y1={y}
                                y2={y}
                                stroke="rgba(255,255,255,0.06)"
                                strokeDasharray={frac === 0 ? undefined : '3 4'}
                            />
                        );
                    })}

                    {/* Area + Lines */}
                    {points.length > 1 && (
                        <>
                            <path d={areaPath(points, 'y1')} fill="url(#gaPrimaryFill)" />
                            <path
                                d={linePath(points, 'y2')}
                                fill="none"
                                stroke={mode === 'traffic' ? '#60a5fa' : '#22d3ee'}
                                strokeWidth="1.75"
                                strokeDasharray="4 3"
                                opacity="0.85"
                            />
                            <path
                                d={linePath(points, 'y1')}
                                fill="none"
                                stroke={mode === 'traffic' ? '#2dd4bf' : '#c084fc'}
                                strokeWidth="2.4"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            />
                        </>
                    )}

                    {/* Bars / Interactive Hit Targets + Dots */}
                    {points.map((p, i) => {
                        const isSelected = i === effectiveIdx;
                        const showLabel =
                            buckets.length <= 8 ||
                            i === 0 ||
                            i === buckets.length - 1 ||
                            i % Math.ceil(buckets.length / 6) === 0;
                        const hitW = buckets.length > 1 ? Math.max(16, stepX) : plotW;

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
                                    <line
                                        x1={p.x}
                                        x2={p.x}
                                        y1={padTop}
                                        y2={padTop + plotH}
                                        stroke={mode === 'traffic' ? 'rgba(45,212,191,0.4)' : 'rgba(192,132,252,0.4)'}
                                        strokeWidth="1"
                                    />
                                )}
                                <circle
                                    cx={p.x}
                                    cy={p.y1}
                                    r={isSelected ? 5 : 3}
                                    fill={mode === 'traffic' ? '#2dd4bf' : '#c084fc'}
                                    stroke="#07090d"
                                    strokeWidth="2"
                                />
                                {showLabel && (
                                    <text
                                        x={p.x}
                                        y={height - 7}
                                        textAnchor="middle"
                                        fill={isSelected ? '#e5e7eb' : '#6b7280'}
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

export function AnalyticsPanel({ data, onDeleteAiUsage, onJumpToVisit, query = '' }) {
    const [range, setRange] = useState('7d');
    const [anchorMs, setAnchorMs] = useState(() => Date.now());
    const [chartMode, setChartMode] = useState('traffic'); // 'traffic' | 'tokens'
    const [endpointFilter, setEndpointFilter] = useState('all'); // 'all' | 'chat' | 'prompts'
    const [ledgerPage, setLedgerPage] = useState(1);
    const [ledgerSize, setLedgerSize] = useState(10);

    const visitsAll = useMemo(() => data?.visits || [], [data]);
    const aiUsageAll = useMemo(() => data?.aiUsage || [], [data]);
    const enquiriesAll = useMemo(() => data?.enquiries || [], [data]);

    const cutoffMs = useMemo(() => {
        const opt = RANGE_OPTIONS.find((o) => o.id === range) || RANGE_OPTIONS[1];
        if (!Number.isFinite(opt.ms)) return 0;
        return anchorMs - opt.ms;
    }, [range, anchorMs]);

    const visits = useMemo(() => {
        if (!cutoffMs) return visitsAll;
        return visitsAll.filter((v) => new Date(v.lastSeen || v.firstSeen || 0).getTime() >= cutoffMs);
    }, [visitsAll, cutoffMs]);

    const aiLogs = useMemo(() => {
        if (!cutoffMs) return aiUsageAll;
        return aiUsageAll.filter((a) => new Date(a.ts || 0).getTime() >= cutoffMs);
    }, [aiUsageAll, cutoffMs]);

    const enquiries = useMemo(() => {
        if (!cutoffMs) return enquiriesAll;
        return enquiriesAll.filter((e) => new Date(e.ts || 0).getTime() >= cutoffMs);
    }, [enquiriesAll, cutoffMs]);

    // ─── Core GA4 + AI KPIs for Selected Date Range ──────────────────────────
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

    // ─── Time-Series Buckets (Hourly for 24H, Daily for 7D/30D/All) ──────────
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
                const fullLabel = d.toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                });
                const bucket = {
                    key,
                    shortLabel,
                    fullLabel,
                    visits: 0,
                    pageViews: 0,
                    uniqueSet: new Set(),
                    aiCalls: 0,
                    totalTokens: 0,
                    promptTokens: 0,
                    reasoningTokens: 0,
                    completionTokens: 0,
                };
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
                const fullLabel = d.toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                });
                const bucket = {
                    key,
                    shortLabel,
                    fullLabel,
                    visits: 0,
                    pageViews: 0,
                    uniqueSet: new Set(),
                    aiCalls: 0,
                    totalTokens: 0,
                    promptTokens: 0,
                    reasoningTokens: 0,
                    completionTokens: 0,
                };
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

    // ─── GA4 Dimensional Breakdowns ──────────────────────────────────────────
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
        const converted = visits.filter(
            (v) =>
                (v.events || []).some((e) =>
                    ['resume_download', 'email_click', 'github_click', 'linkedin_click', 'outbound_link_click'].includes(e.type)
                )
        ).length + enquiries.length;

        return [
            { label: 'Visited Portfolio', count: total, accent: 'from-cyan-400 to-blue-400' },
            { label: 'Engaged Session (≥10s / ≥25% Scroll)', count: engaged, accent: 'from-teal-400 to-cyan-400' },
            { label: 'Opened Ishan AI Widget', count: openedBot, accent: 'from-emerald-400 to-teal-400' },
            { label: 'Verified Check-In (Name + Email)', count: verified, accent: 'from-blue-400 to-indigo-400' },
            { label: 'Active AI Chat Session', count: chatted, accent: 'from-purple-400 to-fuchsia-400' },
            { label: 'Key Action (Resume / Outbound / Enquiry)', count: Math.min(total || converted, converted), accent: 'from-amber-400 to-orange-400' },
        ];
    }, [visits, summary.engagedCount, enquiries.length]);

    // ─── Detailed AI Model & Per-User Token Telemetry ────────────────────────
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
            `${a.visitorName || ''} ${a.visitorEmail || ''} ${a.visitorCompany || ''} ${a.model || ''} ${a.endpoint || ''} ${a.mode || ''} ${a.activeSection || ''} ${a.location || ''} ${a.ip || ''} ${(a.toolsUsed || []).join(' ')}`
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

    return (
        <div className="space-y-5">
            {/* ── Top Analytics Control Strip: Live Active Pulse + Date Range Switcher ── */}
            <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs font-semibold text-emerald-300">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        Active Now (5m): <strong className="tabular-nums">{activeNow}</strong>
                    </span>
                    <span className="text-xs text-neutral-400">
                        Custom GA4 + NVIDIA NIM Token Telemetry
                    </span>
                </div>

                <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto">
                    {RANGE_OPTIONS.map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                                setRange(opt.id);
                                setAnchorMs(Date.now());
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                range === opt.id
                                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── 6 GA4 & AI Observability KPI Cards ── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
                <div className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-neutral-400 truncate">Pageviews</span>
                        <span className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 flex items-center justify-center shrink-0">
                            <Eye size={14} />
                        </span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-neutral-100 tabular-nums">
                            {fmtNum(summary.totalPageViews)}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                            {summary.totalSessions} sessions · {summary.newCount} new / {summary.returningCount} ret
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-neutral-400 truncate">Unique People</span>
                        <span className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-400 flex items-center justify-center shrink-0">
                            <Users size={14} />
                        </span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-neutral-100 tabular-nums">
                            {fmtNum(summary.uniqueVisitors)}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                            {summary.identifiedPct}% identified leads
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-neutral-400 truncate">Avg. Engagement</span>
                        <span className="w-7 h-7 rounded-lg bg-teal-500/10 border border-teal-500/25 text-teal-400 flex items-center justify-center shrink-0">
                            <Timer size={14} />
                        </span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-neutral-100 tabular-nums">
                            {fmtDuration(summary.avgDurationSec)}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                            Bounce rate: <span className="text-neutral-300">{summary.bounceRate}%</span>
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-neutral-400 truncate">Scroll &amp; Events</span>
                        <span className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
                            <MousePointerClick size={14} />
                        </span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-neutral-100 tabular-nums">
                            {summary.avgScrollPct}%
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                            {summary.totalEvents} tracked click events
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-neutral-400 truncate">AI Tokens Used</span>
                        <span className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/25 text-purple-400 flex items-center justify-center shrink-0">
                            <BrainCircuit size={14} />
                        </span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-purple-200 tabular-nums">
                            {fmtNum(summary.totalTokens)}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                            {fmtNum(summary.promptTokens)} in · {fmtNum(summary.completionTokens)} out
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-neutral-400 truncate">AI Calls &amp; Speed</span>
                        <span className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
                            <Zap size={14} />
                        </span>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-neutral-100 tabular-nums">
                            {fmtNum(summary.totalAiCalls)}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">
                            Avg {summary.avgLatencyMs ? `${(summary.avgLatencyMs / 1000).toFixed(2)}s` : '—'} · {summary.exactCount} exact
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Interactive Time-Series Chart Card ── */}
            <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm sm:text-base font-bold text-neutral-100 flex items-center gap-2">
                            <TrendingUp size={16} className="text-teal-400" />
                            {chartMode === 'traffic' ? 'Traffic & Unique Visitors Over Time' : 'AI Token Consumption Over Time'}
                        </h2>
                        <p className="text-xs text-neutral-500 mt-0.5">
                            Hover or tap any point to inspect exact {range === '24h' ? 'hourly' : 'daily'} telemetry
                        </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={() => setChartMode('traffic')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                chartMode === 'traffic'
                                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/35'
                                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                            }`}
                        >
                            <Activity size={13} /> Traffic
                        </button>
                        <button
                            type="button"
                            onClick={() => setChartMode('tokens')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                chartMode === 'tokens'
                                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/35'
                                    : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                            }`}
                        >
                            <Cpu size={13} /> AI Tokens
                        </button>
                    </div>
                </div>

                <InteractiveTimeSeriesChart buckets={timeBuckets} mode={chartMode} />
            </section>

            {/* ── 2-Column GA4 Breakdowns: Pages & Sections + Acquisition Sources ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Pages & Sections Visited */}
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                            <FileText size={15} className="text-cyan-400" />
                            Pages &amp; Portfolio Sections Visited
                        </h3>
                        <span className="text-[11px] text-neutral-500">
                            {pagesBreakdown.length} routes · {sectionReach.length} sections
                        </span>
                    </div>

                    <div className="space-y-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            Pages / URL Routes Hit
                        </p>
                        {pagesBreakdown.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-3">No page views recorded in this range.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {pagesBreakdown.map((p) => (
                                    <ProgressRow
                                        key={p.label}
                                        label={p.label}
                                        sub={`${p.unique} unique`}
                                        count={p.count}
                                        total={Math.max(1, visits.length)}
                                        accent="from-cyan-400 to-blue-500"
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="pt-3 border-t border-neutral-800/80 space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            Section Scroll Reach (% of Visitors)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
                            {sectionReach.map((s) => (
                                <ProgressRow
                                    key={s.label}
                                    label={s.label}
                                    count={s.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-teal-400 to-emerald-400"
                                />
                            ))}
                        </div>
                    </div>
                </section>

                {/* Acquisition Sources & Conversion Funnel */}
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                            <Compass size={15} className="text-blue-400" />
                            Traffic Acquisition &amp; Conversion Funnel
                        </h3>
                        <span className="text-[11px] text-neutral-500">{visits.length} visits</span>
                    </div>

                    <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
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
                                />
                            ))
                        )}
                    </div>

                    <div className="pt-3 border-t border-neutral-800/80 space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                            Visitor → AI Lead Conversion Funnel
                        </p>
                        <div className="space-y-2">
                            {conversionFunnel.map((stage) => (
                                <ProgressRow
                                    key={stage.label}
                                    label={stage.label}
                                    count={stage.count}
                                    total={Math.max(1, visits.length)}
                                    accent={stage.accent}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            </div>

            {/* ── 3-Column Audience & Tech Grid: Geo/Network + Devices/Browsers + Events ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Geography & Network/ISP */}
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-4 sm:p-5 space-y-4">
                    <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                        <MapPin size={15} className="text-teal-400" />
                        Geography, ISPs &amp; Networks
                    </h3>
                    <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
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
                    <div className="pt-3 border-t border-neutral-800/80 space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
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

                {/* Devices, Browsers, OS & Screens */}
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-4 sm:p-5 space-y-4">
                    <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                        <Laptop size={15} className="text-purple-400" />
                        Tech, Devices &amp; Screens
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { label: 'Desktop', count: deviceBreakdown.Desktop, icon: Laptop, color: 'text-teal-300' },
                            { label: 'Tablet', count: deviceBreakdown.Tablet, icon: Tablet, color: 'text-blue-300' },
                            { label: 'Mobile', count: deviceBreakdown.Mobile, icon: Smartphone, color: 'text-purple-300' },
                        ].map((d) => {
                            const Icon = d.icon;
                            const pct = visits.length ? Math.round((d.count / visits.length) * 100) : 0;
                            return (
                                <div
                                    key={d.label}
                                    className="rounded-xl bg-neutral-950/90 border border-neutral-800/80 p-2.5 text-center space-y-1"
                                >
                                    <Icon size={14} className={`mx-auto ${d.color}`} />
                                    <p className="text-sm font-bold text-neutral-100 tabular-nums">{pct}%</p>
                                    <p className="text-[10.5px] text-neutral-500">
                                        {d.label} ({d.count})
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-800/80">
                        <div className="space-y-2">
                            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500">
                                Browsers
                            </p>
                            {topBrowsers.map((b) => (
                                <ProgressRow
                                    key={b.label}
                                    label={b.label}
                                    count={b.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-purple-400 to-blue-400"
                                />
                            ))}
                        </div>
                        <div className="space-y-2">
                            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500">
                                Operating Systems
                            </p>
                            {topOs.map((o) => (
                                <ProgressRow
                                    key={o.label}
                                    label={o.label}
                                    count={o.count}
                                    total={Math.max(1, visits.length)}
                                    accent="from-blue-400 to-teal-400"
                                />
                            ))}
                        </div>
                    </div>

                    {topScreens.length > 0 && (
                        <div className="pt-2 border-t border-neutral-800/80 flex flex-wrap gap-1.5">
                            {topScreens.map((sc) => (
                                <span
                                    key={sc.label}
                                    className="text-[10.5px] font-mono px-2 py-0.5 rounded-md bg-white/[0.04] border border-neutral-800 text-neutral-300"
                                >
                                    {sc.label} ({sc.count})
                                </span>
                            ))}
                        </div>
                    )}
                </section>

                {/* Key Events & Recent Identified Visitors */}
                <section className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-4 sm:p-5 space-y-4">
                    <h3 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
                        <MousePointerClick size={15} className="text-amber-400" />
                        Key Events &amp; Recent Visitors
                    </h3>

                    <div className="space-y-2">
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
                                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-neutral-950/80 border border-neutral-800/80 text-xs"
                                >
                                    <div className="min-w-0">
                                        <p className="font-medium text-neutral-200 truncate">{ev.label}</p>
                                        {ev.lastLabel && (
                                            <p className="text-[10px] text-neutral-500 truncate">{ev.lastLabel}</p>
                                        )}
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold tabular-nums text-[11px] shrink-0">
                                        {ev.count}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="pt-3 border-t border-neutral-800/80 space-y-2">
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
                        <div className="space-y-1.5">
                            {visits.slice(0, 4).map((v) => (
                                <div
                                    key={v.visitId || v.id}
                                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-neutral-950/80 border border-neutral-800/70 text-[11.5px]"
                                >
                                    <div className="min-w-0">
                                        <p className="font-semibold text-neutral-200 truncate">
                                            {v.visitorName || `Visitor #${(v.ipHash || v.visitorId || '').slice(0, 6)}`}
                                            {v.visitorCompany ? ` · ${v.visitorCompany}` : ''}
                                        </p>
                                        <p className="text-[10px] text-neutral-500 truncate">
                                            {v.location || 'Local'} · {v.trafficSource || 'Direct'} · {v.maxScrollPct || 0}% scroll
                                        </p>
                                    </div>
                                    <span className="text-[10px] text-neutral-400 shrink-0 tabular-nums">
                                        {fmtDuration(v.durationSec)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>

            {/* ═══════════════════════════════════════════════════════════════ */}
            {/* DETAILED AI USAGE & TOKEN TELEMETRY SECTION                     */}
            {/* ═══════════════════════════════════════════════════════════════ */}
            <section className="rounded-2xl border border-purple-500/25 bg-[#0c1018] p-4 sm:p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800/90">
                    <div className="space-y-0.5">
                        <h2 className="text-base font-bold text-neutral-100 flex items-center gap-2">
                            <Sparkles size={16} className="text-purple-400" />
                            Detailed AI Model &amp; Token Telemetry
                        </h2>
                        <p className="text-xs text-neutral-400">
                            Exact + estimated token accounting across every NVIDIA NIM chat turn and dynamic quick-prompt generation
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 font-mono tabular-nums">
                            In: {fmtNum(summary.promptTokens)}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 font-mono tabular-nums">
                            Reasoning: {fmtNum(summary.reasoningTokens)}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-mono tabular-nums">
                            Out: {fmtNum(summary.completionTokens)}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500/35 text-purple-200 font-mono font-bold tabular-nums">
                            Total: {fmtNum(summary.totalTokens)}
                        </span>
                    </div>
                </div>

                {/* Model Breakdown + Per-Person AI Token Leaderboard */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Models Breakdown */}
                    <div className="rounded-xl border border-neutral-800/90 bg-[#080c13] p-4 space-y-3">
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
                                        className="rounded-xl bg-neutral-950/90 border border-neutral-800/80 p-3 space-y-2"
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
                                        <div className="h-1.5 w-full rounded-full bg-neutral-900 overflow-hidden flex">
                                            <div
                                                className="bg-cyan-400 h-full"
                                                style={{ width: `${m.totalTokens ? (m.promptTokens / m.totalTokens) * 100 : 0}%` }}
                                                title={`Prompt: ${m.promptTokens}`}
                                            />
                                            <div
                                                className="bg-amber-400 h-full"
                                                style={{ width: `${m.totalTokens ? (m.reasoningTokens / m.totalTokens) * 100 : 0}%` }}
                                                title={`Reasoning: ${m.reasoningTokens}`}
                                            />
                                            <div
                                                className="bg-emerald-400 h-full"
                                                style={{ width: `${m.totalTokens ? (m.completionTokens / m.totalTokens) * 100 : 0}%` }}
                                                title={`Completion: ${m.completionTokens}`}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Top AI Users by Token Usage */}
                    <div className="rounded-xl border border-neutral-800/90 bg-[#080c13] p-4 space-y-3">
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
                                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-neutral-950/90 border border-neutral-800/80 text-xs"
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
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                                        endpointFilter === f.id
                                            ? 'bg-purple-500/20 text-purple-200 border border-purple-500/35'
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
                                        <th className="py-2.5 px-3 font-semibold">Time</th>
                                        <th className="py-2.5 px-3 font-semibold">Visitor</th>
                                        <th className="py-2.5 px-3 font-semibold">Endpoint &amp; Model</th>
                                        <th className="py-2.5 px-3 font-semibold text-right">Prompt</th>
                                        <th className="py-2.5 px-3 font-semibold text-right">Reason</th>
                                        <th className="py-2.5 px-3 font-semibold text-right">Output</th>
                                        <th className="py-2.5 px-3 font-semibold text-right">Total Tok</th>
                                        <th className="py-2.5 px-3 font-semibold text-right">Latency</th>
                                        <th className="py-2.5 px-3 font-semibold text-right">Act</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-800/60">
                                    {paginatedLedger.map((a) => (
                                        <tr key={a.id} className="hover:bg-white/[0.02] transition-colors">
                                            <td className="py-2.5 px-3 text-neutral-400 whitespace-nowrap tabular-nums">
                                                <span className="inline-flex items-center gap-1">
                                                    <Clock size={10} className="text-neutral-600" />
                                                    {fmtTimeShort(a.ts)}
                                                </span>
                                            </td>
                                            <td className="py-2.5 px-3 max-w-[180px]">
                                                <p className="font-medium text-neutral-200 truncate">
                                                    {a.visitorName || (a.endpoint === 'prompts' ? 'Portfolio Auto-Prompts' : 'Anonymous')}
                                                </p>
                                                <p className="text-[10.5px] text-neutral-500 truncate">
                                                    {a.visitorEmail || a.location || a.ip || '—'}
                                                </p>
                                            </td>
                                            <td className="py-2.5 px-3">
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
                                                    <span className="font-mono text-[11px] text-neutral-300 truncate max-w-[190px]">
                                                        {a.model}
                                                    </span>
                                                    {a.isFallback && (
                                                        <span className="text-[9.5px] px-1 py-0.5 rounded bg-amber-500/15 text-amber-300">
                                                            failover
                                                        </span>
                                                    )}
                                                </div>
                                                {a.toolsUsed?.length > 0 && (
                                                    <p className="text-[10px] text-neutral-500 font-mono mt-0.5 truncate max-w-[240px]">
                                                        tools: {a.toolsUsed.join(', ')}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="py-2.5 px-3 text-right font-mono text-cyan-300 tabular-nums">
                                                {a.promptTokens.toLocaleString()}
                                            </td>
                                            <td className="py-2.5 px-3 text-right font-mono text-amber-300 tabular-nums">
                                                {a.reasoningTokens.toLocaleString()}
                                            </td>
                                            <td className="py-2.5 px-3 text-right font-mono text-emerald-300 tabular-nums">
                                                {a.completionTokens.toLocaleString()}
                                            </td>
                                            <td className="py-2.5 px-3 text-right font-mono font-bold text-purple-200 whitespace-nowrap tabular-nums">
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
                                            <td className="py-2.5 px-3 text-right font-mono text-neutral-400 whitespace-nowrap tabular-nums">
                                                {a.latencyMs ? `${a.latencyMs}ms` : '—'}
                                            </td>
                                            <td className="py-2.5 px-3 text-right">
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
