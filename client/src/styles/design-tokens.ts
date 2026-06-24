/**
 * Bobba Express — Design Tokens
 * ------------------------------------------------------------------
 * Single source of truth for the design system. These values were
 * extracted from the implemented Bobba Express UI (hero, parcel-journey
 * and global styles) and normalised into Tailwind-compatible scales so
 * the team can reference them in one place.
 *
 * Conventions
 *  - Colors are grouped into Primary, Secondary, Accents, Neutrals and
 *    Semantic ramps. Each ramp uses the 50–900 weight convention.
 *  - Spacing follows Tailwind's 0.25rem (4px) step convention.
 *  - Typography, radius, shadow and breakpoint scales mirror Tailwind
 *    naming so tokens map cleanly onto utility classes.
 *
 * A live, visual reference of every token lives at the `/styleguide` route.
 */

// ─── Colors ─────────────────────────────────────────────────────────────────

/**
 * Primary — Bobba brand blue. Core of #1A56DB (used for primary buttons,
 * links and active states).
 */
export const primary = {
  50: '#eff4fe',
  100: '#dbe6fd',
  200: '#bed2fb',
  300: '#90b4f8',
  400: '#5b8cf2',
  500: '#3b6ee8',
  600: '#1A56DB', // brand primary
  700: '#1947b8',
  800: '#1a3c94',
  900: '#1b3676',
  DEFAULT: '#1A56DB',
} as const;

/**
 * Secondary — Bobba amber. Core of #F59E0B (used for the brand mark,
 * highlight badges and the primary CTA).
 */
export const secondary = {
  50: '#fff8eb',
  100: '#feecc7',
  200: '#fdd88a',
  300: '#fcc04d',
  400: '#fbaa24',
  500: '#F59E0B', // brand secondary / accent
  600: '#cc7700',
  700: '#a35a05',
  800: '#85470b',
  900: '#713a0c',
  DEFAULT: '#F59E0B',
} as const;

/**
 * Accents — supporting hues used in the 3D parcel-journey scene and
 * decorative gradients.
 */
export const accent = {
  violet: '#8900ff',
  violetSoft: '#9135ff',
  violetTint: '#eee6ff',
  cyan: '#00c2ff',
  cyanBright: '#00D8FF',
} as const;

/**
 * Neutrals — the navy-to-slate ramp that forms every surface, border
 * and text color in the dark UI. 0 is the page background, 900 the
 * lightest text.
 */
export const neutral = {
  0: '#0a0f1e', // page background (deepest)
  50: '#0d1530', // raised surface
  100: '#111a33', // border / hairline
  200: '#1a2a4a', // panel surface
  300: '#1e2d4a', // panel border
  400: '#2a3a5a', // faint text / dividers
  500: '#4a5a7a', // disabled text
  600: '#64748b', // muted text
  700: '#8899cc', // secondary text (on dark)
  800: '#94a3b8', // body text muted
  850: '#e2e8f0', // body text
  900: '#f1f5f9', // heading text (brightest)
  white: '#ffffff',
} as const;

/**
 * Semantic — status colors mapped onto meaning. Each carries the solid
 * hue plus a translucent surface used for chips/badges.
 */
export const semantic = {
  success: { DEFAULT: '#16A34A', surface: 'rgba(22,163,74,0.15)' },
  warning: { DEFAULT: '#F59E0B', surface: 'rgba(245,158,11,0.15)' },
  error: { DEFAULT: '#ef4444', surface: 'rgba(239,68,68,0.15)' },
  info: { DEFAULT: '#1A56DB', surface: 'rgba(26,86,219,0.15)' },
} as const;

export const colors = {
  primary,
  secondary,
  accent,
  neutral,
  semantic,
} as const;

// ─── Typography ─────────────────────────────────────────────────────────────

export const fontFamily = {
  sans: "'Inter', system-ui, -apple-system, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', ui-monospace, monospace",
} as const;

