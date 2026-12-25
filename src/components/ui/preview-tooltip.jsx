'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, Globe, Lock, Sparkles } from 'lucide-react';

// Session cache for live fetched page metadata & loaded screenshot status
const clientMetaCache = new Map();
const clientLoadedImgUrls = new Set();

/**
 * Modern Aceternity-UI-inspired portal Preview Tooltip:
 * - "link":   100% live online full-page browser preview fetched dynamically via /api/link-preview
 *             (Microlink -> Thum.io cascade + live HTML metadata enrichment, zero static website images!)
 * - "image":  Enlarged crisp HD lightbox-style hover preview card for actual local/media images
 * - "data":   Structured key/value data preview card
 * - "detail": Compact dark-glass action tooltip with optional keyboard shortcut
 *
 * Auto-disables on touch-only mobile devices `(hover: none)` so mobile taps never get stuck.
 */
export function PreviewTooltip({
    children,
    variant = 'detail', // 'detail' | 'link' | 'image' | 'data'
    title,
    description,
    shortcut,
    url,
    domain,
    badge,
    image,
    imageAlt,
    tags = [],
    metrics = [],
    footer,
    side = 'top',
    delayMs = 150,
    disabled = false,
    className = 'inline-flex',
}) {
    const shouldReduceMotion = useReducedMotion();
    const [open, setOpen] = useState(false);
    const [mouseShift, setMouseShift] = useState(0);
    const [liveImgLoaded, setLiveImgLoaded] = useState(false);
    const [liveImgFailed, setLiveImgFailed] = useState(false);
    const [liveMeta, setLiveMeta] = useState(null);
    const [coords, setCoords] = useState({ top: 0, left: 0, placement: side });
    const triggerRef = useRef(null);
    const timerRef = useRef(null);

    const dynamicProxySrc =
        variant === 'link' && url && /^https?:\/\//i.test(url)
            ? `/api/link-preview?url=${encodeURIComponent(url)}`
            : null;

    const isRich = variant !== 'detail';
    const cardWidth =
        variant === 'image' ? 356 : variant === 'link' ? 352 : variant === 'data' ? 256 : 216;

    const updatePosition = useCallback(() => {
        if (!triggerRef.current || typeof window === 'undefined') return;
        const rect = triggerRef.current.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const approxH =
            variant === 'link' ? 320 : variant === 'image' ? 295 : variant === 'data' ? 150 : 62;

        let placement = side;
        if (side === 'top' && rect.top < approxH + 18) {
            placement = 'bottom';
        } else if (side === 'bottom' && vh - rect.bottom < approxH + 18) {
            placement = 'top';
        }

        const effectiveWidth = Math.min(cardWidth, vw - 24);
        const half = effectiveWidth / 2;
        const centerX = rect.left + rect.width / 2;
        const clampedLeft = Math.max(12 + half, Math.min(vw - 12 - half, centerX));
        const top = placement === 'top' ? rect.top - 10 : rect.bottom + 10;

        setCoords({ top, left: clampedLeft, placement });
    }, [side, cardWidth, variant]);

    const show = () => {
        if (disabled) return;
        if (
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(hover: none) and (pointer: coarse)').matches
        ) {
            return;
        }
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            if (dynamicProxySrc) {
                setLiveImgLoaded(clientLoadedImgUrls.has(dynamicProxySrc));
                setLiveImgFailed(false);
            }
            updatePosition();
            setOpen(true);

            // Dynamically fetch live page title/description if not already cached
            if (variant === 'link' && url && /^https?:\/\//i.test(url) && (!title || !description)) {
                if (clientMetaCache.has(url)) {
                    setLiveMeta(clientMetaCache.get(url));
                } else {
                    fetch(`/api/link-preview?url=${encodeURIComponent(url)}&meta=1`)
                        .then((r) => (r.ok ? r.json() : null))
                        .then((d) => {
                            if (d) {
                                clientMetaCache.set(url, d);
                                setLiveMeta(d);
                            }
                        })
                        .catch(() => {});
                }
            }
        }, delayMs);
    };

    const hide = () => {
        clearTimeout(timerRef.current);
        setOpen(false);
        setMouseShift(0);
    };

    const handleMouseMove = (e) => {
        if (!open || !isRich || shouldReduceMotion || !triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width, 40);
        setMouseShift(Math.max(-18, Math.min(18, relX * 14)));
    };

    useEffect(() => () => clearTimeout(timerRef.current), []);

    useEffect(() => {
        if (!open) return;
        const onScrollOrResize = () => updatePosition();
        window.addEventListener('scroll', onScrollOrResize, true);
        window.addEventListener('resize', onScrollOrResize);
        return () => {
            window.removeEventListener('scroll', onScrollOrResize, true);
            window.removeEventListener('resize', onScrollOrResize);
        };
    }, [open, updatePosition]);

    const resolvedDomain = (() => {
        if (domain) return domain;
        if (!url) return '';
        try {
            return new URL(url).hostname.replace(/^www\./, '');
        } catch {
            return url;
        }
    })();

    const displayTitle = title || liveMeta?.title || resolvedDomain;
    const displayDesc = description || liveMeta?.description || '';

    const tooltipNode =
        open && typeof document !== 'undefined'
            ? createPortal(
                  <div
                      role="tooltip"
                      style={{
                          position: 'fixed',
                          top: coords.top,
                          left: coords.left,
                          transform:
                              coords.placement === 'top'
                                  ? `translate(calc(-50% + ${mouseShift}px), -100%)`
                                  : `translate(calc(-50% + ${mouseShift}px), 0)`,
                          width: isRich ? `min(${cardWidth}px, calc(100vw - 24px))` : 'auto',
                          maxWidth: isRich ? cardWidth : 244,
                          zIndex: 9999,
                          transition: 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                      className="pointer-events-none select-none"
                  >
                      <motion.div
                          initial={
                              shouldReduceMotion
                                  ? { opacity: 1 }
                                  : { opacity: 0, y: coords.placement === 'top' ? 8 : -8, scale: 0.96 }
                          }
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.18, ease: 'easeOut' }}
                          className="rounded-2xl border border-neutral-700/90 bg-[#0a0d14] text-neutral-200 shadow-[0_24px_64px_rgba(0,0,0,0.9)] ring-1 ring-teal-500/20 overflow-hidden"
                      >
                          {/* ── 100% LIVE ONLINE FULL-PAGE URL BROWSER PREVIEW ── */}
                          {variant === 'link' && (
                              <div>
                                  {/* Mini Browser Chrome Bar */}
                                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#111622] border-b border-neutral-800/90">
                                      <div className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
                                          <span className="w-2 h-2 rounded-full bg-rose-500/80" />
                                          <span className="w-2 h-2 rounded-full bg-amber-400/80" />
                                          <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
                                      </div>
                                      <div className="flex-1 min-w-0 flex items-center justify-center gap-1 px-2 py-0.5 rounded-md bg-neutral-950/90 border border-neutral-800 text-[10px] text-neutral-300">
                                          <Lock size={9} className="text-emerald-400 flex-shrink-0" aria-hidden="true" />
                                          <span className="truncate">{resolvedDomain || 'website'}</span>
                                      </div>
                                      <span className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex-shrink-0">
                                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                          Live
                                      </span>
                                  </div>

                                  {/* Live Fetched Webpage Viewport */}
                                  {dynamicProxySrc && !liveImgFailed && (
                                      <div className="relative h-[206px] w-full bg-neutral-950 overflow-hidden border-b border-neutral-800">
                                          {!liveImgLoaded && (
                                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-neutral-950 via-[#0e1420] to-neutral-950 text-[11px] text-neutral-400">
                                                  <div className="w-7 h-7 rounded-full border-2 border-teal-500/30 border-t-teal-400 animate-spin" />
                                                  <span>Fetching live preview of {resolvedDomain}…</span>
                                              </div>
                                          )}
                                          <img
                                              src={dynamicProxySrc}
                                              alt={imageAlt || displayTitle || 'Live webpage preview'}
                                              onLoad={() => {
                                                  clientLoadedImgUrls.add(dynamicProxySrc);
                                                  setLiveImgLoaded(true);
                                              }}
                                              onError={() => setLiveImgFailed(true)}
                                              className={`w-full h-full object-cover object-top transition-opacity duration-300 ${
                                                  liveImgLoaded ? 'opacity-100' : 'opacity-0'
                                              }`}
                                          />
                                          {liveImgLoaded && (
                                              <>
                                                  <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#0a0d14] to-transparent" />
                                                  <span className="absolute bottom-1.5 right-2 text-[9px] font-medium px-1.5 py-0.5 rounded bg-black/75 border border-white/10 text-neutral-300 backdrop-blur-sm">
                                                      Live Web Snapshot
                                                  </span>
                                              </>
                                          )}
                                      </div>
                                  )}

                                  {/* Graceful fallback if remote site blocks headless crawlers */}
                                  {liveImgFailed && (
                                      <div className="px-3 py-3 bg-neutral-950/90 border-b border-neutral-800 flex items-center gap-2.5 text-[11px] text-neutral-400">
                                          <Globe size={16} className="text-teal-400 flex-shrink-0" />
                                          <span className="truncate">{url}</span>
                                      </div>
                                  )}

                                  {/* Link Metadata Footer */}
                                  <div className="p-2.5 space-y-1">
                                      <div className="flex items-center justify-between gap-2">
                                          {displayTitle && (
                                              <p className="text-xs font-bold text-neutral-100 truncate">
                                                  {displayTitle}
                                              </p>
                                          )}
                                          {badge && (
                                              <span className="text-[9.5px] px-1.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 flex-shrink-0">
                                                  {badge}
                                              </span>
                                          )}
                                      </div>
                                      {displayDesc && (
                                          <p className="text-[11px] text-neutral-400 leading-snug line-clamp-2">
                                              {displayDesc}
                                          </p>
                                      )}
                                      <div className="pt-1 border-t border-neutral-800/70 flex items-center justify-between text-[10px] text-neutral-500">
                                          <span className="truncate max-w-[230px]">{url}</span>
                                          <span className="inline-flex items-center gap-0.5 text-teal-400 flex-shrink-0">
                                              Open <ExternalLink size={9} />
                                          </span>
                                      </div>
                                  </div>
                              </div>
                          )}

                          {/* ── HD IMAGE PREVIEW VARIANT (for media thumbnails / profile photo) ── */}
                          {variant === 'image' && (
                              <div>
                                  {image && (
                                      <div className="relative h-[206px] w-full bg-neutral-950 border-b border-neutral-800 overflow-hidden">
                                          <Image
                                              src={image}
                                              alt={imageAlt || title || 'HD preview'}
                                              fill
                                              className="object-cover object-top"
                                              sizes="356px"
                                          />
                                          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0a0d14] to-transparent" />
                                          {badge && (
                                              <span className="absolute top-2 right-2 text-[9.5px] font-semibold px-2 py-0.5 rounded-full bg-black/80 border border-teal-500/35 text-teal-300 backdrop-blur-sm">
                                                  {badge}
                                              </span>
                                          )}
                                      </div>
                                  )}
                                  <div className="p-3 space-y-1.5">
                                      {title && (
                                          <p className="text-xs font-bold text-neutral-100 leading-snug">
                                              {title}
                                          </p>
                                      )}
                                      {description && (
                                          <p className="text-[11px] text-neutral-400 leading-snug line-clamp-2">
                                              {description}
                                          </p>
                                      )}
                                      {tags.length > 0 && (
                                          <div className="flex flex-wrap gap-1 pt-0.5">
                                              {tags.slice(0, 5).map((t) => (
                                                  <span
                                                      key={t}
                                                      className="text-[9.5px] px-1.5 py-0.5 rounded bg-white/5 border border-neutral-800 text-neutral-300"
                                                  >
                                                      {t}
                                                  </span>
                                              ))}
                                          </div>
                                      )}
                                  </div>
                              </div>
                          )}

                          {/* ── DATA PREVIEW VARIANT ── */}
                          {variant === 'data' && (
                              <div className="p-2.5 space-y-2">
                                  <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-bold text-neutral-100 inline-flex items-center gap-1">
                                          <Sparkles size={11} className="text-teal-400" aria-hidden="true" />
                                          {title}
                                      </span>
                                      {badge && (
                                          <span className="text-[9.5px] px-1.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300">
                                              {badge}
                                          </span>
                                      )}
                                  </div>
                                  {description && (
                                      <p className="text-[11px] text-neutral-400 leading-snug">{description}</p>
                                  )}
                                  {metrics.length > 0 && (
                                      <div className="space-y-1 pt-1 border-t border-neutral-800/80">
                                          {metrics.map((m) => (
                                              <div
                                                  key={m.label}
                                                  className="flex items-center justify-between gap-2 text-[11px]"
                                              >
                                                  <span className="text-neutral-400">{m.label}</span>
                                                  <span className={`font-mono font-semibold ${m.accent || 'text-neutral-100'}`}>
                                                      {m.value}
                                                  </span>
                                              </div>
                                          ))}
                                      </div>
                                  )}
                                  {footer && (
                                      <p className="text-[10px] text-neutral-500 pt-1 border-t border-neutral-800/80">
                                          {footer}
                                      </p>
                                  )}
                              </div>
                          )}

                          {/* ── DETAILED ACTION TOOLTIP VARIANT ── */}
                          {variant === 'detail' && (
                              <div className="px-2.5 py-1.5 space-y-0.5">
                                  <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11.5px] font-semibold text-neutral-100 whitespace-nowrap">
                                          {title}
                                      </span>
                                      {shortcut && (
                                          <kbd className="px-1.5 py-0.5 text-[9.5px] font-mono rounded bg-neutral-800 border border-neutral-700 text-teal-300">
                                              {shortcut}
                                          </kbd>
                                      )}
                                  </div>
                                  {description && (
                                      <p className="text-[10.5px] text-neutral-400 leading-snug">
                                          {description}
                                      </p>
                                  )}
                              </div>
                          )}
                      </motion.div>
                  </div>,
                  document.body
              )
            : null;

    return (
        <span
            ref={triggerRef}
            onMouseEnter={show}
            onMouseLeave={hide}
            onMouseMove={handleMouseMove}
            onFocus={show}
            onBlur={hide}
            className={className}
        >
            {children}
            {tooltipNode}
        </span>
    );
}
