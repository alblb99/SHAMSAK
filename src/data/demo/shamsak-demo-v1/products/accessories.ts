import { priceFromUsd } from '@/data/demo/shamsak-demo-v1/price-references';
import { STORE } from '@/data/demo/shamsak-demo-v1/stores';
import type { DemoDatasetProduct } from '@/data/demo/types';

import { demoProduct, IMAGES } from './build';

const NO_SURVEY_NOTE = 'The Sudan market survey has no accessory prices; this is a rough estimate.';

/** 8 generic accessories and electrical protection items. */
export const DEMO_ACCESSORIES: DemoDatasetProduct[] = [
  demoProduct({
    id: 'shamsak-demo-v1-accessory-01',
    storeId: STORE.I,
    productType: 'accessory',
    nameAr: 'كابل طاقة شمسية 6mm² (لفة 100م)',
    nameEn: 'PV DC cable, 6 mm², 100 m roll',
    descriptionAr: 'كابل مخصص للتيار المستمر بين الألواح والمنظم أو الإنفرتر، مقاوم للأشعة فوق البنفسجية والحرارة.',
    specs: [
      { label: 'المقطع', value: '6 mm²' },
      { label: 'الطول', value: '100 m' },
      { label: 'جهد التشغيل', value: 'حتى 1500 V DC' },
    ],
    price: priceFromUsd(70, 120, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.5, 23],
    image: IMAGES.accessoriesPhoto,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-accessory-02',
    storeId: STORE.I,
    productType: 'accessory',
    nameAr: 'موصلات MC4 (10 أزواج)',
    nameEn: 'MC4 connector pairs, pack of 10',
    descriptionAr: 'موصلات لربط الألواح ببعضها وبالكابلات، مع غطاء مانع للماء والغبار.',
    specs: [
      { label: 'النوع', value: 'MC4 ذكر/أنثى' },
      { label: 'العدد', value: '10 أزواج' },
      { label: 'المقاطع المناسبة', value: '4–6 mm²' },
    ],
    price: priceFromUsd(8, 15, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.3, 31],
    image: IMAGES.accessoriesPhoto,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-accessory-03',
    storeId: STORE.I,
    productType: 'accessory',
    nameAr: 'كابل بطارية 35mm² مع أطراف',
    nameEn: 'Battery cable, 35 mm², with lugs (pair)',
    descriptionAr: 'زوج كابلات قصيرة لتوصيل البطارية بالإنفرتر، بمقطع مناسب للتيارات العالية.',
    specs: [
      { label: 'المقطع', value: '35 mm²' },
      { label: 'العدد', value: 'زوج (موجب وسالب)' },
      { label: 'الأطراف', value: 'نحاسية مضغوطة' },
    ],
    price: priceFromUsd(15, 30, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.2, 12],
    image: IMAGES.accessoriesPhoto,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-accessory-04',
    storeId: STORE.I,
    productType: 'accessory',
    nameAr: 'هيكل تثبيت ألومنيوم لأربعة ألواح',
    nameEn: 'Aluminium mounting structure for 4 panels',
    descriptionAr: 'هيكل مائل للأسطح الخرسانية يحمل أربعة ألواح كبيرة، مع البراغي والمشابك.',
    specs: [
      { label: 'الخامة', value: 'ألومنيوم' },
      { label: 'السعة', value: '4 ألواح حتى 2.3 م طولاً' },
      { label: 'التركيب', value: 'سطح خرساني، زاوية قابلة للتعديل' },
    ],
    price: priceFromUsd(60, 120, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.4, 9],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-accessory-05',
    storeId: STORE.J,
    productType: 'accessory',
    nameAr: 'قاطع DC ثنائي 63A',
    nameEn: 'DC miniature circuit breaker, 2-pole, 63 A',
    descriptionAr: 'قاطع للتيار المستمر بين البطارية أو الألواح والإنفرتر، يفصل الدائرة عند زيادة التيار.',
    specs: [
      { label: 'التيار', value: '63 A' },
      { label: 'الأقطاب', value: '2' },
      { label: 'الجهد', value: 'حتى 500 V DC' },
    ],
    price: priceFromUsd(8, 15, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.3, 17],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-accessory-06',
    storeId: STORE.J,
    productType: 'accessory',
    nameAr: 'حامي صواعق DC للألواح',
    nameEn: 'DC surge protection device (SPD), 1000 V',
    descriptionAr: 'يحمي الإنفرتر والمنظم من الارتفاعات المفاجئة في الجهد الناتجة عن الصواعق، ويحتاج تأريضاً جيداً.',
    specs: [
      { label: 'النوع', value: 'حامي صواعق DC' },
      { label: 'الجهد الأقصى', value: '1000 V DC' },
      { label: 'التركيب', value: 'قضيب DIN' },
    ],
    price: priceFromUsd(12, 25, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.4, 10],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-accessory-07',
    storeId: STORE.J,
    productType: 'accessory',
    nameAr: 'مفتاح فصل DC بقدرة 32A',
    nameEn: 'DC isolator switch, 1000 V, 32 A',
    descriptionAr: 'مفتاح يدوي لفصل الألواح عن الإنفرتر بأمان أثناء الصيانة.',
    specs: [
      { label: 'التيار', value: '32 A' },
      { label: 'الجهد', value: 'حتى 1000 V DC' },
      { label: 'الحماية', value: 'صندوق مقاوم للماء' },
    ],
    price: priceFromUsd(15, 30, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.2, 8],
    image: IMAGES.icon,
  }),
  demoProduct({
    id: 'shamsak-demo-v1-accessory-08',
    storeId: STORE.J,
    productType: 'accessory',
    nameAr: 'طقم تأريض (قضيب نحاسي وكابل)',
    nameEn: 'Grounding kit: copper-bonded rod, cable and clamp',
    descriptionAr: 'قضيب تأريض مع كابل ومشبك لتأريض هياكل الألواح والإنفرتر، جزء أساسي من السلامة.',
    specs: [
      { label: 'طول القضيب', value: '1.5 m' },
      { label: 'الكابل', value: '16 mm²' },
      { label: 'المحتويات', value: 'قضيب، كابل، مشبك' },
    ],
    price: priceFromUsd(20, 40, { method: 'editorial_estimate', note: NO_SURVEY_NOTE }),
    rating: [4.1, 6],
    image: IMAGES.icon,
  }),
];
