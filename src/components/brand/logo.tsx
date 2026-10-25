import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { BrandColors } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

/** Brand lockup from the approved design: yellow wordmark beside the yellow Shamsak emblem. */
export function Logo() {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="header"
      accessibilityLabel="شمسك Shamsak">
      <View style={styles.wordmark}>
        <AppText variant="display" color={BrandColors.yellow} style={styles.arabicName}>
          شمسك
        </AppText>
        <AppText variant="bodyBold" color={BrandColors.yellow} style={styles.englishName}>
          Shamsak
        </AppText>
      </View>
      <Image
        source={require('@/assets/images/brand/shamsak-mark-yellow.png')}
        style={styles.emblem}
        contentFit="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.one,
  },
  wordmark: {
    alignItems: alignStartRTL,
  },
  // Tajawal draws the dots of "ش" above the usual ascender, so the line needs extra
  // height or iOS clips the top of the word.
  arabicName: {
    fontSize: 26,
    lineHeight: 40,
    marginBottom: -Spacing.two,
  },
  englishName: {
    fontSize: 15,
    lineHeight: 21,
  },
  emblem: {
    width: 50,
    height: 50,
  },
});
