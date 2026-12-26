'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import profileImg from '@/assets/profile1.jpeg';
import {
    Lock,
    MessageSquare,
    Mail,
    ThumbsUp,
    ThumbsDown,
    UserCheck,
    RefreshCw,
    Download,
    LogOut,
    Trash2,
    Search,
    ChevronDown,
    ChevronRight,
    MapPin,
    Clock,
    Database,
    ArrowLeft,
    Copy,
    Check,
    Wrench,
    BrainCircuit,
    Building2,
    ShieldCheck,
    X,
    Eye,
    EyeOff,
    Monitor,
    Info,
    Inbox,
    Globe,
    Bot,
    Compass,
    Timer,
    ArrowUpRight,
    Smartphone,
    Laptop,
    Network,
    Server,
    Wifi,
    BarChart3,
    Cpu,
    FileText,
    MousePointerClick,
} from 'lucide-react';
import { CustomSelect } from '@/components/ui/custom-select';
import { CustomPagination } from '@/components/ui/custom-pagination';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { AccessibilityMenu } from '@/components/ui/accessibility-menu';
import { AnalyticsPanel } from '@/components/admin/analytics-panel';
import { AdminDashboardSkeleton } from '@/components/ui/skeleton';
import { showAppToast } from '@/components/ui/toast-provider';
import { classifyVisitTraffic, formatVisitorDisplayIdentity } from '@/lib/visitor-classifier';

function formatTime(iso) {
    if (!iso) return '—';
    try {
        return new Date(iso).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
        });
    } catch {
        return iso;
    }
}

function formatDuration(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
}

function formatCompact(n) {
    const v = Number(n) || 0;
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 10_000) return `${(v / 1_000).toFixed(1)}K`;
    return v.toLocaleString();
}

function getStorageLabel(mode) {
    if (mode === 'upstash_redis') return 'Upstash Redis';
    if (mode === 'vercel_blob') return 'Vercel Blob (Private)';
    if (mode === 'github_gist') return 'GitHub Gist (Private)';
    return 'Local JSON (.data/)';
}

