/**
 * Shared 13-language registry (English + 12 Indian languages matching NSE/GIGW standards)
 * plus automatic Unicode script detection for multilingual chatbot input/output tuning.
 */

export const SUPPORTED_LANGUAGES = [
    { code: 'en', name: 'English', nativeLabel: 'English', displayLabel: 'English', script: 'Latin', dir: 'ltr', speech: 'en-IN' },
    { code: 'hi', name: 'Hindi', nativeLabel: 'हिन्दी', displayLabel: 'हिन्दी (Hindi)', script: 'Devanagari', dir: 'ltr', speech: 'hi-IN' },
    { code: 'mr', name: 'Marathi', nativeLabel: 'मराठी', displayLabel: 'मराठी (Marathi)', script: 'Devanagari', dir: 'ltr', speech: 'mr-IN' },
    { code: 'gu', name: 'Gujarati', nativeLabel: 'ગુજરાતી', displayLabel: 'ગુજરાતી (Gujarati)', script: 'Gujarati', dir: 'ltr', speech: 'gu-IN' },
    { code: 'bn', name: 'Bengali', nativeLabel: 'বাংলা', displayLabel: 'বাংলা (Bengali)', script: 'Bengali', dir: 'ltr', speech: 'bn-IN' },
    { code: 'kn', name: 'Kannada', nativeLabel: 'ಕನ್ನಡ', displayLabel: 'ಕನ್ನಡ (Kannada)', script: 'Kannada', dir: 'ltr', speech: 'kn-IN' },
    { code: 'ta', name: 'Tamil', nativeLabel: 'தமிழ்', displayLabel: 'தமிழ் (Tamil)', script: 'Tamil', dir: 'ltr', speech: 'ta-IN' },
    { code: 'te', name: 'Telugu', nativeLabel: 'తెలుగు', displayLabel: 'తెలుగు (Telugu)', script: 'Telugu', dir: 'ltr', speech: 'te-IN' },
    { code: 'pa', name: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', displayLabel: 'ਪੰਜਾਬੀ (Punjabi)', script: 'Gurmukhi', dir: 'ltr', speech: 'pa-IN' },
    { code: 'ml', name: 'Malayalam', nativeLabel: 'മലയാളം', displayLabel: 'മലയാളം (Malayalam)', script: 'Malayalam', dir: 'ltr', speech: 'ml-IN' },
    { code: 'or', name: 'Oriya', nativeLabel: 'ଓଡ଼ିଆ', displayLabel: 'ଓଡ଼ିଆ (Oriya)', script: 'Odia', dir: 'ltr', speech: 'or-IN' },
    { code: 'as', name: 'Assamese', nativeLabel: 'অসমীয়া', displayLabel: 'অসমীয়া (Assamese)', script: 'Assamese/Bengali', dir: 'ltr', speech: 'as-IN' },
    { code: 'ur', name: 'Urdu', nativeLabel: 'اردو', displayLabel: 'اردو (Urdu)', script: 'Urdu (Arabic/Nastaliq)', dir: 'rtl', speech: 'ur-IN' },
];

export const LANGUAGE_MAP = Object.fromEntries(SUPPORTED_LANGUAGES.map((l) => [l.code, l]));

export const VALID_LANGUAGE_CODES = new Set(SUPPORTED_LANGUAGES.map((l) => l.code));

export const SCRIPT_REGEX_MAP = {
    en: /[A-Za-z]{3,}/,
    hi: /[\u0900-\u097F]{3,}/,
    mr: /[\u0900-\u097F]{3,}/,
    gu: /[\u0A80-\u0AFF]{3,}/,
    bn: /[\u0980-\u09FF]{3,}/,
    kn: /[\u0C80-\u0CFF]{3,}/,
    ta: /[\u0B80-\u0BFF]{3,}/,
    te: /[\u0C00-\u0C7F]{3,}/,
    pa: /[\u0A00-\u0A7F]{3,}/,
    ml: /[\u0D00-\u0D7F]{3,}/,
    or: /[\u0B00-\u0B7F]{3,}/,
    as: /[\u0980-\u09FF]{3,}/,
    ur: /[\u0600-\u06FF]{3,}/,
};

export function hasNativeScript(text, langCode) {
    const re = SCRIPT_REGEX_MAP[normalizeLanguageCode(langCode)];
    if (!re) return true;
    return re.test(String(text || ''));
}

export function normalizeLanguageCode(code) {
    const clean = String(code || 'en').trim().toLowerCase().slice(0, 5);
    return VALID_LANGUAGE_CODES.has(clean) ? clean : 'en';
}

export function getLanguageMeta(code) {
    return LANGUAGE_MAP[normalizeLanguageCode(code)] || LANGUAGE_MAP.en;
}

/**
 * Detect Indian language script directly from visitor input so that even if UI is set to
 * English, typing in Hindi/Marathi/Bengali/Tamil/Urdu/etc. automatically responds in kind.
 */
export function detectLanguageFromText(text, fallbackLang = 'en') {
    const s = String(text || '');
    if (!s.trim()) return normalizeLanguageCode(fallbackLang);

    // Distinct single-language scripts first
    if (/[\u0600-\u06FF\u0750-\u077F]/.test(s)) return 'ur'; // Arabic/Urdu
    if (/[\u0A80-\u0AFF]/.test(s)) return 'gu'; // Gujarati
    if (/[\u0A00-\u0A7F]/.test(s)) return 'pa'; // Gurmukhi (Punjabi)
    if (/[\u0B00-\u0B7F]/.test(s)) return 'or'; // Odia (Oriya)
    if (/[\u0B80-\u0BFF]/.test(s)) return 'ta'; // Tamil
    if (/[\u0C00-\u0C7F]/.test(s)) return 'te'; // Telugu
    if (/[\u0C80-\u0CFF]/.test(s)) return 'kn'; // Kannada
    if (/[\u0D00-\u0D7F]/.test(s)) return 'ml'; // Malayalam

    // Bengali vs Assamese (shared script block \u0980-\u09FF; Assamese uses ৰ \u09F0 and ৱ \u09F1)
    if (/[\u0980-\u09FF]/.test(s)) {
        if (/[\u09F0\u09F1]/.test(s) || fallbackLang === 'as') return 'as';
        return 'bn';
    }

    // Devanagari: Hindi vs Marathi (Marathi uses ळ \u0933 and distinctive common words)
    if (/[\u0900-\u097F]/.test(s)) {
        if (
            fallbackLang === 'mr' ||
            /[\u0933]/.test(s) ||
            /(आहे|काय|बदल|बद्दल|करतात|प्रकल्प|माहिती|त्यांचे|कोणते)/.test(s)
        ) {
            return 'mr';
        }
        return 'hi';
    }

    return normalizeLanguageCode(fallbackLang);
}
