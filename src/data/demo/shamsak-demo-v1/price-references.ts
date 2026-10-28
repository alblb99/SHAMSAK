import type { DemoPrice, PriceMethod } from '@/data/demo/types';

/**
 * Sources behind the demo prices, checked on 2026-10-28. None of them is a
 * verified retail price at a Sudanese shop; they only make the demo look
 * plausible. Local SDG prices move quickly with the exchange rate.
 */
export type PriceReference = {
  id: string;
  title: string;
  url: string;
  /** Date the source itself states, if any. */
  sourceDate: string;
  kind: 'market_survey_usd' | 'local_listing_sdg' | 'exchange_rate';
  note: string;
};

export const DATE_CHECKED = '2026-10-28';

export const PRICE_REFERENCES: PriceReference[] = [
  {
    id: 'shamsalnil-2026-08',
    title: 'شمس النيل: أسعار الطاقة الشمسية في السودان (جداول بالدولار)',
    url: 'https://shamsalnil.com/solar-prices-sudan/',
    sourceDate: '2026-08-27',
    kind: 'market_survey_usd',
    note: 'Market and Tier 1 USD ranges for panels, inverters, batteries and pump kits. No prices for controllers, cables or protection.',
  },
  {
    id: 'sudan-prices-solar',
    title: 'أسعار السودان: قسم الطاقة الشمسية',
    url: 'https://sudan-prices.com/price-category/solar-energy/',
    sourceDate: 'undated',
    kind: 'local_listing_sdg',
    note: 'SDG listings for inverters and charge controllers. Undated, so they may predate the latest fall of the pound.',
  },
  {
    id: 'mutajadidah-inverters-2026',
    title: 'متجددة: أسعار محولات الطاقة الشمسية في السودان 2026',
    url: 'https://blog.mutajadidah.tech/blog/solar-inverter-prices-sudan-2026',
    sourceDate: '2026',
    kind: 'local_listing_sdg',
    note: 'SDG inverter prices from a 2026 buying guide (e.g. a 3.6 kW hybrid at about 1,380,000 SDG). Exact month not confirmed.',
  },
  {
    id: 'fx-sudantribune-2026-10-21',
    title: 'Sudan Tribune: Sudanese pound plunges past 10,000 against US dollar',
    url: 'https://sudantribune.com/article/320284',
    sourceDate: '2026-10-21',
    kind: 'exchange_rate',
    note: 'Parallel-market rate of about 10,105 SDG per USD in Khartoum. Bank (~4,200) and customs (5,631.76) rates are far lower.',
  },
];

/**
 * Rate used to convert USD survey ranges. It is the parallel-market rate, which is
 * closer to what importers pay than the bank rate, and it changes almost daily.
 */
export const FX_SDG_PER_USD = 10105;
export const FX_REFERENCE_ID = 'fx-sudantribune-2026-10-21';

const ROUND_TO = 5000;

function roundSdg(value: number) {
  return Math.round(value / ROUND_TO) * ROUND_TO;
}

/** SDG estimate from a USD range, with the rate and its source recorded on the price. */
export function priceFromUsd(
  usdMin: number,
  usdMax: number,
  options: {
    method?: Extract<PriceMethod, 'usd_survey_converted' | 'usd_survey_interpolated' | 'editorial_estimate'>;
    referenceIds?: string[];
    note?: string;
  } = {},
): DemoPrice {
  const method = options.method ?? 'usd_survey_converted';
  const minSdg = roundSdg(usdMin * FX_SDG_PER_USD);
  const maxSdg = roundSdg(usdMax * FX_SDG_PER_USD);
  return {
    currency: 'SDG',
    priceType: 'estimate',
    estimateSdg: roundSdg((minSdg + maxSdg) / 2),
    minSdg,
    maxSdg,
    method,
    usdReference: { min: usdMin, max: usdMax, fxRateSdgPerUsd: FX_SDG_PER_USD, fxReferenceId: FX_REFERENCE_ID },
    referenceIds:
      options.referenceIds ?? (method === 'editorial_estimate' ? [FX_REFERENCE_ID] : ['shamsalnil-2026-08', FX_REFERENCE_ID]),
    dateChecked: DATE_CHECKED,
    confidence: method === 'usd_survey_converted' ? 'medium' : 'low',
    note: options.note,
  };
}

/** SDG estimate around a price a local website lists in pounds. */
export function priceFromLocalListing(listedSdg: number, referenceId: string, note: string): DemoPrice {
  return {
    currency: 'SDG',
    priceType: 'estimate',
    estimateSdg: roundSdg(listedSdg),
    minSdg: roundSdg(listedSdg * 0.85),
    maxSdg: roundSdg(listedSdg * 1.3),
    method: 'local_sdg_listing',
    referenceIds: [referenceId],
    dateChecked: DATE_CHECKED,
    confidence: 'low',
    note,
  };
}
