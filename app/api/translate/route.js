import { NextResponse } from 'next/server';
import { getClientIp, checkRateLimit, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { normalizeLanguageCode, getLanguageMeta } from '@/lib/languages';
import { FAST_CHAT_MODEL, DEFAULT_CHAT_MODEL } from '@/lib/chat-models';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MAX_ITEMS = 40;
const MAX_CACHE_ENTRIES = 1500;

/** @type {Map<string, string>} */
const trCache = globalThis.__ishanSiteTrCache || new Map();
globalThis.__ishanSiteTrCache = trCache;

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
    const limit = checkRateLimit(`tr:${ip}`);
    if (!limit.allowed) {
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
    const texts = [...new Set(rawTexts.map((t) => sanitizeText(String(t || ''), 600)).filter(Boolean))].slice(
        0,
        MAX_ITEMS
    );

    if (targetLang === 'en' || texts.length === 0) {
        return NextResponse.json({ translations: Object.fromEntries(texts.map((t) => [t, t])) });
    }

    const out = {};
    const missing = [];
    for (const item of texts) {
        const hit = trCache.get(`v2::${targetLang}::${item}`);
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
    const systemPrompt = `You are a professional website translator. Translate EVERY English string (including single words, short labels, headings, descriptions, and placeholders) in the input JSON array into natural, fluent ${langMeta.name} (${langMeta.nativeLabel}) using authentic ${langMeta.script} Unicode script.
Rules:
1. Return ONLY a valid JSON array of strings with the EXACT SAME LENGTH and order as the input array.
2. Transliterate personal names, city/country names, and human titles into authentic ${langMeta.script} script (for example: "Ishan Chakraborty" -> native ${langMeta.script} transliteration, "Mumbai" -> native ${langMeta.script}, "India" -> native ${langMeta.script}, "Years", "Built", "Areas", "Tools", "Expert", "Advanced", "Intermediate", "Beginner", "Present", "Education", "Certifications", "Interests", "Backend", "Frontend", "Database" -> natural ${langMeta.name} words).
3. Keep ONLY pure programming languages, code/framework tokens, URLs, emails, and version codes in Latin script (Next.js, React, Python, Node.js, FastAPI, TypeScript, JavaScript, MS SQL, PostgreSQL, Docker, RAG, MCP, VAPT, API, GitHub, LinkedIn, WCAG 2.1 AA, GIGW 3.0).
4. Never romanize ${langMeta.name} — always write fluent ${langMeta.script} Unicode script.`;

    const tryModel = async (modelId) => {
        const res = await fetch(NVIDIA_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: modelId,
                max_tokens: 2400,
                temperature: 0.2,
                stream: false,
                chat_template_kwargs: { enable_thinking: false },
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: JSON.stringify(missing) },
                ],
            }),
            signal: AbortSignal.timeout(14000),
        });
        if (!res.ok) return null;
        const json = await res.json();
        return parseJsonArray(json?.choices?.[0]?.message?.content || '', missing.length);
    };

    try {
        let translated = await tryModel(FAST_CHAT_MODEL);
        if (!translated) {
            translated = await tryModel(DEFAULT_CHAT_MODEL);
        }
        if (translated) {
            missing.forEach((orig, idx) => {
                const val = translated[idx] || orig;
                out[orig] = val;
                cacheSet(`v2::${targetLang}::${orig}`, val);
            });
            return NextResponse.json({ translations: out, language: targetLang });
        }
    } catch {
        /* graceful fallback below */
    }

    for (const item of missing) out[item] = item;
    return NextResponse.json({ translations: out, fallback: true });
}
