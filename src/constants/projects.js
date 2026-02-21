/**
 * Project data for the Finder and portfolio pages.
 * Replace placeholder URLs and descriptions with real data later.
 */
export const PROJECTS = [
    {
        id: 'ecommerce',
        name: 'ShopSphere',
        description: 'A full-stack e-commerce platform with AI-powered recommendations.',
        longDesc: `ShopSphere is a production-grade e-commerce platform supporting thousands of concurrent users.
Built with a microservices architecture, it features real-time inventory management, AI-driven product
recommendations using collaborative filtering, and a blazing-fast search powered by Elasticsearch.`,
        tech: ['React', 'Node.js', 'MongoDB', 'Redis', 'Elasticsearch', 'Docker'],
        liveUrl: 'https://shopsphere.example.com',
        repoUrl: 'https://github.com/alexchen/shopsphere',
        screenshots: [],
        tags: ['fullstack', 'ai', 'backend'],
        featured: true,
        type: 'folder',
        icon: '🛒',
        dateModified: '2024-11-15',
        size: '4.2 MB',
    },
    {
        id: 'ailearning',
        name: 'SkillForge AI',
        description: 'Adaptive learning platform that tailors curriculum using ML.',
        longDesc: `SkillForge AI uses a spaced-repetition algorithm and CrewAI multi-agent pipelines to
generate personalized learning roadmaps. Integrated with GPT-4 for natural-language lesson generation
and a custom skill-gap analyzer powered by resume parsing.`,
        tech: ['React', 'Python', 'FastAPI', 'CrewAI', 'PostgreSQL', 'Tailwind'],
        liveUrl: 'https://skillforge.example.com',
        repoUrl: 'https://github.com/alexchen/skillforge',
        screenshots: [],
        tags: ['ai', 'fullstack'],
        featured: true,
        type: 'folder',
        icon: '🧠',
        dateModified: '2024-10-20',
        size: '3.8 MB',
    },
    {
        id: 'kanban',
        name: 'KanbanFlow',
        description: 'Real-time Kanban board with drag-and-drop and team collaboration.',
        longDesc: `KanbanFlow supports real-time collaboration via Socket.io, with rich drag-and-drop powered
by dnd-kit. Features include custom board themes, sprint planning, burndown charts, and GitHub integration.`,
        tech: ['React', 'Node.js', 'Socket.io', 'MongoDB', 'Tailwind'],
        liveUrl: 'https://kanbanflow.example.com',
        repoUrl: 'https://github.com/alexchen/kanbanflow',
        screenshots: [],
        tags: ['fullstack', 'realtime'],
        featured: false,
        type: 'folder',
        icon: '📋',
        dateModified: '2024-09-05',
        size: '2.1 MB',
    },
    {
        id: 'chatbot',
        name: 'HR Nexus Bot',
        description: 'AI-powered HR chatbot for recruitment and candidate screening.',
        longDesc: `HR Nexus Bot automates the first-stage recruiting workflow using NLP. It parses resumes,
extracts skills with custom NER models, scores candidates against job descriptions, and schedules
interviews — all within a conversational interface built on Zoho SalesIQ.`,
        tech: ['Python', 'spaCy', 'Zoho SalesIQ', 'FastAPI', 'MongoDB'],
        liveUrl: null,
        repoUrl: 'https://github.com/alexchen/hr-nexus-bot',
        screenshots: [],
        tags: ['ai', 'backend'],
        featured: false,
        type: 'folder',
        icon: '🤖',
        dateModified: '2024-08-12',
        size: '1.5 MB',
    },
    {
        id: 'resumebuilder',
        name: 'ResumeForge',
        description: 'AI-enhanced resume builder with real-time LaTeX PDF generation.',
        longDesc: `ResumeForge lets users create professional resumes through a live-edit interface.
A GPT-powered suggestion engine provides real-time bullet-point improvements. Exports to both
PDF (via LaTeX) and Word formats. Includes 12 ATS-optimized templates.`,
        tech: ['React', 'Node.js', 'LaTeX', 'OpenAI API', 'PostgreSQL'],
        liveUrl: 'https://resumeforge.example.com',
        repoUrl: 'https://github.com/alexchen/resumeforge',
        screenshots: [],
        tags: ['fullstack', 'ai'],
        featured: true,
        type: 'folder',
        icon: '📝',
        dateModified: '2024-07-30',
        size: '2.9 MB',
    },
    {
        id: 'lift3d',
        name: 'Lift Simulator 3D',
        description: 'Three.js elevator simulation with physics and dispatch algorithms.',
        longDesc: `A browser-based 3D elevator simulation built with Three.js and Cannon.js for physics.
Implements SCAN, LOOK, and ML-optimized dispatch algorithms. Features energy consumption metrics
and a live visualization of elevator decision trees.`,
        tech: ['Three.js', 'Cannon.js', 'JavaScript', 'GSAP'],
        liveUrl: 'https://lift3d.example.com',
        repoUrl: 'https://github.com/alexchen/lift3d',
        screenshots: [],
        tags: ['frontend', 'simulation'],
        featured: false,
        type: 'folder',
        icon: '🏗️',
        dateModified: '2024-06-18',
        size: '1.8 MB',
    },
]

/** Quick lookup by project id */
export const PROJECT_MAP = Object.fromEntries(PROJECTS.map(p => [p.id, p]))

/** Unique tags across all projects */
export const ALL_TAGS = [...new Set(PROJECTS.flatMap(p => p.tags))]
