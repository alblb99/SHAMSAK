import { DEMO_DATASET_ID } from '@/data/demo/types';

/**
 * Dry-run planning for removing a demo dataset. This module never deletes, edits
 * or writes anything: it only reports which records a manual cleanup would remove
 * and whether anything real depends on them.
 *
 * A record is selected only when `datasetId` matches exactly AND `isDemo === true`.
 * Names, categories and id patterns are never used to select records.
 */

type MarkedRecord = { id: string; datasetId?: string; isDemo?: boolean };
type StoreLinkedRecord = MarkedRecord & { storeId?: string };

export type CleanupOrder = { id: string; productIds: string[]; storeIds?: string[] };

export type CleanupInput = {
  stores: MarkedRecord[];
  products: StoreLinkedRecord[];
  /** Orders, carts or any other user data that may point at products or stores. */
  orders?: CleanupOrder[];
};

export type CleanupBlocker = {
  kind:
    | 'real_product_uses_demo_store'
    | 'order_references_demo_record'
    | 'demo_product_uses_non_demo_store'
    | 'demo_product_store_missing';
  recordId: string;
  detail: string;
};

export type DemoCleanupReport = {
  datasetId: string;
  dryRun: true;
  /** True only when the plan is safe to carry out by hand. */
  canProceed: boolean;
  storeIds: string[];
  productIds: string[];
  /** Records that share the dataset id but are not marked `isDemo: true`; never included. */
  excludedUnmarked: string[];
  blockers: CleanupBlocker[];
};

/**
 * Plans the cleanup of `datasetId`. Only `shamsak_demo_v1` is accepted, so a typo
 * or an empty id can never widen the selection.
 */
export function planDemoCleanup(datasetId: string, input: CleanupInput): DemoCleanupReport {
  if (datasetId !== DEMO_DATASET_ID) {
    throw new Error(`planDemoCleanup only accepts "${DEMO_DATASET_ID}", got "${datasetId}".`);
  }

  const inDataset = (record: MarkedRecord) => record.datasetId === datasetId;
  const isSelected = (record: MarkedRecord) => inDataset(record) && record.isDemo === true;

  const demoStores = input.stores.filter(isSelected);
  const demoProducts = input.products.filter(isSelected);
  const demoStoreIds = new Set(demoStores.map((store) => store.id));
  const demoProductIds = new Set(demoProducts.map((product) => product.id));
  const allStoreIds = new Set(input.stores.map((store) => store.id));

  const excludedUnmarked = [...input.stores, ...input.products]
    .filter((record) => inDataset(record) && record.isDemo !== true)
    .map((record) => record.id);

  const blockers: CleanupBlocker[] = [];

  for (const product of input.products) {
    if (isSelected(product)) {
      if (!product.storeId || !allStoreIds.has(product.storeId)) {
        blockers.push({
          kind: 'demo_product_store_missing',
          recordId: product.id,
          detail: `Store "${product.storeId}" does not exist.`,
        });
      } else if (!demoStoreIds.has(product.storeId)) {
        blockers.push({
          kind: 'demo_product_uses_non_demo_store',
          recordId: product.id,
          detail: `Store "${product.storeId}" is not part of ${datasetId}.`,
        });
      }
    } else if (product.storeId && demoStoreIds.has(product.storeId)) {
      blockers.push({
        kind: 'real_product_uses_demo_store',
        recordId: product.id,
        detail: `Non-demo product is listed under demo store "${product.storeId}".`,
      });
    }
  }

  for (const order of input.orders ?? []) {
    const products = order.productIds.filter((id) => demoProductIds.has(id));
    const stores = (order.storeIds ?? []).filter((id) => demoStoreIds.has(id));
    if (products.length > 0 || stores.length > 0) {
      blockers.push({
        kind: 'order_references_demo_record',
        recordId: order.id,
        detail: `Order references demo records: ${[...products, ...stores].join(', ')}.`,
      });
    }
  }

  return {
    datasetId,
    dryRun: true,
    canProceed: blockers.length === 0,
    storeIds: demoStores.map((store) => store.id),
    productIds: demoProducts.map((product) => product.id),
    excludedUnmarked,
    blockers,
  };
}
