/**
 * Server-safe structured portfolio knowledge base (no binary/image imports)
 * Used by /api/chat and the tool-calling engine so the AI assistant stays
 * 100% grounded in Ishan Chakraborty's real, up-to-date portfolio data.
 */

export const PORTFOLIO_PROFILE = {
    name: 'Ishan Chakraborty',
    title: 'AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer',
    subtitle: 'Full Stack Developer (Next.js, Python, Node.js) | RAG & Agentic AI Engineer | AI/ML Testing Specialist',
    location: 'Mumbai, Maharashtra, India',
    email: 'ishanchakraborty2496@gmail.com',
    emailAlt: 'ishanrock1234@gmail.com',
    phone: '+91 7021133070',
    availability: 'Open to impactful engineering roles, FinTech/AI consulting, and collaborations',
    resumeUrl: '/Ishan_Chakraborty_Resume.pdf',
    portfolioUrl: 'https://ishan-portfolio.vercel.app',
    githubUrl: 'https://github.com/Ishan96Dev',
    githubUsername: 'Ishan96Dev',
    linkedinUrl: 'https://www.linkedin.com/in/ishan-chakraborty-0085571a1',
    summary:
        'Results-driven AI/ML, Frontend & Backend Engineer, FinTech Specialist, and QA Engineer with 4+ years of experience. Specialized in building full-stack enterprise applications (Next.js, Python, Node.js, C#, MS SQL Server), real-time stock exchange platforms, RAG pipelines, Agentic AI workflows, and NLP systems — alongside rigorous AI/ML testing, automation frameworks, and VAPT cybersecurity remediation.',
};

