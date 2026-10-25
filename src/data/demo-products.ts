import type { IconName } from '@/components/ui/icon';
import type { CategoryId } from '@/data/categories';

/**
 * DEMO DATA ONLY, copied from the approved home screen design. These products, brands
 * and prices are samples to preview the layout. Replace with real listings from the
 * backend before launch.
 */
export type ProductSpec = {
  label: string;
  value: string;
};

export type ProductMerchant = {
  name: string;
  tagline?: string;
  rating?: number;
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
  /** Shown in the home screen's "عروض مميزة" section. */
  featured?: boolean;
  /** Product photo (a `require()`d local image). */
  image?: number;
  /** Shown when a product has no photo. */
  icon: IconName;
  // Details-screen fields. Each section is only shown once real data is provided.
  oldPrice?: string;
  reviewCount?: number;
  specs?: ProductSpec[];
  merchant?: ProductMerchant;
};

/** The full product catalog. */
export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: 'demo-battery-5kwh',
    categoryId: 'batteries',
    name: 'بطارية ليثيوم 5kWh',
    brand: 'Lithium Power',
    price: '3,750,000',
    currency: 'ج.س',
    rating: 4.7,
    badge: '10%',
    featured: true,
    image: require('@/assets/images/products/battery-5kwh.jpg'),
    icon: { ios: 'battery.100', android: 'battery_full' },
  },
  {
    id: 'demo-panel-550',
    categoryId: 'panels',
    name: 'لوح شمسي 550W',
    brand: 'Trina Solar',
    price: '1,250,000',
    currency: 'ج.س',
    rating: 4.8,
    badge: 'خصم',
    featured: true,
    image: require('@/assets/images/products/panel-550w.jpg'),
    icon: { ios: 'sun.max.fill', android: 'solar_power' },
  },
];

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
