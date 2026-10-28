import { router } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { BrandColors, Fonts, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { rowRTL } from '@/utils/rtl';

const TABS = [
  {
    name: 'index',
    href: '/',
    label: 'الرئيسية',
    icon: { ios: 'house.fill', android: 'home' },
  },
  {
    name: 'categories',
    href: '/categories',
    label: 'التصنيفات',
    icon: { ios: 'square.grid.2x2.fill', android: 'grid_view' },
  },
  {
    name: 'orders',
    href: '/orders',
    label: 'الطلبات',
    icon: { ios: 'bag.fill', android: 'shopping_bag' },
  },
  {
    name: 'assistant',
    href: '/assistant',
    label: 'المساعد الذكي',
    icon: { ios: 'sparkles', android: 'auto_awesome' },
  },
  {
    name: 'more',
    href: '/more',
    label: 'المزيد',
    icon: { ios: 'ellipsis.circle.fill', android: 'more_horiz' },
  },
] as const satisfies readonly { name: string; href: string; label: string; icon: IconName }[];

/**
 * The Categories tab always opens the category grid, even when a category (e.g.
 * إنفرترات) was open, so the tab works like the back arrow at the top.
 */
function openCategoriesTop() {
  router.navigate({ pathname: '/categories', params: { category: '' } });
}

/** Branded bottom navigation. The first tab (الرئيسية) sits on the right for RTL readers. */
export default function AppTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, Spacing.two) }]}>
        {TABS.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
            <TabButton
              label={tab.label}
              icon={tab.icon}
              onOpenTop={tab.name === 'categories' ? openCategoriesTop : undefined}
            />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & {
  label: string;
  icon: IconName;
  /** Replaces the default tab press, to open the tab at its top level. */
  onOpenTop?: () => void;
};

function TabButton({ label, icon, isFocused, onPress, onLongPress, onOpenTop }: TabButtonProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      onPress={onOpenTop ?? onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
      <View style={styles.iconBox}>
        <Icon name={icon} size={24} color={isFocused ? BrandColors.yellow : BrandColors.textSecondary} />
      </View>
      <AppText
        variant="label"
        align="center"
        numberOfLines={1}
        adjustsFontSizeToFit
        color={isFocused ? BrandColors.navy : BrandColors.textSecondary}
        style={isFocused && styles.labelActive}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BrandColors.gray,
  },
  // Bounds the screen above the tab bar so scroll views scroll instead of pushing the bar off-screen.
  slot: {
    flex: 1,
    minHeight: 0,
  },
  tabBar: {
    flexDirection: rowRTL,
    paddingTop: Spacing.two,
    paddingHorizontal: Spacing.one,
    backgroundColor: BrandColors.white,
    borderTopStartRadius: Radius.lg,
    borderTopEndRadius: Radius.lg,
    boxShadow: Shadows.tabBar,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.half,
    paddingHorizontal: Spacing.half,
  },
  pressed: {
    opacity: 0.7,
  },
  iconBox: {
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelActive: {
    fontFamily: Fonts.extraBold,
  },
});
