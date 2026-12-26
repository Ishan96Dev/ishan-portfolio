/**
 * Complete Free NVIDIA NIM catalog for Ishan AI Chatbot — strictly Multimodal, Omni (Audio/Vision/Text),
 * Text, Reasoning, Code, and Translation models from https://build.nvidia.com/models?filters=nimType%3Anim_type_preview.
 *
 * Excludes non-chat models (Biology/Proteina, Tabular, Embeddings, PII extraction, Guardrails, Classification).
 * Note: NVIDIA's standalone Speech STT/TTS NIMs (Parakeet, Canary, Whisper, Magpie TTS) are self-hosted
 * GPU containers rather than serverless Free Endpoints; Ishan AI pairs Nemotron 3 Nano Omni (audio/vision/text)
 * with built-in 13-language browser Mic STT and Read-Aloud TTS.
 */

export const CHAT_MODELS = [
    // ── Instant Verified Free Endpoints (Sub-550ms live TTFB) ────────────────
    {
        id: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        label: 'Nemotron 3.5 Super VL 120B',
        shortLabel: 'Super VL 120B',
        provider: 'NVIDIA',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'Flagship',
        tier: 'instant',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Vision-Language 120B MoE — best accuracy & all 13 languages (~320ms)',
    },
    {
        id: 'nvidia/nemotron-3.5-lightning-30b-a3b',
        label: 'Nemotron 3.5 Lightning 30B',
        shortLabel: 'Lightning 30B',
        provider: 'NVIDIA',
        category: 'text',
        modality: 'Text',
        badge: 'Fastest',
        tier: 'instant',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Ultra-low latency 30B MoE text model for instant streaming & tool calls',
    },
    {
        id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
        label: 'Nemotron 3 Nano Omni 30B',
        shortLabel: 'Omni 30B',
        provider: 'NVIDIA',
        category: 'multimodal',
        modality: 'Omni Audio/Vision',
        badge: 'Omni · Reasoning',
        tier: 'instant',
        free: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Unified Audio, Speech, Video, Image & Text reasoning with visible Thought Process',
    },
    {
        id: 'thinkingmachines/inkling-2-mini',
        label: 'Inkling 2 Mini',
        shortLabel: 'Inkling 2 Mini',
        provider: 'Thinking Machines',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'Reasoning',
        tier: 'instant',
        free: true,
        enableThinking: true,
        supportsTools: true,
        description: 'General-purpose multimodal MoE (text + image) with step-by-step reasoning',
    },
    {
        id: 'poolside/laguna-xs-2.1',
        label: 'Poolside Laguna XS 2.1',
        shortLabel: 'Laguna XS 2.1',
        provider: 'Poolside',
        category: 'text',
        modality: 'Text',
        badge: 'Code',
        tier: 'instant',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Fast software engineering, code generation & system architecture model (~500ms)',
    },

    // ── Additional Free NVIDIA NIM Preview Endpoints (Multimodal & Text) ─────
    {
        id: 'thinkingmachines/inkling-2-small',
        label: 'Inkling 2 Small',
        shortLabel: 'Inkling 2 Small',
        provider: 'Thinking Machines',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'MoE',
        tier: 'preview',
        free: true,
        enableThinking: true,
        supportsTools: true,
        description: 'Larger Thinking Machines multimodal MoE for visual reasoning & coding workflows',
    },
    {
        id: 'moonshotai/kimi-k3.1-pro',
        label: 'Kimi K3.1 Pro',
        shortLabel: 'Kimi K3.1 Pro',
        provider: 'Moonshot AI',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '1M Ctx',
        tier: 'preview',
        free: true,
        enableThinking: true,
        supportsTools: true,
        description: '2.8T-class open multimodal MoE with 1M context for agentic coding & finance',
    },
    {
        id: 'minimaxai/minimax-m3.1-flash',
        label: 'MiniMax M3.1 Flash',
        shortLabel: 'MiniMax M3.1',
        provider: 'MiniMax',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: 'Agentic',
        tier: 'preview',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Native multimodal 1M-context MoE built for coding & agentic tool workflows',
    },
    {
        id: 'qwen/qwen4-35b-a3b',
        label: 'Qwen 4 35B A3B',
        shortLabel: 'Qwen 4 35B',
        provider: 'Qwen',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '1M Ctx',
        tier: 'preview',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Alibaba vision-language MoE for multilingual chat, visual QA & coding',
    },
    {
        id: 'z-ai/glm-5.3-flash',
        label: 'Z.AI GLM-5.3 Flash',
        shortLabel: 'GLM-5.3 Flash',
        provider: 'Z.AI',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '320B MoE',
        tier: 'preview',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Natively multimodal 320B MoE balancing throughput with long-context reasoning',
    },
    {
        id: 'stepfun-ai/step-5-preview',
        label: 'Step 5 Preview',
        shortLabel: 'Step 5',
        provider: 'StepFun',
        category: 'multimodal',
        modality: 'Multimodal',
        badge: '600B MoE',
        tier: 'preview',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: '600B multimodal MoE engineered for repo-level software engineering & agents',
    },
    {
        id: 'nvidia/nemotron-3.5-bolt-e4b',
        label: 'Nemotron 3.5 Bolt E4B',
        shortLabel: 'Bolt E4B',
        provider: 'NVIDIA',
        category: 'text',
        modality: 'Text',
        badge: 'Edge Agent',
        tier: 'preview',
        free: true,
        enableThinking: false,
        supportsTools: true,
        description: 'Compact text & voice-assistant model for multi-turn tool calling and agentic chat',
    },
    {
        id: 'nvidia/riva-translate-4b-instruct-v2',
        label: 'Riva Translate 4B v2',
        shortLabel: 'Riva Translate',
        provider: 'NVIDIA',
        category: 'text',
        modality: 'Translation',
        badge: 'Translate',
        tier: 'preview',
        free: true,
        enableThinking: false,
        supportsTools: false,
        description: 'Dedicated multilingual neural text translation & cross-lingual instruction model',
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
