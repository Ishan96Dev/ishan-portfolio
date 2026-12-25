/**
 * OpenAI-compatible Tool Definitions + Server Execution Engine for Ishan AI
 * Every tool returns both a concise text/JSON summary for the LLM AND a structured
 * `widget` payload so the Intercom chat renders rich interactive cards inline.
 */

import {
    PORTFOLIO_PROFILE,
    PORTFOLIO_EXPERIENCE,
    PORTFOLIO_PROJECTS,
    PORTFOLIO_SKILLS,
    PORTFOLIO_SECTIONS,
    TOUR_ORDER,
} from './portfolio-knowledge';
import { TRANSLATIONS } from '@/data/translations';
import { normalizeLanguageCode } from './languages';

export const CHAT_TOOLS = [
    {
        type: 'function',
        function: {
            name: 'search_projects',
            description:
                "Search and showcase Ishan's portfolio projects by keyword, technology, or live demo availability. Renders interactive project cards with live snapshots and links.",
            parameters: {
                type: 'object',
                properties: {
                    query: { type: 'string', description: 'Optional search term (e.g., "telegram", "RAG", "youtube", "resume", "billing", "MCP", "all").' },
                    tech: { type: 'string', description: 'Optional technology filter (e.g., "Next.js", "Python", "FastAPI", "TypeScript").' },
                    liveOnly: { type: 'boolean', description: 'If true, only return projects that have a live deployed web app link.' },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'compare_projects',
            description: 'Compare 2 to 3 of Ishan’s projects side-by-side in a structured comparison card.',
            parameters: {
                type: 'object',
                properties: {
                    projectNames: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'List of 2-3 project names or keywords to compare (e.g., ["Creator Nexus Studio", "RelayNest", "YesBill"]).',
                    },
                },
                required: ['projectNames'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_experience',
            description:
                'Retrieve detailed career experience, company overviews, official company websites, and key contributions (MSE, Katonic.ai, Sectona).',
            parameters: {
                type: 'object',
                properties: {
                    company: {
                        type: 'string',
                        description: 'Optional company filter ("MSE", "Katonic", "Sectona", or "all").',
                    },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_skills',
            description: 'Retrieve Ishan’s technical skills and proficiency levels by domain category.',
            parameters: {
                type: 'object',
                properties: {
                    category: {
                        type: 'string',
                        description: 'Optional category ("backend", "frontend", "aiml", "rag", "qa", "devops", or "all").',
                    },
                },
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'match_job_description',
            description:
                'Analyze a job description or role requirements against Ishan’s skills, MSE/Katonic experience, and projects to render an inline JD Fit Score Meter and skill breakdown.',
            parameters: {
                type: 'object',
                properties: {
                    roleTitle: { type: 'string', description: 'Target role title extracted from the JD (e.g., "Senior Full Stack AI Engineer").' },
                    requiredSkills: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'Key technologies, frameworks, and domain requirements extracted from the JD.',
                    },
                    jdSummary: { type: 'string', description: 'Short raw text or summary of the job description.' },
                },
                required: ['requiredSkills'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_live_github_activity',
            description: 'Fetch live GitHub profile stats and most recently updated repositories for Ishan96Dev.',
            parameters: {
                type: 'object',
                properties: {},
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'navigate_to_section',
            description:
                'Smoothly scroll the visitor’s portfolio page to a specific section or advance a Guided Portfolio Tour.',
            parameters: {
                type: 'object',
                properties: {
                    section: {
                        type: 'string',
                        enum: ['hero', 'about', 'skills', 'experience', 'projects', 'github', 'architecture', 'exploring', 'contact'],
                        description: 'Target portfolio section ID.',
                    },
                    tourStep: {
                        type: 'boolean',
                        description: 'Set true when walking the visitor through a multi-step Guided Portfolio Tour.',
                    },
                },
                required: ['section'],
            },
        },
    },
    {
        type: 'function',
        function: {
            name: 'get_resume_and_contact',
            description: 'Return an interactive card with Ishan’s Resume PDF download, email, LinkedIn, GitHub, and contact actions.',
            parameters: {
                type: 'object',
                properties: {},
            },
        },
    },
];

export const TOOL_LABELS = {
    search_projects: 'Searching portfolio projects',
    compare_projects: 'Comparing projects side-by-side',
    get_experience: 'Loading experience & company profiles',
    get_skills: 'Inspecting technical skills matrix',
    match_job_description: 'Analyzing JD fit score & skill match',
    get_live_github_activity: 'Fetching live GitHub activity',
    navigate_to_section: 'Navigating portfolio section',
    get_resume_and_contact: 'Preparing resume & contact card',
};

export const TOOL_DONE_LABELS = {
    search_projects: 'Searched portfolio projects',
    compare_projects: 'Compared projects side-by-side',
    get_experience: 'Loaded experience & company profiles',
    get_skills: 'Inspected technical skills matrix',
    match_job_description: 'Analyzed JD fit score & skill match',
    get_live_github_activity: 'Fetched live GitHub activity',
    navigate_to_section: 'Navigated portfolio section',
    get_resume_and_contact: 'Prepared resume & contact card',
};

export function formatCompletedToolLabel(name, toolResult = null) {
    if (name === 'search_projects' && typeof toolResult?.count === 'number') {
        const n = toolResult.count;
        return `Searched portfolio projects (${n} found)`;
    }
    if (name === 'compare_projects' && Array.isArray(toolResult?.compared)) {
        return `Compared ${toolResult.compared.length} projects side-by-side`;
    }
    if (name === 'get_experience' && Array.isArray(toolResult?.experience)) {
        const n = toolResult.experience.length;
        return `Loaded experience (${n} ${n === 1 ? 'role' : 'roles'})`;
    }
    if (name === 'get_skills' && Array.isArray(toolResult?.categories)) {
        const n = toolResult.categories.length;
        return `Inspected skills matrix (${n} ${n === 1 ? 'domain' : 'domains'})`;
    }
    if (name === 'match_job_description' && typeof toolResult?.score === 'number') {
        return `Analyzed JD fit (${toolResult.score}% match)`;
    }
    if (name === 'get_live_github_activity' && typeof toolResult?.publicRepos === 'number') {
        return `Fetched live GitHub (${toolResult.publicRepos} repos)`;
    }
    if (name === 'navigate_to_section' && toolResult?.label) {
        return `Navigated to ${toolResult.label}`;
    }
    if (TOOL_DONE_LABELS[name]) {
        return TOOL_DONE_LABELS[name];
    }
    return `Completed ${name}`;
}

// Known skill canonical matcher for deterministic JD scoring
const ISHAN_SKILL_INDEX = [
    { canonical: 'Next.js', aliases: ['next.js', 'nextjs', 'next js', 'app router'], domain: 'Frontend & Full Stack' },
    { canonical: 'React.js', aliases: ['react', 'react.js', 'reactjs', 'react 19'], domain: 'Frontend & Full Stack' },
    { canonical: 'TypeScript', aliases: ['typescript', 'ts'], domain: 'Frontend & Full Stack' },
    { canonical: 'JavaScript', aliases: ['javascript', 'js', 'es6'], domain: 'Frontend & Full Stack' },
    { canonical: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss', 'css', 'html'], domain: 'Frontend & Full Stack' },
    { canonical: 'Python', aliases: ['python', 'python3', 'py'], domain: 'Backend & Systems' },
    { canonical: 'Node.js', aliases: ['node.js', 'nodejs', 'node js', 'express', 'expressjs'], domain: 'Backend & Systems' },
    { canonical: 'FastAPI', aliases: ['fastapi', 'fast api'], domain: 'Backend & Systems' },
    { canonical: 'Flask', aliases: ['flask'], domain: 'Backend & Systems' },
    { canonical: 'REST APIs', aliases: ['rest', 'rest api', 'restful', 'api', 'apis', 'backend'], domain: 'Backend & Systems' },
    { canonical: 'C# & Desktop (.exe)', aliases: ['c#', 'csharp', '.net', 'desktop', 'exe', 'pywebview', 'pyinstaller'], domain: 'Backend & Systems' },
    { canonical: 'RAG Systems', aliases: ['rag', 'retrieval augmented', 'retrieval-augmented', 'vector', 'embeddings', 'milvus', 'chromadb'], domain: 'AI/ML & Agents' },
    { canonical: 'Agentic AI & MCP', aliases: ['agentic', 'ai agent', 'agents', 'mcp', 'model context protocol', 'crewai', 'langchain', 'llamaindex'], domain: 'AI/ML & Agents' },
    { canonical: 'LLMs & GenAI', aliases: ['llm', 'genai', 'generative ai', 'openai', 'gpt', 'gemini', 'claude', 'nvidia', 'nlp', 'machine learning', 'ai/ml', 'ai', 'ml'], domain: 'AI/ML & Agents' },
    { canonical: 'FinTech & Market Data', aliases: ['fintech', 'stock', 'exchange', 'trading', 'market data', 'ticker', 'capital markets', 'compliance'], domain: 'FinTech & Enterprise' },
    { canonical: 'MS SQL / PostgreSQL', aliases: ['ms sql', 'mssql', 'sql server', 'sql', 'postgresql', 'postgres', 'supabase', 'mongodb', 'database', 'redis'], domain: 'Data & Infra' },
    { canonical: 'Linux & DevOps', aliases: ['linux', 'rhel', 'ubuntu', 'docker', 'ci/cd', 'github actions', 'gitlab', 'git', 'vercel', 'cloudflare', 'deployment'], domain: 'Data & Infra' },
    { canonical: 'QA & AI/ML Testing', aliases: ['qa', 'quality assurance', 'testing', 'test automation', 'robot framework', 'selenium', 'playwright', 'postman', 'locust', 'jmeter', 'llm testing'], domain: 'QA & Security' },
    { canonical: 'VAPT & Cybersecurity', aliases: ['vapt', 'cybersecurity', 'security', 'penetration', 'audit', 'owasp', 'pam'], domain: 'QA & Security' },
];

function matchProjectsInternal({ query = '', tech = '', liveOnly = false } = {}) {
    const q = String(query || '').trim().toLowerCase();
    const t = String(tech || '').trim().toLowerCase();
    let list = [...PORTFOLIO_PROJECTS];

    if (liveOnly) {
        list = list.filter((p) => Boolean(p.liveUrl));
    }
    if (t) {
        list = list.filter(
            (p) =>
                p.tech.some((item) => item.toLowerCase().includes(t)) ||
                p.description.toLowerCase().includes(t)
        );
    }
    if (q && q !== 'all' && q !== 'featured' && q !== 'projects') {
        const terms = q.split(/\s+/).filter((w) => w.length > 1);
        const scored = list
            .map((p) => {
                const hay = `${p.title} ${p.category} ${p.description} ${p.tech.join(' ')}`.toLowerCase();
                let score = 0;
                if (hay.includes(q)) score += 5;
                for (const term of terms) {
                    if (hay.includes(term)) score += 2;
                }
                if (p.featured) score += 0.5;
                return { p, score };
            })
            .filter((x) => x.score >= 2)
            .sort((a, b) => b.score - a.score);
        if (scored.length > 0) {
            list = scored.map((x) => x.p);
        }
    }

    return list.slice(0, 4);
}

function runJdMatch({ roleTitle = 'Target Role', requiredSkills = [], jdSummary = '' } = {}) {
    const rawInputs = Array.isArray(requiredSkills)
        ? requiredSkills.map((s) => String(s).trim()).filter(Boolean)
        : [];
    const corpus = `${roleTitle} ${rawInputs.join(' ')} ${jdSummary}`.toLowerCase();

    const matched = [];
    const matchedCanonicals = new Set();

    for (const item of ISHAN_SKILL_INDEX) {
        if (item.aliases.some((alias) => corpus.includes(alias))) {
            matched.push(item);
            matchedCanonicals.add(item.canonical);
        }
    }

    const unmatched = [];
    for (const req of rawInputs) {
        const low = req.toLowerCase();
        const isHit = ISHAN_SKILL_INDEX.some((item) =>
            item.aliases.some((a) => low.includes(a) || a.includes(low))
        );
        if (!isHit && req.length <= 45) {
            unmatched.push(req);
        }
    }

    const totalSignals = Math.max(matched.length + unmatched.length, 1);
    const rawRatio = matched.length / totalSignals;
    const score =
        matched.length === 0
            ? 58
            : Math.min(98, Math.max(62, Math.round(58 + rawRatio * 40)));

    // Domain breakdown percentages for inline SVG bars
    const domainCounts = {};
    for (const m of matched) {
        domainCounts[m.domain] = (domainCounts[m.domain] || 0) + 1;
    }
    const domainBars = [
        { label: 'Full Stack (Next.js / Node / Python)', pct: Math.min(98, 72 + (domainCounts['Frontend & Full Stack'] || 0) * 8 + (domainCounts['Backend & Systems'] || 0) * 6) },
        { label: 'AI/ML, RAG & Agentic Systems', pct: Math.min(98, 75 + (domainCounts['AI/ML & Agents'] || 0) * 8) },
        { label: 'FinTech, Data & Enterprise Ops', pct: Math.min(96, 70 + (domainCounts['FinTech & Enterprise'] || 0) * 12 + (domainCounts['Data & Infra'] || 0) * 7) },
        { label: 'QA Automation & VAPT Security', pct: Math.min(96, 72 + (domainCounts['QA & Security'] || 0) * 12) },
    ];

    // Pick top 3 matching projects
    const topProjects = PORTFOLIO_PROJECTS.map((p) => {
        const hay = `${p.title} ${p.description} ${p.tech.join(' ')}`.toLowerCase();
        let hits = 0;
        for (const req of rawInputs) {
            if (hay.includes(req.toLowerCase())) hits += 2;
        }
        for (const m of matched) {
            if (m.aliases.some((a) => hay.includes(a))) hits += 1;
        }
        return { p, hits };
    })
        .sort((a, b) => b.hits - a.hits)
        .slice(0, 3)
        .map((x) => ({
            title: x.p.title,
            liveUrl: x.p.liveUrl || null,
            githubUrl: x.p.githubUrl,
        }));

    return {
        roleTitle: String(roleTitle || 'Target Role').slice(0, 80),
        score,
        verdict:
            score >= 88
                ? 'Strong Match'
                : score >= 76
                  ? 'Great Fit'
                  : 'Transferable Fit',
        matchedSkills: Array.from(matchedCanonicals).slice(0, 12),
        gapNotes: unmatched.slice(0, 4),
        domainBars,
        topProjects,
    };
}

async function fetchLiveGithubForTool() {
    const headers = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ishan-portfolio-ai',
    };
    if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    try {
        const [pRes, rRes] = await Promise.all([
            fetch(`https://api.github.com/users/${PORTFOLIO_PROFILE.githubUsername}`, {
                headers,
                signal: AbortSignal.timeout(7000),
            }),
            fetch(
                `https://api.github.com/users/${PORTFOLIO_PROFILE.githubUsername}/repos?per_page=8&sort=pushed`,
                { headers, signal: AbortSignal.timeout(7000) }
            ),
        ]);
        if (pRes.ok && rRes.ok) {
            const profile = await pRes.json();
            const repos = await rRes.json();
            return {
                live: true,
                publicRepos: profile.public_repos ?? 17,
                followers: profile.followers ?? 4,
                profileUrl: PORTFOLIO_PROFILE.githubUrl,
                repos: repos.slice(0, 5).map((r) => ({
                    name: r.name,
                    description: r.description || '',
                    language: r.language || 'Code',
                    stars: r.stargazers_count ?? 0,
                    url: r.html_url,
                    homepage: r.homepage || null,
                })),
            };
        }
    } catch {
        // Fallback snapshot
    }

    return {
        live: false,
        publicRepos: 17,
        followers: 4,
        profileUrl: PORTFOLIO_PROFILE.githubUrl,
        repos: PORTFOLIO_PROJECTS.slice(0, 5).map((p) => ({
            name: p.id,
            description: p.description.slice(0, 130),
            language: p.tech[0] || 'TypeScript',
            stars: 1,
            url: p.githubUrl,
            homepage: p.liveUrl || null,
        })),
    };
}

export async function executeChatTool(name, rawArgs = {}) {
    let args = rawArgs;
    if (typeof rawArgs === 'string') {
        try {
            args = JSON.parse(rawArgs || '{}');
        } catch {
            args = {};
        }
    }

    switch (name) {
        case 'search_projects': {
            const items = matchProjectsInternal(args);
            return {
                toolResult: { count: items.length, projects: items },
                widget: { type: 'project_cards', projects: items },
            };
        }

        case 'compare_projects': {
            const names = Array.isArray(args.projectNames) ? args.projectNames : [];
            const picked = [];
            for (const q of names.slice(0, 3)) {
                const found = matchProjectsInternal({ query: q })[0];
                if (found && !picked.some((x) => x.id === found.id)) {
                    picked.push(found);
                }
            }
            if (picked.length < 2) {
                for (const p of PORTFOLIO_PROJECTS.slice(0, 3)) {
                    if (!picked.some((x) => x.id === p.id)) picked.push(p);
                    if (picked.length >= 3) break;
                }
            }
            return {
                toolResult: { compared: picked },
                widget: { type: 'project_compare', projects: picked },
            };
        }

        case 'get_experience': {
            const c = String(args.company || '').trim().toLowerCase();
            let list = PORTFOLIO_EXPERIENCE;
            if (c && c !== 'all') {
                const filtered = PORTFOLIO_EXPERIENCE.filter(
                    (e) =>
                        e.company.toLowerCase().includes(c) ||
                        e.shortName.toLowerCase().includes(c) ||
                        e.role.toLowerCase().includes(c)
                );
                if (filtered.length > 0) list = filtered;
            }
            return {
                toolResult: { experience: list },
                widget: { type: 'experience_cards', experience: list.slice(0, 3) },
            };
        }

        case 'get_skills': {
            const cat = String(args.category || '').trim().toLowerCase();
            let categories = PORTFOLIO_SKILLS;
            if (cat && cat !== 'all') {
                const filtered = PORTFOLIO_SKILLS.filter(
                    (c) =>
                        c.id.includes(cat) ||
                        c.label.toLowerCase().includes(cat) ||
                        c.skills.some((s) => s.name.toLowerCase().includes(cat))
                );
                if (filtered.length > 0) categories = filtered;
            }
            return {
                toolResult: { categories },
                widget: { type: 'skills_card', categories: categories.slice(0, 4) },
            };
        }

        case 'match_job_description': {
            const match = runJdMatch(args);
            return {
                toolResult: match,
                widget: { type: 'jd_match_card', ...match },
            };
        }

        case 'get_live_github_activity': {
            const gh = await fetchLiveGithubForTool();
            return {
                toolResult: gh,
                widget: { type: 'github_card', ...gh },
            };
        }

        case 'navigate_to_section': {
            const sec = PORTFOLIO_SECTIONS[args.section] ? args.section : 'projects';
            const info = PORTFOLIO_SECTIONS[sec];
            const idx = TOUR_ORDER.indexOf(sec);
            const nextSection =
                args.tourStep && idx >= 0 && idx < TOUR_ORDER.length - 1
                    ? PORTFOLIO_SECTIONS[TOUR_ORDER[idx + 1]]
                    : null;
            return {
                toolResult: {
                    navigatedTo: sec,
                    label: info.label,
                    summary: info.summary,
                    nextTourStop: nextSection ? nextSection.id : null,
                },
                action: { type: 'navigate', section: sec },
                widget: {
                    type: 'tour_card',
                    section: sec,
                    label: info.label,
                    summary: info.summary,
                    nextSection,
                },
            };
        }

        case 'get_resume_and_contact': {
            return {
                toolResult: PORTFOLIO_PROFILE,
                widget: {
                    type: 'contact_card',
                    name: PORTFOLIO_PROFILE.name,
                    title: PORTFOLIO_PROFILE.title,
                    email: PORTFOLIO_PROFILE.email,
                    phone: PORTFOLIO_PROFILE.phone,
                    location: PORTFOLIO_PROFILE.location,
                    resumeUrl: PORTFOLIO_PROFILE.resumeUrl,
                    githubUrl: PORTFOLIO_PROFILE.githubUrl,
                    linkedinUrl: PORTFOLIO_PROFILE.linkedinUrl,
                },
            };
        }

        default:
            return { toolResult: { error: `Unknown tool: ${name}` }, widget: null };
    }
}

export function buildFollowUpSuggestions({ usedTools = [], activeSection = 'hero', mode = 'overview', language = 'en' }) {
    const langCode = normalizeLanguageCode(language);
    if (langCode !== 'en' && TRANSLATIONS[langCode]?.chatPrompts?.length) {
        return TRANSLATIONS[langCode].chatPrompts;
    }
    if (usedTools.includes('match_job_description')) {
        return [
            'Show matching live AI projects',
            'Walk me through MSE FinTech work',
            'Download resume & contact Ishan',
        ];
    }
    if (usedTools.includes('search_projects') || usedTools.includes('compare_projects')) {
        return [
            'Compare Creator Nexus Studio vs RelayNest',
            'Tell me about MDash at MSE',
            'Check live GitHub activity',
        ];
    }
    if (usedTools.includes('get_experience')) {
        return [
            'Deep dive into MDash & MDash Copilot',
            'Show featured live web apps',
            'Paste a JD to check role fit',
        ];
    }
    if (mode === 'recruiter') {
        return [
            'Match Ishan to a Full Stack AI JD',
            'Summarize MSE & Katonic.ai impact',
            'Get resume PDF & contact info',
        ];
    }
    if (activeSection === 'projects') {
        return [
            'Compare Creator Nexus vs RelayNest',
            'Which projects have live apps?',
            'Explain the RAG & MCP stack',
        ];
    }
    return [
        'What does Ishan build at MSE?',
        'Show featured live AI projects',
        'Start a guided portfolio tour',
    ];
}
