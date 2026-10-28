import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { BrandColors, Fonts, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { rowRTL } from '@/utils/rtl';

type NumberFieldProps = {
  label: string;
  /** Unit shown inside the box, e.g. W, Wh, %. */
  unit?: string;
  value: string;
  onChangeText: (text: string) => void;
  invalid?: boolean;
  /** Spoken label; defaults to the visible label and unit. */
  accessibilityLabel?: string;
};

/** Small labeled numeric input. Accepts Arabic or English digits (parsed by `parseNumberInput`). */
export function NumberField({ label, unit, value, onChangeText, invalid, accessibilityLabel }: NumberFieldProps) {
  return (
    <View style={styles.field}>
      <AppText variant="label" color={BrandColors.textSecondary} numberOfLines={1}>
        {label}
      </AppText>
      <View style={[styles.box, invalid && styles.invalid]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType="decimal-pad"
          inputMode="decimal"
          returnKeyType="done"
          selectTextOnFocus
          accessibilityLabel={accessibilityLabel ?? (unit ? `${label} (${unit})` : label)}
          accessibilityHint={invalid ? 'القيمة غير صحيحة' : undefined}
          style={styles.input}
        />
        {unit && (
          <AppText variant="captionBold" color={BrandColors.textMuted}>
            {unit}
          </AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.one,
  },
  box: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.one,
    height: 44,
    paddingHorizontal: Spacing.two,
    borderRadius: Radius.sm,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  invalid: {
    borderColor: BrandColors.danger,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    padding: 0,
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: BrandColors.navy,
    textAlign: 'center',
  },
});
