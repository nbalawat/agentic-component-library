import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fg: 'rgb(var(--color-fg) / <alpha-value>)',
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        risk: {
          low: 'rgb(var(--agent-risk-low) / <alpha-value>)',
          med: 'rgb(var(--agent-risk-med) / <alpha-value>)',
          high: 'rgb(var(--agent-risk-high) / <alpha-value>)'
        }
      },
      borderRadius: { DEFAULT: 'var(--radius, 0.5rem)' }
    }
  },
  plugins: []
} satisfies Config;
