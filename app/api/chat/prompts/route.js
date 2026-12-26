import { NextResponse } from 'next/server';
import { getClientIp, checkRateLimit, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { PORTFOLIO_SECTIONS } from '@/lib/portfolio-knowledge';
import { extractVisitorMeta, recordAiUsageEvent } from '@/lib/chat-store';
import { normalizeLanguageCode, getLanguageMeta } from '@/lib/languages';
import { TRANSLATIONS } from '@/data/translations';
import { FAST_CHAT_MODEL, getApiModelId, getChatModelMeta, normalizeChatModel } from '@/lib/chat-models';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const FALLBACK_PROMPT_MODEL = FAST_CHAT_MODEL;

const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes per section+mode+language+model
const promptCache = globalThis.__ishanAiPromptCache || new Map();
globalThis.__ishanAiPromptCache = promptCache;

const CURATED_FALLBACKS = {
    hero: ['What does Ishan build at MSE?', 'Show featured live AI projects', 'Start a guided portfolio tour'],
    about: ['Summarize Ishan for a recruiter', 'Paste a JD to analyze role fit', 'What domains does Ishan lead?'],
    skills: ['Break down Ishan’s AI/ML & RAG stack', 'How does Ishan use MS SQL & VAPT?', 'Show QA & LLM testing tools'],
    experience: ['Deep dive into MDash & MDash Copilot', 'Tell me about Ishan’s .exe desktop tools', 'What did Ishan build at Katonic.ai?'],
    projects: ['Compare Creator Nexus vs RelayNest', 'Show all projects with live apps', 'Explain the MCP Image Generator'],
    github: ['Fetch live GitHub activity', 'Tell me about creator-nexus-studio', 'Show open-source AI repositories'],
    architecture: ['Explain Ishan’s RAG vector pipeline', 'How does RelayNest orchestrate AI?', 'Walk through MSE full-stack setup'],
    exploring: ['What MCP & Agentic AI work shipped?', 'Show Ishan’s latest live AI apps', 'How can I contact or hire Ishan?'],
    contact: ['Get Resume PDF & contact details', 'What roles is Ishan open to?', 'Summarize Ishan’s core strengths'],
};

function parsePromptsArray(rawText) {
    if (!rawText || typeof rawText !== 'string') return null;
    const cleaned = rawText
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();

    const jsonMatch = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (jsonMatch) {
        try {
            const parsed = JSON.parse(jsonMatch[0]);
            const arr = Array.isArray(parsed) ? parsed : parsed?.prompts;
            if (Array.isArray(arr)) {
                const valid = arr
                    .map((s) => String(s || '').replace(/^[-*•\d.)\s]+/, '').trim())
                    .filter((s) => s.length >= 6 && s.length <= 115);
                if (valid.length >= 3) return valid.slice(0, 3);
            }
        } catch {
            const bracketMatch = jsonMatch[0].match(/\[([\s\S]*)\]/);
            if (bracketMatch) {
                const extracted = [];
                const re = /"((?:[^"\\]|\\.)+)"|'((?:[^'\\]|\\.)+)'/g;
                let m;
                while ((m = re.exec(bracketMatch[1])) !== null) {
                    const item = (m[1] || m[2] || '').replace(/\\(["'])/g, '$1').trim();
                    if (item.length >= 6 && item.length <= 115) extracted.push(item);
                }
                if (extracted.length >= 3) return extracted.slice(0, 3);
            }
        }
    }

    const lines = cleaned
        .split('\n')
        .map((l) => l.replace(/^[-*•\d.)\s"]+/, '').replace(/[",]+$/, '').trim())
        .filter((l) => l.length >= 6 && l.length <= 100);
    return lines.length >= 3 ? lines.slice(0, 3) : null;
}

