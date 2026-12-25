'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getLanguageMeta, normalizeLanguageCode } from '@/lib/languages';
import { getTranslation } from '@/data/translations';

const LANG_STORAGE_ID = 'ishan_site_lang_v1';
const A11Y_STORAGE_ID = 'ishan_site_a11y_v1';

const DEFAULT_A11Y = {
    fontScale: 100, // 85..130 in steps of 5
    contrast: 'normal', // 'normal' | 'high' | 'grayscale' | 'invert'
    underlineLinks: false,
    readableSpacing: false,
    reduceMotion: false,
    focusBoost: false,
};

const SitePreferencesContext = createContext({
    lang: 'en',
    langMeta: getLanguageMeta('en'),
    setLang: () => {},
    t: (k) => getTranslation('en', k),
    a11y: DEFAULT_A11Y,
    increaseFont: () => {},
    decreaseFont: () => {},
    resetFont: () => {},
    setContrast: () => {},
    toggleA11yFlag: () => {},
    resetAllA11y: () => {},
});

function readStoredLang() {
    if (typeof window === 'undefined') return 'en';
    try {
        return normalizeLanguageCode(window.localStorage.getItem(LANG_STORAGE_ID) || 'en');
    } catch {
        return 'en';
    }
}

function readStoredA11y() {
    if (typeof window === 'undefined') return DEFAULT_A11Y;
    try {
        const raw = window.localStorage.getItem(A11Y_STORAGE_ID);
        if (!raw) return DEFAULT_A11Y;
        const parsed = JSON.parse(raw);
        return {
            fontScale: Math.max(85, Math.min(130, Number(parsed?.fontScale) || 100)),
            contrast: ['normal', 'high', 'grayscale', 'invert'].includes(parsed?.contrast)
                ? parsed.contrast
                : 'normal',
            underlineLinks: Boolean(parsed?.underlineLinks),
            readableSpacing: Boolean(parsed?.readableSpacing),
            reduceMotion: Boolean(parsed?.reduceMotion),
            focusBoost: Boolean(parsed?.focusBoost),
        };
    } catch {
        return DEFAULT_A11Y;
    }
}

export function SitePreferencesProvider({ children }) {
    const [lang, setLangState] = useState('en');
    const [a11y, setA11y] = useState(DEFAULT_A11Y);
    const [hydrated, setHydrated] = useState(false);

    // Hydrate from localStorage asynchronously after mount so SSR HTML matches first render
    useEffect(() => {
        const id = window.requestAnimationFrame(() => {
            setLangState(readStoredLang());
            setA11y(readStoredA11y());
            setHydrated(true);
        });
        return () => window.cancelAnimationFrame(id);
    }, []);

    // Sync HTML lang, dir (RTL for Urdu), and GIGW accessibility classes/font-size
    useEffect(() => {
        const meta = getLanguageMeta(lang);
        const root = document.documentElement;
        root.lang = meta.code;
        root.dir = meta.dir;

        root.style.fontSize = a11y.fontScale === 100 ? '' : `${a11y.fontScale}%`;

        root.classList.toggle('a11y-high-contrast', a11y.contrast === 'high');
        root.classList.toggle('a11y-grayscale', a11y.contrast === 'grayscale');
        root.classList.toggle('a11y-invert', a11y.contrast === 'invert');
        root.classList.toggle('a11y-underline-links', Boolean(a11y.underlineLinks));
        root.classList.toggle('a11y-readable-spacing', Boolean(a11y.readableSpacing));
        root.classList.toggle('a11y-reduce-motion', Boolean(a11y.reduceMotion));
        root.classList.toggle('a11y-focus-boost', Boolean(a11y.focusBoost));

        if (!hydrated) return;
        try {
            window.localStorage.setItem(LANG_STORAGE_ID, meta.code);
            window.localStorage.setItem(A11Y_STORAGE_ID, JSON.stringify(a11y));
        } catch {
            /* ignore storage quota */
        }
    }, [lang, a11y, hydrated]);

    const setLang = useCallback((nextCode) => {
        setLangState(normalizeLanguageCode(nextCode));
    }, []);

    const increaseFont = useCallback(() => {
        setA11y((prev) => ({ ...prev, fontScale: Math.min(130, prev.fontScale + 5) }));
    }, []);

    const decreaseFont = useCallback(() => {
        setA11y((prev) => ({ ...prev, fontScale: Math.max(85, prev.fontScale - 5) }));
    }, []);

    const resetFont = useCallback(() => {
        setA11y((prev) => ({ ...prev, fontScale: 100 }));
    }, []);

    const setContrast = useCallback((mode) => {
        if (!['normal', 'high', 'grayscale', 'invert'].includes(mode)) return;
        setA11y((prev) => ({ ...prev, contrast: mode }));
    }, []);

    const toggleA11yFlag = useCallback((flag) => {
        if (!['underlineLinks', 'readableSpacing', 'reduceMotion', 'focusBoost'].includes(flag)) return;
        setA11y((prev) => ({ ...prev, [flag]: !prev[flag] }));
    }, []);

    const resetAllA11y = useCallback(() => {
        setA11y(DEFAULT_A11Y);
    }, []);

    const langMeta = useMemo(() => getLanguageMeta(lang), [lang]);
    const t = useCallback((key) => getTranslation(lang, key), [lang]);

    const value = useMemo(
        () => ({
            lang,
            langMeta,
            setLang,
            t,
            a11y,
            increaseFont,
            decreaseFont,
            resetFont,
            setContrast,
            toggleA11yFlag,
            resetAllA11y,
        }),
        [lang, langMeta, setLang, t, a11y, increaseFont, decreaseFont, resetFont, setContrast, toggleA11yFlag, resetAllA11y]
    );

    return <SitePreferencesContext.Provider value={value}>{children}</SitePreferencesContext.Provider>;
}

export function useSitePreferences() {
    return useContext(SitePreferencesContext);
}