export const PORTFOLIO_EXPERIENCE = [
    {
        id: 'mse-sr-exec',
        company: 'Metropolitan Stock Exchange of India (MSE)',
        shortName: 'MSE',
        location: 'Mumbai',
        role: 'Sr. Executive (Technology)',
        period: 'June 12, 2026 – Present',
        current: true,
        companyInfo: {
            website: 'https://mseindia.com',
            websiteLabel: 'mseindia.com',
            industry: 'Stock Exchange & Financial Markets',
            headquarters: 'Mumbai, India',
            overview:
                'SEBI-regulated national stock exchange in India operating across Equities, Equity Derivatives, Currency Derivatives, Debt Market, and SME segments, anchored by its flagship SX40 benchmark index.',
        },
        description:
            'Leading full-stack engineering, internal exchange applications, market data dashboards, desktop automation tooling, and VAPT cybersecurity remediation across Metropolitan Stock Exchange (MSE) technology platforms.',
        highlights: [
            {
                label: 'MDash Application (Internal MSE Dashboard)',
                detail:
                    'Developed and deployed MDash with Next.js (frontend) and Node.js + Python (backend) connected to live market feeds and MS SQL Server — featuring trade analytics, live stock/market dashboards, cross-exchange peer comparison, File Explorer CMS, Circular File Explorer, Audit Trails, role-based User Management, and MDash Copilot (custom non-AI, code-driven copilot for operational queries and workflow guidance).',
            },
            {
                label: 'Website Support (Developer)',
                detail:
                    'Dedicated full-stack developer support, enhancements, bug fixes, and maintenance for the official MSE website (mseindia.com) built with Next.js, Node.js, and Python.',
            },
            {
                label: 'Inspection App (Bulk & Block Deals)',
                detail:
                    'Built and supported the internal Inspection Application managing Bulk Deal and Block Deal workflows, data processing, and operational/compliance verification.',
            },
            {
                label: 'Internal Applications & Standalone Desktop Tools (.exe)',
                detail:
                    'Engineered internal enterprise applications and standalone Windows executable (.exe) utilities — Big CSV Splitter, PDF Tool, Mail Checker, and Max Finder — using C#, Python, and Node.js.',
            },
            {
                label: 'Ticker Support, VAPT & Cybersecurity Findings',
                detail:
                    'Continuous feature enhancements and support for the MSE Live Market Ticker while actively remediating VAPT (Vulnerability Assessment & Penetration Testing) and cybersecurity audit findings.',
            },
            {
                label: 'Backend Services, Infrastructure & Source Control',
                detail:
                    'Building RESTful APIs (Node.js, Python), administering Linux servers, managing MS SQL Server operations, and maintaining GitHub & GitLab workflows with code reviews.',
            },
        ],
        tags: ['Next.js', 'Node.js', 'Python', 'C#', 'MS SQL Server', 'Linux', 'VAPT & Cybersecurity', 'FinTech', 'REST API', 'Desktop Tools (.exe)', 'GitHub', 'GitLab'],
    },
    {
        id: 'msei-freelance',
        company: 'Metropolitan Stock Exchange of India (MSEI)',
        shortName: 'MSEI',
        location: 'Mumbai',
        role: 'Freelance Python Backend Developer',
        period: 'April 2026 – Present',
        current: false,
        companyInfo: {
            website: 'https://mseindia.com',
            websiteLabel: 'mseindia.com',
            industry: 'Stock Exchange & Financial Markets',
            headquarters: 'Mumbai, India',
            overview:
                'SEBI-regulated national stock exchange providing trading and market data infrastructure across equity, currency derivatives, and debt market segments.',
        },
        description:
            'Architected a Python FastAPI backend service with REST endpoints for real-time stock market ticker data (SX40 Index, Forex rates, financial instrument pricing), integrated with a Next.js animated LED Ticker UI.',
        highlights: [
            { label: 'Real-Time Ticker API', detail: 'Architected Python/FastAPI REST API for live SX40 Index and Forex ticker feeds.' },
            { label: 'LED Ticker UI', detail: 'Integrated backend pipeline with a Next.js animated LED Ticker UI.' },
            { label: 'Financial Data Pipelines', detail: 'Engineered pipelines across equity, currency derivatives, and debt segments.' },
        ],
        tags: ['Python', 'FastAPI', 'REST API', 'Next.js', 'Real-time Data', 'FinTech', 'Stock Market'],
    },
    {
        id: 'katonic-qa',
        company: 'Katonic.ai',
        shortName: 'Katonic',
        location: 'Remote / India',
        role: 'QA Engineer',
        period: 'January 2024 – December 2025',
        current: false,
        companyInfo: {
            website: 'https://www.katonic.ai',
            websiteLabel: 'katonic.ai',
            industry: 'Enterprise Sovereign AI & MLOps Platform',
            headquarters: 'Sydney, Australia',
            overview:
                'Full-stack enterprise Generative AI and MLOps platform enabling organizations to build, test, deploy, and govern LLM workflows and AI agents securely on private cloud and on-premises infrastructure.',
        },
        description:
            'Executed specialized QA for Large Language Models, Generative AI, RAG pipelines, and Agentic AI workflows. Built containerized Robot Framework automation suites and drove API/load testing with Postman, Locust, and JMeter.',
        highlights: [
            { label: 'LLM & GenAI Testing', detail: 'Validated RAG pipeline retrieval quality, hallucination boundaries, and Agentic AI workflows.' },
            { label: 'Automation Frameworks', detail: 'Built Robot Framework suites containerized with Docker for CI/CD.' },
            { label: 'API & Load Testing', detail: 'Executed API validation and load/stress testing with Postman, Locust, and JMeter.' },
        ],
        tags: ['AI/ML Testing', 'Robot Framework', 'Docker', 'RAG', 'LLM', 'API Testing', 'Locust', 'JMeter'],
    },
    {
        id: 'katonic-ds',
        company: 'Katonic.ai',
        shortName: 'Katonic',
        location: 'Remote / India',
        role: 'Data Scientist',
        period: 'September 2021 – January 2024',
        current: false,
        companyInfo: {
            website: 'https://www.katonic.ai',
            websiteLabel: 'katonic.ai',
            industry: 'Enterprise Sovereign AI & MLOps Platform',
            headquarters: 'Sydney, Australia',
            overview:
                'Enterprise AI & MLOps platform focused on production ML model deployment, Generative AI workflows, and enterprise governance.',
        },
        description:
            'Led predictive analytics projects, deployed production ML apps with Streamlit (Sentiment Analyzer, Mask Detection), built NLP & Computer Vision models, and contributed to Katonic MLOps & GenAI Platform QA.',
        highlights: [
            { label: 'Production ML Apps', detail: 'Deployed end-user Sentiment Analyzer and Mask Detection apps with Streamlit.' },
            { label: 'NLP & Computer Vision', detail: 'Built supervised ML, NLP, and CV solutions for business use cases.' },
            { label: 'MLOps Platform QA', detail: 'Contributed quality validation across Katonic MLOps & GenAI modules.' },
        ],
        tags: ['Data Science', 'Python', 'Streamlit', 'NLP', 'Computer Vision', 'MLOps'],
    },
    {
        id: 'sectona-intern',
        company: 'Sectona',
        shortName: 'Sectona',
        location: 'Mumbai',
        role: 'Test Engineer Intern',
        period: 'January 2020 – March 2020',
        current: false,
        companyInfo: {
            website: 'https://sectona.com',
            websiteLabel: 'sectona.com',
            industry: 'Cybersecurity & Privileged Access Management',
            headquarters: 'Mumbai, India',
            overview:
                'Cybersecurity software company delivering Privileged Access Management (PAM), endpoint privilege security, and session monitoring solutions across enterprise and cloud environments.',
        },
        description:
            'Tested security-critical user interfaces for Privileged Access Management (PAM) software across Linux and Windows environments, authoring test cases and defect reports.',
        highlights: [
            { label: 'PAM Security UI Testing', detail: 'Validated privileged access security workflows across Windows and Linux.' },
            { label: 'QA Documentation', detail: 'Authored structured test cases and tracked defects systematically.' },
        ],
        tags: ['Security Testing', 'Manual Testing', 'UI Validation', 'PAM'],
    },
];

