'use client';

import React, { useState, useRef, useEffect, useId } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Modern accessible custom dropdown select replacing native OS <select>.
 * Supports keyboard navigation (ArrowUp/Down, Enter, Escape), optional icons & descriptions,
 * click-outside dismiss, and dark-glass teal/blue styling.
 */
export function CustomSelect({
    value,
    onChange,
    options = [],
    placeholder = 'Select an option',
    ariaLabel = 'Select option',
    className = '',
    size = 'sm', // 'sm' | 'md'
}) {
    const [open, setOpen] = useState(false);
    const [highlightIdx, setHighlightIdx] = useState(-1);
    const rootRef = useRef(null);
    const listboxId = useId();
    const shouldReduceMotion = useReducedMotion();

    const normalized = options.map((opt) =>
        typeof opt === 'string'
            ? { value: opt, label: opt }
            : opt
    );

    const selected = normalized.find((o) => o.value === value) || null;
    const selectedIdx = normalized.findIndex((o) => o.value === value);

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
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [open]);

    const handleToggle = () => {
        setOpen((prev) => {
            const next = !prev;
            if (next) setHighlightIdx(selectedIdx >= 0 ? selectedIdx : 0);
            return next;
        });
    };

    const handleSelect = (opt) => {
        onChange?.(opt.value);
        setOpen(false);
    };

    const handleKeyDown = (e) => {
        if (!open) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setOpen(true);
                setHighlightIdx(selectedIdx >= 0 ? selectedIdx : 0);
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
            <button
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-controls={listboxId}
                aria-label={ariaLabel}
                onClick={handleToggle}
                onKeyDown={handleKeyDown}
                className={`w-full flex items-center justify-between gap-2 rounded-xl border transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 ${padCls} ${
                    open
                        ? 'bg-neutral-900 border-teal-500/60 text-neutral-100 shadow-[0_0_0_3px_rgba(20,184,166,0.12)]'
                        : 'bg-neutral-900/90 border-neutral-800 text-neutral-200 hover:border-neutral-700 hover:bg-neutral-900'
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
            </button>

            <AnimatePresence>
                {open && (
                    <motion.ul
                        id={listboxId}
                        role="listbox"
                        aria-label={ariaLabel}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: 0.14, ease: 'easeOut' }}
                        className="absolute left-0 right-0 mt-1.5 z-[120] max-h-60 overflow-y-auto rounded-xl border border-neutral-700/90 bg-[#0d1016] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.75)] ring-1 ring-white/5 space-y-0.5"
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
                                        className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                                            isSelected
                                                ? 'bg-teal-500/15 text-teal-200 border border-teal-500/30'
                                                : isHighlighted
                                                  ? 'bg-white/[0.06] text-neutral-100 border border-transparent'
                                                  : 'text-neutral-300 hover:bg-white/[0.05] border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-start gap-2 min-w-0">
                                            {Icon && (
                                                <Icon
                                                    size={14}
                                                    aria-hidden="true"
                                                    className={`mt-0.5 flex-shrink-0 ${isSelected ? 'text-teal-400' : 'text-neutral-400'}`}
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
