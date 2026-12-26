/**
 * AI Model catalog for Ishan AI Chatbot — strictly Multimodal, Reasoning, and Text/Code agentic models.
 * Excludes TTS/STT speech models and non-chat endpoints (e.g. Perplexity Decider classifier,
 * Biology, Tabular, Embeddings, Guardrails).
 *
 * Models with `enableThinking: true` stream visible step-by-step reasoning (`reasoning_content`)
 * before the final answer. `apiModel` maps dedicated Reasoning presets to the upstream model ID.
 * The backend ALWAYS executes the exact model selected — never silently switching to another model.
 */

export const CHAT_MODELS = [
    // ── Instant Low-Latency Models (Sub-500ms live TTFB) ─────────────────────
    {
        id: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        apiModel: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        label: 'Nemotron 3.5 Super VL 120B',
        shortLabel: 'Super VL 120B',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'Flagship',
        tier: 'instant',
        isReasoning: false,
        isAgentic: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Vision-Language 120B MoE — flagship accuracy, agentic tools & all 13 languages (~320ms)',
    },
    {
        id: 'nvidia/nemotron-3.5-super-vl-120b-a12b::reasoning',
        apiModel: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        label: 'Nemotron 3.5 Super VL 120B Reasoning',
        shortLabel: 'Super 120B Think',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'Flagship Think',
        tier: 'instant',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: '120B MoE with deep step-by-step Thought Process for architecture, JD fit & agentic workflows',
    },
    {
        id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
        apiModel: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
        label: 'Nemotron 3 Nano 30B Reasoning',
        shortLabel: 'Nano 30B Think',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'Deep Think',
        tier: 'instant',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Multimodal 30B reasoning MoE with structured Thought Process & agentic tool calling',
    },
    {
        id: 'nvidia/nemotron-3.5-lightning-30b-a3b::reasoning',
        apiModel: 'nvidia/nemotron-3.5-lightning-30b-a3b',
        label: 'Nemotron 3.5 Lightning 30B Reasoning',
        shortLabel: 'Lightning Think',
        category: 'text',
        modality: 'Text',
        badge: 'Fast Think',
        tier: 'instant',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Low-latency 30B chain-of-thought reasoning for crisp technical & career breakdowns (~360ms)',
    },
    {
        id: 'thinkingmachines/inkling-2-mini',
        apiModel: 'thinkingmachines/inkling-2-mini',
        label: 'Inkling 2 Mini',
        shortLabel: 'Inkling 2 Mini',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'MoE',
        tier: 'instant',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: 'General-purpose multimodal MoE with visible step-by-step reasoning & tool actions (~385ms)',
    },
    {
        id: 'nvidia/nemotron-3.5-lightning-30b-a3b',
        apiModel: 'nvidia/nemotron-3.5-lightning-30b-a3b',
        label: 'Nemotron 3.5 Lightning 30B',
        shortLabel: 'Lightning 30B',
        category: 'text',
        modality: 'Text',
        badge: 'Fastest',
        tier: 'instant',
        isReasoning: false,
        isAgentic: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Ultra-low latency 30B MoE text model for instant streaming & agentic tool actions',
    },
    {
        id: 'poolside/laguna-xs-2.1',
        apiModel: 'poolside/laguna-xs-2.1',
        label: 'Poolside Laguna XS 2.1',
        shortLabel: 'Laguna XS 2.1',
        category: 'text',
        modality: 'Text',
        badge: 'Code',
        tier: 'instant',
        isReasoning: false,
        isAgentic: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Fast software engineering, code generation, system design & agentic action model (~385ms)',
    },

    // ── On-Demand High-Capacity Models (GLM, Kimi, Step 5, MiniMax, Qwen, Inkling Small, Bolt) ──
    {
        id: 'qwen/qwen4-35b-a3b',
        apiModel: 'qwen/qwen4-35b-a3b',
        label: 'Qwen 4 35B A3B',
        shortLabel: 'Qwen 4 35B',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '1M Ctx',
        tier: 'ondemand',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Vision-language reasoning MoE with 1M context for multilingual chat, coding & agents',
    },
    {
        id: 'z-ai/glm-5.3-flash',
        apiModel: 'z-ai/glm-5.3-flash',
        label: 'Z.AI GLM-5.3 Flash',
        shortLabel: 'GLM-5.3 Flash',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '320B MoE',
        tier: 'ondemand',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Natively multimodal 320B MoE balancing throughput with deep long-context reasoning',
    },
    {
        id: 'moonshotai/kimi-k3.1-pro',
        apiModel: 'moonshotai/kimi-k3.1-pro',
        label: 'Kimi K3.1 Pro',
        shortLabel: 'Kimi K3.1 Pro',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '1M Ctx',
        tier: 'ondemand',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: '2.8T-class multimodal reasoning MoE with 1M context for agentic coding & finance',
    },
    {
        id: 'stepfun-ai/step-5-preview',
        apiModel: 'stepfun-ai/step-5-preview',
        label: 'Step 5',
        shortLabel: 'Step 5',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '600B MoE',
        tier: 'ondemand',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: '600B multimodal reasoning MoE engineered for repo-level software engineering & agents',
    },
    {
        id: 'minimaxai/minimax-m3.1-flash',
        apiModel: 'minimaxai/minimax-m3.1-flash',
        label: 'MiniMax M3.1 Flash',
        shortLabel: 'MiniMax M3.1',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '1M Ctx',
        tier: 'ondemand',
        isReasoning: false,
        isAgentic: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Native multimodal 1M-context MoE built for coding & autonomous agentic tool workflows',
    },
    {
        id: 'thinkingmachines/inkling-2-small',
        apiModel: 'thinkingmachines/inkling-2-small',
        label: 'Inkling 2 Small',
        shortLabel: 'Inkling 2 Small',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'MoE',
        tier: 'ondemand',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Larger multimodal reasoning MoE for visual analysis, coding & multi-step workflows',
    },
    {
        id: 'nvidia/nemotron-3.5-bolt-e4b',
        apiModel: 'nvidia/nemotron-3.5-bolt-e4b',
        label: 'Nemotron 3.5 Bolt E4B',
        shortLabel: 'Bolt E4B',
        category: 'text',
        modality: 'Text',
        badge: 'Edge Agent',
        tier: 'ondemand',
        isReasoning: true,
        isAgentic: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Compact reasoning model tuned for multi-turn tool calling & agentic chat',
    },
];

export const DEFAULT_CHAT_MODEL = 'nvidia/nemotron-3.5-super-vl-120b-a12b';
export const FAST_CHAT_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';

export const CHAT_MODEL_MAP = Object.fromEntries(CHAT_MODELS.map((m) => [m.id, m]));
export const VALID_CHAT_MODEL_IDS = new Set(CHAT_MODELS.map((m) => m.id));

export function normalizeChatModel(id) {
    const clean = String(id || '').trim();
    if (VALID_CHAT_MODEL_IDS.has(clean)) return clean;
    return DEFAULT_CHAT_MODEL;
}

export function getChatModelMeta(id) {
    return CHAT_MODEL_MAP[normalizeChatModel(id)] || CHAT_MODELS[0];
}

export function getApiModelId(id) {
    const meta = getChatModelMeta(id);
    return meta.apiModel || meta.id;
}
