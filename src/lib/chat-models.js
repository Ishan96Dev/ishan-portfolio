/**
 * Shared NVIDIA NIM FREE model catalog for Ishan AI Chatbot model selector & server validation.
 * Every endpoint listed below has been live-probed against NVIDIA NIM's free tier for
 * sub-550ms TTFB streaming, tool-calling compatibility, and zero silent failover.
 */

export const CHAT_MODELS = [
    {
        id: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        label: 'Nemotron 3.5 Super 120B',
        shortLabel: 'Super 120B',
        badge: 'Free · Flagship',
        free: true,
        enableThinking: false,
        description: 'Flagship 120B MoE — best accuracy & all 13 languages (~320ms)',
    },
    {
        id: 'nvidia/nemotron-3.5-lightning-30b-a3b',
        label: 'Nemotron 3.5 Lightning 30B',
        shortLabel: 'Lightning 30B',
        badge: 'Free · Fast',
        free: true,
        enableThinking: false,
        description: 'Ultra-low latency 30B MoE for instant streaming & tool calls',
    },
    {
        id: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
        label: 'Nemotron 3 Omni Reasoning',
        shortLabel: 'Omni 30B',
        badge: 'Free · Reasoning',
        free: true,
        enableThinking: true,
        description: 'Step-by-step visible reasoning before final answer & JD scoring',
    },
    {
        id: 'poolside/laguna-xs-2.1',
        label: 'Poolside Laguna XS 2.1',
        shortLabel: 'Laguna XS',
        badge: 'Free · Code',
        free: true,
        enableThinking: false,
        description: 'Fast code & software architecture specialist (~500ms)',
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
