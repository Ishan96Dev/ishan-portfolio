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
    Handshake,
    HelpCircle,
    Rocket,
    AlertCircle,
    UserCheck,
    Building2,
    RefreshCw,
} from 'lucide-react';
import profileImg from '@/assets/profile1.jpeg';
import { resumeData } from '@/data/resume';
import { ChatMarkdown } from './markdown-renderer';
import { ChatWidgetRenderer } from './chat-widgets';
import { CustomSelect } from '@/components/ui/custom-select';
import { PreviewTooltip } from '@/components/ui/preview-tooltip';
import { ChatModelSelector } from './model-selector';
import { ChatbotMessageSkeleton, ChatbotPromptsSkeleton } from '@/components/ui/skeleton';
import { DEFAULT_CHAT_MODEL, getChatModelMeta, normalizeChatModel } from '@/lib/chat-models';
import { useSitePreferences } from '@/context/site-preferences-context';
import { showAppToast } from '@/components/ui/toast-provider';

const THREADS_STORAGE_ID = 'ishan_ai_messenger_threads_v1';
const VISITOR_STORAGE_ID = 'ishan_ai_visitor_id_v1';
const VISIT_SESSION_ID = 'ishan_portfolio_visit_id_v1';
const GREETING_STORAGE_ID = 'ishan_ai_greeting_dismissed_v1';
const PROFILE_STORAGE_ID = 'ishan_ai_visitor_profile_v1';
const EMAIL_CHECK_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getVisitSessionId() {
    try {
        return window.sessionStorage.getItem(VISIT_SESSION_ID) || '';
    } catch {
        return '';
    }
}

