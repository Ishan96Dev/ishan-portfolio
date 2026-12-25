'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
    Home,
    MessageSquare,
    Mail,
    X,
    Send,
    Square,
    Maximize2,
    Minimize2,
    Sparkles,
    Mic,
    MicOff,
    Volume2,
    VolumeX,
    Copy,
    Check,
    RotateCcw,
    ThumbsUp,
    ThumbsDown,
    Plus,
    History,
    Trash2,
    Download,
    ChevronDown,
    ChevronRight,
    BrainCircuit,
    Wrench,
    Briefcase,
    Code2,
    Compass,
    FileText,
    ExternalLink,
    Github,
    Linkedin,
    SlidersHorizontal,
} from 'lucide-react';
import profileImg from '@/assets/profile1.jpeg';
import { resumeData } from '@/data/resume';
import { ChatMarkdown } from './markdown-renderer';
import { ChatWidgetRenderer } from './chat-widgets';

const STORAGE_KEY = 'ishan_ai_messenger_threads_v1';
const GREETING_DISMISSED_KEY = 'ishan_ai_greeting_dismissed_v1';

const SECTION_PROMPTS = {
    hero: {
        greeting: "Hi! I'm Ishan AI — ask about Ishan's MSE work, live AI apps, or paste a JD!",
        prompts: [
            'What does Ishan build at MSE?',
            'Show featured live AI projects',
            'Start a guided portfolio tour',
        ],
    },
    about: {
        greeting: 'Want a quick recruiter summary or a Job Description (JD) fit check?',
        prompts: [
            'Summarize Ishan for a recruiter',
            'Paste a JD to analyze role fit',
            'What domains does Ishan specialize in?',
        ],
    },
    skills: {
        greeting: 'Exploring skills? Ask how Ishan applies Next.js, Python, C#, or RAG in production.',
        prompts: [
            'Break down Ishan’s AI/ML & RAG stack',
            'How does Ishan use MS SQL & VAPT?',
            'Show QA & LLM testing expertise',
        ],
    },
    experience: {
        greeting: 'Ask about MDash, MDash Copilot, Bulk/Block Deals, or VAPT at MSE!',
        prompts: [
            'Deep dive into MDash & MDash Copilot',
            'Tell me about Ishan’s .exe desktop tools',
            'What did Ishan build at Katonic.ai?',
        ],
    },
    projects: {
        greeting: 'Curious about Creator Nexus Studio, RelayNest, or YesBill? Ask or compare them!',
        prompts: [
            'Compare Creator Nexus Studio vs RelayNest',
            'Show all projects with live apps',
            'Explain the MCP OpenAI Image Generator',
        ],
    },
    github: {
        greeting: 'Want a live summary of Ishan’s newest GitHub repos and tech stack?',
        prompts: [
            'Fetch live GitHub activity',
            'Tell me about creator-nexus-studio',
            'Show Ishan’s open-source AI repos',
        ],
    },
    architecture: {
        greeting: 'Want an engineering deep-dive on Ishan’s RAG, Agentic AI, or Backend architecture?',
        prompts: [
            'Explain Ishan’s RAG & vector DB pipeline',
            'How does RelayNest handle AI workflows?',
            'Walk through MSE full-stack architecture',
        ],
    },
    exploring: {
        greeting: 'Ask about Ishan’s work with MCP servers, Agentic AI, or Linux/Rust exploration!',
        prompts: [
            'What MCP & Agentic AI work has Ishan shipped?',
            'Show Ishan’s latest live AI projects',
            'How can I contact or hire Ishan?',
        ],
    },
    contact: {
        greeting: 'Ready to connect? Use my Contact tab or grab Ishan’s Resume PDF in one click!',
        prompts: [
            'Get Resume PDF & contact details',
            'What roles is Ishan open to?',
            'Summarize Ishan’s core strengths',
        ],
    },
};

const SLASH_COMMANDS = [
    { cmd: '/mse', desc: 'MSE Sr. Executive role, MDash & VAPT work', prompt: 'Tell me about Ishan’s Sr. Executive (Technology) experience at Metropolitan Stock Exchange of India (MSE) including MDash, Inspection App, desktop .exe tools, and VAPT.' },
    { cmd: '/projects', desc: 'Showcase featured live AI & full-stack apps', prompt: 'Show me Ishan’s featured projects with live app links.' },
    { cmd: '/compare', desc: 'Compare Creator Nexus Studio, RelayNest & YesBill', prompt: 'Compare Creator Nexus Studio, RelayNest, and YesBill side-by-side.' },
    { cmd: '/jd', desc: 'Analyze a Job Description against Ishan’s profile', insertOnly: 'Match this Job Description against Ishan’s profile:\n' },
    { cmd: '/skills', desc: 'Inspect Ishan’s technical skills matrix', prompt: 'Show Ishan’s complete technical skills matrix.' },
    { cmd: '/github', desc: 'Fetch live GitHub repos & stats', prompt: 'Fetch Ishan’s live GitHub activity and latest repositories.' },
    { cmd: '/tour', desc: 'Start an interactive Guided Portfolio Tour', prompt: 'Start a guided portfolio tour starting with Ishan’s experience section.' },
    { cmd: '/resume', desc: 'Download Resume PDF & contact links', prompt: 'Share Ishan’s Resume PDF and contact links.' },
    { cmd: '/contact', desc: 'Switch to the direct Contact tab', localAction: 'contact' },
    { cmd: '/clear', desc: 'Start a fresh chat conversation', localAction: 'new_thread' },
];

const VISITOR_MODES = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'recruiter', label: 'Recruiter', icon: Briefcase },
    { id: 'engineer', label: 'Engineer', icon: Code2 },
];

function createEmptyThread() {
    return {
        id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: 'New Conversation',
        updatedAt: Date.now(),
        messages: [],
    };
}

