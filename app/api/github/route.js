import { NextResponse } from 'next/server';

const GITHUB_USERNAME = 'Ishan96Dev';

export async function GET() {
    const headers = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ishan-portfolio',
    };

    if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    try {
        const [profileRes, reposRes, contribRes] = await Promise.all([
            fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
                headers,
                next: { revalidate: 3600 },
            }),
            fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`, {
                headers,
                next: { revalidate: 3600 },
            }),
            fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {
                next: { revalidate: 3600 },
            }).catch(() => null),
        ]);

        if (!profileRes.ok || !reposRes.ok) {
            return NextResponse.json(
                { error: 'GitHub upstream rate-limited or unavailable' },
                { status: 503, headers: { 'Cache-Control': 'no-store' } }
            );
        }

        const [profile, repos] = await Promise.all([profileRes.json(), reposRes.json()]);
        const contrib = contribRes && contribRes.ok ? await contribRes.json() : null;

        return NextResponse.json(
            { profile, repos, contrib },
            {
                status: 200,
                headers: {
                    'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
                },
            }
        );
    } catch {
        return NextResponse.json(
            { error: 'Failed to fetch GitHub data' },
            { status: 503, headers: { 'Cache-Control': 'no-store' } }
        );
    }
}
