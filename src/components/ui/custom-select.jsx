'use client';

import React, { useState, useRef, useEffect, useId, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Modern accessible custom dropdown select replacing native OS <select>.
 * Features:
 * - Viewport-aware auto-flip (opens upward when near the bottom of the screen so options are never clipped)
 * - Smooth Framer Motion spring animation & glassmorphic blur
 * - Keyboard navigation (ArrowUp/Down, Enter, Escape), optional icons & descriptions
 */
export function CustomSelect({
    value,
    onChange,
    options = [],
    placeholder = 'Select an option',
    ariaLabel = 'Select option',
    className = '',
    size = 'sm', // 'sm' | 'md'
    placement = 'auto', // 'auto' | 'top' | 'bottom'
}) {
    const [open, setOpen] = useState(false);
    const [openUpward, setOpenUpward] = useState(placement === 'top');
    const [highlightIdx, setHighlightIdx] = useState(-1);
    const rootRef = useRef(null);
    const listboxId = useId();
    const shouldReduceMotion = useReducedMotion();

    const normalized = options.map((opt) =>
        typeof opt === 'string' ? { value: opt, label: opt } : opt
    );

    const selected = normalized.find((o) => o.value === value) || null;
    const selectedIdx = normalized.findIndex((o) => o.value === value);

    const computeDirection = useCallback(() => {
        if (placement === 'top') return true;
        if (placement === 'bottom') return false;
        if (typeof window === 'undefined' || !rootRef.current) return false;
        const rect = rootRef.current.getBoundingClientRect();
        const estimatedHeight = Math.min(260, normalized.length * 42 + 18);
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        return spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    }, [placement, normalized.length]);

    useEffect(() => {
        if (!open) return;
        const handleClickOutside = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        const handleReposition = () => setOpenUpward(computeDirection());
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEsc);
        window.addEventListener('resize', handleReposition, { passive: true });
        window.addEventListener('scroll', handleReposition, { passive: true, capture: true });
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
            window.removeEventListener('resize', handleReposition);
            window.removeEventListener('scroll', handleReposition, { capture: true });
        };
    }, [open, computeDirection]);

    const openMenu = () => {
        setOpenUpward(computeDirection());
        setHighlightIdx(selectedIdx >= 0 ? selectedIdx : 0);
        setOpen(true);
    };

    const handleToggle = () => {
        if (open) {
            setOpen(false);
        } else {
            openMenu();
        }
    };

    const handleSelect = (opt) => {
        onChange?.(opt.value);
        setOpen(false);
    };

    const handleKeyDown = (e) => {
        if (!open) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openMenu();
            }
            return;
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightIdx((i) => (i + 1) % normalized.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightIdx((i) => (i - 1 + normalized.length) % normalized.length);
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const opt = normalized[highlightIdx];
            if (opt) handleSelect(opt);
        } else if (e.key === 'Escape' || e.key === 'Tab') {
            setOpen(false);
        }
    };

    const SelectedIcon = selected?.icon;
    const padCls = size === 'md' ? 'px-3.5 py-2.5 text-sm' : 'px-3 py-2 text-xs';

    return (
        <div ref={rootRef} className={`relative w-full ${className}`}>
            <motion.button
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-controls={listboxId}
                aria-label={ariaLabel}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                onClick={handleToggle}
                onKeyDown={handleKeyDown}
                className={`w-full flex items-center justify-between gap-2 rounded-xl border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/70 ${padCls} ${
                    open
                        ? 'bg-neutral-900 border-teal-500/70 text-neutral-100 shadow-[0_0_0_3px_rgba(20,184,166,0.16),0_8px_24px_rgba(0,0,0,0.4)]'
                        : 'bg-neutral-900/90 border-neutral-800 text-neutral-200 hover:border-teal-500/40 hover:bg-neutral-900 hover:shadow-[0_4px_16px_rgba(20,184,166,0.08)]'
                }`}
            >
                <span className="flex items-center gap-2 min-w-0 truncate">
                    {SelectedIcon && (
                        <SelectedIcon size={14} className="text-teal-400 flex-shrink-0" aria-hidden="true" />
                    )}
                    <span className={selected ? 'text-neutral-100 truncate font-medium' : 'text-neutral-500 truncate'}>
                        {selected ? selected.label : placeholder}
                    </span>
                </span>
                <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`text-neutral-400 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-teal-400' : ''}`}
                />
            </motion.button>

            <AnimatePresence>
                {open && (
                    <motion.ul
                        id={listboxId}
                        role="listbox"
                        aria-label={ariaLabel}
                        initial={
                            shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 0, y: openUpward ? 8 : -8, scale: 0.96 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={
                            shouldReduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: openUpward ? 6 : -6, scale: 0.97 }
                        }
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.7 }}
                        className={`absolute left-0 right-0 z-[160] max-h-60 overflow-y-auto chatbot-scroll rounded-2xl border border-neutral-700/90 bg-[#0b0f17]/95 backdrop-blur-xl p-1.5 shadow-[0_22px_56px_rgba(0,0,0,0.88)] ring-1 ring-teal-500/15 space-y-0.5 ${
                            openUpward ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top'
                        }`}
                    >
                        {normalized.map((opt, idx) => {
                            const Icon = opt.icon;
                            const isSelected = opt.value === value;
                            const isHighlighted = idx === highlightIdx;
                            return (
                                <li key={opt.value} role="option" aria-selected={isSelected}>
                                    <button
                                        type="button"
                                        onMouseEnter={() => setHighlightIdx(idx)}
                                        onClick={() => handleSelect(opt)}
                                        className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all duration-150 ${
                                            isSelected
                                                ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 text-teal-200 border border-teal-500/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                                                : isHighlighted
                                                  ? 'bg-white/[0.07] text-neutral-100 border border-white/[0.06] translate-x-0.5'
                                                  : 'text-neutral-300 hover:bg-white/[0.05] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-start gap-2 min-w-0">
                                            {Icon && (
                                                <Icon
                                                    size={14}
                                                    aria-hidden="true"
                                                    className={`mt-0.5 flex-shrink-0 transition-colors ${isSelected ? 'text-teal-400' : 'text-neutral-400'}`}
                                                />
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-xs font-medium truncate">{opt.label}</p>
                                                {opt.description && (
                                                    <p className="text-[10.5px] text-neutral-500 truncate mt-0.5">
                                                        {opt.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {isSelected && (
                                            <Check size={13} className="text-teal-400 flex-shrink-0" aria-hidden="true" />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </motion.ul>
                )}
            </AnimatePresence>
        </div>
    );
}
