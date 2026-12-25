import { LegalPageShell } from '@/components/legal/legal-page-shell';

export const metadata = {
    title: 'Cyber Security & Responsible Disclosure Policy',
    description:
        'VAPT hardening controls, OWASP security headers, CI/CD automated vulnerability gates, and responsible vulnerability disclosure.',
};

export default function SecurityPolicyPage() {
    return (
        <LegalPageShell
            activePath="/security-policy"
            badge="VAPT & OWASP Hardened"
            title="Cyber Security & Responsible Disclosure Policy"
            subtitle="Overview of defensive security controls, automated VA/CA/GIGW pipelines, and how security researchers can responsibly report vulnerabilities."
        >
            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">1. Defensive Architecture &amp; Controls</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                        <strong>Transport &amp; Browser Hardening:</strong> Strict <code className="text-teal-300">Content-Security-Policy</code> (with{' '}
                        <code className="text-teal-300">base-uri</code>, <code className="text-teal-300">form-action</code>,{' '}
                        <code className="text-teal-300">frame-ancestors</code>, <code className="text-teal-300">object-src &apos;none&apos;</code>),
                        2-year HSTS Preload, <code className="text-teal-300">X-Frame-Options: SAMEORIGIN</code>,{' '}
                        <code className="text-teal-300">X-Content-Type-Options: nosniff</code>, COOP/CORP isolation, and suppressed{' '}
                        <code className="text-teal-300">X-Powered-By</code> server fingerprinting.
                    </li>
                    <li>
                        <strong>API &amp; AI Guardrails:</strong> Strict Same-Origin verification, sliding-window per-IP rate
                        limiting, input sanitization, SSRF protection (private IP/loopback blocking on link preview fetches),
                        and server-side system prompt isolation preventing secret leakage or prompt override.
                    </li>
                    <li>
                        <strong>Owner-Only Authentication:</strong> The <code className="text-teal-300">/admin</code> analytics
                        &amp; inbox route enforces constant-time credential verification, email allow-listing, and HMAC-SHA256
                        signed <code className="text-teal-300">HttpOnly; SameSite=Lax; Secure</code> session cookies.
                    </li>
                </ul>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">2. Continuous Automated CI/CD Security Gates</h2>
                <p>Every commit to <code className="text-teal-300">main</code> passes automated GitHub Actions verification:</p>
                <ul className="list-disc pl-5 space-y-1.5">
                    <li><strong>Dependency VA:</strong> <code className="text-teal-300">npm audit --audit-level=high</code> and Trivy CVE filesystem scan.</li>
                    <li><strong>Secret Scanning:</strong> Gitleaks full-history secret detection.</li>
                    <li><strong>GIGW 3.0, VA/CA &amp; Optimization Gate:</strong> Custom automated scanner verifying headers, API auth/origin/SSRF controls, static SAST rules, WCAG 2.1 AA landmarks, and performance budgets.</li>
                    <li><strong>Accessibility Gate:</strong> <code className="text-teal-300">pa11y-ci</code> WCAG 2.1 AA audit against live production builds.</li>
                </ul>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">3. Responsible Vulnerability Disclosure (RFC 9116)</h2>
                <p>
                    If you discover a potential security vulnerability, please report it confidentially to{' '}
                    <a
                        href="mailto:ishanchakraborty2496@gmail.com?subject=Security%20Vulnerability%20Report"
                        className="text-teal-400 hover:underline font-medium"
                    >
                        ishanchakraborty2496@gmail.com
                    </a>{' '}
                    (also published at{' '}
                    <a href="/.well-known/security.txt" className="text-teal-400 hover:underline font-mono">
                        /.well-known/security.txt
                    </a>
                    ). Please include reproduction steps, impact assessment, and allow reasonable remediation time before
                    public disclosure. Good-faith testing that avoids disrupting service or accessing other users&apos; data
                    is welcome.
                </p>
            </section>
        </LegalPageShell>
    );
}
