import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { rowRTL } from '@/utils/rtl';

type NoticeCardProps = {
  title?: string;
  /** `info`: soft yellow, for assumptions and disclaimers. `warning`: red outline, for problems to fix. */
  tone?: 'info' | 'warning';
  children: ReactNode;
};

const TONES = {
  info: {
    background: BrandColors.yellowSoft,
    border: BrandColors.yellowSoft,
    icon: { ios: 'info.circle.fill', android: 'info' } as IconName,
    iconColor: BrandColors.navy,
  },
  warning: {
    background: BrandColors.white,
    border: BrandColors.danger,
    icon: { ios: 'exclamationmark.triangle.fill', android: 'warning' } as IconName,
    iconColor: BrandColors.danger,
  },
};

/** Small boxed note with an icon, for disclaimers, assumptions and validation messages. */
export function NoticeCard({ title, tone = 'info', children }: NoticeCardProps) {
  const colors = TONES[tone];

  return (
    <View style={[styles.card, { backgroundColor: colors.background, borderColor: colors.border }]}>
      <Icon name={colors.icon} size={20} color={colors.iconColor} />
      <View style={styles.text}>
        {title && <AppText variant="captionBold">{title}</AppText>}
        {typeof children === 'string' ? (
          <AppText variant="caption" color={BrandColors.textSecondary}>
            {children}
          </AppText>
        ) : (
          children
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: rowRTL,
    alignItems: 'flex-start',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
});
