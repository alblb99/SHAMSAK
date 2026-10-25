import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { BrandColors, Fonts, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { inputAlignRTL, rowRTL } from '@/utils/rtl';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** `elevated`: white with a shadow (home, on the photo). `filled`: flat light gray (inside white screens). */
  variant?: 'elevated' | 'filled';
  /** Show a clear (×) button while there is text. */
  clearable?: boolean;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'ابحث عن منتج، تاجر أو خدمة...',
  variant = 'elevated',
  clearable = false,
}: SearchBarProps) {
  return (
    <View style={[styles.container, styles[variant]]}>
      <Icon
        name={{ ios: 'magnifyingglass', android: 'search' }}
        size={22}
        color={BrandColors.navyLight}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={BrandColors.textMuted}
        returnKeyType="search"
        accessibilityLabel="البحث"
        style={styles.input}
      />
      {clearable && value.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="مسح البحث"
          hitSlop={8}
          onPress={() => onChangeText('')}>
          <Icon
            name={{ ios: 'xmark.circle.fill', android: 'cancel' }}
            size={20}
            color={BrandColors.textMuted}
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two,
    height: 52,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.lg,
  },
  elevated: {
    backgroundColor: BrandColors.white,
    boxShadow: Shadows.card,
  },
  filled: {
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  input: {
    flex: 1,
    height: '100%',
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: BrandColors.navy,
    textAlign: inputAlignRTL,
    writingDirection: 'rtl',
  },
});
