import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryLinks } from '@/components/assistant/category-links';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import type { Faq } from '@/data/assistant/faqs';
import { rowRTL } from '@/utils/rtl';

type FaqItemProps = {
  faq: Faq;
  expanded: boolean;
  onToggle: () => void;
};

/** One question that opens to show its answer and a link to the related category. */
export function FaqItem({ faq, expanded, onToggle }: FaqItemProps) {
  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={({ pressed }) => [styles.question, pressed && styles.pressed]}>
        <AppText variant="bodyBold" style={styles.questionText}>
          {faq.question}
        </AppText>
        <Icon
          name={
            expanded
              ? { ios: 'chevron.up', android: 'keyboard_arrow_up' }
              : { ios: 'chevron.down', android: 'keyboard_arrow_down' }
          }
          size={18}
          color={BrandColors.textSecondary}
        />
      </Pressable>

      {expanded && (
        <View style={styles.answer}>
          <AppText variant="body" color={BrandColors.textSecondary}>
            {faq.answer}
          </AppText>
          {faq.categoryId && <CategoryLinks categoryIds={[faq.categoryId]} />}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.md,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  cardExpanded: {
    backgroundColor: BrandColors.white,
    borderColor: BrandColors.yellow,
  },
  question: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  questionText: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  answer: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
  },
});
