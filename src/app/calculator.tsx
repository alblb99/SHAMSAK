import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApplianceRow } from '@/components/assistant/appliance-row';
import { AssistantFrame } from '@/components/assistant/assistant-frame';
import { CategoryLinks } from '@/components/assistant/category-links';
import { ChoiceChip } from '@/components/assistant/choice-chip';
import { EmptyState } from '@/components/assistant/empty-state';
import { NoticeCard } from '@/components/assistant/notice-card';
import { NumberField } from '@/components/assistant/number-field';
import { ResultCard } from '@/components/assistant/result-card';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { APPLIANCE_PRESETS, CUSTOM_APPLIANCE_ICON, type AppliancePreset } from '@/data/assistant/appliances';
import {
  ASSUMPTION_RANGES,
  BATTERY_DEPTH_OF_DISCHARGE,
  DEFAULT_ASSUMPTION_INPUTS,
  formatNumber,
  readAppliance,
  validateCalculatorForm,
  type ApplianceEntry,
  type AssumptionInputs,
  type BatteryType,
} from '@/utils/calculator-form';
import { rowRTL } from '@/utils/rtl';
import { dailyEnergyWh, estimateSystem, MOTOR_SURGE_FACTOR } from '@/utils/solar-calculator';

type CalculatorAppliance = ApplianceEntry & { presetId?: string };

/** A typical small home, so people can see results before entering their own appliances. */
const EXAMPLE_HOME: { presetId: string; quantity: number }[] = [
  { presetId: 'led', quantity: 6 },
  { presetId: 'fan', quantity: 2 },
  { presetId: 'fridge', quantity: 1 },
  { presetId: 'tv', quantity: 1 },
  { presetId: 'router', quantity: 1 },
  { presetId: 'phone', quantity: 3 },
];

const BATTERY_TYPES: { id: BatteryType; label: string }[] = [
  { id: 'lithium', label: 'ليثيوم (تفريغ 80%)' },
  { id: 'leadAcid', label: 'جل أو رصاص (تفريغ 50%)' },
];

const VOLTAGES = [12, 24, 48] as const;

function presetById(id: string | undefined) {
  return APPLIANCE_PRESETS.find((preset) => preset.id === id);
}

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/assistant');
  }
}

