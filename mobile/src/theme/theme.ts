export const COLORS = {
  // Shuffle Institutional Slate Canvas (Dark surfaces, header, hero, NDA locks)
  vault: '#020617',
  vaultSurface: '#0F172A',
  vaultRule: 'rgba(255, 255, 255, 0.14)',
  vaultMuted: '#CBD5E1',

  // Warm Stone Grounds & Surfaces
  mist: '#FAFAF9',
  card: '#FFFFFF',
  stone: '#F5F5F4',
  rule: '#E2E8F0',
  ruleMuted: '#F1F5F9',

  // Typography Hierarchy
  ink: '#0F172A',
  inkSoft: '#475569',
  inkMuted: '#64748B',

  // Amber Action / Brand Gold Accents
  gold: '#F59E0B',
  goldBright: '#FBBF24',
  goldInk: '#FCD34D',
  goldDim: 'rgba(245, 158, 11, 0.45)',
  seal: '#B45309',
  sealSoft: '#FEF3C7',

  // Emerald Clearance / Verified Status
  emerald: '#047857',
  emeraldDark: '#065F46',
  emeraldBright: '#34D399',
  emeraldSoft: '#ECFDF5',

  // Supporting Semantics
  sapphire: '#1D4ED8',
  sapphireSoft: '#EFF6FF',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
} as const;

export const RADII = {
  card: 24,
  panel: 18,
  input: 14,
  pill: 999,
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
  'AZ',
  'CA',
  'CO',
  'FL',
  'GA',
  'IL',
  'NC',
  'NY',
  'OH',
  'TN',
  'TX',
] as const;
