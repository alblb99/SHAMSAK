/**
 * Shamsak brand tokens. Spacing comes from `@/constants/theme` so the whole app
 * shares one spacing scale.
 */

export const BrandColors = {
  yellow: '#FFC928',
  yellowSoft: '#FFF3C9',
  navy: '#101C36',
  navyLight: '#1F3060',
  white: '#FFFFFF',
  gray: '#F2F5F9',
  border: '#E2E8F0',
  textSecondary: '#55607A',
  textMuted: '#8A94A8',
  success: '#1F9D63',
  danger: '#E5484D',
  link: '#2C6ECB',
  tile: '#EEF2F8',
} as const;

/** Tajawal (brand board Arabic font). Each weight is its own family so Android renders it correctly. */
export const Fonts = {
  regular: 'Tajawal_400Regular',
  medium: 'Tajawal_500Medium',
  bold: 'Tajawal_700Bold',
  extraBold: 'Tajawal_800ExtraBold',
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const Shadows = {
  card: '0px 4px 14px rgba(16, 28, 54, 0.08)',
  raised: '0px 10px 28px rgba(16, 28, 54, 0.18)',
  tabBar: '0px -4px 18px rgba(16, 28, 54, 0.08)',
} as const;

export const ScreenGutter = 16;
export const MaxScreenWidth = 560;
