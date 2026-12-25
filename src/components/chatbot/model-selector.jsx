'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Cpu, Sparkles } from 'lucide-react';
import { CHAT_MODELS, getChatModelMeta } from '@/lib/chat-models';

/**
 * Modern custom animated AI Model Selector dropdown for the Ishan AI chatbot header.
 * Allows switching seamlessly across verified NVIDIA NIM models with smooth spring
 * popover motion, glassmorphic blur, and zero native <select>.
 */
export function ChatModelSelector({ value, onChange, disabled = false }) {
    const [open, setOpen] = useState(false);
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
                onClick={() => setOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50 ${
                    open
                        ? 'bg-teal-500/25 border-teal-400/60 text-teal-200 shadow-[0_0_12px_rgba(20,184,166,0.28)]'
                        : 'bg-teal-500/15 border-teal-500/35 text-teal-300 hover:bg-teal-500/25 hover:border-teal-400/50'
                }`}
            >
                <Cpu size={10} className="shrink-0" aria-hidden="true" />
                <span className="max-w-[72px] truncate">{active.shortLabel}</span>
                <ChevronDown
                    size={10}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </motion.button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        id={listboxId}
                        role="listbox"
                        aria-label="Choose AI Model"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }}
                        className="absolute top-full left-0 mt-2 z-[170] w-64 max-w-[calc(100vw-2rem)] rounded-2xl border border-neutral-700/90 bg-[#0b0f17]/95 backdrop-blur-xl p-1.5 shadow-[0_22px_56px_rgba(0,0,0,0.92)] ring-1 ring-teal-500/20 space-y-0.5"
                    >
                        <div className="px-2.5 py-1.5 border-b border-neutral-800/80 mb-1 flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                <Sparkles size={10} className="text-teal-400" aria-hidden="true" />
                                Free NVIDIA NIM
                            </span>
                            <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                                100% Free
                            </span>
                        </div>

                        {CHAT_MODELS.map((m) => {
                            const selected = m.id === active.id;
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
                                            ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 border border-teal-500/40 text-teal-200'
                                            : 'border border-transparent text-neutral-300 hover:bg-white/[0.06] hover:text-white'
                                    }`}
                                >
                                    <div className="min-w-0 space-y-0.5">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="text-[11.5px] font-semibold leading-tight truncate">
                                                {m.label}
                                            </span>
                                            <span
                                                className={`text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase ${
                                                    selected
                                                        ? 'bg-teal-500/25 text-teal-200'
                                                        : 'bg-white/[0.06] text-neutral-400'
                                                }`}
                                            >
                                                {m.badge}
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-neutral-500 leading-snug">{m.description}</p>
                                    </div>
                                    {selected && <Check size={13} className="text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />}
                                </button>
                            );
                        })}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
