import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { BrandColors } from '@/constants/brand';

type SymbolName = Extract<SymbolViewProps['name'], { android?: unknown }>;

/** SF Symbol name for iOS and Material Symbol name for Android (also used on web). */
export type IconName = {
  ios: Extract<SymbolViewProps['name'], string>;
  android: NonNullable<SymbolName['android']>;
};

type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorValue;
};

export function Icon({ name, size = 22, color = BrandColors.navy }: IconProps) {
  return (
    <SymbolView
      name={{ ios: name.ios, android: name.android, web: name.android }}
      size={size}
      tintColor={color}
    />
  );
}