function ConversationTurns({ conversation, copyText, copiedId, onDelete }) {
    if (!conversation) return null;
    const turns = conversation.turns || [];

    return (
        <div className="flex flex-col h-full">
            {/* Thread Header */}
            <div className="p-4 sm:p-5 border-b border-neutral-800/90 bg-[#0e131d]/90 space-y-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                        <h2 className="text-base sm:text-lg font-bold text-neutral-100 leading-snug break-words">
                            {conversation.title || 'Untitled Conversation'}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
                            <span className="inline-flex items-center gap-1.5">
                                <Clock size={12} className="text-neutral-500" />
                                {formatTime(conversation.updatedAt)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <MapPin size={12} className="text-neutral-500" />
                                {conversation.location || 'Local / Direct'}
                            </span>
                            {conversation.userAgent && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Monitor size={12} className="text-neutral-500" />
                                    {conversation.userAgent}
                                </span>
                            )}
                            {conversation.ip && (
                                <span className="font-mono text-[11px] text-neutral-400">
                                    IP: {conversation.ip}
                                    {conversation.reverseDns ? ` (${conversation.reverseDns})` : ''}
                                </span>
                            )}
                            {(conversation.isp || conversation.asn) && (
                                <span className="text-[11px] text-neutral-500">
                                    {[conversation.asn, conversation.isp].filter(Boolean).join(' · ')}
                                </span>
                            )}
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-[11px] font-medium text-teal-300">
                                {turns.length} {turns.length === 1 ? 'turn' : 'turns'}
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onDelete('conversation', conversation.sessionId)}
                        aria-label="Delete conversation log"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-800 bg-neutral-900/90 text-xs text-neutral-400 hover:text-rose-300 hover:border-rose-500/40 hover:bg-rose-500/10 transition-colors shrink-0"
                    >
                        <Trash2 size={13} />
                        <span className="hidden sm:inline">Delete</span>
                    </button>
                </div>

                {/* Verified Chatbot User Profile Strip */}
                {(conversation.visitorName || conversation.visitorEmail || conversation.visitorCompany) && (
                    <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/90">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                            {conversation.visitorName && (
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-500/15 border border-teal-500/30 text-teal-300">
                                    <UserCheck size={12} />
                                    {conversation.visitorName}
                                </span>
                            )}
                            {conversation.visitorCompany && (
                                <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-300">
                                    <Building2 size={12} />
                                    {conversation.visitorCompany}
                                </span>
                            )}
                            {conversation.visitorEmail && (
                                <span className="text-xs text-neutral-300 truncate">
                                    {conversation.visitorEmail}
                                </span>
                            )}
                        </div>
                        {conversation.visitorEmail && (
                            <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => copyText(`conv-${conversation.sessionId}`, conversation.visitorEmail)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-neutral-700 text-[11px] font-medium text-neutral-300 hover:text-white transition-colors"
                                >
                                    {copiedId === `conv-${conversation.sessionId}` ? (
                                        <Check size={11} className="text-emerald-400" />
                                    ) : (
                                        <Copy size={11} />
                                    )}
                                    {copiedId === `conv-${conversation.sessionId}` ? 'Copied' : 'Copy'}
                                </button>
                                <a
                                    href={`mailto:${conversation.visitorEmail}?subject=${encodeURIComponent('Following up from Ishan Chakraborty Portfolio')}`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-500/20 border border-teal-500/35 text-[11px] font-medium text-teal-300 hover:bg-teal-500/30 transition-colors"
                                >
                                    <Mail size={11} />
                                    Email
                                </a>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Transcript Turns */}
            <div className="p-4 sm:p-5 space-y-4 overflow-y-auto chatbot-scroll max-h-[68vh]">
                {turns.length === 0 ? (
                    <p className="text-xs text-neutral-500 text-center py-6">No turns recorded in this session.</p>
                ) : (
                    turns.map((t, index) => (
                        <div
                            key={t.id || index}
                            className="rounded-xl border border-neutral-800/90 bg-[#090d14] p-4 space-y-3"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-neutral-800/70 text-[11px] text-neutral-500">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-md bg-neutral-900 border border-neutral-800 text-neutral-300 font-medium">
                                        Turn #{index + 1}
                                    </span>
                                    {t.mode && (
                                        <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-neutral-800 text-neutral-400">
                                            {t.mode}
                                        </span>
                                    )}
                                    {t.activeSection && (
                                        <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-neutral-800 text-neutral-400">
                                            #{t.activeSection}
                                        </span>
                                    )}
                                    {t.model && (
                                        <span className="px-2 py-0.5 rounded-md bg-teal-500/10 border border-teal-500/25 font-mono text-[10.5px] text-teal-300">
                                            {t.model}
                                        </span>
                                    )}
                                    {t.requestedModel && t.requestedModel !== t.model && (
                                        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 font-mono text-[10px] text-amber-300">
                                            requested: {t.requestedModel}
                                        </span>
                                    )}
                                    {t.usage && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/25 font-mono text-[10.5px] text-purple-300">
                                            <Cpu size={10} />
                                            {t.usage.totalTokens} tok ({t.usage.promptTokens} in · {t.usage.completionTokens} out)
                                        </span>
                                    )}
                                </div>
                                <span className="tabular-nums text-[11px] text-neutral-500">
                                    {formatTime(t.ts)}
                                    {typeof t.durationMs === 'number' ? ` · ${t.durationMs}ms` : ''}
                                </span>
                            </div>

                            <div className="rounded-xl bg-teal-500/[0.08] border border-teal-500/25 p-3 space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 block">
                                    Visitor Asked
                                </span>
                                <p className="text-xs sm:text-[13px] text-neutral-100 leading-relaxed whitespace-pre-wrap">
                                    {t.userMessage}
                                </p>
                            </div>

                            {t.toolsUsed?.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mr-1">
                                        Tools:
                                    </span>
                                    {t.toolsUsed.map((tl, ti) => (
                                        <span
                                            key={`${tl}-${ti}`}
                                            className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-300 font-mono"
                                        >
                                            <Wrench size={10} /> {tl}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {t.reasoning && (
                                <details className="rounded-xl border border-purple-500/25 bg-purple-500/[0.05] px-3 py-2 text-xs text-neutral-400">
                                    <summary className="cursor-pointer inline-flex items-center gap-1.5 text-purple-300 font-medium select-none">
                                        <BrainCircuit size={12} /> View Model Reasoning
                                    </summary>
                                    <pre className="mt-2 pt-2 border-t border-purple-500/15 whitespace-pre-wrap font-mono text-[11px] text-neutral-300 leading-relaxed">
                                        {t.reasoning}
                                    </pre>
                                </details>
                            )}

                            <div className="rounded-xl bg-neutral-950/90 border border-neutral-800/90 p-3 space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 block">
                                    Ishan AI Replied
                                </span>
                                <p className="text-xs sm:text-[13px] text-neutral-300 whitespace-pre-wrap leading-relaxed">
                                    {t.assistantMessage}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default function AdminDashboardPage() {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [authenticated, setAuthenticated] = useState(false);
    const [adminEmail, setAdminEmail] = useState('');
    const [loginEmail, setLoginEmail] = useState('');
    const [passphrase, setPassphrase] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [authError, setAuthError] = useState('');
    const [loggingIn, setLoggingIn] = useState(false);

    const [data, setData] = useState(null);
    const [tab, setTab] = useState('analytics'); // 'analytics' | 'visits' | 'conversations' | 'visitors' | 'enquiries' | 'feedback'
    const [query, setQuery] = useState('');
    const [visitFilter, setVisitFilter] = useState('humans'); // 'humans' | 'all' | 'chatbot' | 'browsed' | 'identified' | 'bots'
    const [ratingFilter, setRatingFilter] = useState('all');
    const [purgingBots, setPurgingBots] = useState(false);
    const [selectedSessionId, setSelectedSessionId] = useState(null);
    const [mobileExpandedId, setMobileExpandedId] = useState(null);
    const [copiedId, setCopiedId] = useState(null);
    const [pagesState, setPagesState] = useState({
        visits: { page: 1, size: 6 },
        conversations: { page: 1, size: 8 },
        visitors: { page: 1, size: 6 },
        enquiries: { page: 1, size: 6 },
        feedback: { page: 1, size: 6 },
    });

    const setTabPage = (key, nextPage) =>
        setPagesState((prev) => ({ ...prev, [key]: { ...prev[key], page: nextPage } }));
    const setTabSize = (key, nextSize) =>
        setPagesState((prev) => ({ ...prev, [key]: { page: 1, size: nextSize } }));

    const slicePaginated = (list, key) => {
        const cfg = pagesState[key] || { page: 1, size: 6 };
        if (cfg.size === 'all') return { items: list, safePage: 1, size: 'all' };
        const sz = Math.max(1, Number(cfg.size) || 6);
        const maxPg = Math.max(1, Math.ceil(list.length / sz));
        const safePage = Math.min(cfg.page, maxPg);
        return {
            items: list.slice((safePage - 1) * sz, safePage * sz),
            safePage,
            size: sz,
        };
    };

    const fetchDashboard = useCallback(async (isManualRefresh = false) => {
        if (isManualRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        try {
            const res = await fetch('/api/admin', { cache: 'no-store' });
            if (res.status === 401) {
                setAuthenticated(false);
                setAdminEmail('');
                setData(null);
                return;
            }
            const json = await res.json();
            if (res.ok && json.authenticated) {
                setAuthenticated(true);
                setAdminEmail(json.adminEmail || '');
                setData(json);
                setAuthError('');
            } else {
                setAuthError(json.error || 'Could not load admin dashboard.');
            }
        } catch {
            setAuthError('Network error while loading admin dashboard.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard(false);
    }, [fetchDashboard]);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!loginEmail.trim() || !passphrase.trim()) return;
        setLoggingIn(true);
        setAuthError('');
        try {
            const res = await fetch('/api/admin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: loginEmail.trim(), passphrase }),
            });
            const json = await res.json().catch(() => ({}));
            if (res.ok && json.authenticated) {
                setPassphrase('');
                await fetchDashboard(false);
            } else {
                setAuthError(json.error || 'Access denied. Invalid email or admin password.');
            }
        } catch {
            setAuthError('Login failed. Please try again.');
        } finally {
            setLoggingIn(false);
        }
    };

    const handleLogout = async () => {
        await fetch('/api/admin?action=logout', { method: 'DELETE' });
        setAuthenticated(false);
        setAdminEmail('');
        setData(null);
        setSelectedSessionId(null);
    };

    const handleDelete = async (type, id) => {
        await fetch(`/api/admin?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
        });
        if (type === 'conversation' && selectedSessionId === id) {
            setSelectedSessionId(null);
        }
        await fetchDashboard(true);
    };

    const handlePurgeBots = async () => {
        if (purgingBots) return;
        setPurgingBots(true);
        try {
            const res = await fetch('/api/admin?action=purge_bots', { method: 'DELETE' });
            const json = await res.json().catch(() => ({}));
            await fetchDashboard(true);
            showAppToast({
                title: 'Bot Traffic Cleared',
                description: `Removed ${json.removed ?? 0} automated crawler records from cloud storage.`,
                tone: 'success',
            });
        } finally {
            setPurgingBots(false);
        }
    };

    const handleExportJson = () => {
        if (!data) return;
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ishan-portfolio-admin-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const copyText = async (key, text) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedId(key);
            setTimeout(() => setCopiedId(null), 1600);
        } catch {
            /* ignore */
        }
    };

    const openConversationFromVisit = (sessionId) => {
        if (!sessionId) return;
        setSelectedSessionId(sessionId);
        setMobileExpandedId(sessionId);
        setTab('conversations');
    };

    const conversationSessionIds = useMemo(
        () => new Set((data?.conversations || []).map((c) => c.sessionId).filter(Boolean)),
        [data]
    );

    // Map per-person AI token usage for Chatbot Users tab
    const tokensByVisitor = useMemo(() => {
        const map = new Map();
        for (const a of data?.aiUsage || []) {
            const keys = [a.visitorEmail?.toLowerCase(), a.visitorId].filter(Boolean);
            for (const k of keys) {
                map.set(k, (map.get(k) || 0) + Number(a.totalTokens || 0));
            }
        }
        return map;
    }, [data]);

    const botVisitsCount = useMemo(
        () => (data?.visits || []).filter((v) => classifyVisitTraffic(v).isBot).length,
        [data]
    );
    const humanVisitsCount = useMemo(
        () => Math.max(0, (data?.visits || []).length - botVisitsCount),
        [data, botVisitsCount]
    );

    const filteredVisits = useMemo(() => {
        let list = data?.visits || [];
        if (visitFilter === 'humans') {
            list = list.filter((v) => !classifyVisitTraffic(v).isBot);
        } else if (visitFilter === 'bots') {
            list = list.filter((v) => classifyVisitTraffic(v).isBot);
        } else if (visitFilter === 'chatbot') {
            list = list.filter((v) => v.usedChatbot);
        } else if (visitFilter === 'browsed') {
            list = list.filter((v) => !v.usedChatbot && !classifyVisitTraffic(v).isBot);
        } else if (visitFilter === 'identified') {
            list = list.filter((v) => Boolean(v.visitorName || v.visitorEmail));
        }
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((v) =>
            `${v.visitorName || ''} ${v.visitorEmail || ''} ${v.visitorCompany || ''} ${v.location || ''} ${v.trafficSource || ''} ${v.referrer || ''} ${v.userAgent || ''} ${v.ip || ''} ${v.networkIp || ''} ${v.reverseDns || ''} ${v.networkDomain || ''} ${v.isp || ''} ${v.asn || ''} ${(v.pagesVisited || []).join(' ')} ${(v.sectionsViewed || []).join(' ')}`
                .toLowerCase()
                .includes(q)
        );
    }, [data, query, visitFilter]);

    const filteredConversations = useMemo(() => {
        const list = data?.conversations || [];
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((c) => {
            const hay = `${c.title} ${c.visitorName || ''} ${c.visitorEmail || ''} ${c.visitorCompany || ''} ${c.location} ${c.userAgent} ${c.ip || ''} ${(c.turns || [])
                .map((t) => `${t.userMessage} ${t.assistantMessage}`)
                .join(' ')}`.toLowerCase();
            return hay.includes(q);
        });
    }, [data, query]);

    const activeConversation = useMemo(() => {
        if (filteredConversations.length === 0) return null;
        if (selectedSessionId) {
            const found = filteredConversations.find((c) => c.sessionId === selectedSessionId);
            if (found) return found;
        }
        return filteredConversations[0];
    }, [filteredConversations, selectedSessionId]);

    const filteredVisitors = useMemo(() => {
        const list = data?.visitors || [];
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((v) =>
            `${v.name || ''} ${v.email || ''} ${v.company || ''} ${v.location || ''} ${v.userAgent || ''} ${v.trafficSource || ''} ${v.ip || ''} ${v.networkIp || ''} ${v.reverseDns || ''} ${v.isp || ''} ${v.asn || ''}`
                .toLowerCase()
                .includes(q)
        );
    }, [data, query]);

    const filteredEnquiries = useMemo(() => {
        const list = data?.enquiries || [];
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((e) =>
            `${e.name} ${e.email} ${e.company || ''} ${e.inquiryType} ${e.message} ${e.location}`
                .toLowerCase()
                .includes(q)
        );
    }, [data, query]);

    const filteredFeedback = useMemo(() => {
        let list = data?.feedback || [];
        if (ratingFilter !== 'all') {
            list = list.filter((f) => f.rating === ratingFilter);
        }
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((f) =>
            `${f.question} ${f.answerSnippet} ${f.comment} ${f.visitorName || ''} ${f.visitorEmail || ''} ${f.visitorCompany || ''} ${f.location}`
                .toLowerCase()
                .includes(q)
        );
    }, [data, query, ratingFilter]);

    if (loading) {
        return <AdminDashboardSkeleton />;
    }

    if (!authenticated) {
        return (
            <div className="min-h-screen bg-[#07090d] text-neutral-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full bg-teal-500/10 blur-[120px]"
                />
                <div className="relative w-full max-w-md rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)] space-y-6">
                    <div className="flex items-center gap-3.5">
                        <div className="relative w-12 h-12 rounded-2xl overflow-hidden ring-2 ring-teal-400/60 shadow-[0_0_24px_rgba(20,184,166,0.25)] shrink-0">
                            <Image
                                src={profileImg}
                                alt="Ishan Chakraborty"
                                fill
                                className="object-cover object-top"
                                sizes="48px"
                                priority
                            />
                            <span
                                className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-teal-500 text-neutral-950 flex items-center justify-center ring-2 ring-[#0c1018]"
                                aria-hidden="true"
                            >
                                <Lock size={9} />
                            </span>
                        </div>
                        <div className="min-w-0">
                            <h1 className="text-lg font-bold tracking-tight text-neutral-100">
                                Ishan Portfolio — Admin Login
                            </h1>
                            <p className="text-xs text-neutral-400 mt-0.5">
                                Restricted strictly to Ishan Chakraborty&apos;s authorized emails
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-1.5">
                            <label htmlFor="admin-email" className="block text-xs font-medium text-neutral-300">
                                Authorized Admin Email
                            </label>
                            <input
                                id="admin-email"
                                type="email"
                                required
                                autoFocus
                                autoComplete="email"
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                placeholder="ishanrock1234@gmail.com"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-teal-500 transition-colors"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="admin-pass" className="block text-xs font-medium text-neutral-300">
                                Admin Password
                            </label>
                            <div className="relative">
                                <input
                                    id="admin-pass"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    autoComplete="current-password"
                                    value={passphrase}
                                    onChange={(e) => setPassphrase(e.target.value)}
                                    placeholder="Enter your admin password…"
                                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-teal-500 transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-neutral-200 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        {authError && (
                            <p
                                role="alert"
                                className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5"
                            >
                                {authError}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loggingIn}
                            className="w-full py-2.5 rounded-xl bg-teal-500 text-neutral-950 font-bold text-sm hover:bg-teal-400 disabled:opacity-50 transition-colors"
                        >
                            {loggingIn ? 'Verifying Credentials…' : 'Sign In to Admin Dashboard'}
                        </button>
                    </form>

                    <div className="pt-4 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-500">
                        <Link href="/" className="inline-flex items-center gap-1.5 hover:text-teal-400 transition-colors">
                            <ArrowLeft size={13} /> Back to Portfolio
                        </Link>
                        <span className="inline-flex items-center gap-1.5 text-teal-400/90 font-medium">
                            <ShieldCheck size={13} /> Owner Only
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    const stats = data?.stats || {};
    const metricCards = [
        {
            label: 'Portfolio Visits',
            value: formatCompact(stats.totalVisits ?? 0),
            sub: `${stats.uniquePortfolioVisitors ?? 0} unique · ${stats.totalPageViews ?? 0} views`,
            icon: Globe,
            iconBg: 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400',
        },
        {
            label: 'AI Tokens Used',
            value: formatCompact(stats.totalTokens ?? 0),
            sub: `${stats.totalAiCalls ?? 0} calls (${formatCompact(stats.promptTokens ?? 0)} in)`,
            icon: Cpu,
            iconBg: 'bg-purple-500/10 border-purple-500/25 text-purple-400',
        },
        {
            label: 'Chatbot Users',
            value: formatCompact(stats.chatbotUsersCount ?? 0),
            sub: `${stats.totalVisitors ?? 0} identified leads`,
            icon: Bot,
            iconBg: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
        },
        {
            label: 'Conversations',
            value: formatCompact(stats.totalConversations ?? 0),
            sub: `${stats.totalQuestions ?? 0} prompts asked`,
            icon: MessageSquare,
            iconBg: 'bg-teal-500/10 border-teal-500/25 text-teal-400',
        },
        {
            label: 'Enquiries',
            value: formatCompact(stats.totalEnquiries ?? 0),
            sub: 'Direct contact forms',
            icon: Mail,
            iconBg: 'bg-amber-500/10 border-amber-500/25 text-amber-400',
        },
        {
            label: 'Feedback',
            isFeedback: true,
            up: stats.thumbsUp ?? 0,
            down: stats.thumbsDown ?? 0,
            icon: ThumbsUp,
            iconBg: 'bg-blue-500/10 border-blue-500/25 text-blue-400',
        },
    ];

    const tabs = [
        { id: 'analytics', label: 'Analytics', count: (data?.aiUsage || []).length, icon: BarChart3 },
        { id: 'visits', label: 'Portfolio Visits', count: humanVisitsCount, icon: Globe },
        { id: 'conversations', label: 'Conversations', count: (data?.conversations || []).length, icon: MessageSquare },
        { id: 'visitors', label: 'Chatbot Users', count: (data?.visitors || []).length, icon: UserCheck },
        { id: 'enquiries', label: 'Enquiries', count: (data?.enquiries || []).length, icon: Mail },
        { id: 'feedback', label: 'Feedback', count: (data?.feedback || []).length, icon: ThumbsUp },
    ];

    return (
        <div className="min-h-screen bg-[#07090d] text-neutral-100 flex flex-col">
            {/* Full-Width Sticky Top Command Bar */}
            <header className="sticky top-0 z-30 border-b border-neutral-800/90 bg-[#07090d]/95 backdrop-blur-md">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900/90 border border-neutral-800 text-xs font-medium text-neutral-300 hover:text-teal-300 hover:border-teal-500/40 transition-colors shrink-0"
                        >
                            <ArrowLeft size={13} />
                            <span className="hidden sm:inline">Portfolio</span>
                        </Link>

                        <span className="h-5 w-px bg-neutral-800 hidden sm:block shrink-0" aria-hidden="true" />

                        <div className="flex items-center gap-3 min-w-0">
                            <div className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-teal-400/60 shadow-[0_0_16px_rgba(20,184,166,0.25)] shrink-0">
                                <Image
                                    src={profileImg}
                                    alt="Ishan Chakraborty Admin Logo"
                                    fill
                                    className="object-cover object-top"
                                    sizes="36px"
                                    priority
                                />
                                <span
                                    className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#07090d]"
                                    aria-hidden="true"
                                />
                            </div>
                            <div className="min-w-0">
                                <h1 className="text-sm sm:text-base font-bold tracking-tight text-neutral-100 whitespace-nowrap">
                                    Ishan Admin
                                </h1>
                                <p className="text-[11px] text-neutral-400 hidden md:block whitespace-nowrap">
                                    GA4 Analytics, AI Tokens &amp; Visitor Inbox
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <div className="hidden xl:flex items-center gap-2">
                            {adminEmail && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-medium text-emerald-300 whitespace-nowrap">
                                    <ShieldCheck size={12} />
                                    {adminEmail}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/25 text-[11px] font-medium text-teal-300 whitespace-nowrap">
                                <Database size={12} />
                                {getStorageLabel(data?.storageMode)}
                            </span>
                            {data?.storageMode === 'github_gist' && data?.gistId && (
                                <button
                                    type="button"
                                    onClick={() => copyText('gist', data.gistId)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-neutral-700 text-[11px] text-neutral-300 hover:text-white whitespace-nowrap transition-colors"
                                >
                                    {copiedId === 'gist' ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                                    Gist: {data.gistId.slice(0, 8)}…
                                </button>
                            )}
                        </div>

                        <span className="hidden xl:block h-5 w-px bg-neutral-800/90 shrink-0" aria-hidden="true" />

                        <div className="flex items-center gap-2 flex-nowrap shrink-0">
                            <LanguageSwitcher compact />
                            <AccessibilityMenu compact />
                            <button
                                type="button"
                                onClick={() => fetchDashboard(true)}
                                disabled={refreshing}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-200 hover:border-teal-500/40 hover:text-white transition-colors whitespace-nowrap disabled:opacity-60"
                            >
                                <RefreshCw size={13} className={refreshing ? 'animate-spin text-teal-400' : ''} />
                                <span className="hidden sm:inline">Refresh</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleExportJson}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-200 hover:border-blue-500/40 hover:text-white transition-colors whitespace-nowrap"
                            >
                                <Download size={13} />
                                <span className="hidden sm:inline">Export JSON</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-300 hover:bg-rose-500/20 hover:border-rose-400/50 transition-colors whitespace-nowrap"
                            >
                                <LogOut size={13} />
                                <span className="hidden sm:inline">Sign Out</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="xl:hidden border-t border-neutral-800/70 bg-[#0a0d14]">
                    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center gap-2">
                        {adminEmail && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-medium text-emerald-300">
                                <ShieldCheck size={11} />
                                {adminEmail}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/25 text-[11px] font-medium text-teal-300">
                            <Database size={11} />
                            {getStorageLabel(data?.storageMode)}
                        </span>
                        {data?.storageMode === 'github_gist' && data?.gistId && (
                            <button
                                type="button"
                                onClick={() => copyText('gist', data.gistId)}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-neutral-700 text-[11px] text-neutral-300"
                            >
                                {copiedId === 'gist' ? <Check size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                Gist: {data.gistId.slice(0, 8)}…
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Dashboard Body */}
            <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
                {data?.storageMode === 'local_json' && (
                    <div className="flex items-start sm:items-center gap-3 px-4 py-3.5 rounded-2xl bg-teal-500/[0.06] border border-teal-500/20 text-xs text-neutral-300">
                        <Info size={15} className="text-teal-400 shrink-0 mt-0.5 sm:mt-0" />
                        <p className="leading-relaxed">
                            Currently using local storage (<code className="text-teal-300 font-mono">.data/</code>). Connect{' '}
                            <code className="text-teal-300 font-mono">Vercel Blob</code>,{' '}
                            <code className="text-teal-300 font-mono">Upstash Redis</code>, or{' '}
                            <code className="text-teal-300 font-mono">GITHUB_STORAGE_TOKEN</code> in Vercel Environment Variables for persistent cloud sync.
                        </p>
                    </div>
                )}

                {/* Top 6-Column Overview KPI Strip (hidden when on Analytics tab since Analytics renders its own date-scoped GA4 KPI strip!) */}
                {tab !== 'analytics' && (
                    <section aria-label="Dashboard summary metrics" className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
                        {metricCards.map((card) => {
                            const Icon = card.icon;
                            return (
                                <div
                                    key={card.label}
                                    className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 hover:border-neutral-700 transition-colors p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0"
                                >
                                    <div className="flex items-center justify-between gap-2 min-w-0">
                                        <span className="text-xs font-medium text-neutral-400 truncate">
                                            {card.label}
                                        </span>
                                        <span
                                            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${card.iconBg}`}
                                        >
                                            <Icon size={14} />
                                        </span>
                                    </div>

                                    {card.isFeedback ? (
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-3 tabular-nums">
                                                <span className="inline-flex items-center gap-1 text-lg font-bold text-emerald-300">
                                                    <ThumbsUp size={13} />
                                                    {card.up}
                                                </span>
                                                <span className="text-neutral-700">/</span>
                                                <span className="inline-flex items-center gap-1 text-lg font-bold text-rose-300">
                                                    <ThumbsDown size={13} />
                                                    {card.down}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-neutral-500">Helpful vs. Needs work</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-0.5 min-w-0">
                                            <p className="text-2xl font-bold tracking-tight text-neutral-100 tabular-nums">
                                                {card.value}
                                            </p>
                                            <p className="text-[11px] text-neutral-500 truncate">{card.sub}</p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </section>
                )}

                {/* Unified 6-Tab Navigation + Global Search Toolbar (Overflow-proof across all viewports & languages) */}
                <section className="rounded-2xl bg-[#0c1018] border border-neutral-800/90 p-3 sm:p-4 shadow-[0_8px_28px_rgba(0,0,0,0.28)] flex flex-wrap items-center justify-between gap-3">
                    <div
                        role="tablist"
                        aria-label="Admin dashboard sections"
                        className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 w-full sm:w-auto min-w-0"
                    >
                        {tabs.map((t) => {
                            const Icon = t.icon;
                            const active = tab === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setTab(t.id)}
                                    className={`inline-flex items-center justify-between sm:justify-start gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all border min-w-0 ${
                                        active
                                            ? 'bg-teal-500/15 text-teal-300 border-teal-500/35 shadow-[0_0_16px_rgba(20,184,166,0.12)]'
                                            : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.035] border-transparent bg-neutral-950/50 sm:bg-transparent'
                                    }`}
                                >
                                    <span className="inline-flex items-center gap-1.5 min-w-0">
                                        <Icon size={13} className="shrink-0" />
                                        <span className="truncate">{t.label}</span>
                                    </span>
                                    <span
                                        className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-semibold tabular-nums shrink-0 ${
                                            active
                                                ? 'bg-teal-500/25 text-teal-200'
                                                : 'bg-neutral-900 text-neutral-500'
                                        }`}
                                    >
                                        {t.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div
                        className={`flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full sm:w-auto sm:flex-1 min-w-0 max-w-full ${
                            tab === 'visits'
                                ? 'sm:min-w-[480px]'
                                : tab === 'feedback'
                                  ? 'sm:min-w-[420px]'
                                  : 'sm:min-w-[260px]'
                        }`}
                    >
                        <div className="relative flex-1 min-w-[200px]">
                            <Search
                                size={14}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                            />
                            <input
                                type="search"
                                name="admin_filter_query"
                                autoComplete="off"
                                spellCheck={false}
                                data-lpignore="true"
                                data-1p-ignore="true"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Filter visitors, AI models, pages, IPs…"
                                className="w-full pl-9 pr-8 py-2 rounded-xl bg-neutral-950/95 border border-neutral-800 hover:border-neutral-700 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60 focus:ring-2 focus:ring-teal-500/15 transition-all"
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    aria-label="Clear filter"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-neutral-500 hover:text-neutral-200"
                                >
                                    <X size={13} />
                                </button>
                            )}
                        </div>
                        {tab === 'visits' && (
                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto shrink-0">
                                <div className="flex-1 sm:w-48">
                                    <CustomSelect
                                        ariaLabel="Filter portfolio visits"
                                        value={visitFilter}
                                        onChange={setVisitFilter}
                                        options={[
                                            { value: 'humans', label: `Real Visitors (${humanVisitsCount})`, icon: Globe },
                                            { value: 'identified', label: 'Verified Leads', icon: UserCheck },
                                            { value: 'chatbot', label: 'Used Chatbot', icon: Bot },
                                            { value: 'browsed', label: 'Browsed Only', icon: Eye },
                                            { value: 'bots', label: `Cloud Bots (${botVisitsCount})`, icon: Server },
                                            { value: 'all', label: `All Records (${(data?.visits || []).length})` },
                                        ]}
                                    />
                                </div>
                                {botVisitsCount > 0 && (
                                    <button
                                        type="button"
                                        disabled={purgingBots}
                                        onClick={handlePurgeBots}
                                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 whitespace-nowrap transition-colors"
                                    >
                                        <Trash2 size={12} />
                                        {purgingBots ? 'Purging…' : `Purge ${botVisitsCount} Bots`}
                                    </button>
                                )}
                            </div>
                        )}
                        {tab === 'feedback' && (
                            <div className="w-full sm:w-44 shrink-0">
                                <CustomSelect
                                    ariaLabel="Filter by rating"
                                    value={ratingFilter}
                                    onChange={setRatingFilter}
                                    options={[
                                        { value: 'all', label: 'All Ratings' },
                                        { value: 'up', label: 'Thumbs Up', icon: ThumbsUp },
                                        { value: 'down', label: 'Thumbs Down', icon: ThumbsDown },
                                    ]}
                                />
                            </div>
                        )}
                    </div>
                </section>

                {/* TAB 0: CUSTOM GA4 ANALYTICS & AI TOKEN OBSERVABILITY */}
                {tab === 'analytics' && (
                    <AnalyticsPanel
                        data={data}
                        query={query}
                        onDeleteAiUsage={(id) => handleDelete('ai_usage', id)}
                        onPurgeBots={handlePurgeBots}
                        onJumpToVisit={(filterHint) => {
                            if (typeof filterHint === 'string' && filterHint) {
                                setQuery(filterHint);
                            }
                            setTab('visits');
                        }}
                    />
                )}

                {/* TAB 1: PORTFOLIO VISITS (Detailed People, Pages, Scroll %, Events, IP/Network/DNS) */}
                {tab === 'visits' && (
                    <>
                        {filteredVisits.length === 0 ? (
                            <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] py-16 px-6 text-center space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 mx-auto flex items-center justify-center text-neutral-500">
                                    <Globe size={22} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-neutral-200">
                                        {query || visitFilter !== 'all'
                                            ? 'No matching portfolio visits'
                                            : 'No portfolio visits recorded yet'}
                                    </p>
                                    <p className="text-xs text-neutral-500 max-w-md mx-auto">
                                        Every visitor who opens your portfolio URL is logged automatically with pages visited, scroll depth, clicks, IP/Network/DNS, location, device, and chatbot usage.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-5">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                {slicePaginated(filteredVisits, 'visits').items.map((v) => {
                                    const idMeta = formatVisitorDisplayIdentity(v);
                                    const DeviceIcon = v.deviceType === 'Mobile' ? Smartphone : Laptop;
                                    const firstSession = (v.chatSessions || []).find((sid) =>
                                        conversationSessionIds.has(sid)
                                    );
                                    const pagesList =
                                        Array.isArray(v.pagesVisited) && v.pagesVisited.length > 0
                                            ? v.pagesVisited
                                            : [v.path || '/'];

                                    return (
                                        <div
                                            key={v.visitId || v.id}
                                            className={`rounded-2xl border bg-[#0c1018] p-5 flex flex-col justify-between gap-4 transition-colors ${
                                                idMeta.isBot
                                                    ? 'border-amber-500/25 hover:border-amber-500/45'
                                                    : 'border-neutral-800/90 hover:border-teal-500/35'
                                            }`}
                                        >
                                            <div className="space-y-3.5">
                                                {/* Visit Card Header */}
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0 space-y-1">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <h3 className="text-sm font-bold text-neutral-100 truncate">
                                                                {idMeta.title}
                                                            </h3>
                                                            {idMeta.isBot ? (
                                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-amber-500/15 border-amber-500/35 text-amber-300">
                                                                    Automated Bot
                                                                </span>
                                                            ) : (
                                                                <span
                                                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                                                        v.isReturning
                                                                            ? 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                                                                            : 'bg-cyan-500/10 border-cyan-500/25 text-cyan-300'
                                                                    }`}
                                                                >
                                                                    {v.isReturning ? 'Returning' : 'New'}
                                                                </span>
                                                            )}
                                                            {v.visitorCompany && (
                                                                <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300">
                                                                    <Building2 size={10} /> {v.visitorCompany}
                                                                </span>
                                                            )}
                                                            {v.usedChatbot ? (
                                                                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                                                                    <Bot size={10} /> Used Chatbot
                                                                </span>
                                                            ) : v.chatbotOpened ? (
                                                                <span className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
                                                                    <Bot size={10} /> Opened Chatbot
                                                                </span>
                                                            ) : !idMeta.isBot ? (
                                                                <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-white/5 border border-neutral-800 text-neutral-400">
                                                                    Browsed Only
                                                                </span>
                                                            ) : null}
                                                        </div>

                                                        <p className="text-xs text-neutral-400 truncate" title={idMeta.subtitle}>
                                                            {idMeta.subtitle}
                                                            {v.language ? ` · Lang ${v.language}` : ''}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete('visit', v.visitId || v.id)}
                                                        aria-label="Delete visit log"
                                                        className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 shrink-0"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>

                                                {/* Visit Telemetry Grid */}
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11.5px]">
                                                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-950/80 border border-neutral-800/80 min-w-0">
                                                        <MapPin size={13} className="text-teal-400 shrink-0" />
                                                        <span className="text-neutral-200 truncate">
                                                            {v.location || 'Local / Direct'}
                                                            {v.timezone ? ` · ${v.timezone}` : ''}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-950/80 border border-neutral-800/80 min-w-0">
                                                        <Compass size={13} className="text-blue-400 shrink-0" />
                                                        <span className="text-neutral-200 truncate">
                                                            Source: <strong>{v.trafficSource || 'Direct'}</strong>
                                                            {v.utmCampaign ? ` (${v.utmCampaign})` : ''}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-950/80 border border-neutral-800/80 min-w-0">
                                                        <DeviceIcon size={13} className="text-purple-400 shrink-0" />
                                                        <span className="text-neutral-300 truncate">
                                                            {v.userAgent || `${v.browser || 'Browser'} · ${v.deviceType || 'Desktop'}`}
                                                            {v.screen ? ` · ${v.screen}` : ''}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-950/80 border border-neutral-800/80 min-w-0">
                                                        <Timer size={13} className="text-amber-400 shrink-0" />
                                                        <span className="text-neutral-300 truncate tabular-nums">
                                                            <strong className="text-neutral-100">{formatDuration(v.durationSec)}</strong>
                                                            {` · ${v.maxScrollPct || 0}% scroll`}
                                                            {` · ${v.pageViews || 1} pg`}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Network, IP & Reverse DNS Telemetry Block */}
                                                <div className="rounded-xl bg-[#080c13] border border-neutral-800/90 p-3 space-y-2 text-[11px]">
                                                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-neutral-800/70">
                                                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-neutral-400">
                                                            <Network size={12} className="text-cyan-400" />
                                                            IP, Network &amp; DNS
                                                        </span>
                                                        <div className="flex items-center gap-1.5">
                                                            {v.ipVersion && (
                                                                <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25 text-[10px] font-mono text-cyan-300">
                                                                    {v.ipVersion}
                                                                </span>
                                                            )}
                                                            {v.edgePop && (
                                                                <span className="px-1.5 py-0.5 rounded bg-white/5 border border-neutral-800 text-[10px] font-mono text-neutral-400">
                                                                    Edge: {v.edgePop}
                                                                </span>
                                                            )}
                                                            {v.ip && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => copyText(`ip-${v.visitId}`, v.ip)}
                                                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 border border-neutral-700 text-[10px] text-neutral-300 hover:text-white transition-colors"
                                                                >
                                                                    {copiedId === `ip-${v.visitId}` ? (
                                                                        <Check size={10} className="text-emerald-400" />
                                                                    ) : (
                                                                        <Copy size={10} />
                                                                    )}
                                                                    {copiedId === `ip-${v.visitId}` ? 'Copied' : 'Copy IP'}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5">
                                                        <div className="min-w-0">
                                                            <span className="text-neutral-500 block text-[10px]">Client IP</span>
                                                            <span className="font-mono text-neutral-200 truncate block">
                                                                {v.ip || 'Unknown'}
                                                            </span>
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="text-neutral-500 block text-[10px]">Network / Proxy IP</span>
                                                            <span className="font-mono text-neutral-300 truncate block" title={v.networkIp || v.ip}>
                                                                {v.networkIp || v.ip || 'Direct'}
                                                            </span>
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="text-neutral-500 inline-flex items-center gap-1 text-[10px]">
                                                                <Server size={10} className="text-teal-400" /> Reverse DNS (PTR)
                                                            </span>
                                                            <span className="font-mono text-teal-300/90 truncate block" title={v.reverseDns || 'No PTR record'}>
                                                                {v.reverseDns || 'No PTR record'}
                                                            </span>
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="text-neutral-500 inline-flex items-center gap-1 text-[10px]">
                                                                <Wifi size={10} className="text-blue-400" /> ISP / ASN / Connection
                                                            </span>
                                                            <span className="text-neutral-300 truncate block" title={[v.asn, v.isp || v.org, v.networkDomain, v.clientConnection].filter(Boolean).join(' · ')}>
                                                                {[v.asn, v.isp || v.org, v.clientConnection].filter(Boolean).join(' · ') || 'Standard Network'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Pages Visited & Sections Viewed */}
                                                <div className="space-y-2">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="inline-flex items-center gap-1 text-[10.5px] text-neutral-500 font-medium mr-0.5">
                                                            <FileText size={10} className="text-cyan-400" /> Pages:
                                                        </span>
                                                        {pagesList.map((pg) => (
                                                            <span
                                                                key={pg}
                                                                className="text-[10.5px] px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/25 text-cyan-200 font-mono"
                                                            >
                                                                {pg}
                                                            </span>
                                                        ))}
                                                    </div>

                                                    {v.sectionsViewed?.length > 0 && (
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="text-[10.5px] text-neutral-500 font-medium mr-0.5">
                                                                Sections:
                                                            </span>
                                                            {v.sectionsViewed.map((sec) => (
                                                                <span
                                                                    key={sec}
                                                                    className="text-[10.5px] px-2 py-0.5 rounded-md bg-white/[0.04] border border-neutral-800 text-neutral-300 font-mono"
                                                                >
                                                                    #{sec}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {v.events?.length > 0 && (
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span className="inline-flex items-center gap-1 text-[10.5px] text-neutral-500 font-medium mr-0.5">
                                                                <MousePointerClick size={10} className="text-amber-400" /> Events:
                                                            </span>
                                                            {v.events.slice(-6).map((ev, idx) => (
                                                                <span
                                                                    key={`${ev.type}-${idx}`}
                                                                    title={ev.label || ev.type}
                                                                    className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-200"
                                                                >
                                                                    {ev.type.replace(/_/g, ' ')}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Footer Bar */}
                                            <div className="pt-3 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500">
                                                    <Clock size={11} /> {formatTime(v.lastSeen || v.firstSeen)}
                                                </span>

                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    {v.visitorEmail && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => copyText(`visit-${v.visitId}`, v.visitorEmail)}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-neutral-700 text-[11px] text-neutral-300 hover:text-white transition-colors"
                                                            >
                                                                {copiedId === `visit-${v.visitId}` ? (
                                                                    <Check size={11} className="text-emerald-400" />
                                                                ) : (
                                                                    <Copy size={11} />
                                                                )}
                                                                {copiedId === `visit-${v.visitId}` ? 'Copied' : 'Copy Email'}
                                                            </button>
                                                            <a
                                                                href={`mailto:${v.visitorEmail}?subject=${encodeURIComponent('Thanks for visiting Ishan Chakraborty Portfolio')}`}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-500/20 border border-teal-500/40 text-[11px] font-medium text-teal-300 hover:bg-teal-500/30 transition-colors"
                                                            >
                                                                <Mail size={11} /> Email
                                                            </a>
                                                        </>
                                                    )}
                                                    {firstSession && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openConversationFromVisit(firstSession)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                                                        >
                                                            View Chat <ArrowUpRight size={11} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <CustomPagination
                                ariaLabel="Portfolio visits pagination"
                                totalItems={filteredVisits.length}
                                page={pagesState.visits.page}
                                pageSize={pagesState.visits.size}
                                pageSizeOptions={[6, 12, 24]}
                                allowAll
                                onPageChange={(p) => setTabPage('visits', p)}
                                onPageSizeChange={(sz) => setTabSize('visits', sz)}
                            />
                            </div>
                        )}
                    </>
                )}

                {/* TAB 2: CONVERSATIONS (Desktop Split-Pane Master-Detail + Mobile Accordion) */}
                {tab === 'conversations' && (
                    <>
                        {filteredConversations.length === 0 ? (
                            <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] py-16 px-6 text-center space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 mx-auto flex items-center justify-center text-neutral-500">
                                    <Inbox size={22} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-neutral-200">
                                        {query ? 'No matching conversations' : 'No conversations recorded yet'}
                                    </p>
                                    <p className="text-xs text-neutral-500 max-w-md mx-auto">
                                        {query
                                            ? 'Try clearing your filter or searching another keyword.'
                                            : 'Visitors must enter their Name & Email before chatting — full verified transcripts will appear here.'}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                                <div className="lg:col-span-5 rounded-2xl border border-neutral-800/90 bg-[#0c1018] overflow-hidden min-w-0">
                                    <div className="px-4 py-3 border-b border-neutral-800/80 bg-[#0e131d]/70 flex items-center justify-between">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                                            Threads ({filteredConversations.length})
                                        </span>
                                        <span className="text-[11px] text-neutral-500 hidden lg:inline">
                                            Select to inspect
                                        </span>
                                    </div>

                                    <div className="divide-y divide-neutral-800/70 lg:max-h-[68vh] lg:overflow-y-auto chatbot-scroll">
                                        {slicePaginated(filteredConversations, 'conversations').items.map((c) => {
                                            const isDesktopSelected = activeConversation?.sessionId === c.sessionId;
                                            const isMobileOpen = mobileExpandedId === c.sessionId;
                                            const turnsCount = (c.turns || []).length;
                                            const sessionTokens = (c.turns || []).reduce(
                                                (s, t) => s + Number(t.usage?.totalTokens || 0),
                                                0
                                            );

                                            return (
                                                <div key={c.sessionId}>
                                                    <div
                                                        className={`p-4 flex items-start justify-between gap-2.5 transition-colors border-l-2 ${
                                                            isDesktopSelected
                                                                ? 'lg:border-l-teal-400 lg:bg-teal-500/[0.07] border-l-transparent'
                                                                : 'border-l-transparent hover:bg-white/[0.025]'
                                                        }`}
                                                    >
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedSessionId(c.sessionId);
                                                                setMobileExpandedId(isMobileOpen ? null : c.sessionId);
                                                            }}
                                                            className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                                                        >
                                                            <span className="mt-0.5 text-teal-400 shrink-0 lg:hidden">
                                                                {isMobileOpen ? (
                                                                    <ChevronDown size={15} />
                                                                ) : (
                                                                    <ChevronRight size={15} />
                                                                )}
                                                            </span>
                                                            <div className="min-w-0 flex-1 space-y-1.5">
                                                                <p className="text-sm font-semibold text-neutral-100 line-clamp-2 leading-snug">
                                                                    {c.title || 'Untitled Conversation'}
                                                                </p>

                                                                {(c.visitorName || c.visitorCompany || c.visitorEmail) && (
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        {c.visitorName && (
                                                                            <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 font-medium">
                                                                                {c.visitorName}
                                                                            </span>
                                                                        )}
                                                                        {c.visitorCompany && (
                                                                            <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300">
                                                                                <Building2 size={10} /> {c.visitorCompany}
                                                                            </span>
                                                                        )}
                                                                        {c.visitorEmail && !c.visitorName && (
                                                                            <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white/5 border border-neutral-700 text-neutral-300 truncate max-w-[180px]">
                                                                                {c.visitorEmail}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                )}

                                                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-neutral-500">
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <Clock size={11} /> {formatTime(c.updatedAt)}
                                                                    </span>
                                                                    <span className="inline-flex items-center gap-1">
                                                                        <MapPin size={11} /> {c.location || 'Local'}
                                                                    </span>
                                                                    <span className="text-teal-400 font-medium">
                                                                        {turnsCount} {turnsCount === 1 ? 'turn' : 'turns'}
                                                                    </span>
                                                                    {sessionTokens > 0 && (
                                                                        <span className="font-mono text-purple-300">
                                                                            {formatCompact(sessionTokens)} tok
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete('conversation', c.sessionId)}
                                                            aria-label="Delete conversation log"
                                                            className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>

                                                    {isMobileOpen && (
                                                        <div className="lg:hidden border-t border-neutral-800/80 bg-[#080b11]">
                                                            <ConversationTurns
                                                                conversation={c}
                                                                copyText={copyText}
                                                                copiedId={copiedId}
                                                                onDelete={handleDelete}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="p-3 border-t border-neutral-800/80 bg-[#0a0e16]">
                                        <CustomPagination
                                            compact
                                            ariaLabel="Conversations pagination"
                                            totalItems={filteredConversations.length}
                                            page={pagesState.conversations.page}
                                            pageSize={pagesState.conversations.size}
                                            pageSizeOptions={[8, 15, 30]}
                                            onPageChange={(p) => setTabPage('conversations', p)}
                                            onPageSizeChange={(sz) => setTabSize('conversations', sz)}
                                        />
                                    </div>
                                </div>

                                <div className="hidden lg:block lg:col-span-7 rounded-2xl border border-neutral-800/90 bg-[#0c1018] overflow-hidden sticky top-20 min-w-0">
                                    <ConversationTurns
                                        conversation={activeConversation}
                                        copyText={copyText}
                                        copiedId={copiedId}
                                        onDelete={handleDelete}
                                    />
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* TAB 3: CHATBOT USERS / IDENTIFIED LEADS */}
                {tab === 'visitors' && (
                    <>
                        {filteredVisitors.length === 0 ? (
                            <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] py-16 px-6 text-center space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 mx-auto flex items-center justify-center text-neutral-500">
                                    <UserCheck size={22} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-neutral-200">No verified chatbot users yet</p>
                                    <p className="text-xs text-neutral-500 max-w-md mx-auto">
                                        Name &amp; Email are strictly required to unlock Ishan AI. Every chatbot user and contact lead is saved here automatically.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-5">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                {slicePaginated(filteredVisitors, 'visitors').items.map((v) => {
                                    const usedBot = Boolean(v.usedChatbot || (v.sessions && v.sessions.length > 0));
                                    const firstSess = (v.sessions || [])[0];
                                    const userTokens =
                                        tokensByVisitor.get((v.email || '').toLowerCase()) ||
                                        tokensByVisitor.get(v.visitorId) ||
                                        0;
                                    return (
                                        <div
                                            key={v.id}
                                            className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 flex flex-col justify-between gap-4"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="space-y-1.5 min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-sm font-bold text-neutral-100 truncate">
                                                            {v.name || 'Anonymous Visitor'}
                                                        </h3>
                                                        {usedBot ? (
                                                            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300">
                                                                <Bot size={10} /> Chatbot User
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300">
                                                                <Mail size={10} /> Contact Lead
                                                            </span>
                                                        )}
                                                        {v.company && (
                                                            <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300">
                                                                <Building2 size={10} /> {v.company}
                                                            </span>
                                                        )}
                                                        {userTokens > 0 && (
                                                            <span className="inline-flex items-center gap-1 text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300">
                                                                <Cpu size={10} /> {formatCompact(userTokens)} tok
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-neutral-200 truncate font-medium">
                                                        {v.email || 'No email provided'}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500">
                                                        <span className="inline-flex items-center gap-1">
                                                            <MapPin size={11} /> {v.location || 'Local'}
                                                        </span>
                                                        <span>{v.userAgent || 'Browser'}</span>
                                                        {v.trafficSource && (
                                                            <span className="text-blue-300/90">via {v.trafficSource}</span>
                                                        )}
                                                        {v.ip && (
                                                            <span className="font-mono text-neutral-400">
                                                                IP: {v.ip}
                                                                {v.reverseDns ? ` · DNS: ${v.reverseDns}` : ''}
                                                            </span>
                                                        )}
                                                        {(v.asn || v.isp) && (
                                                            <span className="text-cyan-300/80">
                                                                {[v.asn, v.isp].filter(Boolean).join(' · ')}
                                                            </span>
                                                        )}
                                                        <span className="text-teal-300">
                                                            {(v.sessions || []).length}{' '}
                                                            {(v.sessions || []).length === 1 ? 'session' : 'sessions'}
                                                            {v.questionsCount ? ` · ${v.questionsCount} Qs` : ''}
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete('visitor', v.id)}
                                                    aria-label="Delete visitor record"
                                                    className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 shrink-0"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>

                                            <div className="pt-3 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500">
                                                    <Clock size={11} /> Last seen {formatTime(v.lastSeen)}
                                                </span>
                                                <div className="flex items-center gap-1.5">
                                                    {v.email && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => copyText(v.id, v.email)}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-xs text-neutral-300 hover:text-white transition-colors"
                                                            >
                                                                {copiedId === v.id ? (
                                                                    <Check size={12} className="text-emerald-400" />
                                                                ) : (
                                                                    <Copy size={12} />
                                                                )}
                                                                {copiedId === v.id ? 'Copied' : 'Copy Email'}
                                                            </button>
                                                            <a
                                                                href={`mailto:${v.email}?subject=${encodeURIComponent('Following up from Ishan Chakraborty Portfolio')}`}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/40 text-xs font-medium text-teal-300 hover:bg-teal-500/30 transition-colors"
                                                            >
                                                                <Mail size={12} /> Email
                                                            </a>
                                                        </>
                                                    )}
                                                    {firstSess && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openConversationFromVisit(firstSess)}
                                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                                                        >
                                                            Chat <ArrowUpRight size={12} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            <CustomPagination
                                ariaLabel="Chatbot users pagination"
                                totalItems={filteredVisitors.length}
                                page={pagesState.visitors.page}
                                pageSize={pagesState.visitors.size}
                                pageSizeOptions={[6, 12, 24]}
                                allowAll
                                onPageChange={(p) => setTabPage('visitors', p)}
                                onPageSizeChange={(sz) => setTabSize('visitors', sz)}
                            />
                            </div>
                        )}
                    </>
                )}

                {/* TAB 4: ENQUIRIES */}
                {tab === 'enquiries' && (
                    <>
                        {filteredEnquiries.length === 0 ? (
                            <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] py-16 px-6 text-center space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 mx-auto flex items-center justify-center text-neutral-500">
                                    <Mail size={22} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-neutral-200">No direct enquiries yet</p>
                                    <p className="text-xs text-neutral-500 max-w-md mx-auto">
                                        Messages sent via the Intercom Contact tab or page Contact section are recorded here automatically.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-5">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                {slicePaginated(filteredEnquiries, 'enquiries').items.map((e) => (
                                    <div
                                        key={e.id}
                                        className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 flex flex-col justify-between gap-3.5"
                                    >
                                        <div className="space-y-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="space-y-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <h3 className="text-sm font-bold text-neutral-100">{e.name}</h3>
                                                        {e.company && (
                                                            <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300">
                                                                <Building2 size={10} /> {e.company}
                                                            </span>
                                                        )}
                                                        <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300">
                                                            {e.inquiryType}
                                                        </span>
                                                        {e.source && (
                                                            <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white/5 border border-neutral-800 text-neutral-400">
                                                                {e.source}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-neutral-400">
                                                        {e.email} · {e.location} · {formatTime(e.ts)}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete('enquiry', e.id)}
                                                    aria-label="Delete enquiry"
                                                    className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 shrink-0"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                            <p className="text-xs text-neutral-200 bg-neutral-950/80 border border-neutral-800 rounded-xl p-3.5 whitespace-pre-wrap leading-relaxed">
                                                {e.message}
                                            </p>
                                        </div>

                                        <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-end gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => copyText(e.id, e.email)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-xs text-neutral-300 hover:text-white transition-colors"
                                            >
                                                {copiedId === e.id ? (
                                                    <Check size={12} className="text-emerald-400" />
                                                ) : (
                                                    <Copy size={12} />
                                                )}
                                                {copiedId === e.id ? 'Copied' : 'Copy Email'}
                                            </button>
                                            <a
                                                href={`mailto:${e.email}?subject=${encodeURIComponent(`Re: ${e.inquiryType} — Ishan Chakraborty`)}`}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/40 text-xs font-medium text-teal-300 hover:bg-teal-500/30 transition-colors"
                                            >
                                                <Mail size={12} /> Reply
                                            </a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <CustomPagination
                                ariaLabel="Enquiries pagination"
                                totalItems={filteredEnquiries.length}
                                page={pagesState.enquiries.page}
                                pageSize={pagesState.enquiries.size}
                                pageSizeOptions={[6, 12, 24]}
                                allowAll
                                onPageChange={(p) => setTabPage('enquiries', p)}
                                onPageSizeChange={(sz) => setTabSize('enquiries', sz)}
                            />
                            </div>
                        )}
                    </>
                )}

                {/* TAB 5: FEEDBACK */}
                {tab === 'feedback' && (
                    <>
                        {filteredFeedback.length === 0 ? (
                            <div className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] py-16 px-6 text-center space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 mx-auto flex items-center justify-center text-neutral-500">
                                    <ThumbsUp size={22} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-neutral-200">No feedback recorded yet</p>
                                    <p className="text-xs text-neutral-500 max-w-md mx-auto">
                                        Thumbs up/down ratings and optional notes submitted inside Ishan AI appear here.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-5">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                {slicePaginated(filteredFeedback, 'feedback').items.map((f) => (
                                    <div
                                        key={f.id}
                                        className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 space-y-3"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="space-y-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                                                            f.rating === 'up'
                                                                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                                                : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                                                        }`}
                                                    >
                                                        {f.rating === 'up' ? (
                                                            <ThumbsUp size={11} />
                                                        ) : (
                                                            <ThumbsDown size={11} />
                                                        )}
                                                        {f.rating === 'up' ? 'Helpful' : 'Needs Improvement'}
                                                    </span>
                                                    <span className="text-[11px] text-neutral-500">
                                                        {formatTime(f.ts)} · {f.location}
                                                    </span>
                                                </div>
                                                {(f.visitorName || f.visitorCompany || f.visitorEmail) && (
                                                    <p className="text-[11px] text-neutral-400">
                                                        {[
                                                            f.visitorName,
                                                            f.visitorCompany ? `(${f.visitorCompany})` : '',
                                                            f.visitorEmail,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' · ')}
                                                    </p>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete('feedback', f.id)}
                                                aria-label="Delete feedback"
                                                className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 shrink-0"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>

                                        {f.comment && (
                                            <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2.5">
                                                <strong>Visitor note:</strong> {f.comment}
                                            </p>
                                        )}
                                        {f.question && (
                                            <div className="text-xs text-neutral-200 bg-neutral-950/80 border border-neutral-800/80 rounded-xl px-3 py-2">
                                                <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold block mb-0.5">
                                                    Question
                                                </span>
                                                {f.question}
                                            </div>
                                        )}
                                        {f.answerSnippet && (
                                            <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed">
                                                <strong className="text-neutral-500">Answer:</strong> {f.answerSnippet}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <CustomPagination
                                ariaLabel="Feedback pagination"
                                totalItems={filteredFeedback.length}
                                page={pagesState.feedback.page}
                                pageSize={pagesState.feedback.size}
                                pageSizeOptions={[6, 12, 24]}
                                allowAll
                                onPageChange={(p) => setTabPage('feedback', p)}
                                onPageSizeChange={(sz) => setTabSize('feedback', sz)}
                            />
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
