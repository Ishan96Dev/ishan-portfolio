'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { Github, ExternalLink, Download, Layers, Sparkles, Globe, Monitor, X } from 'lucide-react';
import { resumeData } from '@/data/resume';
import { PreviewTooltip } from '@/components/ui/preview-tooltip';
import { CustomSelect } from '@/components/ui/custom-select';
import { CustomPagination } from '@/components/ui/custom-pagination';
import { useSitePreferences } from '@/context/site-preferences-context';
import { showAppToast } from '@/components/ui/toast-provider';

// Fallback live demo URLs when project.appLink is not set directly
const LIVE_DEMOS = {
    'SentimentScope NLP Analyzer': 'https://sentimentscope-nlp-sentiment-analysis-app.streamlit.app',
    'DocForge Web-to-PDF': 'https://ishan96dev.github.io/DocForge/',
    'AI Sentiment Analyzer': 'https://sentiment-aianalyzer.streamlit.app',
};

function ProjectCard({ project, t }) {
    const shouldReduceMotion = useReducedMotion();
    const liveUrl = project.appLink ?? LIVE_DEMOS[project.title];

    return (
        <motion.article
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            whileHover={shouldReduceMotion ? undefined : { y: -6, transition: { duration: 0.2, ease: 'easeOut' } }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="h-full w-full flex flex-col rounded-2xl bg-neutral-900/70 border border-neutral-800 hover:border-teal-500/40 hover:shadow-[0_8px_32px_rgba(20,184,166,0.08)] transition-all duration-300 overflow-hidden group"
            aria-label={project.title}
        >
            <PreviewTooltip
                variant="image"
                image={project.image}
                imageAlt={`${project.title} live preview`}
                title={project.title}
                badge={liveUrl ? t('liveApp') : project.downloadLink ? 'Desktop .exe' : t('github')}
                description={project.description}
                tags={project.tech}
                disabled={!project.image}
                className="block w-full"
            >
                <div className="relative h-48 flex-shrink-0 overflow-hidden">
                    {project.image ? (
                        <Image
                            src={project.image}
                            alt={`${project.title} preview`}
                            fill
                            loading="lazy"
                            quality={75}
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                    ) : (
                        <div className="w-full h-full bg-neutral-800 flex items-center justify-center">
                            <span className="text-neutral-600 text-sm">No preview</span>
                        </div>
                    )}
                    <div
                        className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-transparent to-transparent"
                        aria-hidden="true"
                    />
                </div>
            </PreviewTooltip>

            <div className="flex flex-col flex-1 p-4 sm:p-5 xl:p-6">
                <h3 className="font-bold text-neutral-100 text-base leading-tight mb-2">{project.title}</h3>

                <p className="text-neutral-400 text-sm leading-relaxed flex-1 mb-4">{project.description}</p>

                <ul className="flex flex-wrap gap-1.5 mb-5" aria-label={`Technologies: ${project.tech.join(', ')}`}>
                    {project.tech.map((tech) => (
                        <li
                            key={tech}
                            className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20"
                        >
                            {tech}
                        </li>
                    ))}
                </ul>

                <div className="flex items-center gap-3 mt-auto flex-wrap">
                    {project.link && (
                        <PreviewTooltip
                            variant="link"
                            url={project.link}
                            title={`${project.title.split('–')[0].trim()} — GitHub`}
                            badge="Source Code"
                            description={`Open source repository built with ${project.tech.slice(0, 4).join(', ')}.`}
                        >
                            <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`View ${project.title} on GitHub (opens in new tab)`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full border border-neutral-700 text-neutral-300 hover:border-teal-500/50 hover:text-teal-400 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-neutral-900"
                            >
                                <Github size={14} aria-hidden="true" />
                                {t('github')}
                            </a>
                        </PreviewTooltip>
                    )}
                    {liveUrl && (
                        <PreviewTooltip
                            variant="link"
                            url={liveUrl}
                            title={project.title}
                            badge="Live Deployment"
                            description={project.description}
                        >
                            <a
                                href={liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open live app for ${project.title} (opens in new tab)`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full bg-teal-500/20 border border-teal-500/40 text-teal-400 hover:bg-teal-500/30 hover:border-teal-500/60 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-1 focus-visible:ring-offset-neutral-900"
                            >
                                <ExternalLink size={14} aria-hidden="true" />
                                {t('liveApp')}
                            </a>
                        </PreviewTooltip>
                    )}
                    {project.downloadLink && (
                        <PreviewTooltip
                            variant="detail"
                            title="Direct .exe Release"
                            description="Downloads the latest compiled Windows 10/11 desktop app from GitHub Releases."
                        >
                            <a
                                href={project.downloadLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Download Windows executable (.exe) for ${project.title} from GitHub Releases`}
                                className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 hover:bg-blue-500/30 hover:border-blue-500/60 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-1 focus-visible:ring-offset-neutral-900"
                            >
                                <Download size={14} aria-hidden="true" />
                                {project.downloadLabel ?? 'Download .exe'}
                            </a>
                        </PreviewTooltip>
                    )}
                </div>
            </div>
        </motion.article>
    );
}

export function ProjectsSection() {
    const shouldReduceMotion = useReducedMotion();
    const { t } = useSitePreferences();

    const [category, setCategory] = useState('all'); // 'all' | 'live' | 'ai' | 'fullstack'
    const [agentQuery, setAgentQuery] = useState('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(6);

    // Listen for live agentic project filter actions from Ishan AI
    useEffect(() => {
        const onAgentAction = (event) => {
            const detail = event?.detail;
            if (!detail || detail.action !== 'filter_projects') return;
            const nextCat = ['all', 'live', 'ai', 'fullstack'].includes(detail.projectFilter)
                ? detail.projectFilter
                : 'all';
            const nextQ = String(detail.projectQuery || '').trim();
            setCategory(nextCat);
            setAgentQuery(nextQ);
            setPage(1);
            document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            showAppToast({
                title: nextQ ? `Projects → "${nextQ}"` : `Projects → ${nextCat.toUpperCase()}`,
                description: 'Filtered live by Ishan AI',
                tone: 'teal',
            });
        };
        window.addEventListener('ishan-agent-action', onAgentAction);
        return () => window.removeEventListener('ishan-agent-action', onAgentAction);
    }, []);

    const filteredProjects = useMemo(() => {
        let list = resumeData.projects || [];
        if (category === 'live') {
            list = list.filter((p) => Boolean(p.appLink || LIVE_DEMOS[p.title]));
        } else if (category === 'ai') {
            list = list.filter((p) =>
                p.tech.some((tk) => /ai|rag|openai|gpt|nlp|ml|mcp|agent|crew|milvus|scikit/i.test(tk))
            );
        } else if (category === 'fullstack') {
            list = list.filter((p) =>
                p.tech.some((tk) => /next|react|express|flask|fastapi|node|pywebview|windows|typescript/i.test(tk))
            );
        }
        if (agentQuery) {
            const q = agentQuery.toLowerCase();
            const qFiltered = list.filter((p) =>
                `${p.title} ${p.description} ${p.tech.join(' ')}`.toLowerCase().includes(q)
            );
            if (qFiltered.length > 0) list = qFiltered;
        }
        return list;
    }, [category, agentQuery]);

    const effectiveSize = pageSize === 'all' ? Math.max(1, filteredProjects.length) : pageSize;
    const totalPages = Math.max(1, Math.ceil(filteredProjects.length / effectiveSize));
    const safePage = Math.min(page, totalPages);

    const visibleProjects = useMemo(() => {
        if (pageSize === 'all') return filteredProjects;
        const start = (safePage - 1) * effectiveSize;
        return filteredProjects.slice(start, start + effectiveSize);
    }, [filteredProjects, pageSize, safePage, effectiveSize]);

    const categoryOptions = [
        { value: 'all', label: t('projectsAll'), icon: Layers },
        { value: 'live', label: t('projectsLive'), icon: Globe },
        { value: 'ai', label: t('projectsAi'), icon: Sparkles },
        { value: 'fullstack', label: t('projectsFullStack'), icon: Monitor },
    ];

    return (
        <section
            id="projects"
            aria-labelledby="projects-heading"
            className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 relative bg-background overflow-hidden"
        >
            <div
                className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] pointer-events-none"
                aria-hidden="true"
            />

            <div className="container mx-auto max-w-6xl relative z-10">
                <motion.div
                    initial={shouldReduceMotion ? undefined : { opacity: 0, y: 20 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="space-y-4 mb-10 text-center"
                >
                    <h2
                        id="projects-heading"
                        className="text-3xl md:text-5xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-400"
                    >
                        {t('projectsHeading')}
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">{t('projectsSub')}</p>
                </motion.div>

                {/* Filter Bar with Modern Custom Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Project categories">
                        {categoryOptions.map((opt) => {
                            const Icon = opt.icon;
                            const active = category === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                        setCategory(opt.value);
                                        setAgentQuery('');
                                        setPage(1);
                                    }}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                                        active
                                            ? 'bg-teal-500/15 border-teal-500/45 text-teal-300'
                                            : 'bg-neutral-900/70 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                                    }`}
                                >
                                    <Icon size={12} aria-hidden="true" />
                                    {opt.label}
                                </button>
                            );
                        })}
                        {agentQuery && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-purple-500/15 border border-purple-400/40 text-purple-200">
                                <span>AI Filter: {agentQuery}</span>
                                <button
                                    type="button"
                                    onClick={() => setAgentQuery('')}
                                    aria-label="Clear AI project filter"
                                    className="hover:text-white"
                                >
                                    <X size={12} />
                                </button>
                            </span>
                        )}
                    </div>

                    <div className="w-full sm:w-52 shrink-0 sm:hidden">
                        <CustomSelect
                            ariaLabel="Filter project category"
                            value={category}
                            onChange={(val) => {
                                setCategory(val);
                                setPage(1);
                            }}
                            options={categoryOptions}
                        />
                    </div>
                </div>

                {/* Paginated Uniform Project Grid */}
                <div
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 xl:gap-6 items-stretch"
                    role="list"
                    aria-label={t('projectsHeading')}
                >
                    {visibleProjects.map((project) => (
                        <div key={project.title} role="listitem" className="flex">
                            <ProjectCard project={project} t={t} />
                        </div>
                    ))}
                </div>

                {/* Modern Custom Pagination */}
                <CustomPagination
                    className="mt-8"
                    ariaLabel="Projects pagination"
                    totalItems={filteredProjects.length}
                    page={safePage}
                    pageSize={pageSize}
                    pageSizeOptions={[6, 9, 12]}
                    allowAll
                    onPageChange={(next) => {
                        setPage(next);
                        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    onPageSizeChange={(nextSize) => {
                        setPageSize(nextSize);
                        setPage(1);
                    }}
                />

                {/* CTA — view all on GitHub */}
                <motion.div
                    initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: 0.15 }}
                    className="text-center mt-10"
                >
                    <a
                        href="https://github.com/Ishan96Dev"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="View all projects on GitHub (opens in new tab)"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-neutral-700 text-neutral-300 font-medium text-sm hover:border-primary/50 hover:text-primary transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                        <Github size={16} aria-hidden="true" />
                        {t('viewAllGithub')}
                    </a>
                </motion.div>
            </div>
        </section>
    );
}
