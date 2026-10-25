import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryCard } from '@/components/categories/category-card';
import { ProductCard } from '@/components/home/product-card';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, MaxScreenWidth, Radius, ScreenGutter, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { getCategoryById, HOME_CATEGORIES, type Category } from '@/data/categories';
import { getDemoProductsByCategory } from '@/data/demo-products';
import { useContentWidth } from '@/hooks/use-content-width';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

const GRID_GAP = Spacing.three - Spacing.one;

/**
 * Categories tab. Without a `category` param it lists all categories; with
 * `/categories?category=<id>` it shows that category's products.
 */
export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const contentWidth = useContentWidth();
  const cardWidth = Math.floor((contentWidth - GRID_GAP) / 2);

  const params = useLocalSearchParams<{ category?: string }>();
  const selected = getCategoryById(params.category);

  const openCategory = (category: Category) => router.setParams({ category: category.id });
  const showAllCategories = () => router.setParams({ category: '' });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.three }]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.column}>
        {selected ? (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={showAllCategories}
              hitSlop={8}
              style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}>
              <Icon
                name={{ ios: 'arrow.right', android: 'arrow_forward' }}
                size={18}
                color={BrandColors.link}
              />
              <AppText variant="bodyBold" color={BrandColors.link}>
                كل التصنيفات
              </AppText>
            </Pressable>

            <AppText variant="display">{selected.title}</AppText>
            <CategoryProducts category={selected} cardWidth={cardWidth} />
          </>
        ) : (
          <>
            <AppText variant="display">التصنيفات</AppText>
            <View style={styles.grid}>
              {HOME_CATEGORIES.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  width={cardWidth}
                  onPress={() => openCategory(category)}
                />
              ))}
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

function CategoryProducts({ category, cardWidth }: { category: Category; cardWidth: number }) {
  const products = getDemoProductsByCategory(category.id);

  if (products.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Icon name={category.icon} size={30} color={BrandColors.navy} />
        </View>
        <AppText variant="heading" align="center">
          لا توجد منتجات بعد
        </AppText>
        <AppText variant="body" align="center" color={BrandColors.textSecondary}>
          سنضيف منتجات هذا التصنيف قريباً.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} width={cardWidth} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BrandColors.white,
  },
  content: {
    paddingHorizontal: ScreenGutter,
    paddingBottom: Spacing.four,
  },
  column: {
    width: '100%',
    maxWidth: MaxScreenWidth - ScreenGutter * 2,
    alignSelf: 'center',
    gap: Spacing.three,
  },
  grid: {
    flexDirection: rowRTL,
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  backLink: {
    flexDirection: rowRTL,
    alignItems: 'center',
    alignSelf: alignStartRTL,
    gap: Spacing.one,
  },
  pressed: {
    opacity: 0.6,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.xl,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
});
