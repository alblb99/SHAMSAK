// Validates the shamsak_demo_v1 demo dataset and prints a dry-run cleanup report.
// Run with `npm run check:demo` (Node 22.18+ / 24, which run TypeScript directly).
// It only reads data; it never deletes or writes anything.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');

// Resolve the app's "@/..." alias and extensionless relative imports the way Metro and tsconfig do.
registerHooks({
  resolve(specifier, context, nextResolve) {
    let base;
    if (specifier.startsWith('@/')) {
      base = path.join(SRC, specifier.slice(2));
    } else if (specifier.startsWith('.') && context.parentURL?.startsWith('file:') && !path.extname(specifier)) {
      base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    }
    if (base) {
      for (const candidate of [`${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')]) {
        if (existsSync(candidate)) return nextResolve(pathToFileURL(candidate).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const { DEMO_DATASET_ID, PRODUCT_TYPE_CATEGORY } = await import('@/data/demo/types');
const { SHAMSAK_DEMO_V1_MANIFEST: manifest, SHAMSAK_DEMO_V1_PRODUCTS: products, SHAMSAK_DEMO_V1_STORES: stores } =
  await import('@/data/demo/shamsak-demo-v1');
const { PRICE_REFERENCES, FX_SDG_PER_USD, FX_REFERENCE_ID } = await import(
  '@/data/demo/shamsak-demo-v1/price-references'
);
const { planDemoCleanup } = await import('@/data/demo/cleanup');
const { getCleanupInput } = await import('@/data/catalog');

const errors = [];
const check = (condition, message) => {
  if (!condition) errors.push(message);
};

const isMarked = (record) =>
  record.datasetId === DEMO_DATASET_ID && record.isDemo === true && record.dataOrigin === 'demo';

// Manifest
check(manifest.datasetId === DEMO_DATASET_ID, 'manifest datasetId mismatch');

// Stores
const STORE_KEYS = ['id', 'datasetId', 'isDemo', 'dataOrigin', 'nameAr', 'nameEn', 'specialtyAr', 'descriptionAr'];
check(stores.length === manifest.counts.stores, `expected ${manifest.counts.stores} stores, found ${stores.length}`);
check(new Set(stores.map((s) => s.id)).size === stores.length, 'duplicate store ids');
for (const store of stores) {
  check(isMarked(store), `store ${store.id} is missing demo markers`);
  check(store.nameAr.startsWith('متجر تجريبي'), `store ${store.id} name is not clearly a demo name`);
  const extraKeys = Object.keys(store).filter((key) => !STORE_KEYS.includes(key));
  check(extraKeys.length === 0, `store ${store.id} has unexpected fields (contact data?): ${extraKeys.join(', ')}`);
}

// Products
const storeIds = new Set(stores.map((s) => s.id));
const referenceIds = new Set(PRICE_REFERENCES.map((r) => r.id));
const productIds = products.map((p) => p.id);
check(products.length === manifest.counts.products, `expected ${manifest.counts.products} products, found ${products.length}`);
check(new Set(productIds).size === products.length, 'duplicate product ids');
check(productIds.every((id) => !storeIds.has(id)), 'a product id collides with a store id');

const byType = {};
const perStore = {};
for (const p of products) {
  const where = `product ${p.id}`;
  byType[p.productType] = (byType[p.productType] ?? 0) + 1;
  perStore[p.storeId] = (perStore[p.storeId] ?? 0) + 1;

  check(isMarked(p), `${where} is missing demo markers`);
  check(storeIds.has(p.storeId), `${where} points to unknown store ${p.storeId}`);
  check(p.categoryId === PRODUCT_TYPE_CATEGORY[p.productType], `${where} has category ${p.categoryId} for ${p.productType}`);
  check(p.brandLabel === 'علامة تجريبية', `${where} names a brand`);
  check(p.nameAr?.trim() && p.nameEn?.trim() && p.descriptionAr?.trim(), `${where} is missing a name or description`);
  check(p.specs.length >= 2 && p.specs.every((s) => s.label && s.value), `${where} needs at least 2 complete specs`);

  const price = p.price;
  check(price.currency === 'SDG' && price.priceType === 'estimate', `${where} price must be an SDG estimate`);
  check(
    price.minSdg > 0 && price.minSdg <= price.estimateSdg && price.estimateSdg <= price.maxSdg,
    `${where} price range is inconsistent (${price.minSdg} / ${price.estimateSdg} / ${price.maxSdg})`,
  );
  check(/^\d{4}-\d{2}-\d{2}$/.test(price.dateChecked), `${where} dateChecked is not an ISO date`);
  check(price.referenceIds.length > 0, `${where} has no price reference`);
  check(price.referenceIds.every((id) => referenceIds.has(id)), `${where} cites an unknown reference`);
  if (price.usdReference) {
    check(
      price.usdReference.fxRateSdgPerUsd === FX_SDG_PER_USD && price.usdReference.fxReferenceId === FX_REFERENCE_ID,
      `${where} converts USD without the documented exchange rate`,
    );
  } else {
    check(price.method === 'local_sdg_listing', `${where} has no USD reference but is not a local SDG listing`);
  }
  if (price.method === 'editorial_estimate' || price.method === 'local_sdg_listing') {
    check(price.confidence === 'low', `${where} overstates confidence for ${price.method}`);
  }

  check(p.rating.isSynthetic === true, `${where} rating is not marked synthetic`);
  check(p.rating.value >= 1 && p.rating.value <= 5, `${where} rating out of range`);
  check(Number.isInteger(p.rating.count) && p.rating.count >= 0, `${where} review count is invalid`);
  check(p.image.license?.trim() && p.image.source, `${where} image has no source or license`);
}

for (const [type, expected] of Object.entries(manifest.counts.byProductType)) {
  check(byType[type] === expected, `expected ${expected} ${type}, found ${byType[type] ?? 0}`);
}
for (const store of stores) {
  const count = perStore[store.id] ?? 0;
  check(count >= 3 && count <= 7, `store ${store.id} has ${count} products (expected 3–7)`);
}

// Ids used by earlier versions of the app must keep working.
for (const legacyId of ['demo-panel-550', 'demo-battery-5kwh']) {
  check(productIds.includes(legacyId), `legacy product id ${legacyId} is missing`);
}

// Cleanup safety (dry run only)
const report = planDemoCleanup(DEMO_DATASET_ID, getCleanupInput());
check(report.dryRun === true, 'cleanup report is not a dry run');
check(report.canProceed, `cleanup has blockers: ${JSON.stringify(report.blockers)}`);
check(report.storeIds.length === stores.length, 'cleanup does not cover every demo store');
check(report.productIds.length === products.length, 'cleanup does not cover every demo product');

let rejectedOtherId = false;
try {
  planDemoCleanup('shamsak_demo', getCleanupInput());
} catch {
  rejectedOtherId = true;
}
check(rejectedOtherId, 'cleanup accepted a dataset id other than shamsak_demo_v1');

const realStore = { id: 'real-store-1', dataOrigin: 'merchant', isDemo: false };
const probe = planDemoCleanup(DEMO_DATASET_ID, {
  stores: [...stores, realStore],
  products: [
    ...products,
    // Real product that happens to have a demo-looking name: must be ignored.
    { id: 'real-1', storeId: 'real-store-1', name: 'منتج تجريبي', categoryId: 'panels', isDemo: false },
    // Same dataset id but not marked as demo: must be excluded, not selected.
    { id: 'unmarked-1', storeId: 'real-store-1', datasetId: DEMO_DATASET_ID, isDemo: false },
    // Real product listed under a demo store: must block the cleanup.
    { id: 'real-2', storeId: stores[0].id, isDemo: false },
  ],
  orders: [{ id: 'order-1', productIds: [products[0].id] }],
});
check(!probe.productIds.includes('real-1'), 'cleanup selected a real product by its name');
check(probe.excludedUnmarked.includes('unmarked-1') && !probe.productIds.includes('unmarked-1'), 'cleanup selected an unmarked record');
check(!probe.storeIds.includes('real-store-1'), 'cleanup selected a real store');
check(
  probe.blockers.some((b) => b.kind === 'real_product_uses_demo_store' && b.recordId === 'real-2'),
  'cleanup missed a real product that depends on a demo store',
);
check(
  probe.blockers.some((b) => b.kind === 'order_references_demo_record' && b.recordId === 'order-1'),
  'cleanup missed an order that references a demo product',
);
check(!probe.canProceed, 'cleanup would proceed despite blockers');

// Report
const methods = {};
for (const p of products) methods[p.price.method] = (methods[p.price.method] ?? 0) + 1;
const images = {};
for (const p of products) images[p.image.key] = (images[p.image.key] ?? 0) + 1;

console.log(`Dataset ${manifest.datasetId} v${manifest.version}`);
console.log(`  Stores: ${stores.length}  Products: ${products.length}`);
console.log(`  By type: ${JSON.stringify(byType)}`);
console.log(`  Per store: ${stores.map((s) => `${s.nameEn.replace('Demo Store ', '')}=${perStore[s.id]}`).join(' ')}`);
console.log(`  Price methods: ${JSON.stringify(methods)}`);
console.log(`  Images: ${JSON.stringify(images)}`);
console.log(
  `  Cleanup dry run: canProceed=${report.canProceed}, stores=${report.storeIds.length}, products=${report.productIds.length}, blockers=${report.blockers.length}`,
);

if (errors.length > 0) {
  console.error(`\n${errors.length} problem(s):`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}
console.log('\n✓ All demo dataset checks passed.');