function isValidVisitorProfile(prof) {
    if (!prof || typeof prof !== 'object') return false;
    const name = String(prof.name || '').trim();
    const email = String(prof.email || '').trim();
    return name.length >= 2 && EMAIL_CHECK_RE.test(email);
}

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
    faq: {
        greeting: 'Browsing FAQs? Ask me anything deeper or tell me to filter Skills, Projects, or Language!',
        prompts: [
            'Search FAQs about MDash & VAPT security',
            'Filter Skills to AI/ML & RAG on this page',
            'Draft a direct hiring enquiry to Ishan',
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
    { cmd: '/faq', desc: 'Search & expand Dynamic Portfolio FAQs', prompt: 'Search Ishan’s Dynamic FAQ for MSE, AI/ML, and hiring availability and expand it on the page.' },
    { cmd: '/resume', desc: 'Download Resume PDF & contact links', prompt: 'Trigger Ishan’s Resume PDF download and share his contact links.' },
    { cmd: '/contact', desc: 'Switch to the direct Contact tab', localAction: 'contact' },
    { cmd: '/clear', desc: 'Start a fresh chat conversation', localAction: 'new_thread' },
];

const VISITOR_MODES = [
    { id: 'overview', label: 'Overview', icon: Sparkles, desc: 'Balanced executive portfolio guide' },
    { id: 'recruiter', label: 'Recruiter', icon: Briefcase, desc: 'Hiring impact, MSE ownership & JD fit' },
    { id: 'engineer', label: 'Engineer', icon: Code2, desc: 'Deep architectures, stacks & live repos' },
];

const INQUIRY_OPTIONS = [
    {
        value: 'Hiring / Recruiter',
        label: 'Hiring / Recruiter',
        description: 'Full-time roles, interviews & team fit',
        icon: Briefcase,
    },
    {
        value: 'Freelance / Consulting',
        label: 'Freelance / Consulting',
        description: 'FinTech, AI/RAG, or Full Stack builds',
        icon: Rocket,
    },
    {
        value: 'AI / FinTech Collaboration',
        label: 'AI / FinTech Collaboration',
        description: 'Open-source, MCP servers & partnerships',
        icon: Handshake,
    },
    {
        value: 'General Inquiry',
        label: 'General Inquiry',
        description: 'Questions, speaking, or just saying hi',
        icon: HelpCircle,
    },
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

const TOOL_DONE_LABEL_FALLBACKS = {
    search_projects: 'Searched portfolio projects',
    compare_projects: 'Compared projects side-by-side',
    get_experience: 'Loaded experience & company profiles',
    get_skills: 'Inspected technical skills matrix',
    match_job_description: 'Analyzed JD fit score & skill match',
    get_live_github_activity: 'Fetched live GitHub activity',
    navigate_to_section: 'Navigated portfolio section',
    get_resume_and_contact: 'Prepared resume & contact card',
    ask_clarifying_question: 'Asked clarifying question',
    control_portfolio_ui: 'Executed live portfolio UI action',
    execute_recruiter_action: 'Completed recruiter action',
    draft_direct_enquiry: 'Prepared direct enquiry card',
    search_faq: 'Searched dynamic portfolio FAQ',
};

function toCompletedToolLabel(name, label, doneLabel) {
    if (doneLabel) return doneLabel;
    if (name && TOOL_DONE_LABEL_FALLBACKS[name]) return TOOL_DONE_LABEL_FALLBACKS[name];
    const text = String(label || '').trim();
    if (!text) return 'Completed tool';
    return text
        .replace(/^Searching\b/i, 'Searched')
        .replace(/^Comparing\b/i, 'Compared')
        .replace(/^Loading\b/i, 'Loaded')
        .replace(/^Inspecting\b/i, 'Inspected')
        .replace(/^Computing\b/i, 'Computed')
        .replace(/^Analyzing\b/i, 'Analyzed')
        .replace(/^Fetching\b/i, 'Fetched')
        .replace(/^Navigating\b/i, 'Navigated')
        .replace(/^Preparing\b/i, 'Prepared')
        .replace(/^Running\b/i, 'Completed');
}

function ThinkingAccordion({ thinking, isStreaming }) {
    // Auto-expand live while reasoning is streaming so users see Thought Process in real time BEFORE the final answer
    const [manualOpen, setManualOpen] = useState(null);
    const bodyRef = useRef(null);
    const open = manualOpen !== null ? manualOpen : Boolean(isStreaming);

    useEffect(() => {
        if (open && isStreaming && bodyRef.current) {
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
    }, [thinking, open, isStreaming]);

    if (!thinking) return null;

    const wordCount = thinking.trim().split(/\s+/).filter(Boolean).length;

    return (
        <div className="mb-2.5 rounded-xl border border-purple-500/30 bg-gradient-to-br from-purple-500/[0.08] via-[#0d1018] to-fuchsia-500/[0.05] overflow-hidden shadow-[0_6px_20px_rgba(168,85,247,0.08)]">
            <button
                type="button"
                onClick={() => setManualOpen((prev) => (prev !== null ? !prev : !open))}
                aria-expanded={open}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[11px] text-purple-100 hover:text-white transition-colors"
            >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                    <BrainCircuit size={13} className={`text-purple-400 shrink-0 ${isStreaming ? 'animate-pulse' : ''}`} />
                    <span>{isStreaming ? 'Reasoning live…' : 'Thought Process'}</span>
                    <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-400/25 text-purple-200/90">
                        {wordCount} words
                    </span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-purple-300/80">
                    {open ? 'Hide' : 'View'}
                    {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </span>
            </button>
            {open && (
                <div
                    ref={bodyRef}
                    className="px-3 pb-2.5 pt-2 border-t border-purple-500/20 text-[11px] font-mono text-purple-100/80 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto chatbot-scroll"
                >
                    {thinking}
                    {isStreaming && (
                        <span className="inline-block w-1.5 h-3 ml-1 bg-purple-400 animate-pulse align-middle rounded-sm" />
                    )}
                </div>
            )}
        </div>
    );
}

export function IshanChatbot() {
    const shouldReduceMotion = useReducedMotion();
    const { lang, langMeta, t } = useSitePreferences();

    // Shell state
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState('home'); // 'home' | 'chat' | 'contact'
    const [activeSection, setActiveSection] = useState('hero');
    const [showGreeting, setShowGreeting] = useState(false);
    const [visitorId, setVisitorId] = useState('');
    const [visitorProfile, setVisitorProfile] = useState({ name: '', email: '', company: '' });
    const [profileDraft, setProfileDraft] = useState({ name: '', email: '', company: '' });
    const [showIntroCard, setShowIntroCard] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);
    const [pendingPrompt, setPendingPrompt] = useState(null);
    const [profileSavedToast, setProfileSavedToast] = useState(false);

    const isProfileVerified = isValidVisitorProfile(visitorProfile);

    // Chat state
    const [mode, setMode] = useState('overview');
    const [selectedModel, setSelectedModel] = useState(DEFAULT_CHAT_MODEL);
    const selectedModelRef = useRef(DEFAULT_CHAT_MODEL);
    const [reasoningEnabled, setReasoningEnabled] = useState(true);
    const reasoningEnabledRef = useRef(true);
    const [threads, setThreads] = useState(() => [createEmptyThread()]);
    const [activeThreadId, setActiveThreadId] = useState('');
    const [showThreadsDrawer, setShowThreadsDrawer] = useState(false);
    const [input, setInput] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [statusNote, setStatusNote] = useState('');
    const [rateMeta, setRateMeta] = useState(null);
    const [errorBanner, setErrorBanner] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [aiPromptsByKey, setAiPromptsByKey] = useState({});
    const [loadingAiPrompts, setLoadingAiPrompts] = useState(false);
    const aiPromptAbortRef = useRef(null);

    // Message interactions & feedback recording
    const [copiedMsgId, setCopiedMsgId] = useState(null);
    const [speakingMsgId, setSpeakingMsgId] = useState(null);
    const [feedbackMap, setFeedbackMap] = useState({}); // { [msgId]: { rating, saved, commentOpen, commentText, submitting } }
    const [exportedToast, setExportedToast] = useState(false);

    // Voice input (Web Speech API)
    const [voiceSupported, setVoiceSupported] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [interimTranscript, setInterimTranscript] = useState('');
    const [voiceMessage, setVoiceMessage] = useState('');
    const recognitionRef = useRef(null);
    const baseInputBeforeVoiceRef = useRef('');

    // Contact tab state
    const [contactForm, setContactForm] = useState({
        name: '',
        email: '',
        company: '',
        inquiryType: 'Hiring / Recruiter',
        message: '',
    });
    const [contactSending, setContactSending] = useState(false);
    const [contactStatus, setContactStatus] = useState({ type: '', text: '' });
    const [copiedDirectEmail, setCopiedDirectEmail] = useState(false);

    // Refs
    const abortRef = useRef(null);
    const scrollEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const autoScrollPinnedRef = useRef(true);
    const streamBufferRef = useRef({ assistantId: '', token: '', thinking: '', rafId: 0 });
    const textareaRef = useRef(null);

    const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
    const messages = useMemo(() => activeThread?.messages ?? [], [activeThread]);

    // 1. Hydrate threads, visitor ID & optional visitor profile from localStorage
    useEffect(() => {
        try {
            let vid = window.localStorage.getItem(VISITOR_STORAGE_ID);
            if (!vid) {
                vid = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
                window.localStorage.setItem(VISITOR_STORAGE_ID, vid);
            }
            setVisitorId(vid);

            const savedModel = window.localStorage.getItem('ishan_ai_selected_model_v1');
            if (savedModel) {
                const normalized = normalizeChatModel(savedModel);
                selectedModelRef.current = normalized;
                setSelectedModel(normalized);
            }
            const savedReasoning = window.localStorage.getItem('ishan_ai_reasoning_enabled_v1');
            if (savedReasoning === '0' || savedReasoning === '1') {
                const flag = savedReasoning === '1';
                reasoningEnabledRef.current = flag;
                setReasoningEnabled(flag);
            }

            const rawProfile = window.localStorage.getItem(PROFILE_STORAGE_ID);
            if (rawProfile) {
                const prof = JSON.parse(rawProfile);
                if (prof && typeof prof === 'object') {
                    const clean = {
                        name: String(prof.name || ''),
                        email: String(prof.email || ''),
                        company: String(prof.company || ''),
                    };
                    setVisitorProfile(clean);
                    setProfileDraft(clean);
                    if (clean.name || clean.email || clean.company) {
                        setContactForm((f) => ({
                            ...f,
                            name: f.name || clean.name,
                            email: f.email || clean.email,
                            company: f.company || clean.company,
                        }));
                    }
                }
            }

            const raw = window.localStorage.getItem(THREADS_STORAGE_ID);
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

    // Persist threads ONLY when idle (never serialize JSON to localStorage on every streamed token!)
    useEffect(() => {
        if (!activeThreadId || threads.length === 0 || isStreaming) return;
        const timer = window.setTimeout(() => {
            try {
                window.localStorage.setItem(THREADS_STORAGE_ID, JSON.stringify(threads.slice(0, 12)));
            } catch {
                /* ignore quota errors */
            }
        }, 180);
        return () => window.clearTimeout(timer);
    }, [threads, activeThreadId, isStreaming]);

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
            if (window.sessionStorage.getItem(GREETING_STORAGE_ID)) return;
        } catch {
            /* ignore */
        }
        const timer = setTimeout(() => {
            setShowGreeting(true);
        }, 2500);
        return () => clearTimeout(timer);
    }, []);

    // 4. Instant zero-delay section-aware detector (scroll + hashchange + resize)
    useEffect(() => {
        const sectionIds = Object.keys(SECTION_PROMPTS);
        const detectActive = () => {
            const docEl = document.documentElement;
            const vh = window.innerHeight || 800;

            // If user reached the bottom of the page, immediately highlight #contact
            if (window.scrollY + vh >= docEl.scrollHeight - 100) {
                setActiveSection((prev) => (prev === 'contact' ? prev : 'contact'));
                return;
            }

            // Pick the section with the largest visible overlap in the upper-middle band
            const bandTop = 64;
            const bandBottom = vh * 0.68;
            let bestId = 'hero';
            let bestOverlap = -1;

            for (const id of sectionIds) {
                const el = document.getElementById(id);
                if (!el) continue;
                const rect = el.getBoundingClientRect();
                const overlap = Math.max(0, Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop));
                if (overlap > bestOverlap) {
                    bestOverlap = overlap;
                    bestId = id;
                }
            }

            setActiveSection((prev) => (prev === bestId ? prev : bestId));
        };

        detectActive();
        const onHash = () => {
            const hashId = window.location.hash.replace(/^#/, '');
            if (SECTION_PROMPTS[hashId]) {
                setActiveSection(hashId);
            } else {
                detectActive();
            }
        };

        window.addEventListener('scroll', detectActive, { passive: true });
        window.addEventListener('resize', detectActive, { passive: true });
        window.addEventListener('hashchange', onHash);
        return () => {
            window.removeEventListener('scroll', detectActive);
            window.removeEventListener('resize', detectActive);
            window.removeEventListener('hashchange', onHash);
        };
    }, []);

    // 4b. Auto-generate contextual AI quick prompts per section, mode, language & selected model (cached, zero flicker)
    const fetchAiQuickPrompts = useCallback(
        async (sectionId, activeMode, activeLang = lang, forceRefresh = false) => {
            const activeModel = selectedModelRef.current || selectedModel;
            const key = `${sectionId}:${activeMode}:${activeLang}`;
            if (!forceRefresh && aiPromptsByKey[key]) return;

            aiPromptAbortRef.current?.abort();
            const ctrl = new AbortController();
            aiPromptAbortRef.current = ctrl;
            setLoadingAiPrompts(true);

            try {
                const res = await fetch('/api/chat/prompts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        section: sectionId,
                        mode: activeMode,
                        language: activeLang,
                        model: activeModel,
                        visitorProfile,
                        forceRefresh,
                    }),
                    signal: ctrl.signal,
                });
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data.prompts) && data.prompts.length > 0) {
                        setAiPromptsByKey((prev) => ({
                            ...prev,
                            [key]: { prompts: data.prompts, source: data.source || 'ai_live' },
                        }));
                    }
                }
            } catch {
                /* keep instant curated fallback prompts */
            } finally {
                if (aiPromptAbortRef.current === ctrl) {
                    setLoadingAiPrompts(false);
                }
            }
        },
        [aiPromptsByKey, lang, selectedModel, visitorProfile]
    );

    useEffect(() => {
        if (!isOpen) return;
        const key = `${activeSection}:${mode}:${lang}`;
        if (aiPromptsByKey[key]) return;
        const timer = setTimeout(() => {
            fetchAiQuickPrompts(activeSection, mode, lang, false);
        }, 280);
        return () => clearTimeout(timer);
    }, [isOpen, activeSection, mode, lang, aiPromptsByKey, fetchAiQuickPrompts]);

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
                if (showThreadsDrawer) {
                    setShowThreadsDrawer(false);
                } else {
                    setIsOpen(false);
                }
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, showThreadsDrawer]);

    // Smooth, zero-jank sticky bottom auto-scroll (instant direct scrollTop during streaming; respects user scroll-up)
    const lastMessageContentLen = messages.length > 0
        ? (messages[messages.length - 1]?.content?.length || 0) + (messages[messages.length - 1]?.thinking?.length || 0)
        : 0;

    useEffect(() => {
        if (activeTab !== 'chat' || !isOpen) return;
        const el = messagesContainerRef.current;
        if (!el) return;
        if (!autoScrollPinnedRef.current && isStreaming) return;
        if (isStreaming || shouldReduceMotion) {
            el.scrollTop = el.scrollHeight;
        } else {
            scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages.length, lastMessageContentLen, isStreaming, activeTab, isOpen, shouldReduceMotion]);

    // Clean up TTS & mic on close
    useEffect(() => {
        if (!isOpen) {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
                setSpeakingMsgId(null);
            }
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch {
                    /* ignore */
                }
                setIsListening(false);
            }
        }
    }, [isOpen]);

    const dismissGreeting = () => {
        setShowGreeting(false);
        try {
            window.sessionStorage.setItem(GREETING_STORAGE_ID, '1');
        } catch {
            /* ignore */
        }
    };

    // Notify PortfolioVisitTracker whenever the visitor opens the chatbot
    useEffect(() => {
        if (isOpen && typeof window !== 'undefined') {
            window.dispatchEvent(
                new CustomEvent('ishan-chatbot-activity', {
                    detail: { opened: true, sessionId: activeThreadId },
                })
            );
        }
    }, [isOpen, activeThreadId]);

    const handleSaveVisitorProfile = async (e) => {
        e.preventDefault();
        const cleaned = {
            name: profileDraft.name.trim().slice(0, 120),
            email: profileDraft.email.trim().slice(0, 254),
            company: profileDraft.company.trim().slice(0, 120),
        };
        if (cleaned.name.length < 2) {
            setProfileError('Please enter your full name (at least 2 characters).');
            return;
        }
        if (!EMAIL_CHECK_RE.test(cleaned.email)) {
            setProfileError('Please enter a valid email address.');
            return;
        }

        setProfileError('');
        setSavingProfile(true);
        try {
            const res = await fetch('/api/chat/visitor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: activeThreadId,
                    visitorId,
                    visitId: getVisitSessionId(),
                    name: cleaned.name,
                    email: cleaned.email,
                    company: cleaned.company,
                    activeSection,
                }),
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                setProfileError(json.error || 'Could not save your details. Please try again.');
                return;
            }

            setVisitorProfile(cleaned);
            setShowIntroCard(false);
            setContactForm((f) => ({
                ...f,
                name: f.name || cleaned.name,
                email: f.email || cleaned.email,
                company: f.company || cleaned.company,
            }));
            try {
                window.localStorage.setItem(PROFILE_STORAGE_ID, JSON.stringify(cleaned));
            } catch {
                /* ignore */
            }
            window.dispatchEvent(
                new CustomEvent('ishan-chatbot-activity', {
                    detail: { opened: true, used: true, sessionId: activeThreadId },
                })
            );

            setProfileSavedToast(true);
            setTimeout(() => setProfileSavedToast(false), 2600);

            if (pendingPrompt) {
                const queued = pendingPrompt;
                setPendingPrompt(null);
                sendMessage(queued, { profileOverride: cleaned });
            }
        } catch {
            setProfileError('Network error while checking in. Please try again.');
        } finally {
            setSavingProfile(false);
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
            el.classList.add('ring-2', 'ring-teal-400/60', 'ring-inset');
            setTimeout(() => {
                el.classList.remove('ring-2', 'ring-teal-400/60', 'ring-inset');
            }, 1800);
        }
    }, []);

    const executeAgentBrowserAction = useCallback(
        (action) => {
            if (!action || typeof window === 'undefined') return;
            if (action.type === 'navigate' && action.section) {
                handleNavigateSection(action.section);
                return;
            }
            if (action.type === 'agent_ui') {
                if (action.action === 'scroll_highlight' && action.section) {
                    handleNavigateSection(action.section);
                    return;
                }
                window.dispatchEvent(new CustomEvent('ishan-agent-action', { detail: action }));
                return;
            }
            if (action.type === 'agent_recruiter') {
                if (action.action === 'download_resume') {
                    const a = document.createElement('a');
                    a.href = action.url || '/Ishan_Chakraborty_Resume.pdf';
                    a.download = 'Ishan_Chakraborty_Resume.pdf';
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    showAppToast({
                        title: 'Downloading Resume PDF',
                        description: 'Ishan_Chakraborty_Resume.pdf',
                        tone: 'emerald',
                    });
                } else if (action.action === 'copy_contact' && action.value) {
                    navigator.clipboard?.writeText(action.value).catch(() => {});
                    showAppToast({
                        title: `Copied ${action.label || 'Contact'}`,
                        description: action.value,
                        tone: 'teal',
                    });
                } else if (action.action === 'open_contact_form') {
                    setContactForm((prev) => ({
                        ...prev,
                        inquiryType: action.inquiryType || prev.inquiryType,
                        message: action.prefillMessage || prev.message,
                    }));
                    setActiveTab('contact');
                    showAppToast({
                        title: 'Contact Form Pre-filled',
                        description: 'Review and click Send Message anytime.',
                        tone: 'teal',
                    });
                }
            }
        },
        [handleNavigateSection]
    );

    // Record 👍/👎 feedback to backend /api/chat/feedback
    const submitFeedback = async (msg, msgIdx, rating, customComment = '') => {
        const prevUserMsg = [...messages.slice(0, msgIdx)]
            .reverse()
            .find((m) => m.role === 'user');

        setFeedbackMap((prev) => ({
            ...prev,
            [msg.id]: {
                rating,
                saved: false,
                submitting: true,
                commentOpen: rating === 'down' && !customComment,
                commentText: customComment || prev[msg.id]?.commentText || '',
            },
        }));

        try {
            const res = await fetch('/api/chat/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: activeThreadId,
                    messageId: msg.id,
                    rating,
                    comment: customComment,
                    question: prevUserMsg?.content || '',
                    answerSnippet: (msg.content || '').slice(0, 500),
                    visitorProfile,
                }),
            });
            setFeedbackMap((prev) => ({
                ...prev,
                [msg.id]: {
                    ...prev[msg.id],
                    rating,
                    saved: res.ok,
                    submitting: false,
                    commentOpen: rating === 'down' && !customComment,
                },
            }));
        } catch {
            setFeedbackMap((prev) => ({
                ...prev,
                [msg.id]: { ...prev[msg.id], submitting: false },
            }));
        }
    };

    // Core streaming send function
    const sendMessage = useCallback(
        async (overrideText, opts = {}) => {
            const text = String(overrideText ?? input).trim();
            if (!text || isStreaming) return;

            if (isListening && recognitionRef.current) {
                try {
                    recognitionRef.current.stop();
                } catch {
                    /* ignore */
                }
                setIsListening(false);
                setInterimTranscript('');
            }

            const effectiveProfile = opts.profileOverride || visitorProfile;
            if (!isValidVisitorProfile(effectiveProfile)) {
                setPendingPrompt(text);
                setActiveTab('chat');
                setIsOpen(true);
                setShowGreeting(false);
                setProfileError('Please enter your name and email address to unlock Ishan AI.');
                return;
            }

            setErrorBanner('');
            setVoiceMessage('');
            setStatusNote('');
            setShowThreadsDrawer(false);
            setActiveTab('chat');
            setIsOpen(true);
            setShowGreeting(false);
            if (overrideText === undefined) setInput('');
            if (typeof window !== 'undefined') {
                window.dispatchEvent(
                    new CustomEvent('ishan-chatbot-activity', {
                        detail: { opened: true, used: true, sessionId: activeThreadId },
                    })
                );
            }

            const activeModelToSend = selectedModelRef.current || selectedModel;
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
                model: activeModelToSend,
                requestedModel: activeModelToSend,
                isFallback: false,
                tools: [],
                widgets: [],
                ts: Date.now(),
            };
            autoScrollPinnedRef.current = true;

            const flushStreamBuffer = () => {
                const buf = streamBufferRef.current;
                if (buf.rafId) {
                    window.cancelAnimationFrame(buf.rafId);
                    buf.rafId = 0;
                }
                const pendingToken = buf.token;
                const pendingThinking = buf.thinking;
                if (!pendingToken && !pendingThinking) return;
                buf.token = '';
                buf.thinking = '';
                updateActiveThread((t) => ({
                    ...t,
                    messages: t.messages.map((m) =>
                        m.id === assistantId
                            ? {
                                  ...m,
                                  thinking: pendingThinking ? (m.thinking || '') + pendingThinking : m.thinking,
                                  content: pendingToken ? (m.content || '') + pendingToken : m.content,
                              }
                            : m
                    ),
                }));
            };

            const queueStreamDelta = (field, delta) => {
                if (!delta) return;
                const buf = streamBufferRef.current;
                buf.assistantId = assistantId;
                buf[field] += delta;
                if (!buf.rafId) {
                    buf.rafId = window.requestAnimationFrame(() => {
                        buf.rafId = 0;
                        flushStreamBuffer();
                    });
                }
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
                        language: lang,
                        model: activeModelToSend,
                        enableReasoning: reasoningEnabledRef.current,
                        sessionId: activeThreadId,
                        visitorId,
                        visitId: getVisitSessionId(),
                        visitorProfile: effectiveProfile,
                    }),
                    signal: controller.signal,
                });

                if (!res.ok) {
                    const errJson = await res.json().catch(() => ({}));
                    if (errJson.code === 'VISITOR_INFO_REQUIRED') {
                        setPendingPrompt(text);
                        setProfileError(errJson.error || 'Please enter your name and valid email address.');
                        setShowIntroCard(true);
                        updateActiveThread((t) => ({
                            ...t,
                            messages: t.messages.filter((m) => m.id !== assistantId && m.id !== userMsg.id),
                        }));
                        return;
                    }
                    const errMsg =
                        errJson.error ||
                        (res.status === 429
                            ? 'You are sending messages too quickly. Please wait a moment and try again.'
                            : 'Unable to reach Ishan AI right now. Please try again.');
                    setErrorBanner(errMsg);
                    updateActiveThread((t) => ({
                        ...t,
                        messages: t.messages.map((m) =>
                            m.id === assistantId ? { ...m, content: `⚠️ ${errMsg}` } : m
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
                            if (ev.model) {
                                updateActiveThread((t) => ({
                                    ...t,
                                    messages: t.messages.map((m) =>
                                        m.id === assistantId
                                            ? {
                                                  ...m,
                                                  model: ev.model,
                                                  requestedModel: ev.requestedModel || m.requestedModel || ev.model,
                                                  isFallback: Boolean(ev.isFallback),
                                              }
                                            : m
                                    ),
                                }));
                            }
                        } else if (ev.type === 'status') {
                            setStatusNote(ev.text || '');
                        } else if (ev.type === 'thinking') {
                            queueStreamDelta('thinking', ev.delta || '');
                        } else if (ev.type === 'tool_start') {
                            flushStreamBuffer();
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
                            flushStreamBuffer();
                            updateActiveThread((t) => ({
                                ...t,
                                messages: t.messages.map((m) => {
                                    if (m.id !== assistantId) return m;
                                    const updatedTools = (m.tools || []).map((tl) =>
                                        tl.id === ev.id
                                            ? {
                                                  ...tl,
                                                  done: true,
                                                  doneLabel: toCompletedToolLabel(ev.name || tl.name, tl.label, ev.doneLabel),
                                              }
                                            : tl
                                    );
                                    const nextWidgets = ev.widget
                                        ? [...(m.widgets || []), ev.widget]
                                        : m.widgets || [];
                                    return { ...m, tools: updatedTools, widgets: nextWidgets };
                                }),
                            }));
                        } else if (ev.type === 'action') {
                            executeAgentBrowserAction(ev.action);
                        } else if (ev.type === 'token') {
                            setStatusNote('');
                            queueStreamDelta('token', ev.delta || '');
                        } else if (ev.type === 'suggestions' && Array.isArray(ev.items)) {
                            flushStreamBuffer();
                            setSuggestions(ev.items);
                        } else if (ev.type === 'done') {
                            flushStreamBuffer();
                        } else if (ev.type === 'error') {
                            flushStreamBuffer();
                            setErrorBanner(ev.message || 'An error occurred.');
                        }
                    }
                }
                flushStreamBuffer();
            } catch (err) {
                flushStreamBuffer();
                if (err?.name !== 'AbortError') {
                    setErrorBanner('Connection interrupted. Please try again.');
                    updateActiveThread((t) => ({
                        ...t,
                        messages: t.messages.map((m) =>
                            m.id === assistantId && !m.content
                                ? {
                                      ...m,
                                      content:
                                          'Connection interrupted before the reply finished. Click **Regenerate** to retry.',
                                  }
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
        [
            input,
            isStreaming,
            isListening,
            messages,
            mode,
            activeSection,
            lang,
            selectedModel,
            activeThreadId,
            visitorId,
            visitorProfile,
            updateActiveThread,
            executeAgentBrowserAction,
        ]
    );

    // Allow portfolio components (e.g., Dynamic FAQ "Ask Ishan AI" buttons) to trigger chat seamlessly
    useEffect(() => {
        const onAskAi = (event) => {
            const prompt = String(event?.detail?.prompt || '').trim();
            if (!prompt) return;
            setIsOpen(true);
            setShowGreeting(false);
            setActiveTab('chat');
            sendMessage(prompt);
        };
        window.addEventListener('ishan-ask-ai', onAskAi);
        return () => window.removeEventListener('ishan-ask-ai', onAskAi);
    }, [sendMessage]);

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
        utter.lang = langMeta.speech || 'en-IN';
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

    // Fixed Voice Input with explicit mic permission request, interim banner & clear errors
    const toggleVoice = async () => {
        setVoiceMessage('');

        if (isListening) {
            try {
                recognitionRef.current?.stop();
            } catch {
                /* ignore */
            }
            setIsListening(false);
            setInterimTranscript('');
            return;
        }

        const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
        if (!SR) {
            setVoiceMessage('Voice dictation requires Google Chrome, Microsoft Edge, or Safari.');
            return;
        }

        // Explicitly request microphone access first so permission prompts & errors surface cleanly
        if (navigator.mediaDevices?.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach((tr) => tr.stop());
            } catch (err) {
                const errName = err?.name || '';
                if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
                    setVoiceMessage('Microphone permission denied. Allow mic access in your browser address bar and retry.');
                } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
                    setVoiceMessage('No microphone detected on this device.');
                } else {
                    setVoiceMessage('Could not access microphone. Check browser audio permissions.');
                }
                return;
            }
        }

        try {
            const rec = new SR();
            rec.lang = langMeta.speech || 'en-IN';
            rec.interimResults = true;
            rec.continuous = false;
            rec.maxAlternatives = 1;

            baseInputBeforeVoiceRef.current = input.trim();
            let finalSegment = '';

            rec.onstart = () => {
                setIsListening(true);
                setInterimTranscript('');
                setVoiceMessage('');
            };

            rec.onresult = (event) => {
                let interim = '';
                let finalText = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const phrase = event.results[i][0]?.transcript || '';
                    if (event.results[i].isFinal) {
                        finalText += phrase;
                    } else {
                        interim += phrase;
                    }
                }
                if (finalText) {
                    finalSegment = `${finalSegment} ${finalText}`.trim();
                }
                setInterimTranscript(interim.trim());
                const combined = [baseInputBeforeVoiceRef.current, finalSegment, interim.trim()]
                    .filter(Boolean)
                    .join(' ');
                setInput(combined);
            };

            rec.onerror = (event) => {
                setIsListening(false);
                setInterimTranscript('');
                const code = event?.error || 'unknown';
                if (code === 'not-allowed' || code === 'service-not-allowed') {
                    setVoiceMessage('Speech recognition blocked. Allow microphone permission in browser settings.');
                } else if (code === 'audio-capture') {
                    setVoiceMessage('No working microphone found. Check your system audio input.');
                } else if (code === 'no-speech') {
                    setVoiceMessage('No speech heard — click the mic and speak clearly.');
                } else if (code === 'network') {
                    setVoiceMessage('Browser speech service unavailable (some browsers like Brave block Web Speech cloud servers).');
                } else if (code !== 'aborted') {
                    setVoiceMessage(`Voice input error (${code}). Please try again or type your question.`);
                }
            };

            rec.onend = () => {
                setIsListening(false);
                setInterimTranscript('');
                textareaRef.current?.focus();
            };

            recognitionRef.current = rec;
            setIsListening(true);
            rec.start();
        } catch {
            setIsListening(false);
            setVoiceMessage('Unable to start voice recognition in this browser window.');
        }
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

    // Contact form: persist to /api/contact + copy + open mailto
    const handleContactSubmit = async (e) => {
        e.preventDefault();
        const name = contactForm.name.trim();
        const email = contactForm.email.trim();
        const company = contactForm.company.trim();
        const message = contactForm.message.trim();
        if (!name || !email || !message) {
            setContactStatus({ type: 'error', text: 'Please fill in your name, email, and message.' });
            return;
        }

        setContactSending(true);
        setContactStatus({ type: '', text: '' });

        const fullText = `Inquiry Type: ${contactForm.inquiryType}\nName: ${name}\nEmail: ${email}${company ? `\nCompany: ${company}` : ''}\n\n${message}`;
        let savedToInbox = false;
        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    email,
                    company,
                    inquiryType: contactForm.inquiryType,
                    message,
                    source: 'chatbot_contact_tab',
                }),
            });
            savedToInbox = res.ok;
        } catch {
            /* continue with clipboard + mailto fallback */
        }

        try {
            await navigator.clipboard.writeText(fullText);
        } catch {
            /* ignore */
        }

        const subject = encodeURIComponent(`[${contactForm.inquiryType}] Portfolio Inquiry from ${name}`);
        const body = encodeURIComponent(fullText);
        window.location.href = `mailto:${resumeData.email}?subject=${subject}&body=${body}`;

        setContactSending(false);
        setContactStatus({
            type: 'success',
            text: savedToInbox
                ? 'Saved to Ishan’s inbox, copied to clipboard & opened your email app!'
                : 'Copied your message to clipboard & opened your email app!',
        });
        setContactForm((prev) => ({ ...prev, message: '' }));
        setTimeout(() => setContactStatus({ type: '', text: '' }), 6000);
    };

    const sectionMeta = SECTION_PROMPTS[activeSection] || SECTION_PROMPTS.hero;
    const promptCacheEntry = aiPromptsByKey[`${activeSection}:${mode}:${lang}`];
    const localizedFallbackPrompts = lang !== 'en' && Array.isArray(t('chatPrompts')) ? t('chatPrompts') : sectionMeta.prompts;
    const sectionDynamicPrompts = promptCacheEntry?.prompts || localizedFallbackPrompts;
    const isAiGeneratedPrompts = promptCacheEntry?.source === 'ai_live' || promptCacheEntry?.source === 'ai_cached';
    const activeQuickPrompts = suggestions.length > 0 ? suggestions : sectionDynamicPrompts;

    return (
        <div
            dir="ltr"
            data-no-translate
            className="fixed bottom-3 right-2 sm:bottom-4 sm:right-4 2xl:bottom-5 2xl:right-5 z-[90] flex flex-col items-end gap-2 sm:gap-2.5 font-sans max-w-[calc(100vw-1rem)]"
        >
            {/* ── Proactive Section-Aware Greeting Bubble ── */}
            <AnimatePresence>
                {!isOpen && showGreeting && (
                    <motion.div
                        dir={langMeta.dir}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.25 }}
                        className="hidden xl:block relative max-w-[270px] rounded-2xl rounded-br-sm border border-teal-500/30 bg-[#0d1016] px-3.5 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
                    >
                        <PreviewTooltip variant="detail" title="Dismiss greeting">
                            <button
                                type="button"
                                onClick={dismissGreeting}
                                aria-label="Dismiss greeting"
                                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-neutral-800 border border-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center"
                            >
                                <X size={11} />
                            </button>
                        </PreviewTooltip>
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
                                {t('brandAiName')} · {t('heroAvailable')}
                            </p>
                            <p className="text-xs text-neutral-200 leading-snug group-hover:text-white transition-colors">
                                {lang === 'en' ? sectionMeta.greeting : t('chatGreetingTitle')}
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
                        dir={langMeta.dir}
                        aria-label="Ishan AI Portfolio Messenger"
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className={`flex flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-[#090b10] shadow-[0_24px_80px_rgba(0,0,0,0.85)] transition-[width,height] duration-200 ${
                            isExpanded
                                ? 'w-[calc(100vw-1rem)] sm:w-[min(90vw,540px)] md:w-[min(78vw,560px)] lg:w-[min(64vw,590px)] xl:w-[620px] h-[min(calc(100dvh-5.5rem),640px)] lg:h-[min(calc(100dvh-5.75rem),670px)] 2xl:h-[min(calc(100dvh-6.75rem),720px)]'
                                : 'w-[calc(100vw-1rem)] sm:w-[min(86vw,396px)] md:w-[min(52vw,408px)] lg:w-[min(42vw,416px)] xl:w-[424px] h-[min(calc(100dvh-5.5rem),580px)] lg:h-[min(calc(100dvh-6rem),604px)] 2xl:h-[min(calc(100dvh-6.75rem),632px)]'
                        }`}
                    >
                        {/* ── Top Header ── */}
                        <header className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 bg-gradient-to-r from-teal-500/15 via-[#0e121a] to-blue-500/15 border-b border-neutral-800/90 flex-shrink-0">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <PreviewTooltip
                                    variant="image"
                                    image={profileImg}
                                    imageAlt="Ishan Chakraborty"
                                    title="Ishan Chakraborty"
                                    badge="Sr. Exec @ MSE"
                                    description="AI/ML, Frontend & Backend Engineer · FinTech & QA Specialist"
                                    side="bottom"
                                >
                                    <div className="relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-teal-400/50 flex-shrink-0 cursor-pointer">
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
                                </PreviewTooltip>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <h2 className="text-sm font-bold text-neutral-100 truncate">{t('brandAiName')}</h2>
                                        <ChatModelSelector
                                            value={selectedModel}
                                            disabled={isStreaming}
                                            onChange={(nextModel) => {
                                                const clean = normalizeChatModel(nextModel);
                                                selectedModelRef.current = clean;
                                                setSelectedModel(clean);
                                                try {
                                                    window.localStorage.setItem('ishan_ai_selected_model_v1', clean);
                                                } catch {
                                                    /* ignore */
                                                }
                                            }}
                                        />
                                    </div>
                                    <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                                        {t('chatAssistant')} · {t('chatViewing')} #{activeSection}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                                <PreviewTooltip
                                    variant="detail"
                                    side="bottom"
                                    title={isExpanded ? 'Compact view' : 'Expand view'}
                                    description="Resize messenger panel width & height"
                                    className="hidden sm:inline-flex"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setIsExpanded((v) => !v)}
                                        aria-label={isExpanded ? 'Compact panel size' : 'Expand panel size'}
                                        className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                    >
                                        {isExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                                    </button>
                                </PreviewTooltip>
                                <PreviewTooltip
                                    variant="detail"
                                    side="bottom"
                                    title="Close Messenger"
                                    shortcut="Esc"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(false)}
                                        aria-label="Close Ishan AI Messenger"
                                        className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </PreviewTooltip>
                            </div>
                        </header>

                        {/* ═══════════════════════════════════════════════════════ */}
                        {/* TAB 1: HOME                                             */}
                        {/* ═══════════════════════════════════════════════════════ */}
                        {activeTab === 'home' && (
                            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden chatbot-scroll p-3 space-y-2 flex flex-col">
                                <div className="rounded-xl p-2.5 bg-gradient-to-br from-teal-500/15 via-[#10141d] to-blue-600/15 border border-teal-500/25 space-y-1.5">
                                    <div className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-emerald-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                        {t('chatOnline')}
                                    </div>
                                    <h3 className="text-[13.5px] font-bold text-neutral-100 leading-snug">
                                        {t('chatGreetingTitle')}
                                    </h3>
                                    <p className="text-[11px] text-neutral-400 leading-snug">
                                        {t('chatGreetingBody')}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('chat')}
                                        className="w-full mt-0.5 py-2 px-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-500 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 hover:brightness-110 transition-all"
                                    >
                                        <MessageSquare size={13} />
                                        {t('chatStart')}
                                    </button>
                                </div>

                                {messages.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('chat')}
                                        className="w-full text-left px-3 py-2 rounded-xl bg-neutral-900/80 border border-neutral-800 hover:border-teal-500/40 transition-colors flex items-center justify-between gap-2"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-semibold text-teal-400 uppercase tracking-wider">
                                                {t('chatContinue')}
                                            </p>
                                            <p className="text-xs text-neutral-200 truncate">{activeThread.title}</p>
                                        </div>
                                        <ChevronRight size={14} className="text-neutral-500 flex-shrink-0" />
                                    </button>
                                )}

                                {/* Quick Action Tiles */}
                                <div className="grid grid-cols-2 gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMode('recruiter');
                                            setActiveTab('chat');
                                            setInput('Match this Job Description against Ishan’s profile:\n');
                                            setTimeout(() => textareaRef.current?.focus(), 100);
                                        }}
                                        className="p-2.5 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-teal-500/40 hover:bg-neutral-900 text-left transition-all space-y-0.5"
                                    >
                                        <Briefcase size={13} className="text-teal-400 mb-0.5" />
                                        <p className="text-[11px] font-semibold text-neutral-100 leading-tight">{t('tileJdTitle')}</p>
                                        <p className="text-[10px] text-neutral-500 truncate">{t('tileJdSub')}</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => sendMessage(sectionDynamicPrompts[2] || 'Start a guided portfolio tour starting with Ishan’s experience section.')}
                                        className="p-2.5 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-blue-500/40 hover:bg-neutral-900 text-left transition-all space-y-0.5"
                                    >
                                        <Compass size={13} className="text-blue-400 mb-0.5" />
                                        <p className="text-[11px] font-semibold text-neutral-100 leading-tight">{t('tileTourTitle')}</p>
                                        <p className="text-[10px] text-neutral-500 truncate">{t('tileTourSub')}</p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => sendMessage('Compare Creator Nexus Studio, RelayNest, and YesBill side-by-side.')}
                                        className="p-2.5 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-purple-500/40 hover:bg-neutral-900 text-left transition-all space-y-0.5"
                                    >
                                        <Code2 size={13} className="text-purple-400 mb-0.5" />
                                        <p className="text-[11px] font-semibold text-neutral-100 leading-tight">{t('tileCompareTitle')}</p>
                                        <p className="text-[10px] text-neutral-500 truncate">{t('tileCompareSub')}</p>
                                    </button>
                                    <a
                                        href="/Ishan_Chakraborty_Resume.pdf"
                                        download="Ishan_Chakraborty_Resume.pdf"
                                        className="p-2.5 rounded-xl bg-neutral-900/70 border border-neutral-800 hover:border-emerald-500/40 hover:bg-neutral-900 text-left transition-all space-y-0.5 block"
                                    >
                                        <FileText size={13} className="text-emerald-400 mb-0.5" />
                                        <p className="text-[11px] font-semibold text-neutral-100 leading-tight">{t('tileResumeTitle')}</p>
                                        <p className="text-[10px] text-neutral-500 truncate">{t('tileResumeSub')}</p>
                                    </a>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-[10.5px] font-semibold text-neutral-400 uppercase tracking-wider inline-flex items-center gap-1.5">
                                            <span>{t('chatSuggestedFor')} #{activeSection}</span>
                                            {isAiGeneratedPrompts && (
                                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 normal-case">
                                                    <Sparkles size={8} /> AI
                                                </span>
                                            )}
                                        </p>
                                        <PreviewTooltip
                                            variant="detail"
                                            title="Generate Fresh AI Prompts"
                                            description="Generate fresh AI-crafted questions for this section"
                                        >
                                            <button
                                                type="button"
                                                disabled={loadingAiPrompts}
                                                onClick={() => fetchAiQuickPrompts(activeSection, mode, lang, true)}
                                                aria-label="Refresh AI suggested prompts"
                                                className="inline-flex items-center gap-1 text-[10px] text-teal-400 hover:text-teal-300 disabled:opacity-50 transition-colors"
                                            >
                                                <RefreshCw size={10} className={loadingAiPrompts ? 'animate-spin' : ''} />
                                                <span>{loadingAiPrompts ? t('chatGenerating') : t('chatAiRefresh')}</span>
                                            </button>
                                        </PreviewTooltip>
                                    </div>
                                    <div className="space-y-1.5">
                                        {loadingAiPrompts ? (
                                            <ChatbotPromptsSkeleton count={3} />
                                        ) : (
                                            sectionDynamicPrompts.map((p) => (
                                                <button
                                                    key={p}
                                                    type="button"
                                                    onClick={() => sendMessage(p)}
                                                    className="w-full text-left px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-neutral-800/90 hover:border-teal-500/40 hover:bg-teal-500/[0.06] text-[11.5px] text-neutral-300 hover:text-neutral-100 flex items-center justify-between gap-2 transition-colors"
                                                >
                                                    <span className="truncate">{p}</span>
                                                    <ChevronRight size={12} className="text-teal-400 flex-shrink-0" />
                                                </button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════ */}
                        {/* TAB 2: CHAT                                             */}
                        {/* ═══════════════════════════════════════════════════════ */}
                        {activeTab === 'chat' && (
                            <div className="flex-1 flex flex-col min-h-0 relative">
                                {/* Mode & Thread Toolbar (shown once visitor is verified) */}
                                {isProfileVerified && (
                                <div className="flex items-center justify-between gap-1 px-2.5 sm:px-3 py-1.5 border-b border-neutral-800/80 bg-[#0d1016] flex-shrink-0 z-30">
                                    <div className="flex items-center gap-0.5 sm:gap-1 min-w-0" role="group" aria-label="Assistant mode">
                                        {VISITOR_MODES.map((m) => {
                                            const Icon = m.icon;
                                            const active = mode === m.id;
                                            const modeLabel =
                                                m.id === 'recruiter'
                                                    ? t('chatModeRecruiter')
                                                    : m.id === 'engineer'
                                                      ? t('chatModeEngineer')
                                                      : t('chatModeOverview');
                                            return (
                                                <PreviewTooltip
                                                    key={m.id}
                                                    variant="detail"
                                                    side="bottom"
                                                    title={`${modeLabel}`}
                                                    description={m.desc}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => setMode(m.id)}
                                                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10.5px] font-medium whitespace-nowrap transition-colors ${
                                                            active
                                                                ? 'bg-teal-500/20 border border-teal-500/40 text-teal-300'
                                                                : 'text-neutral-400 hover:text-neutral-200 border border-transparent'
                                                        }`}
                                                    >
                                                        <Icon size={10} className={isExpanded ? 'inline' : 'hidden xl:inline'} aria-hidden="true" />
                                                        {modeLabel}
                                                    </button>
                                                </PreviewTooltip>
                                            );
                                        })}
                                    </div>

                                    <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
                                        <PreviewTooltip
                                            variant="detail"
                                            side="bottom"
                                            title={isProfileVerified ? `Checked in: ${visitorProfile.name}` : 'Check-In Required'}
                                            description={isProfileVerified ? `${visitorProfile.email} — Click to update` : 'Name & Email required to chat'}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (!isProfileVerified) return;
                                                    setProfileDraft(visitorProfile);
                                                    setProfileError('');
                                                    setShowIntroCard((v) => !v);
                                                }}
                                                aria-label="Edit your checked-in contact details"
                                                className={`p-1.5 rounded-lg text-xs transition-colors ${
                                                    isProfileVerified || showIntroCard
                                                        ? 'bg-teal-500/15 text-teal-300 border border-teal-500/35'
                                                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                                                }`}
                                            >
                                                <UserCheck size={14} />
                                            </button>
                                        </PreviewTooltip>
                                        <PreviewTooltip
                                            variant="detail"
                                            side="bottom"
                                            title="Saved Conversations"
                                            description={`${threads.length} saved thread${threads.length === 1 ? '' : 's'}`}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setShowThreadsDrawer((v) => !v)}
                                                aria-label="Conversation history"
                                                aria-expanded={showThreadsDrawer}
                                                className={`p-1.5 rounded-lg text-xs transition-colors ${
                                                    showThreadsDrawer
                                                        ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                                                        : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/5 border border-transparent'
                                                }`}
                                            >
                                                <History size={14} />
                                            </button>
                                        </PreviewTooltip>
                                        <PreviewTooltip
                                            variant="detail"
                                            side="bottom"
                                            title="New Chat"
                                            description="Start a fresh conversation"
                                        >
                                            <button
                                                type="button"
                                                onClick={handleNewThread}
                                                aria-label="Start new chat"
                                                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </PreviewTooltip>
                                        {messages.length > 0 && (
                                            <PreviewTooltip
                                                variant="detail"
                                                side="bottom"
                                                title={exportedToast ? 'Transcript Exported!' : 'Export Transcript'}
                                                description="Download this conversation as Markdown (.md)"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={handleExportTranscript}
                                                    aria-label="Export transcript as Markdown"
                                                    className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-100 hover:bg-white/5 transition-colors"
                                                >
                                                    {exportedToast ? (
                                                        <Check size={14} className="text-emerald-400" />
                                                    ) : (
                                                        <Download size={14} />
                                                    )}
                                                </button>
                                            </PreviewTooltip>
                                        )}
                                    </div>
                                </div>
                                )}

                                {/* Saved Threads Drawer Overlay — Solid opaque panel + backdrop scrim (ZERO overlap/bleed!) */}
                                <AnimatePresence>
                                    {showThreadsDrawer && isProfileVerified && (
                                        <>
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                onClick={() => setShowThreadsDrawer(false)}
                                                aria-hidden="true"
                                                className="absolute inset-x-0 top-[40px] bottom-0 z-20 bg-black/75 backdrop-blur-sm"
                                            />
                                            <motion.div
                                                initial={{ opacity: 0, y: -8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -8 }}
                                                transition={{ duration: 0.16 }}
                                                className="absolute inset-x-2.5 top-[48px] z-30 max-h-[68%] overflow-y-auto chatbot-scroll rounded-2xl bg-[#0c0f16] border border-neutral-700/90 p-3.5 shadow-[0_22px_56px_rgba(0,0,0,0.9)] ring-1 ring-white/5 space-y-2"
                                            >
                                                <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                                                    <span className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider">
                                                        Conversations ({threads.length})
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={handleNewThread}
                                                            className="text-[11px] px-2 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 hover:bg-teal-500/25 font-medium inline-flex items-center gap-1 transition-colors"
                                                        >
                                                            <Plus size={11} /> New Chat
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowThreadsDrawer(false)}
                                                            aria-label="Close conversations list"
                                                            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-white/5"
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="space-y-1.5">
                                                    {threads.map((t) => {
                                                        const isCurr = t.id === activeThreadId;
                                                        return (
                                                            <div
                                                                key={t.id}
                                                                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs border transition-colors ${
                                                                    isCurr
                                                                        ? 'bg-teal-500/15 border-teal-500/45 text-neutral-100'
                                                                        : 'bg-[#121620] border-neutral-800 text-neutral-300 hover:border-neutral-700 hover:text-white'
                                                                }`}
                                                            >
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setActiveThreadId(t.id);
                                                                        setShowThreadsDrawer(false);
                                                                    }}
                                                                    className="text-left min-w-0 flex-1"
                                                                >
                                                                    <p className="font-medium truncate">{t.title}</p>
                                                                    <p className="text-[10px] text-neutral-500 mt-0.5">
                                                                        {t.messages.length} {t.messages.length === 1 ? 'message' : 'messages'}
                                                                        {isCurr ? ' · Active' : ''}
                                                                    </p>
                                                                </button>
                                                                <PreviewTooltip variant="detail" title="Delete thread">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleDeleteThread(t.id)}
                                                                        aria-label={`Delete conversation ${t.title}`}
                                                                        className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                                                    >
                                                                        <Trash2 size={13} />
                                                                    </button>
                                                                </PreviewTooltip>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>

                                {/* Edit Verified Visitor Info Card (only when already checked in and user clicks edit) */}
                                <AnimatePresence>
                                    {isProfileVerified && showIntroCard && (
                                        <motion.form
                                            onSubmit={handleSaveVisitorProfile}
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden border-b border-teal-500/25 bg-[#0d131d] px-3 py-2.5 flex-shrink-0"
                                        >
                                            <div className="flex items-center justify-between gap-2 mb-2">
                                                <span className="text-[11px] font-semibold text-teal-300 inline-flex items-center gap-1.5">
                                                    <UserCheck size={12} aria-hidden="true" />
                                                    Update Your Check-In Details
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowIntroCard(false);
                                                        setProfileError('');
                                                    }}
                                                    aria-label="Close profile editor"
                                                    className="text-[10.5px] text-neutral-400 hover:text-white"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                                <input
                                                    type="text"
                                                    required
                                                    minLength={2}
                                                    maxLength={120}
                                                    value={profileDraft.name}
                                                    onChange={(e) => setProfileDraft((p) => ({ ...p, name: e.target.value }))}
                                                    placeholder="Full Name *"
                                                    aria-label="Full Name (required)"
                                                    className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-[11.5px] text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                                                />
                                                <input
                                                    type="email"
                                                    required
                                                    maxLength={254}
                                                    value={profileDraft.email}
                                                    onChange={(e) => setProfileDraft((p) => ({ ...p, email: e.target.value }))}
                                                    placeholder="Email Address *"
                                                    aria-label="Email Address (required)"
                                                    className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-[11.5px] text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                                                />
                                            </div>
                                            {profileError && (
                                                <p role="alert" className="text-[10.5px] text-rose-300 mt-1.5">
                                                    {profileError}
                                                </p>
                                            )}
                                            <div className="flex items-center gap-1.5 mt-1.5">
                                                <div className="relative flex-1">
                                                    <Building2 size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
                                                    <input
                                                        type="text"
                                                        maxLength={120}
                                                        value={profileDraft.company}
                                                        onChange={(e) => setProfileDraft((p) => ({ ...p, company: e.target.value }))}
                                                        placeholder="Company / Role (optional)"
                                                        aria-label="Company or Role (optional)"
                                                        className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-[11.5px] text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                                                    />
                                                </div>
                                                <button
                                                    type="submit"
                                                    disabled={savingProfile}
                                                    className="px-3 py-1.5 rounded-lg bg-teal-500 text-neutral-950 font-bold text-[11px] hover:bg-teal-400 disabled:opacity-50 transition-colors flex-shrink-0"
                                                >
                                                    {savingProfile ? 'Saving…' : 'Update'}
                                                </button>
                                            </div>
                                        </motion.form>
                                    )}
                                </AnimatePresence>

                                {profileSavedToast && (
                                    <div className="px-3 py-1 bg-emerald-500/15 border-b border-emerald-500/25 text-[10.5px] text-emerald-300 text-center flex-shrink-0">
                                        Checked in as {visitorProfile.name} — ready to chat!
                                    </div>
                                )}

                                {/* STRICT COMPULSORY VISITOR CHECK-IN GATE (Compact zero-scroll fit on all viewports) */}
                                {!isProfileVerified ? (
                                    <div className="flex-1 min-h-0 overflow-y-auto chatbot-scroll px-3.5 py-3 flex flex-col">
                                        <form
                                            onSubmit={handleSaveVisitorProfile}
                                            className="my-auto w-full rounded-2xl border border-teal-500/25 bg-[#0c111b] p-3.5 space-y-2.5 shadow-xl"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
                                                    <UserCheck size={15} aria-hidden="true" />
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-xs font-bold text-neutral-100 leading-tight">
                                                        {t('chatCheckInTitle')}
                                                    </h3>
                                                    <p className="text-[10.5px] text-neutral-400 leading-snug mt-0.5">
                                                        {t('chatCheckInSub')}
                                                    </p>
                                                </div>
                                            </div>

                                            {pendingPrompt && (
                                                <div className="px-2.5 py-1.5 rounded-lg bg-teal-500/10 border border-teal-500/25 text-[10.5px] text-teal-200 flex items-center gap-1.5 min-w-0">
                                                    <Sparkles size={11} className="text-teal-400 shrink-0" aria-hidden="true" />
                                                    <span className="truncate">&ldquo;{pendingPrompt}&rdquo;</span>
                                                </div>
                                            )}

                                            <div className="space-y-2">
                                                <div>
                                                    <label htmlFor="chatbot-checkin-name" className="block text-[10.5px] font-medium text-neutral-300 mb-0.5">
                                                        {t('chatFullName')} <span className="text-rose-400">*</span>
                                                    </label>
                                                    <input
                                                        id="chatbot-checkin-name"
                                                        type="text"
                                                        required
                                                        minLength={2}
                                                        maxLength={120}
                                                        autoComplete="name"
                                                        value={profileDraft.name}
                                                        onChange={(e) => setProfileDraft((p) => ({ ...p, name: e.target.value }))}
                                                        placeholder={t('chatFullName')}
                                                        className="w-full h-9 px-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/70"
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor="chatbot-checkin-email" className="block text-[10.5px] font-medium text-neutral-300 mb-0.5">
                                                        {t('chatEmail')} <span className="text-rose-400">*</span>
                                                    </label>
                                                    <input
                                                        id="chatbot-checkin-email"
                                                        type="email"
                                                        required
                                                        maxLength={254}
                                                        autoComplete="email"
                                                        value={profileDraft.email}
                                                        onChange={(e) => setProfileDraft((p) => ({ ...p, email: e.target.value }))}
                                                        placeholder="you@company.com"
                                                        className="w-full h-9 px-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/70"
                                                    />
                                                </div>
                                                <div>
                                                    <label htmlFor="chatbot-checkin-company" className="block text-[10.5px] font-medium text-neutral-400 mb-0.5">
                                                        {t('chatCompany')} <span className="text-neutral-500">{t('chatOptional')}</span>
                                                    </label>
                                                    <div className="relative">
                                                        <Building2 size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
                                                        <input
                                                            id="chatbot-checkin-company"
                                                            type="text"
                                                            maxLength={120}
                                                            autoComplete="organization"
                                                            value={profileDraft.company}
                                                            onChange={(e) => setProfileDraft((p) => ({ ...p, company: e.target.value }))}
                                                            placeholder={t('chatCompany')}
                                                            className="w-full h-9 pl-8 pr-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/70"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {profileError && (
                                                <p role="alert" className="text-[10.5px] text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg px-2.5 py-1.5">
                                                    {profileError}
                                                </p>
                                            )}

                                            <button
                                                type="submit"
                                                disabled={savingProfile}
                                                className="w-full h-9 rounded-xl bg-gradient-to-r from-teal-500 to-blue-500 text-neutral-950 font-bold text-xs hover:brightness-110 disabled:opacity-50 transition-all"
                                            >
                                                {savingProfile
                                                    ? t('chatUnlocking')
                                                    : pendingPrompt
                                                      ? t('chatContinueAsk')
                                                      : t('chatUnlock')}
                                            </button>

                                            <p className="text-[10px] text-neutral-500 text-center leading-tight">
                                                {t('chatPrivacyNote')}
                                            </p>
                                        </form>
                                    </div>
                                ) : (
                                <>
                                {/* Messages Scroll Area */}
                                <div
                                    ref={messagesContainerRef}
                                    onScroll={(e) => {
                                        const el = e.currentTarget;
                                        const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
                                        autoScrollPinnedRef.current = distFromBottom < 56;
                                    }}
                                    className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden chatbot-scroll p-3 space-y-3.5"
                                    aria-live="polite"
                                    aria-label="Chat messages"
                                >
                                    {messages.length === 0 ? (
                                        <div className="py-4 space-y-3">
                                            <div className="p-3.5 rounded-2xl bg-neutral-900/80 border border-neutral-800 space-y-1.5">
                                                <p className="text-xs font-semibold text-neutral-100">
                                                    {t('chatEmptyTitle')}
                                                </p>
                                                <p className="text-[11.5px] text-neutral-400 leading-relaxed">
                                                    {t('chatEmptyBody')}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-neutral-500 inline-flex items-center gap-1.5">
                                                    {t('chatSuggestedFor')} #{activeSection}
                                                    {isAiGeneratedPrompts && (
                                                        <span className="text-[9.5px] px-1.5 py-0.5 rounded-full bg-teal-500/15 text-teal-300 normal-case">
                                                            AI
                                                        </span>
                                                    )}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={loadingAiPrompts}
                                                    onClick={() => fetchAiQuickPrompts(activeSection, mode, lang, true)}
                                                    className="inline-flex items-center gap-1 text-[10.5px] text-teal-400 hover:text-teal-300 disabled:opacity-50"
                                                >
                                                    <RefreshCw size={10} className={loadingAiPrompts ? 'animate-spin' : ''} />
                                                    {t('chatAiRefresh')}
                                                </button>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                {loadingAiPrompts ? (
                                                    <div className="w-full">
                                                        <ChatbotPromptsSkeleton count={3} />
                                                    </div>
                                                ) : (
                                                    sectionDynamicPrompts.map((p) => (
                                                        <button
                                                            key={p}
                                                            type="button"
                                                            onClick={() => sendMessage(p)}
                                                            className="text-xs px-3 py-1.5 rounded-full bg-white/[0.04] border border-neutral-800 text-neutral-300 hover:border-teal-500/40 hover:text-teal-300 transition-colors text-left"
                                                        >
                                                            {p}
                                                        </button>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        messages.map((msg, idx) => {
                                            const isUser = msg.role === 'user';
                                            const isLastAssistant = !isUser && idx === messages.length - 1;
                                            const msgStreaming = isLastAssistant && isStreaming;
                                            const fbState = feedbackMap[msg.id];

                                            return (
                                                <div
                                                    key={msg.id}
                                                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[92%] min-w-0 rounded-2xl px-3.5 py-2.5 ${
                                                            isUser
                                                                ? 'bg-gradient-to-br from-teal-500/25 to-blue-500/25 border border-teal-500/35 text-neutral-100 rounded-br-sm'
                                                                : 'bg-[#10131b] border border-neutral-800 text-neutral-200 rounded-bl-sm w-full overflow-hidden'
                                                        }`}
                                                    >
                                                        {isUser ? (
                                                            <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                                                                {msg.content}
                                                            </p>
                                                        ) : (
                                                            <>
                                                                {/* 1. Reasoning ALWAYS BEFORE actual response */}
                                                                {msg.thinking && (
                                                                    <ThinkingAccordion
                                                                        thinking={msg.thinking}
                                                                        isStreaming={msgStreaming && !msg.content}
                                                                    />
                                                                )}

                                                                {/* 2. Dynamic Tool Execution Pills (Running vs. Completed Tense) */}
                                                                {msg.tools && msg.tools.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1.5 mb-2">
                                                                        {msg.tools.map((tl) => {
                                                                            const isDone = Boolean(tl.done || !msgStreaming);
                                                                            const displayLabel = isDone
                                                                                ? toCompletedToolLabel(tl.name, tl.label, tl.doneLabel)
                                                                                : `${tl.label}…`;
                                                                            return (
                                                                                <span
                                                                                    key={tl.id}
                                                                                    className={`inline-flex items-center gap-1.5 text-[10.5px] px-2.5 py-0.5 rounded-full border transition-colors ${
                                                                                        isDone
                                                                                            ? 'bg-emerald-500/[0.08] border-emerald-500/25 text-emerald-200'
                                                                                            : 'bg-teal-500/[0.08] border-teal-500/30 text-teal-200'
                                                                                    }`}
                                                                                >
                                                                                    {isDone ? (
                                                                                        <Check size={10} className="text-emerald-400 shrink-0" />
                                                                                    ) : (
                                                                                        <Wrench size={10} className="text-teal-400 animate-spin shrink-0" />
                                                                                    )}
                                                                                    <span>{displayLabel}</span>
                                                                                </span>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                )}

                                                                {/* 3. Main Markdown Answer */}
                                                                {msg.content ? (
                                                                    <ChatMarkdown content={msg.content} isStreaming={msgStreaming} />
                                                                ) : msgStreaming ? (
                                                                    <ChatbotMessageSkeleton label={statusNote || t('chatPreparing')} />
                                                                ) : null}

                                                                {/* 4. Inline Rich Tool Widgets */}
                                                                {msg.widgets && msg.widgets.length > 0 && (
                                                                    <div className="mt-2 space-y-2">
                                                                        {msg.widgets.map((w, wi) => (
                                                                            <ChatWidgetRenderer
                                                                                key={`${msg.id}-w-${wi}`}
                                                                                widget={w}
                                                                                visitorProfile={visitorProfile}
                                                                                onNavigateSection={handleNavigateSection}
                                                                                onSendPrompt={(p) => sendMessage(p)}
                                                                                onSwitchToContact={() => setActiveTab('contact')}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                )}

                                                                {/* 5. Per-message Action & Recorded Feedback Bar */}
                                                                {!msgStreaming && msg.content && (
                                                                    <div className="mt-2.5 pt-2 border-t border-neutral-800/80 space-y-2">
                                                                        <div className="flex items-center justify-between gap-2 text-neutral-500">
                                                                            <div className="flex items-center gap-1">
                                                                                <PreviewTooltip
                                                                                    variant="detail"
                                                                                    title={copiedMsgId === msg.id ? 'Copied!' : 'Copy answer'}
                                                                                >
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => handleCopyMessage(msg)}
                                                                                        aria-label="Copy response"
                                                                                        className="p-1 rounded hover:bg-white/5 hover:text-neutral-200 transition-colors"
                                                                                    >
                                                                                        {copiedMsgId === msg.id ? (
                                                                                            <Check size={12} className="text-emerald-400" />
                                                                                        ) : (
                                                                                            <Copy size={12} />
                                                                                        )}
                                                                                    </button>
                                                                                </PreviewTooltip>
                                                                                <PreviewTooltip
                                                                                    variant="detail"
                                                                                    title={speakingMsgId === msg.id ? 'Stop Read Aloud' : 'Read Aloud (TTS)'}
                                                                                >
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => handleReadAloud(msg)}
                                                                                        aria-label={speakingMsgId === msg.id ? 'Stop reading aloud' : 'Read response aloud'}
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
                                                                                </PreviewTooltip>
                                                                                {isLastAssistant && (
                                                                                    <PreviewTooltip
                                                                                        variant="detail"
                                                                                        title="Regenerate reply"
                                                                                    >
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={handleRegenerate}
                                                                                            aria-label="Regenerate response"
                                                                                            className="p-1 rounded hover:bg-white/5 hover:text-neutral-200 transition-colors"
                                                                                        >
                                                                                            <RotateCcw size={12} />
                                                                                        </button>
                                                                                    </PreviewTooltip>
                                                                                )}
                                                                            </div>

                                                                            <div className="flex items-center gap-1.5">
                                                                                {msg.model && (() => {
                                                                                    const isGroundedFallback = msg.model === 'grounded-fallback';
                                                                                    const meta = isGroundedFallback
                                                                                        ? {
                                                                                              label: 'Portfolio Knowledge Fallback',
                                                                                              shortLabel: 'Portfolio Fallback',
                                                                                              isReasoning: false,
                                                                                          }
                                                                                        : getChatModelMeta(msg.model);
                                                                                    return (
                                                                                        <span
                                                                                            title={
                                                                                                msg.isFallback && msg.requestedModel && msg.requestedModel !== msg.model
                                                                                                    ? `Requested ${getChatModelMeta(msg.requestedModel).label} — answered by ${meta.label}`
                                                                                                    : meta.label
                                                                                            }
                                                                                            className={`inline-flex items-center gap-1 text-[9.5px] font-mono px-1.5 py-0.5 rounded border ${
                                                                                                msg.isFallback || isGroundedFallback
                                                                                                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                                                                                                    : meta.isReasoning
                                                                                                        ? 'bg-purple-500/12 border-purple-500/30 text-purple-200'
                                                                                                        : 'bg-white/[0.04] border-neutral-800 text-neutral-400'
                                                                                            }`}
                                                                                        >
                                                                                            {meta.isReasoning && <BrainCircuit size={9} className="text-purple-300 shrink-0" />}
                                                                                            {meta.shortLabel}
                                                                                        </span>
                                                                                    );
                                                                                })()}
                                                                                {fbState?.saved && (
                                                                                    <span className="text-[10px] text-emerald-400 font-medium">
                                                                                        Saved ✓
                                                                                    </span>
                                                                                )}
                                                                                <PreviewTooltip
                                                                                    variant="detail"
                                                                                    title="Helpful reply"
                                                                                    description="Records positive feedback for Ishan"
                                                                                >
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => submitFeedback(msg, idx, 'up')}
                                                                                        aria-label="Mark response helpful"
                                                                                        className={`p-1 rounded hover:bg-white/5 transition-colors ${
                                                                                            fbState?.rating === 'up'
                                                                                                ? 'text-emerald-400 bg-emerald-500/10'
                                                                                                : 'hover:text-neutral-200'
                                                                                        }`}
                                                                                    >
                                                                                        <ThumbsUp size={11} />
                                                                                    </button>
                                                                                </PreviewTooltip>
                                                                                <PreviewTooltip
                                                                                    variant="detail"
                                                                                    title="Needs improvement"
                                                                                    description="Records feedback & lets you add a quick note"
                                                                                >
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => submitFeedback(msg, idx, 'down')}
                                                                                        aria-label="Mark response unhelpful"
                                                                                        className={`p-1 rounded hover:bg-white/5 transition-colors ${
                                                                                            fbState?.rating === 'down'
                                                                                                ? 'text-rose-400 bg-rose-500/10'
                                                                                                : 'hover:text-neutral-200'
                                                                                        }`}
                                                                                    >
                                                                                        <ThumbsDown size={11} />
                                                                                    </button>
                                                                                </PreviewTooltip>
                                                                            </div>
                                                                        </div>

                                                                        {/* Optional inline comment box on thumbs down */}
                                                                        {fbState?.commentOpen && (
                                                                            <form
                                                                                onSubmit={(e) => {
                                                                                    e.preventDefault();
                                                                                    submitFeedback(
                                                                                        msg,
                                                                                        idx,
                                                                                        'down',
                                                                                        fbState.commentText || 'Needs improvement'
                                                                                    );
                                                                                }}
                                                                                className="flex items-center gap-1.5"
                                                                            >
                                                                                <input
                                                                                    type="text"
                                                                                    maxLength={300}
                                                                                    value={fbState.commentText || ''}
                                                                                    onChange={(e) =>
                                                                                        setFeedbackMap((prev) => ({
                                                                                            ...prev,
                                                                                            [msg.id]: {
                                                                                                ...prev[msg.id],
                                                                                                commentText: e.target.value,
                                                                                            },
                                                                                        }))
                                                                                    }
                                                                                    placeholder="What could be better? (optional)"
                                                                                    aria-label="Optional feedback comment"
                                                                                    className="flex-1 px-2.5 py-1 rounded-lg bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                                                                                />
                                                                                <button
                                                                                    type="submit"
                                                                                    disabled={fbState.submitting}
                                                                                    className="px-2.5 py-1 rounded-lg bg-teal-500/20 border border-teal-500/40 text-[11px] font-medium text-teal-300 hover:bg-teal-500/30 transition-colors"
                                                                                >
                                                                                    Send
                                                                                </button>
                                                                            </form>
                                                                        )}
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

                                {/* Slash Command Autocomplete Popup — Solid opaque panel */}
                                {slashMatches.length > 0 && (
                                    <div
                                        role="listbox"
                                        aria-label="Slash commands"
                                        className="mx-3 mb-1.5 max-h-44 overflow-y-auto chatbot-scroll rounded-xl border border-neutral-700/90 bg-[#0c0f16] p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.85)] space-y-0.5 z-30"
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

                                {/* Live Voice Listening Banner or Voice Error Pill */}
                                {(isListening || voiceMessage) && (
                                    <div className="mx-3 mb-1.5">
                                        {isListening ? (
                                            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200">
                                                <span className="inline-flex items-center gap-2 min-w-0 truncate">
                                                    <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping flex-shrink-0" />
                                                    <span className="truncate">
                                                        {interimTranscript ? `“${interimTranscript}”` : 'Listening… speak your question now'}
                                                    </span>
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={toggleVoice}
                                                    className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/30 hover:bg-rose-500/40 text-white flex-shrink-0"
                                                >
                                                    Stop
                                                </button>
                                            </div>
                                        ) : (
                                            <div
                                                role="alert"
                                                className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200"
                                            >
                                                <span className="inline-flex items-center gap-1.5">
                                                    <AlertCircle size={12} className="text-amber-400 flex-shrink-0" />
                                                    {voiceMessage}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setVoiceMessage('')}
                                                    aria-label="Dismiss voice alert"
                                                    className="text-amber-300 hover:text-white"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Chat Composer */}
                                <div className="p-3 border-t border-neutral-800/90 bg-[#0d1016] flex-shrink-0">
                                    <div className="flex items-end gap-2 rounded-xl border border-neutral-700/90 bg-[#080a0f] px-2.5 py-2 focus-within:border-teal-500/60 transition-colors">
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
                                            placeholder={t('chatPlaceholder')}
                                            aria-label="Message Ishan AI"
                                            className="flex-1 bg-transparent text-xs text-neutral-100 placeholder:text-neutral-500 resize-none focus:outline-none max-h-24 leading-relaxed py-1"
                                        />
                                        <PreviewTooltip
                                            variant="detail"
                                            title={
                                                !voiceSupported
                                                    ? 'Voice Input (Chrome / Edge)'
                                                    : isListening
                                                      ? 'Stop Listening'
                                                      : 'Voice Input'
                                            }
                                            description={
                                                !voiceSupported
                                                    ? 'Speech dictation needs Chrome, Edge, or Safari'
                                                    : isListening
                                                      ? 'Click to finish dictation'
                                                      : 'Speak your question aloud'
                                            }
                                        >
                                            <button
                                                type="button"
                                                onClick={toggleVoice}
                                                aria-label={isListening ? 'Stop voice input' : 'Voice input'}
                                                className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                                                    isListening
                                                        ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 animate-pulse'
                                                        : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/5'
                                                }`}
                                            >
                                                {isListening ? <MicOff size={15} /> : <Mic size={15} />}
                                            </button>
                                        </PreviewTooltip>
                                        {isStreaming ? (
                                            <PreviewTooltip variant="detail" title="Stop Generating">
                                                <button
                                                    type="button"
                                                    onClick={handleStop}
                                                    aria-label="Stop generating"
                                                    className="p-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 hover:bg-rose-500/30 flex-shrink-0 transition-colors"
                                                >
                                                    <Square size={14} />
                                                </button>
                                            </PreviewTooltip>
                                        ) : (
                                            <PreviewTooltip variant="detail" title="Send Message" shortcut="Enter">
                                                <button
                                                    type="button"
                                                    onClick={() => sendMessage()}
                                                    disabled={!input.trim()}
                                                    aria-label="Send message"
                                                    className="p-1.5 rounded-lg bg-teal-500 text-neutral-950 hover:bg-teal-400 disabled:opacity-35 disabled:cursor-not-allowed flex-shrink-0 transition-colors"
                                                >
                                                    <Send size={14} />
                                                </button>
                                            </PreviewTooltip>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between gap-2 mt-1.5 px-0.5 text-[10px] text-neutral-500">
                                        <div className="flex items-center gap-2 min-w-0">
                                            {(() => {
                                                const curMeta = getChatModelMeta(selectedModel);
                                                const supportsThink = curMeta.supportsReasoning !== false;
                                                const isLocked =
                                                    selectedModel.endsWith('::reasoning') ||
                                                    selectedModel.includes('-reasoning');
                                                const isOn = supportsThink && (isLocked || reasoningEnabled);
                                                return (
                                                    <PreviewTooltip
                                                        variant="detail"
                                                        title={
                                                            !supportsThink
                                                                ? 'Reasoning not supported on this model'
                                                                : isLocked
                                                                  ? 'Deep Reasoning active (model preset)'
                                                                  : isOn
                                                                    ? 'Reasoning ON — shows Thought Process before answer'
                                                                    : 'Reasoning OFF — click to enable step-by-step Thought Process'
                                                        }
                                                    >
                                                        <button
                                                            type="button"
                                                            disabled={!supportsThink || isLocked || isStreaming}
                                                            onClick={() => {
                                                                const next = !reasoningEnabled;
                                                                reasoningEnabledRef.current = next;
                                                                setReasoningEnabled(next);
                                                                try {
                                                                    window.localStorage.setItem(
                                                                        'ishan_ai_reasoning_enabled_v1',
                                                                        next ? '1' : '0'
                                                                    );
                                                                } catch {
                                                                    /* ignore */
                                                                }
                                                            }}
                                                            aria-pressed={isOn}
                                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9.5px] font-semibold transition-all disabled:opacity-60 ${
                                                                isOn
                                                                    ? 'bg-purple-500/20 border-purple-400/50 text-purple-200 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                                                                    : 'bg-white/[0.03] border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                                                            }`}
                                                        >
                                                            <BrainCircuit size={10} aria-hidden="true" />
                                                            <span>Reasoning {isOn ? 'ON' : 'OFF'}</span>
                                                        </button>
                                                    </PreviewTooltip>
                                                );
                                            })()}
                                            <span className="hidden sm:inline-flex items-center gap-1 truncate">
                                                <SlidersHorizontal size={9} />
                                                <span className="font-mono text-neutral-400">/</span> · <span className="font-mono text-neutral-400">Ctrl+K</span>
                                            </span>
                                        </div>
                                        <span className="truncate">
                                            {input.length > 300
                                                ? `${input.length}/4000`
                                                : rateMeta && rateMeta.remainingMinute <= 4
                                                  ? `${rateMeta.remainingMinute} msgs left this min`
                                                  : `${t('chatSignedInAs')} ${visitorProfile.name}`}
                                        </span>
                                    </div>
                                </div>
                                </>
                                )}
                            </div>
                        )}

                        {/* ═══════════════════════════════════════════════════════ */}
                        {/* TAB 3: CONTACT                                          */}
                        {/* ═══════════════════════════════════════════════════════ */}
                        {activeTab === 'contact' && (
                            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden chatbot-scroll p-3 space-y-2">
                                <div className="rounded-xl bg-[#10131b] border border-neutral-800 p-2.5 space-y-1.5">
                                    <p className="text-[11.5px] font-bold text-neutral-100">{t('chatDirectChannels')}</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        <PreviewTooltip
                                            variant="detail"
                                            title={copiedDirectEmail ? 'Copied to Clipboard!' : 'Copy Email Address'}
                                            description={resumeData.email}
                                        >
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
                                        </PreviewTooltip>
                                        <PreviewTooltip
                                            variant="detail"
                                            title="Download Resume PDF"
                                            description="Latest resume for Ishan Chakraborty"
                                        >
                                            <a
                                                href="/Ishan_Chakraborty_Resume.pdf"
                                                download="Ishan_Chakraborty_Resume.pdf"
                                                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-lg bg-primary/20 border border-primary/40 text-blue-300 hover:bg-primary/30"
                                            >
                                                <Download size={11} /> Resume PDF
                                            </a>
                                        </PreviewTooltip>
                                        <PreviewTooltip
                                            variant="link"
                                            url="https://www.linkedin.com/in/ishan-chakraborty-0085571a1"
                                            title="Ishan Chakraborty — LinkedIn"
                                            badge="LinkedIn"
                                            description="Connect directly on LinkedIn for roles & collaborations."
                                        >
                                            <a
                                                href="https://www.linkedin.com/in/ishan-chakraborty-0085571a1"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-neutral-300 hover:text-white"
                                            >
                                                <Linkedin size={11} /> LinkedIn <ExternalLink size={9} />
                                            </a>
                                        </PreviewTooltip>
                                        <PreviewTooltip
                                            variant="link"
                                            url="https://github.com/Ishan96Dev"
                                            title="Ishan96Dev — GitHub"
                                            badge="GitHub"
                                            description="17 public repositories across AI/ML, Full Stack & Automation."
                                        >
                                            <a
                                                href="https://github.com/Ishan96Dev"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg bg-white/5 border border-neutral-700 text-neutral-300 hover:text-white"
                                            >
                                                <Github size={11} /> GitHub <ExternalLink size={9} />
                                            </a>
                                        </PreviewTooltip>
                                    </div>
                                </div>

                                <form onSubmit={handleContactSubmit} className="space-y-2">
                                    <p className="text-[11.5px] font-bold text-neutral-100">{t('chatSendMsg')}</p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                        <input
                                            type="text"
                                            required
                                            maxLength={100}
                                            value={contactForm.name}
                                            onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                                            placeholder={t('chatFullName')}
                                            aria-label={t('chatFullName')}
                                            className="w-full h-9 px-3 rounded-xl bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                                        />
                                        <input
                                            type="email"
                                            required
                                            maxLength={200}
                                            value={contactForm.email}
                                            onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                                            placeholder={t('chatEmail')}
                                            aria-label={t('chatEmail')}
                                            className="w-full h-9 px-3 rounded-xl bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                                        />
                                    </div>

                                    <input
                                        type="text"
                                        maxLength={120}
                                        value={contactForm.company}
                                        onChange={(e) => setContactForm((f) => ({ ...f, company: e.target.value }))}
                                        placeholder={`${t('chatCompany')} ${t('chatOptional')}`}
                                        aria-label={t('chatCompany')}
                                        className="w-full h-9 px-3 rounded-xl bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-teal-500/60"
                                    />

                                    {/* Modern Custom Dropdown Select */}
                                    <CustomSelect
                                        ariaLabel="Inquiry Type"
                                        value={contactForm.inquiryType}
                                        onChange={(val) => setContactForm((f) => ({ ...f, inquiryType: val }))}
                                        options={INQUIRY_OPTIONS}
                                    />

                                    <textarea
                                        rows={isExpanded ? 3 : 2}
                                        required
                                        maxLength={1500}
                                        value={contactForm.message}
                                        onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                                        placeholder={t('chatMsgPlaceholder')}
                                        aria-label="Message"
                                        className="w-full px-3 py-1.5 rounded-xl bg-neutral-900/90 border border-neutral-800 text-xs text-neutral-100 placeholder:text-neutral-500 resize-none focus:outline-none focus:border-teal-500/60"
                                    />
                                    {contactStatus.text && (
                                        <p
                                            className={`text-[11px] rounded-xl px-3 py-1.5 border ${
                                                contactStatus.type === 'error'
                                                    ? 'text-rose-300 bg-rose-500/10 border-rose-500/25'
                                                    : 'text-teal-300 bg-teal-500/10 border-teal-500/25'
                                            }`}
                                        >
                                            {contactStatus.text}
                                        </p>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={contactSending}
                                        className="w-full h-9 rounded-xl bg-teal-500 text-neutral-950 font-bold text-xs hover:bg-teal-400 disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5"
                                    >
                                        <Mail size={13} />
                                        {contactSending ? 'Saving & Opening Email…' : t('chatSendBtn')}
                                    </button>
                                </form>
                            </div>
                        )}

                        {/* ── Intercom 3-Tab Bottom Navigation Bar ── */}
                        <nav
                            aria-label="Messenger navigation"
                            className="grid grid-cols-3 border-t border-neutral-800/90 bg-[#090b10] flex-shrink-0"
                        >
                            {[
                                { id: 'home', label: t('chatTabHome'), icon: Home },
                                { id: 'chat', label: t('chatTabChat'), icon: MessageSquare },
                                { id: 'contact', label: t('chatTabContact'), icon: Mail },
                            ].map((tab) => {
                                const Icon = tab.icon;
                                const active = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        aria-current={active ? 'page' : undefined}
                                        className={`py-2 flex flex-col items-center gap-0.5 text-[10.5px] font-medium transition-colors relative ${
                                            active ? 'text-teal-400' : 'text-neutral-500 hover:text-neutral-200'
                                        }`}
                                    >
                                        {active && (
                                            <span className="absolute top-0 inset-x-6 h-0.5 rounded-full bg-teal-400" />
                                        )}
                                        <Icon size={15} aria-hidden="true" />
                                        <span>{tab.label}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </motion.section>
                )}
            </AnimatePresence>

            {/* ── Floating Lower-Right Launcher Button ── */}
            <PreviewTooltip
                variant="detail"
                title={isOpen ? 'Close Ishan AI' : 'Open Ishan AI'}
                shortcut="Ctrl+K"
                description={isOpen ? 'Minimize portfolio assistant' : 'Ask about MSE work, live projects, or paste a JD'}
                disabled={showGreeting && !isOpen}
            >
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
                    className="relative group w-12 h-12 2xl:w-14 2xl:h-14 rounded-full p-[2.5px] bg-gradient-to-tr from-teal-400 via-blue-500 to-purple-500 shadow-[0_8px_32px_rgba(20,184,166,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
            </PreviewTooltip>
        </div>
    );
}
