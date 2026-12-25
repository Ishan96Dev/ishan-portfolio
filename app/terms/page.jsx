import { LegalPageShell } from '@/components/legal/legal-page-shell';

export const metadata = {
    title: 'Terms & Conditions',
    description:
        'Terms of use governing access to Ishan Chakraborty’s portfolio, live project demos, and Ishan AI assistant.',
};

export default function TermsPage() {
    return (
        <LegalPageShell
            activePath="/terms"
            badge="Terms of Use"
            title="Terms & Conditions"
            subtitle="Please read these terms carefully before using this portfolio website, downloadable resources, or the Ishan AI assistant."
        >
            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">1. Acceptance of Terms</h2>
                <p>
                    By accessing or interacting with this portfolio website, you agree to comply with these Terms &amp;
                    Conditions and our Privacy Policy. If you do not agree, please discontinue use of the site.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">2. Intellectual Property &amp; Copyright Policy</h2>
                <p>
                    Unless otherwise stated (such as open-source repositories licensed under MIT or Apache-2.0 on GitHub),
                    all original text, case studies, UI layouts, custom code, architecture diagrams, and resume materials on
                    this website are the intellectual property of <strong>Ishan Chakraborty</strong>. Company trademarks,
                    logos, and names (including Metropolitan Stock Exchange of India, Katonic.ai, and Sectona) belong to
                    their respective owners and are used solely for factual career attribution.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">3. Acceptable Use of Ishan AI Assistant</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                    <li>The AI assistant is provided exclusively to answer questions about Ishan Chakraborty&apos;s career, projects, skills, and hiring availability.</li>
                    <li>Users must not attempt prompt injection, automated scraping, denial-of-service flooding, credential stuffing, or unauthorized access to <code className="text-teal-300">/admin</code> or backend APIs.</li>
                    <li>Fair-use rate limits (per-minute and daily quotas) apply automatically to ensure service stability.</li>
                </ul>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">4. External Links &amp; Hyperlinking Policy</h2>
                <p>
                    This site links to external live demonstrations (Vercel, Streamlit, GitHub Pages), GitHub repositories,
                    LinkedIn, and employer websites. External sites operate under their own terms and privacy policies, and
                    Ishan Chakraborty does not assume liability for third-party uptime or content changes.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">5. Limitation of Liability</h2>
                <p>
                    All portfolio materials, open-source previews, and AI-generated summaries are provided on an &ldquo;as
                    is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind. In no event shall the
                    site owner be liable for indirect or consequential damages arising from site usage.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">6. Governing Law &amp; Jurisdiction</h2>
                <p>
                    These Terms shall be governed by and construed in accordance with the laws of <strong>India</strong>,
                    with exclusive jurisdiction vested in the competent courts of <strong>Mumbai, Maharashtra</strong>.
                </p>
            </section>
        </LegalPageShell>
    );
}
