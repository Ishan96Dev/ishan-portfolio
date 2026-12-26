'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { PreviewTooltip } from '@/components/ui/preview-tooltip';
import {
    ExternalLink,
    Github,
    Download,
    Building2,
    MapPin,
    Star,
    Mail,
    Linkedin,
    Copy,
    Check,
    Compass,
    ArrowRight,
    Sparkles,
    CheckCircle2,
    AlertCircle,
    Layers,
    HelpCircle,
    MessageSquareReply,
    Send,
    Wand2,
    ChevronDown,
    Loader2,
} from 'lucide-react';

import projectCreatorNexus from '@/assets/project-creator-nexus.webp';
import projectRelayNest from '@/assets/project-relaynest.webp';
import projectResumeBuilderWin from '@/assets/project-resume-builder-win.webp';
import projectResumeBuilder from '@/assets/project-resume-builder.webp';
import projectMcpImageGen from '@/assets/project-mcp-image-gen.webp';
import projectYesBill from '@/assets/project-yesbill.webp';
import projectDocumentRAG from '@/assets/project-document-rag.webp';
import projectDocForge from '@/assets/project-docforge.webp';
import projectSentimentScope from '@/assets/project-sentimentscope.webp';
import projectAISentiment from '@/assets/project-ai-sentiment.webp';
import projectHeliosConnect from '@/assets/project-heliosconnect.webp';
import projectRobot from '@/assets/project-robot.webp';
import projectFinance from '@/assets/project-finance.webp';
import projectPortfolio from '@/assets/project-portfolio.webp';
import projectSentiment from '@/assets/project-sentiment.webp';

const PROJECT_IMAGES = {
    'creator-nexus': projectCreatorNexus,
    relaynest: projectRelayNest,
    'resume-builder-win': projectResumeBuilderWin,
    'resume-builder': projectResumeBuilder,
    'mcp-image-gen': projectMcpImageGen,
    yesbill: projectYesBill,
    'document-rag': projectDocumentRAG,
    docforge: projectDocForge,
    sentimentscope: projectSentimentScope,
    'ai-sentiment': projectAISentiment,
    heliosconnect: projectHeliosConnect,
    robot: projectRobot,
    finance: projectFinance,
    portfolio: projectPortfolio,
    sentiment: projectSentiment,
};

