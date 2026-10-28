import type { CategoryId } from '@/data/categories';

/**
 * The "help me choose" flow: four multiple-choice questions that lead to a
 * general system type. Recommendations describe kinds of systems only, never
 * specific products, prices or stock.
 */
export type GuideAnswers = {
  use?: 'home' | 'business' | 'farm';
  grid?: 'none' | 'unstable' | 'stable';
  night?: 'essential' | 'some' | 'daytime';
  size?: 'small' | 'medium' | 'large';
};

export type GuideStepId = keyof GuideAnswers;

export type GuideOption<Value extends string = string> = {
  value: Value;
  label: string;
  hint: string;
};

export type GuideStep = {
  id: GuideStepId;
  question: string;
  options: GuideOption[];
};

export const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'use',
    question: 'أين ستستخدم الطاقة الشمسية؟',
    options: [
      { value: 'home', label: 'منزل', hint: 'إنارة وأجهزة منزلية' },
      { value: 'business', label: 'محل أو مكتب', hint: 'نشاط تجاري أو عمل' },
      { value: 'farm', label: 'مزرعة أو ري', hint: 'تشغيل مضخة مياه بشكل أساسي' },
    ],
  },
  {
    id: 'grid',
    question: 'كيف هي الكهرباء العامة عندك؟',
    options: [
      { value: 'none', label: 'لا توجد', hint: 'الموقع غير موصول بالشبكة' },
      { value: 'unstable', label: 'متقطعة', hint: 'انقطاعات متكررة أو طويلة' },
      { value: 'stable', label: 'مستقرة', hint: 'أريد تقليل الفاتورة' },
    ],
  },
  {
    id: 'night',
    question: 'هل تحتاج كهرباء بعد غروب الشمس؟',
    options: [
      { value: 'essential', label: 'نعم، ضروري', hint: 'تشغيل طوال الليل' },
      { value: 'some', label: 'لبضع ساعات', hint: 'إنارة وأجهزة خفيفة' },
      { value: 'daytime', label: 'لا، نهاراً فقط', hint: 'التشغيل وقت الشمس يكفي' },
    ],
  },
  {
    id: 'size',
    question: 'ما الأجهزة التي تريد تشغيلها؟',
    options: [
      { value: 'small', label: 'خفيفة', hint: 'إنارة، مراوح، شحن، راوتر' },
      { value: 'medium', label: 'متوسطة', hint: 'إضافة ثلاجة، تلفزيون، مبرّد هواء' },
      { value: 'large', label: 'كبيرة', hint: 'مكيفات، مضخات، أجهزة عالية القدرة' },
    ],
  },
];

export type GuideRecommendation = {
  title: string;
  summary: string;
  /** Kinds of components the system usually needs, without specs or brands. */
  components: string[];
  /** Points to discuss with the installer. */
  notes: string[];
  categories: CategoryId[];
};

const VOLTAGE_NOTE: Record<NonNullable<GuideAnswers['size']>, string> = {
  small: 'الأنظمة الخفيفة تعمل غالباً على 12V أو 24V.',
  medium: 'الأنظمة المتوسطة تعمل غالباً على 24V أو 48V.',
  large: 'الأنظمة الكبيرة تعمل غالباً على 48V لتقليل التيار والفقد في الكوابل.',
};

const NIGHT_NOTE: Record<NonNullable<GuideAnswers['night']>, string> = {
  essential: 'التشغيل طوال الليل يحتاج بطارية أكبر. احسب استهلاكك الليلي في الحاسبة.',
  some: 'بطارية متوسطة تكفي لبضع ساعات من الإنارة والأجهزة الخفيفة.',
  daytime: 'التشغيل نهاراً فقط يقلل حجم البطارية أو يلغيها، وهذا يخفض التكلفة كثيراً.',
};

/** Picks a general system type from the answers. Expects every step to be answered. */
export function recommendSystem(answers: Required<GuideAnswers>): GuideRecommendation {
  const { use, grid, night, size } = answers;
  const notes: string[] = [];

  let recommendation: Omit<GuideRecommendation, 'notes'>;

  if (use === 'farm' && night === 'daytime') {
    recommendation = {
      title: 'نظام ضخ شمسي مباشر',
      summary:
        'المضخة تعمل نهاراً مباشرة من الألواح عبر محوّل مخصص للمضخات، ويُخزَّن الماء في خزان بدلاً من تخزين الكهرباء في بطاريات.',
      components: ['ألواح شمسية', 'محوّل أو إنفرتر مخصص للمضخات', 'هياكل تثبيت وكوابل وحمايات', 'خزان مياه (اختياري)'],
      categories: ['panels', 'inverters', 'installation'],
    };
    notes.push('الحجم يعتمد على قدرة المضخة وعمق البئر وكمية الماء اليومية، والفني يحددها بالمعاينة.');
  } else if (grid === 'stable' && night === 'daytime') {
    recommendation = {
      title: 'نظام مربوط بالشبكة',
      summary:
        'الألواح تغذي أجهزتك نهاراً وتقلل ما تسحبه من الشبكة، دون بطاريات غالباً. يتوقف عادة عند انقطاع الشبكة حمايةً للفنيين.',
      components: ['ألواح شمسية', 'إنفرتر مربوط بالشبكة (On-grid)', 'هياكل تثبيت وكوابل وحمايات'],
      categories: ['panels', 'inverters', 'installation'],
    };
    notes.push('الربط بالشبكة قد يحتاج موافقة جهة الكهرباء في منطقتك.');
  } else if (grid === 'none') {
    recommendation = {
      title: 'نظام منفصل بالبطاريات (Off-grid)',
      summary:
        'نظام مستقل تماماً عن الشبكة: الألواح تشغّل الأجهزة نهاراً وتشحن البطاريات، والبطاريات تغطي الليل والأيام الأقل شمساً.',
      components: ['ألواح شمسية', 'بطاريات', 'إنفرتر بمنظم شحن (أو منظم منفصل)', 'هياكل تثبيت وكوابل وحمايات'],
      categories: ['systems', 'panels', 'batteries', 'inverters'],
    };
    notes.push('لأنه لا توجد شبكة احتياطية، يُفضّل هامش إضافي في الألواح والبطارية.');
  } else {
    recommendation = {
      title: 'نظام هجين (Hybrid)',
      summary:
        'يجمع الألواح والبطاريات والشبكة: يعمل بالشمس نهاراً، ويشحن البطاريات، وينتقل إليها أو إلى الشبكة تلقائياً عند الحاجة.',
      components: ['ألواح شمسية', 'بطاريات', 'إنفرتر هجين', 'هياكل تثبيت وكوابل وحمايات'],
      categories: ['systems', 'batteries', 'inverters', 'panels'],
    };
    if (grid === 'unstable') notes.push('مناسب للكهرباء المتقطعة: البطارية تغطي فترات الانقطاع.');
  }

  if (use === 'farm' && night !== 'daytime') {
    notes.push('تشغيل المضخة ليلاً بالبطاريات مكلف. فكّر في الضخ نهاراً وتخزين الماء.');
  }
  if (!(use === 'farm' && night === 'daytime') && !(grid === 'stable' && night === 'daytime')) {
    notes.push(NIGHT_NOTE[night]);
  }
  notes.push(VOLTAGE_NOTE[size]);
  if (size === 'large') {
    notes.push('المكيفات والمضخات تحتاج إنفرتر يتحمل تيار بدء المحركات.');
  }
  if (use === 'business') {
    notes.push('حدّد ساعات العمل والأجهزة الأساسية، فهي التي تحدد حجم النظام.');
  }

  return { ...recommendation, notes };
}
