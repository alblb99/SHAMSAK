import { priceFromLocalListing, priceFromUsd } from '@/data/demo/shamsak-demo-v1/price-references';
import { STORE } from '@/data/demo/shamsak-demo-v1/stores';
import type { DemoDatasetProduct } from '@/data/demo/types';

import { demoProduct, IMAGES } from './build';

const NO_SURVEY_NOTE = 'The Sudan market survey has no controller prices; this is a rough estimate.';

/** 6 generic solar charge controllers (PWM and MPPT). */
export const DEMO_CONTROLLERS: DemoDatasetProduct[] = [
  demoProduct({
    id: 'shamsak-demo-v1-controller-01',
    storeId: STORE.G,
    productType: 'charge_controller',
    nameAr: 'منظم شحن PWM بقدرة 30A',
    nameEn: 'PWM solar charge controller, 30 A, 12/24 V',
    descriptionAr: 'منظم بسيط واقتصادي للأنظمة الصغيرة، يحمي البطارية من الشحن والتفريغ الزائد.',
    specs: [
      { label: 'التقنية', value: 'PWM' },
      { label: 'تيار الشحن الأقصى', value: '30 A' },
      { label: 'جهد النظام', value: '12/24 V تلقائي' },
    ],
    price: priceFromLocalListing(97000, 'sudan-prices-solar', 'Undated SDG listing for a 30 A charge controller.'),
    rating: [4.0, 22],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-controller-02',
    storeId: STORE.G,
    productType: 'charge_controller',
    nameAr: 'منظم شحن PWM بقدرة 60A',
    nameEn: 'PWM solar charge controller, 60 A, 12/24 V',
    descriptionAr: 'منظم PWM بتيار أعلى لأنظمة 12V و24V المتوسطة.',
    specs: [
      { label: 'التقنية', value: 'PWM' },
      { label: 'تيار الشحن الأقصى', value: '60 A' },
      { label: 'جهد النظام', value: '12/24 V تلقائي' },
    ],
    price: priceFromLocalListing(180000, 'sudan-prices-solar', 'Undated SDG listing for a 60 A charge controller.'),
    rating: [4.1, 15],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-controller-03',
    storeId: STORE.G,
    productType: 'charge_controller',
    nameAr: 'منظم شحن MPPT بقدرة 40A',
    nameEn: 'MPPT solar charge controller, 40 A, 12/24 V',
    descriptionAr: 'منظم MPPT يستخرج طاقة أكثر من الألواح، ويسمح بتوصيل ألواح بجهد أعلى من جهد البطارية.',
    specs: [
      { label: 'التقنية', value: 'MPPT' },
      { label: 'تيار الشحن الأقصى', value: '40 A' },
      { label: 'جهد النظام', value: '12/24 V' },
      { label: 'أقصى جهد للألواح', value: '≈ 100 V' },
    ],
    price: priceFromUsd(60, 110, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.4, 18],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-controller-04',
    storeId: STORE.G,
    productType: 'charge_controller',
    nameAr: 'منظم شحن MPPT بقدرة 60A',
    nameEn: 'MPPT solar charge controller, 60 A, 12/24/48 V',
    descriptionAr: 'منظم MPPT متعدد الجهود للأنظمة المتوسطة التي تستخدم إنفرتر بدون منظم مدمج.',
    specs: [
      { label: 'التقنية', value: 'MPPT' },
      { label: 'تيار الشحن الأقصى', value: '60 A' },
      { label: 'جهد النظام', value: '12/24/48 V' },
      { label: 'أقصى جهد للألواح', value: '≈ 150 V' },
    ],
    price: priceFromUsd(110, 200, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.5, 12],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-controller-05',
    storeId: STORE.G,
    productType: 'charge_controller',
    nameAr: 'منظم شحن MPPT بقدرة 80A',
    nameEn: 'MPPT solar charge controller, 80 A, 48 V',
    descriptionAr: 'لأنظمة 48V الأكبر التي تحتاج تيار شحن عالياً من مصفوفة ألواح كبيرة.',
    specs: [
      { label: 'التقنية', value: 'MPPT' },
      { label: 'تيار الشحن الأقصى', value: '80 A' },
      { label: 'جهد النظام', value: '48 V' },
      { label: 'أقصى جهد للألواح', value: '≈ 250 V' },
    ],
    price: priceFromUsd(180, 300, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.3, 7],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-controller-06',
    storeId: STORE.G,
    productType: 'charge_controller',
    nameAr: 'منظم شحن MPPT بقدرة 100A',
    nameEn: 'MPPT solar charge controller, 100 A, 48 V',
    descriptionAr: 'منظم عالي التيار للأنظمة التجارية، يُركّب مع حمايات DC مناسبة لتياره.',
    specs: [
      { label: 'التقنية', value: 'MPPT' },
      { label: 'تيار الشحن الأقصى', value: '100 A' },
      { label: 'جهد النظام', value: '48 V' },
      { label: 'أقصى جهد للألواح', value: '≈ 250 V' },
    ],
    price: priceFromUsd(250, 400, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.4, 5],
    image: IMAGES.icon,
  }),
];
