import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

type PrimaryButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  tone?: 'navy' | 'yellow' | 'outline';
  size?: 'regular' | 'large';
  /** Stretch to the parent's width with the label centered. */
  fullWidth?: boolean;
  /** Show the → arrow after the label (on by default, as in the home design). */
  showArrow?: boolean;
};

const tones = {
  navy: { background: BrandColors.navy, text: BrandColors.white, icon: BrandColors.yellow },
  yellow: { background: BrandColors.yellow, text: BrandColors.navy, icon: BrandColors.navy },
  outline: { background: BrandColors.white, text: BrandColors.navy, icon: BrandColors.navy },
} as const;

const OUTLINE_WIDTH = 1.5;

const sizes = {
  regular: { paddingVertical: Spacing.two + 2, paddingHorizontal: Spacing.four },
  large: { paddingVertical: Spacing.three - 2, paddingHorizontal: Spacing.five },
} as const;

/** Rounded call-to-action with the arrow from the approved design. */
export function PrimaryButton({
  label,
  tone = 'navy',
  size = 'regular',
  fullWidth,
  showArrow = true,
  ...rest
}: PrimaryButtonProps) {
  const colors = tones[tone];

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        sizes[size],
        { backgroundColor: colors.background },
        // The border replaces some padding so outline buttons keep the same height as filled ones.
        tone === 'outline' && {
          ...styles.outline,
          paddingVertical: sizes[size].paddingVertical - OUTLINE_WIDTH,
        },
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
      ]}
      {...rest}>
      <AppText variant="bodyBold" color={colors.text}>
        {label}
      </AppText>
      {showArrow && (
        <Icon name={{ ios: 'arrow.right', android: 'arrow_forward' }} size={18} color={colors.icon} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: rowRTL,
    alignItems: 'center',
    alignSelf: alignStartRTL,
    gap: Spacing.two,
    borderRadius: Radius.md,
  },
  outline: {
    borderWidth: OUTLINE_WIDTH,
    borderColor: BrandColors.navy,
  },
  fullWidth: {
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
