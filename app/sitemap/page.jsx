import Link from 'next/link';
import { LegalPageShell } from '@/components/legal/legal-page-shell';

export const metadata = {
    title: 'Sitemap',
    description: 'GIGW 3.0 HTML Sitemap listing all sections, interactive features, and compliance pages on Ishan Chakraborty’s portfolio.',
};

const SITEMAP_GROUPS = [
    {
        heading: 'Portfolio Sections',
        items: [
            { label: 'Home & Hero Overview', href: '/#hero', desc: 'Headline, availability status, and one-click Resume PDF download' },
            { label: 'About Me', href: '/#about', desc: 'Professional biography, career statistics, and focus areas' },
            { label: 'Technical Skills', href: '/#skills', desc: 'Interactive domain-grouped matrix across AI/ML, Full Stack, FinTech, QA, and DevOps' },
            { label: 'Professional Experience', href: '/#experience', desc: 'Career timeline at MSE, Katonic.ai, and Sectona with company profiles' },
            { label: 'Featured Projects (Paginated)', href: '/#projects', desc: 'Category-filtered, paginated showcase of live AI, web, and desktop applications' },
            { label: 'GitHub Activity (Paginated)', href: '/#github', desc: 'Live contribution graph, language stats, and paginated public repositories' },
            { label: 'System Architecture', href: '/#architecture', desc: 'RAG pipelines, multi-agent architectures, and FinTech data systems' },
            { label: 'Currently Exploring', href: '/#exploring', desc: 'Active research in MCP servers, agentic orchestration, and LLM security' },
            { label: 'Contact', href: '/#contact', desc: 'Direct contact form, email, phone, LinkedIn, and GitHub links' },
        ],
    },
    {
        heading: 'Legal, GIGW 3.0 & Compliance Pages',
        items: [
            { label: 'Privacy Policy', href: '/privacy-policy', desc: 'DPDP Act 2023 & GDPR-aligned telemetry, chatbot check-in, and data erasure policy' },
            { label: 'Terms & Conditions', href: '/terms', desc: 'Acceptable use, intellectual property, AI assistant terms, and governing law' },
            { label: 'Disclaimer & AI Transparency Notice', href: '/disclaimer', desc: 'Personal representation clarity and AI output transparency' },
            { label: 'Accessibility Statement & Screen Reader Access', href: '/accessibility-statement', desc: 'WCAG 2.1 AA conformance, screen readers table, and keyboard shortcuts' },
            { label: 'Cyber Security & Responsible Disclosure Policy', href: '/security-policy', desc: 'VAPT headers, CI/CD security gates, and RFC 9116 vulnerability reporting' },
            { label: 'HTML Sitemap', href: '/sitemap', desc: 'Complete human-readable directory of all site pages' },
        ],
    },
    {
        heading: 'Machine-Readable Endpoints & Owner Portal',
        items: [
            { label: 'XML Sitemap (/sitemap.xml)', href: '/sitemap.xml', desc: 'Search engine XML sitemap index' },
            { label: 'Robots Policy (/robots.txt)', href: '/robots.txt', desc: 'Crawler access directives' },
            { label: 'Security Disclosure (/.well-known/security.txt)', href: '/.well-known/security.txt', desc: 'RFC 9116 machine-readable security contact' },
            { label: 'Owner Admin & Analytics (/admin)', href: '/admin', desc: 'Owner-only GA4 analytics, AI token telemetry, and visitor inbox' },
        ],
    },
];

export default function HtmlSitemapPage() {
    return (
        <LegalPageShell
            activePath="/sitemap"
            badge="GIGW 3.0 Directory"
            title="Sitemap"
            subtitle="Complete hierarchical directory of all sections, legal disclosures, accessibility documentation, and machine-readable files."
        >
            <div className="space-y-8">
                {SITEMAP_GROUPS.map((group) => (
                    <section key={group.heading} className="space-y-3">
                        <h2 className="text-lg font-bold text-neutral-100 border-b border-neutral-800 pb-2">
                            {group.heading}
                        </h2>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {group.items.map((item) => (
                                <li
                                    key={item.href}
                                    className="rounded-xl bg-neutral-950/80 border border-neutral-800/90 p-3.5 hover:border-teal-500/40 transition-colors"
                                >
                                    <Link
                                        href={item.href}
                                        className="font-semibold text-teal-300 hover:text-teal-200 transition-colors block"
                                    >
                                        {item.label}
                                    </Link>
                                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{item.desc}</p>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </LegalPageShell>
    );
}
