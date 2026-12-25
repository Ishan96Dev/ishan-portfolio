'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
    Lock,
    MessageSquare,
    Mail,
    ThumbsUp,
    ThumbsDown,
    Users,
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
} from 'lucide-react';
import { CustomSelect } from '@/components/ui/custom-select';

function formatTime(iso) {
    if (!iso) return '—';
    try {
        return new Date(iso).toLocaleString();
    } catch {
        return iso;
    }
}

export default function AdminChatsPage() {
    const [loading, setLoading] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);
    const [adminEmail, setAdminEmail] = useState('');
    const [loginEmail, setLoginEmail] = useState('');
    const [passphrase, setPassphrase] = useState('');
    const [authError, setAuthError] = useState('');
    const [loggingIn, setLoggingIn] = useState(false);

    const [data, setData] = useState(null);
    const [tab, setTab] = useState('conversations'); // 'conversations' | 'visitors' | 'enquiries' | 'feedback'
    const [query, setQuery] = useState('');
    const [ratingFilter, setRatingFilter] = useState('all');
    const [expandedSession, setExpandedSession] = useState(null);
    const [copiedId, setCopiedId] = useState(null);

    const fetchDashboard = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/chats', { cache: 'no-store' });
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
                setAuthError(json.error || 'Could not load inbox.');
            }
        } catch {
            setAuthError('Network error while loading admin inbox.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!loginEmail.trim() || !passphrase.trim()) return;
        setLoggingIn(true);
        setAuthError('');
        try {
            const res = await fetch('/api/admin/chats', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: loginEmail.trim(), passphrase }),
            });
            const json = await res.json().catch(() => ({}));
            if (res.ok && json.authenticated) {
                setPassphrase('');
                await fetchDashboard();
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
        await fetch('/api/admin/chats?action=logout', { method: 'DELETE' });
        setAuthenticated(false);
        setAdminEmail('');
        setData(null);
    };

    const handleDelete = async (type, id) => {
        await fetch(`/api/admin/chats?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
        });
        await fetchDashboard();
    };

    const handleExportJson = () => {
        if (!data) return;
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ishan-ai-inbox-${Date.now()}.json`;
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

    const filteredConversations = useMemo(() => {
        const list = data?.conversations || [];
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((c) => {
            const hay = `${c.title} ${c.visitorName || ''} ${c.visitorEmail || ''} ${c.visitorCompany || ''} ${c.location} ${c.userAgent} ${(c.turns || [])
                .map((t) => `${t.userMessage} ${t.assistantMessage}`)
                .join(' ')}`.toLowerCase();
            return hay.includes(q);
        });
    }, [data, query]);

    const filteredVisitors = useMemo(() => {
        const list = data?.visitors || [];
        const q = query.trim().toLowerCase();
        if (!q) return list;
        return list.filter((v) =>
            `${v.name || ''} ${v.email || ''} ${v.company || ''} ${v.location || ''} ${v.userAgent || ''}`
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
        return (
            <div className="min-h-screen bg-[#07090d] text-neutral-200 flex items-center justify-center p-6">
                <div className="inline-flex items-center gap-2.5 text-sm text-neutral-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping" />
                    Loading Ishan AI Inbox…
                </div>
            </div>
        );
    }

    if (!authenticated) {
        return (
            <div className="min-h-screen bg-[#07090d] text-neutral-100 flex items-center justify-center p-4 sm:p-6">
                <div className="w-full max-w-md rounded-2xl border border-neutral-800 bg-[#0d1017] p-6 sm:p-7 shadow-2xl space-y-5">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 flex-shrink-0">
                            <Lock size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold">Ishan AI — Owner Login</h1>
                            <p className="text-xs text-neutral-400">
                                Restricted strictly to Ishan Chakraborty&apos;s authorized emails
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-3.5">
                        <div>
                            <label htmlFor="admin-email" className="block text-xs font-medium text-neutral-400 mb-1.5">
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
                                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-teal-500"
                            />
                        </div>
                        <div>
                            <label htmlFor="admin-pass" className="block text-xs font-medium text-neutral-400 mb-1.5">
                                Admin Password
                            </label>
                            <input
                                id="admin-pass"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={passphrase}
                                onChange={(e) => setPassphrase(e.target.value)}
                                placeholder="Enter your admin password…"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-teal-500"
                            />
                        </div>
                        {authError && (
                            <p role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2">
                                {authError}
                            </p>
                        )}
                        <button
                            type="submit"
                            disabled={loggingIn}
                            className="w-full py-2.5 rounded-xl bg-teal-500 text-neutral-950 font-bold text-sm hover:bg-teal-400 disabled:opacity-50 transition-colors"
                        >
                            {loggingIn ? 'Verifying…' : 'Sign In to Admin Inbox'}
                        </button>
                    </form>

                    <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-xs text-neutral-500">
                        <Link href="/" className="inline-flex items-center gap-1 hover:text-teal-400 transition-colors">
                            <ArrowLeft size={13} /> Back to Portfolio
                        </Link>
                        <span className="inline-flex items-center gap-1 text-teal-400/80">
                            <ShieldCheck size={12} /> Owner Only
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    const stats = data?.stats || {};

    return (
        <div className="min-h-screen bg-[#07090d] text-neutral-100 px-4 sm:px-8 py-6 sm:py-8">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-neutral-800/90">
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-teal-400 mb-2 transition-colors"
                        >
                            <ArrowLeft size={13} /> Back to Portfolio
                        </Link>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Ishan AI — Visitor Inbox &amp; Logs</h1>
                        <div className="text-xs text-neutral-400 mt-1.5 flex items-center gap-2 flex-wrap">
                            {adminEmail && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                                    <ShieldCheck size={11} />
                                    {adminEmail}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/25 text-teal-300">
                                <Database size={11} />
                                {data?.storageMode === 'upstash_redis'
                                    ? 'Upstash Redis (Vercel)'
                                    : data?.storageMode === 'vercel_blob'
                                      ? 'Vercel Blob (Private)'
                                      : data?.storageMode === 'github_gist'
                                        ? 'Private GitHub Gist (Cloud)'
                                        : 'Local JSON Store (.data/)'}
                            </span>
                            {data?.storageMode === 'github_gist' && data?.gistId && (
                                <button
                                    type="button"
                                    onClick={() => copyText('gist', data.gistId)}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-neutral-700 text-[11px] text-neutral-300 hover:text-white"
                                >
                                    {copiedId === 'gist' ? <Check size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                    Gist: {data.gistId.slice(0, 10)}…
                                </button>
                            )}
                            {data?.storageMode === 'local_json' && (
                                <span className="text-neutral-500">
                                    Connect <code className="text-teal-300">Upstash Redis</code>, <code className="text-teal-300">Vercel Blob</code>, or <code className="text-teal-300">GITHUB_STORAGE_TOKEN</code> in Vercel for cloud sync.
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={fetchDashboard}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-200 hover:border-teal-500/40"
                        >
                            <RefreshCw size={13} /> Refresh
                        </button>
                        <button
                            type="button"
                            onClick={handleExportJson}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-200 hover:border-blue-500/40"
                        >
                            <Download size={13} /> Export JSON
                        </button>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                        >
                            <LogOut size={13} /> Sign Out
                        </button>
                    </div>
                </header>

                {/* KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {[
                        { label: 'Conversations', value: stats.totalConversations ?? 0, icon: MessageSquare, color: 'text-teal-400' },
                        { label: 'Questions', value: stats.totalQuestions ?? 0, icon: Search, color: 'text-blue-400' },
                        { label: 'Identified Leads', value: stats.totalVisitors ?? 0, icon: UserCheck, color: 'text-cyan-400' },
                        { label: 'Unique Visitors', value: stats.uniqueVisitors ?? 0, icon: Users, color: 'text-purple-400' },
                        { label: 'Enquiries', value: stats.totalEnquiries ?? 0, icon: Mail, color: 'text-amber-400' },
                        { label: 'Feedback (👍 / 👎)', value: `${stats.thumbsUp ?? 0} / ${stats.thumbsDown ?? 0}`, icon: ThumbsUp, color: 'text-emerald-400' },
                    ].map((card) => {
                        const Icon = card.icon;
                        return (
                            <div key={card.label} className="p-3.5 sm:p-4 rounded-2xl bg-[#0d1017] border border-neutral-800 space-y-1">
                                <Icon size={15} className={card.color} />
                                <p className="text-lg sm:text-xl font-bold text-neutral-100">{card.value}</p>
                                <p className="text-[11px] text-neutral-500">{card.label}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Tabs + Search */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-1 bg-[#0d1017] p-1 rounded-xl border border-neutral-800 overflow-x-auto">
                        {[
                            { id: 'conversations', label: `Conversations (${(data?.conversations || []).length})`, icon: MessageSquare },
                            { id: 'visitors', label: `Visitors (${(data?.visitors || []).length})`, icon: UserCheck },
                            { id: 'enquiries', label: `Enquiries (${(data?.enquiries || []).length})`, icon: Mail },
                            { id: 'feedback', label: `Feedback (${(data?.feedback || []).length})`, icon: ThumbsUp },
                        ].map((t) => {
                            const Icon = t.icon;
                            const active = tab === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setTab(t.id)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                                        active
                                            ? 'bg-teal-500/20 text-teal-300 border border-teal-500/35'
                                            : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                                    }`}
                                >
                                    <Icon size={13} />
                                    {t.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-2 flex-1 max-w-md">
                        <div className="relative flex-1">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search name, email, company, questions…"
                                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0d1017] border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                            />
                        </div>
                        {tab === 'feedback' && (
                            <div className="w-40">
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
                </div>

                {/* TAB 1: CONVERSATIONS */}
                {tab === 'conversations' && (
                    <div className="space-y-3">
                        {filteredConversations.length === 0 ? (
                            <div className="p-10 text-center rounded-2xl border border-neutral-800 bg-[#0d1017] text-sm text-neutral-500">
                                No conversations recorded yet. Ask Ishan AI a question on the portfolio to see logs appear here!
                            </div>
                        ) : (
                            filteredConversations.map((c) => {
                                const open = expandedSession === c.sessionId;
                                return (
                                    <div key={c.sessionId} className="rounded-2xl border border-neutral-800 bg-[#0d1017] overflow-hidden">
                                        <div className="p-4 flex items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setExpandedSession(open ? null : c.sessionId)}
                                                className="flex items-start gap-3 text-left flex-1 min-w-0"
                                            >
                                                <span className="mt-0.5 text-teal-400">
                                                    {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-neutral-100 truncate">
                                                        {c.title || 'Untitled Conversation'}
                                                    </p>
                                                    {(c.visitorName || c.visitorEmail || c.visitorCompany) && (
                                                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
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
                                                            {c.visitorEmail && (
                                                                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white/5 border border-neutral-700 text-neutral-300">
                                                                    {c.visitorEmail}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-500 mt-1">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Clock size={11} /> {formatTime(c.updatedAt)}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <MapPin size={11} /> {c.location || 'Local'}
                                                        </span>
                                                        <span>{c.userAgent}</span>
                                                        <span className="text-teal-400">
                                                            {(c.turns || []).length} {(c.turns || []).length === 1 ? 'turn' : 'turns'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete('conversation', c.sessionId)}
                                                aria-label="Delete conversation log"
                                                className="p-2 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>

                                        {open && (
                                            <div className="px-4 pb-4 pt-2 border-t border-neutral-800/80 space-y-3 bg-[#090b10]">
                                                {(c.turns || []).map((t) => (
                                                    <div key={t.id} className="rounded-xl border border-neutral-800/90 bg-[#0e121a] p-3.5 space-y-2">
                                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-neutral-500">
                                                            <span>
                                                                Mode: <strong className="text-neutral-300">{t.mode}</strong> · Section: <strong className="text-neutral-300">#{t.activeSection}</strong> · Model: <span className="font-mono text-teal-400">{t.model}</span>
                                                            </span>
                                                            <span>{formatTime(t.ts)} · {t.durationMs}ms</span>
                                                        </div>
                                                        <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/20 text-xs text-neutral-100">
                                                            <span className="text-[10px] uppercase tracking-wider text-teal-400 font-bold block mb-0.5">Visitor Asked</span>
                                                            {t.userMessage}
                                                        </div>
                                                        {t.toolsUsed?.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {t.toolsUsed.map((tl, ti) => (
                                                                    <span key={`${tl}-${ti}`} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-neutral-700 text-blue-300">
                                                                        <Wrench size={10} /> {tl}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {t.reasoning && (
                                                            <details className="rounded-lg border border-purple-500/20 bg-purple-500/[0.04] px-2.5 py-1.5 text-[11px] text-neutral-400">
                                                                <summary className="cursor-pointer inline-flex items-center gap-1 text-purple-300 font-medium">
                                                                    <BrainCircuit size={11} /> Reasoning Log
                                                                </summary>
                                                                <pre className="mt-1.5 whitespace-pre-wrap font-mono text-[10.5px]">{t.reasoning}</pre>
                                                            </details>
                                                        )}
                                                        <div className="p-2.5 rounded-lg bg-neutral-950/80 border border-neutral-800 text-xs text-neutral-300 whitespace-pre-wrap leading-relaxed">
                                                            <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-bold block mb-0.5">Ishan AI Replied</span>
                                                            {t.assistantMessage}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {/* TAB 2: VISITORS / LEADS (Synced live from Quick Intro, Feedback & Contact) */}
                {tab === 'visitors' && (
                    <div className="space-y-3">
                        {filteredVisitors.length === 0 ? (
                            <div className="p-10 text-center rounded-2xl border border-neutral-800 bg-[#0d1017] text-sm text-neutral-500">
                                No identified visitors yet. Whenever someone shares their optional Name, Email, or Company in the chatbot or Contact form, they appear here instantly.
                            </div>
                        ) : (
                            filteredVisitors.map((v) => (
                                <div key={v.id} className="rounded-2xl border border-neutral-800 bg-[#0d1017] p-4 flex flex-wrap items-center justify-between gap-3">
                                    <div className="space-y-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-bold text-neutral-100">
                                                {v.name || 'Anonymous Visitor'}
                                            </h3>
                                            {v.company && (
                                                <span className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300">
                                                    <Building2 size={10} /> {v.company}
                                                </span>
                                            )}
                                            {v.lastSection && (
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-neutral-700 text-neutral-400">
                                                    Last section: #{v.lastSection}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-neutral-400">
                                            {v.email || 'No email provided'} · {v.location || 'Local'} · {v.userAgent || 'Browser'}
                                        </p>
                                        <p className="text-[11px] text-neutral-500">
                                            Last seen: {formatTime(v.lastSeen)} · {(v.sessions || []).length} {(v.sessions || []).length === 1 ? 'session' : 'sessions'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {v.email && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => copyText(v.id, v.email)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-xs text-neutral-300 hover:text-white"
                                                >
                                                    {copiedId === v.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                                    {copiedId === v.id ? 'Copied' : 'Copy Email'}
                                                </button>
                                                <a
                                                    href={`mailto:${v.email}?subject=${encodeURIComponent('Following up from Ishan Chakraborty Portfolio')}`}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/40 text-xs font-medium text-teal-300 hover:bg-teal-500/30"
                                                >
                                                    <Mail size={12} /> Email
                                                </a>
                                            </>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => handleDelete('visitor', v.id)}
                                            aria-label="Delete visitor record"
                                            className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* TAB 3: ENQUIRIES */}
                {tab === 'enquiries' && (
                    <div className="space-y-3">
                        {filteredEnquiries.length === 0 ? (
                            <div className="p-10 text-center rounded-2xl border border-neutral-800 bg-[#0d1017] text-sm text-neutral-500">
                                No direct enquiries yet. Messages sent via the Intercom Contact tab or page Contact section will be recorded here automatically.
                            </div>
                        ) : (
                            filteredEnquiries.map((e) => (
                                <div key={e.id} className="rounded-2xl border border-neutral-800 bg-[#0d1017] p-4 space-y-2.5">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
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
                                                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white/5 border border-neutral-700 text-neutral-400">
                                                    {e.source}
                                                </span>
                                            </div>
                                            <p className="text-xs text-neutral-400 mt-1">
                                                {e.email} · {e.location} · {formatTime(e.ts)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => copyText(e.id, e.email)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-xs text-neutral-300 hover:text-white"
                                            >
                                                {copiedId === e.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                                {copiedId === e.id ? 'Copied' : 'Copy Email'}
                                            </button>
                                            <a
                                                href={`mailto:${e.email}?subject=${encodeURIComponent(`Re: ${e.inquiryType} — Ishan Chakraborty`)}`}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-500/20 border border-teal-500/40 text-xs font-medium text-teal-300 hover:bg-teal-500/30"
                                            >
                                                <Mail size={12} /> Reply
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete('enquiry', e.id)}
                                                aria-label="Delete enquiry"
                                                className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-xs text-neutral-200 bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 whitespace-pre-wrap leading-relaxed">
                                        {e.message}
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {/* TAB 4: FEEDBACK */}
                {tab === 'feedback' && (
                    <div className="space-y-3">
                        {filteredFeedback.length === 0 ? (
                            <div className="p-10 text-center rounded-2xl border border-neutral-800 bg-[#0d1017] text-sm text-neutral-500">
                                No chatbot feedback recorded yet. Thumbs up/down clicks and comments in Ishan AI appear here.
                            </div>
                        ) : (
                            filteredFeedback.map((f) => (
                                <div key={f.id} className="rounded-2xl border border-neutral-800 bg-[#0d1017] p-4 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                                                    f.rating === 'up'
                                                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                                        : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                                                }`}
                                            >
                                                {f.rating === 'up' ? <ThumbsUp size={11} /> : <ThumbsDown size={11} />}
                                                {f.rating === 'up' ? 'Helpful' : 'Needs Improvement'}
                                            </span>
                                            <span className="text-[11px] text-neutral-500">
                                                {formatTime(f.ts)} · {f.location}
                                                {f.visitorName ? ` · ${f.visitorName}` : ''}
                                                {f.visitorCompany ? ` (${f.visitorCompany})` : ''}
                                                {f.visitorEmail ? ` · ${f.visitorEmail}` : ''}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete('feedback', f.id)}
                                            aria-label="Delete feedback"
                                            className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                    {f.comment && (
                                        <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-2">
                                            <strong>Visitor note:</strong> {f.comment}
                                        </p>
                                    )}
                                    {f.question && (
                                        <p className="text-xs text-neutral-300">
                                            <strong className="text-neutral-500">Question:</strong> {f.question}
                                        </p>
                                    )}
                                    {f.answerSnippet && (
                                        <p className="text-xs text-neutral-400 line-clamp-3">
                                            <strong className="text-neutral-500">Answer:</strong> {f.answerSnippet}
                                        </p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
