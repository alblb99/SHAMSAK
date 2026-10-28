import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, type ReactNode, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, MaxScreenWidth, Radius, ScreenGutter } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { rowRTL } from '@/utils/rtl';

type SheetScreenProps = {
  title: string;
  backLabel: string;
  onBack: () => void;
  children: ReactNode;
  scrollRef?: RefObject<ScrollViewInstance | null>;
  /** Extra space under the content, e.g. above the tab bar or the home indicator. */
  bottomInset?: number;
};

/**
 * Shared frame for the assistant and account screens, matching the Categories screen:
 * navy top, a white sheet with the title in the middle and the back arrow on the left.
 */
export function SheetScreen({
  title,
  backLabel,
  onBack,
  children,
  scrollRef,
  bottomInset = 0,
}: SheetScreenProps) {
  const insets = useSafeAreaInsets();

  // The top of this screen is navy, so use light status bar text while it is focused.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, []),
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.sheet}>
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <AppText variant="title" align="center" numberOfLines={1} style={styles.headerTitle}>
            {title}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            hitSlop={10}
            onPress={onBack}
            style={({ pressed }) => [styles.headerSide, pressed && styles.pressed]}>
            <Icon name={{ ios: 'chevron.left', android: 'chevron_left' }} size={28} color={BrandColors.navy} />
          </Pressable>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingBottom: Spacing.four + bottomInset }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}>
          <View style={styles.column}>{children}</View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BrandColors.navy,
  },
  sheet: {
    flex: 1,
    marginTop: Spacing.two,
    borderTopStartRadius: Radius.xl,
    borderTopEndRadius: Radius.xl,
    backgroundColor: BrandColors.white,
    overflow: 'hidden',
  },
  header: {
    flexDirection: rowRTL,
    alignItems: 'center',
    paddingHorizontal: ScreenGutter,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  headerSide: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    lineHeight: 34,
  },
  pressed: {
    opacity: 0.6,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: ScreenGutter,
    paddingTop: Spacing.two,
  },
  column: {
    width: '100%',
    maxWidth: MaxScreenWidth - ScreenGutter * 2,
    alignSelf: 'center',
    gap: Spacing.three,
  },
});
