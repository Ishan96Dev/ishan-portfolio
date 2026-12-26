import {
    PORTFOLIO_PROFILE,
    PORTFOLIO_EXPERIENCE,
    PORTFOLIO_PROJECTS,
    PORTFOLIO_SKILLS,
    PORTFOLIO_EDUCATION,
    PORTFOLIO_CERTIFICATIONS,
} from '@/lib/portfolio-knowledge';

export const FAQ_CATEGORIES = [
    { id: 'all', label: 'All Questions' },
    { id: 'career', label: 'Career & MSE' },
    { id: 'ai', label: 'AI/ML & Security' },
    { id: 'projects', label: 'Live Projects & Stack' },
    { id: 'hiring', label: 'Hiring & Contact' },
];

/**
 * Dynamically derives up-to-date FAQ entries directly from Ishan's structured
 * portfolio knowledge base so answers stay automatically synced as data evolves.
 */
export function getDynamicFaqs() {
    const mse = PORTFOLIO_EXPERIENCE.find((e) => e.id === 'mse-sr-exec') || PORTFOLIO_EXPERIENCE[0];
    const katonic = PORTFOLIO_EXPERIENCE.find((e) => e.id === 'katonic-qa');
    const sectona = PORTFOLIO_EXPERIENCE.find((e) => e.shortName === 'Sectona' || /sectona/i.test(e.company));
    const liveProjects = PORTFOLIO_PROJECTS.filter((p) => Boolean(p.liveUrl));
    const liveNames = liveProjects.map((p) => p.title.split('–')[0].trim());
    const aiSkills = PORTFOLIO_SKILLS.find((s) => s.id === 'aiml')?.skills.map((s) => s.name) || [];
    const ragSkills = PORTFOLIO_SKILLS.find((s) => s.id === 'rag')?.skills.map((s) => s.name) || [];
    const qaSkills = PORTFOLIO_SKILLS.find((s) => s.id === 'qa')?.skills.map((s) => s.name) || [];
    const devopsSkills = PORTFOLIO_SKILLS.find((s) => s.id === 'devops')?.skills.map((s) => s.name) || [];
    const primaryDegree = PORTFOLIO_EDUCATION[0];
    const certSummary = PORTFOLIO_CERTIFICATIONS.map((c) => `${c.name} (${c.issuer})`).join(', ');

    return [
        {
            id: 'mse-current-role',
            category: 'career',
            question: `What does ${PORTFOLIO_PROFILE.name} build in his current role at ${mse.shortName}?`,
            answer: `${PORTFOLIO_PROFILE.name} is currently ${mse.role} at ${mse.company} (${mse.period}, ${mse.location}). He leads full-stack engineering across internal exchange dashboards (MDash & MDash Copilot), official MSE website enhancements (mseindia.com), the Bulk & Block Deals Inspection App, live market ticker support, standalone Windows .exe automation utilities, MS SQL & Linux administration, and VAPT cybersecurity audit remediation.`,
            tags: ['MSE', 'FinTech', 'Next.js', 'Node.js', 'Python', 'MS SQL Server'],
            sectionLink: 'experience',
            aiPrompt: 'Walk me through Ishan’s current role and key contributions at Metropolitan Stock Exchange (MSE).',
        },
        {
            id: 'mdash-and-inspection',
            category: 'career',
            question: 'What are MDash, MDash Copilot, and the Inspection App?',
            answer: `MDash is an internal exchange operations dashboard built with Next.js, Node.js, Python, and MS SQL Server connected to live market feeds. It includes trade analytics, peer-exchange comparison dashboards, File Explorer CMS, Circular File Explorer, Audit Trails, role-based User Management, and MDash Copilot — a custom non-AI, deterministic code-driven copilot for instant operational queries. Alongside MDash, Ishan built and supports the Inspection App for Bulk Deal and Block Deal compliance workflows.`,
            tags: ['MDash', 'MDash Copilot', 'Inspection App', 'Live Market Data', 'Compliance'],
            sectionLink: 'experience',
            aiPrompt: 'Explain the architecture of MDash, MDash Copilot, and the Bulk & Block Deals Inspection App.',
        },
        {
            id: 'desktop-exe-tools',
            category: 'career',
            question: 'What standalone Windows (.exe) desktop utilities has Ishan engineered?',
            answer: `To eliminate repetitive manual workflows and handle massive exchange datasets locally, Ishan engineered standalone Windows executable (.exe) tools using C#, Python, and Node.js — including Big CSV Splitter, PDF Tool, Mail Checker, and Max Finder — dramatically accelerating large-file operations for internal teams.`,
            tags: ['C#', 'Python', 'Node.js', 'Windows .exe', 'Automation'],
            sectionLink: 'experience',
            aiPrompt: 'Tell me about the standalone .exe desktop utilities Ishan built with C#, Python, and Node.js.',
        },
        {
            id: 'prior-experience-katonic-sectona',
            category: 'career',
            question: 'What was Ishan’s experience at Katonic.ai and Sectona before joining MSE?',
            answer: `Before MSE, Ishan spent 2 years at ${katonic?.company || 'Katonic.ai'} (${katonic?.period || 'Jan 2024 – Dec 2025'}) as a QA Engineer specializing in LLM, Generative AI, RAG pipeline, and Agentic AI testing with containerized Robot Framework, Postman, Locust, and JMeter — and also served as a Data Scientist intern there. Earlier at ${sectona?.company || 'Sectona'}, he built full-stack and security automation foundations, giving him 4+ years across FinTech, AI/ML, and Cybersecurity.`,
            tags: ['Katonic.ai', 'Sectona', 'LLM QA', 'MLOps', '4+ Years'],
            sectionLink: 'experience',
            aiPrompt: 'Summarize Ishan’s career progression from Sectona and Katonic.ai to Metropolitan Stock Exchange.',
        },
        {
            id: 'ai-rag-agentic-stack',
            category: 'ai',
            question: 'What AI/ML, RAG, and Agentic AI technologies does Ishan specialize in?',
            answer: `Ishan builds production Generative AI systems across ${aiSkills.slice(0, 5).join(', ')} paired with ${ragSkills.join(', ')}. His work covers multi-tenant RAG knowledge bases, vector indexing (Milvus & ChromaDB), Model Context Protocol (MCP) tool servers, multi-agent orchestration, structured tool-calling workflows, and multilingual AI assistants.`,
            tags: ['RAG', 'Agentic AI', 'MCP', 'LangChain', 'CrewAI', 'Milvus'],
            sectionLink: 'skills',
            aiPrompt: 'Break down Ishan’s AI/ML, RAG vector database, and Agentic AI stack with project examples.',
        },
        {
            id: 'qa-llm-vapt-security',
            category: 'ai',
            question: 'How does Ishan approach AI/ML testing, QA automation, and VAPT cybersecurity?',
            answer: `Ishan combines traditional QA automation (${qaSkills.slice(0, 4).join(', ')}) with specialized LLM & RAG quality evaluation (hallucination checks, grounded retrieval accuracy, prompt-injection defense, latency/load benchmarking). At MSE, he actively remediates VAPT (Vulnerability Assessment & Penetration Testing) and cybersecurity audit findings — hardening headers (CSP, HSTS, COOP/CORP), SSRF defenses, RBAC, and input sanitization.`,
            tags: ['VAPT', 'Cybersecurity', 'Robot Framework', 'Playwright', 'LLM Testing'],
            sectionLink: 'skills',
            aiPrompt: 'How does Ishan combine AI/ML QA testing with VAPT cybersecurity remediation?',
        },
        {
            id: 'live-deployed-projects',
            category: 'projects',
            question: `Which of Ishan’s ${PORTFOLIO_PROJECTS.length} projects have live apps I can explore right now?`,
            answer: `You can test ${liveProjects.length} live production deployments directly from the Featured Projects section: ${liveNames.join(', ')}. Highlights include Creator Nexus Studio (dual YouTube & Instagram creator hub), RelayNest (no-code Telegram bot & AI agent studio with RAG and Razorpay billing), YesBill (AI household billing tracker), DocForge (web-to-PDF converter), and SentimentScope (live NLP analyzer).`,
            tags: ['Live Apps', 'Creator Nexus', 'RelayNest', 'YesBill', 'DocForge'],
            sectionLink: 'projects',
            aiPrompt: 'Show me all of Ishan’s projects that have live apps and compare the top three.',
        },
        {
            id: 'fullstack-infra-stack',
            category: 'projects',
            question: 'What is Ishan’s full-stack web, database, and DevOps technology stack?',
            answer: `On the frontend, Ishan ships production apps with Next.js (App Router & SSR), React, TypeScript, and Tailwind CSS. On the backend, he engineers REST & streaming APIs in Python (FastAPI, Flask), Node.js (Express), and C#. For data and infrastructure, he works across ${devopsSkills.join(', ')}.`,
            tags: ['Next.js', 'FastAPI', 'Node.js', 'PostgreSQL', 'MS SQL', 'Docker'],
            sectionLink: 'skills',
            aiPrompt: 'Give me an overview of Ishan’s backend, frontend, database, and Linux DevOps capabilities.',
        },
        {
            id: 'ishan-ai-capabilities',
            category: 'ai',
            question: 'What can the Ishan AI assistant on this portfolio do?',
            answer: `Ishan AI is a grounded, multi-model agentic assistant with live tool calling and visible step-by-step Reasoning models. It can score Job Descriptions against Ishan’s profile, compare projects side-by-side, fetch live GitHub activity, switch site languages (13 languages), filter Skills or Projects live on the page, expand FAQs, trigger Resume PDF downloads, ask interactive clarifying questions when something is ambiguous, and draft direct enquiries to Ishan.`,
            tags: ['Ishan AI', 'Agentic Actions', 'Reasoning', '13 Languages', 'JD Fit Scorer'],
            sectionLink: 'architecture',
            aiPrompt: 'Show me a guided tour of the portfolio and demonstrate what agentic actions you can perform.',
        },
        {
            id: 'availability-hiring',
            category: 'hiring',
            question: 'Is Ishan open to full-time roles, FinTech/AI consulting, or collaborations?',
            answer: `Yes — ${PORTFOLIO_PROFILE.availability}. He is based in ${PORTFOLIO_PROFILE.location} and collaborates with engineering teams across India and globally (remote & hybrid) on Full Stack (Next.js / Python / Node.js), AI/ML & Agentic RAG engineering, FinTech platforms, and QA / VAPT automation.`,
            tags: ['Hiring', 'Consulting', 'Remote / Mumbai', 'FinTech', 'AI/ML'],
            sectionLink: 'contact',
            aiPrompt: 'I am hiring for an AI/Full-Stack role — help me evaluate Ishan’s fit and draft an enquiry.',
        },
        {
            id: 'resume-direct-contact',
            category: 'hiring',
            question: 'How can I download Ishan’s resume or reach him directly?',
            answer: `You can download Ishan’s latest PDF resume directly from the Hero section or ask Ishan AI to trigger the download instantly. For direct outreach, email ${PORTFOLIO_PROFILE.email} (alt: ${PORTFOLIO_PROFILE.emailAlt}), call ${PORTFOLIO_PROFILE.phone}, connect on LinkedIn, or submit a message via the Contact form below.`,
            tags: ['Resume PDF', 'Direct Email', 'LinkedIn', 'Contact'],
            sectionLink: 'contact',
            resumeAction: true,
            aiPrompt: 'Trigger Ishan’s Resume PDF download and share his direct contact details.',
        },
        {
            id: 'education-certifications',
            category: 'hiring',
            question: 'What is Ishan Chakraborty’s education and certification background?',
            answer: `Ishan holds a ${primaryDegree.degree} from ${primaryDegree.school} (${primaryDegree.year}), along with industry certifications in ${certSummary}.`,
            tags: ['B.E. Engineering', 'Python', 'Docker', 'Google Analytics'],
            sectionLink: 'about',
            aiPrompt: 'Share Ishan’s education, certifications, and core career milestones.',
        },
    ];
}

export function searchDynamicFaqs(query = '', category = 'all') {
    const all = getDynamicFaqs();
    const q = String(query || '').trim().toLowerCase();
    return all.filter((item) => {
        if (category && category !== 'all' && item.category !== category) return false;
        if (!q) return true;
        const haystack = `${item.question} ${item.answer} ${item.tags.join(' ')} ${item.category}`.toLowerCase();
        const terms = q.split(/\s+/).filter((w) => w.length >= 2);
        return haystack.includes(q) || (terms.length > 0 && terms.some((t) => haystack.includes(t)));
    });
}
