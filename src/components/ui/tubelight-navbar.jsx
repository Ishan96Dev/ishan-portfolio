'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link as LinkIcon, User, Briefcase, Mail, Home, FolderKanban, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSitePreferences } from '@/context/site-preferences-context';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { AccessibilityMenu } from '@/components/ui/accessibility-menu';

export function TubelightNavbar() {
    const [activeTab, setActiveTab] = useState('Home');
    const [isScrolled, setIsScrolled] = useState(false);
    const shouldReduceMotion = useReducedMotion();
    const { t } = useSitePreferences();

    useEffect(() => {
        const sectionToTab = [
            { id: 'hero', tab: 'Home' },
            { id: 'about', tab: 'About' },
            { id: 'skills', tab: 'Skills' },
            { id: 'experience', tab: 'Experience' },
            { id: 'projects', tab: 'Projects' },
            { id: 'github', tab: 'Projects' },
            { id: 'architecture', tab: 'Projects' },
            { id: 'exploring', tab: 'Projects' },
            { id: 'faq', tab: 'FAQ' },
            { id: 'contact', tab: 'Contact' },
        ];
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
            const docEl = document.documentElement;
            const vh = window.innerHeight || 800;
            if (window.scrollY + vh >= docEl.scrollHeight - 100) {
                setActiveTab('Contact');
                return;
            }
            const bandTop = 64;
            const bandBottom = vh * 0.68;
            let bestTab = 'Home';
            let bestOverlap = -1;
            for (const entry of sectionToTab) {
                const el = document.getElementById(entry.id);
                if (!el) continue;
                const rect = el.getBoundingClientRect();
                const overlap = Math.max(0, Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop));
                if (overlap > bestOverlap) {
                    bestOverlap = overlap;
                    bestTab = entry.tab;
                }
            }
            setActiveTab(bestTab);
        };
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems = [
        { id: 'Home', label: t('navHome'), url: '#hero', icon: Home },
        { id: 'About', label: t('navAbout'), url: '#about', icon: User },
        { id: 'Skills', label: t('navSkills'), url: '#skills', icon: LinkIcon },
        { id: 'Experience', label: t('navExperience'), url: '#experience', icon: Briefcase },
        { id: 'Projects', label: t('navProjects'), url: '#projects', icon: FolderKanban },
        { id: 'FAQ', label: t('navFaq'), url: '#faq', icon: HelpCircle },
        { id: 'Contact', label: t('navContact'), url: '#contact', icon: Mail },
    ];

    return (
        <nav
            aria-label="Main navigation"
            className={cn(
                'fixed top-0 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-0.75rem)] transition-all duration-300',
                isScrolled ? 'pt-2.5 sm:pt-3.5' : 'pt-3.5 sm:pt-5'
            )}
        >
            <div className="flex items-center gap-0.5 sm:gap-1 lg:gap-1.5 bg-[#090d14]/90 md:bg-[#090d14]/80 border border-white/12 backdrop-blur-xl py-1.5 px-2 rounded-full shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
                {navItems.map((item) => {
                    const isActive = activeTab === item.id;
                    const Icon = item.icon;

                    return (
                        <a
                            key={item.id}
                            href={item.url}
                            onClick={() => setActiveTab(item.id)}
                            aria-current={isActive ? 'page' : undefined}
                            aria-label={item.label}
                            className={cn(
                                'relative inline-flex items-center justify-center cursor-pointer text-xs lg:text-[13px] font-semibold leading-none px-2 py-2 sm:px-3 lg:px-4 rounded-full transition-colors whitespace-nowrap',
                                'text-white/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background',
                                isActive && 'bg-white/10 text-primary'
                            )}
                        >
                            <span className="hidden md:inline leading-none" aria-hidden="true">
                                {item.label}
                            </span>
                            <span className="md:hidden inline-flex items-center" aria-hidden="true">
                                <Icon size={17} />
                            </span>

                            {isActive && (
                                <motion.div
                                    layoutId="lamp"
                                    className="absolute inset-0 w-full bg-primary/5 rounded-full -z-10"
                                    transition={
                                        shouldReduceMotion
                                            ? { duration: 0 }
                                            : { type: 'spring', stiffness: 320, damping: 30 }
                                    }
                                    aria-hidden="true"
                                >
                                    <div
                                        className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-t-full"
                                        aria-hidden="true"
                                    >
                                        <div className="absolute w-12 h-6 bg-primary/20 rounded-full blur-md -top-2 -left-2" />
                                        <div className="absolute w-8 h-6 bg-primary/20 rounded-full blur-md -top-1" />
                                        <div className="absolute w-4 h-4 bg-primary/20 rounded-full blur-sm top-0 left-2" />
                                    </div>
                                </motion.div>
                            )}
                        </a>
                    );
                })}

                <span className="h-5 w-px bg-white/15 mx-1 sm:mx-1.5 shrink-0" aria-hidden="true" />

                <div className="flex items-center gap-1.5 shrink-0">
                    <LanguageSwitcher />
                    <AccessibilityMenu />
                </div>
            </div>
        </nav>
    );
}
