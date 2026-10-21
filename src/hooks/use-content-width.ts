import { useWindowDimensions } from 'react-native';

import { MaxScreenWidth, ScreenGutter } from '@/constants/brand';

/** Usable width inside the screen gutters, capped so tablets keep a phone-like column. */
export function useContentWidth() {
  const { width } = useWindowDimensions();
  return Math.min(width, MaxScreenWidth) - ScreenGutter * 2;
}