export const PORTFOLIO_PROJECTS = [
    {
        id: 'creator-nexus-studio',
        title: 'Creator Nexus Studio – Dual YouTube & Instagram Hub',
        category: 'Full Stack & AI',
        featured: true,
        description:
            'Open-source dual YouTube & Instagram creator portfolio studio built with Next.js 15, React 19 & Express TypeScript. Features real-time SSE sync, 1080p HD custom players, collaborator Reels, live comments with real avatars, Recharts analytics & insights, platform-isolated Nexus AI, and Remotion launch videos.',
        tech: ['Next.js 15', 'React 19', 'Express', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Nexus AI', 'Remotion'],
        githubUrl: 'https://github.com/Ishan96Dev/creator-nexus-studio',
        liveUrl: 'https://creator-nexus-studio.vercel.app',
        imageKey: 'creator-nexus',
    },
    {
        id: 'relaynest',
        title: 'RelayNest – Telegram Bot & AI Workflow Platform',
        category: 'Full Stack & Agentic AI',
        featured: true,
        description:
            'Multi-tenant no-code Telegram bot builder, visual React Flow automation studio, and RAG Knowledge Base platform. Connects OpenAI, Google Gemini, and NVIDIA Build models with autonomous 24/7 AI agents, two-way BotFather sync, scoped API keys with Swagger UI, Razorpay INR/UPI billing, and Cloudflare Workers edge deployment.',
        tech: ['Next.js 15', 'TypeScript', 'Supabase', 'Telegram API', 'React Flow', 'Upstash Redis', 'Cloudflare Workers'],
        githubUrl: 'https://github.com/Ishan96Dev/relaynest',
        liveUrl: 'https://relaynest.ishanrock1234.workers.dev',
        imageKey: 'relaynest',
    },
    {
        id: 'dynamic-resume-builder-win',
        title: 'Dynamic Resume Builder (Windows Desktop)',
        category: 'Desktop (.exe) & Automation',
        featured: true,
        description:
            'Native Windows 10/11 desktop app built with Flask, pywebview (WebView2), and PyInstaller that turns form details and profile photos into styled Word (.docx) resumes with LinkedIn OAuth, PDF/ZIP auto-import, and CI/CD .exe releases.',
        tech: ['Python', 'Flask', 'pywebview', 'PyInstaller', 'python-docx', 'LinkedIn OAuth', 'GitHub Actions'],
        githubUrl: 'https://github.com/Ishan96Dev/Dynamic-Resume-Builder-Windows',
        downloadUrl: 'https://github.com/Ishan96Dev/Dynamic-Resume-Builder-Windows/releases/latest/download/DynamicResumeBuilder.exe',
        imageKey: 'resume-builder-win',
    },
    {
        id: 'dynamic-resume-builder',
        title: 'Dynamic Resume Builder',
        category: 'Web App',
        featured: true,
        description:
            'Interactive Flask web application transforming structured form inputs and profile photos into formatted, downloadable .docx resumes with LinkedIn OpenID Connect OAuth and PDF/ZIP import.',
        tech: ['Python', 'Flask', 'python-docx', 'pypdf', 'LinkedIn OAuth', 'HTML/CSS'],
        githubUrl: 'https://github.com/Ishan96Dev/Dynamic-Resume-Builder',
        imageKey: 'resume-builder',
    },
    {
        id: 'mcp-openai-image-generator',
        title: 'MCP OpenAI Image Generator',
        category: 'AI / MCP Server',
        featured: true,
        description:
            'Production-ready MCP (Model Context Protocol) server for generating and editing images via OpenAI GPT Image models inside Claude Code, Cursor, VS Code & GitHub Copilot. Published on npm with rate limiting and Render deployment.',
        tech: ['Python', 'MCP', 'OpenAI API', 'DALL-E 3', 'Docker', 'Render'],
        githubUrl: 'https://github.com/Ishan96Dev/mcp-openai-image-generator',
        imageKey: 'mcp-image-gen',
    },
    {
        id: 'yesbill',
        title: 'YesBill – AI Billing Tracker',
        category: 'Full Stack & AI',
        featured: true,
        description:
            'Full-stack AI-powered household service billing tracker for milk, tiffin, newspaper, and recurring services. Mark daily deliveries, auto-calculate monthly bills, export PDF invoices via email, and get AI summaries with OpenAI, Anthropic, and Google AI.',
        tech: ['Next.js 14', 'FastAPI', 'Supabase', 'PostgreSQL', 'OpenAI GPT', 'Python'],
        githubUrl: 'https://github.com/Ishan96Dev/YesBill',
        liveUrl: 'https://yesbill.vercel.app',
        imageKey: 'yesbill',
    },
    {
        id: 'document-knowledge-retrieval',
        title: 'Document Knowledge Retrieval',
        category: 'RAG & Agentic AI',
        featured: true,
        description:
            'RAG-powered document analysis tool combining OpenAI, CrewAI multi-agent workflows, and Milvus vector search for intelligent querying across large document corpora.',
        tech: ['RAG', 'OpenAI', 'CrewAI', 'Milvus', 'Python'],
        githubUrl: 'https://github.com/Ishan96Dev/document-knowledge-retrieval',
        liveUrl: 'https://document-knowledge-retrieval.streamlit.app',
        imageKey: 'document-rag',
    },
    {
        id: 'docforge',
        title: 'DocForge Web-to-PDF',
        category: 'Full Stack Tooling',
        featured: true,
        description:
            'Open-source intelligent web-to-PDF converter transforming entire websites and documentation sites into structured PDFs with smart crawling, sitemap detection, and clean formatting.',
        tech: ['React', 'FastAPI', 'TypeScript', 'Python'],
        githubUrl: 'https://github.com/Ishan96Dev/DocForge',
        liveUrl: 'https://ishan96dev.github.io/DocForge/',
        imageKey: 'docforge',
    },
    {
        id: 'sentimentscope',
        title: 'SentimentScope NLP Analyzer',
        category: 'NLP & AI',
        featured: true,
        description:
            'Real-time sentiment analysis web app built with Streamlit & TextBlob NLP featuring emotion detection, confidence scoring, and clean UI.',
        tech: ['Streamlit', 'TextBlob', 'NLP', 'Python'],
        githubUrl: 'https://github.com/Ishan96Dev/SentimentScope-NLP-Sentiment-Analysis-App',
        liveUrl: 'https://sentimentscope-nlp-sentiment-analysis-app.streamlit.app',
        imageKey: 'sentimentscope',
    },
    {
        id: 'ai-sentiment-analyzer',
        title: 'AI Sentiment Analyzer',
        category: 'AI / LLM',
        featured: false,
        description:
            'Advanced AI sentiment analyzer powered by OpenAI GPT-4/GPT-5 with real-time validation, reasoning transparency, 4-type classification, and confidence metrics.',
        tech: ['OpenAI API', 'Streamlit', 'Python', 'GPT-4'],
        githubUrl: 'https://github.com/Ishan96Dev/AI-Sentiment-Analyzer',
        liveUrl: 'https://sentiment-aianalyzer.streamlit.app',
        imageKey: 'ai-sentiment',
    },
    {
        id: 'heliosconnect',
        title: 'HeliosConnect – AI Networking Agent',
        category: 'Agentic AI',
        featured: false,
        description:
            'AI-powered LinkedIn networking agent automating intelligent connection requests and personalized outreach messages using GPT-4.',
        tech: ['Python', 'GPT-4', 'LinkedIn API', 'Agentic AI'],
        githubUrl: 'https://github.com/Ishan96Dev',
        imageKey: 'heliosconnect',
    },
    {
        id: 'robotframework-github-action',
        title: 'Robot Framework GitHub Action',
        category: 'QA & CI/CD',
        featured: false,
        description:
            'Dockerized GitHub Action for running Robot Framework automated test suites seamlessly inside CI/CD pipelines.',
        tech: ['Docker', 'GitHub Actions', 'Robot Framework', 'CI/CD'],
        githubUrl: 'https://github.com/Ishan96Dev/robotframework-github-action',
        imageKey: 'robot',
    },
    {
        id: 'ea-stock-dashboard',
        title: 'EA Stock Dashboard',
        category: 'Data & FinTech',
        featured: false,
        description:
            'Interactive Streamlit analytics dashboard combining EA historical stock data (price, dividends, splits) with user behavior charts and filters.',
        tech: ['Streamlit', 'Data Analytics', 'Python', 'Visualization'],
        githubUrl: 'https://github.com/Ishan96Dev/ea-stock-streamlit-dashboard',
        imageKey: 'finance',
    },
    {
        id: 'digital-portfolio-app',
        title: 'Digital Portfolio App',
        category: 'Web App',
        featured: false,
        description:
            'Interactive dual-theme Streamlit digital portfolio with AI/ML-inspired visual styling and dynamic project cards.',
        tech: ['Streamlit', 'Python', 'CSS Animations'],
        githubUrl: 'https://github.com/Ishan96Dev/digital-portfolio-app',
        imageKey: 'portfolio',
    },
    {
        id: 'ml-projects-sentiment',
        title: 'Sentiment Analyzer (ML)',
        category: 'Machine Learning',
        featured: false,
        description:
            'NLP-based supervised machine learning application for interpreting text sentiment using scikit-learn and Python.',
        tech: ['NLP', 'Python', 'Machine Learning', 'scikit-learn'],
        githubUrl: 'https://github.com/Ishan96Dev/ML-Projects',
        imageKey: 'sentiment',
    },
];

export const PORTFOLIO_SKILLS = [
    {
        id: 'backend',
        label: 'Backend',
        skills: [
            { name: 'Python', level: 'Expert' },
            { name: 'FastAPI', level: 'Expert' },
            { name: 'Flask', level: 'Advanced' },
            { name: 'Node.js', level: 'Advanced' },
            { name: 'Express', level: 'Advanced' },
            { name: 'C# (.exe)', level: 'Intermediate' },
        ],
    },
    {
        id: 'frontend',
        label: 'Frontend',
        skills: [
            { name: 'React.js', level: 'Advanced' },
            { name: 'Next.js', level: 'Advanced' },
            { name: 'TypeScript', level: 'Advanced' },
            { name: 'JavaScript', level: 'Advanced' },
            { name: 'Tailwind CSS', level: 'Advanced' },
            { name: 'HTML/CSS', level: 'Advanced' },
        ],
    },
    {
        id: 'aiml',
        label: 'AI/ML',
        skills: [
            { name: 'OpenAI GPT', level: 'Expert' },
            { name: 'Google Gemini', level: 'Expert' },
            { name: 'Claude', level: 'Expert' },
            { name: 'NVIDIA NIM / Build', level: 'Advanced' },
            { name: 'HuggingFace', level: 'Advanced' },
            { name: 'scikit-learn / NLP', level: 'Advanced' },
        ],
    },
    {
        id: 'rag',
        label: 'RAG & Agents',
        skills: [
            { name: 'LangChain', level: 'Expert' },
            { name: 'LlamaIndex', level: 'Advanced' },
            { name: 'CrewAI', level: 'Advanced' },
            { name: 'MCP (Model Context Protocol)', level: 'Advanced' },
            { name: 'Milvus / ChromaDB', level: 'Advanced' },
            { name: 'NLP / NLU', level: 'Advanced' },
        ],
    },
    {
        id: 'qa',
        label: 'QA & Security',
        skills: [
            { name: 'Robot Framework', level: 'Expert' },
            { name: 'Selenium', level: 'Expert' },
            { name: 'Playwright', level: 'Advanced' },
            { name: 'Locust / JMeter', level: 'Advanced' },
            { name: 'AI/ML & LLM Testing', level: 'Expert' },
            { name: 'VAPT Remediation', level: 'Advanced' },
        ],
    },
    {
        id: 'devops',
        label: 'DevOps & Databases',
        skills: [
            { name: 'MS SQL Server', level: 'Advanced' },
            { name: 'PostgreSQL / Supabase', level: 'Advanced' },
            { name: 'MongoDB / Upstash Redis', level: 'Advanced' },
            { name: 'Docker & CI/CD (GitHub / GitLab)', level: 'Advanced' },
            { name: 'Linux (RHEL & Ubuntu)', level: 'Advanced' },
            { name: 'Cloudflare Workers / Vercel', level: 'Advanced' },
        ],
    },
];

export const PORTFOLIO_EDUCATION = [
    { degree: 'Bachelor of Engineering (Electronics & Communication)', school: 'RKDF University, Bhopal', year: '2019' },
    { degree: 'Higher Secondary Certificate', school: 'Lords Universal Junior College, Mumbai', year: '2015' },
];

export const PORTFOLIO_CERTIFICATIONS = [
    { name: 'Python Programming', issuer: 'Udemy' },
    { name: 'Docker & Containerization', issuer: 'Udemy' },
    { name: 'Google Analytics', issuer: 'Basic & Advanced' },
];

export const PORTFOLIO_SECTIONS = {
    hero: { id: 'hero', label: 'Hero & Profile', summary: "Ishan's title, profile portrait, availability, social links, and resume download." },
    about: { id: 'about', label: 'About Me', summary: 'Career stats (4+ yrs, 15+ projects), summary, core domains, education, certifications, and interests.' },
    skills: { id: 'skills', label: 'Technical Skills', summary: 'Interactive skill explorer across Backend, Frontend, AI/ML, RAG & Agents, Vector DBs, QA & VAPT, DevOps, and Databases.' },
    experience: { id: 'experience', label: 'Professional Experience', summary: 'Career timeline at Metropolitan Stock Exchange (MSE), Katonic.ai, and Sectona with company details and official websites.' },
    projects: { id: 'projects', label: 'Featured Projects', summary: '15 projects led by Creator Nexus Studio, RelayNest, YesBill, DocForge, MCP OpenAI Image Generator, and Dynamic Resume Builder.' },
    github: { id: 'github', label: 'GitHub Activity', summary: 'Live GitHub stats, contribution heatmap, language breakdown, and recent repositories.' },
    architecture: { id: 'architecture', label: 'Engineering Architecture', summary: 'Interactive zoomable diagrams for RAG, Backend, CI/CD, and AI Agent architectures.' },
    exploring: { id: 'exploring', label: 'Currently Exploring', summary: 'Active research in AI Agents, MCP, Browser Agents, Linux RHEL/Ubuntu, Rust, and emerging AI concepts.' },
    faq: { id: 'faq', label: 'Dynamic FAQ', summary: 'Searchable, data-driven FAQs covering MSE FinTech, MDash, AI/ML & RAG stack, live apps, VAPT security, and hiring.' },
    contact: { id: 'contact', label: 'Contact', summary: 'Direct contact form, email addresses, phone, and Mumbai location.' },
};

export const TOUR_ORDER = ['hero', 'experience', 'projects', 'skills', 'architecture', 'faq', 'contact'];
