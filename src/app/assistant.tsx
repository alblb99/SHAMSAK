import { ComingSoon } from '@/components/coming-soon';

export default function AssistantScreen() {
  return (
    <ComingSoon
      title="المساعد الذكي"
      description="مستشارك الذكي سيساعدك في حساب احتياجك من الطاقة واختيار النظام المناسب."
      icon={{ ios: 'sparkles', android: 'auto_awesome' }}
    />
  );
}
