import type { DemoDatasetManifest, DemoDatasetProduct, DemoProductType } from '@/data/demo/types';
import { DEMO_DATASET_ID } from '@/data/demo/types';

import { DEMO_ACCESSORIES } from './products/accessories';
import { DEMO_BATTERIES } from './products/batteries';
import { DEMO_CONTROLLERS } from './products/controllers';
import { DEMO_INVERTERS } from './products/inverters';
import { DEMO_PANELS } from './products/panels';
import { DEMO_PUMPS } from './products/pumps';
import { DEMO_STORES } from './stores';

/**
 * shamsak_demo_v1: 50 fictional products from 10 fictional stores, for previewing
 * the marketplace. Nothing here is a real offer. See README.md for cleanup.
 */
export const SHAMSAK_DEMO_V1_STORES = DEMO_STORES;

export const SHAMSAK_DEMO_V1_PRODUCTS: DemoDatasetProduct[] = [
  ...DEMO_PANELS,
  ...DEMO_BATTERIES,
  ...DEMO_INVERTERS,
  ...DEMO_CONTROLLERS,
  ...DEMO_PUMPS,
  ...DEMO_ACCESSORIES,
];

/** Expected counts; `npm run check:demo` fails if the data drifts from them. */
const EXPECTED_BY_TYPE: Record<DemoProductType, number> = {
  solar_panel: 12,
  battery: 10,
  inverter: 10,
  charge_controller: 6,
  water_pump: 4,
  accessory: 8,
};

export const SHAMSAK_DEMO_V1_MANIFEST: DemoDatasetManifest = {
  datasetId: DEMO_DATASET_ID,
  version: '1.0.0',
  title: 'Shamsak demo marketplace dataset v1',
  createdOn: '2026-10-28',
  market: 'Sudan (fictional demo stores)',
  currency: 'SDG',
  counts: {
    stores: 10,
    products: 50,
    byProductType: EXPECTED_BY_TYPE,
  },
  notices: [
    'All stores, products, ratings and review counts are fictional demo data.',
    'Prices are labelled estimates in SDG with their sources and method; they are not verified retail prices or live offers.',
    'Specifications are typical values for each product class, not a specific manufacturer model.',
    'Images are bundled app photos used as illustrations, or category icons as placeholders.',
  ],
  cleanup: [
    'Set INCLUDE_DEMO_DATASET to false in src/data/catalog.ts and confirm the app shows no demo records.',
    'Run planDemoCleanup("shamsak_demo_v1") (npm run check:demo prints it) and confirm canProceed is true with no blockers.',
    'Delete the folder src/data/demo/shamsak-demo-v1 and its imports in src/data/catalog.ts. Never select records to delete by name or category.',
  ],
};
