'use client';

import React, { memo, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { PreviewTooltip } from '@/components/ui/preview-tooltip';

const KNOWN_LINK_PREVIEWS = [
    { match: 'mseindia.com', title: 'Metropolitan Stock Exchange of India (MSE)', badge: 'Official Site', description: 'SEBI-regulated national stock exchange operating across Equities, Derivatives, Currency, Debt, and SME markets (SX40 benchmark).' },
    { match: 'katonic.ai', title: 'Katonic.ai — Enterprise AI & MLOps', badge: 'Official Site', description: 'Sovereign enterprise Generative AI and MLOps platform for building, testing, and governing LLM agents.' },
    { match: 'sectona.com', title: 'Sectona — Privileged Access Management', badge: 'Official Site', description: 'Cybersecurity platform delivering PAM, endpoint privilege security, and session governance.' },
    { match: 'creator-nexus-studio.vercel.app', title: 'Creator Nexus Studio (Live App)', badge: 'Live App', description: 'Dual YouTube & Instagram creator portfolio studio with SSE live sync, HD players, Recharts insights & Nexus AI.' },
    { match: 'relaynest.ishanrock1234.workers.dev', title: 'RelayNest (Live App)', badge: 'Live App', description: 'No-code Telegram bot builder, React Flow automation studio, RAG Knowledge Base & AI agents on Cloudflare Workers.' },
    { match: 'yesbill.vercel.app', title: 'YesBill — AI Billing Tracker', badge: 'Live App', description: 'Full-stack household service tracker with daily delivery logs, auto monthly bills, PDF invoices & AI summaries.' },
    { match: 'ishan96dev.github.io/docforge', title: 'DocForge Web-to-PDF', badge: 'Live App', description: 'Intelligent open-source website crawler that converts documentation & web pages into structured PDFs.' },
    { match: 'github.com/ishan96dev', title: 'Ishan96Dev on GitHub', badge: 'GitHub', description: 'Source repositories, releases, CI/CD workflows, and open-source AI/Full Stack projects by Ishan Chakraborty.' },
    { match: 'linkedin.com/in/ishan-chakraborty', title: 'Ishan Chakraborty — LinkedIn', badge: 'LinkedIn', description: 'Professional profile, career history at MSE & Katonic.ai, and direct networking.' },
];

function getLinkPreviewMeta(href, label) {
    const low = String(href || '').toLowerCase();
    const hit = KNOWN_LINK_PREVIEWS.find((k) => low.includes(k.match));
    if (hit) return hit;
    return {
        title: label || '',
        badge: 'Live Web',
        description: '',
    };
}

/**
 * XSS-safe React Markdown renderer supporting every chat formatting type:
 * - Headings (h1–h4), paragraphs, horizontal rules
 * - Bold, italic, strikethrough, inline code, safe external links
 * - Fenced code blocks with language badge + 1-click Copy button
 * - Bullet, numbered, and task checkbox lists
 * - Blockquotes & callouts (> **Note:**, > **Tip:**, etc.)
 * - Responsive GFM Tables
 */

function isSafeUrl(url) {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    return (
        trimmed.startsWith('https://') ||
        trimmed.startsWith('http://') ||
        trimmed.startsWith('mailto:') ||
        trimmed.startsWith('/') ||
        trimmed.startsWith('#')
    );
}

function CodeBlock({ language, code }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            /* ignore clipboard errors */
        }
    };

    return (
        <div className="my-2.5 rounded-xl overflow-hidden border border-neutral-700/80 bg-neutral-950/90">
            <div className="flex items-center justify-between px-3 py-1.5 bg-neutral-900/90 border-b border-neutral-800 text-[11px]">
                <span className="font-mono uppercase tracking-wider text-teal-400/90">
                    {language || 'code'}
                </span>
                <button
                    type="button"
                    onClick={handleCopy}
                    aria-label="Copy code block"
                    className="inline-flex items-center gap-1 text-neutral-400 hover:text-neutral-100 transition-colors px-1.5 py-0.5 rounded hover:bg-white/5"
                >
                    {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
            </div>
            <pre className="p-3 overflow-x-auto text-xs leading-relaxed font-mono text-neutral-200">
                <code>{code}</code>
            </pre>
        </div>
    );
}

