import type { IconName } from '@/components/ui/icon';

/**
 * Typical appliances for the calculator. Wattages and hours are common starting
 * values only; real ratings differ by model, so every value stays editable.
 */
export type AppliancePreset = {
  id: string;
  name: string;
  /** Typical rated power of one unit, in W. */
  watts: number;
  /** Typical hours per day. For fridges this is compressor running time, not hours plugged in. */
  hoursPerDay: number;
  hasMotor?: boolean;
  icon: IconName;
};

export const APPLIANCE_PRESETS: AppliancePreset[] = [
  { id: 'led', name: 'لمبة LED', watts: 10, hoursPerDay: 6, icon: { ios: 'lightbulb.fill', android: 'lightbulb' } },
  { id: 'fan', name: 'مروحة', watts: 75, hoursPerDay: 10, hasMotor: true, icon: { ios: 'fan.fill', android: 'mode_fan' } },
  { id: 'fridge', name: 'ثلاجة', watts: 150, hoursPerDay: 10, hasMotor: true, icon: { ios: 'refrigerator.fill', android: 'kitchen' } },
  { id: 'freezer', name: 'فريزر', watts: 200, hoursPerDay: 10, hasMotor: true, icon: { ios: 'snowflake', android: 'ac_unit' } },
  { id: 'tv', name: 'تلفزيون', watts: 100, hoursPerDay: 5, icon: { ios: 'tv.fill', android: 'tv' } },
  { id: 'router', name: 'راوتر إنترنت', watts: 10, hoursPerDay: 24, icon: { ios: 'wifi', android: 'wifi' } },
  { id: 'phone', name: 'شاحن جوال', watts: 10, hoursPerDay: 3, icon: { ios: 'iphone', android: 'smartphone' } },
  { id: 'laptop', name: 'لابتوب', watts: 60, hoursPerDay: 5, icon: { ios: 'laptopcomputer', android: 'laptop' } },
  { id: 'air-cooler', name: 'مبرّد هواء (كولر)', watts: 200, hoursPerDay: 10, hasMotor: true, icon: { ios: 'wind', android: 'air' } },
  { id: 'ac', name: 'مكيف سبليت 1 طن', watts: 1200, hoursPerDay: 8, hasMotor: true, icon: { ios: 'air.conditioner.horizontal.fill', android: 'mode_cool' } },
  { id: 'pump', name: 'مضخة مياه', watts: 750, hoursPerDay: 2, hasMotor: true, icon: { ios: 'drop.fill', android: 'water_drop' } },
  { id: 'washer', name: 'غسالة', watts: 500, hoursPerDay: 1, hasMotor: true, icon: { ios: 'washer.fill', android: 'local_laundry_service' } },
  { id: 'iron', name: 'مكواة', watts: 1000, hoursPerDay: 0.5, icon: { ios: 'flame.fill', android: 'iron' } },
];

export const CUSTOM_APPLIANCE_ICON: IconName = { ios: 'powerplug.fill', android: 'power' };
