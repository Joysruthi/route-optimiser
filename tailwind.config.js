/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        positive: 'var(--positive)',
        warning: 'var(--warning)',
        danger: 'var(--danger)',
        info: 'var(--info)',
      },
      borderRadius: {
        DEFAULT: 'var(--radius)',
        sm: 'calc(var(--radius) - 2px)',
        md: 'var(--radius)',
        lg: 'calc(var(--radius) + 4px)',
        xl: 'calc(var(--radius) + 8px)',
        '2xl': 'calc(var(--radius) + 16px)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'sans-serif'],
        mono: ['var(--font-mono, "JetBrains Mono")', 'monospace'],
      },
      fontSize: {
        'page-title': ['24px', { lineHeight: '1.3', fontWeight: '600' }],
        'section-header': ['18px', { lineHeight: '1.4', fontWeight: '600' }],
        'card-label': ['13px', { lineHeight: '1.4', fontWeight: '500', letterSpacing: '0.02em' }],
        'metric-value': ['32px', { lineHeight: '1.1', fontWeight: '700' }],
      },
      animation: {
        'fade-in': 'fadeIn 200ms ease-in-out forwards',
        'slide-up': 'slideUp 250ms cubic-bezier(0.4, 0, 0.2, 1) forwards',
        'spin-slow': 'spin 1.5s linear infinite',
        shimmer: 'shimmer 1.5s infinite',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.4)',
        modal: '0 20px 60px rgba(0,0,0,0.6)',
        orange: '0 4px 16px rgba(249, 115, 22, 0.4)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};