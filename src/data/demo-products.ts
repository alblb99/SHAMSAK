import type { IconName } from '@/components/ui/icon';
import { getCategoryById, type CategoryId } from '@/data/categories';
import { DEMO_PRODUCTS_V1, getDemoStoreById } from '@/data/catalog';
import { demoImageSource } from '@/data/demo/images';
import type { DemoDatasetProduct } from '@/data/demo/types';
import { formatNumber } from '@/utils/calculator-form';

/**
 * Products as the screens display them. Today every product comes from the
 * fictional `shamsak_demo_v1` dataset (see src/data/demo), so each one is marked
 * `isDemo` and its price and rating are labelled as estimates and demo values.
 */
export type ProductSpec = {
  label: string;
  value: string;
};

export type ProductMerchant = {
  name: string;
  tagline?: string;
  rating?: number;
  /** A fictional demo store, never a verified merchant. */
  isDemo?: boolean;
};

export type DemoProduct = {
  id: string;
  categoryId: CategoryId;
  name: string;
  brand: string;
  price: string;
  currency: string;
  rating: number;
  badge?: string;
  /** Shown in the home screen's "عروض مميزة". */
  featured?: boolean;
  /** Product photo (a `require()`d local image). */
  image?: number;
  /** Shown when a product has no photo. */
  icon: IconName;
  // Details-screen fields. Each section is only shown once data is provided.
  oldPrice?: string;
  reviewCount?: number;
  specs?: ProductSpec[];
  merchant?: ProductMerchant;
  description?: string;
  /** Part of a demo dataset: shown with a "تجريبي" label. */
  isDemo?: boolean;
  /** The price is an estimate, shown as "سعر تقديري". */
  priceIsEstimate?: boolean;
  /** Estimated range, e.g. "760,000 – 1,315,000". */
  priceRange?: string;
  /** When the estimate's sources were checked, e.g. "28 أكتوبر 2026". */
  priceCheckedOn?: string;
  /** The rating and review count are invented for the demo. */
  ratingIsSynthetic?: boolean;
  /** True when the photo shows a similar item rather than this product. */
  imageIsIllustrative?: boolean;
};

const FALLBACK_ICON: IconName = { ios: 'shippingbox.fill', android: 'inventory_2' };

const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

/** "2026-10-28" → "28 أكتوبر 2026", which reads correctly inside Arabic text. */
function formatArabicDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${day} ${ARABIC_MONTHS[month - 1]} ${year}`;
}

function fromDemoDataset(product: DemoDatasetProduct): DemoProduct {
  const store = getDemoStoreById(product.storeId);
  const image = demoImageSource(product.image.key);

  return {
    id: product.id,
    categoryId: product.categoryId,
    name: product.nameAr,
    brand: product.brandLabel,
    price: formatNumber(product.price.estimateSdg),
    currency: 'ج.س',
    rating: product.rating.value,
    reviewCount: product.rating.count,
    featured: product.featured,
    image,
    icon: getCategoryById(product.categoryId)?.icon ?? FALLBACK_ICON,
    specs: product.specs,
    description: product.descriptionAr,
    merchant: store && { name: store.nameAr, tagline: store.specialtyAr, isDemo: true },
    isDemo: true,
    priceIsEstimate: true,
    priceRange: `${formatNumber(product.price.minSdg)} – ${formatNumber(product.price.maxSdg)}`,
    priceCheckedOn: formatArabicDate(product.price.dateChecked),
    ratingIsSynthetic: true,
    imageIsIllustrative: !!image && product.image.isIllustrative,
  };
}

/** The full product catalog. */
export const DEMO_PRODUCTS: DemoProduct[] = DEMO_PRODUCTS_V1.map(fromDemoDataset);

/** Products for the home screen's "عروض مميزة"; adding catalog products does not change it. */
export function getFeaturedDemoProducts(): DemoProduct[] {
  return DEMO_PRODUCTS.filter((product) => product.featured);
}

export function getDemoProductsByCategory(categoryId: CategoryId): DemoProduct[] {
  return DEMO_PRODUCTS.filter((product) => product.categoryId === categoryId);
}

/** Finds a product by id; unknown or missing ids (for example from a URL) return undefined. */
export function getDemoProductById(id: string | undefined): DemoProduct | undefined {
  return DEMO_PRODUCTS.find((product) => product.id === id);
}
