import './globals.css';
import { Inter, Space_Grotesk } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { PortfolioVisitTracker } from '@/components/portfolio-visit-tracker';
import { SitePreferencesProvider } from '@/context/site-preferences-context';
import { ScrollUxControls } from '@/components/ui/scroll-ux';
import { ToastViewport } from '@/components/ui/toast-provider';

const inter = Inter({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-inter',
    display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
    subsets: ['latin'],
    weight: ['400', '500', '700'],
    variable: '--font-space-grotesk',
    display: 'swap',
});

export const metadata = {
    metadataBase: new URL('https://ishan-portfolio.vercel.app'),
    title: {
        default: 'Ishan Chakraborty | AI/ML, Frontend & Backend Engineer | FinTech & QA Specialist',
        template: '%s | Ishan Chakraborty',
    },
    description:
        'Portfolio of Ishan Chakraborty — AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer. Full Stack Developer (Next.js, Python, Node.js), RAG & Agentic AI Engineer, and AI/ML Testing Specialist based in Mumbai, India.',
    keywords: [
        'Ishan Chakraborty',
        'AI/ML Engineer',
        'Frontend Engineer',
        'Backend Engineer',
        'FinTech Specialist',
        'QA Engineer',
        'Full Stack Developer',
        'Next.js',
        'Python',
        'Node.js',
        'RAG Engineer',
        'Agentic AI Engineer',
        'AI/ML Testing Specialist',
        'Metropolitan Stock Exchange of India',
        'MSE',
        'VAPT',
        'MS SQL Server',
        'Mumbai',
        'Portfolio',
        'FastAPI',
        'React',
        'OpenAI',
        'LangChain',
    ],
    authors: [{ name: 'Ishan Chakraborty', url: 'https://github.com/Ishan96Dev' }],
    creator: 'Ishan Chakraborty',
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: 'https://ishan-portfolio.vercel.app',
        siteName: 'Ishan Chakraborty Portfolio',
        title: 'Ishan Chakraborty | AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer',
        description:
            'Full Stack Developer (Next.js, Python, Node.js) | RAG & Agentic AI Engineer | AI/ML Testing Specialist.',
        images: [
            {
                url: '/og-image.png',
                width: 1200,
                height: 630,
                alt: 'Ishan Chakraborty Portfolio',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Ishan Chakraborty | AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer',
        description:
            'Full Stack Developer (Next.js, Python, Node.js) | RAG & Agentic AI Engineer | AI/ML Testing Specialist.',
        images: ['/og-image.png'],
        creator: '@Ishan96Dev',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    icons: {
        icon: '/favicon.svg',
    },
    alternates: {
        canonical: 'https://ishan-portfolio.vercel.app',
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
            <head>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'Person',
                            name: 'Ishan Chakraborty',
                            url: 'https://ishan-portfolio.vercel.app',
                            jobTitle: 'AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer',
                            description:
                                'Full Stack Developer (Next.js, Python, Node.js) | RAG & Agentic AI Engineer | AI/ML Testing Specialist',
                            address: {
                                '@type': 'PostalAddress',
                                addressLocality: 'Mumbai',
                                addressRegion: 'Maharashtra',
                                addressCountry: 'IN',
                            },
                            sameAs: [
                                'https://github.com/Ishan96Dev',
                                'https://www.linkedin.com/in/ishan-chakraborty-0085571a1',
                            ],
                            knowsAbout: [
                                'AI/ML Engineering',
                                'Frontend Engineering',
                                'Backend Engineering',
                                'FinTech Systems',
                                'QA Engineering',
                                'AI/ML Testing',
                                'RAG Systems',
                                'Agentic AI',
                                'Next.js',
                                'Python',
                                'Node.js',
                                'C#',
                                'MS SQL Server',
                                'VAPT & Cybersecurity',
                                'OpenAI API',
                                'LangChain',
                                'FastAPI',
                            ],
                        }),
                    }}
                />
            </head>
            <body className="font-sans" suppressHydrationWarning>
                <SitePreferencesProvider>
                    {children}
                    <ScrollUxControls />
                    <ToastViewport />
                    <PortfolioVisitTracker />
                </SitePreferencesProvider>
                <Analytics />
                <SpeedInsights />
            </body>
        </html>
    );
}
