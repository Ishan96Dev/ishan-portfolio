'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Cpu, Layers, Mic, Search, Sparkles, Type, Volume2, Zap } from 'lucide-react';
import { CHAT_MODELS, getChatModelMeta } from '@/lib/chat-models';

const FILTER_TABS = [
    { id: 'all', label: 'All' },
    { id: 'multimodal', label: 'Multimodal', icon: Layers },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'instant', label: 'Instant', icon: Zap },
];

/**
 * Modern categorized & searchable Free NVIDIA NIM Model Selector for Ishan AI Chatbot.
 * Lists all 13 Free Endpoint Multimodal, Omni (Audio/Vision/Text), Text, and Translation
 * models plus built-in 13-language STT Mic & TTS Read-Aloud voice capabilities.
 */
export function ChatModelSelector({ value, onChange, disabled = false }) {
    const [open, setOpen] = useState(false);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const rootRef = useRef(null);
    const listboxId = useId();
    const shouldReduceMotion = useReducedMotion();
    const active = getChatModelMeta(value);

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
            if (filter === 'multimodal' && m.category !== 'multimodal') return false;
            if (filter === 'text' && m.category !== 'text') return false;
            if (filter === 'instant' && m.tier !== 'instant') return false;
            if (!q) return true;
            return `${m.label} ${m.provider} ${m.modality} ${m.badge} ${m.description} ${m.id}`
                .toLowerCase()
                .includes(q);
        });
    }, [filter, search]);

    const counts = useMemo(
        () => ({
            all: CHAT_MODELS.length,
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
                    open
                        ? 'bg-teal-500/25 border-teal-400/60 text-teal-200 shadow-[0_0_12px_rgba(20,184,166,0.28)]'
                        : 'bg-teal-500/15 border-teal-500/35 text-teal-300 hover:bg-teal-500/25 hover:border-teal-400/50'
                }`}
            >
                <Cpu size={10} className="shrink-0" aria-hidden="true" />
                <span className="max-w-[82px] truncate">{active.shortLabel}</span>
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
                        className="absolute top-full -left-16 sm:-left-14 mt-2 z-[170] w-[308px] sm:w-[330px] max-w-[calc(100vw-2rem)] rounded-2xl border border-neutral-700/90 bg-[#0b0f17]/98 backdrop-blur-xl p-2 shadow-[0_24px_64px_rgba(0,0,0,0.94)] ring-1 ring-teal-500/20 space-y-2"
                    >
                        {/* Header */}
                        <div className="px-1.5 pt-0.5 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-300">
                                <Sparkles size={10} className="text-teal-400" aria-hidden="true" />
                                Free NVIDIA NIM ({CHAT_MODELS.length})
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                Multimodal &amp; Text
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
                                placeholder="Search free models (Kimi, Qwen, Inkling…)"
                                aria-label="Search free AI models"
                                className="w-full pl-7 pr-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                            />
                        </div>

                        {/* Modality Filter Pills */}
                        <div className="grid grid-cols-4 gap-1" role="tablist" aria-label="Filter models by modality">
                            {FILTER_TABS.map((tab) => {
                                const isTabActive = filter === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isTabActive}
                                        onClick={() => setFilter(tab.id)}
                                        className={`px-1.5 py-1 rounded-lg text-[10px] font-semibold transition-all border text-center truncate ${
                                            isTabActive
                                                ? 'bg-teal-500/20 border-teal-500/45 text-teal-200'
                                                : 'bg-neutral-950/70 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                                        }`}
                                    >
                                        {tab.label} ({counts[tab.id]})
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
                                    No matching free models.
                                </p>
                            ) : (
                                filteredModels.map((m) => {
                                    const selected = m.id === active.id;
                                    const isInstant = m.tier === 'instant';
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
                                                    ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 border border-teal-500/45 text-teal-100'
                                                    : 'border border-transparent hover:border-white/[0.06] text-neutral-300 hover:bg-white/[0.05] hover:text-white'
                                            }`}
                                        >
                                            <div className="min-w-0 space-y-0.5 flex-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span
                                                        title={isInstant ? 'Instant live endpoint (~300–500ms)' : 'NVIDIA Free Preview queue (auto-failover protected)'}
                                                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                                            isInstant ? 'bg-emerald-400' : 'bg-amber-400/80'
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                    <span className="text-[11.5px] font-semibold leading-tight truncate">
                                                        {m.label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1 flex-wrap pt-0.5">
                                                    <span
                                                        className={`text-[8.5px] px-1.5 py-0.5 rounded font-semibold uppercase ${
                                                            m.category === 'multimodal'
                                                                ? 'bg-purple-500/20 text-purple-200 border border-purple-500/30'
                                                                : 'bg-blue-500/20 text-blue-200 border border-blue-500/30'
                                                        }`}
                                                    >
                                                        {m.modality}
                                                    </span>
                                                    <span className="text-[8.5px] px-1.5 py-0.5 rounded bg-white/[0.06] text-neutral-300 font-medium">
                                                        {m.badge}
                                                    </span>
                                                    <span className="text-[8.5px] text-neutral-500 font-mono">
                                                        {m.provider}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-neutral-400 leading-snug line-clamp-2 pt-0.5">
                                                    {m.description}
                                                </p>
                                            </div>
                                            {selected && (
                                                <Check size={13} className="text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                                            )}
                                        </button>
                                    );
                                })
                            )}
                        </div>

                        {/* Voice STT & TTS Capability Footer */}
                        <div className="pt-1.5 border-t border-neutral-800/90 px-1 flex items-center justify-between gap-2 text-[9.5px] text-neutral-400">
                            <span className="inline-flex items-center gap-1">
                                <Mic size={10} className="text-teal-400 shrink-0" aria-hidden="true" />
                                <span>STT Mic</span>
                                <span className="text-neutral-600">·</span>
                                <Volume2 size={10} className="text-cyan-400 shrink-0" aria-hidden="true" />
                                <span>TTS Voice (13 Langs)</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5 shrink-0">
                                <span className="inline-flex items-center gap-1 text-emerald-300/90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                    Fast
                                </span>
                                <span className="inline-flex items-center gap-1 text-amber-300/90">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400/80" />
                                    Preview
                                </span>
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
