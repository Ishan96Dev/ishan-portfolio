'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Info, Sparkles, AlertCircle, X } from 'lucide-react';

/**
 * Helper to trigger a modern glassmorphic toast notification from anywhere in the app.
 */
export function showAppToast({ title, description = '', tone = 'teal', durationMs = 2800 }) {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(
        new CustomEvent('ishan-app-toast', {
            detail: { title, description, tone, durationMs },
        })
    );
}

const TONE_MAP = {
    teal: {
        border: 'border-teal-500/40',
        ring: 'ring-teal-500/20',
        iconCls: 'text-teal-300 bg-teal-500/15 border-teal-500/30',
        Icon: Sparkles,
    },
    success: {
        border: 'border-emerald-500/40',
        ring: 'ring-emerald-500/20',
        iconCls: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
        Icon: CheckCircle2,
    },
    info: {
        border: 'border-blue-500/40',
        ring: 'ring-blue-500/20',
        iconCls: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
        Icon: Info,
    },
    error: {
        border: 'border-rose-500/40',
        ring: 'ring-rose-500/20',
        iconCls: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
        Icon: AlertCircle,
    },
};

export function ToastViewport() {
    const shouldReduceMotion = useReducedMotion();
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        const timers = new Map();
        const onToast = (ev) => {
            const detail = ev?.detail || {};
            if (!detail.title) return;
            const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
            const entry = {
                id,
                title: String(detail.title),
                description: String(detail.description || ''),
                tone: detail.tone || 'teal',
            };
            setToasts((prev) => [...prev.slice(-2), entry]);
            const dur = Math.max(1500, Math.min(8000, Number(detail.durationMs) || 2800));
            const tid = window.setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
                timers.delete(id);
            }, dur);
            timers.set(id, tid);
        };

        window.addEventListener('ishan-app-toast', onToast);
        return () => {
            window.removeEventListener('ishan-app-toast', onToast);
            for (const tid of timers.values()) window.clearTimeout(tid);
            timers.clear();
        };
    }, []);

    const dismiss = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

    return (
        <div
            aria-live="polite"
            aria-atomic="true"
            data-no-translate
            className="fixed top-20 right-3 sm:right-5 z-[180] flex flex-col gap-2 w-[min(320px,calc(100vw-1.5rem))] pointer-events-none"
        >
            <AnimatePresence initial={false}>
                {toasts.map((item) => {
                    const meta = TONE_MAP[item.tone] || TONE_MAP.teal;
                    const Icon = meta.Icon;
                    return (
                        <motion.div
                            key={item.id}
                            layout
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -12, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                            className={`pointer-events-auto rounded-2xl border ${meta.border} bg-[#0b0f17]/95 backdrop-blur-xl px-3.5 py-2.5 shadow-[0_18px_46px_rgba(0,0,0,0.85)] ring-1 ${meta.ring} flex items-start gap-2.5`}
                        >
                            <span
                                className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${meta.iconCls}`}
                                aria-hidden="true"
                            >
                                <Icon size={14} />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-neutral-100 leading-snug">{item.title}</p>
                                {item.description && (
                                    <p className="text-[11px] text-neutral-400 leading-snug mt-0.5 truncate">
                                        {item.description}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => dismiss(item.id)}
                                aria-label="Dismiss notification"
                                className="p-1 rounded-lg text-neutral-500 hover:text-neutral-200 hover:bg-white/5 transition-colors shrink-0"
                            >
                                <X size={12} />
                            </button>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
