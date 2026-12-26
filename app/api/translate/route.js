import { NextResponse } from 'next/server';
import { getClientIp, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { normalizeLanguageCode, getLanguageMeta } from '@/lib/languages';
import { FAST_CHAT_MODEL, DEFAULT_CHAT_MODEL } from '@/lib/chat-models';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MAX_ITEMS = 35;
const MAX_CACHE_ENTRIES = 3500;
const TR_RATE_PER_MINUTE = 200;
const TR_RATE_PER_DAY = 1500;

/** @type {Map<string, string>} */
const trCache = globalThis.__ishanSiteTrCache || new Map();
globalThis.__ishanSiteTrCache = trCache;

/** @type {Map<string, { minute: number[], day: number[] }>} */
const trRateBuckets = globalThis.__ishanTrRateBuckets || new Map();
globalThis.__ishanTrRateBuckets = trRateBuckets;

function checkTranslateRateLimit(ip) {
    const now = Date.now();
    const minAgo = now - 60 * 1000;
    const dayAgo = now - 24 * 60 * 60 * 1000;
    const entry = trRateBuckets.get(ip) || { minute: [], day: [] };
    entry.minute = entry.minute.filter((t) => t > minAgo);
    entry.day = entry.day.filter((t) => t > dayAgo);
    if (entry.minute.length >= TR_RATE_PER_MINUTE || entry.day.length >= TR_RATE_PER_DAY) {
        trRateBuckets.set(ip, entry);
        return false;
    }
    entry.minute.push(now);
    entry.day.push(now);
    if (!trRateBuckets.has(ip) && trRateBuckets.size >= 1000) {
        const oldest = trRateBuckets.keys().next().value;
        if (oldest) trRateBuckets.delete(oldest);
    }
    trRateBuckets.set(ip, entry);
    return true;
}

function cacheSet(key, val) {
    if (trCache.size >= MAX_CACHE_ENTRIES) {
        const oldest = trCache.keys().next().value;
        if (oldest) trCache.delete(oldest);
    }
    trCache.set(key, val);
}

function parseJsonArray(rawText, expectedLen) {
    if (!rawText) return null;
    const cleaned = rawText
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();
    const match = cleaned.match(/\[[\s\S]*\]/);
    if (!match) return null;
    try {
        const arr = JSON.parse(match[0]);
        if (Array.isArray(arr) && arr.length === expectedLen) {
            return arr.map((x) => String(x ?? '').trim());
        }
    } catch {
        /* ignore malformed JSON */
    }
    return null;
}

export async function POST(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const ip = getClientIp(request);
    if (!checkTranslateRateLimit(ip)) {
        return NextResponse.json({ error: 'Translation rate limit reached.' }, { status: 429 });
    }

    let body = {};
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const targetLang = normalizeLanguageCode(body?.language || 'en');
    const rawTexts = Array.isArray(body?.texts) ? body.texts : [];
    const texts = [...new Set(rawTexts.map((t) => sanitizeText(String(t || ''), 4000)).filter(Boolean))].slice(
        0,
        MAX_ITEMS
    );

    if (targetLang === 'en' || texts.length === 0) {
        return NextResponse.json({ translations: Object.fromEntries(texts.map((t) => [t, t])) });
    }

    const out = {};
    const missing = [];
    for (const item of texts) {
        const hit = trCache.get(`v5::${targetLang}::${item}`);
        if (hit) {
            out[item] = hit;
        } else {
            missing.push(item);
        }
    }

    if (missing.length === 0) {
        return NextResponse.json({ translations: out, cached: true });
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
        for (const item of missing) out[item] = item;
        return NextResponse.json({ translations: out, fallback: true });
    }

    const langMeta = getLanguageMeta(targetLang);
    const systemPrompt = `You are a native expert translator for ${langMeta.name} (${langMeta.nativeLabel}).
Translate AND phonetically transliterate EVERY single English word, phrase, sentence, paragraph, name, brand, company, and technical acronym in the input JSON array into natural, fluent ${langMeta.name} written STRICTLY in ${langMeta.script} Unicode script.

MANDATORY RULES:
1. Output ONLY a valid JSON array of strings with the EXACT SAME LENGTH and order as the input array. No markdown code fences, no commentary.
2. ZERO English/Latin words are allowed in the translated output — transliterate EVERY tech term and proper noun into ${langMeta.script} script:
   - "Ishan Chakraborty", "Ishan AI", "AI/ML", "FinTech", "RAG", "QA", "DevOps", "MSE", "MDash", "Next.js", "React", "Python", "Node.js", "FastAPI", "Docker", "PostgreSQL", "MS SQL", "GitHub", "LinkedIn", "VAPT", "Streamlit", "Katonic.ai", "Sectona", "GIGW 3.0", "WCAG 2.1 AA" MUST ALL be written in ${langMeta.script} script (never leave "AI/ML", "RAG", "DevOps", "QA", "Next.js", "Python", etc. in Latin English letters!).
   - Keep ONLY literal URLs (https://...), email addresses (name@domain.com), and numbers/punctuation unchanged.
3. Translate full long paragraphs completely and accurately without truncating or skipping any sentence.`;

    const callBatchModel = async (items, modelId) => {
        for (let attempt = 0; attempt < 2; attempt++) {
            const res = await fetch(NVIDIA_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    model: modelId,
                    max_tokens: 4096,
                    temperature: 0.15,
                    stream: false,
                    chat_template_kwargs: { enable_thinking: false },
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: JSON.stringify(items) },
                    ],
                }),
                signal: AbortSignal.timeout(22000),
            });
            if (res.ok) {
                const json = await res.json();
                return parseJsonArray(json?.choices?.[0]?.message?.content || '', items.length);
            }
            if (attempt === 0 && (res.status === 502 || res.status === 503 || res.status === 504 || res.status === 429)) {
                await new Promise((r) => setTimeout(r, 350));
                continue;
            }
            return null;
        }
        return null;
    };

    const translateWithRecovery = async (items) => {
        if (!items.length) return [];
        // Use flagship Super 120B primary for crisp, accurate Indic & Urdu transliteration without garbling
        let arr = await callBatchModel(items, DEFAULT_CHAT_MODEL);
        if (!arr) {
            arr = await callBatchModel(items, FAST_CHAT_MODEL);
        }
        if (arr) return arr;

        if (items.length > 1) {
            const mid = Math.ceil(items.length / 2);
            const [left, right] = await Promise.all([
                translateWithRecovery(items.slice(0, mid)),
                translateWithRecovery(items.slice(mid)),
            ]);
            return [...left, ...right];
        }
        return items;
    };

    try {
        const translated = await translateWithRecovery(missing);
        missing.forEach((orig, idx) => {
            const val = translated[idx] || orig;
            out[orig] = val;
            if (val && val !== orig) {
                cacheSet(`v5::${targetLang}::${orig}`, val);
            }
        });
        return NextResponse.json({ translations: out, language: targetLang });
    } catch {
        /* graceful fallback below */
    }

    for (const item of missing) out[item] = item;
    return NextResponse.json({ translations: out, fallback: true });
}
