import {
  DEMO_DATASET_ID,
  PRODUCT_TYPE_CATEGORY,
  type DemoDatasetProduct,
  type DemoImage,
} from '@/data/demo/types';

const APP_ASSET_LICENSE =
  'Photo bundled with the Shamsak app, supplied by the project owner as free to use. Illustrative only.';

export const IMAGES = {
  panelPhoto: { key: 'panel-photo', source: 'bundled_app_asset', license: APP_ASSET_LICENSE, isIllustrative: true },
  batteryPhoto: { key: 'battery-photo', source: 'bundled_app_asset', license: APP_ASSET_LICENSE, isIllustrative: true },
  invertersPhoto: { key: 'inverters-photo', source: 'bundled_app_asset', license: APP_ASSET_LICENSE, isIllustrative: true },
  accessoriesPhoto: {
    key: 'accessories-photo',
    source: 'bundled_app_asset',
    license: APP_ASSET_LICENSE,
    isIllustrative: true,
  },
  icon: {
    key: 'icon',
    source: 'category_icon_placeholder',
    license: 'App icon set (SF Symbols / Material Symbols) used as a placeholder; no product photo.',
    isIllustrative: false,
  },
} satisfies Record<string, DemoImage>;

type ProductFields = Omit<
  DemoDatasetProduct,
  'datasetId' | 'isDemo' | 'dataOrigin' | 'categoryId' | 'brandLabel' | 'rating'
> & {
  /** [value, count]: invented numbers for previewing the layout. */
  rating: [number, number];
};

/** Adds the demo markers, the category and the generic brand label to a product. */
export function demoProduct({ rating, ...fields }: ProductFields): DemoDatasetProduct {
  return {
    ...fields,
    datasetId: DEMO_DATASET_ID,
    isDemo: true,
    dataOrigin: 'demo',
    categoryId: PRODUCT_TYPE_CATEGORY[fields.productType],
    brandLabel: 'علامة تجريبية',
    rating: { value: rating[0], count: rating[1], isSynthetic: true },
  };
}
