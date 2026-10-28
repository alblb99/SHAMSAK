import type { CategoryId } from '@/data/categories';

/**
 * Schema for demo marketplace datasets. Demo records are fictional and exist only
 * to preview the app. Each one carries all three markers below, and code that
 * removes demo data must match on them, never on names or categories.
 *
 * These files are plain data with type-only imports, so they also run under
 * Node for `npm run check:demo`.
 */

export const DEMO_DATASET_ID = 'shamsak_demo_v1';
export type DemoDatasetId = typeof DEMO_DATASET_ID;

export type DemoMarker = {
  datasetId: DemoDatasetId;
  isDemo: true;
  dataOrigin: 'demo';
};

/** A fictional store. It has no address, phone number, account or real owner. */
export type DemoStore = DemoMarker & {
  id: string;
  nameAr: string;
  nameEn: string;
  specialtyAr: string;
  descriptionAr: string;
};

export type DemoProductType =
  | 'solar_panel'
  | 'battery'
  | 'inverter'
  | 'charge_controller'
  | 'water_pump'
  | 'accessory';

/** Category each product type is listed under in the app. */
export const PRODUCT_TYPE_CATEGORY: Record<DemoProductType, CategoryId> = {
  solar_panel: 'panels',
  battery: 'batteries',
  inverter: 'inverters',
  charge_controller: 'controllers',
  water_pump: 'pumps',
  accessory: 'accessories',
};

/**
 * How an estimated price was produced:
 * - `usd_survey_converted`: a USD range from a Sudan market survey × a stated SDG/USD rate.
 * - `usd_survey_interpolated`: like the above, but between two sizes the survey lists.
 * - `local_sdg_listing`: a price listed in SDG by a local website, with a range around it.
 * - `editorial_estimate`: no direct Sudan reference was found; a rough range, low confidence.
 */
export type PriceMethod =
  | 'usd_survey_converted'
  | 'usd_survey_interpolated'
  | 'local_sdg_listing'
  | 'editorial_estimate';

export type DemoPrice = {
  currency: 'SDG';
  priceType: 'estimate';
  /** Midpoint shown in the app, labelled "سعر تقديري". */
  estimateSdg: number;
  minSdg: number;
  maxSdg: number;
  method: PriceMethod;
  /** The USD range and the rate used, when the SDG range was converted from USD. */
  usdReference?: { min: number; max: number; fxRateSdgPerUsd: number; fxReferenceId: string };
  /** Ids from `PRICE_REFERENCES`. */
  referenceIds: string[];
  /** ISO date the references were checked. */
  dateChecked: string;
  confidence: 'medium' | 'low';
  note?: string;
};

/** Invented rating for layout previews. It is not from customers. */
export type DemoRating = {
  value: number;
  count: number;
  isSynthetic: true;
};

/** Local images bundled with the app; `icon` means the category icon placeholder. */
export type DemoImageKey =
  | 'panel-photo'
  | 'battery-photo'
  | 'inverters-photo'
  | 'accessories-photo'
  | 'icon';

export type DemoImage = {
  key: DemoImageKey;
  /** Where the image comes from and what it may be used for. */
  source: 'bundled_app_asset' | 'category_icon_placeholder';
  license: string;
  /** True when the photo shows a similar item, not this exact product. */
  isIllustrative: boolean;
};

export type DemoSpec = {
  label: string;
  value: string;
};

export type DemoDatasetProduct = DemoMarker & {
  id: string;
  storeId: string;
  productType: DemoProductType;
  categoryId: CategoryId;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  /** Always the generic demo label; no real manufacturer is named. */
  brandLabel: string;
  /** Typical values for this kind of product, not a specific model's datasheet. */
  specs: DemoSpec[];
  price: DemoPrice;
  rating: DemoRating;
  image: DemoImage;
  /** Shown in the home screen's "عروض مميزة". */
  featured?: boolean;
};

export type DemoDatasetManifest = {
  datasetId: DemoDatasetId;
  version: string;
  title: string;
  createdOn: string;
  market: string;
  currency: 'SDG';
  counts: {
    stores: number;
    products: number;
    byProductType: Record<DemoProductType, number>;
  };
  notices: string[];
  cleanup: string[];
};
