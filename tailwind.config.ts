import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#65081B',
        'primary-hover': '#4D0514',
        'primary-active': '#3B030F',
        'burgundy-accent': '#8A1228',
        'on-primary': '#FFFFFF',
        ivory: '#FBF4ED',
        linen: '#F5ECE3',
        'rose-tint': '#F9E8EC',
        'ivory-border': '#E6DCD2',
        'zoho-blue': '#0066CC',
        'zoho-blue-soft': '#EBF4FF',
        profit: '#15803D',
        'profit-soft': '#ECFDF5',
        warning: '#B45309',
        'warning-container': '#FEF3C7',
        'warning-border': '#FDE68A',
        background: '#FBF4ED',
        'on-background': '#1A1113',
        surface: '#FFFFFF',
        'on-surface': '#1A1113',
        'surface-variant': '#F5ECE3',
        'on-surface-variant': '#574B4E',
        outline: '#E6DCD2',
        'outline-strong': '#D5C7BA',
      },
      fontFamily: {
        display: [
          'var(--font-display)',
          'var(--font-devanagari)',
          'var(--font-kannada)',
          'sans-serif',
        ],
        sans: [
          'var(--font-sans)',
          'var(--font-devanagari)',
          'var(--font-kannada)',
          'sans-serif',
        ],
        mono: [
          'var(--font-mono)',
          'ui-monospace',
          'SFMono-Regular',
          'monospace',
        ],
      },
    },
  },
  plugins: [],
};

export default config;
