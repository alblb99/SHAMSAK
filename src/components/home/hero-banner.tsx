import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HomeHeader } from '@/components/home/home-header';
import { SearchBar } from '@/components/home/search-bar';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors, MaxScreenWidth, ScreenGutter } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL } from '@/utils/rtl';

/** How far the white content sheet below overlaps the bottom of the photo. */
export const HERO_SHEET_OVERLAP = 28;

type HeroBannerProps = {
  query: string;
  onQueryChange: (text: string) => void;
  onBrowsePress?: () => void;
  onMenuPress?: () => void;
};

/**
 * Full-width top of the home screen from the approved design: the Khartoum rooftop
 * photo under a navy fade, with the header, search and hero message on top.
 */
export function HeroBanner({ query, onQueryChange, onBrowsePress, onMenuPress }: HeroBannerProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.two }]}>
      <Image
        source={require('@/assets/images/photos/hero-khartoum-rooftop.jpg')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="bottom"
        transition={200}
        accessibilityIgnoresInvertColors
      />
      <View style={styles.tint} />
      <View style={styles.fade} />

      <View style={styles.column}>
        <HomeHeader onMenuPress={onMenuPress} />
        <SearchBar value={query} onChangeText={onQueryChange} />

        <View style={styles.message}>
          <AppText variant="display" color={BrandColors.white} style={styles.heading}>
            {'حلول الطاقة الشمسية\nلمستقبل أفضل'}
          </AppText>
          <AppText variant="body" color="rgba(255, 255, 255, 0.92)">
            اكتشف أفضل المنتجات والتجار الموثوقين
          </AppText>
          <View style={styles.button}>
            <PrimaryButton label="تصفح الآن" tone="yellow" size="large" onPress={onBrowsePress} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    paddingHorizontal: ScreenGutter,
    paddingBottom: Spacing.four + HERO_SHEET_OVERLAP,
    backgroundColor: BrandColors.navy,
  },
  // Even tint that works on every platform (web does not draw gradients).
  tint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(16, 28, 54, 0.35)',
  },
  // Solid navy behind the header that clears toward the panels at the bottom, as in the design.
  fade: {
    ...StyleSheet.absoluteFill,
    experimental_backgroundImage:
      'linear-gradient(to bottom, rgba(16, 28, 54, 0.95) 0%, rgba(16, 28, 54, 0.75) 30%, rgba(16, 28, 54, 0.35) 65%, rgba(16, 28, 54, 0.1) 100%)',
  },
  column: {
    width: '100%',
    maxWidth: MaxScreenWidth - ScreenGutter * 2,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  message: {
    marginTop: Spacing.three,
    gap: Spacing.two,
    alignItems: alignStartRTL,
  },
  heading: {
    fontSize: 28,
    lineHeight: 42,
  },
  button: {
    marginTop: Spacing.two,
  },
});
