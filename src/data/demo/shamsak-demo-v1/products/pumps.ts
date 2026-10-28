import { priceFromUsd } from '@/data/demo/shamsak-demo-v1/price-references';
import { STORE } from '@/data/demo/shamsak-demo-v1/stores';
import type { DemoDatasetProduct } from '@/data/demo/types';

import { demoProduct, IMAGES } from './build';

const KIT_NOTE = 'Survey price for pump + pump inverter, without panels, installation or drilling.';

/** 4 generic solar pumping kits (submersible pump + pump inverter, panels sold separately). */
export const DEMO_PUMPS: DemoDatasetProduct[] = [
  demoProduct({
    id: 'shamsak-demo-v1-pump-01',
    storeId: STORE.H,
    productType: 'water_pump',
    nameAr: 'طقم مضخة غاطسة شمسية 3 حصان',
    nameEn: 'Solar submersible pump kit, 2.2 kW (3 hp), with pump inverter',
    descriptionAr: 'مضخة غاطسة مع محوّل مخصص للمضخات، تعمل نهاراً مباشرة من الألواح للري أو تعبئة الخزانات. الألواح غير مشمولة.',
    specs: [
      { label: 'قدرة المضخة', value: '2.2 kW (3 حصان)' },
      { label: 'النوع', value: 'غاطسة، مع محوّل مضخة' },
      { label: 'الألواح المقترحة', value: '≈ 3.2 kWp (6 ألواح)' },
      { label: 'التدفق اليومي التقريبي', value: '40–80 م³ (عند رفع 30–50 م)' },
      { label: 'المشمول', value: 'المضخة والمحوّل فقط' },
    ],
    price: priceFromUsd(700, 1100, { note: KIT_NOTE }),
    rating: [4.4, 14],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-pump-02',
    storeId: STORE.H,
    productType: 'water_pump',
    nameAr: 'طقم مضخة غاطسة شمسية 5 حصان',
    nameEn: 'Solar submersible pump kit, 3.7 kW (5 hp), with pump inverter',
    descriptionAr: 'لمزارع صغيرة ومتوسطة، تدفق يومي أعلى مع مصفوفة ألواح أكبر. الألواح غير مشمولة.',
    specs: [
      { label: 'قدرة المضخة', value: '3.7 kW (5 حصان)' },
      { label: 'النوع', value: 'غاطسة، مع محوّل مضخة' },
      { label: 'الألواح المقترحة', value: '≈ 5.5 kWp (9 ألواح)' },
      { label: 'التدفق اليومي التقريبي', value: '80–150 م³' },
      { label: 'المشمول', value: 'المضخة والمحوّل فقط' },
    ],
    price: priceFromUsd(1000, 1600, { note: KIT_NOTE }),
    rating: [4.5, 10],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-pump-03',
    storeId: STORE.H,
    productType: 'water_pump',
    nameAr: 'طقم مضخة غاطسة شمسية 7.5 حصان',
    nameEn: 'Solar submersible pump kit, 5.5 kW (7.5 hp), with pump inverter',
    descriptionAr: 'لمشاريع ري أكبر، والحجم الفعلي يحدده عمق البئر وكمية الماء المطلوبة. الألواح غير مشمولة.',
    specs: [
      { label: 'قدرة المضخة', value: '5.5 kW (7.5 حصان)' },
      { label: 'النوع', value: 'غاطسة، مع محوّل مضخة' },
      { label: 'الألواح المقترحة', value: '≈ 7.8 kWp (13 لوحاً)' },
      { label: 'التدفق اليومي التقريبي', value: '150–250 م³' },
      { label: 'المشمول', value: 'المضخة والمحوّل فقط' },
    ],
    price: priceFromUsd(1500, 2300, { note: KIT_NOTE }),
    rating: [4.3, 6],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-pump-04',
    storeId: STORE.H,
    productType: 'water_pump',
    nameAr: 'طقم مضخة غاطسة شمسية 10 حصان',
    nameEn: 'Solar submersible pump kit, 7.5 kW (10 hp), with pump inverter',
    descriptionAr: 'للمشاريع الزراعية الكبيرة، يحتاج دراسة فنية للبئر والمصفوفة قبل الشراء. الألواح غير مشمولة.',
    specs: [
      { label: 'قدرة المضخة', value: '7.5 kW (10 حصان)' },
      { label: 'النوع', value: 'غاطسة، مع محوّل مضخة' },
      { label: 'الألواح المقترحة', value: '≈ 10 kWp (17 لوحاً)' },
      { label: 'التدفق اليومي التقريبي', value: '200–350 م³' },
      { label: 'المشمول', value: 'المضخة والمحوّل فقط' },
    ],
    price: priceFromUsd(2000, 3200, { note: KIT_NOTE }),
    rating: [4.6, 4],
    image: IMAGES.icon,
  }),
];
