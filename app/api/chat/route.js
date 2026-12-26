import { NextResponse } from 'next/server';
import {
    getClientIp,
    checkRateLimit,
    validateOrigin,
    validateChatPayload,
    buildSystemPrompt,
    RATE_LIMIT_PER_MINUTE,
} from '@/lib/chat-security';
import {
    CHAT_TOOLS,
    TOOL_LABELS,
    formatCompletedToolLabel,
    executeChatTool,
    buildFollowUpSuggestions,
} from '@/lib/chat-tools';
import { extractVisitorMeta, recordChatTurn } from '@/lib/chat-store';
import { resolveNetworkIntel } from '@/lib/network-intel';
import { hasNativeScript, getLanguageMeta } from '@/lib/languages';
import { DEFAULT_CHAT_MODEL, getApiModelId, getChatModelMeta } from '@/lib/chat-models';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const DEFAULT_MODEL = DEFAULT_CHAT_MODEL;
const MAX_BODY_BYTES = 32 * 1024;
const MAX_TOOL_ROUNDS = 4;
const INSTANT_CONNECT_TIMEOUT_MS = 16000;
const ONDEMAND_CONNECT_TIMEOUT_MS = 6500;
const STREAM_TOTAL_TIMEOUT_MS = 50000;
const REQUEST_INFERENCE_BUDGET_MS = 50000;
const MIN_RECOVERY_BUDGET_MS = 5500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sseFrame(obj) {
    return `data: ${JSON.stringify(obj)}\n\n`;
}

/**
 * Consume one OpenAI-compatible SSE stream from NVIDIA NIM.
 * Streams `reasoning_content` as `thinking` events, `content` as `token` events,
 * and accumulates any streamed `tool_calls`.
 */
