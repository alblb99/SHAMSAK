import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AssistantHelpBanner } from '@/components/categories/assistant-help-banner';
import { CategoryCard } from '@/components/categories/category-card';
import { ProductCard } from '@/components/home/product-card';
import { SearchBar } from '@/components/home/search-bar';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, MaxScreenWidth, Radius, ScreenGutter, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { ALL_CATEGORIES, getCategoryById, type Category } from '@/data/categories';
import { getDemoProductsByCategory } from '@/data/demo-products';
import { useContentWidth } from '@/hooks/use-content-width';
import { openProduct } from '@/utils/navigation';
import { rowRTL } from '@/utils/rtl';

const GRID_GAP = Spacing.three - Spacing.one;
/** Search key for the category grid; each category keeps its own search text. */
const ALL_KEY = 'all';

function matches(text: string, query: string) {
  return text.toLowerCase().includes(query.trim().toLowerCase());
}

/**
 * Categories tab, matching the approved design. Without a `category` param it lists
 * all categories; with `/categories?category=<id>` it shows that category's products.
 */
export default function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const contentWidth = useContentWidth();
  const cardWidth = Math.floor((contentWidth - GRID_GAP) / 2);

  const params = useLocalSearchParams<{ category?: string }>();
  const selected = getCategoryById(params.category);

  const [queries, setQueries] = useState<Record<string, string>>({});
  const searchKey = selected?.id ?? ALL_KEY;
  const query = queries[searchKey] ?? '';
  const setQuery = (text: string) => setQueries((current) => ({ ...current, [searchKey]: text }));

  const openCategory = (category: Category) => router.setParams({ category: category.id });
  const showAllCategories = () => router.setParams({ category: '' });
  const goBack = () => (selected ? showAllCategories() : router.navigate('/'));

  // The top of this screen is navy, so use light status bar text while it is focused.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );

  // Android back button: from a category, return to the grid instead of leaving the tab.
  useFocusEffect(
    useCallback(() => {
      if (!selected) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        router.setParams({ category: '' });
        return true;
      });
      return () => subscription.remove();
    }, [selected]),
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.sheet}>
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <AppText variant="title" align="center" numberOfLines={1} style={styles.headerTitle}>
            {selected ? selected.title : 'التصنيفات'}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={selected ? 'كل التصنيفات' : 'الرئيسية'}
            hitSlop={10}
            onPress={goBack}
            style={({ pressed }) => [styles.headerSide, pressed && styles.pressed]}>
            <Icon name={{ ios: 'chevron.left', android: 'chevron_left' }} size={28} color={BrandColors.navy} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.column}>
            <SearchBar
              value={query}
              onChangeText={setQuery}
              placeholder={selected ? `ابحث في ${selected.title}...` : 'ابحث داخل التصنيفات...'}
              variant="filled"
              clearable
            />

            {selected ? (
              <CategoryProducts category={selected} query={query} cardWidth={cardWidth} />
            ) : (
              <CategoryGrid query={query} cardWidth={cardWidth} onOpen={openCategory} />
            )}

            <AssistantHelpBanner onPress={() => router.navigate('/assistant')} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

function CategoryGrid({
  query,
  cardWidth,
  onOpen,
}: {
  query: string;
  cardWidth: number;
  onOpen: (category: Category) => void;
}) {
  const categories = ALL_CATEGORIES.filter((category) => matches(category.title, query));

  if (categories.length === 0) {
    return <NoResults query={query} />;
  }

  return (
    <View style={styles.grid}>
      {categories.map((category) => (
        <CategoryCard
          key={category.id}
          category={category}
          width={cardWidth}
          onPress={() => onOpen(category)}
        />
      ))}
    </View>
  );
}

function CategoryProducts({
  category,
  query,
  cardWidth,
}: {
  category: Category;
  query: string;
  cardWidth: number;
}) {
  const all = getDemoProductsByCategory(category.id);

  if (all.length === 0) {
    return (
      <View style={styles.message}>
        <View style={styles.messageIcon}>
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

  const products = all.filter((product) => matches(`${product.name} ${product.brand}`, query));
  if (products.length === 0) {
    return <NoResults query={query} />;
  }

  return (
    <View style={styles.grid}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          width={cardWidth}
          onPress={() => openProduct(product)}
        />
      ))}
    </View>
  );
}

function NoResults({ query }: { query: string }) {
  return (
    <View style={styles.message}>
      <View style={styles.messageIcon}>
        <Icon name={{ ios: 'magnifyingglass', android: 'search' }} size={28} color={BrandColors.navy} />
      </View>
      <AppText variant="heading" align="center">
        لا توجد نتائج
      </AppText>
      <AppText variant="body" align="center" color={BrandColors.textSecondary}>
        {`لم نجد ما يطابق «${query.trim()}». جرّب كلمة أخرى.`}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BrandColors.navy,
  },
  sheet: {
    flex: 1,
    marginTop: Spacing.two,
    borderTopStartRadius: Radius.xl,
    borderTopEndRadius: Radius.xl,
    backgroundColor: BrandColors.white,
    overflow: 'hidden',
  },
  header: {
    flexDirection: rowRTL,
    alignItems: 'center',
    paddingHorizontal: ScreenGutter,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  headerSide: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    lineHeight: 34,
  },
  pressed: {
    opacity: 0.6,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: ScreenGutter,
    paddingTop: Spacing.two,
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
  message: {
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.xl,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  messageIcon: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
});
