import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import type { Category } from '@/data/categories';

/** Card width / height, from the approved Categories screen. */
const CARD_ASPECT_RATIO = 1.1;

type CategoryCardProps = {
  category: Category;
  width: number;
  onPress?: () => void;
};

/** Category tile from the approved design: photo on top (or the category icon), title below. */
export function CategoryCard({ category, width, onPress }: CategoryCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={category.title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { width, height: Math.round(width / CARD_ASPECT_RATIO) },
        pressed && styles.pressed,
      ]}>
      <View style={styles.media}>
        {category.image ? (
          <Image
            source={category.image}
            style={styles.photo}
            contentFit="cover"
            transition={150}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={styles.iconCircle}>
            <Icon name={category.icon} size={38} color={BrandColors.navy} />
          </View>
        )}
      </View>
      <AppText variant="bodyBold" align="center" numberOfLines={1}>
        {category.title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two,
    padding: Spacing.two + Spacing.one,
    paddingBottom: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: '#F5F7FB',
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  media: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: Radius.md,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: Shadows.card,
  },
});