async function callNvidiaStream({
    apiKey,
    model,
    messages,
    useTools,
    emit,
    signal,
    connectTimeoutMs = STREAM_TOTAL_TIMEOUT_MS,
    totalTimeoutMs = STREAM_TOTAL_TIMEOUT_MS,
    isMultilingual = false,
    disableThinking = false,
}) {
    const effectiveTotalMs = Math.max(
        1000,
        Math.min(STREAM_TOTAL_TIMEOUT_MS, Math.round(totalTimeoutMs || STREAM_TOTAL_TIMEOUT_MS))
    );
    const effectiveConnectMs = Math.max(1000, Math.min(connectTimeoutMs, effectiveTotalMs));
    const controller = new AbortController();
    let connectTimer = setTimeout(() => controller.abort(new Error('Upstream connect timeout')), effectiveConnectMs);
    const totalTimer = setTimeout(() => controller.abort(new Error('Upstream total timeout')), effectiveTotalMs);

    const onParentAbort = () => controller.abort(new Error('Client aborted'));
    if (signal) {
        if (signal.aborted) {
            clearTimeout(connectTimer);
            clearTimeout(totalTimer);
            throw new Error('Client aborted');
        }
        signal.addEventListener('abort', onParentAbort, { once: true });
    }

    try {
        const upstreamModel = getApiModelId(model);
        const payload = {
            model: upstreamModel,
            max_tokens: !disableThinking ? 2800 : isMultilingual ? 2400 : 1792,
            stream: true,
            stream_options: { include_usage: true },
            temperature: isMultilingual ? 0.35 : 0.45,
            top_p: 0.95,
            frequency_penalty: isMultilingual ? 0.25 : 0.08,
            presence_penalty: 0,
            messages,
        };

        if (disableThinking && upstreamModel.startsWith('nvidia/')) {
            payload.chat_template_kwargs = { enable_thinking: false };
        }

        if (useTools) {
            payload.tools = CHAT_TOOLS;
            payload.tool_choice = 'auto';
        }

        const postStream = () =>
            fetch(NVIDIA_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    Accept: 'text/event-stream',
                },
                body: JSON.stringify(payload),
                signal: controller.signal,
            });

        let res = await postStream();

        // Retry up to 3 times on transient upstream 502/503/504/429 blips (e.g. safety screening warmup)
        // Strictly honors the user's selected model — NEVER switches to a different model.
        const retryDelays = [350, 800, 1500];
        for (let retry = 0; retry < retryDelays.length && !res.ok && (res.status === 502 || res.status === 503 || res.status === 504 || res.status === 429); retry++) {
            await res.text().catch(() => '');
            await new Promise((r) => setTimeout(r, retryDelays[retry]));
            res = await postStream();
        }

        // Graceful compatibility retry if a specific model rejects optional parameters (stream_options / penalties / tools)
        if (res.status === 400) {
            const firstErr = await res.text().catch(() => '');
            let stripped = false;
            if (/stream_options/i.test(firstErr) && payload.stream_options) {
                delete payload.stream_options;
                stripped = true;
            }
            if (/frequency_penalty|presence_penalty/i.test(firstErr)) {
                delete payload.frequency_penalty;
                delete payload.presence_penalty;
                stripped = true;
            }
            if (/tool|function/i.test(firstErr) && payload.tools) {
                delete payload.tools;
                delete payload.tool_choice;
                stripped = true;
            }
            if (stripped) {
                res = await postStream();
            } else {
                clearTimeout(connectTimer);
                connectTimer = null;
                const err = new Error(`AI inference API error (${res.status})`);
                err.status = res.status;
                err.detail = firstErr.slice(0, 300);
                throw err;
            }
        }

        clearTimeout(connectTimer);
        connectTimer = null;

        if (!res.ok) {
            const errText = await res.text().catch(() => '');
            const err = new Error(`AI inference API error (${res.status})`);
            err.status = res.status;
            err.detail = errText.slice(0, 300);
            throw err;
        }

        if (!res.body) {
            throw new Error('Empty upstream response stream');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullContent = '';
        let fullReasoning = '';
        let usage = null;
        // Support models that emit inline <think>...</think> tags inside delta.content
        let inThinkTag = false;
        let tagCarry = '';
        /** @type {Map<number, { id: string, type: string, function: { name: string, arguments: string } }>} */
        const toolCallMap = new Map();

        const emitContentChunk = (chunkStr) => {
            if (!chunkStr) return;
            let text = tagCarry + chunkStr;
            tagCarry = '';

            while (text.length > 0) {
                if (inThinkTag) {
                    const endIdx = text.indexOf('</think>');
                    if (endIdx !== -1) {
                        const part = text.slice(0, endIdx);
                        if (part) {
                            fullReasoning += part;
                            emit({ type: 'thinking', delta: part });
                        }
                        inThinkTag = false;
                        text = text.slice(endIdx + 8);
                        continue;
                    }
                    // Hold trailing partial </think> prefix across chunk boundary
                    const partial = text.match(/<\/(?:t(?:h(?:i(?:n(?:k)?)?)?)?)?$/);
                    if (partial) {
                        const safe = text.slice(0, partial.index);
                        if (safe) {
                            fullReasoning += safe;
                            emit({ type: 'thinking', delta: safe });
                        }
                        tagCarry = partial[0];
                        break;
                    }
                    fullReasoning += text;
                    emit({ type: 'thinking', delta: text });
                    break;
                } else {
                    const startIdx = text.indexOf('<think>');
                    if (startIdx !== -1) {
                        const before = text.slice(0, startIdx);
                        if (before) {
                            fullContent += before;
                            emit({ type: 'token', delta: before });
                        }
                        inThinkTag = true;
                        text = text.slice(startIdx + 7);
                        continue;
                    }
                    // Hold trailing partial <think> prefix across chunk boundary
                    const partial = text.match(/<(?:t(?:h(?:i(?:n(?:k)?)?)?)?)?$/);
                    if (partial) {
                        const safe = text.slice(0, partial.index);
                        if (safe) {
                            fullContent += safe;
                            emit({ type: 'token', delta: safe });
                        }
                        tagCarry = partial[0];
                        break;
                    }
                    fullContent += text;
                    emit({ type: 'token', delta: text });
                    break;
                }
            }
        };

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });

            let nlIdx;
            while ((nlIdx = buffer.indexOf('\n')) !== -1) {
                const line = buffer.slice(0, nlIdx).trim();
                buffer = buffer.slice(nlIdx + 1);
                if (!line || !line.startsWith('data:')) continue;
                const dataStr = line.slice(5).trim();
                if (dataStr === '[DONE]') continue;

                let chunk;
                try {
                    chunk = JSON.parse(dataStr);
                } catch {
                    continue;
                }

                if (chunk?.usage && typeof chunk.usage === 'object') {
                    const u = chunk.usage;
                    usage = {
                        promptTokens: Number(u.prompt_tokens || 0),
                        completionTokens: Number(u.completion_tokens || 0),
                        reasoningTokens: Number(
                            u.completion_tokens_details?.reasoning_tokens ||
                                u.reasoning_tokens ||
                                Math.ceil(fullReasoning.length / 4)
                        ),
                        totalTokens: Number(u.total_tokens || 0),
                        usageSource: 'exact',
                    };
                }

                const delta = chunk?.choices?.[0]?.delta;
                if (!delta) continue;

                const reasoningDelta = delta.reasoning_content ?? delta.reasoning;
                if (typeof reasoningDelta === 'string' && reasoningDelta.length > 0) {
                    fullReasoning += reasoningDelta;
                    emit({ type: 'thinking', delta: reasoningDelta });
                }

                if (typeof delta.content === 'string' && delta.content.length > 0) {
                    emitContentChunk(delta.content);
                }

                if (Array.isArray(delta.tool_calls)) {
                    for (const tc of delta.tool_calls) {
                        const idx = typeof tc.index === 'number' ? tc.index : 0;
                        const prev = toolCallMap.get(idx) || {
                            id: tc.id || `call_${Date.now()}_${idx}`,
                            type: 'function',
                            function: { name: '', arguments: '' },
                        };
                        if (tc.id) prev.id = tc.id;
                        if (tc.function?.name) prev.function.name += tc.function.name;
                        if (tc.function?.arguments) prev.function.arguments += tc.function.arguments;
                        toolCallMap.set(idx, prev);
                    }
                }
            }
        }

        if (tagCarry) {
            if (inThinkTag) {
                fullReasoning += tagCarry;
                emit({ type: 'thinking', delta: tagCarry });
            } else {
                fullContent += tagCarry;
                emit({ type: 'token', delta: tagCarry });
            }
        }

        const toolCalls = Array.from(toolCallMap.entries())
            .sort((a, b) => a[0] - b[0])
            .map(([, v]) => v)
            .filter((tc) => tc.function.name);

        return { content: fullContent, reasoning: fullReasoning, toolCalls, usage };
    } finally {
        if (connectTimer) clearTimeout(connectTimer);
        clearTimeout(totalTimer);
        if (signal) signal.removeEventListener('abort', onParentAbort);
    }
}

