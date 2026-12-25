import { NextResponse } from 'next/server';
import { getClientIp, checkRateLimit, validateOrigin, sanitizeText } from '@/lib/chat-security';
import { PORTFOLIO_SECTIONS } from '@/lib/portfolio-knowledge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const FAST_PROMPT_MODEL =
    process.env.NVIDIA_PROMPT_MODEL ||
    process.env.NVIDIA_FALLBACK_MODEL ||
    process.env.NVIDIA_MODEL ||
    'nvidia/nemotron-3.5-lightning-30b-a3b';

const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes per section+mode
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

    // Try strict JSON object or array first
    const jsonMatch = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (jsonMatch) {
        try {
            const parsed = JSON.parse(jsonMatch[0]);
            const arr = Array.isArray(parsed) ? parsed : parsed?.prompts;
            if (Array.isArray(arr)) {
                const valid = arr
                    .map((s) => String(s || '').replace(/^[-*•\d.)\s]+/, '').trim())
                    .filter((s) => s.length >= 8 && s.length <= 78);
                if (valid.length >= 3) return valid.slice(0, 3);
            }
        } catch {
            // Handle models that occasionally mix single/double quotes inside JSON arrays
            const bracketMatch = jsonMatch[0].match(/\[([\s\S]*)\]/);
            if (bracketMatch) {
                const extracted = [];
                const re = /"((?:[^"\\]|\\.)+)"|'((?:[^'\\]|\\.)+)'/g;
                let m;
                while ((m = re.exec(bracketMatch[1])) !== null) {
                    const item = (m[1] || m[2] || '').replace(/\\(["'])/g, '$1').trim();
                    if (item.length >= 8 && item.length <= 78) extracted.push(item);
                }
                if (extracted.length >= 3) return extracted.slice(0, 3);
            }
        }
    }

    const lines = cleaned
        .split('\n')
        .map((l) => l.replace(/^[-*•\d.)\s"]+/, '').replace(/[",]+$/, '').trim())
        .filter((l) => l.length >= 8 && l.length <= 68);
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
    const forceRefresh = Boolean(body?.forceRefresh);
    const lastTopic = sanitizeText(body?.lastTopic || '', 160);

    const cacheKey = `${section}:${mode}`;
    if (!forceRefresh && !lastTopic) {
        const hit = promptCache.get(cacheKey);
        if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
            return NextResponse.json({
                prompts: hit.prompts,
                source: 'ai_cached',
                section,
            });
        }
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    const fallback = CURATED_FALLBACKS[section] || CURATED_FALLBACKS.hero;
    if (!apiKey) {
        return NextResponse.json({ prompts: fallback, source: 'curated', section });
    }

    const secInfo = PORTFOLIO_SECTIONS[section];
    const systemPrompt =
        'You generate 3 crisp, clickable follow-up questions for visitors on Ishan Chakraborty’s developer portfolio (Sr. Executive Technology at Metropolitan Stock Exchange of India MSE — MDash, Inspection App, .exe desktop tools, VAPT; Ex-Katonic.ai QA & Data Scientist; Builder of Creator Nexus Studio, RelayNest, YesBill, DocForge, MCP OpenAI Image Generator). Return ONLY valid JSON: {"prompts":["q1","q2","q3"]}. Each prompt MUST be 4 to 9 words (under 52 chars), specific, diverse, and tailored to the current section and visitor mode.';

    const userPrompt = `Current portfolio section: "${secInfo.label}" (${secInfo.summary}).
Visitor mode: "${mode}".${lastTopic ? `\nVisitor last asked about: "${lastTopic}".` : ''}${forceRefresh ? `\nGenerate 3 fresh, different angles (variation seed ${Date.now() % 997}).` : ''}
Output ONLY JSON {"prompts":[...]}.`;

    try {
        const res = await fetch(NVIDIA_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: FAST_PROMPT_MODEL,
                max_tokens: 260,
                temperature: forceRefresh ? 0.85 : 0.6,
                stream: false,
                chat_template_kwargs: { enable_thinking: false },
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
            }),
            signal: AbortSignal.timeout(8000),
        });

        if (res.ok) {
            const json = await res.json();
            const content = json?.choices?.[0]?.message?.content || '';
            const prompts = parsePromptsArray(content);
            if (prompts) {
                if (!lastTopic) {
                    promptCache.set(cacheKey, { ts: Date.now(), prompts });
                }
                return NextResponse.json({
                    prompts,
                    source: 'ai_live',
                    model: FAST_PROMPT_MODEL,
                    section,
                });
            }
        }
    } catch {
        /* fast fallback */
    }

    return NextResponse.json({ prompts: fallback, source: 'curated', section });
}
