import { LegalPageShell } from '@/components/legal/legal-page-shell';

export const metadata = {
    title: 'Accessibility Statement & Screen Reader Access',
    description:
        'GIGW 3.0 & WCAG 2.1 Level AA accessibility statement, screen reader compatibility table, and keyboard navigation guide.',
};

const SCREEN_READERS = [
    { name: 'NVDA (NonVisual Desktop Access)', platform: 'Windows', type: 'Free / Open Source', url: 'https://www.nvaccess.org/' },
    { name: 'JAWS (Job Access With Speech)', platform: 'Windows', type: 'Commercial', url: 'https://www.freedomscientific.com/products/software/jaws/' },
    { name: 'VoiceOver', platform: 'macOS / iOS', type: 'Built-in (Free)', url: 'https://www.apple.com/accessibility/vision/' },
    { name: 'TalkBack', platform: 'Android', type: 'Built-in (Free)', url: 'https://support.google.com/accessibility/android/' },
    { name: 'Windows Narrator', platform: 'Windows 10 / 11', type: 'Built-in (Free)', url: 'https://support.microsoft.com/en-us/windows/complete-guide-to-narrator' },
];

export default function AccessibilityStatementPage() {
    return (
        <LegalPageShell
            activePath="/accessibility-statement"
            badge="GIGW 3.0 & WCAG 2.1 AA"
            title="Accessibility Statement & Screen Reader Access"
            subtitle="Our commitment to universal digital accessibility aligned with Guidelines for Indian Government Websites (GIGW 3.0), IS 17802, and W3C WCAG 2.1 Level AA."
        >
            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">1. Conformance Status</h2>
                <p>
                    This portfolio is engineered to conform to <strong>WCAG 2.1 Level AA</strong> and{' '}
                    <strong>GIGW 3.0</strong> accessibility requirements, verified automatically in CI/CD via{' '}
                    <code className="text-teal-300">pa11y-ci</code> and custom compliance scans on every commit.
                </p>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">2. Built-In Accessibility &amp; Multilingual Controls</h2>
                <p>
                    Click the <strong>Accessibility icon</strong> in the top navigation bar on any page to adjust:
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                    <li><strong>Font Scaling (A- / Reset / A+):</strong> Scale text smoothly from 85% up to 130% without horizontal clipping.</li>
                    <li><strong>Contrast &amp; Vision Modes:</strong> High Contrast (WCAG AAA enhanced outlines), Grayscale, and Invert Colors.</li>
                    <li><strong>Reading &amp; Motor Aids:</strong> Highlight &amp; Underline Links, Readable Letter/Line Spacing, Pause All Animations, and Strong Focus Rings.</li>
                    <li><strong>13-Language Multilingual Support:</strong> Instant switching across English, Hindi, Marathi, Gujarati, Bengali, Kannada, Tamil, Telugu, Punjabi, Malayalam, Oriya, Assamese, and Urdu (full RTL direction support) — synchronized with the Ishan AI chatbot and voice dictation.</li>
                </ul>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">3. Keyboard Navigation Shortcuts</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    {[
                        ['Tab / Shift + Tab', 'Move forward or backward across links, buttons, and custom dropdowns'],
                        ['Enter / Space', 'Activate buttons, custom selects, tabs, and accordion items'],
                        ['Arrow Keys (↑ / ↓)', 'Navigate inside custom Language, Filter, and Page Size menus'],
                        ['Ctrl + K / Cmd + K', 'Toggle the Ishan AI Assistant from anywhere on the portfolio'],
                        ['Escape', 'Close open dropdowns, tooltips, or the Ishan AI messenger dialog'],
                        ['Skip to Main Content', 'Press Tab on initial page load to jump past the navigation bar'],
                    ].map(([keys, desc]) => (
                        <div key={keys} className="rounded-xl bg-neutral-950/80 border border-neutral-800 p-3 space-y-1">
                            <p className="font-mono font-semibold text-teal-300">{keys}</p>
                            <p className="text-neutral-400">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="space-y-3">
                <h2 className="text-lg font-bold text-neutral-100">4. Screen Reader Access (GIGW 3.0)</h2>
                <p>
                    This website uses semantic HTML5 landmarks (<code className="text-teal-300">&lt;header&gt;</code>,{' '}
                    <code className="text-teal-300">&lt;nav&gt;</code>, <code className="text-teal-300">&lt;main&gt;</code>,{' '}
                    <code className="text-teal-300">&lt;footer&gt;</code>), WAI-ARIA attributes, live regions, and descriptive{' '}
                    <code className="text-teal-300">alt</code> text to work seamlessly with assistive screen readers:
                </p>
                <div className="overflow-x-auto rounded-xl border border-neutral-800">
                    <table className="w-full min-w-[540px] text-left text-xs border-collapse">
                        <thead>
                            <tr className="bg-neutral-950 border-b border-neutral-800 text-neutral-400">
                                <th className="py-2.5 px-3 font-semibold">Screen Reader</th>
                                <th className="py-2.5 px-3 font-semibold">Platform</th>
                                <th className="py-2.5 px-3 font-semibold">License</th>
                                <th className="py-2.5 px-3 font-semibold">Website</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-800/70">
                            {SCREEN_READERS.map((sr) => (
                                <tr key={sr.name}>
                                    <td className="py-2.5 px-3 font-medium text-neutral-200">{sr.name}</td>
                                    <td className="py-2.5 px-3 text-neutral-400">{sr.platform}</td>
                                    <td className="py-2.5 px-3 text-neutral-400">{sr.type}</td>
                                    <td className="py-2.5 px-3">
                                        <a
                                            href={sr.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-teal-400 hover:underline"
                                        >
                                            Official Link
                                        </a>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="space-y-2.5">
                <h2 className="text-lg font-bold text-neutral-100">5. Accessibility Feedback &amp; Contact</h2>
                <p>
                    If you encounter any accessibility barrier on this site, please report it to{' '}
                    <a
                        href="mailto:ishanchakraborty2496@gmail.com?subject=Accessibility%20Feedback"
                        className="text-teal-400 hover:underline font-medium"
                    >
                        ishanchakraborty2496@gmail.com
                    </a>{' '}
                    with the page URL and assistive technology used. We aim to respond within 2 business days.
                </p>
            </section>
        </LegalPageShell>
    );
}
