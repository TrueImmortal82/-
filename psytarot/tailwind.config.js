/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tarot: {
          bg: '#08070d',
          dark: '#0f0c1b',
          card: '#161329',
          surface: '#1e1938',
          border: '#322b5c',
          gold: {
            light: '#fde68a',
            DEFAULT: '#eab308',
            dark: '#ca8a04',
            glow: '#fbbf24',
          },
          mystic: {
            light: '#d8b4fe',
            DEFAULT: '#a855f7',
            dark: '#7e22ce',
            glow: '#c084fc',
          },
          shadow: {
            DEFAULT: '#e11d48',
            light: '#fda4af',
            dark: '#881337',
          },
          resource: {
            DEFAULT: '#10b981',
            light: '#6ee7b7',
            dark: '#064e3b',
          },
          mind: {
            DEFAULT: '#38bdf8',
            light: '#7dd3fc',
            dark: '#0369a1',
          }
        }
      },
      fontFamily: {
        serif: ['"Cinzel"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        'glow-gold': '0 0 25px -5px rgba(234, 179, 8, 0.45)',
        'glow-mystic': '0 0 25px -5px rgba(168, 85, 247, 0.45)',
        'glow-shadow': '0 0 25px -5px rgba(225, 29, 72, 0.45)',
        'glow-resource': '0 0 25px -5px rgba(16, 185, 129, 0.45)',
        'glow-cyan': '0 0 25px -5px rgba(56, 189, 248, 0.45)',
        'card-3d': '0 20px 35px -10px rgba(0, 0, 0, 0.7), 0 0 20px 2px rgba(168, 85, 247, 0.15)',
        'card-hover': '0 30px 60px -12px rgba(0, 0, 0, 0.85), 0 0 35px 5px rgba(234, 179, 8, 0.35)',
      },
      animation: {
        'shimmer': 'shimmer 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.02)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { filter: 'drop-shadow(0 0 8px rgba(234, 179, 8, 0.3))' },
          '50%': { filter: 'drop-shadow(0 0 22px rgba(234, 179, 8, 0.7))' },
        }
      }
    },
  },
  plugins: [],
}
