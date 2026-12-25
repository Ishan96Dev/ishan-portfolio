'use client';

import Link from 'next/link';
import { ArrowLeft, Calendar, ShieldCheck } from 'lucide-react';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { AccessibilityMenu } from '@/components/ui/accessibility-menu';
import { Footer } from '@/components/ui/footer';
import { useSitePreferences } from '@/context/site-preferences-context';

const LEGAL_LINKS = [
    { href: '/privacy-policy', key: 'privacyPolicy' },
    { href: '/terms', key: 'termsConditions' },
    { href: '/disclaimer', key: 'disclaimer' },
    { href: '/accessibility-statement', key: 'accessibilityStatement' },
    { href: '/security-policy', key: 'securityPolicy' },
    { href: '/sitemap', key: 'htmlSitemap' },
];

export function LegalPageShell({
    activePath,
    badge = 'Legal & Compliance',
    title,
    subtitle,
    lastUpdated = 'December 25, 2026',
    children,
}) {
    const { t } = useSitePreferences();

    return (
        <div className="min-h-screen bg-[#07090d] text-neutral-100 flex flex-col">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:z-[9999] focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:font-semibold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
                {t('skipToMain')}
            </a>

            <header className="sticky top-0 z-40 border-b border-neutral-800/90 bg-[#07090d]/95 backdrop-blur-md">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-medium text-neutral-200 hover:border-teal-500/45 hover:text-teal-300 transition-colors"
                    >
                        <ArrowLeft size={14} aria-hidden="true" />
                        <span>Ishan Chakraborty</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <AccessibilityMenu />
                    </div>
                </div>
            </header>

            <main id="main-content" className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
                {/* Breadcrumb & Hero */}
                <div className="space-y-4">
                    <nav aria-label="Breadcrumb" className="text-xs text-neutral-400 flex items-center gap-2">
                        <Link href="/" className="hover:text-teal-400 transition-colors">
                            {t('navHome')}
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span className="text-neutral-200 font-medium">{title}</span>
                    </nav>

                    <div className="rounded-2xl border border-neutral-800/90 bg-gradient-to-br from-teal-500/10 via-[#0c1018] to-blue-500/10 p-6 sm:p-8 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 font-semibold">
                                <ShieldCheck size={13} aria-hidden="true" />
                                {badge}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-neutral-800 text-neutral-400">
                                <Calendar size={12} aria-hidden="true" />
                                Last Updated: {lastUpdated}
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-neutral-100">{title}</h1>
                        {subtitle && <p className="text-sm sm:text-base text-neutral-400 max-w-3xl leading-relaxed">{subtitle}</p>}
                    </div>

                    {/* Cross-links to all Legal & GIGW Pages */}
                    <nav aria-label="Legal documents navigation" className="flex flex-wrap gap-1.5">
                        {LEGAL_LINKS.map((item) => {
                            const active = activePath === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                                        active
                                            ? 'bg-teal-500/15 border-teal-500/45 text-teal-300'
                                            : 'bg-neutral-900/70 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                                    }`}
                                >
                                    {t(item.key)}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Policy Content */}
                <article className="rounded-2xl border border-neutral-800/90 bg-[#0c1018] p-5 sm:p-8 space-y-6 text-sm text-neutral-300 leading-relaxed">
                    {children}
                </article>
            </main>

            <Footer />
        </div>
    );
}
