import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL, leftEdgeRTL, rowRTL } from '@/utils/rtl';

/** Width reserved beside the text, so the title and subtitle each stay on one line. */
const ROBOT_SLOT_WIDTH = 68;
const ROBOT_INSET = Spacing.one;
/** The robot fills the slot plus the card's padding on that side, without reaching the text. */
const ROBOT_WIDTH = ROBOT_SLOT_WIDTH + Spacing.two + Spacing.one + Spacing.three - ROBOT_INSET;
/** Width / height of assistant-robot.png (420 x 348). */
const ROBOT_ASPECT_RATIO = 420 / 348;

type AssistantPromoProps = {
  onStartPress?: () => void;
};

/** "مستشارك الذكي" banner from the approved design. */
export function AssistantPromo({ onStartPress }: AssistantPromoProps) {
  return (
    <View style={styles.card}>
      <View style={styles.text}>
        <AppText variant="heading" color={BrandColors.white} style={styles.title}>
          مستشارك الذكي للطاقة الشمسية
        </AppText>
        <AppText variant="caption" color="rgba(255, 255, 255, 0.85)" style={styles.subtitle}>
          أجب عن أسئلتك واحصل على أفضل الحلول
        </AppText>
        <View style={styles.button}>
          <PrimaryButton label="ابدأ الآن" tone="yellow" fullWidth onPress={onStartPress} />
        </View>
      </View>

      <View style={styles.robotSlot} />

      {/* Shamsak mascot in the bottom-left corner, resting on the banner's edge as in the approved design. */}
      <View style={[styles.robotCorner, leftEdgeRTL(ROBOT_INSET)]}>
        <Image
          source={require('@/assets/images/illustrations/assistant-robot.png')}
          style={styles.robot}
          contentFit="contain"
          accessibilityIgnoresInvertColors
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two + Spacing.one,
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
  title: {
    fontSize: 15,
    lineHeight: 23,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
  },
  button: {
    marginTop: Spacing.two,
    alignSelf: 'stretch',
  },
  robotSlot: {
    width: ROBOT_SLOT_WIDTH,
  },
  robotCorner: {
    position: 'absolute',
    bottom: 0,
  },
  robot: {
    width: ROBOT_WIDTH,
    height: ROBOT_WIDTH / ROBOT_ASPECT_RATIO,
  },
});
