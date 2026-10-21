import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius, ScreenGutter, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { leftEdgeRTL, rowRTL } from '@/utils/rtl';

type AssistantFabProps = {
  compact?: boolean;
  onPress?: () => void;
};

/**
 * Floating shortcut to the smart assistant, pinned to the bottom-left (the trailing
 * corner in RTL). Shows its label at the top of the page and shrinks to an icon
 * while scrolling so it doesn't cover content.
 */
export function AssistantFab({ compact, onPress }: AssistantFabProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="المساعد الذكي"
      onPress={onPress}
      style={({ pressed }) => [
        styles.fab,
        leftEdgeRTL(ScreenGutter),
        compact && styles.fabCompact,
        pressed && styles.pressed,
      ]}>
      <View style={styles.iconCircle}>
        <Icon name={{ ios: 'sparkles', android: 'auto_awesome' }} size={20} color={BrandColors.navy} />
      </View>
      {!compact && (
        <AppText variant="captionBold" color={BrandColors.white} style={styles.label}>
          المساعد الذكي
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: Spacing.three,
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two,
    height: 56,
    paddingHorizontal: Spacing.two,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.navy,
    borderWidth: 2,
    borderColor: BrandColors.yellow,
    boxShadow: Shadows.raised,
  },
  fabCompact: {
    width: 56,
    paddingHorizontal: 0,
    justifyContent: 'center',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    paddingHorizontal: Spacing.two,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});
