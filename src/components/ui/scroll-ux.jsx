'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

/**
 * Modern Custom Scroll UX:
 * 1. Slim neon teal-to-cyan Reading Progress Bar pinned at the top edge.
 * 2. Circular SVG-ring Back-to-Top floating button neatly stacked above the Ishan AI launcher.
 */
export function ScrollUxControls() {
    const shouldReduceMotion = useReducedMotion();
    const [progress, setProgress] = useState(0);
    const [showTop, setShowTop] = useState(false);

    useEffect(() => {
        let rafId = 0;
        const update = () => {
            rafId = 0;
            const doc = document.documentElement;
            const scrollTop = window.scrollY || doc.scrollTop || 0;
            const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
            const pct = Math.max(0, Math.min(1, scrollTop / maxScroll));
            setProgress(pct);
            setShowTop(scrollTop > 360);
        };
        const onScroll = () => {
            if (!rafId) rafId = window.requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    const radius = 16;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - progress);

    return (
        <>
            {/* Top Glowing Reading Progress Hairline */}
            <div
                aria-hidden="true"
                className="fixed top-0 inset-x-0 h-[2.5px] z-[115] pointer-events-none bg-transparent"
            >
                <div
                    style={{ transform: `scaleX(${progress})` }}
                    className="h-full origin-left bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500 shadow-[0_0_12px_rgba(20,184,166,0.75)] transition-transform duration-75"
                />
            </div>

            {/* Circular Progress Back-to-Top Floating Button */}
            <AnimatePresence>
                {showTop && (
                    <motion.button
                        type="button"
                        aria-label="Scroll back to top"
                        data-no-translate
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.85 }}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.08 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        onClick={() =>
                            window.scrollTo({
                                top: 0,
                                behavior: shouldReduceMotion ? 'auto' : 'smooth',
                            })
                        }
                        className="fixed bottom-[4.35rem] right-3 sm:bottom-[4.85rem] sm:right-[1.2rem] 2xl:bottom-[5.45rem] 2xl:right-[1.5rem] z-[85] w-10 h-10 rounded-full bg-[#0b1019]/90 backdrop-blur-md border border-neutral-700/80 text-neutral-200 hover:text-teal-300 hover:border-teal-400/60 shadow-[0_10px_28px_rgba(0,0,0,0.65)] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                    >
                        <svg
                            width="40"
                            height="40"
                            viewBox="0 0 40 40"
                            aria-hidden="true"
                            className="absolute inset-0 -rotate-90 pointer-events-none"
                        >
                            <circle
                                cx="20"
                                cy="20"
                                r={radius}
                                fill="none"
                                stroke="rgba(255,255,255,0.08)"
                                strokeWidth="2.2"
                            />
                            <circle
                                cx="20"
                                cy="20"
                                r={radius}
                                fill="none"
                                stroke="#2dd4bf"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={dashOffset}
                            />
                        </svg>
                        <ArrowUp size={15} aria-hidden="true" />
                    </motion.button>
                )}
            </AnimatePresence>
        </>
    );
}
