import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

type ResultCardProps = {
  icon: IconName;
  title: string;
  /** The headline estimate, e.g. "1,650 W". */
  value: string;
  /** Short line under the value, e.g. how many panels that is. */
  detail?: string;
  /** How the number was worked out, in plain words. */
  formula: string;
  children?: ReactNode;
};

/** One calculator result: an estimate, how it was calculated, and where to browse. */
export function ResultCard({ icon, title, value, detail, formula, children }: ResultCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconTile}>
          <Icon name={icon} size={22} color={BrandColors.navy} />
        </View>
        <AppText variant="bodyBold" style={styles.title}>
          {title}
        </AppText>
      </View>

      <View style={styles.values}>
        <AppText variant="title">
          {value}
        </AppText>
        {detail && (
          <AppText variant="captionBold" color={BrandColors.textSecondary}>
            {detail}
          </AppText>
        )}
      </View>

      <AppText variant="caption" color={BrandColors.textMuted}>
        {formula}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  header: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
  },
  values: {
    alignItems: alignStartRTL,
  },
});
