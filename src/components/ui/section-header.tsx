import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { BrandColors } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { rowRTL } from '@/utils/rtl';

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

/** Section title (right) with an optional blue text link (left), as in the approved design. */
export function SectionHeader({ title, actionLabel, onActionPress }: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      <AppText variant="heading" style={styles.title}>
        {title}
      </AppText>

      {actionLabel && (
        <Pressable
          accessibilityRole="button"
          onPress={onActionPress}
          hitSlop={8}
          style={({ pressed }) => pressed && styles.pressed}>
          <AppText variant="bodyBold" color={BrandColors.link}>
            {actionLabel}
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: rowRTL,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  title: {
    flex: 1,
  },
  pressed: {
    opacity: 0.6,
  },
});
