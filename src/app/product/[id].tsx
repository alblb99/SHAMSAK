import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/assistant/notice-card';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors, MaxScreenWidth, Radius, ScreenGutter, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { getDemoProductById, type DemoProduct } from '@/data/demo-products';
import { alignStartRTL, leftEdgeRTL, rightEdgeRTL, rowRTL } from '@/utils/rtl';

/** How far the white details sheet overlaps the bottom of the photo. */
const SHEET_OVERLAP = 24;
/** Room kept below the content so the fixed action bar never hides it. */
const ACTION_BAR_CLEARANCE = 96;
const NOTICE_DURATION_MS = 2500;

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
}

/** Product details, matching the approved design. Opened from any product card at /product/<id>. */
export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getDemoProductById(id);

  // The top of this screen is a light photo, so use dark status bar text.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('dark');
    }, []),
  );

  return product ? <ProductDetails product={product} /> : <ProductNotFound />;
}

function ProductDetails({ product }: { product: DemoProduct }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const heroHeight = Math.round(Math.min(width, MaxScreenWidth) * 0.8) + insets.top;

  // Ordering and the cart are not built yet, so the buttons show a short "coming soon" note.
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );
  const showComingSoon = () => {
    setNotice(product.isDemo ? 'هذا منتج تجريبي ولا يمكن طلبه' : 'الطلب والسلة سيتوفران قريباً');
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
  };

  const hasSpecs = !!product.specs?.length;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ paddingBottom: ACTION_BAR_CLEARANCE + insets.bottom }}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { height: heroHeight }]}>
          {product.image ? (
            <Image
              source={product.image}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={150}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <Icon name={product.icon} size={96} color={BrandColors.navyLight} />
          )}

          {product.imageIsIllustrative && (
            <View style={[styles.imageNote, leftEdgeRTL(ScreenGutter)]}>
              <AppText variant="label" color={BrandColors.white}>
                صورة توضيحية
              </AppText>
            </View>
          )}

          {product.badge && (
            <View style={[styles.badge, rightEdgeRTL(ScreenGutter)]}>
              <AppText variant="captionBold" align="center">
                {product.badge}
              </AppText>
            </View>
          )}
        </View>

        <View style={styles.sheet}>
          <View style={styles.column}>
            <View style={styles.titleBlock}>
              <AppText variant="title" style={styles.name}>
                {product.name}
              </AppText>
              <AppText variant="body" color={BrandColors.textSecondary}>
                {product.brand}
              </AppText>
            </View>

            {product.isDemo && (
              <NoticeCard title="منتج تجريبي">
                المتجر والسعر والمخزون والتقييمات في هذه الصفحة بيانات تجريبية لعرض التطبيق، وليست عرضاً حقيقياً للبيع ولا تقييمات من عملاء.
              </NoticeCard>
            )}

            <View style={styles.ratingRow}>
              <AppText variant="bodyBold" color={BrandColors.yellow} style={styles.star}>
                ★
              </AppText>
              <AppText variant="bodyBold">{product.rating.toFixed(1)}</AppText>
              {product.reviewCount !== undefined && (
                <AppText variant="caption" color={BrandColors.textSecondary}>
                  {product.ratingIsSynthetic
                    ? `(${product.reviewCount} تقييم تجريبي)`
                    : `(${product.reviewCount} تقييم)`}
                </AppText>
              )}
            </View>

            <View style={styles.priceBlock}>
              {product.priceIsEstimate && (
                <AppText variant="captionBold" color={BrandColors.textSecondary}>
                  سعر تقديري
                </AppText>
              )}
              <View style={styles.priceRow}>
                <AppText variant="display" style={styles.price}>
                  {product.price}
                </AppText>
                <AppText variant="heading">{product.currency}</AppText>
              </View>
              {product.oldPrice && (
                <AppText variant="caption" color={BrandColors.textMuted} style={styles.oldPrice}>
                  {`${product.oldPrice} ${product.currency}`}
                </AppText>
              )}
              {product.priceRange && (
                <AppText variant="caption" color={BrandColors.textMuted}>
                  {`النطاق التقديري ${product.priceRange} ${product.currency}، حسب مراجع سوق راجعناها في ${product.priceCheckedOn}. الأسعار الفعلية تتغير مع سعر الصرف.`}
                </AppText>
              )}
            </View>

            {product.description && (
              <View style={styles.section}>
                <AppText variant="heading">الوصف</AppText>
                <AppText variant="body" color={BrandColors.textSecondary}>
                  {product.description}
                </AppText>
              </View>
            )}

            {hasSpecs && (
              <View style={styles.section}>
                <AppText variant="heading">المواصفات</AppText>
                {product.isDemo && (
                  <AppText variant="caption" color={BrandColors.textMuted}>
                    قيم نموذجية لهذا النوع من المنتجات، وليست مواصفات طراز محدد.
                  </AppText>
                )}
                <View style={styles.specs}>
                  {product.specs?.map((spec, index) => (
                    <View key={spec.label} style={[styles.specRow, index > 0 && styles.specDivider]}>
                      <AppText variant="caption" color={BrandColors.textSecondary}>
                        {spec.label}
                      </AppText>
                      <AppText variant="captionBold">{spec.value}</AppText>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {product.merchant && (
              <View style={styles.merchant}>
                <View style={styles.merchantIcon}>
                  {/* A demo store must never show the "verified" seal. */}
                  {product.merchant.isDemo ? (
                    <Icon name={{ ios: 'storefront', android: 'storefront' }} size={24} color={BrandColors.textMuted} />
                  ) : (
                    <Icon
                      name={{ ios: 'checkmark.seal.fill', android: 'verified' }}
                      size={26}
                      color={BrandColors.success}
                    />
                  )}
                </View>
                <View style={styles.merchantText}>
                  <AppText variant="bodyBold">{product.merchant.name}</AppText>
                  {product.merchant.tagline && (
                    <AppText variant="caption" color={BrandColors.textSecondary}>
                      {product.merchant.tagline}
                    </AppText>
                  )}
                  {product.merchant.isDemo && (
                    <AppText variant="caption" color={BrandColors.textMuted}>
                      متجر تجريبي، ليس تاجراً حقيقياً
                    </AppText>
                  )}
                </View>
                {product.merchant.rating !== undefined && (
                  <AppText variant="captionBold" color="#E0A800">
                    {`★ ${product.merchant.rating.toFixed(1)}`}
                  </AppText>
                )}
              </View>
            )}

            {!hasSpecs && !product.merchant && (
              <AppText variant="caption" color={BrandColors.textMuted}>
                سنضيف المواصفات الكاملة وتفاصيل التاجر لهذا المنتج قريباً.
              </AppText>
            )}
          </View>
        </View>
      </ScrollView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="رجوع"
        hitSlop={8}
        onPress={goBack}
        style={({ pressed }) => [
          styles.backButton,
          { top: insets.top + Spacing.two },
          leftEdgeRTL(ScreenGutter),
          pressed && styles.pressed,
        ]}>
        <Icon name={{ ios: 'chevron.left', android: 'chevron_left' }} size={26} color={BrandColors.navy} />
      </Pressable>

      <View style={[styles.actionBar, { paddingBottom: Math.max(insets.bottom, Spacing.three) }]}>
        {notice && (
          <View style={styles.notice}>
            <AppText variant="captionBold" align="center">
              {notice}
            </AppText>
          </View>
        )}
        <View style={styles.actions}>
          <View style={styles.action}>
            <PrimaryButton
              label="اطلب الآن"
              tone="yellow"
              size="large"
              fullWidth
              showArrow={false}
              onPress={showComingSoon}
            />
          </View>
          <View style={styles.action}>
            <PrimaryButton
              label="إضافة للسلة"
              tone="outline"
              size="large"
              fullWidth
              showArrow={false}
              onPress={showComingSoon}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

function ProductNotFound() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, styles.notFound, { paddingTop: insets.top + Spacing.five }]}>
      <View style={styles.notFoundCard}>
        <View style={styles.notFoundIcon}>
          <Icon name={{ ios: 'magnifyingglass', android: 'search' }} size={30} color={BrandColors.navy} />
        </View>
        <AppText variant="heading" align="center">
          المنتج غير موجود
        </AppText>
        <AppText variant="body" align="center" color={BrandColors.textSecondary}>
          ربما تمت إزالته أو أن الرابط غير صحيح.
        </AppText>
        <View style={styles.notFoundButton}>
          <PrimaryButton label="العودة" tone="yellow" fullWidth showArrow={false} onPress={goBack} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BrandColors.white,
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BrandColors.gray,
    overflow: 'hidden',
  },
  imageNote: {
    position: 'absolute',
    bottom: SHEET_OVERLAP + Spacing.three,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(16, 28, 54, 0.6)',
  },
  badge: {
    position: 'absolute',
    bottom: SHEET_OVERLAP + Spacing.three,
    minWidth: 52,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellow,
  },
  sheet: {
    marginTop: -SHEET_OVERLAP,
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
    gap: Spacing.three,
  },
  titleBlock: {
    gap: Spacing.half,
  },
  name: {
    fontSize: 22,
    lineHeight: 34,
  },
  ratingRow: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.one,
  },
  star: {
    fontSize: 18,
    lineHeight: 26,
  },
  priceBlock: {
    alignItems: alignStartRTL,
  },
  priceRow: {
    flexDirection: rowRTL,
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  price: {
    fontSize: 30,
    lineHeight: 44,
  },
  oldPrice: {
    textDecorationLine: 'line-through',
  },
  section: {
    gap: Spacing.two,
  },
  specs: {
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  specRow: {
    flexDirection: rowRTL,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingVertical: Spacing.two + Spacing.one,
  },
  specDivider: {
    borderTopWidth: 1,
    borderTopColor: BrandColors.border,
  },
  merchant: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  merchantIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.gray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantText: {
    flex: 1,
    gap: Spacing.half,
  },
  backButton: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: Shadows.card,
  },
  pressed: {
    opacity: 0.7,
  },
  actionBar: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    gap: Spacing.two,
    paddingTop: Spacing.three,
    paddingHorizontal: ScreenGutter,
    backgroundColor: BrandColors.white,
    borderTopStartRadius: Radius.lg,
    borderTopEndRadius: Radius.lg,
    boxShadow: Shadows.tabBar,
  },
  notice: {
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellowSoft,
  },
  actions: {
    flexDirection: rowRTL,
    gap: Spacing.two + Spacing.one,
  },
  action: {
    flex: 1,
  },
  notFound: {
    paddingHorizontal: ScreenGutter,
  },
  notFoundCard: {
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.xl,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  notFoundIcon: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  notFoundButton: {
    alignSelf: 'stretch',
    marginTop: Spacing.two,
  },
});
