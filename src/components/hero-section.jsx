'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, Github, Linkedin, Mail } from 'lucide-react';
import { TextScramble } from './ui/text-scramble';
import { SparklesText } from './ui/sparkles-text';
import profileImg from '@/assets/profile1.jpeg';
import { resumeData } from '@/data/resume';
import { useSitePreferences } from '@/context/site-preferences-context';

const SOCIAL_ICON_MAP = { GitHub: Github, LinkedIn: Linkedin, Email: Mail };

export function HeroSection() {
    // WCAG 2.3.3 — respect OS reduced-motion preference
    const shouldReduceMotion = useReducedMotion();
    const { t } = useSitePreferences();

    const fadeInUp = shouldReduceMotion
        ? {}
        : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

    const fadeIn = shouldReduceMotion
        ? {}
        : { initial: { opacity: 0 }, animate: { opacity: 1 } };

    const slideUp = shouldReduceMotion
        ? {}
        : { initial: { y: '100%' }, animate: { y: 0 } };

    const scaleIn = shouldReduceMotion
        ? {}
        : { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 } };

    return (
        <section
            id="hero"
            aria-labelledby="hero-name"
            className="min-h-[calc(100dvh-1rem)] lg:min-h-screen flex items-center justify-center px-4 sm:px-6 md:px-10 lg:px-12 pt-24 pb-12 md:pt-24 md:pb-12 lg:pt-20 lg:pb-8 overflow-hidden relative"
        >
            {/* Decorative background — hidden from AT */}
            <div className="absolute inset-0 bg-background" aria-hidden="true">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]" />
            </div>

            <div className="container max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 lg:gap-12 items-center">

                {/* Left Content */}
                <div className="space-y-5 sm:space-y-6 lg:space-y-7 z-10 order-2 md:order-1 md:col-span-7 min-w-0">

                    {/* Availability indicator — pixel-centered dot and text */}
                    <motion.div
                        {...fadeInUp}
                        transition={{ duration: 0.5 }}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium leading-none w-fit"
                    >
                        <span className="relative inline-flex items-center justify-center h-2 w-2 shrink-0" aria-hidden="true">
                            <span className="motion-safe:animate-ping absolute inset-0 rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        <span className="inline-flex items-center gap-1.5 leading-none">
                            <span className="text-emerald-400 font-semibold leading-none">{t('heroAvailable')}</span>
                            <span className="text-muted-foreground leading-none">{t('heroForProjects')}</span>
                        </span>
                    </motion.div>

                    <div className="space-y-2">
                        {/* WCAG 1.3.1 — single h1 for the page; id used by aria-labelledby on section */}
                        <h1
                            id="hero-name"
                            className="text-4xl sm:text-5xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tighter leading-[1.08]"
                        >
                            <div className="overflow-hidden pt-1">
                                <motion.div
                                    {...slideUp}
                                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                >
                                    {/* WCAG 1.3.1 — TextScramble hides random chars from AT via aria-hidden;
                                        the outer span with aria-label exposes the final readable text */}
                                    <TextScramble className="block text-foreground">{t('heroFirstName')}</TextScramble>
                                </motion.div>
                            </div>
                            <div className="overflow-hidden pt-1">
                                <motion.div
                                    {...slideUp}
                                    transition={{
                                        duration: 0.8,
                                        delay: shouldReduceMotion ? 0 : 0.1,
                                        ease: [0.16, 1, 0.3, 1],
                                    }}
                                >
                                    <span className="block text-muted-foreground">{t('heroLastName')}</span>
                                </motion.div>
                            </div>
                        </h1>

                        <motion.div
                            {...fadeIn}
                            transition={{ delay: shouldReduceMotion ? 0 : 0.4 }}
                            className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-2xl mt-3 sm:mt-4 space-y-2"
                        >
                            <div>
                                <SparklesText text={resumeData.title} />
                            </div>
                            <p className="text-xs sm:text-sm lg:text-base opacity-85 leading-relaxed">
                                {resumeData.subtitle}
                            </p>
                        </motion.div>
                    </div>

                    {/* Social icons row */}
                    <motion.div
                        {...fadeIn}
                        transition={{ delay: shouldReduceMotion ? 0 : 0.6 }}
                        className="flex items-center gap-3 flex-wrap"
                        role="list"
                        aria-label="Social profiles"
                    >
                        {resumeData.social.map((social) => {
                            const Icon = SOCIAL_ICON_MAP[social.name] || social.icon;
                            return (
                                <a
                                    key={social.name}
                                    href={social.url}
                                    target={social.url.startsWith('mailto') ? undefined : '_blank'}
                                    rel={social.url.startsWith('mailto') ? undefined : 'noopener noreferrer'}
                                    role="listitem"
                                    // WCAG 1.1.1, 4.1.2 — descriptive accessible name for icon-only link
                                    aria-label={`${social.name} profile${social.url.startsWith('mailto') ? '' : ' (opens in new tab)'}`}
                                    className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/40 hover:text-primary transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background"
                                >
                                    {/* WCAG 1.1.1 — icon is decorative; accessible name is on the <a> */}
                                    <Icon size={20} aria-hidden="true" />
                                </a>
                            );
                        })}
                    </motion.div>

                    {/* CTA: Download Resume only */}
                    <motion.div
                        {...fadeIn}
                        transition={{ delay: shouldReduceMotion ? 0 : 0.7 }}
                        className="flex items-center gap-4 flex-wrap"
                    >
                        <a
                            href="/Ishan_Chakraborty_Resume.pdf"
                            download="Ishan_Chakraborty_Resume.pdf"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all duration-300 hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                            <Download size={16} aria-hidden="true" />
                            {t('downloadResume')}
                        </a>
                    </motion.div>
                </div>

                {/* Right Image */}
                <motion.div
                    {...scaleIn}
                    transition={{ duration: 1, delay: shouldReduceMotion ? 0 : 0.2 }}
                    className="relative flex justify-center md:justify-end order-1 md:order-2 md:col-span-5"
                >
                    <div className="relative w-full max-w-[240px] sm:max-w-[290px] md:max-w-[290px] lg:max-w-[360px] xl:max-w-[420px] max-h-[340px] sm:max-h-[400px] md:max-h-[410px] lg:max-h-[490px] xl:max-h-[550px] aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 group">
                        <div
                            className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 opacity-60"
                            aria-hidden="true"
                        />
                        <Image
                            src={profileImg}
                            alt="Ishan Chakraborty — profile photo"
                            fill
                            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                            sizes="(max-width: 768px) 100vw, 448px"
                            priority
                        />
                        {/* Decorative glow — hidden from AT */}
                        <div
                            className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"
                            aria-hidden="true"
                        />
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
