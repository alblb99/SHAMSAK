import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoticeCard } from '@/components/assistant/notice-card';
import { AppText } from '@/components/ui/app-text';
import { FormField } from '@/components/ui/form-field';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SheetScreen } from '@/components/ui/sheet-screen';
import { BrandColors } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/providers/auth';
import { hasErrors, validateSignIn, type FieldErrors } from '@/utils/auth-validation';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/more');
}

/** Email + password sign-in. Signed-in users are redirected away by the root layout. */
export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'email' | 'password'>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    const nextErrors = validateSignIn(email, password);
    setErrors(nextErrors);
    setFormError(undefined);
    if (hasErrors(nextErrors)) return;

    setIsSubmitting(true);
    const result = await signIn(email, password);
    setIsSubmitting(false);
    if (result.error) setFormError(result.error);
  };

  return (
    <SheetScreen title="تسجيل الدخول" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
      <AppText variant="body" color={BrandColors.textSecondary}>
        ادخل بحسابك لمتابعة طلباتك، أو لإدارة متجرك إذا كنت تاجراً.
      </AppText>

      <View style={styles.form}>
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
          returnKeyType="next"
        />
        <FormField
          label="كلمة المرور"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secret
          ltr
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </View>

      {formError && <NoticeCard tone="warning">{formError}</NoticeCard>}

      <PrimaryButton
        label={isSubmitting ? 'جارٍ الدخول…' : 'دخول'}
        tone="yellow"
        size="large"
        fullWidth
        showArrow={false}
        disabled={isSubmitting}
        onPress={submit}
      />
      <PrimaryButton
        label="ليس لديك حساب؟ أنشئ حساباً"
        tone="outline"
        fullWidth
        showArrow={false}
        onPress={() => router.replace('/auth/sign-up')}
      />
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
});
