/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                display: ['"Outfit"', 'sans-serif'],
                body: ['"DM Sans"', 'sans-serif'],
                mono: ['"JetBrains Mono"', 'monospace'],
            },
            colors: {
                'macos-blue': {
                    DEFAULT: '#0A84FF',
                    light: '#64ADFF',
                    dark: '#0066CC',
                },
                'macos-gray': {
                    50: '#F5F5F7',
                    100: '#E8E8ED',
                    200: '#D1D1D6',
                    300: '#AEAEB2',
                    400: '#8E8E93',
                    500: '#636366',
                    600: '#48484A',
                    700: '#3A3A3C',
                    800: '#2C2C2E',
                    900: '#1C1C1E',
                    950: '#111113',
                },
                glass: {
                    light: 'rgba(255,255,255,0.15)',
                    dark: 'rgba(28,28,30,0.72)',
                    border: 'rgba(255,255,255,0.12)',
                },
            },
            backdropBlur: {
                xs: '2px',
            },
            boxShadow: {
                'window': '0 32px 80px rgba(0,0,0,0.45), 0 2px 8px rgba(0,0,0,0.25)',
                'dock': '0 8px 40px rgba(0,0,0,0.35)',
                'card': '0 4px 24px rgba(0,0,0,0.20)',
            },
            keyframes: {
                'fade-up': {
                    '0%': { opacity: '0', transform: 'translateY(12px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'scale-in': {
                    '0%': { opacity: '0', transform: 'scale(0.92)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
                'spring-in': {
                    '0%': { opacity: '0', transform: 'scale(0.85) translateY(12px)' },
                    '70%': { opacity: '1', transform: 'scale(1.02)' },
                    '100%': { transform: 'scale(1) translateY(0)' },
                },
                'slide-down': {
                    '0%': { opacity: '0', transform: 'translateY(-8px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'bounce-icon': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '30%': { transform: 'translateY(-18px)' },
                    '60%': { transform: 'translateY(-8px)' },
                    '80%': { transform: 'translateY(-4px)' },
                },
                'blink': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0' },
                },
                'progress-fill': {
                    '0%': { width: '0%' },
                    '100%': { width: '100%' },
                },
            },
            animation: {
                'fade-up': 'fade-up 0.4s ease forwards',
                'scale-in': 'scale-in 0.28s ease forwards',
                'spring-in': 'spring-in 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards',
                'slide-down': 'slide-down 0.2s ease forwards',
                'bounce-icon': 'bounce-icon 0.6s ease',
                'blink': 'blink 1s step-end infinite',
                'progress': 'progress-fill 1.5s ease forwards',
            },
        },
    },
    plugins: [],
}
