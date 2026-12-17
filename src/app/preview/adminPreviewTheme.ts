/** Shared defaults; the local admin studies override these only on admin routes. */
const token = (name: string, fallback: string) => `var(--admin-${name}, ${fallback})`;

/** Retain the current color where no admin study is active, including shared student UI. */
export const adminPaint = {
  fill: (alpha: number) => `rgba(var(--admin-control-rgb, 59, 130, 246), ${alpha})`,
  line: (alpha: number) => `rgba(var(--admin-control-line-rgb, 96, 165, 250), ${alpha})`,
  ink: token('control-ink', 'rgba(191, 219, 254, 0.98)'),
  brightInk: token('control-ink', 'rgba(219, 234, 254, 0.98)'),
  well: (alpha: number) => `rgba(var(--admin-well-rgb, 15, 23, 42), ${alpha})`,
  hover: token('surface-hover', 'rgba(30, 41, 59, 0.92)'),
  brandFill: token('brand-fill', 'linear-gradient(135deg, #C72C79 0%, #9d174d 100%)'),
  unreadFill: token('unread-fill', '#ea580c'),
  unreadHover: token('unread-hover', '#f97316'),
  unreadInk: token('unread-ink', '#fff7ed'),
  unreadShadow: token('unread-shadow', '0 0 0 1px rgba(234, 88, 12, 0.35), 0 0 18px rgba(249, 115, 22, 0.55)'),
} as const;

export const preview = {
  bg: token('canvas', '#0B1D3A'),
  panel: token('panel', '#0F172A'),
  panel2: token('surface', '#1E293B'),
  border: token('line', 'rgba(148, 163, 184, 0.18)'),
  borderStrong: token('line-strong', 'rgba(148, 163, 184, 0.28)'),
  text: token('text', 'rgba(248, 250, 252, 0.96)'),
  muted: token('muted', 'rgba(148, 163, 184, 0.92)'),
  mutedSoft: token('subtle', 'rgba(148, 163, 184, 0.65)'),
  accent: token('accent', '#C72C79'),
  accentSoft: token('selection', 'rgba(199, 44, 121, 0.18)'),
  accentBorder: token('selection-line', 'rgba(199, 44, 121, 0.45)'),
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  warn: '#FBBF24',
  warnSoft: 'rgba(251, 191, 36, 0.16)',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  radiusLg: token('radius-lg', '24px'),
  radiusMd: token('radius-md', '16px'),
  radiusSm: token('radius-sm', '12px'),
  font: token('font', "'Nunito', 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"),
} as const;
