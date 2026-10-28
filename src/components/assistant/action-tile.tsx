import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { rowRTL } from '@/utils/rtl';

type ActionTileProps = {
  title: string;
  description: string;
  icon: IconName;
  onPress: () => void;
};

/** Full-width shortcut card to one of the assistant tools. */
export function ActionTile({ title, description, icon, onPress }: ActionTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={description}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <View style={styles.iconTile}>
        <Icon name={icon} size={26} color={BrandColors.navy} />
      </View>
      <View style={styles.text}>
        <AppText variant="bodyBold">{title}</AppText>
        <AppText variant="caption" color={BrandColors.textSecondary}>
          {description}
        </AppText>
      </View>
      <Icon name={{ ios: 'chevron.left', android: 'chevron_left' }} size={20} color={BrandColors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  iconTile: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: Spacing.half,
  },
});
