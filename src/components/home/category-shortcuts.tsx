import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import type { Category } from '@/data/categories';
import { useContentWidth } from '@/hooks/use-content-width';
import { rowRTL } from '@/utils/rtl';

type CategoryShortcutsProps = {
  categories: Category[];
  onCategoryPress?: (category: Category) => void;
};

/** One row of evenly sized category tiles; the first category sits on the right. */
export function CategoryShortcuts({ categories, onCategoryPress }: CategoryShortcutsProps) {
  const contentWidth = useContentWidth();
  const columnWidth = (contentWidth - Spacing.two * (categories.length - 1)) / categories.length;
  const tileSize = Math.min(64, columnWidth - Spacing.one);

  return (
    <View style={styles.row}>
      {categories.map((category) => (
        <Pressable
          key={category.id}
          accessibilityRole="button"
          accessibilityLabel={category.title}
          onPress={() => onCategoryPress?.(category)}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
          <View style={[styles.tile, { width: tileSize, height: tileSize }]}>
            <Icon name={category.icon} size={tileSize * 0.5} color={BrandColors.navy} />
          </View>
          <AppText variant="captionBold" align="center" numberOfLines={2} style={styles.label}>
            {category.title}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: rowRTL,
    gap: Spacing.two,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
  tile: {
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.tile,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
    lineHeight: 19,
  },
});
