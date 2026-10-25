import type { IconName } from '@/components/ui/icon';
import type { CategoryId } from '@/data/categories';

/**
 * DEMO DATA ONLY, copied from the approved home screen design. These products, brands
 * and prices are samples to preview the layout. Replace with real listings from the
 * backend before launch.
 */
export type DemoProduct = {
  id: string;
  categoryId: CategoryId;
  name: string;
  brand: string;
  price: string;
  currency: string;
  rating: number;
  badge?: string;
  /** Product photo (a `require()`d local image). */
  image?: number;
  /** Shown when a product has no photo. */
  icon: IconName;
};

export const DEMO_FEATURED_PRODUCTS: DemoProduct[] = [
  {
    id: 'demo-battery-5kwh',
    categoryId: 'batteries',
    name: 'بطارية ليثيوم 5kWh',
    brand: 'Lithium Power',
    price: '3,750,000',
    currency: 'ج.س',
    rating: 4.7,
    badge: '10%',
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
    image: require('@/assets/images/products/panel-550w.jpg'),
    icon: { ios: 'sun.max.fill', android: 'solar_power' },
  },
];

export function getDemoProductsByCategory(categoryId: CategoryId): DemoProduct[] {
  return DEMO_FEATURED_PRODUCTS.filter((product) => product.categoryId === categoryId);
}
