import type { Config } from 'tailwindcss';

// Standalone Tailwind config for the admin dashboard. The Aurora Glass design
// ships its own CSS variables + component styles (see Dashboard.tsx CSS string),
// so we only need Tailwind's utility + preflight layer here — no shared preset.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
