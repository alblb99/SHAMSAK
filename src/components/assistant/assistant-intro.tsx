import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

/** Width / height of assistant-robot.png (420 x 348). */
const ROBOT_ASPECT_RATIO = 420 / 348;
const ROBOT_WIDTH = 92;

/** Greeting card at the top of the assistant, with the Shamsak robot. */
export function AssistantIntro() {
  return (
    <View style={styles.card}>
      <View style={styles.text}>
        <AppText variant="heading" color={BrandColors.white}>
          أهلاً، أنا مساعد شمسك
        </AppText>
        <AppText variant="caption" color="rgba(255, 255, 255, 0.85)">
          إجابات عن الطاقة الشمسية وحسابات تقديرية لنظامك، تعمل على جهازك حتى بدون إنترنت.
        </AppText>
      </View>
      <Image
        source={require('@/assets/images/illustrations/assistant-robot.png')}
        style={styles.robot}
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
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.navy,
    experimental_backgroundImage: `linear-gradient(135deg, ${BrandColors.navyLight}, ${BrandColors.navy})`,
    boxShadow: Shadows.raised,
  },
  text: {
    flex: 1,
    gap: Spacing.one,
    alignItems: alignStartRTL,
  },
  robot: {
    width: ROBOT_WIDTH,
    height: ROBOT_WIDTH / ROBOT_ASPECT_RATIO,
  },
});
