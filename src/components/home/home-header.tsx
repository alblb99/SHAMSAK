import { Pressable, StyleSheet, View } from 'react-native';

import { Logo } from '@/components/brand/logo';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius } from '@/constants/brand';
import { rowRTL } from '@/utils/rtl';

type HomeHeaderProps = {
  /** The menu button opens the More tab (account, settings, support). */
  onMenuPress?: () => void;
};

/** Header on the hero photo: menu (right), logo (center), language switch (left). */
export function HomeHeader({ onMenuPress }: HomeHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="القائمة"
        accessibilityHint="يفتح المزيد: الحساب والإعدادات"
        hitSlop={8}
        onPress={onMenuPress}
        style={({ pressed }) => [styles.side, pressed && styles.pressed]}>
        <Icon name={{ ios: 'line.3.horizontal', android: 'menu' }} size={28} color={BrandColors.white} />
      </Pressable>

      <Logo />

      <View style={styles.side}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="English"
          style={({ pressed }) => [styles.language, pressed && styles.pressed]}>
          <AppText variant="captionBold" align="center" color={BrandColors.white}>
            EN
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: rowRTL,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  side: {
    width: 56,
    alignItems: 'center',
  },
  language: {
    width: 52,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  pressed: {
    opacity: 0.7,
  },
});
