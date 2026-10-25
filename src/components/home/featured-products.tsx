import { StyleSheet, View } from 'react-native';

import { ProductCard } from '@/components/home/product-card';
import { SectionHeader } from '@/components/ui/section-header';
import { Spacing } from '@/constants/theme';
import type { DemoProduct } from '@/data/demo-products';
import { useContentWidth } from '@/hooks/use-content-width';
import { rowRTL } from '@/utils/rtl';

const COLUMN_GAP = Spacing.three - Spacing.one;

type FeaturedProductsProps = {
  products: DemoProduct[];
  onSeeAllPress?: () => void;
  onProductPress?: (product: DemoProduct) => void;
};

/** "عروض مميزة": two-column grid that fills from the right. */
export function FeaturedProducts({ products, onSeeAllPress, onProductPress }: FeaturedProductsProps) {
  const contentWidth = useContentWidth();
  const cardWidth = Math.floor((contentWidth - COLUMN_GAP) / 2);

  return (
    <View style={styles.section}>
      <SectionHeader title="عروض مميزة" actionLabel="عرض الكل" onActionPress={onSeeAllPress} />
      <View style={styles.grid}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            width={cardWidth}
            onPress={() => onProductPress?.(product)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.three,
  },
  grid: {
    flexDirection: rowRTL,
    flexWrap: 'wrap',
    gap: COLUMN_GAP,
  },
});
