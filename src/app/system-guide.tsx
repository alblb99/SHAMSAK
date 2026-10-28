import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AssistantFrame } from '@/components/assistant/assistant-frame';
import { CategoryLinks } from '@/components/assistant/category-links';
import { NoticeCard } from '@/components/assistant/notice-card';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import {
  GUIDE_STEPS,
  recommendSystem,
  type GuideAnswers,
  type GuideStep,
} from '@/data/assistant/system-guide';
import { rowRTL } from '@/utils/rtl';

function leaveGuide() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/assistant');
  }
}

function isComplete(answers: GuideAnswers): answers is Required<GuideAnswers> {
  return GUIDE_STEPS.every((step) => answers[step.id] !== undefined);
}

/** "Help me choose": four ready-made questions that lead to a general system type. */
export default function SystemGuideScreen() {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<GuideAnswers>({});

  const showingResult = stepIndex >= GUIDE_STEPS.length && isComplete(answers);
  const step = GUIDE_STEPS[Math.min(stepIndex, GUIDE_STEPS.length - 1)];

  const goToStep = (index: number) => {
    setStepIndex(index);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };
  const choose = (value: string) => {
    setAnswers((current) => ({ ...current, [step.id]: value }));
    goToStep(stepIndex + 1);
  };
  const previous = () => (stepIndex > 0 ? goToStep(stepIndex - 1) : leaveGuide());
  const restart = () => {
    setAnswers({});
    goToStep(0);
  };

  // Android back button: go to the previous question instead of leaving the guide.
  useFocusEffect(
    useCallback(() => {
      if (stepIndex === 0) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        setStepIndex((index) => index - 1);
        return true;
      });
      return () => subscription.remove();
    }, [stepIndex]),
  );

  return (
    <AssistantFrame
      title="ساعدني أختار النظام"
      backLabel={stepIndex > 0 ? 'السؤال السابق' : 'رجوع إلى المساعد'}
      onBack={previous}
      scrollRef={scrollRef}
      bottomInset={insets.bottom}>
      <Progress current={showingResult ? GUIDE_STEPS.length : stepIndex} />

      {showingResult ? (
        <Recommendation answers={answers} onRestart={restart} />
      ) : (
        <Question step={step} index={stepIndex} selected={answers[step.id]} onChoose={choose} />
      )}
    </AssistantFrame>
  );
}

function Progress({ current }: { current: number }) {
  const done = current >= GUIDE_STEPS.length;
  return (
    <View style={styles.progress}>
      <View style={styles.progressBars}>
        {GUIDE_STEPS.map((step, index) => (
          <View key={step.id} style={[styles.progressBar, index <= current - (done ? 1 : 0) && styles.progressDone]} />
        ))}
      </View>
      <AppText variant="captionBold" color={BrandColors.textSecondary}>
        {done ? 'النتيجة' : `السؤال ${current + 1} من ${GUIDE_STEPS.length}`}
      </AppText>
    </View>
  );
}

function Question({
  step,
  index,
  selected,
  onChoose,
}: {
  step: GuideStep;
  index: number;
  selected?: string;
  onChoose: (value: string) => void;
}) {
  return (
    <View style={styles.section}>
      <AppText variant="title">{step.question}</AppText>
      {index === 0 && (
        <AppText variant="caption" color={BrandColors.textSecondary}>
          اختر الإجابة الأقرب لحالتك. يمكنك الرجوع وتغيير أي إجابة.
        </AppText>
      )}
      {step.options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${option.label}، ${option.hint}`}
            onPress={() => onChoose(option.value)}
            style={({ pressed }) => [styles.option, isSelected && styles.optionSelected, pressed && styles.pressed]}>
            <View style={styles.optionText}>
              <AppText variant="bodyBold">{option.label}</AppText>
              <AppText variant="caption" color={BrandColors.textSecondary}>
                {option.hint}
              </AppText>
            </View>
            <Icon
              name={
                isSelected
                  ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
                  : { ios: 'chevron.left', android: 'chevron_left' }
              }
              size={22}
              color={isSelected ? BrandColors.success : BrandColors.textMuted}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function Recommendation({ answers, onRestart }: { answers: Required<GuideAnswers>; onRestart: () => void }) {
  const recommendation = recommendSystem(answers);

  return (
    <View style={styles.section}>
      <View style={styles.resultCard}>
        <AppText variant="caption" color="rgba(255, 255, 255, 0.85)">
          النظام الأقرب لاحتياجك
        </AppText>
        <AppText variant="title" color={BrandColors.white}>
          {recommendation.title}
        </AppText>
        <AppText variant="body" color="rgba(255, 255, 255, 0.9)">
          {recommendation.summary}
        </AppText>
      </View>

      <View style={styles.block}>
        <AppText variant="heading">المكونات المعتادة</AppText>
        {recommendation.components.map((component) => (
          <View key={component} style={styles.listRow}>
            <Icon name={{ ios: 'checkmark', android: 'check' }} size={16} color={BrandColors.success} />
            <AppText variant="body" style={styles.listText}>
              {component}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.block}>
        <AppText variant="heading">ملاحظات لحالتك</AppText>
        {recommendation.notes.map((note) => (
          <View key={note} style={styles.listRow}>
            <AppText variant="body" color={BrandColors.yellow}>
              •
            </AppText>
            <AppText variant="body" color={BrandColors.textSecondary} style={styles.listText}>
              {note}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.block}>
        <AppText variant="heading">تصفح التصنيفات المناسبة</AppText>
        <CategoryLinks categoryIds={recommendation.categories} />
      </View>

      <PrimaryButton
        label="احسب حجم النظام بالحاسبة"
        tone="yellow"
        size="large"
        fullWidth
        onPress={() => router.push('/calculator')}
      />
      <PrimaryButton label="ابدأ من جديد" tone="outline" fullWidth showArrow={false} onPress={onRestart} />

      <NoticeCard title="اقتراح عام">
        هذا اقتراح لنوع النظام بناءً على إجاباتك فقط، وليس عرض سعر أو تصميماً نهائياً. المقاسات والمنتجات المناسبة يحددها فني بعد معاينة موقعك.
      </NoticeCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: Spacing.two + Spacing.one,
  },
  progress: {
    gap: Spacing.two,
  },
  progressBars: {
    flexDirection: rowRTL,
    gap: Spacing.one,
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.border,
  },
  progressDone: {
    backgroundColor: BrandColors.yellow,
  },
  option: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.white,
    borderWidth: 1.5,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  optionSelected: {
    borderColor: BrandColors.yellow,
    backgroundColor: BrandColors.yellowSoft,
  },
  optionText: {
    flex: 1,
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.8,
  },
  resultCard: {
    gap: Spacing.one,
    padding: Spacing.four,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.navy,
    experimental_backgroundImage: `linear-gradient(135deg, ${BrandColors.navyLight}, ${BrandColors.navy})`,
    boxShadow: Shadows.raised,
  },
  block: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.md,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  listRow: {
    flexDirection: rowRTL,
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  listText: {
    flex: 1,
  },
});
