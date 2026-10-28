import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/assistant/notice-card';
import { AppText } from '@/components/ui/app-text';
import { FormField } from '@/components/ui/form-field';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SheetScreen } from '@/components/ui/sheet-screen';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { ROLE_LABELS, useAuth } from '@/providers/auth';
import { hasErrors, validateProfile, type FieldErrors } from '@/utils/auth-validation';
import { rowRTL } from '@/utils/rtl';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/more');
}

/** Edit the signed-in user's name and phone. Only reachable while signed in. */
export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { session, profile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [errors, setErrors] = useState<FieldErrors<'fullName' | 'phone'>>({});
  const [message, setMessage] = useState<{ tone: 'info' | 'warning'; text: string }>();
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const nextErrors = validateProfile({ fullName, phone });
    setErrors(nextErrors);
    setMessage(undefined);
    if (hasErrors(nextErrors)) return;

    setIsSaving(true);
    const result = await updateProfile({ fullName, phone });
    setIsSaving(false);
    setMessage(result.error ? { tone: 'warning', text: result.error } : { tone: 'info', text: 'تم حفظ بياناتك.' });
  };

  return (
    <SheetScreen title="بيانات الحساب" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
      <View style={styles.summary}>
        <Row label="البريد الإلكتروني" value={session?.user.email ?? '—'} />
        <Row label="نوع الحساب" value={profile ? ROLE_LABELS[profile.role] : '—'} />
      </View>

      <View style={styles.form}>
        <FormField
          label="الاسم"
          value={fullName}
          onChangeText={setFullName}
          error={errors.fullName}
          autoComplete="name"
          textContentType="name"
          maxLength={120}
        />
        <FormField
          label="رقم الهاتف (اختياري)"
          value={phone}
          onChangeText={setPhone}
          error={errors.phone}
          ltr
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          placeholder="+249"
          maxLength={30}
        />
      </View>

      {message && <NoticeCard tone={message.tone}>{message.text}</NoticeCard>}

      <PrimaryButton
        label={isSaving ? 'جارٍ الحفظ…' : 'حفظ'}
        tone="yellow"
        size="large"
        fullWidth
        showArrow={false}
        disabled={isSaving}
        onPress={save}
      />

      <AppText variant="caption" color={BrandColors.textMuted}>
        نوع الحساب يحدده فريق شمسك: يصبح «تاجر» بعد الموافقة على متجرك، و«مندوب» بتعيين من الإدارة فقط.
      </AppText>
    </SheetScreen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption" color={BrandColors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="captionBold" numberOfLines={1} style={styles.rowValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.md,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  row: {
    flexDirection: rowRTL,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingVertical: Spacing.two + Spacing.one,
  },
  rowValue: {
    flexShrink: 1,
  },
  form: {
    gap: Spacing.three,
  },
});