// ─── 1. Project Cards Widget ─────────────────────────────────────────────────
function ProjectCardsWidget({ projects = [] }) {
    if (!projects.length) return null;
    return (
        <div className="space-y-2.5 my-2">
            {projects.map((p) => {
                const img = PROJECT_IMAGES[p.imageKey];
                return (
                    <div
                        key={p.id || p.title}
                        className="rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950/80 hover:border-teal-500/40 transition-colors"
                    >
                        {img && (
                            <PreviewTooltip
                                variant="image"
                                image={img}
                                imageAlt={`${p.title} live snapshot`}
                                title={p.title}
                                badge={p.liveUrl ? 'Live App' : p.category}
                                description={p.description}
                                tags={p.tech || []}
                                className="block w-full"
                            >
                                <div className="relative h-28 w-full overflow-hidden border-b border-neutral-800/80 cursor-zoom-in">
                                    <Image
                                        src={img}
                                        alt={`${p.title} live snapshot`}
                                        fill
                                        className="object-cover object-top"
                                        sizes="360px"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-transparent to-transparent" />
                                    <span className="absolute top-2 right-2 text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-950/80 border border-white/10 text-teal-300 backdrop-blur-sm">
                                        {p.category}
                                    </span>
                                </div>
                            </PreviewTooltip>
                        )}
                        <div className="p-3 space-y-2">
                            <p className="text-xs font-bold text-neutral-100 leading-snug">{p.title}</p>
                            <p className="text-[11.5px] text-neutral-400 leading-relaxed line-clamp-2">
                                {p.description}
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {(p.tech || []).slice(0, 5).map((t) => (
                                    <span
                                        key={t}
                                        className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 border border-primary/20 text-blue-300"
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                                {p.liveUrl && (
                                    <PreviewTooltip
                                        variant="link"
                                        url={p.liveUrl}
                                        title={p.title}
                                        badge="Live Deployment"
                                        description={p.description}
                                    >
                                        <a
                                            href={p.liveUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-teal-500/20 border border-teal-500/40 text-teal-300 hover:bg-teal-500/30 transition-colors"
                                        >
                                            <ExternalLink size={11} aria-hidden="true" />
                                            Live App
                                        </a>
                                    </PreviewTooltip>
                                )}
                                {p.githubUrl && (
                                    <PreviewTooltip
                                        variant="link"
                                        url={p.githubUrl}
                                        title={`${p.title.split('–')[0].trim()} — Source Code`}
                                        badge="GitHub Repo"
                                        description={`Inspect repository, README, architecture & commits (${(p.tech || []).slice(0, 4).join(', ')}).`}
                                    >
                                        <a
                                            href={p.githubUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/5 border border-neutral-700 text-neutral-300 hover:border-neutral-500 transition-colors"
                                        >
                                            <Github size={11} aria-hidden="true" />
                                            GitHub
                                        </a>
                                    </PreviewTooltip>
                                )}
                                {p.downloadUrl && (
                                    <PreviewTooltip
                                        variant="detail"
                                        title="Windows Executable (.exe)"
                                        description="Direct download from GitHub Releases (Windows 10/11)."
                                    >
                                        <a
                                            href={p.downloadUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 hover:bg-blue-500/30 transition-colors"
                                        >
                                            <Download size={11} aria-hidden="true" />
                                            Download .exe
                                        </a>
                                    </PreviewTooltip>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// ─── 2. Side-by-Side Project Comparison Card ─────────────────────────────────
function ProjectCompareWidget({ projects = [] }) {
    if (!projects.length) return null;
    return (
        <div className="my-2 rounded-xl border border-neutral-800 bg-neutral-950/90 overflow-hidden">
            <div className="flex items-center gap-1.5 px-3 py-2 bg-neutral-900/80 border-b border-neutral-800 text-[11px] font-semibold text-teal-300">
                <Layers size={12} aria-hidden="true" />
                Project Comparison
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] border-collapse">
                    <thead className="border-b border-neutral-800 text-neutral-300 bg-white/[0.02]">
                        <tr>
                            <th className="px-2.5 py-2 font-semibold">Project</th>
                            <th className="px-2.5 py-2 font-semibold">Focus</th>
                            <th className="px-2.5 py-2 font-semibold">Core Stack</th>
                            <th className="px-2.5 py-2 font-semibold">Links</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/70">
                        {projects.map((p) => (
                            <tr key={p.id || p.title}>
                                <td className="px-2.5 py-2 font-semibold text-neutral-100 align-top min-w-[115px]">
                                    {p.title.split('–')[0].trim()}
                                </td>
                                <td className="px-2.5 py-2 text-neutral-400 align-top whitespace-nowrap">
                                    {p.category}
                                </td>
                                <td className="px-2.5 py-2 text-neutral-300 align-top">
                                    {(p.tech || []).slice(0, 4).join(', ')}
                                </td>
                                <td className="px-2.5 py-2 align-top whitespace-nowrap">
                                    <div className="flex flex-col gap-1">
                                        {p.liveUrl && (
                                            <a
                                                href={p.liveUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-teal-400 hover:underline inline-flex items-center gap-0.5"
                                            >
                                                Live <ExternalLink size={9} />
                                            </a>
                                        )}
                                        {p.githubUrl && (
                                            <a
                                                href={p.githubUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-400 hover:underline inline-flex items-center gap-0.5"
                                            >
                                                Code <Github size={9} />
                                            </a>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// ─── 3. Experience & Company Card ────────────────────────────────────────────
function ExperienceCardsWidget({ experience = [] }) {
    if (!experience.length) return null;
    return (
        <div className="space-y-2.5 my-2">
            {experience.map((exp) => (
                <div
                    key={exp.id || `${exp.company}-${exp.role}`}
                    className="rounded-xl border border-neutral-800 bg-neutral-950/85 p-3 space-y-2"
                >
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <p className="text-xs font-bold text-neutral-100">{exp.role}</p>
                            <p className="text-[11px] text-neutral-400">
                                {exp.company} · {exp.location}
                            </p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/25 text-teal-300 whitespace-nowrap">
                            {exp.period}
                        </span>
                    </div>
                    {exp.companyInfo && (
                        <div className="rounded-lg bg-white/[0.03] border border-neutral-800/80 p-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                            <span className="inline-flex items-center gap-1 text-neutral-300">
                                <Building2 size={11} className="text-teal-400" aria-hidden="true" />
                                {exp.companyInfo.industry}
                            </span>
                            {exp.companyInfo.website && (
                                <PreviewTooltip
                                    variant="link"
                                    url={exp.companyInfo.website}
                                    title={exp.company}
                                    badge={exp.companyInfo.headquarters}
                                    description={exp.companyInfo.overview}
                                >
                                    <a
                                        href={exp.companyInfo.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-teal-400 hover:text-teal-300 font-medium"
                                    >
                                        {exp.companyInfo.websiteLabel}
                                        <ExternalLink size={10} aria-hidden="true" />
                                    </a>
                                </PreviewTooltip>
                            )}
                        </div>
                    )}
                    <div className="flex flex-wrap gap-1">
                        {(exp.tags || []).slice(0, 6).map((t) => (
                            <span
                                key={t}
                                className="text-[10px] px-1.5 py-0.5 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300"
                            >
                                {t}
                            </span>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─── 4. Skills Card ──────────────────────────────────────────────────────────
function SkillsCardWidget({ categories = [] }) {
    if (!categories.length) return null;
    return (
        <div className="my-2 rounded-xl border border-neutral-800 bg-neutral-950/85 p-3 space-y-2.5">
            {categories.map((cat) => (
                <div key={cat.id || cat.label}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-400 mb-1.5">
                        {cat.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {(cat.skills || []).map((s) => (
                            <span
                                key={s.name}
                                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-neutral-800 text-neutral-200"
                            >
                                {s.name}
                                <span className="text-[9px] text-teal-400/90">· {s.level}</span>
                            </span>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─── 5. Inline JD Fit Score Meter Card ───────────────────────────────────────
function JdMatchCardWidget({
    roleTitle,
    score = 85,
    verdict = 'Strong Match',
    matchedSkills = [],
    gapNotes = [],
    domainBars = [],
    topProjects = [],
}) {
    const r = 28;
    const circ = 2 * Math.PI * r;
    const offset = circ - (Math.min(100, Math.max(0, score)) / 100) * circ;
    const strokeColor = score >= 85 ? '#14b8a6' : score >= 72 ? '#3b82f6' : '#f59e0b';

    return (
        <div className="my-2 rounded-xl border border-teal-500/30 bg-gradient-to-br from-teal-500/[0.07] via-neutral-950 to-blue-500/[0.06] p-3.5 space-y-3">
            <div className="flex items-center gap-3">
                <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68" aria-label={`Match score ${score}%`}>
                        <circle cx="34" cy="34" r={r} fill="none" stroke="#262626" strokeWidth="5.5" />
                        <circle
                            cx="34"
                            cy="34"
                            r={r}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth="5.5"
                            strokeLinecap="round"
                            strokeDasharray={circ}
                            strokeDashoffset={offset}
                        />
                    </svg>
                    <span className="absolute text-sm font-bold text-neutral-100">{score}%</span>
                </div>
                <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
                        <Sparkles size={10} aria-hidden="true" />
                        {verdict}
                    </span>
                    <p className="text-xs font-bold text-neutral-100 mt-1 truncate">{roleTitle}</p>
                    <p className="text-[11px] text-neutral-400">Profile alignment analysis</p>
                </div>
            </div>

            {domainBars.length > 0 && (
                <div className="space-y-1.5">
                    {domainBars.map((b) => (
                        <PreviewTooltip
                            key={b.label}
                            variant="data"
                            title={b.label}
                            badge={`${b.pct}%`}
                            description="Computed from Ishan's MSE, Katonic.ai, and live project stack alignment."
                            metrics={[
                                { label: 'Domain Alignment', value: `${b.pct}%`, accent: 'text-teal-300' },
                                { label: 'Overall Verdict', value: verdict, accent: 'text-emerald-300' },
                            ]}
                            className="block w-full"
                        >
                            <div className="space-y-0.5 cursor-default">
                                <div className="flex justify-between text-[10.5px] text-neutral-300">
                                    <span>{b.label}</span>
                                    <span className="font-mono text-teal-300">{b.pct}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-teal-500 to-blue-500"
                                        style={{ width: `${b.pct}%` }}
                                    />
                                </div>
                            </div>
                        </PreviewTooltip>
                    ))}
                </div>
            )}

            {matchedSkills.length > 0 && (
                <div>
                    <p className="text-[10.5px] font-semibold text-neutral-400 mb-1 flex items-center gap-1">
                        <CheckCircle2 size={11} className="text-emerald-400" />
                        Matched Strengths
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {matchedSkills.map((s) => (
                            <span
                                key={s}
                                className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300"
                            >
                                {s}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {gapNotes.length > 0 && (
                <div>
                    <p className="text-[10.5px] font-semibold text-neutral-400 mb-1 flex items-center gap-1">
                        <AlertCircle size={11} className="text-amber-400" />
                        Skills to Clarify / Ramp Up
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {gapNotes.map((g) => (
                            <span
                                key={g}
                                className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300"
                            >
                                {g}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {topProjects.length > 0 && (
                <div className="pt-1 border-t border-neutral-800/80">
                    <p className="text-[10.5px] font-semibold text-neutral-400 mb-1">Most Relevant Proof-of-Work</p>
                    <div className="flex flex-wrap gap-1.5">
                        {topProjects.map((tp) => (
                            <a
                                key={tp.title}
                                href={tp.liveUrl || tp.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-lg bg-white/5 border border-neutral-700 text-neutral-200 hover:border-teal-500/40 hover:text-teal-300 transition-colors"
                            >
                                {tp.title.split('–')[0].trim()}
                                <ExternalLink size={9} aria-hidden="true" />
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── 6. Live GitHub Activity Card ────────────────────────────────────────────
function GithubCardWidget({ publicRepos, followers, profileUrl, repos = [], live }) {
    return (
        <div className="my-2 rounded-xl border border-neutral-800 bg-neutral-950/90 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Github size={15} className="text-neutral-200" aria-hidden="true" />
                    <span className="text-xs font-bold text-neutral-100">Ishan96Dev</span>
                    {live && (
                        <span className="text-[9.5px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            Live
                        </span>
                    )}
                </div>
                <span className="text-[11px] text-neutral-400">
                    {publicRepos} repos · {followers} followers
                </span>
            </div>
            <div className="space-y-1.5">
                {repos.map((r) => (
                    <a
                        key={r.name}
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/[0.03] border border-neutral-800/80 hover:border-primary/40 transition-colors"
                    >
                        <div className="min-w-0">
                            <p className="text-[11.5px] font-semibold text-neutral-200 truncate">{r.name}</p>
                            {r.description && (
                                <p className="text-[10.5px] text-neutral-500 truncate">{r.description}</p>
                            )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-neutral-400 flex-shrink-0">
                            <span>{r.language}</span>
                            {r.stars > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-amber-300">
                                    <Star size={10} /> {r.stars}
                                </span>
                            )}
                        </div>
                    </a>
                ))}
            </div>
            {profileUrl && (
                <a
                    href={profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-400 hover:text-teal-300"
                >
                    Open full GitHub profile <ExternalLink size={10} />
                </a>
            )}
        </div>
    );
}

// ─── 7. Resume & Contact Action Card ─────────────────────────────────────────
function ContactCardWidget({ name, email, location, resumeUrl, githubUrl, linkedinUrl, onSwitchToContact }) {
    const [copied, setCopied] = useState(false);

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            /* ignore */
        }
    };

    return (
        <div className="my-2 rounded-xl border border-teal-500/25 bg-neutral-950/90 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <p className="text-xs font-bold text-neutral-100">{name}</p>
                    <PreviewTooltip
                        variant="location"
                        title={location}
                        locationQuery={location}
                        coordinates="19.0760° N, 72.8777° E"
                        timezone="IST (UTC+5:30)"
                        badge="Google Maps"
                        description="Click to open Ishan's base location in Google Maps."
                    >
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] text-neutral-400 hover:text-teal-300 inline-flex items-center gap-1 transition-colors"
                        >
                            <MapPin size={10} className="text-teal-400" />
                            <span className="hover:underline underline-offset-2">{location}</span>
                        </a>
                    </PreviewTooltip>
                </div>
                <a
                    href={resumeUrl}
                    download="Ishan_Chakraborty_Resume.pdf"
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                    <Download size={12} /> Resume PDF
                </a>
            </div>
            <div className="flex flex-wrap gap-1.5">
                <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-neutral-700 text-neutral-200 hover:border-teal-500/40 transition-colors"
                >
                    {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                    {copied ? 'Email Copied' : email}
                </button>
                <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-neutral-700 text-neutral-200 hover:border-blue-400/50 transition-colors"
                >
                    <Linkedin size={11} /> LinkedIn
                </a>
                <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-neutral-700 text-neutral-200 hover:border-neutral-500 transition-colors"
                >
                    <Github size={11} /> GitHub
                </a>
                {onSwitchToContact && (
                    <button
                        type="button"
                        onClick={onSwitchToContact}
                        className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 hover:bg-teal-500/25 transition-colors"
                    >
                        <Mail size={11} /> Leave a Message
                    </button>
                )}
            </div>
        </div>
    );
}

// ─── 8. Guided Tour / Navigation Card ────────────────────────────────────────
function TourCardWidget({ label, summary, nextSection, onSendPrompt }) {
    return (
        <div className="my-2 rounded-xl border border-blue-500/30 bg-blue-500/[0.06] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
                <p className="text-[11px] font-semibold text-blue-300 inline-flex items-center gap-1">
                    <Compass size={12} aria-hidden="true" />
                    Scrolled to {label}
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5 line-clamp-2">{summary}</p>
            </div>
            {nextSection && onSendPrompt && (
                <button
                    type="button"
                    onClick={() =>
                        onSendPrompt(`Continue the guided portfolio tour to the ${nextSection.label} section.`)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-200 hover:bg-blue-500/30 flex-shrink-0 transition-colors"
                >
                    Next: {nextSection.label.split(' ')[0]}
                    <ArrowRight size={11} />
                </button>
            )}
        </div>
    );
}

// ─── 9. Modern Interactive Clarifying Q&A Card (Model → User Question Back) ──
function ClarifyingQuestionWidget({
    question,
    context,
    topicMismatch = false,
    multiSelect = false,
    allowCustomAnswer = true,
    options = [],
    onSendPrompt,
}) {
    const shouldReduceMotion = useReducedMotion();
    const [selectedIds, setSelectedIds] = useState([]);
    const [customText, setCustomText] = useState('');
    const [submittedAnswer, setSubmittedAnswer] = useState('');

    const commitAnswer = (displayLabel, promptToSend) => {
        if (!promptToSend || submittedAnswer) return;
        setSubmittedAnswer(displayLabel);
        onSendPrompt?.(promptToSend);
    };

    const handleOptionClick = (opt) => {
        if (submittedAnswer) return;
        if (!multiSelect) {
            commitAnswer(opt.label, opt.value || opt.label);
            return;
        }
        setSelectedIds((prev) =>
            prev.includes(opt.id) ? prev.filter((x) => x !== opt.id) : [...prev, opt.id]
        );
    };

    const handleMultiSubmit = () => {
        if (submittedAnswer) return;
        const picked = options.filter((o) => selectedIds.includes(o.id));
        const parts = picked.map((o) => o.label);
        if (customText.trim()) parts.push(customText.trim());
        if (parts.length === 0) return;
        const label = parts.join(' + ');
        const prompt =
            picked.length === 1 && !customText.trim()
                ? picked[0].value || picked[0].label
                : `Here is my clarification: ${parts.join('; ')}`;
        commitAnswer(label, prompt);
    };

    const handleCustomSubmit = (e) => {
        e.preventDefault();
        const trimmed = customText.trim();
        if (!trimmed || submittedAnswer) return;
        if (multiSelect && selectedIds.length > 0) {
            handleMultiSubmit();
            return;
        }
        commitAnswer(trimmed, trimmed);
    };

    const accentBorder = topicMismatch ? 'border-amber-500/35' : 'border-purple-500/35';
    const accentGlow = topicMismatch
        ? 'from-amber-500/[0.10] via-[#0c1018] to-purple-500/[0.08]'
        : 'from-purple-500/[0.10] via-[#0c1018] to-teal-500/[0.08]';

    return (
        <motion.div
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className={`my-2 rounded-2xl border ${accentBorder} bg-gradient-to-br ${accentGlow} p-3.5 space-y-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]`}
        >
            {/* Header badge */}
            <div className="flex items-center justify-between gap-2">
                <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        topicMismatch
                            ? 'bg-amber-500/15 border-amber-500/35 text-amber-200'
                            : 'bg-purple-500/15 border-purple-400/35 text-purple-200'
                    }`}
                >
                    <HelpCircle size={10.5} aria-hidden="true" />
                    {topicMismatch ? 'Topic Clarification' : 'Question for You'}
                </span>
                {submittedAnswer ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 size={11} aria-hidden="true" />
                        Answered
                    </span>
                ) : multiSelect ? (
                    <span className="text-[10px] text-neutral-400">Select one or more</span>
                ) : (
                    <span className="text-[10px] text-neutral-400">Pick an option</span>
                )}
            </div>

            {/* Question & optional context */}
            <div className="space-y-1">
                <p className="text-[12.5px] font-bold text-neutral-100 leading-snug">{question}</p>
                {context && (
                    <p className="text-[11px] text-neutral-400 leading-relaxed">{context}</p>
                )}
            </div>

            {/* Answered State vs Interactive Option Cards */}
            {submittedAnswer ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-2 flex items-start gap-2">
                    <MessageSquareReply size={13} className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider font-semibold text-emerald-300/90">
                            Your Reply
                        </p>
                        <p className="text-[11.5px] text-neutral-100 leading-snug break-words">
                            {submittedAnswer}
                        </p>
                    </div>
                </div>
            ) : (
                <>
                    <div className="space-y-1.5">
                        {options.map((opt, idx) => {
                            const letter = String.fromCharCode(65 + idx);
                            const checked = selectedIds.includes(opt.id);
                            return (
                                <motion.button
                                    key={opt.id || idx}
                                    type="button"
                                    whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                                    onClick={() => handleOptionClick(opt)}
                                    className={`w-full text-left px-3 py-2 rounded-xl border transition-all duration-150 flex items-start gap-2.5 group ${
                                        checked
                                            ? 'bg-teal-500/15 border-teal-400/55 text-teal-100 shadow-[0_0_16px_rgba(20,184,166,0.16)]'
                                            : 'bg-neutral-950/75 border-neutral-800/90 hover:border-teal-500/45 hover:bg-white/[0.04] text-neutral-200'
                                    }`}
                                >
                                    <span
                                        className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 border transition-colors ${
                                            checked
                                                ? 'bg-teal-500 text-neutral-950 border-teal-400'
                                                : 'bg-white/[0.04] text-neutral-400 border-neutral-700 group-hover:border-teal-500/40 group-hover:text-teal-300'
                                        }`}
                                    >
                                        {checked ? <Check size={11} /> : letter}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[11.5px] font-semibold leading-snug text-neutral-100 group-hover:text-teal-200 transition-colors">
                                            {opt.label}
                                        </p>
                                        {opt.description && (
                                            <p className="text-[10px] text-neutral-400 leading-snug mt-0.5">
                                                {opt.description}
                                            </p>
                                        )}
                                    </div>
                                    {!multiSelect && (
                                        <ArrowRight
                                            size={12}
                                            className="text-neutral-600 group-hover:text-teal-400 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5"
                                            aria-hidden="true"
                                        />
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>

                    {allowCustomAnswer && (
                        <form onSubmit={handleCustomSubmit} className="flex items-center gap-1.5 pt-0.5">
                            <input
                                type="text"
                                value={customText}
                                onChange={(e) => setCustomText(e.target.value)}
                                placeholder="Or type your own answer…"
                                aria-label="Type your custom answer"
                                className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-neutral-950/90 border border-neutral-800 focus:border-teal-500/55 focus:outline-none text-[11px] text-neutral-100 placeholder:text-neutral-500"
                            />
                            <button
                                type="submit"
                                disabled={!customText.trim() && selectedIds.length === 0}
                                aria-label="Send answer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-200 hover:bg-teal-500/30 disabled:opacity-40 text-[11px] font-semibold transition-colors shrink-0"
                            >
                                <Send size={11} aria-hidden="true" />
                                <span>{multiSelect && selectedIds.length > 0 ? `Send (${selectedIds.length})` : 'Reply'}</span>
                            </button>
                        </form>
                    )}

                    {multiSelect && !allowCustomAnswer && (
                        <button
                            type="button"
                            disabled={selectedIds.length === 0}
                            onClick={handleMultiSubmit}
                            className="w-full py-1.5 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-200 hover:bg-teal-500/30 disabled:opacity-40 text-[11px] font-semibold transition-colors"
                        >
                            Submit Selection ({selectedIds.length})
                        </button>
                    )}
                </>
            )}
        </motion.div>
    );
}

// ─── 10. Live Agentic Action Confirmation Card ───────────────────────────────
function AgentActionWidget({
    title,
    description,
    badge = 'Agentic Action',
    section,
    href,
    hrefLabel,
    download = false,
    secondaryHref,
    secondaryLabel,
    copyValue,
    onNavigateSection,
}) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        if (!copyValue) return;
        navigator.clipboard?.writeText(copyValue);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    return (
        <div className="my-2 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/[0.08] via-[#0b1018] to-teal-500/[0.06] p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                        <Wand2 size={9.5} aria-hidden="true" />
                        {badge}
                    </span>
                    <p className="text-[12px] font-bold text-neutral-100 leading-snug pt-0.5">{title}</p>
                    {description && (
                        <p className="text-[11px] text-neutral-400 leading-relaxed">{description}</p>
                    )}
                </div>
                <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            </div>

            {(section || href || copyValue) && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    {section && onNavigateSection && (
                        <button
                            type="button"
                            onClick={() => onNavigateSection(section)}
                            className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-200 hover:bg-teal-500/25 transition-colors"
                        >
                            <Compass size={11} aria-hidden="true" />
                            Jump to #{section}
                        </button>
                    )}
                    {href && (
                        <a
                            href={href}
                            download={download ? 'Ishan_Chakraborty_Resume.pdf' : undefined}
                            target={download ? undefined : '_blank'}
                            rel={download ? undefined : 'noopener noreferrer'}
                            className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/25 transition-colors"
                        >
                            {download ? <Download size={11} aria-hidden="true" /> : <ExternalLink size={11} aria-hidden="true" />}
                            {hrefLabel || 'Open'}
                        </a>
                    )}
                    {secondaryHref && (
                        <a
                            href={secondaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2.5 py-1 rounded-full bg-white/5 border border-neutral-700 text-neutral-200 hover:border-teal-500/40 transition-colors"
                        >
                            <Github size={11} aria-hidden="true" />
                            {secondaryLabel || 'GitHub'}
                        </a>
                    )}
                    {copyValue && (
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-1 text-[10.5px] font-medium px-2.5 py-1 rounded-full bg-white/5 border border-neutral-700 text-neutral-200 hover:border-teal-500/40 transition-colors"
                        >
                            {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                            {copied ? 'Copied' : 'Copy Again'}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

// ─── 11. Interactive Direct Enquiry Confirmation Card (Human-in-the-Loop) ───
function DirectEnquiryWidget({ inquiryType, subject, message: initialMessage, visitorProfile }) {
    const [draft, setDraft] = useState(initialMessage || '');
    const [sending, setSending] = useState(false);
    const [status, setStatus] = useState({ type: '', text: '' });

    const handleConfirmSend = async (e) => {
        e.preventDefault();
        if (sending || status.type === 'ok') return;
        const name = String(visitorProfile?.name || '').trim();
        const email = String(visitorProfile?.email || '').trim();
        const company = String(visitorProfile?.company || '').trim();
        if (!name || !email || !draft.trim()) {
            setStatus({ type: 'err', text: 'Please keep a short message before sending.' });
            return;
        }
        setSending(true);
        setStatus({ type: '', text: '' });
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    email,
                    company,
                    inquiryType: inquiryType || 'Hiring / Recruiter',
                    message: subject ? `[${subject}]\n\n${draft.trim()}` : draft.trim(),
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                setStatus({ type: 'ok', text: data.message || 'Sent directly to Ishan!' });
            } else {
                setStatus({ type: 'err', text: data.error || 'Could not send enquiry right now.' });
            }
        } catch {
            setStatus({ type: 'err', text: 'Network error. Try the Contact tab or email directly.' });
        } finally {
            setSending(false);
        }
    };

    return (
        <form
            onSubmit={handleConfirmSend}
            className="my-2 rounded-2xl border border-teal-500/35 bg-gradient-to-br from-teal-500/[0.08] via-[#0b1018] to-blue-500/[0.08] p-3.5 space-y-2.5"
        >
            <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-200">
                    <Mail size={10} aria-hidden="true" />
                    Direct Enquiry Draft
                </span>
                <span className="text-[10px] text-neutral-400 truncate">{inquiryType}</span>
            </div>

            {subject && <p className="text-xs font-bold text-neutral-100">{subject}</p>}

            {status.type === 'ok' ? (
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2.5 flex items-center gap-2 text-xs text-emerald-200">
                    <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                    <span>{status.text}</span>
                </div>
            ) : (
                <>
                    <textarea
                        rows={3}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        aria-label="Edit enquiry message to Ishan"
                        className="w-full rounded-xl bg-neutral-950/90 border border-neutral-800 focus:border-teal-500/55 focus:outline-none p-2.5 text-[11.5px] text-neutral-100 leading-relaxed resize-none"
                    />
                    {status.type === 'err' && (
                        <p className="text-[11px] text-rose-300 flex items-center gap-1">
                            <AlertCircle size={12} /> {status.text}
                        </p>
                    )}
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-neutral-400 truncate">
                            From: {visitorProfile?.name || 'Visitor'} ({visitorProfile?.email || 'Verified'})
                        </span>
                        <button
                            type="submit"
                            disabled={sending || !draft.trim()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-neutral-950 font-bold text-[11px] hover:brightness-110 disabled:opacity-50 transition-all shrink-0"
                        >
                            {sending ? <Loader2 size={11} className="animate-spin" /> : <Send size={11} />}
                            <span>{sending ? 'Sending…' : 'Confirm & Send'}</span>
                        </button>
                    </div>
                </>
            )}
        </form>
    );
}

// ─── 12. Dynamic FAQ Mini-Accordion Card Inside Chat ─────────────────────────
function FaqCardsWidget({ faqs = [], onNavigateSection, onSendPrompt }) {
    const [openIdx, setOpenIdx] = useState(0);
    if (!faqs.length) return null;

    return (
        <div className="my-2 rounded-2xl border border-neutral-800 bg-[#0c1018]/95 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
                    <HelpCircle size={11} aria-hidden="true" />
                    Dynamic Portfolio FAQ
                </span>
                {onNavigateSection && (
                    <button
                        type="button"
                        onClick={() => onNavigateSection('faq')}
                        className="text-[10px] text-teal-400 hover:underline"
                    >
                        View all FAQs →
                    </button>
                )}
            </div>
            <div className="space-y-1.5">
                {faqs.map((item, idx) => {
                    const isOpen = openIdx === idx;
                    return (
                        <div key={item.id || idx} className="rounded-xl border border-neutral-800/90 bg-neutral-950/75 overflow-hidden">
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                                className="w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left text-[11.5px] font-semibold text-neutral-100 hover:text-teal-200 transition-colors"
                            >
                                <span className="leading-snug">{item.question}</span>
                                <ChevronDown
                                    size={13}
                                    className={`shrink-0 text-teal-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                                />
                            </button>
                            {isOpen && (
                                <div className="px-2.5 pb-2.5 pt-1 border-t border-neutral-800/70 space-y-2">
                                    <p className="text-[11px] text-neutral-400 leading-relaxed">{item.answer}</p>
                                    {onSendPrompt && item.aiPrompt && (
                                        <button
                                            type="button"
                                            onClick={() => onSendPrompt(item.aiPrompt)}
                                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-300 hover:text-teal-200"
                                        >
                                            <Sparkles size={10} /> Deep-dive with AI →
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function ChatWidgetRenderer({ widget, onSendPrompt, onSwitchToContact, onNavigateSection, visitorProfile }) {
    if (!widget || !widget.type) return null;

    switch (widget.type) {
        case 'project_cards':
            return <ProjectCardsWidget projects={widget.projects} />;
        case 'project_compare':
            return <ProjectCompareWidget projects={widget.projects} />;
        case 'experience_cards':
            return <ExperienceCardsWidget experience={widget.experience} />;
        case 'skills_card':
            return <SkillsCardWidget categories={widget.categories} />;
        case 'jd_match_card':
            return <JdMatchCardWidget {...widget} />;
        case 'github_card':
            return <GithubCardWidget {...widget} />;
        case 'contact_card':
            return <ContactCardWidget {...widget} onSwitchToContact={onSwitchToContact} />;
        case 'tour_card':
            return <TourCardWidget {...widget} onSendPrompt={onSendPrompt} />;
        case 'clarifying_question':
            return <ClarifyingQuestionWidget {...widget} onSendPrompt={onSendPrompt} />;
        case 'agent_action_card':
            return <AgentActionWidget {...widget} onNavigateSection={onNavigateSection} />;
        case 'direct_enquiry_card':
            return <DirectEnquiryWidget {...widget} visitorProfile={visitorProfile} />;
        case 'faq_cards':
            return <FaqCardsWidget {...widget} onNavigateSection={onNavigateSection} onSendPrompt={onSendPrompt} />;
        default:
            return null;
    }
}
