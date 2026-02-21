/**
 * Skills data used by the Terminal's `skills` command.
 * Organized by category with associated icons.
 */
export const SKILLS = {
    frontend: {
        label: 'Frontend',
        color: '#0A84FF',
        icon: '🎨',
        items: [
            'React 18 & Next.js 14',
            'TypeScript',
            'Tailwind CSS',
            'GSAP & Framer Motion',
            'Three.js & WebGL',
            'Vite & Webpack',
            'Redux & Zustand',
        ],
    },
    backend: {
        label: 'Backend',
        color: '#30D158',
        icon: '⚙️',
        items: [
            'Node.js & Express',
            'FastAPI & Python',
            'GraphQL & REST',
            'Socket.io & WebSockets',
            'PostgreSQL & MongoDB',
            'Redis & Elasticsearch',
            'Docker & Kubernetes',
        ],
    },
    ai: {
        label: 'AI / ML',
        color: '#FF9F0A',
        icon: '🤖',
        items: [
            'OpenAI GPT-4 & Claude',
            'LangChain & CrewAI',
            'spaCy & NLTK',
            'scikit-learn',
            'Pandas & NumPy',
            'Pinecone (Vector DB)',
            'Hugging Face Transformers',
        ],
    },
    devops: {
        label: 'DevOps',
        color: '#BF5AF2',
        icon: '🚀',
        items: [
            'AWS (EC2, S3, Lambda)',
            'GitHub Actions CI/CD',
            'Nginx & PM2',
            'Docker Compose',
            'Terraform',
            'Vercel & Netlify',
        ],
    },
    tools: {
        label: 'Tools',
        color: '#FF453A',
        icon: '🔧',
        items: [
            'Git & GitHub',
            'Figma & Framer',
            'Postman & Insomnia',
            'Linear & Notion',
            'VS Code',
            'Zed Editor',
        ],
    },
}
