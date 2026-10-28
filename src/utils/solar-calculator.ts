/**
 * Rough off-grid solar sizing for the assistant's calculator. Every number here is
 * an estimate built on the assumptions passed in. It is a starting point for a
 * conversation with an installer, not an engineering design.
 *
 * Units: W = power (how much at once), Wh = energy (power × hours),
 * Ah = battery charge at a given voltage (Wh ÷ V).
 */

export type ApplianceLoad = {
  /** Rated power of one unit, in W. */
  watts: number;
  quantity: number;
  /** Average hours the appliance actually runs per day. */
  hoursPerDay: number;
  /** Motors and compressors draw several times their rated power for a moment when they start. */
  hasMotor?: boolean;
};

export type SolarAssumptions = {
  /** Equivalent hours of full sun per day at the site (kWh/m²/day). */
  peakSunHours: number;
  /** Share of PV energy lost to heat, dust, wiring, charging and the inverter (0–1). */
  systemLosses: number;
  /** Share of the battery's rated capacity that is used each day (0–1). */
  depthOfDischarge: number;
  /** Share of daily energy used when there is no sun, which the battery has to supply (0–1). */
  nightShare: number;
  /** Rated power of one solar panel, in W. */
  panelWatts: number;
  /** Battery bank voltage, in V. */
  batteryVoltage: number;
  /** Headroom on top of the peak load when choosing the inverter. */
  inverterSafetyFactor: number;
};

export const DEFAULT_ASSUMPTIONS: SolarAssumptions = {
  peakSunHours: 6,
  systemLosses: 0.25,
  depthOfDischarge: 0.8,
  nightShare: 0.5,
  panelWatts: 550,
  batteryVoltage: 24,
  inverterSafetyFactor: 1.25,
};

/** How many times its rated power a motor appliance may draw while starting. */
export const MOTOR_SURGE_FACTOR = 3;

/** Common inverter ratings, in W. The estimate is rounded up to the next one. */
const INVERTER_SIZES = [500, 1000, 1500, 2000, 3000, 3500, 4000, 5000, 6000, 8000, 10000, 12000];

export type SolarEstimate = {
  /** Energy used per day, in Wh. */
  dailyEnergyWh: number;
  /** Power if every appliance runs at once, in W. */
  peakLoadW: number;
  /** Solar array needed to refill the daily energy after losses, in W. */
  requiredArrayW: number;
  panelCount: number;
  /** panelCount × panelWatts, in W. */
  installedArrayW: number;
  /** Energy the battery has to deliver each night, in Wh. */
  batteryUsableWh: number;
  /** Rated battery capacity so that usable energy stays within the depth of discharge, in Wh. */
  batteryNominalWh: number;
  /** The same capacity in Ah at the chosen voltage. */
  batteryAh: number;
  /** Peak load plus headroom, in W. */
  inverterMinW: number;
  /** inverterMinW rounded up to a common rating, in W. */
  inverterSuggestedW: number;
  /**
   * Momentary load if the largest motor starts while everything else runs, in W.
   * Equals the peak load when there are no motor appliances.
   */
  surgeLoadW: number;
  hasMotorLoads: boolean;
};

export function dailyEnergyWh(loads: ApplianceLoad[]): number {
  return loads.reduce((sum, load) => sum + load.watts * load.quantity * load.hoursPerDay, 0);
}

export function peakLoadW(loads: ApplianceLoad[]): number {
  return loads.reduce((sum, load) => sum + load.watts * load.quantity, 0);
}

/** PV array power that replaces `energyWh` per day after losses. */
export function requiredArrayW(energyWh: number, assumptions: SolarAssumptions): number {
  const usefulHours = assumptions.peakSunHours * (1 - assumptions.systemLosses);
  return usefulHours > 0 ? energyWh / usefulHours : 0;
}

export function batterySize(energyWh: number, assumptions: SolarAssumptions) {
  const usableWh = energyWh * assumptions.nightShare;
  const nominalWh = assumptions.depthOfDischarge > 0 ? usableWh / assumptions.depthOfDischarge : 0;
  const ah = assumptions.batteryVoltage > 0 ? nominalWh / assumptions.batteryVoltage : 0;
  return { usableWh, nominalWh, ah };
}

export function inverterSize(peakW: number, assumptions: SolarAssumptions) {
  const minW = peakW * assumptions.inverterSafetyFactor;
  const suggestedW = INVERTER_SIZES.find((size) => size >= minW) ?? Math.ceil(minW / 1000) * 1000;
  return { minW, suggestedW };
}

export function estimateSystem(loads: ApplianceLoad[], assumptions: SolarAssumptions): SolarEstimate {
  const energy = dailyEnergyWh(loads);
  const peak = peakLoadW(loads);
  const arrayW = requiredArrayW(energy, assumptions);
  const panelCount = assumptions.panelWatts > 0 ? Math.ceil(arrayW / assumptions.panelWatts) : 0;
  const battery = batterySize(energy, assumptions);
  const inverter = inverterSize(peak, assumptions);
  const motorLoads = loads.filter((load) => load.hasMotor && load.quantity > 0);
  const largestMotorW = motorLoads.reduce((max, load) => Math.max(max, load.watts), 0);

  return {
    dailyEnergyWh: energy,
    peakLoadW: peak,
    requiredArrayW: arrayW,
    panelCount,
    installedArrayW: panelCount * assumptions.panelWatts,
    batteryUsableWh: battery.usableWh,
    batteryNominalWh: battery.nominalWh,
    batteryAh: battery.ah,
    inverterMinW: inverter.minW,
    inverterSuggestedW: inverter.suggestedW,
    surgeLoadW: peak + largestMotorW * (MOTOR_SURGE_FACTOR - 1),
    hasMotorLoads: motorLoads.length > 0,
  };
}

/**
 * Reads a number typed in Arabic or English digits ("١٢٫٥", "12,5", "12.5").
 * Returns undefined for empty or non-numeric text.
 */
export function parseNumberInput(text: string): number | undefined {
  const normalized = text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٫,،]/g, '.');
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(normalized)) return undefined;
  return Number(normalized);
}
