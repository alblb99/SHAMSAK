import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  width: number;
  onPress?: () => void;
};

/** Large category tile for the Categories grid (icon for now; category photos can replace it later). */
export function CategoryCard({ category, width, onPress }: CategoryCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={category.title}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}>
      <View style={styles.iconCircle}>
        <Icon name={category.icon} size={40} color={BrandColors.navy} />
      </View>
      <AppText variant="bodyBold" align="center" numberOfLines={2}>
        {category.title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    minHeight: 150,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.tile,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: Shadows.card,
  },
});
