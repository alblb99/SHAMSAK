import type { IconName } from '@/components/ui/icon';

export type Category = {
  id: string;
  title: string;
  icon: IconName;
};

export const HOME_CATEGORIES: Category[] = [
  { id: 'panels', title: 'ألواح شمسية', icon: { ios: 'sun.max.fill', android: 'solar_power' } },
  { id: 'batteries', title: 'بطاريات', icon: { ios: 'battery.100', android: 'battery_full' } },
  { id: 'inverters', title: 'إنفرترات', icon: { ios: 'bolt.fill', android: 'bolt' } },
  {
    id: 'systems',
    title: 'أنظمة متكاملة',
    icon: { ios: 'square.stack.3d.up.fill', android: 'stacks' },
  },
  {
    id: 'installation',
    title: 'خدمات التركيب',
    icon: { ios: 'wrench.and.screwdriver.fill', android: 'construction' },
  },
];
