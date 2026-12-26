import { NextResponse } from 'next/server';
import { CHAT_MODELS, getApiModelId } from '@/lib/chat-models';
import { validateOrigin } from '@/lib/chat-security';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes

const healthCache = globalThis.__ishanModelHealthCache || { ts: 0, statusByApiModel: {} };
globalThis.__ishanModelHealthCache = healthCache;

async function probeApiModel(apiKey, apiModel) {
    try {
        const res = await fetch(NVIDIA_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: apiModel,
                max_tokens: 1,
                stream: false,
                messages: [{ role: 'user', content: 'hi' }],
            }),
            signal: AbortSignal.timeout(2600),
        });
        // 200 OK or transient 503 safety-screening warmup means the endpoint is active/awake
        return res.ok || res.status === 503 ? 'online' : 'standby';
    } catch {
        return 'standby';
    }
}

export async function GET(request) {
    if (!validateOrigin(request)) {
        return NextResponse.json({ error: 'Forbidden origin.' }, { status: 403 });
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
        const fallbackMap = Object.fromEntries(
            CHAT_MODELS.map((m) => [m.id, m.tier === 'instant' ? 'online' : 'standby'])
        );
        return NextResponse.json({ statusById: fallbackMap, cached: true });
    }

    const now = Date.now();
    if (now - healthCache.ts > CACHE_TTL_MS || Object.keys(healthCache.statusByApiModel).length === 0) {
        const uniqueApiModels = [...new Set(CHAT_MODELS.map((m) => getApiModelId(m.id)))];
        const results = await Promise.all(
            uniqueApiModels.map(async (apiModel) => [apiModel, await probeApiModel(apiKey, apiModel)])
        );
        healthCache.statusByApiModel = Object.fromEntries(results);
        healthCache.ts = now;
    }

    const statusById = Object.fromEntries(
        CHAT_MODELS.map((m) => [m.id, healthCache.statusByApiModel[getApiModelId(m.id)] || 'standby'])
    );

    return NextResponse.json(
        { statusById, checkedAt: healthCache.ts },
        { headers: { 'Cache-Control': 'no-store' } }
    );
}
