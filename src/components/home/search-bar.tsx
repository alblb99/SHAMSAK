import { StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { BrandColors, Fonts, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { inputAlignRTL, rowRTL } from '@/utils/rtl';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SearchBar({ value, onChangeText }: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Icon
        name={{ ios: 'magnifyingglass', android: 'search' }}
        size={22}
        color={BrandColors.navyLight}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="ابحث عن منتج، تاجر أو خدمة..."
        placeholderTextColor={BrandColors.textMuted}
        returnKeyType="search"
        accessibilityLabel="البحث"
        style={styles.input}
      />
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
    backgroundColor: BrandColors.white,
    boxShadow: Shadows.card,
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
