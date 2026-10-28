import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/assistant/empty-state';
import { NoticeCard } from '@/components/assistant/notice-card';
import { AppText } from '@/components/ui/app-text';
import { FormField } from '@/components/ui/form-field';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SheetScreen } from '@/components/ui/sheet-screen';
import { BrandColors } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/providers/auth';
import { hasErrors, MIN_PASSWORD_LENGTH, validateSignUp, type FieldErrors } from '@/utils/auth-validation';

type Field = 'fullName' | 'email' | 'password' | 'confirmPassword';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/more');
}

/** New customer account. Merchant and rep roles are granted later, never chosen here. */
export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string>();

  const submit = async () => {
    const nextErrors = validateSignUp({ fullName, email, password, confirmPassword });
    setErrors(nextErrors);
    setFormError(undefined);
    if (hasErrors(nextErrors)) return;

    setIsSubmitting(true);
    const result = await signUp(fullName, email, password);
    setIsSubmitting(false);
    if (result.error) setFormError(result.error);
    else if (result.needsEmailConfirmation) setSentTo(email.trim());
  };

  if (sentTo) {
    return (
      <SheetScreen title="إنشاء حساب" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
        <EmptyState
          icon={{ ios: 'envelope.badge.fill', android: 'mark_email_unread' }}
          title="تحقق من بريدك"
          description={`أرسلنا رابط تأكيد إلى ${sentTo}. افتح الرابط ثم عد إلى التطبيق وسجّل الدخول. إذا لم تجد الرسالة، تحقق من مجلد الرسائل غير المرغوب فيها.`}>
          <PrimaryButton
            label="تسجيل الدخول"
            tone="yellow"
            fullWidth
            showArrow={false}
            onPress={() => router.replace('/auth/sign-in')}
          />
        </EmptyState>
      </SheetScreen>
    );
  }

  return (
    <SheetScreen title="إنشاء حساب" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
      <AppText variant="body" color={BrandColors.textSecondary}>
        حساب مجاني لمتابعة طلباتك. يمكنك لاحقاً تسجيل متجرك من صفحة «المزيد».
      </AppText>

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
          label="البريد الإلكتروني"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          ltr
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <FormField
          label={`كلمة المرور (${MIN_PASSWORD_LENGTH} أحرف على الأقل)`}
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secret
          ltr
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <FormField
          label="تأكيد كلمة المرور"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
          secret
          ltr
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </View>

      {formError && <NoticeCard tone="warning">{formError}</NoticeCard>}

      <PrimaryButton
        label={isSubmitting ? 'جارٍ إنشاء الحساب…' : 'إنشاء الحساب'}
        tone="yellow"
        size="large"
        fullWidth
        showArrow={false}
        disabled={isSubmitting}
        onPress={submit}
      />
      <PrimaryButton
        label="لديك حساب؟ سجّل الدخول"
        tone="outline"
        fullWidth
        showArrow={false}
        onPress={() => router.replace('/auth/sign-in')}
      />
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
});
