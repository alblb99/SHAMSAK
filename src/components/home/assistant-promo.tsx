import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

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

      {/* Placeholder for the assistant robot illustration until the artwork is added. */}
      <View style={styles.illustration}>
        <Icon name={{ ios: 'sparkles', android: 'auto_awesome' }} size={36} color={BrandColors.yellow} />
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
  illustration: {
    width: 68,
    height: 68,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 201, 40, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
