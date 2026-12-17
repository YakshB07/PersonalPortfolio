/** @type {import('tailwindcss').Config} */

/** Colors come from CSS variables in src/index.css so light and dark share one set of class names. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: token('paper'), deep: token('paper-deep'), raised: token('paper-raised') },
        ink: { DEFAULT: token('ink'), soft: token('ink-soft'), faint: token('ink-faint') },
        rule: token('rule'),
        // Safety orange. `accent` for large figures/fills, `accent-ink` for text & buttons (AA on paper).
        accent: { DEFAULT: token('accent'), ink: token('accent-ink') },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Variable"', '"IBM Plex Sans"', 'ui-sans-serif', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: { sheet: '76rem' },
    },
  },
  plugins: [],
};
