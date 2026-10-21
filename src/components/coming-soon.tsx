import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { BrandColors, MaxScreenWidth, Radius, ScreenGutter, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';

type ComingSoonProps = {
  title: string;
  description: string;
  icon: IconName;
};

/** Placeholder for tabs that are planned but not built yet. */
export function ComingSoon({ title, description, icon }: ComingSoonProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.three }]}>
      <View style={styles.column}>
        <AppText variant="display">{title}</AppText>
        <View style={styles.card}>
          <View style={styles.iconTile}>
            <Icon name={icon} size={30} color={BrandColors.navy} />
          </View>
          <AppText variant="heading" align="center">
            قريباً
          </AppText>
          <AppText variant="body" align="center" color={BrandColors.textSecondary}>
            {description}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BrandColors.gray,
    paddingHorizontal: ScreenGutter,
  },
  column: {
    width: '100%',
    maxWidth: MaxScreenWidth - ScreenGutter * 2,
    alignSelf: 'center',
    gap: Spacing.four,
  },
  card: {
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.xl,
    backgroundColor: BrandColors.white,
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
});
