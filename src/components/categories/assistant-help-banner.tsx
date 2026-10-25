import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

type AssistantHelpBannerProps = {
  onPress?: () => void;
};

/** "Not sure what you need?" banner at the bottom of the Categories screen. */
export function AssistantHelpBanner({ onPress }: AssistantHelpBannerProps) {
  return (
    <View style={styles.card}>
      <View style={styles.text}>
        <AppText variant="heading" color={BrandColors.white} style={styles.title}>
          غير متأكد من احتياجك؟
        </AppText>
        <AppText variant="caption" color="rgba(255, 255, 255, 0.85)">
          سنساعدك في اختيار النظام المناسب لك
        </AppText>
        <View style={styles.button}>
          <PrimaryButton
            label="تحدث مع المستشار الذكي"
            tone="yellow"
            fullWidth
            showArrow={false}
            onPress={onPress}
          />
        </View>
      </View>

      <Image
        source={require('@/assets/images/brand/shamsak-mark-yellow.png')}
        style={styles.emblem}
        contentFit="contain"
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three + Spacing.one,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.navy,
    experimental_backgroundImage: `linear-gradient(135deg, ${BrandColors.navyLight}, ${BrandColors.navy})`,
    boxShadow: Shadows.raised,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
    alignItems: alignStartRTL,
  },
  title: {
    fontSize: 17,
    lineHeight: 26,
  },
  button: {
    marginTop: Spacing.two + Spacing.one,
    alignSelf: 'stretch',
  },
  // Sized so the subtitle stays on one line beside it on a 375pt-wide phone.
  emblem: {
    width: 68,
    height: 68,
  },
});
