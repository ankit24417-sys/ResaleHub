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
        display: ['"Archivo"', '"Public Sans"', 'sans-serif'],
        sans: ['"Public Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        folio: {
          bone: '#F8FAFC',
          stone: '#F1F5F9',
          sheet: '#FFFFFF',
          rule: '#E2E8F0',
          ruleMuted: '#F1F5F9',
          ink: '#0F172A',
          inkSoft: '#334155',
          inkMuted: '#475569',
          clearance: '#0B6850',
          clearanceHover: '#084E3C',
          clearanceSoft: '#E6F6F1',
          clearanceInk: '#34D399',
          seal: '#9A5B04',
          sealSoft: '#FEF7E6',
          vault: '#0B132B',
          vaultSurface: '#132145',
          vaultRule: '#1E2F59',
          vaultMuted: '#CBD5E1',
        },
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#0b6850',
          600: '#084e3c',
          700: '#063d2f',
          800: '#062c22',
          900: '#0b132b',
          950: '#070a13',
        },
      },
    },
  },
  plugins: [],
};

export default config;
