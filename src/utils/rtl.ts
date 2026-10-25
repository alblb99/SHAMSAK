import { I18nManager, type TextStyle, type ViewStyle } from 'react-native';

/**
 * Shamsak is Arabic-first, so every screen is laid out right-to-left.
 *
 * When the OS runs the app in RTL (an Arabic device, or `forcesRTL` in app.json),
 * React Native already mirrors `row` and swaps `left`/`right` text alignment, so
 * the natural values are used. Otherwise (for example Expo Go on an English phone)
 * the layout is mirrored by hand so it looks the same either way.
 */
export const isNativeRTL = I18nManager.isRTL;

/** Horizontal direction where the first child sits on the right. */
export const rowRTL: ViewStyle['flexDirection'] = isNativeRTL ? 'row' : 'row-reverse';

/** Right-aligned text. */
export const textAlignRTL: TextStyle['textAlign'] = isNativeRTL ? 'left' : 'right';

/** Right-aligned text inputs (inputs are not swapped by React Native, so use natural alignment). */
export const inputAlignRTL: TextStyle['textAlign'] = isNativeRTL ? undefined : 'right';

/** Absolute offset from the visual right edge (the "start" side for Arabic readers). */
export function rightEdgeRTL(offset: number): ViewStyle {
  return isNativeRTL ? { start: offset } : { end: offset };
}

/** Absolute offset from the visual left edge (the "end" side for Arabic readers). */
export function leftEdgeRTL(offset: number): ViewStyle {
  return isNativeRTL ? { end: offset } : { start: offset };
}

/** Cross-axis alignment that pins children to the right edge of a column. */
export const alignStartRTL: ViewStyle['alignItems'] = isNativeRTL ? 'flex-start' : 'flex-end';
