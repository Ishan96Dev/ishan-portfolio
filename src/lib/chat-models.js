/**
 * Verified Live AI Model catalog for Ishan AI Chatbot.
 * Strictly includes fast, verified live Multimodal, Reasoning, and Text/Code agentic models
 * (no hanging preview endpoints and no TTS/STT speech models).
 *
 * Models with `enableThinking: true` stream visible step-by-step reasoning (`reasoning_content`)
 * before the final answer. `apiModel` maps dedicated Reasoning presets to the upstream model ID.
 */

export const CHAT_MODELS = [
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