export async function POST(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`prompts:${ip}`);
    if (!limit.allowed) {
        return NextResponse.json({ error: 'Rate limit reached.' }, { status: 429 });
    }

    let body = {};
    try {
        body = await request.json();
    } catch {
        /* use defaults */
    }

    const section = PORTFOLIO_SECTIONS[body?.section] ? body.section : 'hero';
    const mode = ['overview', 'recruiter', 'engineer'].includes(body?.mode) ? body.mode : 'overview';
    const language = normalizeLanguageCode(body?.language || 'en');
    const langMeta = getLanguageMeta(language);
    const forceRefresh = Boolean(body?.forceRefresh);
    const lastTopic = sanitizeText(body?.lastTopic || '', 160);
    const requestedModel = body?.model ? normalizeChatModel(body.model) : FALLBACK_PROMPT_MODEL;
    const visitorProfile = body?.visitorProfile && typeof body.visitorProfile === 'object' ? body.visitorProfile : {};
    const visitorName = typeof visitorProfile.name === 'string' ? visitorProfile.name.trim().slice(0, 120) : '';
    const visitorEmail = typeof visitorProfile.email === 'string' ? visitorProfile.email.trim().slice(0, 254) : '';
    const visitorCompany = typeof visitorProfile.company === 'string' ? visitorProfile.company.trim().slice(0, 120) : '';

    const cacheKey = `${section}:${mode}:${language}:${requestedModel}`;
    if (!forceRefresh && !lastTopic) {
        const hit = promptCache.get(cacheKey);
        if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
            return NextResponse.json({
                prompts: hit.prompts,
                source: 'ai_cached',
                model: hit.model || requestedModel,
                section,
                language,
            });
        }
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    const fallback =
        language !== 'en' && TRANSLATIONS[language]?.chatPrompts?.length
            ? TRANSLATIONS[language].chatPrompts
            : CURATED_FALLBACKS[section] || CURATED_FALLBACKS.hero;

    if (!apiKey) {
        return NextResponse.json({ prompts: fallback, source: 'curated', section, language });
    }

    const secInfo = PORTFOLIO_SECTIONS[section];
    const langInstruction =
        language === 'en'
            ? 'Write all 3 prompts in natural English (4 to 9 words each).'
            : `Write ALL 3 prompts strictly in ${langMeta.name} (${langMeta.nativeLabel}) using ONLY authentic ${langMeta.script} Unicode script (short clickable questions under 70 chars; transliterate MSE, MDash, AI/ML, RAG, Ishan naturally into ${langMeta.script} script with zero English words).`;

    const systemPrompt = `You generate 3 crisp, clickable follow-up questions for visitors on Ishan Chakraborty’s developer portfolio (Sr. Executive Technology at Metropolitan Stock Exchange of India MSE — MDash, Inspection App, .exe desktop tools, VAPT; Ex-Katonic.ai QA & Data Scientist; Builder of Creator Nexus Studio, RelayNest, YesBill, DocForge, MCP OpenAI Image Generator). ${langInstruction} Return ONLY valid JSON: {"prompts":["q1","q2","q3"]}.`;

    const userPrompt = `Current portfolio section: "${secInfo.label}" (${secInfo.summary}).
Visitor mode: "${mode}".
Target language: ${langMeta.name} (${langMeta.nativeLabel}).${lastTopic ? `\nVisitor last asked about: "${lastTopic}".` : ''}${forceRefresh ? `\nGenerate 3 fresh, different angles (variation seed ${Date.now() % 997}).` : ''}
Output ONLY JSON {"prompts":[...]}.`;

    const startedAtMs = Date.now();

    const invokePromptModel = async (targetModel, timeoutMs) => {
        const meta = getChatModelMeta(targetModel);
        const upstreamModel = getApiModelId(targetModel);
        const payload = {
            model: upstreamModel,
            max_tokens: meta.enableThinking ? 900 : language === 'en' ? 260 : 420,
            temperature: forceRefresh ? 0.85 : 0.6,
            stream: false,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
        };
        if (upstreamModel.startsWith('nvidia/') && !meta.enableThinking) {
            payload.chat_template_kwargs = { enable_thinking: false };
        }

        for (let attempt = 0; attempt < 2; attempt++) {
            const res = await fetch(NVIDIA_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(timeoutMs),
            });
            if (res.ok) {
                const json = await res.json();
                const content = json?.choices?.[0]?.message?.content || '';
                const prompts = parsePromptsArray(content);
                if (prompts) return { json, content, prompts };
                return null;
            }
            if (attempt === 0 && (res.status === 502 || res.status === 503 || res.status === 504)) {
                await new Promise((r) => setTimeout(r, 350));
                continue;
            }
            return null;
        }
        return null;
    };

    try {
        const reqMeta = getChatModelMeta(requestedModel);
        let actualModel = requestedModel;
        let isFallback = false;
        let outcome = null;

        try {
            outcome = await invokePromptModel(requestedModel, reqMeta.tier === 'preview' ? 6500 : 9000);
        } catch {
            outcome = null;
        }

        if (!outcome && requestedModel !== FALLBACK_PROMPT_MODEL) {
            actualModel = FALLBACK_PROMPT_MODEL;
            isFallback = true;
            try {
                outcome = await invokePromptModel(FALLBACK_PROMPT_MODEL, 8000);
            } catch {
                outcome = null;
            }
        }

        if (outcome?.prompts) {
            const { json, content, prompts } = outcome;
            if (!lastTopic) {
                promptCache.set(cacheKey, { ts: Date.now(), prompts, model: actualModel });
            }
            try {
                const meta = extractVisitorMeta(request, ip);
                const u = json?.usage;
                const estPrompt = Math.ceil((systemPrompt.length + userPrompt.length) / 4);
                const estComp = Math.ceil(content.length / 4);
                await recordAiUsageEvent({
                    endpoint: 'prompts',
                    model: actualModel,
                    requestedModel,
                    isFallback,
                    status: 'ok',
                    visitorName,
                    visitorEmail,
                    visitorCompany,
                    ip: meta.ip,
                    location: meta.location,
                    mode,
                    activeSection: section,
                    promptTokens: u?.prompt_tokens ?? estPrompt,
                    reasoningTokens: u?.completion_tokens_details?.reasoning_tokens ?? 0,
                    completionTokens: u?.completion_tokens ?? estComp,
                    totalTokens: u?.total_tokens ?? (u ? (u.prompt_tokens || 0) + (u.completion_tokens || 0) : estPrompt + estComp),
                    usageSource: u ? 'exact' : 'estimated',
                    latencyMs: Date.now() - startedAtMs,
                });
            } catch {
                /* non-blocking telemetry */
            }
            return NextResponse.json({
                prompts,
                source: 'ai_live',
                model: actualModel,
                requestedModel,
                isFallback,
                section,
                language,
            });
        }
    } catch {
        /* fast fallback */
    }

    return NextResponse.json({ prompts: fallback, source: 'curated', section, language });
}
