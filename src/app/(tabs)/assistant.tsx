import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ActionTile } from '@/components/assistant/action-tile';
import { AssistantFrame } from '@/components/assistant/assistant-frame';
import { AssistantIntro } from '@/components/assistant/assistant-intro';
import { ChoiceChip } from '@/components/assistant/choice-chip';
import { EmptyState } from '@/components/assistant/empty-state';
import { FaqItem } from '@/components/assistant/faq-item';
import { NoticeCard } from '@/components/assistant/notice-card';
import { SearchBar } from '@/components/home/search-bar';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { BrandColors } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { FAQ_TOPICS, FAQS, POPULAR_FAQ_IDS, searchFaqs, type FaqTopicId } from '@/data/assistant/faqs';
import { rowRTL } from '@/utils/rtl';

const POPULAR_FAQS = POPULAR_FAQ_IDS.map((id) => FAQS.find((faq) => faq.id === id)).filter(
  (faq) => !!faq,
);

const openCalculator = () => router.push('/calculator');
const openGuide = () => router.push('/system-guide');

/**
 * مساعد شمسك, version 1. Everything runs on the device: searchable answers, a
 * sizing calculator and a guided system picker. No AI service or network is used.
 */
export default function AssistantScreen() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<FaqTopicId | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const isSearching = query.trim().length > 0;
  const topicFaqs = topic ? FAQS.filter((faq) => faq.topic === topic) : FAQS;
  const faqs = isSearching ? searchFaqs(query, topicFaqs) : topic ? topicFaqs : POPULAR_FAQS;
  const topicTitle = FAQ_TOPICS.find((item) => item.id === topic)?.title;
  const listTitle = isSearching
    ? `نتائج البحث (${faqs.length})`
    : (topicTitle ?? 'الأكثر سؤالاً');

  const changeQuery = (text: string) => {
    setQuery(text);
    setExpandedId(null);
  };
  const toggleTopic = (id: FaqTopicId) => {
    setTopic((current) => (current === id ? null : id));
    setExpandedId(null);
  };

  return (
    <AssistantFrame title="مساعد شمسك" backLabel="الرئيسية" onBack={() => router.navigate('/')}>
      <AssistantIntro />

      <View style={styles.tools}>
        <ActionTile
          title="حاسبة الطاقة الشمسية"
          description="قدّر الألواح والبطارية والإنفرتر من أجهزتك"
          icon={{ ios: 'function', android: 'calculate' }}
          onPress={openCalculator}
        />
        <ActionTile
          title="ساعدني أختار النظام"
          description="أجب عن 4 أسئلة لنقترح نوع النظام المناسب"
          icon={{ ios: 'checklist', android: 'checklist' }}
          onPress={openGuide}
        />
      </View>

      <View style={styles.section}>
        <AppText variant="heading">الأسئلة الشائعة</AppText>
        <SearchBar
          value={query}
          onChangeText={changeQuery}
          placeholder="اسأل عن البطاريات، الألواح، الإنفرتر..."
          variant="filled"
          clearable
        />
        <View style={styles.chips}>
          {FAQ_TOPICS.map((item) => (
            <ChoiceChip
              key={item.id}
              label={item.title}
              selected={topic === item.id}
              onPress={() => toggleTopic(item.id)}
            />
          ))}
        </View>
      </View>

      {faqs.length > 0 ? (
        <View style={styles.section}>
          <AppText variant="captionBold" color={BrandColors.textSecondary}>
            {listTitle}
          </AppText>
          {faqs.map((faq) => (
            <FaqItem
              key={faq.id}
              faq={faq}
              expanded={expandedId === faq.id}
              onToggle={() => setExpandedId((current) => (current === faq.id ? null : faq.id))}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          icon={{ ios: 'questionmark.bubble.fill', android: 'contact_support' }}
          title="لم نجد إجابة"
          description={
            topicTitle
              ? `لا توجد إجابة عن «${query.trim()}» في قسم ${topicTitle}. جرّب كل الأقسام أو كلمة أخرى.`
              : `لا توجد إجابة جاهزة عن «${query.trim()}» بعد. جرّب كلمة أبسط مثل «بطارية» أو «لوح»، أو استخدم الحاسبة.`
          }>
          {topicTitle && (
            <PrimaryButton
              label="ابحث في كل الأقسام"
              tone="yellow"
              fullWidth
              showArrow={false}
              onPress={() => setTopic(null)}
            />
          )}
          <PrimaryButton label="حاسبة الطاقة" tone="outline" fullWidth showArrow={false} onPress={openCalculator} />
        </EmptyState>
      )}

      <NoticeCard title="معلومات عامة وتقديرية">
        إجابات المساعد إرشادية ولا تغني عن معاينة فني مختص لموقعك قبل الشراء والتركيب.
      </NoticeCard>
    </AssistantFrame>
  );
}

const styles = StyleSheet.create({
  tools: {
    gap: Spacing.two + Spacing.one,
  },
  section: {
    gap: Spacing.two + Spacing.one,
  },
  chips: {
    flexDirection: rowRTL,
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
