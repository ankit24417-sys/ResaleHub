import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './context/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ['var(--font-heading)', '"Sora"', 'sans-serif'],
        body: ['var(--font-body)', '"Instrument Sans"', 'sans-serif'],
        display: ['var(--font-heading)', '"Sora"', 'sans-serif'],
        sans: ['var(--font-body)', '"Instrument Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['var(--font-mono)', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        folio: {
          bone: '#fafaf9',
          stone: '#f5f5f4',
          sheet: '#ffffff',
          rule: '#e2e8f0',
          ruleMuted: '#f1f5f9',
          ink: '#0f172a',
          inkSoft: '#475569',
          inkMuted: '#64748b',
          clearance: '#b45309',
          clearanceHover: '#92400e',
          clearanceSoft: '#ecfdf5',
          clearanceInk: '#6ee7b7',
          seal: '#d97706',
          sealSoft: '#fef3c7',
          goldInk: '#fcd34d',
          goldBorder: '#f59e0b',
          sapphire: '#b45309',
          sapphireSoft: '#fef3c7',
          sapphireInk: '#fcd34d',
          vault: '#020617',
          vaultSurface: '#0f172a',
          vaultRule: 'rgba(255, 255, 255, 0.12)',
          vaultMuted: '#cbd5e1',
        },
        brand: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#0f172a',
          950: '#020617',
        },
      },
    },
  },
  plugins: [],
};

export default config;
