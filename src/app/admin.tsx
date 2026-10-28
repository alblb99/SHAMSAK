import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionTile } from '@/components/assistant/action-tile';
import { NoticeCard } from '@/components/assistant/notice-card';
import { AppText } from '@/components/ui/app-text';
import { SheetScreen } from '@/components/ui/sheet-screen';
import { BrandColors } from '@/constants/brand';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/more');
}

/** Admin dashboard. Only reachable with the admin role (route guard + database checks). */
export default function AdminScreen() {
  const insets = useSafeAreaInsets();

  return (
    <SheetScreen title="لوحة الإدارة" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
      <AppText variant="body" color={BrandColors.textSecondary}>
        إدارة حسابات شمسك وأدوارها. كل عملية هنا تُسجّل في سجل المراجعة.
      </AppText>

      <ActionTile
        title="المستخدمون والأدوار"
        description="ابحث عن مستخدم وغيّر نوع حسابه"
        icon={{ ios: 'person.2.fill', android: 'group' }}
        onPress={() => router.push('/admin/users')}
      />
      <ActionTile
        title="إضافة مندوب"
        description="أنشئ حساب مندوب جاهزاً بكلمة مرور مؤقتة"
        icon={{ ios: 'person.badge.plus', android: 'person_add' }}
        onPress={() => router.push('/admin/new-rep')}
      />

      <NoticeCard title="قريباً">
        مراجعة المتاجر والمنتجات وتعيين المندوبين للمتاجر، مع إضافة تسجيل المتاجر.
      </NoticeCard>
    </SheetScreen>
  );
}
