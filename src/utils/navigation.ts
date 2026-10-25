import { router } from 'expo-router';

import type { DemoProduct } from '@/data/demo-products';

/** Opens the product details screen on top of the tabs. */
export function openProduct(product: DemoProduct) {
  router.push({ pathname: '/product/[id]', params: { id: product.id } });
}