function renderInline(text, keyPrefix = 'in') {
    if (!text) return null;
    // Tokenize inline code, links, bold, strikethrough, italic
    const pattern =
        /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\n]+\*)/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    let idx = 0;

    while ((match = pattern.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        const token = match[0];
        const key = `${keyPrefix}-${idx++}`;

        if (token.startsWith('`') && token.endsWith('`')) {
            parts.push(
                <code
                    key={key}
                    className="px-1.5 py-0.5 rounded bg-white/10 text-teal-300 font-mono text-[11.5px]"
                >
                    {token.slice(1, -1)}
                </code>
            );
        } else if (token.startsWith('[')) {
            const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
            if (linkMatch && isSafeUrl(linkMatch[2])) {
                const href = linkMatch[2].trim();
                const external = href.startsWith('http://') || href.startsWith('https://');
                const meta = getLinkPreviewMeta(href, linkMatch[1]);
                parts.push(
                    external ? (
                        <PreviewTooltip
                            key={key}
                            variant="link"
                            url={href}
                            title={meta.title}
                            badge={meta.badge}
                            description={meta.description}
                            className="inline"
                        >
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-teal-400 hover:text-teal-300 underline underline-offset-2 decoration-teal-500/40 transition-colors"
                            >
                                {linkMatch[1]}
                                <ExternalLink size={10} className="inline flex-shrink-0" aria-hidden="true" />
                            </a>
                        </PreviewTooltip>
                    ) : (
                        <a
                            key={key}
                            href={href}
                            className="inline-flex items-center gap-0.5 text-teal-400 hover:text-teal-300 underline underline-offset-2 decoration-teal-500/40 transition-colors"
                        >
                            {linkMatch[1]}
                        </a>
                    )
                );
            } else {
                parts.push(token);
            }
        } else if (token.startsWith('**') && token.endsWith('**')) {
            parts.push(
                <strong key={key} className="font-semibold text-neutral-100">
                    {renderInline(token.slice(2, -2), `${key}-b`)}
                </strong>
            );
        } else if (token.startsWith('~~') && token.endsWith('~~')) {
            parts.push(
                <del key={key} className="text-neutral-500 line-through">
                    {token.slice(2, -2)}
                </del>
            );
        } else if (token.startsWith('*') && token.endsWith('*')) {
            parts.push(
                <em key={key} className="italic text-neutral-200">
                    {token.slice(1, -1)}
                </em>
            );
        } else {
            parts.push(token);
        }

        lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }
    return parts;
}

function parseTableRow(line) {
    return line
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((cell) => cell.trim());
}

