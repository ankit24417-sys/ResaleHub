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
          // Crisp Porcelain & Sapphire-Tinted Light Grounds
          bone: '#F4F6FA',
          stone: '#E8EEF6',
          sheet: '#FFFFFF',
          rule: '#D5DFEC',
          ruleMuted: '#EAEFF6',
          ink: '#09152E',
          inkSoft: '#2B3B59',
          inkMuted: '#4B5E80',
          // Bright Accessible Emerald Action & Verification
          clearance: '#047857',
          clearanceHover: '#065F46',
          clearanceSoft: '#E6FBF3',
          clearanceInk: '#34D399',
          // Sovereign Warm Amber-Gold Accent (light-safe & dark-luminous)
          seal: '#B45309',
          sealSoft: '#FEF3C7',
          goldInk: '#FBBF24',
          goldBorder: '#D97706',
          // Royal Cobalt Secondary Accent
          sapphire: '#1D4ED8',
          sapphireSoft: '#EFF6FF',
          sapphireInk: '#60A5FA',
          // Deep Sovereign Navy Grounds
          vault: '#08142C',
          vaultSurface: '#11244D',
          vaultRule: '#1E3A70',
          vaultMuted: '#D4E2F4',
        },
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#047857',
          700: '#065f46',
          800: '#064e3b',
          900: '#08142c',
          950: '#050d1e',
        },
      },
    },
  },
  plugins: [],
};

export default config;
