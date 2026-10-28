import type { CleanupInput } from '@/data/demo/cleanup';
import { SHAMSAK_DEMO_V1_PRODUCTS, SHAMSAK_DEMO_V1_STORES } from '@/data/demo/shamsak-demo-v1';
import type { DemoDatasetProduct, DemoStore } from '@/data/demo/types';

/**
 * The app's catalog sources. Real merchant data and demo data are kept in separate
 * lists and never merged into one record type, so a demo record cannot pass as real.
 */

/** Turn off to hide every record from the `shamsak_demo_v1` demo dataset. */
export const INCLUDE_DEMO_DATASET = true;

/** A verified merchant. None exist yet; this will come from the backend. */
export type RealStore = {
  id: string;
  name: string;
  dataOrigin: 'merchant';
  isDemo: false;
};

/** A real listing from a verified merchant. None exist yet. */
export type RealProduct = {
  id: string;
  storeId: string;
  dataOrigin: 'merchant';
  isDemo: false;
};

export const REAL_STORES: RealStore[] = [];
export const REAL_PRODUCTS: RealProduct[] = [];

export const DEMO_STORES: DemoStore[] = INCLUDE_DEMO_DATASET ? SHAMSAK_DEMO_V1_STORES : [];
export const DEMO_PRODUCTS_V1: DemoDatasetProduct[] = INCLUDE_DEMO_DATASET ? SHAMSAK_DEMO_V1_PRODUCTS : [];

export function getDemoStoreById(id: string | undefined): DemoStore | undefined {
  return DEMO_STORES.find((store) => store.id === id);
}

/** Everything a demo cleanup must check against, real records included. */
export function getCleanupInput(): CleanupInput {
  return {
    stores: [...REAL_STORES, ...SHAMSAK_DEMO_V1_STORES],
    products: [...REAL_PRODUCTS, ...SHAMSAK_DEMO_V1_PRODUCTS],
    orders: [],
  };
}
