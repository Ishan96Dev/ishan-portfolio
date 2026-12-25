import { LegalPageShell } from '@/components/legal/legal-page-shell';

export const metadata = {
    title: 'Disclaimer',
    description:
        'Portfolio disclaimer, employer attribution clarity, and AI transparency notice for Ishan Chakraborty.',
};

export default function DisclaimerPage() {
    return (
        <LegalPageShell
            activePath="/disclaimer"
            badge="Transparency & Disclaimer"
            title="Disclaimer & AI Transparency Notice"
            subtitle="Clarification regarding personal portfolio content, professional attributions, and AI-assisted responses."
        >
            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">1. Personal Portfolio Representation</h2>
                <p>
                    This website is the personal professional portfolio of <strong>Ishan Chakraborty</strong>. All opinions,
                    personal open-source projects, design choices, and technical descriptions presented here are strictly
                    personal and do not represent official statements, endorsements, or proprietary disclosures of current or
                    former employers—including the Metropolitan Stock Exchange of India (MSE), Katonic.ai, or Sectona.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">2. AI Assistant Accuracy Disclaimer</h2>
                <p>
                    The integrated <em>Ishan AI</em> chatbot uses large language models via NVIDIA NIM grounded in Ishan&apos;s
                    verified resume and project data, with multilingual support across 13 languages. While strict guardrails
                    and tool-calling ground every response, AI-generated summaries or translations may occasionally contain
                    minor phrasing inaccuracies. For official hiring verification, salary/contract negotiations, or technical
                    references, always confirm directly via{' '}
                    <a href="mailto:ishanchakraborty2496@gmail.com" className="text-teal-400 hover:underline">
                        ishanchakraborty2496@gmail.com
                    </a>
                    .
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">3. No Financial or Investment Advice</h2>
                <p>
                    References to financial markets, stock exchange dashboards, or FinTech engineering projects (e.g.
                    MDash, market tickers, stock dashboards) describe software engineering architecture only and do not
                    constitute investment, trading, or financial advice.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">4. Live Demo Previews</h2>
                <p>
                    Hover link previews fetch live web snapshots of linked project URLs on demand. Third-party platforms
                    (Streamlit Cloud, Vercel Hobby deployments, external websites) may occasionally sleep or rate-limit
                    requests outside our control.
                </p>
            </section>
        </LegalPageShell>
    );
}