export const ChatMarkdown = memo(function ChatMarkdown({ content, isStreaming = false }) {
    if (!content) return null;

    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const blocks = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        // 1. Fenced code block
        if (line.trim().startsWith('```')) {
            const lang = line.trim().slice(3).trim();
            const codeLines = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i]);
                i++;
            }
            if (i < lines.length) i++; // skip closing fence
            blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
            continue;
        }

        // 2. Empty line
        if (!line.trim()) {
            i++;
            continue;
        }

        // 3. Horizontal rule
        if (/^(\s*[-*_]\s*){3,}$/.test(line)) {
            blocks.push({ type: 'hr' });
            i++;
            continue;
        }

        // 4. Headings
        const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
        if (headingMatch) {
            blocks.push({ type: 'heading', level: headingMatch[1].length, text: headingMatch[2].trim() });
            i++;
            continue;
        }

        // 5. GFM Table
        if (
            line.includes('|') &&
            i + 1 < lines.length &&
            /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])
        ) {
            const headers = parseTableRow(line);
            i += 2;
            const rows = [];
            while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
                rows.push(parseTableRow(lines[i]));
                i++;
            }
            blocks.push({ type: 'table', headers, rows });
            continue;
        }

        // 6. Blockquote / Callout
        if (line.trim().startsWith('>')) {
            const qLines = [];
            while (i < lines.length && lines[i].trim().startsWith('>')) {
                qLines.push(lines[i].trim().replace(/^>\s?/, ''));
                i++;
            }
            blocks.push({ type: 'blockquote', text: qLines.join('\n') });
            continue;
        }

        // 7. Unordered / Task List
        if (/^\s*[-*•]\s+/.test(line)) {
            const items = [];
            while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
                const raw = lines[i].replace(/^\s*[-*•]\s+/, '');
                const task = raw.match(/^\[( |x|X)\]\s+(.+)$/);
                if (task) {
                    items.push({ checked: task[1].toLowerCase() === 'x', text: task[2] });
                } else {
                    items.push({ text: raw });
                }
                i++;
            }
            blocks.push({ type: 'ul', items });
            continue;
        }

        // 8. Ordered List
        if (/^\s*\d+\.\s+/.test(line)) {
            const items = [];
            while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
                i++;
            }
            blocks.push({ type: 'ol', items });
            continue;
        }

        // 9. Paragraph
        const pLines = [line];
        i++;
        while (
            i < lines.length &&
            lines[i].trim() &&
            !lines[i].trim().startsWith('```') &&
            !/^(#{1,4})\s+/.test(lines[i]) &&
            !lines[i].trim().startsWith('>') &&
            !/^\s*[-*•]\s+/.test(lines[i]) &&
            !/^\s*\d+\.\s+/.test(lines[i]) &&
            !/^(\s*[-*_]\s*){3,}$/.test(lines[i])
        ) {
            if (lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
                break;
            }
            pLines.push(lines[i]);
            i++;
        }
        blocks.push({ type: 'p', text: pLines.join(' ') });
    }

    return (
        <div className="space-y-2 text-[13px] leading-relaxed text-neutral-300 break-words">
            {blocks.map((block, idx) => {
                if (block.type === 'code') {
                    return <CodeBlock key={idx} language={block.lang} code={block.code} />;
                }
                if (block.type === 'hr') {
                    return <hr key={idx} className="my-2.5 border-neutral-800" />;
                }
                if (block.type === 'heading') {
                    const cls =
                        block.level === 1
                            ? 'text-base font-bold text-neutral-100 mt-2'
                            : block.level === 2
                              ? 'text-sm font-bold text-neutral-100 mt-2'
                              : 'text-[13px] font-semibold text-teal-300 mt-1.5';
                    return (
                        <div key={idx} className={cls}>
                            {renderInline(block.text, `h-${idx}`)}
                        </div>
                    );
                }
                if (block.type === 'table') {
                    return (
                        <div key={idx} className="my-2 overflow-x-auto rounded-lg border border-neutral-800 max-w-full">
                            <table className="min-w-full text-left text-[11.5px] border-collapse">
                                <thead className="bg-neutral-900/90 text-neutral-200 border-b border-neutral-800">
                                    <tr>
                                        {block.headers.map((h, hi) => (
                                            <th key={hi} className="px-2.5 py-2 font-semibold whitespace-nowrap">
                                                {renderInline(h, `th-${idx}-${hi}`)}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-800/70">
                                    {block.rows.map((row, ri) => (
                                        <tr key={ri} className="hover:bg-white/[0.02]">
                                            {row.map((cell, ci) => (
                                                <td key={ci} className="px-2.5 py-1.5 text-neutral-300 align-top whitespace-normal">
                                                    {renderInline(cell, `td-${idx}-${ri}-${ci}`)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    );
                }
                if (block.type === 'blockquote') {
                    return (
                        <blockquote
                            key={idx}
                            className="my-2 pl-3 py-1.5 pr-2.5 border-l-2 border-teal-500/70 bg-teal-500/[0.06] rounded-r-lg text-neutral-300 text-xs leading-relaxed"
                        >
                            {renderInline(block.text, `bq-${idx}`)}
                        </blockquote>
                    );
                }
                if (block.type === 'ul') {
                    return (
                        <ul key={idx} className="space-y-1 pl-1">
                            {block.items.map((item, ii) => (
                                <li key={ii} className="flex items-start gap-2">
                                    {typeof item.checked === 'boolean' ? (
                                        <span
                                            className={`mt-0.5 inline-flex w-3.5 h-3.5 rounded items-center justify-center border text-[9px] flex-shrink-0 ${
                                                item.checked
                                                    ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                                                    : 'border-neutral-600 text-transparent'
                                            }`}
                                            aria-hidden="true"
                                        >
                                            ✓
                                        </span>
                                    ) : (
                                        <span
                                            className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-400/80 flex-shrink-0"
                                            aria-hidden="true"
                                        />
                                    )}
                                    <span className="flex-1">{renderInline(item.text, `ul-${idx}-${ii}`)}</span>
                                </li>
                            ))}
                        </ul>
                    );
                }
                if (block.type === 'ol') {
                    return (
                        <ol key={idx} className="space-y-1 list-decimal list-inside marker:text-teal-400 marker:font-semibold">
                            {block.items.map((item, ii) => (
                                <li key={ii}>{renderInline(item, `ol-${idx}-${ii}`)}</li>
                            ))}
                        </ol>
                    );
                }
                const isLastBlock = idx === blocks.length - 1;
                return (
                    <p key={idx} className="leading-relaxed">
                        {renderInline(block.text, `p-${idx}`)}
                        {isStreaming && isLastBlock && (
                            <span
                                aria-hidden="true"
                                className="inline-block w-1.5 h-3.5 bg-teal-400 align-middle ml-1 rounded-[1px] animate-pulse"
                            />
                        )}
                    </p>
                );
            })}
        </div>
    );
});
