'use client';

import Link from 'next/link';
import { resumeData } from '@/data/resume';
import { Mail, ShieldCheck } from 'lucide-react';
import { useSitePreferences } from '@/context/site-preferences-context';

export function Footer() {
    const { t } = useSitePreferences();

    return (
        <footer className="relative border-t border-white/10 bg-black/40 backdrop-blur-xl mt-12 sm:mt-20">
            <div className="container max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-24 sm:py-12 md:px-10 lg:px-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-8 mb-10 sm:mb-12">
                    <div className="space-y-4 sm:col-span-2 lg:col-span-1">
                        <p className="text-2xl font-bold tracking-tighter text-foreground" aria-label="Ishan Chakraborty">
                            IC.
                        </p>
                        <p className="text-muted-foreground text-sm max-w-xs">{t('footerTagline')}</p>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/10 border border-teal-500/25 text-[11px] font-medium text-teal-300">
                            <ShieldCheck size={12} aria-hidden="true" />
                            <span>{t('gigwBadge')}</span>
                        </div>
                    </div>

                    {/* Footer navigation — separate landmark from main nav */}
                    <nav aria-label="Footer navigation">
                        <h2 className="font-semibold text-foreground mb-4">{t('footerNavigation')}</h2>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>
                                <Link href="/#hero" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('navHome')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#about" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('navAbout')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#skills" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('navSkills')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#experience" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('navExperience')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#projects" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('navProjects')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#github" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('github')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/#contact" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('navContact')}
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    {/* Legal & GIGW Compliance Links */}
                    <nav aria-label="Legal and compliance pages">
                        <h2 className="font-semibold text-foreground mb-4">{t('footerLegal')}</h2>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>
                                <Link href="/privacy-policy" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('privacyPolicy')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('termsConditions')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/disclaimer" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('disclaimer')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/accessibility-statement" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('accessibilityStatement')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/security-policy" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('securityPolicy')}
                                </Link>
                            </li>
                            <li>
                                <Link href="/sitemap" className="hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded">
                                    {t('htmlSitemap')}
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    <div className="space-y-4">
                        <h2 className="font-semibold text-foreground">{t('footerContact')}</h2>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li>
                                <a
                                    href={`mailto:${resumeData.email}`}
                                    className="hover:text-primary transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
                                >
                                    <Mail size={14} className="flex-shrink-0" aria-hidden="true" />
                                    <span className="break-all sm:break-normal">{resumeData.email}</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`mailto:${resumeData.emailAlt}`}
                                    className="hover:text-primary transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
                                >
                                    <Mail size={14} className="flex-shrink-0" aria-hidden="true" />
                                    <span className="break-all lg:break-normal">
                                        {resumeData.emailAlt} <span className="text-xs opacity-70">(Alt)</span>
                                    </span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`tel:${resumeData.phone}`}
                                    className="hover:text-primary transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                        focusable="false"
                                    >
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                    </svg>
                                    {resumeData.phone}
                                </a>
                            </li>
                            <li className="inline-flex items-center gap-2">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    focusable="false"
                                >
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                    <circle cx="12" cy="10" r="3" />
                                </svg>
                                {resumeData.location}
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h2 className="font-semibold text-foreground">{t('footerSocials')}</h2>
                        <div className="flex gap-3 flex-wrap" role="list" aria-label="Social profiles">
                            {resumeData.social.map((social, index) => {
                                const Icon = social.icon;
                                return (
                                    <a
                                        key={index}
                                        href={social.url}
                                        target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                                        rel={social.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                                        role="listitem"
                                        aria-label={`${social.name} profile${social.url.startsWith('mailto:') ? '' : ' (opens in new tab)'}`}
                                        className="p-2 rounded-full bg-white/5 hover:bg-white/10 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-black"
                                    >
                                        <Icon size={18} aria-hidden="true" />
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-muted-foreground">
                    <p>
                        &copy; {new Date().getFullYear()} Ishan Chakraborty. {t('rightsReserved')}
                    </p>
                    <p className="text-center md:text-right">
                        Last Reviewed &amp; Updated: Dec 2026 · Next.js, React &amp; Tailwind CSS
                    </p>
                </div>
            </div>
        </footer>
    );
}
