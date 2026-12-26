'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
    BrainCircuit,
    Check,
    ChevronDown,
    Cpu,
    Layers,
    Search,
    Sparkles,
    Type,
    Wand2,
    Zap,
} from 'lucide-react';
import { CHAT_MODELS, getChatModelMeta } from '@/lib/chat-models';

const FILTER_TABS = [
    { id: 'all', label: 'All' },
    { id: 'reasoning', label: 'Reasoning', icon: BrainCircuit },
    { id: 'multimodal', label: 'Multimodal', icon: Layers },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'instant', label: 'Fast', icon: Zap },
];

/**
 * Modern categorized & searchable AI Model Selector for Ishan AI Chatbot.
 * Lists Reasoning, Multimodal, and Text/Code agentic models (no TTS/STT models).
 */
export function ChatModelSelector({ value, onChange, disabled = false }) {
    const [open, setOpen] = useState(false);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [liveStatus, setLiveStatus] = useState({});
    const rootRef = useRef(null);
    const listboxId = useId();
    const shouldReduceMotion = useReducedMotion();
    const active = getChatModelMeta(value);

    // Fetch real-time cached availability when the dropdown opens
    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        fetch('/api/chat/models')
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
                if (!cancelled && d?.statusById) setLiveStatus(d.statusById);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [open]);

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

    const filteredModels = useMemo(() => {
        const q = search.trim().toLowerCase();
        return CHAT_MODELS.filter((m) => {
            if (filter === 'reasoning' && !m.isReasoning) return false;
            if (filter === 'multimodal' && m.category !== 'multimodal') return false;
            if (filter === 'text' && m.category !== 'text') return false;
            if (filter === 'instant' && m.tier !== 'instant') return false;
            if (!q) return true;
            const keywords = [
                m.isReasoning ? 'reasoning thinking thought' : '',
                m.isAgentic ? 'agentic tools actions' : '',
                m.tier === 'instant' ? 'fast instant' : 'on-demand',
            ].join(' ');
            return `${m.label} ${m.modality} ${m.badge} ${m.description} ${keywords}`
                .toLowerCase()
                .includes(q);
        });
    }, [filter, search]);

    const counts = useMemo(
        () => ({
            all: CHAT_MODELS.length,
            reasoning: CHAT_MODELS.filter((m) => m.isReasoning).length,
            multimodal: CHAT_MODELS.filter((m) => m.category === 'multimodal').length,
            text: CHAT_MODELS.filter((m) => m.category === 'text').length,
            instant: CHAT_MODELS.filter((m) => m.tier === 'instant').length,
        }),
        []
    );

    return (
        <div ref={rootRef} data-no-translate className="relative inline-flex">
            <motion.button
                type="button"
                disabled={disabled}
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-controls={listboxId}
                aria-label={`Select AI model: ${active.label}`}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                onClick={() => {
                    setOpen((v) => {
                        const next = !v;
                        if (next) setSearch('');
                        return next;
                    });
                }}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50 ${
                    active.isReasoning
                        ? open
                            ? 'bg-purple-500/25 border-purple-400/60 text-purple-100 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                            : 'bg-purple-500/15 border-purple-400/40 text-purple-200 hover:bg-purple-500/25 hover:border-purple-400/55'
                        : open
                            ? 'bg-teal-500/25 border-teal-400/60 text-teal-200 shadow-[0_0_12px_rgba(20,184,166,0.28)]'
                            : 'bg-teal-500/15 border-teal-500/35 text-teal-300 hover:bg-teal-500/25 hover:border-teal-400/50'
                }`}
            >
                {active.isReasoning ? (
                    <BrainCircuit size={10} className="shrink-0 text-purple-300" aria-hidden="true" />
                ) : (
                    <Cpu size={10} className="shrink-0" aria-hidden="true" />
                )}
                <span className="max-w-[92px] truncate">{active.shortLabel}</span>
                <ChevronDown
                    size={10}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </motion.button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }}
                        className="absolute top-full -left-16 sm:-left-14 mt-2 z-[170] w-[314px] sm:w-[340px] max-w-[calc(100vw-2rem)] rounded-2xl border border-neutral-700/90 bg-[#0b0f17]/98 backdrop-blur-xl p-2 shadow-[0_24px_64px_rgba(0,0,0,0.94)] ring-1 ring-teal-500/20 space-y-2"
                    >
                        {/* Header */}
                        <div className="px-1.5 pt-0.5 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-300">
                                <Sparkles size={10} className="text-teal-400" aria-hidden="true" />
                                AI Models ({CHAT_MODELS.length})
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-200 border border-purple-500/30">
                                Reasoning · Agentic
                            </span>
                        </div>

                        {/* Search Input */}
                        <div className="relative">
                            <Search
                                size={11}
                                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search (GLM, Kimi, Step 5, MiniMax, Inkling…)"
                                aria-label="Search AI models"
                                className="w-full pl-7 pr-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                            />
                        </div>

                        {/* Category & Reasoning Filter Pills */}
                        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filter AI models">
                            {FILTER_TABS.map((tab) => {
                                const isTabActive = filter === tab.id;
                                const isReasoningTab = tab.id === 'reasoning';
                                const Icon = tab.icon;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isTabActive}
                                        onClick={() => setFilter(tab.id)}
                                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold transition-all border ${
                                            isTabActive
                                                ? isReasoningTab
                                                    ? 'bg-gradient-to-r from-purple-500/25 to-fuchsia-500/20 border-purple-400/50 text-purple-100 shadow-[0_0_10px_rgba(168,85,247,0.22)]'
                                                    : 'bg-teal-500/20 border-teal-500/45 text-teal-200'
                                                : 'bg-neutral-950/70 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                                        }`}
                                    >
                                        {Icon && (
                                            <Icon
                                                size={9.5}
                                                className={isReasoningTab ? 'text-purple-300' : 'text-teal-300'}
                                                aria-hidden="true"
                                            />
                                        )}
                                        <span>
                                            {tab.label} ({counts[tab.id]})
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Scrollable Model Options List */}
                        <div
                            id={listboxId}
                            role="listbox"
                            aria-label="Choose AI Model"
                            className="max-h-64 overflow-y-auto chatbot-scroll space-y-1 pr-0.5"
                        >
                            {filteredModels.length === 0 ? (
                                <p className="text-[11px] text-neutral-500 text-center py-4">
                                    No matching models.
                                </p>
                            ) : (
                                filteredModels.map((m) => {
                                    const selected = m.id === active.id;
                                    const liveState = liveStatus[m.id];
                                    const isOnline = liveState ? liveState === 'online' : m.tier === 'instant';
                                    return (
                                        <button
                                            key={m.id}
                                            type="button"
                                            role="option"
                                            aria-selected={selected}
                                            onClick={() => {
                                                onChange?.(m.id);
                                                setOpen(false);
                                            }}
                                            className={`w-full flex items-start justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-all duration-150 ${
                                                selected
                                                    ? m.isReasoning
                                                        ? 'bg-gradient-to-r from-purple-500/20 to-teal-500/10 border border-purple-400/45 text-purple-100'
                                                        : 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 border border-teal-500/45 text-teal-100'
                                                    : 'border border-transparent hover:border-white/[0.06] text-neutral-300 hover:bg-white/[0.05] hover:text-white'
                                            }`}
                                        >
                                            <div className="min-w-0 space-y-0.5 flex-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span
                                                        title={isOnline ? 'Live low-latency model (online now)' : 'On-demand model (auto-assisted if upstream is warming)'}
                                                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                                            isOnline ? 'bg-emerald-400' : 'bg-amber-400/85'
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                    <span className="text-[11.5px] font-semibold leading-tight truncate">
                                                        {m.label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1 flex-wrap pt-0.5">
                                                    {m.isReasoning && (
                                                        <span className="inline-flex items-center gap-0.5 text-[8.5px] px-1.5 py-0.5 rounded font-semibold uppercase bg-gradient-to-r from-purple-500/25 to-fuchsia-500/20 text-purple-200 border border-purple-400/35">
                                                            <BrainCircuit size={8.5} aria-hidden="true" />
                                                            Reasoning
                                                        </span>
                                                    )}
                                                    {m.isAgentic && (
                                                        <span className="inline-flex items-center gap-0.5 text-[8.5px] px-1.5 py-0.5 rounded font-semibold uppercase bg-emerald-500/15 text-emerald-200 border border-emerald-500/30">
                                                            <Wand2 size={8} aria-hidden="true" />
                                                            Agentic
                                                        </span>
                                                    )}
                                                    <span
                                                        className={`text-[8.5px] px-1.5 py-0.5 rounded font-semibold uppercase ${
                                                            m.category === 'multimodal'
                                                                ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-500/30'
                                                                : 'bg-blue-500/15 text-blue-200 border border-blue-500/30'
                                                        }`}
                                                    >
                                                        {m.modality}
                                                    </span>
                                                    <span className="text-[8.5px] px-1.5 py-0.5 rounded bg-white/[0.06] text-neutral-300 font-medium">
                                                        {m.badge}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-neutral-400 leading-snug line-clamp-2 pt-0.5">
                                                    {m.description}
                                                </p>
                                            </div>
                                            {selected && (
                                                <Check
                                                    size={13}
                                                    className={`shrink-0 mt-0.5 ${m.isReasoning ? 'text-purple-300' : 'text-teal-400'}`}
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </button>
                                    );
                                })
                            )}
                        </div>

                        {/* Agentic & Execution Status Footer */}
                        <div className="pt-1.5 border-t border-neutral-800/90 px-1 flex items-center justify-between gap-2 text-[9.5px] text-neutral-400">
                            <span className="inline-flex items-center gap-1">
                                <Wand2 size={10} className="text-teal-400 shrink-0" aria-hidden="true" />
                                <span>Reasoning &amp; Agentic Ready</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 shrink-0">
                                <span className="inline-flex items-center gap-1 text-emerald-300/90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                    Live
                                </span>
                                <span className="inline-flex items-center gap-1 text-amber-300/90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400/85" />
                                    On-Demand
                                </span>
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
