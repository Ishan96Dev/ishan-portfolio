import { Github, Linkedin, Mail, Phone, FileText } from "lucide-react";
import projectPortfolio from "@/assets/project-portfolio.webp";
import projectFinance from "@/assets/project-finance.webp";
import projectRobot from "@/assets/project-robot.webp";
import projectSentiment from "@/assets/project-sentiment.webp";
import projectSentimentScope from "@/assets/project-sentimentscope.webp";
import projectDocForge from "@/assets/project-docforge.webp";
import projectAISentiment from "@/assets/project-ai-sentiment.webp";
import projectDocumentRAG from "@/assets/project-document-rag.webp";
import projectMcpImageGen from "@/assets/project-mcp-image-gen.webp";
import projectYesBill from "@/assets/project-yesbill.webp";
import projectHeliosConnect from "@/assets/project-heliosconnect.webp";
import projectRelayNest from "@/assets/project-relaynest.webp";
import projectCreatorNexus from "@/assets/project-creator-nexus.webp";
import projectResumeBuilderWin from "@/assets/project-resume-builder-win.webp";
import projectResumeBuilder from "@/assets/project-resume-builder.webp";
import katonicLogo from "@/assets/logos/katonic-logo.png";
import sectonaLogo from "@/assets/logos/sectona-logo.png";
import mseiLogo from "@/assets/logos/msei-logo.svg";

