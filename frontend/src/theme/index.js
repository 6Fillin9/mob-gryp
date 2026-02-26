// ─────────────────────────────────────────────
//  Design System — theme/index.js
// ─────────────────────────────────────────────

export const COLORS = {
  // Backgrounds
  bg:           '#07071a',
  surface:      '#0e0e24',
  card:         '#13132e',
  cardHigh:     '#191938',

  // Primary / violet
  primary:      '#7c3aed',
  primaryMid:   '#8b5cf6',
  primaryLight: '#a78bfa',
  primaryFaint: 'rgba(124,58,237,0.10)',
  primaryBorder:'rgba(124,58,237,0.35)',
  primaryGlow:  'rgba(124,58,237,0.28)',

  // Accent
  gold:         '#f59e0b',
  goldFaint:    'rgba(245,158,11,0.14)',

  // Semantic
  success:      '#10b981',
  successFaint: 'rgba(16,185,129,0.14)',
  danger:       '#ef4444',
  dangerFaint:  'rgba(239,68,68,0.14)',

  // Text
  textHigh:     '#ededfd',
  textMed:      '#888aaa',
  textLow:      '#3e3e5a',

  // Borders
  border:       'rgba(255,255,255,0.06)',
  borderMed:    'rgba(255,255,255,0.11)',
  borderHigh:   'rgba(255,255,255,0.18)',
};

export const RADII = {
  xs:   8,
  sm:   12,
  md:   16,
  lg:   20,
  xl:   24,
  full: 999,
};

// Shorthand card style — spread into a StyleSheet entry
export const CARD = {
  borderRadius:    18,
  borderWidth:     1,
  borderColor:     COLORS.border,
  backgroundColor: COLORS.card,
  padding:         18,
  marginBottom:    12,
};
