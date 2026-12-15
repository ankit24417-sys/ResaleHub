export const COLORS = {
  // Sovereign Navy (Dark surfaces, header, hero, NDA locks)
  vault: '#08142C',
  vaultSurface: '#11244D',
  vaultRule: '#1E3A70',
  vaultMuted: '#CBD5E1',

  // Light Grounds & Typography
  mist: '#F4F6FA',
  card: '#FFFFFF',
  stone: '#E8EEF6',
  rule: '#CBD5E1',
  ruleMuted: '#E2E8F0',
  ink: '#0A162E',
  inkSoft: '#334155',
  inkMuted: '#475569',

  // Sovereign Gold & Ochre Seal
  gold: '#FBBF24',
  goldDim: 'rgba(251, 191, 36, 0.25)',
  seal: '#B45309',
  sealSoft: '#FEF3C7',

  // Clearance Emerald
  emerald: '#047857',
  emeraldDark: '#065F46',
  emeraldBright: '#34D399',
  emeraldSoft: '#E6FBF3',

  // Institutional Cobalt
  sapphire: '#1D4ED8',
  sapphireSoft: '#EFF6FF',

  // Status Tones
  danger: '#B91C1C',
  dangerSoft: '#FEE2E2',
} as const;

export const CATEGORIES = [
  'All Categories',
  'Food & Beverage',
  'Fitness & Wellness',
  'Automotive Services',
  'Commercial & Home Services',
  'Health & Medical',
  'B2B Services',
  'Retail & Specialized',
] as const;

export const STATES = [
  'All States',
  'CO',
  'TX',
  'AZ',
  'FL',
  'NC',
  'WA',
  'CA',
  'NY',
  'GA',
  'IL',
] as const;
