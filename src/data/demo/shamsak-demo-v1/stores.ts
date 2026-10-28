import { DEMO_DATASET_ID, type DemoStore } from '@/data/demo/types';

/**
 * Ten fictional stores. The names are deliberately generic ("متجر تجريبي أ") so
 * none can be mistaken for a real Sudanese business. No addresses, phone numbers,
 * accounts or owners.
 */
const DESCRIPTION = 'متجر وهمي لأغراض العرض فقط، لا يمثل تاجراً حقيقياً ولا يبيع فعلياً، وليست له بيانات تواصل.';

function demoStore(letter: string, latin: string, specialtyAr: string): DemoStore {
  return {
    id: `shamsak-demo-v1-store-${latin.toLowerCase()}`,
    datasetId: DEMO_DATASET_ID,
    isDemo: true,
    dataOrigin: 'demo',
    nameAr: `متجر تجريبي ${letter}`,
    nameEn: `Demo Store ${latin}`,
    specialtyAr,
    descriptionAr: DESCRIPTION,
  };
}

export const DEMO_STORES: DemoStore[] = [
  demoStore('أ', 'A', 'ألواح شمسية صغيرة ومتوسطة'),
  demoStore('ب', 'B', 'ألواح شمسية عالية القدرة'),
  demoStore('ج', 'C', 'بطاريات ليثيوم'),
  demoStore('د', 'D', 'بطاريات جل ورصاص'),
  demoStore('هـ', 'E', 'إنفرترات منزلية'),
  demoStore('و', 'F', 'إنفرترات هجينة وثلاثية الطور'),
  demoStore('ز', 'G', 'منظمات شحن'),
  demoStore('ح', 'H', 'مضخات ري شمسية'),
  demoStore('ط', 'I', 'كوابل وتوصيلات'),
  demoStore('ي', 'J', 'حمايات وتثبيت'),
];

/** Store ids by letter, so product files read clearly. */
export const STORE = {
  A: 'shamsak-demo-v1-store-a',
  B: 'shamsak-demo-v1-store-b',
  C: 'shamsak-demo-v1-store-c',
  D: 'shamsak-demo-v1-store-d',
  E: 'shamsak-demo-v1-store-e',
  F: 'shamsak-demo-v1-store-f',
  G: 'shamsak-demo-v1-store-g',
  H: 'shamsak-demo-v1-store-h',
  I: 'shamsak-demo-v1-store-i',
  J: 'shamsak-demo-v1-store-j',
} as const;
