import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';

type EmptyStateProps = {
  icon: IconName;
  title: string;
  description: string;
  /** Optional buttons under the text. */
  children?: ReactNode;
};

/** Centered message card in the style of the Categories "no results" state. */
export function EmptyState({ icon, title, description, children }: EmptyStateProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconTile}>
        <Icon name={icon} size={28} color={BrandColors.navy} />
      </View>
      <AppText variant="heading" align="center">
        {title}
      </AppText>
      <AppText variant="body" align="center" color={BrandColors.textSecondary}>
        {description}
      </AppText>
      {children && <View style={styles.actions}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.xl,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  iconTile: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  actions: {
    alignSelf: 'stretch',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
});
