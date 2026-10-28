import { router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { AssistantFab } from '@/components/home/assistant-fab';
import { AssistantPromo } from '@/components/home/assistant-promo';
import { CategoryShortcuts } from '@/components/home/category-shortcuts';
import { FeaturedProducts } from '@/components/home/featured-products';
import { HERO_SHEET_OVERLAP, HeroBanner } from '@/components/home/hero-banner';
import { BrandColors, MaxScreenWidth, Radius, ScreenGutter } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { HOME_CATEGORIES, type Category } from '@/data/categories';
import { getFeaturedDemoProducts } from '@/data/demo-products';
import { openProduct } from '@/utils/navigation';

/** Scroll distance after which the floating assistant button shrinks to an icon. */
const FAB_COMPACT_OFFSET = 120;
/** Room kept below the last section so the floating button never hides it. */
const FAB_CLEARANCE = 72;

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [isFabCompact, setIsFabCompact] = useState(false);

  // The top of this screen is dark navy, so use light status bar text while it is focused.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );

  // Always pass `category` so returning to the grid clears a category chosen earlier.
  const openCategories = () => router.navigate({ pathname: '/categories', params: { category: '' } });
  const openCategory = (category: Category) =>
    router.navigate({ pathname: '/categories', params: { category: category.id } });
  const openAssistant = () => router.navigate('/assistant');
  const openMore = () => router.navigate('/more');

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const shouldBeCompact = event.nativeEvent.contentOffset.y > FAB_COMPACT_OFFSET;
    if (shouldBeCompact !== isFabCompact) {
      setIsFabCompact(shouldBeCompact);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}>
        <HeroBanner
          query={query}
          onQueryChange={setQuery}
          onBrowsePress={openCategories}
          onMenuPress={openMore}
        />

        <View style={styles.sheet}>
          <View style={styles.column}>
            <CategoryShortcuts categories={HOME_CATEGORIES} onCategoryPress={openCategory} />
            <View style={styles.divider} />
            <FeaturedProducts
              products={getFeaturedDemoProducts()}
              onSeeAllPress={openCategories}
              onProductPress={openProduct}
            />
            <AssistantPromo onStartPress={openAssistant} />
          </View>
        </View>
      </ScrollView>

      <AssistantFab compact={isFabCompact} onPress={openAssistant} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BrandColors.white,
  },
  content: {
    paddingBottom: Spacing.four + FAB_CLEARANCE,
  },
  sheet: {
    marginTop: -HERO_SHEET_OVERLAP,
    paddingTop: Spacing.four,
    paddingHorizontal: ScreenGutter,
    borderTopStartRadius: Radius.xl,
    borderTopEndRadius: Radius.xl,
    backgroundColor: BrandColors.white,
  },
  column: {
    width: '100%',
    maxWidth: MaxScreenWidth - ScreenGutter * 2,
    alignSelf: 'center',
    gap: Spacing.four - Spacing.one,
  },
  divider: {
    height: 1,
    backgroundColor: BrandColors.border,
  },
});
