import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { NumberField } from '@/components/assistant/number-field';
import { AppText } from '@/components/ui/app-text';
import { Icon, type IconName } from '@/components/ui/icon';
import { BrandColors, Fonts, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import {
  APPLIANCE_RANGES,
  formatNumber,
  type ApplianceEntry,
  type ApplianceField,
} from '@/utils/calculator-form';
import { inputAlignRTL, rowRTL } from '@/utils/rtl';

type ApplianceRowProps = {
  appliance: ApplianceEntry;
  icon: IconName;
  /** Custom appliances get an editable name. */
  editableName?: boolean;
  invalidFields?: ApplianceField[];
  /** Daily energy of this row in Wh, when its values are valid. */
  dailyWh?: number;
  onChange: (changes: Partial<ApplianceEntry>) => void;
  onRemove: () => void;
};

/** One appliance in the calculator: name, power, count and daily hours. */
export function ApplianceRow({
  appliance,
  icon,
  editableName,
  invalidFields = [],
  dailyWh,
  onChange,
  onRemove,
}: ApplianceRowProps) {
  const isInvalid = (field: ApplianceField) => invalidFields.includes(field);

  return (
    <View style={[styles.card, invalidFields.length > 0 && styles.cardInvalid]}>
      <View style={styles.header}>
        <Icon name={icon} size={20} color={BrandColors.navyLight} />
        {editableName ? (
          <TextInput
            value={appliance.name}
            onChangeText={(name) => onChange({ name })}
            placeholder="اسم الجهاز"
            placeholderTextColor={BrandColors.textMuted}
            accessibilityLabel="اسم الجهاز"
            maxLength={40}
            style={styles.nameInput}
          />
        ) : (
          <AppText variant="bodyBold" style={styles.name} numberOfLines={1}>
            {appliance.name}
          </AppText>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`حذف ${appliance.name || 'الجهاز'}`}
          hitSlop={8}
          onPress={onRemove}
          style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
          <Icon name={{ ios: 'trash', android: 'delete' }} size={18} color={BrandColors.danger} />
        </Pressable>
      </View>

      <View style={styles.fields}>
        <NumberField
          label="القدرة"
          unit="W"
          value={appliance.watts}
          onChangeText={(watts) => onChange({ watts })}
          invalid={isInvalid('watts')}
          accessibilityLabel={`قدرة ${appliance.name} بالواط`}
        />
        <NumberField
          label="العدد"
          value={appliance.quantity}
          onChangeText={(quantity) => onChange({ quantity })}
          invalid={isInvalid('quantity')}
          accessibilityLabel={`عدد ${appliance.name}`}
        />
        <NumberField
          label="ساعات/يوم"
          unit="h"
          value={appliance.hours}
          onChangeText={(hours) => onChange({ hours })}
          invalid={isInvalid('hours')}
          accessibilityLabel={`ساعات تشغيل ${appliance.name} يومياً`}
        />
      </View>

      {invalidFields.length > 0 ? (
        invalidFields.map((field) => (
          <AppText key={field} variant="caption" color={BrandColors.danger}>
            {APPLIANCE_RANGES[field].message}
          </AppText>
        ))
      ) : (
        dailyWh !== undefined && (
          <AppText variant="caption" color={BrandColors.textSecondary}>
            {`الاستهلاك: ${formatNumber(dailyWh)} Wh يومياً`}
            {appliance.hasMotor ? ' · فيه محرك (تيار بدء عالٍ)' : ''}
          </AppText>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.two + Spacing.one,
    padding: Spacing.three,
    borderRadius: Radius.md,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  cardInvalid: {
    borderColor: BrandColors.danger,
  },
  header: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two,
  },
  name: {
    flex: 1,
  },
  nameInput: {
    flex: 1,
    height: 36,
    paddingHorizontal: Spacing.two,
    borderRadius: Radius.sm,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: BrandColors.navy,
    textAlign: inputAlignRTL,
    writingDirection: 'rtl',
  },
  remove: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  fields: {
    flexDirection: rowRTL,
    gap: Spacing.two,
  },
});
