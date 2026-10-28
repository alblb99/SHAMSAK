import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { getCategoryById, type CategoryId } from '@/data/categories';
import { rowRTL } from '@/utils/rtl';

/** Opens the Categories tab filtered to one category, the same way the home shortcuts do. */
export function openCategory(categoryId: CategoryId) {
  router.navigate({ pathname: '/categories', params: { category: categoryId } });
}

type CategoryLinksProps = {
  categoryIds: CategoryId[];
};

/** "تصفح …" buttons that lead from an answer or result to existing product categories. */
export function CategoryLinks({ categoryIds }: CategoryLinksProps) {
  const categories = categoryIds.map((id) => getCategoryById(id)).filter((category) => !!category);
  if (categories.length === 0) return null;

  return (
    <View style={styles.row}>
      {categories.map((category) => (
        <Pressable
          key={category.id}
          accessibilityRole="link"
          accessibilityLabel={`تصفح ${category.title}`}
          onPress={() => openCategory(category.id)}
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <Icon name={category.icon} size={16} color={BrandColors.navy} />
          <AppText variant="captionBold">{`تصفح ${category.title}`}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: rowRTL,
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  link: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two + Spacing.one,
    paddingVertical: Spacing.one + Spacing.half,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellowSoft,
  },
  pressed: {
    opacity: 0.7,
  },
});