/** Rough sizing of panels, battery and inverter from the user's appliances. Opened from the assistant. */
export default function CalculatorScreen() {
  const insets = useSafeAreaInsets();
  const nextKey = useRef(0);
  const [appliances, setAppliances] = useState<CalculatorAppliance[]>([]);
  const [inputs, setInputs] = useState<AssumptionInputs>(DEFAULT_ASSUMPTION_INPUTS);

  const createEntry = (preset: AppliancePreset | undefined, quantity = 1): CalculatorAppliance => {
    nextKey.current += 1;
    return {
      key: `appliance-${nextKey.current}`,
      presetId: preset?.id,
      name: preset?.name ?? 'جهاز آخر',
      watts: preset ? String(preset.watts) : '',
      quantity: String(quantity),
      hours: preset ? String(preset.hoursPerDay) : '',
      hasMotor: preset?.hasMotor,
    };
  };

  const addAppliance = (preset?: AppliancePreset) =>
    setAppliances((current) => [...current, createEntry(preset)]);
  const loadExample = () =>
    setAppliances(EXAMPLE_HOME.map((item) => createEntry(presetById(item.presetId), item.quantity)));
  const updateAppliance = (key: string, changes: Partial<ApplianceEntry>) =>
    setAppliances((current) => current.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  const removeAppliance = (key: string) =>
    setAppliances((current) => current.filter((item) => item.key !== key));
  const setInput = <Key extends keyof AssumptionInputs>(key: Key, value: AssumptionInputs[Key]) =>
    setInputs((current) => ({ ...current, [key]: value }));

  const form = validateCalculatorForm(appliances, inputs);
  const estimate = form.loads && form.assumptions ? estimateSystem(form.loads, form.assumptions) : undefined;
  const hasApplianceErrors = Object.keys(form.applianceErrors).length > 0;

  return (
    <AssistantFrame
      title="حاسبة الطاقة الشمسية"
      backLabel="رجوع إلى المساعد"
      onBack={goBack}
      bottomInset={insets.bottom}>
      <AppText variant="body" color={BrandColors.textSecondary}>
        أضف أجهزتك واكتب قدرتها من الملصق الموجود عليها إن أمكن. القيم الجاهزة متوسطات تقريبية يمكنك تعديلها.
      </AppText>

      {/* Appliances */}
      <View style={styles.section}>
        <AppText variant="heading">أجهزتك</AppText>
        {appliances.length === 0 ? (
          <EmptyState
            icon={{ ios: 'powerplug.fill', android: 'power' }}
            title="لم تضف أي جهاز بعد"
            description="اختر أجهزتك من القائمة بالأسفل، أو ابدأ بمثال لبيت صغير ثم عدّله.">
            <PrimaryButton label="ابدأ بمثال" tone="yellow" fullWidth showArrow={false} onPress={loadExample} />
          </EmptyState>
        ) : (
          appliances.map((appliance) => {
            const { load, invalid } = readAppliance(appliance);
            return (
              <ApplianceRow
                key={appliance.key}
                appliance={appliance}
                icon={presetById(appliance.presetId)?.icon ?? CUSTOM_APPLIANCE_ICON}
                editableName={!appliance.presetId}
                invalidFields={invalid}
                dailyWh={load && dailyEnergyWh([load])}
                onChange={(changes) => updateAppliance(appliance.key, changes)}
                onRemove={() => removeAppliance(appliance.key)}
              />
            );
          })
        )}

        <AppText variant="captionBold" color={BrandColors.textSecondary}>
          أضف جهازاً
        </AppText>
        <View style={styles.chips}>
          {APPLIANCE_PRESETS.map((preset) => (
            <ChoiceChip
              key={preset.id}
              label={`+ ${preset.name}`}
              accessibilityLabel={`إضافة ${preset.name}`}
              onPress={() => addAppliance(preset)}
            />
          ))}
          <ChoiceChip label="+ جهاز آخر" accessibilityLabel="إضافة جهاز آخر" onPress={() => addAppliance()} />
        </View>
      </View>

      {/* Assumptions */}
      <View style={styles.section}>
        <AppText variant="heading">الافتراضات</AppText>
        <AppText variant="caption" color={BrandColors.textSecondary}>
          قيم تقديرية تؤثر في النتيجة. 6 ساعات شمس فعالة تقدير شائع وليس قيمة مضمونة لكل المناطق أو المواسم؛ اسأل فنياً عن قيمة منطقتك.
        </AppText>

        <View style={styles.assumptions}>
          <View style={styles.fieldRow}>
            <NumberField
              label="ساعات الشمس الفعالة"
              unit="h"
              value={inputs.peakSunHours}
              onChangeText={(text) => setInput('peakSunHours', text)}
              invalid={form.assumptionErrors.includes('peakSunHours')}
            />
            <NumberField
              label="فقد النظام"
              unit="%"
              value={inputs.lossesPercent}
              onChangeText={(text) => setInput('lossesPercent', text)}
              invalid={form.assumptionErrors.includes('lossesPercent')}
            />
          </View>
          <View style={styles.fieldRow}>
            <NumberField
              label="الاستهلاك بدون شمس"
              unit="%"
              value={inputs.nightPercent}
              onChangeText={(text) => setInput('nightPercent', text)}
              invalid={form.assumptionErrors.includes('nightPercent')}
            />
            <NumberField
              label="قدرة اللوح الواحد"
              unit="W"
              value={inputs.panelWatts}
              onChangeText={(text) => setInput('panelWatts', text)}
              invalid={form.assumptionErrors.includes('panelWatts')}
            />
          </View>

          {form.assumptionErrors.map((field) => (
            <AppText key={field} variant="caption" color={BrandColors.danger}>
              {ASSUMPTION_RANGES[field].message}
            </AppText>
          ))}

          <AppText variant="captionBold" color={BrandColors.textSecondary}>
            نوع البطارية
          </AppText>
          <View style={styles.chips}>
            {BATTERY_TYPES.map((type) => (
              <ChoiceChip
                key={type.id}
                label={type.label}
                selected={inputs.batteryType === type.id}
                onPress={() => setInput('batteryType', type.id)}
              />
            ))}
          </View>

          <AppText variant="captionBold" color={BrandColors.textSecondary}>
            جهد البطاريات
          </AppText>
          <View style={styles.chips}>
            {VOLTAGES.map((voltage) => (
              <ChoiceChip
                key={voltage}
                label={`${voltage}V`}
                selected={inputs.batteryVoltage === voltage}
                onPress={() => setInput('batteryVoltage', voltage)}
              />
            ))}
          </View>

          <PrimaryButton
            label="استعادة القيم الافتراضية"
            tone="outline"
            showArrow={false}
            onPress={() => setInputs(DEFAULT_ASSUMPTION_INPUTS)}
          />
        </View>
      </View>

      {/* Results */}
      <View style={styles.section}>
        <AppText variant="heading">النتائج التقديرية</AppText>
        {appliances.length === 0 ? (
          <NoticeCard>أضف جهازاً واحداً على الأقل لتظهر النتائج.</NoticeCard>
        ) : !estimate ? (
          <NoticeCard tone="warning" title="بعض القيم غير صحيحة">
            {hasApplianceErrors
              ? 'صحّح الحقول المحددة باللون الأحمر في الأجهزة أو الافتراضات لتظهر النتائج.'
              : 'صحّح قيم الافتراضات المحددة باللون الأحمر لتظهر النتائج.'}
          </NoticeCard>
        ) : (
          <Results estimate={estimate} inputs={inputs} />
        )}
      </View>

      <NoticeCard title="تقدير أولي، وليس تصميماً هندسياً">
        <View style={styles.disclaimer}>
          {[
            'الأرقام مبنية على الافتراضات أعلاه وقدرات تقريبية للأجهزة، وقد تختلف عن الواقع.',
            'لا يشمل الحساب: الظل، اتجاه وميل الألواح، الحرارة، طول ومقاس الكوابل، الأيام الغائمة المتتالية، أو التوسع المستقبلي.',
            'مقاسات الألواح والبطاريات والإنفرتر يجب أن تكون متوافقة فيما بينها، وهذا يحدده الفني.',
            'اطلب معاينة من فني مختص قبل الشراء.',
          ].map((line) => (
            <AppText key={line} variant="caption" color={BrandColors.textSecondary}>
              {`• ${line}`}
            </AppText>
          ))}
        </View>
      </NoticeCard>
    </AssistantFrame>
  );
}

function Results({
  estimate,
  inputs,
}: {
  estimate: ReturnType<typeof estimateSystem>;
  inputs: AssumptionInputs;
}) {
  const { peakSunHours, lossesPercent, nightPercent, panelWatts } = inputs;
  const depthPercent = BATTERY_DEPTH_OF_DISCHARGE[inputs.batteryType] * 100;
  const batteryTypeName = inputs.batteryType === 'lithium' ? 'ليثيوم' : 'جل/رصاص';
  const needsBattery = estimate.batteryUsableWh > 0;
  const voltageTooLow =
    (inputs.batteryVoltage === 12 && estimate.inverterSuggestedW > 1500) ||
    (inputs.batteryVoltage === 24 && estimate.inverterSuggestedW > 5000);

  return (
    <View style={styles.results}>
      <ResultCard
        icon={{ ios: 'bolt.fill', android: 'bolt' }}
        title="1. الاستهلاك اليومي (طاقة)"
        value={`${formatNumber(estimate.dailyEnergyWh)} Wh`}
        detail={`≈ ${formatNumber(estimate.dailyEnergyWh / 1000, 1)} kWh يومياً · أقصى حمل لحظي ${formatNumber(estimate.peakLoadW)} W`}
        formula="مجموع (القدرة W × العدد × ساعات التشغيل) لكل جهاز. أقصى حمل لحظي يفترض تشغيل كل الأجهزة في نفس الوقت."
      />

      <ResultCard
        icon={{ ios: 'sun.max.fill', android: 'solar_power' }}
        title="2. حجم الألواح الشمسية (قدرة)"
        value={`${formatNumber(estimate.requiredArrayW)} W`}
        detail={`عدد الألواح ≈ ${estimate.panelCount} (كل لوح ${formatNumber(Number(panelWatts))}W) = ${formatNumber(estimate.installedArrayW)} W`}
        formula={`الاستهلاك اليومي ÷ (${peakSunHours} ساعات شمس فعالة × ${formatNumber(100 - Number(lossesPercent))}% بعد فقد ${lossesPercent}%).`}>
        <CategoryLinks categoryIds={['panels']} />
      </ResultCard>

      <ResultCard
        icon={{ ios: 'battery.100', android: 'battery_full' }}
        title="3. سعة البطارية (تخزين)"
        value={needsBattery ? `${formatNumber(estimate.batteryNominalWh)} Wh` : 'لا حاجة لبطارية'}
        detail={
          needsBattery
            ? `≈ ${formatNumber(estimate.batteryAh)} Ah على ${inputs.batteryVoltage}V · منها ${formatNumber(estimate.batteryUsableWh)} Wh قابلة للاستخدام`
            : 'حسب افتراضك أن كل الاستهلاك يتم وقت الشمس'
        }
        formula={
          needsBattery
            ? `الاستهلاك بدون شمس (${nightPercent}% من اليومي) ÷ عمق تفريغ ${batteryTypeName} ${depthPercent}%. الأمبير ساعة = Wh ÷ جهد البطاريات. تغطي ليلة واحدة فقط دون أيام احتياط.`
            : 'غيّر «الاستهلاك بدون شمس» إذا كنت تحتاج كهرباء ليلاً.'
        }>
        {needsBattery && <CategoryLinks categoryIds={['batteries']} />}
      </ResultCard>

      <ResultCard
        icon={{ ios: 'bolt.horizontal.fill', android: 'electrical_services' }}
        title="4. قدرة الإنفرتر (قدرة)"
        value={`${formatNumber(estimate.inverterSuggestedW)} W`}
        detail={`الحد الأدنى المحسوب ${formatNumber(estimate.inverterMinW)} W`}
        formula="أقصى حمل لحظي × 1.25 هامش أمان، مقرّباً لأقرب قدرة شائعة.">
        {estimate.hasMotorLoads && (
          <NoticeCard>
            {`بعض أجهزتك فيها محركات أو ضواغط قد تسحب حتى ${MOTOR_SURGE_FACTOR} أضعاف قدرتها عند التشغيل. اختر إنفرتر يتحمل قمة لحظية (Surge) لا تقل عن نحو ${formatNumber(estimate.surgeLoadW)} W.`}
          </NoticeCard>
        )}
        {voltageTooLow && (
          <NoticeCard tone="warning">
            {`جهد ${inputs.batteryVoltage}V منخفض لنظام بهذا الحجم، ويعني تياراً عالياً وكوابل سميكة. ناقش مع الفني جهداً أعلى.`}
          </NoticeCard>
        )}
        <CategoryLinks categoryIds={['inverters']} />
      </ResultCard>

      <View style={styles.next}>
        <AppText variant="bodyBold">الخطوة التالية</AppText>
        <AppText variant="caption" color={BrandColors.textSecondary}>
          راجع هذه الأرقام مع فني تركيب، أو تصفح الأنظمة المتكاملة.
        </AppText>
        <CategoryLinks categoryIds={['systems', 'installation']} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two + Spacing.one,
  },
  chips: {
    flexDirection: rowRTL,
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  assumptions: {
    gap: Spacing.two + Spacing.one,
    padding: Spacing.three,
    borderRadius: Radius.md,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  fieldRow: {
    flexDirection: rowRTL,
    gap: Spacing.two + Spacing.one,
  },
  results: {
    gap: Spacing.two + Spacing.one,
  },
  next: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.md,
    backgroundColor: BrandColors.yellowSoft,
  },
  disclaimer: {
    gap: Spacing.one,
  },
});
