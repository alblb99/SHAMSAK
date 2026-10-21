import { StyleSheet, Text, type ColorValue, type TextProps } from 'react-native';

import { BrandColors, Fonts } from '@/constants/brand';
import { textAlignRTL } from '@/utils/rtl';

export type AppTextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodyBold'
  | 'caption'
  | 'captionBold'
  | 'label';

export type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  color?: ColorValue;
  align?: 'start' | 'center';
};

/** Arabic-first text in Tajawal: right-aligned by default, with line heights tuned for Arabic script. */
export function AppText({
  variant = 'body',
  color = BrandColors.navy,
  align = 'start',
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[
        styles.base,
        styles[variant],
        { color, textAlign: align === 'center' ? 'center' : textAlignRTL },
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    writingDirection: 'rtl',
  },
  display: {
    fontFamily: Fonts.extraBold,
    fontSize: 26,
    lineHeight: 38,
  },
  title: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    lineHeight: 30,
  },
  heading: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    lineHeight: 27,
  },
  body: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 23,
  },
  bodyBold: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    lineHeight: 23,
  },
  caption: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  captionBold: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    lineHeight: 20,
  },
  label: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    lineHeight: 16,
  },
});
