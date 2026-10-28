import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import type { DemoProduct } from '@/data/demo-products';
import { alignStartRTL, isNativeRTL, leftEdgeRTL, rowRTL } from '@/utils/rtl';

type ProductCardProps = {
  product: DemoProduct;
  width: number;
  onPress?: () => void;
};

export function ProductCard({ product, width, onPress }: ProductCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        product.isDemo
          ? `${product.name}، منتج تجريبي، سعر تقديري ${product.price} ${product.currency}`
          : `${product.name}، ${product.price} ${product.currency}`
      }
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}>
      <View style={styles.imageArea}>
        {product.image ? (
          <Image
            source={product.image}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={150}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <Icon name={product.icon} size={64} color={BrandColors.navyLight} />
        )}
        {product.badge && (
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <AppText variant="captionBold" align="center">
                {product.badge}
              </AppText>
            </View>
          </View>
        )}
        {product.isDemo && (
          <View style={[styles.demoTag, leftEdgeRTL(Spacing.two)]}>
            <AppText variant="label" color={BrandColors.white} align="center">
              تجريبي
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <AppText variant="bodyBold" numberOfLines={1}>
          {product.name}
        </AppText>
        <AppText variant="caption" color={BrandColors.textSecondary} numberOfLines={1}>
          {product.brand}
        </AppText>

        <View style={styles.priceRow}>
          <View style={styles.rating}>
            {/* Text glyph so the star is filled on every platform (Material's "star" icon is an outline). */}
            <AppText variant="bodyBold" color={BrandColors.yellow} style={styles.star}>
              ★
            </AppText>
            <AppText variant="captionBold" color="#E0A800">
              {product.rating.toFixed(1)}
            </AppText>
            {product.ratingIsSynthetic && (
              <AppText variant="label" color={BrandColors.textMuted}>
                تجريبي
              </AppText>
            )}
          </View>
          <View style={styles.priceBlock}>
            {product.priceIsEstimate && (
              <AppText variant="label" color={BrandColors.textSecondary}>
                سعر تقديري
              </AppText>
            )}
            <View style={styles.price}>
              <AppText variant="bodyBold">{product.price}</AppText>
              <AppText variant="label">{product.currency}</AppText>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  imageArea: {
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BrandColors.white,
  },
  badgeRow: {
    position: 'absolute',
    top: Spacing.two,
    start: Spacing.two,
    end: Spacing.two,
    alignItems: alignStartRTL,
  },
  badge: {
    minWidth: 44,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellow,
  },
  // Opposite corner from the offer badge.
  demoTag: {
    position: 'absolute',
    top: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.navy,
  },
  body: {
    paddingTop: Spacing.two + Spacing.one,
    paddingHorizontal: Spacing.three - Spacing.one,
    paddingBottom: Spacing.three - Spacing.one,
    gap: Spacing.half,
  },
  // Long prices (millions of SDG) wrap below the rating instead of being cut off.
  priceRow: {
    flexDirection: rowRTL,
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: Spacing.two,
    marginTop: Spacing.one,
  },
  rating: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.one,
  },
  star: {
    fontSize: 17,
    lineHeight: 24,
  },
  // Keeps "سعر تقديري" above the price on the left side of the card.
  priceBlock: {
    alignItems: isNativeRTL ? 'flex-start' : 'flex-end',
  },
  price: {
    flexDirection: rowRTL,
    alignItems: 'baseline',
    gap: Spacing.one,
  },
});
