import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Fonts, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { inputAlignRTL, rowRTL } from '@/utils/rtl';

type FormFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  /** Hides the text and shows an eye button to reveal it (passwords). */
  secret?: boolean;
  /** Left-to-right input for emails, phone numbers and passwords. */
  ltr?: boolean;
};

/** Labeled text input with an inline error, in the app's light-gray input style. */
export function FormField({ label, error, secret, ltr, ...inputProps }: FormFieldProps) {
  const [isHidden, setIsHidden] = useState(true);

  return (
    <View style={styles.field}>
      <AppText variant="captionBold" color={BrandColors.textSecondary}>
        {label}
      </AppText>
      <View style={[styles.box, !!error && styles.boxInvalid]}>
        <TextInput
          placeholderTextColor={BrandColors.textMuted}
          accessibilityLabel={label}
          accessibilityHint={error}
          secureTextEntry={secret && isHidden}
          autoCorrect={false}
          {...inputProps}
          style={[styles.input, ltr ? styles.inputLtr : styles.inputRtl]}
        />
        {secret && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isHidden ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور'}
            hitSlop={8}
            onPress={() => setIsHidden((value) => !value)}>
            <Icon
              name={isHidden ? { ios: 'eye', android: 'visibility' } : { ios: 'eye.slash', android: 'visibility_off' }}
              size={20}
              color={BrandColors.textMuted}
            />
          </Pressable>
        )}
      </View>
      {error && (
        <AppText variant="caption" color={BrandColors.danger}>
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.one,
  },
  box: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two,
    height: 50,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.md,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  boxInvalid: {
    borderColor: BrandColors.danger,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: BrandColors.navy,
  },
  inputRtl: {
    textAlign: inputAlignRTL,
    writingDirection: 'rtl',
  },
  inputLtr: {
    textAlign: 'left',
    writingDirection: 'ltr',
  },
});