/**
 * Deterministic grounded portfolio fallback if NVIDIA NIM temporarily times out
 * or is overloaded — ensures visitors STILL get rich tool cards & accurate info.
 */
async function runGroundedFallback({ userText, activeSection, emit }) {
    const q = userText.toLowerCase();
    const usedTools = [];
    let summary = '';

    const isOffTopic =
        !/ishan|mse|msei|mdash|katonic|sectona|project|relaynest|creator|nexus|yesbill|docforge|resume|skill|stack|experience|github|contact|email|hire|job|jd|role|fit|tour|architect|python|next|node|rag|agent|qa|vapt|mcp|fintech|portfolio|about|hello|hi|hey|who|help|compare/.test(
            q
        ) && q.length < 180;

    if (isOffTopic) {
        summary =
            "I'm **Ishan AI**, focused strictly on **Ishan Chakraborty's** portfolio, career, projects, and hiring inquiries.\n\nTry asking me about:\n- His **Sr. Executive (Technology)** work at **Metropolitan Stock Exchange of India (MSE)** (MDash, Inspection App, `.exe` tools, VAPT)\n- His live AI & Full Stack projects (**Creator Nexus Studio**, **RelayNest**, **YesBill**, **DocForge**)\n- Or paste a **Job Description (JD)** to get an instant role-fit breakdown!";
        emit({ type: 'token', delta: summary });
        return usedTools;
    }

    if (q.includes('tour') || q.includes('walk me') || q.includes('navigate') || q.includes('scroll to') || q.includes('go to')) {
        const target =
            q.includes('experience') ? 'experience'
            : q.includes('project') ? 'projects'
            : q.includes('skill') ? 'skills'
            : q.includes('architect') ? 'architecture'
            : q.includes('contact') ? 'contact'
            : q.includes('github') ? 'github'
            : activeSection === 'hero' ? 'experience' : 'projects';
        const res = await executeChatTool('navigate_to_section', { section: target, tourStep: true });
        usedTools.push('navigate_to_section');
        if (res.action) emit({ type: 'action', action: res.action });
        if (res.widget) emit({ type: 'tool_result', id: 'fb_tour', name: 'navigate_to_section', doneLabel: formatCompletedToolLabel('navigate_to_section', res.toolResult), widget: res.widget });
        summary = `I've scrolled you directly to **${res.toolResult.label}**. ${res.toolResult.summary}\n\nClick **Next** on the card above or ask me anything about this section!`;
    } else if (q.includes('jd') || q.includes('job description') || q.includes('good fit') || q.includes('requirements') || q.length > 260) {
        const words = userText.match(/[A-Za-z0-9#+./-]{2,}/g) || [];
        const res = await executeChatTool('match_job_description', {
            roleTitle: 'Submitted Role / JD Analysis',
            requiredSkills: words.slice(0, 35),
            jdSummary: userText.slice(0, 800),
        });
        usedTools.push('match_job_description');
        emit({ type: 'tool_result', id: 'fb_jd', name: 'match_job_description', doneLabel: formatCompletedToolLabel('match_job_description', res.toolResult), widget: res.widget });
        summary = `Here is Ishan's **JD Fit Analysis (${res.toolResult.score}% — ${res.toolResult.verdict})** based on his 4+ years across **MSE (FinTech Full Stack)**, **Katonic.ai (AI/ML & QA)**, and 15+ production projects.\n\n> **Note:** Live model inference took longer than expected, so I computed this instant grounded fit breakdown directly from Ishan's portfolio data.`;
    } else if (q.includes('compare')) {
        const res = await executeChatTool('compare_projects', {
            projectNames: ['Creator Nexus Studio', 'RelayNest', 'YesBill'],
        });
        usedTools.push('compare_projects');
        emit({ type: 'tool_result', id: 'fb_cmp', name: 'compare_projects', doneLabel: formatCompletedToolLabel('compare_projects', res.toolResult), widget: res.widget });
        summary = `Here is a side-by-side comparison of Ishan's flagship live applications (**Creator Nexus Studio**, **RelayNest**, and **YesBill**). Each links directly to its live deployment and GitHub repository.`;
    } else if (q.includes('github') || q.includes('repo')) {
        const res = await executeChatTool('get_live_github_activity', {});
        usedTools.push('get_live_github_activity');
        emit({ type: 'tool_result', id: 'fb_gh', name: 'get_live_github_activity', doneLabel: formatCompletedToolLabel('get_live_github_activity', res.toolResult), widget: res.widget });
        summary = `Here is Ishan's latest GitHub snapshot (**${res.toolResult.publicRepos} public repositories**), led by **creator-nexus-studio** and **relaynest**.`;
    } else if (q.includes('resume') || q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('linkedin') || q.includes('phone')) {
        const res = await executeChatTool('get_resume_and_contact', {});
        usedTools.push('get_resume_and_contact');
        emit({ type: 'tool_result', id: 'fb_contact', name: 'get_resume_and_contact', doneLabel: formatCompletedToolLabel('get_resume_and_contact', res.toolResult), widget: res.widget });
        summary = `You can download **Ishan Chakraborty's Resume PDF** or copy his direct email above, or switch to the **Contact** tab at the bottom of this widget to draft a message right away.`;
    } else if (q.includes('mse') || q.includes('mdash') || q.includes('katonic') || q.includes('sectona') || q.includes('experience') || q.includes('work') || q.includes('company') || q.includes('vapt') || q.includes('inspection') || q.includes('exe')) {
        const company = q.includes('katonic') ? 'Katonic' : q.includes('sectona') ? 'Sectona' : q.includes('mse') || q.includes('mdash') ? 'MSE' : 'all';
        const res = await executeChatTool('get_experience', { company });
        usedTools.push('get_experience');
        emit({ type: 'tool_result', id: 'fb_exp', name: 'get_experience', doneLabel: formatCompletedToolLabel('get_experience', res.toolResult), widget: res.widget });
        const expList = Array.isArray(res.toolResult?.experience) ? res.toolResult.experience : [];
        const describesMse =
            company === 'MSE' ||
            (company === 'all' && expList.some((e) => /metropolitan stock exchange|mse/i.test(String(e.company || ''))));
        if (describesMse) {
            summary = `Ishan is currently **Sr. Executive (Technology)** at **Metropolitan Stock Exchange of India (MSE)** ([mseindia.com](https://mseindia.com), June 12, 2026 – Present), where he built **MDash** & **MDash Copilot**, supports the official MSE website, maintains the **Inspection App (Bulk & Block Deals)**, engineers standalone C#/Python/Node.js \`.exe\` automation utilities, and remediates **VAPT & cybersecurity audit findings**.`;
        } else if (expList.length > 0) {
            const lead = expList[0];
            const siteLink =
                lead.companyInfo?.website && lead.companyInfo?.websiteLabel
                    ? ` ([${lead.companyInfo.websiteLabel}](${lead.companyInfo.website}))`
                    : '';
            const roleLines = expList.map((e) => {
                const topHighlights = (e.highlights || [])
                    .slice(0, 3)
                    .map((h) => `**${h.label}**`)
                    .join(', ');
                return `- **${e.role}** (${e.period}): ${e.description}${topHighlights ? ` Key focus: ${topHighlights}.` : ''}`;
            });
            summary = `Here is Ishan's experience at **${lead.company}**${siteLink}:\n\n${roleLines.join('\n')}`;
        } else {
            summary = `Here is Ishan's career experience across **Metropolitan Stock Exchange of India (MSE)**, **Katonic.ai**, and **Sectona**. Explore the cards above for full project and role highlights.`;
        }
    } else if (q.includes('skill') || q.includes('tech') || q.includes('stack') || q.includes('language') || q.includes('qa') || q.includes('database')) {
        const res = await executeChatTool('get_skills', { category: 'all' });
        usedTools.push('get_skills');
        emit({ type: 'tool_result', id: 'fb_skills', name: 'get_skills', doneLabel: formatCompletedToolLabel('get_skills', res.toolResult), widget: res.widget });
        summary = `Ishan works across **Full Stack (Next.js, React, Python/FastAPI, Node.js/Express, C#)**, **AI/ML & Agentic RAG (OpenAI, Gemini, Claude, NVIDIA NIM, LangChain, CrewAI, MCP, Milvus)**, **Databases/Infra (MS SQL Server, PostgreSQL, Linux, Docker)**, and **QA & VAPT Security**.`;
    } else {
        const res = await executeChatTool('search_projects', { query: userText });
        usedTools.push('search_projects');
        emit({ type: 'tool_result', id: 'fb_proj', name: 'search_projects', doneLabel: formatCompletedToolLabel('search_projects', res.toolResult), widget: res.widget });
        summary = `Here are Ishan's top projects matching your query — including **Creator Nexus Studio** (live dual YouTube & Instagram hub), **RelayNest** (no-code Telegram bot & AI agent platform), and **YesBill** (AI billing tracker). Click **Live App** or **GitHub** on any card to explore!`;
    }

    emit({ type: 'token', delta: summary });
    return usedTools;
}

export async function POST(request) {
    // 1. Same-origin protection
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    // 2. Per-IP sliding-window rate limiting
    const ip = getClientIp(request);
    const limit = checkRateLimit(ip);
    const rateHeaders = {
        'X-RateLimit-Limit': String(RATE_LIMIT_PER_MINUTE),
        'X-RateLimit-Remaining': String(limit.remainingMinute),
        'X-RateLimit-Remaining-Day': String(limit.remainingDay),
        'Cache-Control': 'no-store',
    };

    if (!limit.allowed) {
        return NextResponse.json(
            { error: limit.reason, retryAfter: limit.retryAfterSec },
            {
                status: 429,
                headers: {
                    ...rateHeaders,
                    'Retry-After': String(limit.retryAfterSec),
                },
            }
        );
    }

    // 3. Body size & JSON validation
    let rawText = '';
    try {
        rawText = await request.text();
        if (rawText.length > MAX_BODY_BYTES) {
            return NextResponse.json(
                { error: 'Request payload too large.' },
                { status: 413, headers: rateHeaders }
            );
        }
    } catch {
        return NextResponse.json({ error: 'Could not read request body.' }, { status: 400, headers: rateHeaders });
    }

    let parsedBody;
    try {
        parsedBody = JSON.parse(rawText);
    } catch {
        return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400, headers: rateHeaders });
    }

    const validated = validateChatPayload(parsedBody);
    if (!validated.ok) {
        return NextResponse.json({ error: validated.error }, { status: 400, headers: rateHeaders });
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    const {
        messages: userMessages,
        mode,
        activeSection,
        language,
        detectedInputLanguage,
        model: requestedModel,
        enableReasoning,
    } = validated;
    const effectiveLanguage = detectedInputLanguage !== 'en' ? detectedInputLanguage : language;
    const initialModel = requestedModel || DEFAULT_MODEL;
    const lastUserText = userMessages[userMessages.length - 1]?.content || '';
    const sessionId = typeof parsedBody.sessionId === 'string' ? parsedBody.sessionId.slice(0, 80) : '';
    const visitorId = typeof parsedBody.visitorId === 'string' ? parsedBody.visitorId.slice(0, 80) : '';
    const visitId = typeof parsedBody.visitId === 'string' ? parsedBody.visitId.slice(0, 80) : '';
    const visitorProfile = parsedBody.visitorProfile && typeof parsedBody.visitorProfile === 'object' ? parsedBody.visitorProfile : {};
    const visitorName = typeof visitorProfile.name === 'string' ? visitorProfile.name.trim().slice(0, 120) : '';
    const visitorEmail = typeof visitorProfile.email === 'string' ? visitorProfile.email.trim().slice(0, 254) : '';
    const visitorCompany = typeof visitorProfile.company === 'string' ? visitorProfile.company.trim().slice(0, 120) : '';

    // Strict server-side enforcement: Name + valid Email are compulsory before using Ishan AI
    if (visitorName.length < 2 || !EMAIL_RE.test(visitorEmail)) {
        return NextResponse.json(
            {
                error: 'Please enter your full name and a valid email address before chatting with Ishan AI.',
                code: 'VISITOR_INFO_REQUIRED',
            },
            { status: 400, headers: rateHeaders }
        );
    }

    const visitorMeta = extractVisitorMeta(request, ip);
    const startedAtMs = Date.now();

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            let loggedAssistant = '';
            let loggedReasoning = '';
            let finalModelUsed = initialModel;
            let usedFallbackModel = false;
            let aiStatus = 'ok';
            const aggUsage = {
                promptTokens: 0,
                completionTokens: 0,
                reasoningTokens: 0,
                totalTokens: 0,
                exactRounds: 0,
            };

            const emit = (eventObj) => {
                if (eventObj?.type === 'token' && typeof eventObj.delta === 'string') {
                    loggedAssistant += eventObj.delta;
                } else if (eventObj?.type === 'thinking' && typeof eventObj.delta === 'string') {
                    loggedReasoning += eventObj.delta;
                }
                try {
                    controller.enqueue(encoder.encode(sseFrame(eventObj)));
                } catch {
                    /* stream already closed */
                }
            };

            const emitMeta = (modelId, isFallback = false) =>
                emit({
                    type: 'meta',
                    remainingMinute: limit.remainingMinute,
                    remainingDay: limit.remainingDay,
                    model: modelId,
                    requestedModel: initialModel,
                    isFallback: Boolean(isFallback),
                });

            const inferenceDeadlineMs = startedAtMs + REQUEST_INFERENCE_BUDGET_MS;
            const getRemainingInferenceMs = () => Math.max(0, inferenceDeadlineMs - Date.now());

            emitMeta(initialModel, false);

            const usedTools = [];

            try {
                if (!apiKey) {
                    usedFallbackModel = true;
                    aiStatus = 'fallback';
                    finalModelUsed = 'grounded-fallback';
                    emitMeta('grounded-fallback', true);
                    const fbTools = await runGroundedFallback({
                        userText: lastUserText,
                        activeSection,
                        emit,
                    });
                    usedTools.push(...fbTools);
                } else {
                    const systemPrompt = buildSystemPrompt({
                        mode,
                        activeSection,
                        language,
                        detectedInputLanguage,
                    });
                    const conversation = [
                        { role: 'system', content: systemPrompt },
                        ...userMessages,
                    ];

                    let activeModel = initialModel;
                    let activeMeta = getChatModelMeta(activeModel);
                    let completed = false;
                    const isMultilingual = effectiveLanguage !== 'en';
                    // Honor Reasoning toggle whenever the model supports reasoning (default ON unless explicitly turned OFF)
                    const isLockedThinkingPreset = activeModel.endsWith('::reasoning') || activeModel.includes('-reasoning');
                    const wantReasoning =
                        isLockedThinkingPreset ||
                        (activeMeta.supportsReasoning !== false &&
                            (enableReasoning === null ? Boolean(activeMeta.enableThinking) : Boolean(enableReasoning)));

                    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
                        const remainingBeforeRound = getRemainingInferenceMs();
                        if (remainingBeforeRound < MIN_RECOVERY_BUDGET_MS) {
                            if (round === 0) {
                                throw new Error('Insufficient request budget for inference');
                            }
                            break;
                        }
                        if (round > 0 && loggedReasoning.length > 0 && !loggedReasoning.endsWith('\n')) {
                            emit({ type: 'thinking', delta: '\n\n' });
                        }
                        activeMeta = getChatModelMeta(activeModel);
                        const shouldDisableThinking = !(wantReasoning && activeMeta.supportsReasoning !== false);
                        const modelAllowsTools = activeMeta.supportsTools !== false;
                        const roundTimeout =
                            round === 0 && activeMeta.tier === 'ondemand'
                                ? ONDEMAND_CONNECT_TIMEOUT_MS
                                : INSTANT_CONNECT_TIMEOUT_MS;

                        let result;
                        try {
                            result = await callNvidiaStream({
                                apiKey,
                                model: activeModel,
                                messages: conversation,
                                useTools: modelAllowsTools && round < MAX_TOOL_ROUNDS,
                                emit,
                                signal: request.signal,
                                isMultilingual,
                                disableThinking: shouldDisableThinking,
                                connectTimeoutMs: Math.min(roundTimeout, remainingBeforeRound),
                                totalTimeoutMs: remainingBeforeRound,
                            });
                        } catch (err) {
                            // If an on-demand upstream GPU is asleep and never responds, seamlessly recover
                            // with full reasoning + all 13 agentic tools as long as enough request budget remains.
                            const remainingForRecovery = getRemainingInferenceMs();
                            const canRecover =
                                round === 0 &&
                                !request.signal?.aborted &&
                                activeModel !== DEFAULT_MODEL &&
                                activeMeta.tier === 'ondemand' &&
                                remainingForRecovery >= MIN_RECOVERY_BUDGET_MS;
                            if (!canRecover) {
                                throw err;
                            }
                            activeModel = wantReasoning
                                ? 'nvidia/nemotron-3.5-super-vl-120b-a12b::reasoning'
                                : DEFAULT_MODEL;
                            finalModelUsed = activeModel;
                            usedFallbackModel = true;
                            emitMeta(activeModel, true);
                            result = await callNvidiaStream({
                                apiKey,
                                model: activeModel,
                                messages: conversation,
                                useTools: round < MAX_TOOL_ROUNDS,
                                emit,
                                signal: request.signal,
                                isMultilingual,
                                disableThinking: !wantReasoning,
                                connectTimeoutMs: Math.min(INSTANT_CONNECT_TIMEOUT_MS, remainingForRecovery),
                                totalTimeoutMs: remainingForRecovery,
                            });
                        }

                        if (result?.usage) {
                            aggUsage.promptTokens += result.usage.promptTokens || 0;
                            aggUsage.completionTokens += result.usage.completionTokens || 0;
                            aggUsage.reasoningTokens += result.usage.reasoningTokens || 0;
                            aggUsage.totalTokens += result.usage.totalTokens || 0;
                            aggUsage.exactRounds += 1;
                        }

                        if (!result.toolCalls || result.toolCalls.length === 0) {
                            // Auto-recover if model returned empty content OR Romanized non-English text
                            const needsEmptyRecovery = !result.content || !result.content.trim();
                            const needsScriptRecovery =
                                !needsEmptyRecovery &&
                                isMultilingual &&
                                !hasNativeScript(result.content, effectiveLanguage);

                            if (needsEmptyRecovery) {
                                const remainingForEmpty = getRemainingInferenceMs();
                                if (remainingForEmpty < MIN_RECOVERY_BUDGET_MS) {
                                    throw new Error('Insufficient request budget for empty-response recovery');
                                }
                                const recovery = await callNvidiaStream({
                                    apiKey,
                                    model: activeModel,
                                    messages: conversation,
                                    useTools: false,
                                    emit,
                                    signal: request.signal,
                                    isMultilingual,
                                    disableThinking: true,
                                    connectTimeoutMs: Math.min(INSTANT_CONNECT_TIMEOUT_MS, remainingForEmpty),
                                    totalTimeoutMs: remainingForEmpty,
                                });
                                if (recovery?.usage) {
                                    aggUsage.promptTokens += recovery.usage.promptTokens || 0;
                                    aggUsage.completionTokens += recovery.usage.completionTokens || 0;
                                    aggUsage.reasoningTokens += recovery.usage.reasoningTokens || 0;
                                    aggUsage.totalTokens += recovery.usage.totalTokens || 0;
                                    aggUsage.exactRounds += 1;
                                }
                            } else if (needsScriptRecovery) {
                                const remainingForRewrite = getRemainingInferenceMs();
                                if (remainingForRewrite >= MIN_RECOVERY_BUDGET_MS) {
                                    const lm = getLanguageMeta(effectiveLanguage);
                                    emit({ type: 'token', delta: '\n\n' });
                                    const rewrite = await callNvidiaStream({
                                        apiKey,
                                        model: activeModel,
                                        messages: [
                                            {
                                                role: 'system',
                                                content: `Rewrite the following text strictly into fluent, authentic ${lm.name} (${lm.nativeLabel}) using ONLY ${lm.script} Unicode script (never Romanized transliteration). Transliterate names & tech terms naturally into ${lm.script} script, keeping ONLY clickable URLs and emails in Latin characters.`,
                                            },
                                            { role: 'user', content: result.content },
                                        ],
                                        useTools: false,
                                        emit,
                                        signal: request.signal,
                                        isMultilingual: true,
                                        disableThinking: true,
                                        connectTimeoutMs: Math.min(INSTANT_CONNECT_TIMEOUT_MS, remainingForRewrite),
                                        totalTimeoutMs: remainingForRewrite,
                                    });
                                    if (rewrite?.usage) {
                                        aggUsage.promptTokens += rewrite.usage.promptTokens || 0;
                                        aggUsage.completionTokens += rewrite.usage.completionTokens || 0;
                                        aggUsage.totalTokens += rewrite.usage.totalTokens || 0;
                                        aggUsage.exactRounds += 1;
                                    }
                                }
                            }
                            completed = true;
                            break;
                        }

                        // Execute requested tool calls and stream interactive widget cards to UI
                        conversation.push({
                            role: 'assistant',
                            content: result.content || null,
                            tool_calls: result.toolCalls,
                        });

                        for (const tc of result.toolCalls) {
                            const fnName = tc.function.name;
                            usedTools.push(fnName);
                            emit({
                                type: 'tool_start',
                                id: tc.id,
                                name: fnName,
                                label: TOOL_LABELS[fnName] || `Running ${fnName}`,
                            });

                            const execRes = await executeChatTool(fnName, tc.function.arguments);

                            if (execRes.action) {
                                emit({ type: 'action', action: execRes.action });
                            }
                            emit({
                                type: 'tool_result',
                                id: tc.id,
                                name: fnName,
                                doneLabel: formatCompletedToolLabel(fnName, execRes.toolResult),
                                widget: execRes.widget || null,
                            });

                            conversation.push({
                                role: 'tool',
                                tool_call_id: tc.id,
                                name: fnName,
                                content: JSON.stringify(execRes.toolResult),
                            });
                        }
                    }

                    if (!completed) {
                        emit({
                            type: 'token',
                            delta: '\n\nLet me know if you would like to explore any of these details further!',
                        });
                    }
                }
            } catch {
                if (request.signal?.aborted) {
                    controller.close();
                    return;
                }
                // Last-resort grounded portfolio fallback so the visitor always receives a useful answer + rich cards
                usedFallbackModel = true;
                aiStatus = 'fallback';
                finalModelUsed = 'grounded-fallback';
                emitMeta('grounded-fallback', true);
                const fbTools = await runGroundedFallback({
                    userText: lastUserText,
                    activeSection,
                    emit,
                });
                usedTools.push(...fbTools);
            }

            // Persist conversation turn + IP / Network / Reverse DNS + exact AI token telemetry
            try {
                const net = await resolveNetworkIntel(request, ip);
                const resolvedLocation =
                    visitorMeta.location && visitorMeta.location !== 'Local / Direct'
                        ? visitorMeta.location
                        : net.geoFallback?.location || visitorMeta.location;
                const finalUsage =
                    aggUsage.exactRounds > 0
                        ? {
                              promptTokens: aggUsage.promptTokens,
                              reasoningTokens: aggUsage.reasoningTokens,
                              completionTokens: aggUsage.completionTokens,
                              totalTokens:
                                  aggUsage.totalTokens ||
                                  aggUsage.promptTokens + aggUsage.completionTokens + aggUsage.reasoningTokens,
                              usageSource: 'exact',
                          }
                        : null;

                await recordChatTurn({
                    sessionId: sessionId || `s_${visitorMeta.ipHash}`,
                    visitorId: visitorId || visitorMeta.ipHash,
                    visitId,
                    visitorName,
                    visitorEmail,
                    visitorCompany,
                    mode,
                    activeSection,
                    model: finalModelUsed,
                    requestedModel: initialModel,
                    isFallback: usedFallbackModel,
                    aiStatus,
                    usage: finalUsage,
                    ip: net.ip || visitorMeta.ip,
                    ipVersion: net.ipVersion,
                    networkIp: net.networkIp,
                    reverseDns: net.reverseDns,
                    networkDomain: net.networkDomain,
                    isp: net.isp,
                    asn: net.asn,
                    edgePop: net.edgePop,
                    ipHash: visitorMeta.ipHash,
                    location: resolvedLocation,
                    userAgent: visitorMeta.userAgent,
                    referrer: visitorMeta.referer,
                    userMessage: lastUserText,
                    assistantMessage: loggedAssistant,
                    reasoning: loggedReasoning,
                    toolsUsed: usedTools,
                    durationMs: Date.now() - startedAtMs,
                });
            } catch {
                /* never break chat response if analytics write fails */
            }

            emit({
                type: 'suggestions',
                items: buildFollowUpSuggestions({
                    usedTools,
                    activeSection,
                    mode,
                    language: effectiveLanguage,
                }),
            });
            emit({ type: 'done' });
            controller.close();
        },
    });

    return new Response(stream, {
        status: 200,
        headers: {
            ...rateHeaders,
            'Cache-Control': 'no-store, no-cache, no-transform',
            'Content-Type': 'text/event-stream; charset=utf-8',
            'X-Accel-Buffering': 'no',
            Connection: 'keep-alive',
        },
    });
}
