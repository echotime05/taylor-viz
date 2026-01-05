/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Design system - monochrome + subtle blue accent
                gray: {
                    950: '#0a0a0a', // Background primary
                    900: '#171717', // Background secondary (cards)
                    850: '#1f1f1f',
                    800: '#262626', // Border subtle / Background tertiary
                    750: '#303030',
                    700: '#404040', // Border hover
                    600: '#525252', // Border focus
                    500: '#71717a', // Text muted
                    400: '#a1a1aa', // Text secondary
                    300: '#d4d4d8',
                    200: '#e4e4e7',
                    100: '#f4f4f5',
                },
                accent: {
                    DEFAULT: '#3b82f6',
                    muted: '#1e3a5f',
                    hover: '#2563eb',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
                mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
            },
            fontSize: {
                '2xs': ['10px', { lineHeight: '1.4' }],
                '3xl': ['32px', { lineHeight: '1.2' }],
            },
            spacing: {
                '18': '72px',
            },
            borderRadius: {
                'DEFAULT': '6px',
            },
            animation: {
                'fade-in-up': 'fadeInUp 0.4s ease-out forwards',
            },
            keyframes: {
                fadeInUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                }
            }
        },
    },
    plugins: [],
}
