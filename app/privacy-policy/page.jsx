import { LegalPageShell } from '@/components/legal/legal-page-shell';

export const metadata = {
    title: 'Privacy Policy',
    description:
        'Privacy Policy and DPDP Act 2023 / GDPR data handling disclosures for Ishan Chakraborty’s portfolio and Ishan AI assistant.',
};

export default function PrivacyPolicyPage() {
    return (
        <LegalPageShell
            activePath="/privacy-policy"
            badge="Privacy & DPDP 2023"
            title="Privacy Policy"
            subtitle="Transparent overview of how visitor telemetry, chatbot check-in details, and contact enquiries are collected, processed, protected, and deleted on ishan-portfolio."
        >
            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">1. Overview &amp; Data Controller</h2>
                <p>
                    This portfolio website (<strong>ishan-portfolio</strong>) is owned and operated by{' '}
                    <strong>Ishan Chakraborty</strong> (Mumbai, Maharashtra, India). We respect your privacy and adhere to
                    the principles of the <strong>Digital Personal Data Protection Act, 2023 (India)</strong>, GIGW 3.0
                    privacy guidelines, and international data protection standards (GDPR).
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">2. Information We Collect</h2>
                <ul className="list-disc pl-5 space-y-2 text-neutral-300">
                    <li>
                        <strong>Voluntary Chatbot Check-In &amp; Contact Forms:</strong> When you unlock the interactive{' '}
                        <em>Ishan AI</em> portfolio assistant or submit a contact enquiry, you provide your{' '}
                        <strong>Full Name</strong>, <strong>Email Address</strong>, optional{' '}
                        <strong>Company / Role</strong>, and your messages/feedback so Ishan can follow up on recruiting,
                        consulting, or engineering collaborations.
                    </li>
                    <li>
                        <strong>Portfolio Analytics &amp; Network Telemetry:</strong> To protect against abuse, enforce rate
                        limits, and understand portfolio reach, first-party analytics record visited pages/sections, scroll
                        depth, session duration, outbound link clicks (e.g. Resume PDF, GitHub, LinkedIn), browser/device
                        class, approximate geo-location (city/country), IP/network routing metadata, and reverse DNS/ISP.
                    </li>
                    <li>
                        <strong>Local Browser Preferences:</strong> Selected language (among 13 supported languages), GIGW
                        accessibility preferences (font scaling, high contrast, reduced motion), and local chat thread
                        history are stored strictly in your browser&apos;s <code className="text-teal-300">localStorage</code> /{' '}
                        <code className="text-teal-300">sessionStorage</code>.
                    </li>
                </ul>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">3. How Your Information Is Used</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                    <li>To respond to hiring, freelance, FinTech, and AI/ML collaboration enquiries.</li>
                    <li>To generate grounded AI responses via NVIDIA NIM APIs strictly scoped to Ishan&apos;s portfolio.</li>
                    <li>To prevent automated abuse, spam, prompt injection, and denial-of-service attacks.</li>
                    <li>To monitor site performance, accessibility, and aggregate AI token usage inside the owner-only <code className="text-teal-300">/admin</code> dashboard.</li>
                </ul>
                <p className="text-neutral-400">
                    We <strong>never sell, rent, or broker</strong> your personal data to advertisers or third-party data
                    brokers.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">4. Third-Party Sub-Processors &amp; Storage</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                        <strong>Vercel Inc.:</strong> Application hosting, private encrypted Blob storage for admin logs,
                        and privacy-friendly Web Analytics &amp; Speed Insights.
                    </li>
                    <li>
                        <strong>NVIDIA NIM API:</strong> Processes chat prompts transiently to generate Ishan AI answers.
                        Do not submit passwords, financial account numbers, or confidential PII in chat prompts.
                    </li>
                </ul>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">5. Data Security &amp; Access Controls</h2>
                <p>
                    All traffic is enforced over HTTPS/TLS with strict HSTS, CSP, Same-Origin validation, rate limiting, and
                    HMAC-SHA256 signed HttpOnly admin sessions restricted exclusively to Ishan Chakraborty&apos;s authorized
                    owner email addresses.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">6. Your Rights &amp; Data Erasure</h2>
                <p>
                    Under India&apos;s DPDP Act 2023 and GDPR, you have the right to request access to, correction of, or
                    permanent deletion of your visitor check-in, chat transcripts, or contact enquiries at any time. Email{' '}
                    <a
                        href="mailto:ishanchakraborty2496@gmail.com?subject=Privacy%20%2F%20Data%20Deletion%20Request"
                        className="text-teal-400 hover:underline font-medium"
                    >
                        ishanchakraborty2496@gmail.com
                    </a>{' '}
                    and your records will be erased within 72 hours.
                </p>
            </section>
        </LegalPageShell>
    );
}