export const resumeData = {
    name: "Ishan Chakraborty",
    title: "AI/ML, Frontend & Backend Engineer | AI/ML & FinTech Specialist | QA Engineer",
    subtitle: "Full Stack Developer (Next.js, Python, Node.js) | RAG & Agentic AI Engineer | AI/ML Testing Specialist",
    email: "ishanchakraborty2496@gmail.com",
    emailAlt: "ishanrock1234@gmail.com",
    phone: "+91 7021133070",
    location: "Mumbai, Maharashtra",
    locationQuery: "Mumbai, Maharashtra, India",
    locationMapUrl: "https://www.google.com/maps/search/?api=1&query=Mumbai%2C+Maharashtra%2C+India",
    locationCoords: "19.0760° N, 72.8777° E",
    locationTimezone: "IST (UTC+5:30)",
    social: [
        {
            name: "GitHub",
            url: "https://github.com/Ishan96Dev",
            icon: Github
        },
        {
            name: "LinkedIn",
            url: "https://www.linkedin.com/in/ishan-chakraborty-0085571a1",
            icon: Linkedin
        },
        {
            name: "Email",
            url: "mailto:ishanchakraborty2496@gmail.com",
            icon: Mail
        }
    ],
    summary: "Results-driven AI/ML, Frontend & Backend Engineer, FinTech Specialist, and QA Engineer with 4+ years of experience. Specialized in building full-stack enterprise applications (Next.js, Python, Node.js, C#, MS SQL Server), real-time stock exchange platforms, RAG pipelines, Agentic AI workflows, and NLP systems — alongside rigorous AI/ML testing, automation frameworks, and VAPT cybersecurity remediation. Hands-on expertise across major AI providers including OpenAI (GPT, DALL-E, Whisper, TTS), Google Gemini, Anthropic Claude, and NVIDIA Build, plus Linux server administration and CI/CD engineering.",
    experience: [
        {
            company: "Metropolitan Stock Exchange of India (MSE)",
            location: "Mumbai",
            companyInfo: {
                website: "https://mseindia.com",
                websiteLabel: "mseindia.com",
                industry: "Stock Exchange & Financial Markets",
                headquarters: "Mumbai, India",
                overview: "SEBI-regulated national stock exchange in India operating across Equities, Equity Derivatives, Currency Derivatives, Debt Market, and SME segments, anchored by its flagship SX40 benchmark index."
            },
            logo: mseiLogo,
            role: "Sr. Executive (Technology)",
            period: "June 12, 2026 – Present",
            description: "Leading full-stack engineering, internal exchange applications, market data dashboards, desktop automation tooling, and VAPT cybersecurity remediation across Metropolitan Stock Exchange (MSE) technology platforms.",
            highlights: [
                {
                    label: "MDash Application (Internal MSE Dashboard)",
                    detail: "Developed and deployed MDash, an internal MSE dashboard application built with Next.js (frontend) and Node.js + Python (backend) connected to live market feeds and MS SQL Server. Features include trade-related analytics, live stock and market data dashboards, cross-exchange comparison dashboards against peer exchanges, File Explorer CMS, Circular File Explorer, Audit Trails, role-based User Management, and MDash Copilot (a custom non-AI, code-driven copilot for operational queries and workflow guidance)."
                },
                {
                    label: "Website Support (Developer)",
                    detail: "Providing dedicated full-stack developer support, enhancements, bug fixes, and maintenance for the official Metropolitan Stock Exchange (MSE) website built with Next.js, Node.js, and Python."
                },
                {
                    label: "Inspection App (Bulk & Block Deals)",
                    detail: "Built and supported the internal Inspection Application managing Bulk Deal and Block Deal workflows, data processing, and operational/compliance verification."
                },
                {
                    label: "Internal Applications & Standalone Desktop Tools (.exe)",
                    detail: "Engineered internal enterprise applications and standalone Windows executable (.exe) automation utilities (Big CSV Splitter, PDF Tool, Mail Checker, and Max Finder) developed using C#, Python, and Node.js to accelerate large-file processing and team operations."
                },
                {
                    label: "Ticker Support, VAPT & Cybersecurity Findings",
                    detail: "Providing continuous support and feature enhancements for the MSE Live Market Ticker application while actively remediating VAPT (Vulnerability Assessment & Penetration Testing) and cybersecurity audit findings across exchange web applications and services."
                },
                {
                    label: "Backend Services, Infrastructure & Source Control",
                    detail: "Developing RESTful backend APIs (Node.js, Python), administering Linux servers, managing MS SQL database operations, and maintaining structured GitHub and GitLab workflows with code reviews."
                }
            ],
            tags: ["Next.js", "Node.js", "Python", "C#", "MS SQL Server", "Linux", "VAPT & Cybersecurity", "FinTech", "REST API", "Desktop Tools (.exe)", "GitHub", "GitLab"]
        },
        {
            company: "Metropolitan Stock Exchange of India (MSEI)",
            location: "Mumbai",
            companyInfo: {
                website: "https://mseindia.com",
                websiteLabel: "mseindia.com",
                industry: "Stock Exchange & Financial Markets",
                headquarters: "Mumbai, India",
                overview: "SEBI-regulated national stock exchange providing trading and market data infrastructure across equity, currency derivatives, and debt market segments."
            },
            logo: mseiLogo,
            role: "Freelance Python Backend Developer",
            period: "April 2026 – Present",
            description: "Architected a robust Python backend service with REST API endpoints for real-time stock market ticker data including SX40 Index, Forex rates, and financial instrument pricing. Integrated the API with a Next.js website and developed an animated LED Ticker UI. Engineered real-time financial data pipelines for equity, currency derivatives, and debt market segments.",
            tags: ["Python", "FastAPI", "REST API", "Next.js", "Real-time Data", "FinTech", "Stock Market"]
        },
        {
            company: "Katonic.ai",
            location: "Remote / India",
            companyInfo: {
                website: "https://www.katonic.ai",
                websiteLabel: "katonic.ai",
                industry: "Enterprise Sovereign AI & MLOps Platform",
                headquarters: "Sydney, Australia",
                overview: "Full-stack enterprise Generative AI and MLOps platform enabling organizations to build, test, deploy, and govern LLM workflows and AI agents securely on private cloud and on-premises infrastructure."
            },
            logo: katonicLogo,
            role: "QA Engineer",
            period: "January 2024 – December 2025",
            description: "Executed specialized testing of Large Language Models and Generative AI systems. Validated RAG system performance and tested Agentic AI workflows. Developed automation frameworks using Robot Framework with Docker. Performed extensive API and performance testing using Postman, Locust, and JMeter.",
            tags: ["AI/ML Testing", "Robot Framework", "Docker", "RAG", "LLM", "API Testing"]
        },
        {
            company: "Katonic.ai",
            location: "Remote / India",
            companyInfo: {
                website: "https://www.katonic.ai",
                websiteLabel: "katonic.ai",
                industry: "Enterprise Sovereign AI & MLOps Platform",
                headquarters: "Sydney, Australia",
                overview: "Enterprise AI & MLOps platform focused on production ML model deployment, Generative AI workflows, and enterprise governance."
            },
            logo: katonicLogo,
            role: "Data Scientist",
            period: "September 2021 – January 2024",
            description: "Led predictive analytics projects and deployed production-ready ML applications using Streamlit. Built Sentiment Analyzer and Mask Detection applications. Contributed to Katonic MLOps & GENAI Platform QA. Developed NLP models and computer vision solutions for real-world business problems.",
            tags: ["Data Science", "Python", "Streamlit", "NLP", "Computer Vision", "MLOps"]
        },
        {
            company: "Sectona",
            location: "Mumbai",
            companyInfo: {
                website: "https://sectona.com",
                websiteLabel: "sectona.com",
                industry: "Cybersecurity & Privileged Access Management",
                headquarters: "Mumbai, India",
                overview: "Cybersecurity software company delivering Privileged Access Management (PAM), endpoint privilege security, and session monitoring solutions across enterprise and cloud environments."
            },
            logo: sectonaLogo,
            role: "Test Engineer Intern",
            period: "January 2020 – March 2020",
            description: "Conducted thorough testing of security-related user interfaces for Privileged Access Management (PAM) software. Integrated and tested UI compatibility across Linux and Windows environments. Documented test cases and reported defects using bug tracking tools.",
            tags: ["Security Testing", "Manual Testing", "UI Validation", "PAM"]
        }
    ],
    education: [
        {
            degree: "Bachelor of Engineering (Electronics & Communication)",
            school: "RKDF University, Bhopal",
            year: "2019"
        },
        {
            degree: "Higher Secondary Certificate",
            school: "Lords Universal Junior College, Mumbai",
            year: "2015"
        }
    ],
    projects: [
        {
            title: "Creator Nexus Studio – Dual YouTube & Instagram Hub",
            description: "Open-source dual YouTube & Instagram creator portfolio studio built with Next.js 15, React 19 & Express TypeScript. Features real-time SSE sync, 1080p HD custom players, collaborator Reels, live comments with real avatars, Recharts analytics & insights, platform-isolated Nexus AI, and Remotion launch videos.",
            tech: ["Next.js 15", "React 19", "Express", "TypeScript", "Tailwind CSS", "Recharts", "Nexus AI", "Remotion"],
            link: "https://github.com/Ishan96Dev/creator-nexus-studio",
            appLink: "https://creator-nexus-studio.vercel.app",
            image: projectCreatorNexus
        },
        {
            title: "RelayNest – Telegram Bot & AI Workflow Platform",
            description: "Multi-tenant no-code Telegram bot builder, visual React Flow automation studio, and RAG Knowledge Base platform. Connects OpenAI, Google Gemini, and NVIDIA Build models with autonomous 24/7 AI agents, two-way BotFather sync, scoped API keys with Swagger UI, Razorpay INR/UPI billing, and Cloudflare Workers edge deployment.",
            tech: ["Next.js 15", "TypeScript", "Supabase", "Telegram API", "React Flow", "Upstash Redis", "Cloudflare Workers"],
            link: "https://github.com/Ishan96Dev/relaynest",
            appLink: "https://relaynest.ishanrock1234.workers.dev",
            image: projectRelayNest
        },
        {
            title: "Dynamic Resume Builder (Windows Desktop)",
            description: "Native Windows 10/11 desktop app built with Flask, pywebview (WebView2), and PyInstaller that turns form details and profile photos into styled Word (.docx) resumes. Supports LinkedIn OAuth sign-in, LinkedIn PDF & ZIP data-export auto-prefill, and automated CI/CD .exe release builds.",
            tech: ["Python", "Flask", "pywebview", "PyInstaller", "python-docx", "LinkedIn OAuth", "GitHub Actions"],
            link: "https://github.com/Ishan96Dev/Dynamic-Resume-Builder-Windows",
            downloadLink: "https://github.com/Ishan96Dev/Dynamic-Resume-Builder-Windows/releases/latest/download/DynamicResumeBuilder.exe",
            downloadLabel: "Download .exe",
            image: projectResumeBuilderWin
        },
        {
            title: "Dynamic Resume Builder",
            description: "Interactive Flask web application that transforms structured form inputs and optional profile photos into professionally formatted, downloadable .docx resumes, featuring LinkedIn OpenID Connect OAuth and LinkedIn PDF/ZIP archive auto-import.",
            tech: ["Python", "Flask", "python-docx", "pypdf", "LinkedIn OAuth", "HTML/CSS"],
            link: "https://github.com/Ishan96Dev/Dynamic-Resume-Builder",
            image: projectResumeBuilder
        },
        {
            title: "MCP OpenAI Image Generator",
            description: "A secure MCP (Model Context Protocol) server for generating images using OpenAI GPT Image models. Integrates with Claude Code, Cursor, VS Code & GitHub Copilot. Features rate limiting, API key validation, automatic workspace image saving, and production-ready deployment on Render.",
            tech: ["Python", "MCP", "OpenAI API", "DALL-E 3", "Docker", "Render"],
            link: "https://github.com/Ishan96Dev/mcp-openai-image-generator",
            image: projectMcpImageGen
        },
        {
            title: "YesBill – AI Billing Tracker",
            description: "Full-stack AI-powered household service billing tracker for milk, tiffin, newspaper, and recurring services. Mark daily deliveries, auto-calculate monthly bills, export PDF invoices via email, and get AI-generated summaries with OpenAI, Anthropic, and Google AI.",
            tech: ["Next.js 14", "FastAPI", "Supabase", "PostgreSQL", "OpenAI GPT", "Python"],
            link: "https://github.com/Ishan96Dev/YesBill",
            appLink: "https://yesbill.vercel.app",
            image: projectYesBill
        },
        {
            title: "SentimentScope NLP Analyzer",
            description: "AI-powered sentiment analysis web app built with Streamlit & TextBlob NLP. Real-time emotion detection with confidence scoring, security features, and professional UI.",
            tech: ["Streamlit", "TextBlob", "NLP", "Python"],
            link: "https://github.com/Ishan96Dev/SentimentScope-NLP-Sentiment-Analysis-App",
            appLink: "https://sentimentscope-nlp-sentiment-analysis-app.streamlit.app",
            image: projectSentimentScope
        },
        {
            title: "DocForge Web-to-PDF",
            description: "Open-source intelligent web-to-PDF converter. Transform entire websites into professional PDF documents with smart crawling, sitemap detection, and beautiful formatting.",
            tech: ["React", "FastAPI", "TypeScript", "Python"],
            link: "https://github.com/Ishan96Dev/DocForge",
            appLink: "https://ishan96dev.github.io/DocForge/",
            image: projectDocForge
        },
        {
            title: "AI Sentiment Analyzer",
            description: "Advanced AI sentiment analysis with OpenAI GPT-4/GPT-5. Features real-time validation, reasoning transparency, 4-type classification, and confidence metrics.",
            tech: ["OpenAI API", "Streamlit", "Python", "GPT-4"],
            link: "https://github.com/Ishan96Dev/AI-Sentiment-Analyzer",
            appLink: "https://sentiment-aianalyzer.streamlit.app",
            image: projectAISentiment
        },
        {
            title: "Document Knowledge Retrieval",
            description: "A RAG-powered document analysis tool using OpenAI, CrewAI, and Milvus for intelligent document querying and knowledge extraction from large document corpora.",
            tech: ["RAG", "OpenAI", "CrewAI", "Milvus", "Python"],
            link: "https://github.com/Ishan96Dev/document-knowledge-retrieval",
            appLink: "https://document-knowledge-retrieval.streamlit.app",
            image: projectDocumentRAG
        },
        {
            title: "HeliosConnect – AI Networking Agent",
            description: "AI-powered LinkedIn networking agent that automates intelligent connection requests and personalized outreach messages using GPT-4, driving professional network growth.",
            tech: ["Python", "GPT-4", "LinkedIn API", "Agentic AI"],
            link: "https://github.com/Ishan96Dev",
            image: projectHeliosConnect
        },
        {
            title: "Robot Framework GitHub Action",
            description: "GitHub Action for running Robot Framework tests using Docker containerization for seamless CI/CD pipeline integration and automated test reporting.",
            tech: ["Docker", "GitHub Actions", "Robot Framework", "CI/CD"],
            link: "https://github.com/Ishan96Dev/robotframework-github-action",
            image: projectRobot
        },
        {
            title: "EA Stock Dashboard",
            description: "Interactive dashboard combining EA stock data with user behavior analysis, featuring dynamic charts and filters powered by Streamlit and data analytics.",
            tech: ["Streamlit", "Data Analytics", "Python", "Visualization"],
            link: "https://github.com/Ishan96Dev/ea-stock-streamlit-dashboard",
            image: projectFinance
        },
        {
            title: "Digital Portfolio App",
            description: "A modern, interactive digital portfolio built with Streamlit featuring dual themes, AI/ML-inspired visual effects, and dynamic project showcasing.",
            tech: ["Streamlit", "Python", "CSS Animations"],
            link: "https://github.com/Ishan96Dev/digital-portfolio-app",
            image: projectPortfolio
        },
        {
            title: "Sentiment Analyzer (ML)",
            description: "NLP-based machine learning application for interpreting text sentiment, leveraging natural language processing and supervised learning techniques.",
            tech: ["NLP", "Python", "Machine Learning", "scikit-learn"],
            link: "https://github.com/Ishan96Dev/ML-Projects",
            image: projectSentiment
        }
    ],
    skills: {
        ai_ml: ["LLM", "NLP", "RAG Systems", "Agentic AI", "Generative AI", "Robot Framework", "Selenium", "Playwright", "Postman", "Locust", "JMeter"],
        languages: [],
        frontend: [],
        backend: [],
        testing: [],
        tools: []
    },
    customSkills: {
        "AI/ML Development": [
            "LLM (GPT, Gemini, Claude)", "RAG Systems", "Agentic AI", "Generative AI", "NLP",
            "OpenAI API", "Google Gemini API", "Anthropic Claude API",
            "Embedding Models", "Image Generation (DALL-E, Imagen)",
            "Text-to-Speech (TTS)", "Speech-to-Text (STT / Whisper)",
            "LangChain", "LlamaIndex", "CrewAI", "HuggingFace",
            "Milvus", "ChromaDB", "scikit-learn", "Streamlit"
        ],
        "QA & Testing": [
            "Robot Framework", "Selenium", "Playwright",
            "Postman", "Locust", "JMeter", "API Testing", "Performance Testing"
        ],
        "Languages & Tools": [
            "Python", "JavaScript", "Java", "C#", "React.js", "Next.js",
            "FastAPI", "Flask", "Docker", "Kubernetes", "Git", "SQL", "HTML/CSS"
        ]
    },
    certifications: [
        { name: "Python Programming", issuer: "Udemy" },
        { name: "Docker & Containerization", issuer: "Udemy" },
        { name: "Google Analytics", issuer: "Basic & Advanced" }
    ],
    activities: [
        "Football", "Chess", "Game Development (Unity & C#)", "Testing Emerging AI Technologies",
        "Photography", "Video Gaming", "Video Editing", "Cooking"
    ]
}