/** Type scale — [font-size, line-height] pairs, Tailwind naming. */
export const fontSize = {
  xs: ['0.75rem', '1rem'], // 12 / 16
  sm: ['0.875rem', '1.25rem'], // 14 / 20
  base: ['1rem', '1.5rem'], // 16 / 24
  lg: ['1.125rem', '1.75rem'], // 18 / 28
  xl: ['1.25rem', '1.75rem'], // 20 / 28
  '2xl': ['1.5rem', '2rem'], // 24 / 32
  '3xl': ['1.875rem', '2.25rem'], // 30 / 36
  '4xl': ['2.25rem', '2.5rem'], // 36 / 40
  '5xl': ['3rem', '1'], // 48
  '6xl': ['3.75rem', '1'], // 60
  '7xl': ['4.5rem', '1'], // 72
} as const;

export const fontWeight = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
} as const;

export const lineHeight = {
  none: 1,
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
} as const;

export const letterSpacing = {
  tighter: '-0.05em',
  tight: '-0.03em', // display headings
  normal: '0em',
  wide: '0.025em',
  wider: '0.05em', // uppercase eyebrows
} as const;

export const typography = {
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
} as const;

// ─── Spacing ────────────────────────────────────────────────────────────────

/** Tailwind spacing scale — key = step, value = rem (1 step = 4px). */
export const spacing = {
  0: '0px',
  px: '1px',
  0.5: '0.125rem', // 2px
  1: '0.25rem', // 4px
  1.5: '0.375rem', // 6px
  2: '0.5rem', // 8px
  2.5: '0.625rem', // 10px
  3: '0.75rem', // 12px
  3.5: '0.875rem', // 14px
  4: '1rem', // 16px
  5: '1.25rem', // 20px
  6: '1.5rem', // 24px
  7: '1.75rem', // 28px
  8: '2rem', // 32px
  10: '2.5rem', // 40px
  12: '3rem', // 48px
  14: '3.5rem', // 56px
  16: '4rem', // 64px
  20: '5rem', // 80px
  24: '6rem', // 96px
  32: '8rem', // 128px
  40: '10rem', // 160px
  48: '12rem', // 192px
  64: '16rem', // 256px
} as const;

// ─── Border radius ──────────────────────────────────────────────────────────

export const borderRadius = {
  none: '0px',
  sm: '0.125rem', // 2px
  DEFAULT: '0.25rem', // 4px
  md: '0.375rem', // 6px
  lg: '0.5rem', // 8px  — buttons, nav pills
  xl: '0.75rem', // 12px — CTA buttons, cards
  '2xl': '1rem', // 16px
  '3xl': '1.5rem', // 24px
  full: '9999px', // pills, badges, avatars
} as const;

// ─── Shadows ────────────────────────────────────────────────────────────────

/**
 * Elevation ramp. Tuned for the dark UI: ambient shadows lean cool/navy
 * rather than pure black so they read on the #0a0f1e background.
 */
export const boxShadow = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(2,6,23,0.30)',
  DEFAULT: '0 1px 3px 0 rgba(2,6,23,0.40), 0 1px 2px -1px rgba(2,6,23,0.40)',
  md: '0 4px 6px -1px rgba(2,6,23,0.45), 0 2px 4px -2px rgba(2,6,23,0.45)',
  lg: '0 10px 15px -3px rgba(2,6,23,0.50), 0 4px 6px -4px rgba(2,6,23,0.50)',
  xl: '0 20px 25px -5px rgba(2,6,23,0.55), 0 8px 10px -6px rgba(2,6,23,0.55)',
  '2xl': '0 25px 50px -12px rgba(2,6,23,0.70)',
  inner: 'inset 0 2px 4px 0 rgba(2,6,23,0.40)',
  /** Brand glows — used on focused/active CTAs. */
  glowPrimary: '0 0 0 1px rgba(26,86,219,0.4), 0 8px 24px -4px rgba(26,86,219,0.45)',
  glowAccent: '0 0 0 1px rgba(245,158,11,0.4), 0 8px 24px -4px rgba(245,158,11,0.45)',
} as const;

// ─── Breakpoints ────────────────────────────────────────────────────────────

/** Responsive breakpoints (min-width), Tailwind defaults. */
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// ─── Aggregate export ───────────────────────────────────────────────────────

export const tokens = {
  colors,
  typography,
  spacing,
  borderRadius,
  boxShadow,
  breakpoints,
} as const;

export default tokens;