function stripMarkdownForSpeech(md) {
    return String(md || '')
        .replace(/```[\s\S]*?```/g, ' code block omitted ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[#*_~`>|]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function ThinkingAccordion({ thinking, isStreaming }) {
    const [open, setOpen] = useState(false);
    if (!thinking) return null;

    return (
        <div className="mb-2 rounded-lg border border-neutral-800/90 bg-neutral-950/70 overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-[11px] text-neutral-400 hover:text-neutral-200 transition-colors"
            >
                <span className="inline-flex items-center gap-1.5 font-medium">
                    <BrainCircuit size={12} className={`text-purple-400 ${isStreaming ? 'animate-pulse' : ''}`} />
                    {isStreaming ? 'Reasoning…' : 'View Reasoning'}
                </span>
                {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            </button>
            {open && (
                <div className="px-2.5 pb-2.5 pt-1 border-t border-neutral-800/80 text-[11px] font-mono text-neutral-400 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
                    {thinking}
                </div>
            )}
        </div>
    );
}

export function IshanChatbot() {
    const shouldReduceMotion = useReducedMotion();

    // Shell state
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState('home'); // 'home' | 'chat' | 'contact'
    const [activeSection, setActiveSection] = useState('hero');
    const [showGreeting, setShowGreeting] = useState(false);

    // Chat state
    const [mode, setMode] = useState('overview');
    const [threads, setThreads] = useState(() => [createEmptyThread()]);
    const [activeThreadId, setActiveThreadId] = useState('');
    const [showThreadsDrawer, setShowThreadsDrawer] = useState(false);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [statusNote, setStatusNote] = useState('');
    const [rateMeta, setRateMeta] = useState(null);
    const [errorBanner, setErrorBanner] = useState('');
    const [suggestions, setSuggestions] = useState([]);

    // Message interactions
    const [copiedMsgId, setCopiedMsgId] = useState(null);
    const [speakingMsgId, setSpeakingMsgId] = useState(null);
    const [feedbackMap, setFeedbackMap] = useState({});
    const [exportedToast, setExportedToast] = useState(false);

    // Voice input (Web Speech API)
    const [voiceSupported, setVoiceSupported] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);

    // Contact tab state
    const [contactForm, setContactForm] = useState({
        name: '',
        email: '',
        inquiryType: 'Hiring / Recruiter',
        message: '',
    });
    const [contactStatus, setContactStatus] = useState('');
    const [copiedDirectEmail, setCopiedDirectEmail] = useState(false);

    // Refs
    const abortRef = useRef(null);
    const scrollEndRef = useRef(null);
    const textareaRef = useRef(null);

    const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
    const messages = useMemo(() => activeThread?.messages ?? [], [activeThread]);

    // 1. Hydrate threads from localStorage
    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setThreads(parsed);
                    setActiveThreadId(parsed[0].id);
                    return;
                }
            }
        } catch {
            /* ignore storage errors */
        }
        const initial = createEmptyThread();
        setThreads([initial]);
        setActiveThreadId(initial.id);
    }, []);

    // Persist threads
    useEffect(() => {
        if (!activeThreadId || threads.length === 0) return;
        try {
            // Keep latest 12 threads, bounded size
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads.slice(0, 12)));
        } catch {
            /* ignore quota errors */
        }
    }, [threads, activeThreadId]);

    // 2. Detect Web Speech API support
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SR) setVoiceSupported(true);
        }
    }, []);

    // 3. Proactive dismissible greeting bubble after 2.5s
    useEffect(() => {
        try {
            if (window.sessionStorage.getItem(GREETING_DISMISSED_KEY)) return;
        } catch {
            /* ignore */
        }
        const timer = setTimeout(() => {
            setShowGreeting(true);
        }, 2500);
        return () => clearTimeout(timer);
    }, []);

    // 4. Section-aware detector across the portfolio (works reliably even for tall sections)
    useEffect(() => {
        const sectionIds = Object.keys(SECTION_PROMPTS);
        const detectActive = () => {
            const pivot = window.innerHeight * 0.35;
            let current = 'hero';
            for (const id of sectionIds) {
                const el = document.getElementById(id);
                if (!el) continue;
                const rect = el.getBoundingClientRect();
                if (rect.top <= pivot && rect.bottom > 80) {
                    current = id;
                }
            }
            setActiveSection(current);
        };

        detectActive();
        let rafId = null;
        const onScroll = () => {
            if (rafId) return;
            rafId = window.requestAnimationFrame(() => {
                rafId = null;
                detectActive();
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (rafId) window.cancelAnimationFrame(rafId);
        };
    }, []);

    // 5. Global keyboard shortcuts: Ctrl/Cmd+K to toggle, Esc to close
    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsOpen((prev) => {
                    const next = !prev;
                    if (next) setShowGreeting(false);
                    return next;
                });
            } else if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen]);

    // Auto-scroll chat to bottom
    useEffect(() => {
        if (activeTab === 'chat' && isOpen) {
            scrollEndRef.current?.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
        }
    }, [messages.length, isStreaming, activeTab, isOpen, shouldReduceMotion]);

    // Clean up TTS on unmount/close
    useEffect(() => {
        if (!isOpen && typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setSpeakingMsgId(null);
        }
    }, [isOpen]);

    const dismissGreeting = () => {
        setShowGreeting(false);
        try {
            window.sessionStorage.setItem(GREETING_DISMISSED_KEY, '1');
        } catch {
            /* ignore */
        }
    };

    const updateActiveThread = useCallback(
        (updater) => {
            setThreads((prev) =>
                prev.map((t) => (t.id === activeThreadId ? updater(t) : t))
            );
        },
        [activeThreadId]
    );

    const handleNewThread = useCallback(() => {
        if (isStreaming) abortRef.current?.abort();
        const fresh = createEmptyThread();
        setThreads((prev) => [fresh, ...prev.slice(0, 11)]);
        setActiveThreadId(fresh.id);
        setShowThreadsDrawer(false);
        setSuggestions([]);
        setErrorBanner('');
        setActiveTab('chat');
    }, [isStreaming]);

    const handleDeleteThread = (id) => {
        setThreads((prev) => {
            const next = prev.filter((t) => t.id !== id);
            if (next.length === 0) {
                const fresh = createEmptyThread();
                setActiveThreadId(fresh.id);
                return [fresh];
            }
            if (id === activeThreadId) {
                setActiveThreadId(next[0].id);
            }
            return next;
        });
    };

    const handleNavigateSection = useCallback((sectionId) => {
        const el = document.getElementById(sectionId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, []);

    // Core streaming send function
    const sendMessage = useCallback(
        async (overrideText, opts = {}) => {
            const text = String(overrideText ?? input).trim();
            if (!text || isStreaming) return;

            setErrorBanner('');
            setStatusNote('');
            setActiveTab('chat');
            setIsOpen(true);
            setShowGreeting(false);
            if (overrideText === undefined) setInput('');

            const userMsg = {
                id: `u_${Date.now()}`,
                role: 'user',
                content: text,
                ts: Date.now(),
            };
            const assistantId = `a_${Date.now() + 1}`;
            const assistantPlaceholder = {
                id: assistantId,
                role: 'assistant',
                content: '',
                thinking: '',
                tools: [],
                widgets: [],
                ts: Date.now(),
            };

            const baseHistory = opts.replaceLastAssistant
                ? messages.slice(0, -1)
                : messages;
            const nextHistory = opts.replaceLastAssistant
                ? [...baseHistory, assistantPlaceholder]
                : [...baseHistory, userMsg, assistantPlaceholder];

            updateActiveThread((t) => ({
                ...t,
                title:
                    t.messages.length === 0
                        ? text.slice(0, 42) + (text.length > 42 ? '…' : '')
                        : t.title,
                updatedAt: Date.now(),
                messages: nextHistory,
            }));

            const payloadMessages = (opts.replaceLastAssistant ? baseHistory : [...baseHistory, userMsg])
                .filter((m) => m.role === 'user' || (m.role === 'assistant' && m.content))
                .slice(-14)
                .map((m) => ({ role: m.role, content: m.content }));

            const controller = new AbortController();
            abortRef.current = controller;
            setIsStreaming(true);
            setSuggestions([]);

            try {
                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: payloadMessages,
                        mode,
                        activeSection,
                    }),
                    signal: controller.signal,
                });

                if (!res.ok) {
                    const errJson = await res.json().catch(() => ({}));
                    const errMsg =
                        errJson.error ||
                        (res.status === 429
                            ? 'You are sending messages too quickly. Please wait a moment and try again.'
                            : 'Unable to reach Ishan AI right now. Please try again.');
                    setErrorBanner(errMsg);
                    updateActiveThread((t) => ({
                        ...t,
                        messages: t.messages.map((m) =>
                            m.id === assistantId
                                ? { ...m, content: `⚠️ ${errMsg}` }
                                : m
                        ),
                    }));
                    return;
                }

                const reader = res.body?.getReader();
                if (!reader) throw new Error('Empty stream');

                const decoder = new TextDecoder();
                let buffer = '';

                while (true) {
                    const { value, done } = await reader.read();
                    if (done) break;
                    buffer += decoder.decode(value, { stream: true });

                    let idx;
                    while ((idx = buffer.indexOf('\n\n')) !== -1) {
                        const rawEvent = buffer.slice(0, idx).trim();
                        buffer = buffer.slice(idx + 2);
                        if (!rawEvent.startsWith('data:')) continue;
                        let ev;
                        try {
                            ev = JSON.parse(rawEvent.slice(5).trim());
                        } catch {
                            continue;
                        }

                        if (ev.type === 'meta') {
                            setRateMeta({
                                remainingMinute: ev.remainingMinute,
                                remainingDay: ev.remainingDay,
                                model: ev.model,
                            });
                        } else if (ev.type === 'status') {
                            setStatusNote(ev.text || '');
                        } else if (ev.type === 'thinking') {
                            updateActiveThread((t) => ({
                                ...t,
                                messages: t.messages.map((m) =>
                                    m.id === assistantId
                                        ? { ...m, thinking: (m.thinking || '') + (ev.delta || '') }
                                        : m
                                ),
                            }));
                        } else if (ev.type === 'tool_start') {
                            updateActiveThread((t) => ({
                                ...t,
                                messages: t.messages.map((m) =>
                                    m.id === assistantId
                                        ? {
                                              ...m,
                                              tools: [
                                                  ...(m.tools || []),
                                                  { id: ev.id, name: ev.name, label: ev.label, done: false },
                                              ],
                                          }
                                        : m
                                ),
                            }));
                        } else if (ev.type === 'tool_result') {
                            updateActiveThread((t) => ({
                                ...t,
                                messages: t.messages.map((m) => {
                                    if (m.id !== assistantId) return m;
                                    const updatedTools = (m.tools || []).map((tl) =>
                                        tl.id === ev.id ? { ...tl, done: true } : tl
                                    );
                                    const nextWidgets = ev.widget
                                        ? [...(m.widgets || []), ev.widget]
                                        : m.widgets || [];
                                    return { ...m, tools: updatedTools, widgets: nextWidgets };
                                }),
                            }));
                        } else if (ev.type === 'action') {
                            if (ev.action?.type === 'navigate' && ev.action.section) {
                                handleNavigateSection(ev.action.section);
                            }
                        } else if (ev.type === 'token') {
                            setStatusNote('');
                            updateActiveThread((t) => ({
                                ...t,
                                messages: t.messages.map((m) =>
                                    m.id === assistantId
                                        ? { ...m, content: (m.content || '') + (ev.delta || '') }
                                        : m
                                ),
                            }));
                        } else if (ev.type === 'suggestions' && Array.isArray(ev.items)) {
                            setSuggestions(ev.items);
                        } else if (ev.type === 'error') {
                            setErrorBanner(ev.message || 'An error occurred.');
                        }
                    }
                }
            } catch (err) {
                if (err?.name !== 'AbortError') {
                    setErrorBanner('Connection interrupted. Please try again.');
                    updateActiveThread((t) => ({
                        ...t,
                        messages: t.messages.map((m) =>
                            m.id === assistantId && !m.content
                                ? { ...m, content: 'Connection interrupted before the reply finished. Click **Regenerate** to retry.' }
                                : m
                        ),
                    }));
                }
            } finally {
                setIsStreaming(false);
                setStatusNote('');
                abortRef.current = null;
            }
        },
        [input, isStreaming, messages, mode, activeSection, updateActiveThread, handleNavigateSection]
    );

    const handleStop = () => {
        abortRef.current?.abort();
        setIsStreaming(false);
        setStatusNote('');
    };

    const handleRegenerate = () => {
        if (isStreaming || messages.length < 2) return;
        const lastUser = [...messages].reverse().find((m) => m.role === 'user');
        if (lastUser) {
            sendMessage(lastUser.content, { replaceLastAssistant: true });
        }
    };

    const handleCopyMessage = async (msg) => {
        try {
            await navigator.clipboard.writeText(msg.content);
            setCopiedMsgId(msg.id);
            setTimeout(() => setCopiedMsgId(null), 1800);
        } catch {
            /* ignore */
        }
    };

    const handleReadAloud = (msg) => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;
        if (speakingMsgId === msg.id) {
            window.speechSynthesis.cancel();
            setSpeakingMsgId(null);
            return;
        }
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(stripMarkdownForSpeech(msg.content));
        utter.rate = 1.03;
        utter.onend = () => setSpeakingMsgId(null);
        utter.onerror = () => setSpeakingMsgId(null);
        setSpeakingMsgId(msg.id);
        window.speechSynthesis.speak(utter);
    };

    const handleExportTranscript = () => {
        if (!messages.length) return;
        const md = [
            `# Ishan AI — Portfolio Chat Transcript`,
            `Date: ${new Date().toLocaleString()}`,
            `Mode: ${mode}`,
            '',
            ...messages.map(
                (m) => `### ${m.role === 'user' ? 'Visitor' : 'Ishan AI'}\n${m.content}\n`
            ),
        ].join('\n');

        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ishan-ai-chat-${Date.now()}.md`;
        a.click();
        URL.revokeObjectURL(url);
        setExportedToast(true);
        setTimeout(() => setExportedToast(false), 2000);
    };

    // Voice input toggle
    const toggleVoice = () => {
        if (!voiceSupported) return;
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        const rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = true;
        rec.continuous = false;
        rec.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map((r) => r[0]?.transcript || '')
                .join('');
            setInput(transcript);
        };
        rec.onerror = () => setIsListening(false);
        rec.onend = () => setIsListening(false);
        recognitionRef.current = rec;
        setIsListening(true);
        rec.start();
    };

    // Slash command filtering
    const slashMatches =
        input.startsWith('/') && !input.includes(' ')
            ? SLASH_COMMANDS.filter((c) => c.cmd.startsWith(input.toLowerCase()))
            : [];

    const handleSlashSelect = (item) => {
        if (item.localAction === 'contact') {
            setInput('');
            setActiveTab('contact');
        } else if (item.localAction === 'new_thread') {
            setInput('');
            handleNewThread();
        } else if (item.insertOnly) {
            setInput(item.insertOnly);
            textareaRef.current?.focus();
        } else if (item.prompt) {
            setInput('');
            sendMessage(item.prompt);
        }
    };

    // Contact form client-side mailto + copy
    const handleContactSubmit = async (e) => {
        e.preventDefault();
        const name = contactForm.name.trim();
        const email = contactForm.email.trim();
        const message = contactForm.message.trim();
        if (!name || !email || !message) {
            setContactStatus('Please fill in your name, email, and message.');
            return;
        }
        const fullText = `Inquiry Type: ${contactForm.inquiryType}\nName: ${name}\nEmail: ${email}\n\n${message}`;
        try {
            await navigator.clipboard.writeText(fullText);
        } catch {
            /* ignore */
        }
        const subject = encodeURIComponent(`[${contactForm.inquiryType}] Portfolio Inquiry from ${name}`);
        const body = encodeURIComponent(fullText);
        window.location.href = `mailto:${resumeData.email}?subject=${subject}&body=${body}`;
        setContactStatus('Opened your email app & copied your message to clipboard!');
        setTimeout(() => setContactStatus(''), 5000);
    };

    const sectionMeta = SECTION_PROMPTS[activeSection] || SECTION_PROMPTS.hero;
    const activeQuickPrompts = suggestions.length > 0 ? suggestions : sectionMeta.prompts;

    return (
        <div className="fixed bottom-5 right-5 z-[90] flex flex-col items-end gap-3 font-sans">
            {/* ── Proactive Section-Aware Greeting Bubble ── */}
            <AnimatePresence>
                {!isOpen && showGreeting && (
                    <motion.div
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.25 }}
                        className="relative max-w-[290px] rounded-2xl rounded-br-sm border border-teal-500/30 bg-neutral-900/95 backdrop-blur-xl px-4 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.55)]"
                    >
                        <button
                            type="button"
                            onClick={dismissGreeting}
                            aria-label="Dismiss greeting"
                            className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-neutral-800 border border-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center"
                        >
                            <X size={11} />
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setIsOpen(true);
                                dismissGreeting();
                            }}
                            className="text-left block w-full group"
                        >
                            <p className="text-[11px] font-semibold text-teal-400 flex items-center gap-1 mb-0.5">
                                <Sparkles size={11} aria-hidden="true" />
                                Ishan AI · Online
                            </p>
                            <p className="text-xs text-neutral-200 leading-snug group-hover:text-white transition-colors">
                                {sectionMeta.greeting}
                            </p>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Intercom-Style Messenger Window ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.section
                        role="dialog"
                        aria-label="Ishan AI Portfolio Messenger"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className={`flex flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950/95 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.75)] transition-[width,height] duration-200 ${
                            isExpanded
                                ? 'w-[min(94vw,580px)] h-[min(84vh,740px)]'
                                : 'w-[min(92vw,405px)] h-[min(78vh,620px)]'
                        }`}
                    >
                        {/* ── Top Header ── */}
                        <header className="flex items-center justify-between gap-3 px-4 py-3 bg-gradient-to-r from-teal-500/15 via-neutral-900/95 to-blue-500/15 border-b border-neutral-800/90 flex-shrink-0">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-teal-400/50 flex-shrink-0">
                                    <Image
                                        src={profileImg}
                                        alt="Ishan AI"
                                        fill
                                        className="object-cover object-top"
                                        sizes="36px"
                                    />
                                    <span
                                        className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-neutral-950"
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <h2 className="text-sm font-bold text-neutral-100 truncate">Ishan AI</h2>
                                        <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300">
                                            GLM-5.3
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-neutral-400 truncate">
                                        Portfolio Assistant · Viewing #{activeSection}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => setIsExpanded((v) => !v)}
                                    aria-label={isExpanded ? 'Compact panel size' : 'Expand panel size'}
                                    title={isExpanded ? 'Compact view' : 'Expand view'}
                                    className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                >
                                    {isExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    aria-label="Close Ishan AI Messenger"
                                    title="Close (Esc)"
                                    className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </header>

                        {/* ═══════════════════════════════════════════════════════ */}
                        {/* TAB 1: HOME                                             */}
                        {/* ═══════════════════════════════════════════════════════ */}
                        {activeTab === 'home' && (
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                <div className="rounded-2xl p-4 bg-gradient-to-br from-teal-500/15 via-neutral-900 to-blue-600/15 border border-teal-500/25 space-y-2.5">
                                    <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                        Online · Instant AI + Live Tools
                                    </div>
                                    <h3 className="text-base font-bold text-neutral-100 leading-snug">
                                        Hi there! Ask me anything about Ishan Chakraborty.
                                    </h3>
                                    <p className="text-xs text-neutral-400 leading-relaxed">
                                        Explore his MSE FinTech systems, live AI &amp; Full Stack apps, paste a Job Description for a fit score, or take a guided tour.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('chat')}
                                        className="w-full mt-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-blue-500 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                                    >
                                        <MessageSquare size={14} />
                                        Start a Conversation
                                    </button>
                                </div>

                                {/* Resume recent thread if exists */}
                                {messages.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('chat')}
                                        className="w-full text-left p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 hover:border-teal-500/40 transition-colors flex items-center justify-between gap-2"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-[10.5px] font-semibold text-teal-400 uppercase tracking-wider">
                                                Continue Recent Chat
                                            </p>
                                            <p className="text-xs text-neutral-200 truncate mt-0.5">{activeThread.title}</p>
                                        </div>
                                        <ChevronRight size={15} className="text-neutral-500 flex-shrink-0" />
                                    </button>
                                )}

                                {/* Quick Action Tiles */}
                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMode('recruiter');
                                            setActiveTab('chat');
                                            setInput('Match this Job Description against Ishan’s profile:\n');
                                            setTimeout(() => textareaRef.current?.focus(), 100);
                                        }}
                                        className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-teal-500/40 text-left transition-colors space-y-1"
                                    >
                                        <Briefcase size={15} className="text-teal-400" />
                                        <p className="text-xs font-semibold text-neutral-100">JD Fit Matcher</p>
                                        <p className="text-[11px] text-neutral-500">Paste a JD for instant score</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => sendMessage('Start a guided portfolio tour starting with Ishan’s experience section.')}
                                        className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-blue-500/40 text-left transition-colors space-y-1"
                                    >
                                        <Compass size={15} className="text-blue-400" />
                                        <p className="text-xs font-semibold text-neutral-100">Guided Tour</p>
                                        <p className="text-[11px] text-neutral-500">Walk through key sections</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => sendMessage('Compare Creator Nexus Studio, RelayNest, and YesBill side-by-side.')}
                                        className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-purple-500/40 text-left transition-colors space-y-1"
                                    >
                                        <Code2 size={15} className="text-purple-400" />
                                        <p className="text-xs font-semibold text-neutral-100">Compare Apps</p>
                                        <p className="text-[11px] text-neutral-500">Live snapshots &amp; stacks</p>
                                    </button>
                                    <a
                                        href="/Ishan_Chakraborty_Resume.pdf"
                                        download="Ishan_Chakraborty_Resume.pdf"
                                        className="p-3 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-emerald-500/40 text-left transition-colors space-y-1 block"
                                    >
                                        <FileText size={15} className="text-emerald-400" />
                                        <p className="text-xs font-semibold text-neutral-100">Resume PDF</p>
                                        <p className="text-[11px] text-neutral-500">1-click download</p>
                                    </a>
                                </div>

                                {/* Contextual suggestions for current section */}
                                <div className="space-y-2">
                                    <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                                        Suggested for #{activeSection}
                                    </p>
                                    <div className="space-y-1.5">
                                        {sectionMeta.prompts.map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => sendMessage(p)}
                                                className="w-full text-left px-3 py-2 rounded-xl bg-white/[0.03] border border-neutral-800/90 hover:border-teal-500/40 hover:bg-teal-500/[0.06] text-xs text-neutral-300 hover:text-neutral-100 flex items-center justify-between gap-2 transition-colors"
                                            >
                                                <span>{p}</span>
                                                <ChevronRight size={13} className="text-teal-400 flex-shrink-0" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════ */}
                        {/* TAB 2: CHAT                                             */}
                        {/* ═══════════════════════════════════════════════════════ */}
                        {activeTab === 'chat' && (
                            <div className="flex-1 flex flex-col min-h-0 relative">
                                {/* Mode & Thread Toolbar */}
                                <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-neutral-800/80 bg-neutral-900/50 flex-shrink-0">
                                    <div className="flex items-center gap-1" role="group" aria-label="Assistant mode">
                                        {VISITOR_MODES.map((m) => {
                                            const Icon = m.icon;
                                            const active = mode === m.id;
                                            return (
                                                <button
                                                    key={m.id}
                                                    type="button"
                                                    onClick={() => setMode(m.id)}
                                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition-colors ${
                                                        active
                                                            ? 'bg-teal-500/20 border border-teal-500/40 text-teal-300'
                                                            : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                                                    }`}
                                                >
                                                    <Icon size={11} aria-hidden="true" />
                                                    {m.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => setShowThreadsDrawer((v) => !v)}
                                            aria-label="Conversation history"
                                            title="Saved conversations"
                                            className={`p-1.5 rounded-lg text-xs transition-colors ${
                                                showThreadsDrawer
                                                    ? 'bg-teal-500/20 text-teal-300'
                                                    : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/5'
                                            }`}
                                        >
                                            <History size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleNewThread}
                                            aria-label="Start new chat"
                                            title="New chat"
                                            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                        >
                                            <Plus size={14} />
                                        </button>
                                        {messages.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleExportTranscript}
                                                aria-label="Export transcript as Markdown"
                                                title={exportedToast ? 'Exported!' : 'Export transcript (.md)'}
                                                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                            >
                                                {exportedToast ? (
                                                    <Check size={14} className="text-emerald-400" />
                                                ) : (
                                                    <Download size={14} />
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Saved Threads Drawer Overlay */}
                                <AnimatePresence>
                                    {showThreadsDrawer && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -8 }}
                                            className="absolute inset-x-0 top-[41px] z-20 max-h-60 overflow-y-auto bg-neutral-900/98 border-b border-neutral-800 p-3 shadow-xl space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                                                    Conversations ({threads.length})
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={handleNewThread}
                                                    className="text-[11px] text-teal-400 hover:text-teal-300 font-medium inline-flex items-center gap-1"
                                                >
                                                    <Plus size={11} /> New Chat
                                                </button>
                                            </div>
                                            {threads.map((t) => (
                                                <div
                                                    key={t.id}
                                                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs border transition-colors ${
                                                        t.id === activeThreadId
                                                            ? 'bg-teal-500/15 border-teal-500/35 text-neutral-100'
                                                            : 'bg-neutral-950/70 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                                                    }`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setActiveThreadId(t.id);
                                                            setShowThreadsDrawer(false);
                                                        }}
                                                        className="text-left truncate flex-1"
                                                    >
                                                        {t.title} ({t.messages.length})
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteThread(t.id)}
                                                        aria-label={`Delete conversation ${t.title}`}
                                                        className="p-1 text-neutral-500 hover:text-rose-400"
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Messages Scroll Area */}
                                <div
                                    className="flex-1 overflow-y-auto p-3.5 space-y-4"
                                    aria-live="polite"
                                    aria-label="Chat messages"
                                >
                                    {messages.length === 0 ? (
                                        <div className="py-4 space-y-3">
                                            <div className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-1.5">
                                                <p className="text-xs font-semibold text-neutral-100">
                                                    Ask Ishan AI anything about his career &amp; builds
                                                </p>
                                                <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                                                    Try typing <code className="px-1 py-0.5 rounded bg-white/10 text-teal-300 font-mono">/</code> for slash commands, paste a Job Description for an instant fit meter, or tap a starter prompt below.
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {sectionMeta.prompts.map((p) => (
                                                    <button
                                                        key={p}
                                                        type="button"
                                                        onClick={() => sendMessage(p)}
                                                        className="text-xs px-3 py-1.5 rounded-full bg-white/[0.04] border border-neutral-800 text-neutral-300 hover:border-teal-500/40 hover:text-teal-300 transition-colors"
                                                    >
                                                        {p}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        messages.map((msg, idx) => {
                                            const isUser = msg.role === 'user';
                                            const isLastAssistant =
                                                !isUser && idx === messages.length - 1;
                                            const msgStreaming = isLastAssistant && isStreaming;

                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 ${
                                                            isUser
                                                                ? 'bg-gradient-to-br from-teal-500/25 to-blue-500/25 border border-teal-500/35 text-neutral-100 rounded-br-sm'
                                                                : 'bg-neutral-900/85 border border-neutral-800 text-neutral-200 rounded-bl-sm w-full'
                                                        }`}
                                                    >
                                                        {isUser ? (
                                                            <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                                                                {msg.content}
                                                            </p>
                                                        ) : (
                                                            <>
                                                                {/* Live Tool Execution Pills */}
                                                                {msg.tools && msg.tools.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1.5 mb-2">
                                                                        {msg.tools.map((tl) => (
                                                                            <span
                                                                                key={tl.id}
                                                                                className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-neutral-700/80 text-neutral-300"
                                                                            >
                                                                                <Wrench
                                                                                    size={10}
                                                                                    className={tl.done ? 'text-emerald-400' : 'text-teal-400 animate-spin'}
                                                                                />
                                                                                {tl.done ? `✓ ${tl.label}` : `${tl.label}…`}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                {/* Main Markdown Answer (Answer first!) */}
                                                                {msg.content ? (
                                                                    <ChatMarkdown content={msg.content} />
                                                                ) : msgStreaming ? (
                                                                    <div className="flex items-center gap-2 text-xs text-neutral-400 py-1">
                                                                        <span className="flex gap-1">
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce" />
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce [animation-delay:120ms]" />
                                                                            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-bounce [animation-delay:240ms]" />
                                                                        </span>
                                                                        <span>{statusNote || 'Thinking…'}</span>
                                                                    </div>
                                                                ) : null}

                                                                {/* Inline Rich Tool Widgets */}
                                                                {msg.widgets && msg.widgets.length > 0 && (
                                                                    <div className="mt-2 space-y-2">
                                                                        {msg.widgets.map((w, wi) => (
                                                                            <ChatWidgetRenderer
                                                                                key={`${msg.id}-w-${wi}`}
                                                                                widget={w}
                                                                                onSendPrompt={(p) => sendMessage(p)}
                                                                                onSwitchToContact={() => setActiveTab('contact')}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                {/* Collapsed "View Reasoning" Accordion */}
                                                                {msg.thinking && (
                                                                    <div className="mt-2">
                                                                        <ThinkingAccordion
                                                                            thinking={msg.thinking}
                                                                            isStreaming={msgStreaming}
                                                                        />
                                                                    </div>
                                                                )}

                                                                {/* Per-message Action Bar */}
                                                                {!msgStreaming && msg.content && (
                                                                    <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-neutral-800/80 text-neutral-500">
                                                                        <div className="flex items-center gap-1">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleCopyMessage(msg)}
                                                                                aria-label="Copy response"
                                                                                title="Copy"
                                                                                className="p-1 rounded hover:bg-white/5 hover:text-neutral-200 transition-colors"
                                                                            >
                                                                                {copiedMsgId === msg.id ? (
                                                                                    <Check size={12} className="text-emerald-400" />
                                                                                ) : (
                                                                                    <Copy size={12} />
                                                                                )}
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleReadAloud(msg)}
                                                                                aria-label={speakingMsgId === msg.id ? 'Stop reading aloud' : 'Read response aloud'}
                                                                                title={speakingMsgId === msg.id ? 'Stop audio' : 'Read aloud'}
                                                                                className={`p-1 rounded hover:bg-white/5 transition-colors ${
                                                                                    speakingMsgId === msg.id
                                                                                        ? 'text-teal-400'
                                                                                        : 'hover:text-neutral-200'
                                                                                }`}
                                                                            >
                                                                                {speakingMsgId === msg.id ? (
                                                                                    <VolumeX size={12} />
                                                                                ) : (
                                                                                    <Volume2 size={12} />
                                                                                )}
                                                                            </button>
                                                                            {isLastAssistant && (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={handleRegenerate}
                                                                                    aria-label="Regenerate response"
                                                                                    title="Regenerate"
                                                                                    className="p-1 rounded hover:bg-white/5 hover:text-neutral-200 transition-colors"
                                                                                >
                                                                                    <RotateCcw size={12} />
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                        <div className="flex items-center gap-1">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    setFeedbackMap((f) => ({ ...f, [msg.id]: 'up' }))
                                                                                }
                                                                                aria-label="Helpful response"
                                                                                className={`p-1 rounded hover:bg-white/5 transition-colors ${
                                                                                    feedbackMap[msg.id] === 'up'
                                                                                        ? 'text-emerald-400'
                                                                                        : 'hover:text-neutral-200'
                                                                                }`}
                                                                            >
                                                                                <ThumbsUp size={11} />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    setFeedbackMap((f) => ({ ...f, [msg.id]: 'down' }))
                                                                                }
                                                                                aria-label="Unhelpful response"
                                                                                className={`p-1 rounded hover:bg-white/5 transition-colors ${
                                                                                    feedbackMap[msg.id] === 'down'
                                                                                        ? 'text-rose-400'
                                                                                        : 'hover:text-neutral-200'
                                                                                }`}
                                                                            >
                                                                                <ThumbsDown size={11} />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}

                                    {/* Smart Follow-up Chips */}
                                    {!isStreaming && messages.length > 0 && activeQuickPrompts.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {activeQuickPrompts.map((chip) => (
                                                <button
                                                    key={chip}
                                                    type="button"
                                                    onClick={() => sendMessage(chip)}
                                                    className="text-[11px] px-2.5 py-1 rounded-full bg-teal-500/[0.07] border border-teal-500/25 text-teal-300 hover:bg-teal-500/20 transition-colors"
                                                >
                                                    {chip}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {errorBanner && (
                                        <p role="alert" className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-1.5">
                                            {errorBanner}
                                        </p>
                                    )}
                                    <div ref={scrollEndRef} />
                                </div>

                                {/* Slash Command Autocomplete Popup */}
                                {slashMatches.length > 0 && (
                                    <div
                                        role="listbox"
                                        aria-label="Slash commands"
                                        className="mx-3 mb-1.5 max-h-44 overflow-y-auto rounded-xl border border-neutral-800 bg-neutral-900/98 p-1.5 shadow-xl space-y-0.5"
                                    >
                                        {slashMatches.map((item) => (
                                            <button
                                                key={item.cmd}
                                                type="button"
                                                onClick={() => handleSlashSelect(item)}
                                                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left hover:bg-teal-500/15 transition-colors"
                                            >
                                                <span className="font-mono text-xs font-semibold text-teal-300">
                                                    {item.cmd}
                                                </span>
                                                <span className="text-[11px] text-neutral-400 truncate">
                                                    {item.desc}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Chat Composer */}
                                <div className="p-3 border-t border-neutral-800/90 bg-neutral-900/60 flex-shrink-0">
                                    <div className="flex items-end gap-2 rounded-xl border border-neutral-700/90 bg-neutral-950/90 px-2.5 py-2 focus-within:border-teal-500/60 transition-colors">
                                        <textarea
                                            ref={textareaRef}
                                            rows={1}
                                            value={input}
                                            maxLength={4000}
                                            onChange={(e) => setInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    if (slashMatches.length === 1) {
                                                        handleSlashSelect(slashMatches[0]);
                                                    } else {
                                                        sendMessage();
                                                    }
                                                }
                                            }}
                                            placeholder="Ask anything or type / for commands…"
                                            aria-label="Message Ishan AI"
                                            className="flex-1 bg-transparent text-xs text-neutral-100 placeholder:text-neutral-500 resize-none focus:outline-none max-h-24 leading-relaxed py-1"
                                        />
                                        {voiceSupported && (
                                            <button
                                                type="button"
                                                onClick={toggleVoice}
                                                aria-label={isListening ? 'Stop voice input' : 'Voice input'}
                                                title={isListening ? 'Listening… click to stop' : 'Speak your question'}
                                                className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                                                    isListening
                                                        ? 'bg-rose-500/20 text-rose-400 animate-pulse'
                                                        : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/5'
                                                }`}
                                            >
                                                {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                                            </button>
                                        )}
                                        {isStreaming ? (
                                            <button
                                                type="button"
                                                onClick={handleStop}
                                                aria-label="Stop generating"
                                                title="Stop generating"
                                                className="p-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30 flex-shrink-0 transition-colors"
                                            >
                                                <Square size={14} />
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => sendMessage()}
                                                disabled={!input.trim()}
                                                aria-label="Send message"
                                                className="p-1.5 rounded-lg bg-teal-500 text-neutral-950 hover:bg-teal-400 disabled:opacity-35 disabled:cursor-not-allowed flex-shrink-0 transition-colors"
                                            >
                                                <Send size={14} />
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between mt-1.5 px-0.5 text-[10px] text-neutral-500">
                                        <span className="inline-flex items-center gap-1">
                                            <SlidersHorizontal size={9} />
                                            Type <span className="font-mono text-neutral-400">/</span> · <span className="font-mono text-neutral-400">Ctrl+K</span>
                                        </span>
                                        <span>
                                            {input.length > 300
                                                ? `${input.length}/4000`
                                                : rateMeta && rateMeta.remainingMinute <= 4
                                                  ? `${rateMeta.remainingMinute} msgs left this min`
                                                  : 'Portfolio-only AI · Protected'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════ */}
                        {/* TAB 3: CONTACT                                          */}
                        {/* ═══════════════════════════════════════════════════════ */}
                        {activeTab === 'contact' && (
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                <div className="rounded-xl bg-neutral-900/80 border border-neutral-800 p-3.5 space-y-2.5">
                                    <p className="text-xs font-bold text-neutral-100">Direct Channels</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                try {
                                                    await navigator.clipboard.writeText(resumeData.email);
                                                    setCopiedDirectEmail(true);
                                                    setTimeout(() => setCopiedDirectEmail(false), 1800);
                                                } catch {
                                                    /* ignore */
                                                }
                                            }}
                                            className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-neutral-200 hover:border-teal-500/40"
                                        >
                                            {copiedDirectEmail ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                                            {copiedDirectEmail ? 'Copied!' : resumeData.email}
                                        </button>
                                        <a
                                            href="/Ishan_Chakraborty_Resume.pdf"
                                            download="Ishan_Chakraborty_Resume.pdf"
                                            className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-lg bg-primary/20 border border-primary/40 text-blue-300 hover:bg-primary/30"
                                        >
                                            <Download size={11} /> Resume PDF
                                        </a>
                                        <a
                                            href="https://www.linkedin.com/in/ishan-chakraborty-0085571a1"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-neutral-300 hover:text-white"
                                        >
                                            <Linkedin size={11} /> LinkedIn <ExternalLink size={9} />
                                        </a>
                                        <a
                                            href="https://github.com/Ishan96Dev"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-neutral-300 hover:text-white"
                                        >
                                            <Github size={11} /> GitHub <ExternalLink size={9} />
                                        </a>
                                    </div>
                                </div>

                                <form onSubmit={handleContactSubmit} className="space-y-2.5">
                                    <p className="text-xs font-bold text-neutral-100">Send Ishan a Message</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            required
                                            maxLength={100}
                                            value={contactForm.name}
                                            onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                                            placeholder="Your Name"
                                            aria-label="Your Name"
                                            className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500"
                                        />
                                        <input
                                            type="email"
                                            required
                                            maxLength={200}
                                            value={contactForm.email}
                                            onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                                            placeholder="Your Email"
                                            aria-label="Your Email"
                                            className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500"
                                        />
                                    </div>
                                    <select
                                        value={contactForm.inquiryType}
                                        onChange={(e) => setContactForm((f) => ({ ...f, inquiryType: e.target.value }))}
                                        aria-label="Inquiry Type"
                                        className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-teal-500"
                                    >
                                        <option>Hiring / Recruiter</option>
                                        <option>Freelance / Consulting</option>
                                        <option>AI / FinTech Collaboration</option>
                                        <option>General Inquiry</option>
                                    </select>
                                    <textarea
                                        rows={4}
                                        required
                                        maxLength={1500}
                                        value={contactForm.message}
                                        onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                                        placeholder="Share role details, project scope, or a quick note…"
                                        aria-label="Message"
                                        className="w-full px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 resize-none focus:outline-none focus:border-teal-500"
                                    />
                                    {contactStatus && (
                                        <p className="text-[11px] text-teal-300 bg-teal-500/10 border border-teal-500/25 rounded-lg px-2.5 py-1.5">
                                            {contactStatus}
                                        </p>
                                    )}
                                    <button
                                        type="submit"
                                        className="w-full py-2.5 rounded-xl bg-teal-500 text-neutral-950 font-bold text-xs hover:bg-teal-400 transition-colors flex items-center justify-center gap-1.5"
                                    >
                                        <Mail size={13} />
                                        Open Email &amp; Copy Message
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* ── Intercom 3-Tab Bottom Navigation Bar ── */}
                        <nav
                            aria-label="Messenger navigation"
                            className="grid grid-cols-3 border-t border-neutral-800/90 bg-neutral-950 flex-shrink-0"
                        >
                            {[
                                { id: 'home', label: 'Home', icon: Home },
                                { id: 'chat', label: 'Chat', icon: MessageSquare },
                                { id: 'contact', label: 'Contact', icon: Mail },
                            ].map((tab) => {
                                const Icon = tab.icon;
                                const active = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        aria-current={active ? 'page' : undefined}
                                        className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-medium transition-colors relative ${
                                            active
                                                ? 'text-teal-400'
                                                : 'text-neutral-500 hover:text-neutral-200'
                                        }`}
                                    >
                                        {active && (
                                            <span className="absolute top-0 inset-x-6 h-0.5 rounded-full bg-teal-400" />
                                        )}
                                        <Icon size={16} aria-hidden="true" />
                                        <span>{tab.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </motion.section>
                )}
            </AnimatePresence>

            {/* ── Floating Lower-Right Launcher Button (Ishan Avatar + Glowing Ring) ── */}
            <motion.button
                type="button"
                onClick={() => {
                    setIsOpen((v) => !v);
                    setShowGreeting(false);
                }}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                aria-label={isOpen ? 'Close Ishan AI assistant' : 'Open Ishan AI assistant'}
                aria-expanded={isOpen}
                className="relative group w-14 h-14 rounded-full p-[2.5px] bg-gradient-to-tr from-teal-400 via-blue-500 to-purple-500 shadow-[0_8px_32px_rgba(20,184,166,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
                <span
                    className="absolute -inset-1 rounded-full bg-gradient-to-tr from-teal-400 to-blue-500 opacity-35 blur-md group-hover:opacity-60 transition-opacity"
                    aria-hidden="true"
                />
                <div className="relative w-full h-full rounded-full overflow-hidden bg-neutral-950 flex items-center justify-center">
                    {isOpen ? (
                        <X size={22} className="text-neutral-100" />
                    ) : (
                        <Image
                            src={profileImg}
                            alt="Chat with Ishan AI"
                            fill
                            className="object-cover object-top"
                            sizes="56px"
                        />
                    )}
                </div>
                {!isOpen && (
                    <span
                        className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-neutral-950"
                        aria-hidden="true"
                    >
                        <span className="motion-safe:animate-ping absolute inset-0 rounded-full bg-emerald-400 opacity-75" />
                    </span>
                )}
            </motion.button>
        </div>
    );
}
