import type { DemoImageKey } from '@/data/demo/types';

/**
 * Bundled photos for demo image keys. Only images already shipped with the app
 * are used; `icon` has no photo, so screens show the category icon instead.
 */
const DEMO_IMAGE_SOURCES: Record<Exclude<DemoImageKey, 'icon'>, number> = {
  'panel-photo': require('@/assets/images/products/panel-550w.jpg'),
  'battery-photo': require('@/assets/images/products/battery-5kwh.jpg'),
  'inverters-photo': require('@/assets/images/categories/inverters.jpg'),
  'accessories-photo': require('@/assets/images/categories/accessories.jpg'),
};

export function demoImageSource(key: DemoImageKey): number | undefined {
  return key === 'icon' ? undefined : DEMO_IMAGE_SOURCES[key];
}
