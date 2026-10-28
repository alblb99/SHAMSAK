import type { IconName } from '@/components/ui/icon';

export type CategoryId =
  | 'panels'
  | 'batteries'
  | 'inverters'
  | 'systems'
  | 'installation'
  | 'accessories'
  | 'controllers'
  | 'pumps';

export type Category = {
  id: CategoryId;
  title: string;
  icon: IconName;
  /** Category photo (a `require()`d local image). Categories without one show their icon. */
  image?: number;
};

const CATEGORIES_BY_ID: Record<CategoryId, Category> = {
  panels: {
    id: 'panels',
    title: 'ألواح شمسية',
    icon: { ios: 'sun.max.fill', android: 'solar_power' },
    image: require('@/assets/images/products/panel-550w.jpg'),
  },
  batteries: {
    id: 'batteries',
    title: 'بطاريات',
    icon: { ios: 'battery.100', android: 'battery_full' },
    image: require('@/assets/images/products/battery-5kwh.jpg'),
  },
  inverters: {
    id: 'inverters',
    title: 'إنفرترات',
    icon: { ios: 'bolt.fill', android: 'bolt' },
    image: require('@/assets/images/categories/inverters.jpg'),
  },
  systems: {
    id: 'systems',
    title: 'أنظمة متكاملة',
    icon: { ios: 'square.stack.3d.up.fill', android: 'stacks' },
    image: require('@/assets/images/categories/systems.jpg'),
  },
  installation: {
    id: 'installation',
    title: 'خدمات التركيب',
    icon: { ios: 'wrench.and.screwdriver.fill', android: 'construction' },
    image: require('@/assets/images/categories/installation.jpg'),
  },
  accessories: {
    id: 'accessories',
    title: 'ملحقات وأدوات',
    icon: { ios: 'cable.connector', android: 'cable' },
    image: require('@/assets/images/categories/accessories.jpg'),
  },
  // No photos yet, so these two show their icon tiles.
  controllers: {
    id: 'controllers',
    title: 'منظمات شحن',
    icon: { ios: 'dial.medium.fill', android: 'tune' },
  },
  pumps: {
    id: 'pumps',
    title: 'مضخات شمسية',
    icon: { ios: 'drop.fill', android: 'water_drop' },
  },
};

/** The five shortcuts on the approved home screen, in their approved order. */
export const HOME_CATEGORIES: Category[] = (
  ['panels', 'batteries', 'inverters', 'systems', 'installation'] as const
).map((id) => CATEGORIES_BY_ID[id]);

/**
 * Every category, in the order of the approved Categories screen (first item sits on the right),
 * followed by the two added with the demo catalog.
 */
export const ALL_CATEGORIES: Category[] = (
  [
    'batteries',
    'panels',
    'systems',
    'inverters',
    'accessories',
    'installation',
    'controllers',
    'pumps',
  ] as const
).map((id) => CATEGORIES_BY_ID[id]);

/** Finds a category by id; unknown or missing ids (for example from a URL) return undefined. */
export function getCategoryById(id: string | undefined): Category | undefined {
  return ALL_CATEGORIES.find((category) => category.id === id);
}
