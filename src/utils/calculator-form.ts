import {
  DEFAULT_ASSUMPTIONS,
  parseNumberInput,
  type ApplianceLoad,
  type SolarAssumptions,
} from '@/utils/solar-calculator';

/**
 * Turns the calculator's text inputs into numbers for `estimateSystem`, with an
 * Arabic message for every value that is missing or out of range.
 */

export type ApplianceEntry = {
  key: string;
  name: string;
  watts: string;
  quantity: string;
  hours: string;
  hasMotor?: boolean;
};

export type BatteryType = 'lithium' | 'leadAcid';

export const BATTERY_DEPTH_OF_DISCHARGE: Record<BatteryType, number> = {
  lithium: 0.8,
  leadAcid: 0.5,
};

export type AssumptionInputs = {
  peakSunHours: string;
  lossesPercent: string;
  nightPercent: string;
  panelWatts: string;
  batteryType: BatteryType;
  batteryVoltage: 12 | 24 | 48;
};

export const DEFAULT_ASSUMPTION_INPUTS: AssumptionInputs = {
  peakSunHours: String(DEFAULT_ASSUMPTIONS.peakSunHours),
  lossesPercent: String(DEFAULT_ASSUMPTIONS.systemLosses * 100),
  nightPercent: String(DEFAULT_ASSUMPTIONS.nightShare * 100),
  panelWatts: String(DEFAULT_ASSUMPTIONS.panelWatts),
  batteryType: 'lithium',
  batteryVoltage: 24,
};

type Range = { min: number; max: number; integer?: boolean; message: string };

export const APPLIANCE_RANGES = {
  watts: { min: 1, max: 20000, message: 'القدرة بين 1 و 20000 واط' },
  quantity: { min: 1, max: 100, integer: true, message: 'العدد رقم صحيح بين 1 و 100' },
  hours: { min: 0.1, max: 24, message: 'الساعات بين 0.1 و 24 يومياً' },
} satisfies Record<string, Range>;

export const ASSUMPTION_RANGES = {
  peakSunHours: { min: 1, max: 10, message: 'ساعات الشمس الفعالة بين 1 و 10' },
  lossesPercent: { min: 0, max: 60, message: 'نسبة الفقد بين 0 و 60%' },
  nightPercent: { min: 0, max: 100, message: 'الاستهلاك الليلي بين 0 و 100%' },
  panelWatts: { min: 50, max: 1000, message: 'قدرة اللوح بين 50 و 1000 واط' },
} satisfies Record<string, Range>;

/** The number in `text` if it is present and within `range`, otherwise undefined. */
export function readInRange(text: string, range: Range): number | undefined {
  const value = parseNumberInput(text);
  if (value === undefined || value < range.min || value > range.max) return undefined;
  if (range.integer && !Number.isInteger(value)) return undefined;
  return value;
}

export type ApplianceField = keyof typeof APPLIANCE_RANGES;
export type AssumptionField = keyof typeof ASSUMPTION_RANGES;

export type CalculatorFormResult = {
  /** Invalid fields per appliance key. */
  applianceErrors: Record<string, ApplianceField[]>;
  assumptionErrors: AssumptionField[];
  /** Present only when every field is valid. */
  loads?: ApplianceLoad[];
  assumptions?: SolarAssumptions;
};

/** The appliance's invalid fields, or its load in numbers when every field is valid. */
export function readAppliance(
  appliance: ApplianceEntry,
): { load: ApplianceLoad; invalid?: undefined } | { load?: undefined; invalid: ApplianceField[] } {
  const watts = readInRange(appliance.watts, APPLIANCE_RANGES.watts);
  const quantity = readInRange(appliance.quantity, APPLIANCE_RANGES.quantity);
  const hours = readInRange(appliance.hours, APPLIANCE_RANGES.hours);

  if (watts === undefined || quantity === undefined || hours === undefined) {
    const invalid: ApplianceField[] = [];
    if (watts === undefined) invalid.push('watts');
    if (quantity === undefined) invalid.push('quantity');
    if (hours === undefined) invalid.push('hours');
    return { invalid };
  }
  return { load: { watts, quantity, hoursPerDay: hours, hasMotor: appliance.hasMotor } };
}

export function validateCalculatorForm(
  appliances: ApplianceEntry[],
  inputs: AssumptionInputs,
): CalculatorFormResult {
  const applianceErrors: Record<string, ApplianceField[]> = {};
  const loads: ApplianceLoad[] = [];

  for (const appliance of appliances) {
    const result = readAppliance(appliance);
    if (result.load) {
      loads.push(result.load);
    } else {
      applianceErrors[appliance.key] = result.invalid;
    }
  }

  const peakSunHours = readInRange(inputs.peakSunHours, ASSUMPTION_RANGES.peakSunHours);
  const lossesPercent = readInRange(inputs.lossesPercent, ASSUMPTION_RANGES.lossesPercent);
  const nightPercent = readInRange(inputs.nightPercent, ASSUMPTION_RANGES.nightPercent);
  const panelWatts = readInRange(inputs.panelWatts, ASSUMPTION_RANGES.panelWatts);

  const assumptionErrors: AssumptionField[] = [];
  if (peakSunHours === undefined) assumptionErrors.push('peakSunHours');
  if (lossesPercent === undefined) assumptionErrors.push('lossesPercent');
  if (nightPercent === undefined) assumptionErrors.push('nightPercent');
  if (panelWatts === undefined) assumptionErrors.push('panelWatts');

  if (
    Object.keys(applianceErrors).length > 0 ||
    peakSunHours === undefined ||
    lossesPercent === undefined ||
    nightPercent === undefined ||
    panelWatts === undefined
  ) {
    return { applianceErrors, assumptionErrors };
  }

  return {
    applianceErrors,
    assumptionErrors,
    loads,
    assumptions: {
      ...DEFAULT_ASSUMPTIONS,
      peakSunHours,
      systemLosses: lossesPercent / 100,
      nightShare: nightPercent / 100,
      panelWatts,
      depthOfDischarge: BATTERY_DEPTH_OF_DISCHARGE[inputs.batteryType],
      batteryVoltage: inputs.batteryVoltage,
    },
  };
}

/** Rounds and groups digits: 12345.6 → "12,346". */
export function formatNumber(value: number, fractionDigits = 0): string {
  const fixed = value.toFixed(fractionDigits);
  const [whole, fraction] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction ? `${grouped}.${fraction}` : grouped;
}
