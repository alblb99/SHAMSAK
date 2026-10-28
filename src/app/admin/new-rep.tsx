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
import { createRep } from '@/lib/admin';
import { hasErrors, MIN_PASSWORD_LENGTH, validateNewRep, type FieldErrors } from '@/utils/auth-validation';

type Field = 'fullName' | 'email' | 'password';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/admin');
}

/** Admin creates a rep account (confirmed, rep role) through the create-rep Edge Function. */
export default function NewRepScreen() {
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEmail, setCreatedEmail] = useState<string>();

  const submit = async () => {
    const nextErrors = validateNewRep({ fullName, email, password });
    setErrors(nextErrors);
    setFormError(undefined);
    if (hasErrors(nextErrors)) return;

    setIsSubmitting(true);
    const result = await createRep({ fullName, email, password });
    setIsSubmitting(false);
    if (result.error) {
      setFormError(result.error);
    } else {
      setCreatedEmail(email.trim().toLowerCase());
      setPassword('');
    }
  };

  const startOver = () => {
    setCreatedEmail(undefined);
    setFullName('');
    setEmail('');
  };

  if (createdEmail) {
    return (
      <SheetScreen title="إضافة مندوب" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
        <EmptyState
          icon={{ ios: 'checkmark.seal.fill', android: 'verified' }}
          title="تم إنشاء حساب المندوب"
          description={`يستطيع المندوب الآن الدخول بالبريد ${createdEmail} وكلمة المرور المؤقتة. اطلب منه تغييرها من «المزيد ← تغيير كلمة المرور».`}>
          <PrimaryButton label="إضافة مندوب آخر" tone="yellow" fullWidth showArrow={false} onPress={startOver} />
          <PrimaryButton
            label="المستخدمون والأدوار"
            tone="outline"
            fullWidth
            showArrow={false}
            onPress={() => router.replace('/admin/users')}
          />
        </EmptyState>
      </SheetScreen>
    );
  }

  return (
    <SheetScreen title="إضافة مندوب" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
      <AppText variant="body" color={BrandColors.textSecondary}>
        يُنشأ الحساب مؤكّداً بنوع «مندوب». أرسل كلمة المرور المؤقتة للمندوب بطريقة آمنة، واطلب منه تغييرها بعد أول دخول.
      </AppText>

      <View style={styles.form}>
        <FormField
          label="اسم المندوب"
          value={fullName}
          onChangeText={setFullName}
          error={errors.fullName}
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
        />
        <FormField
          label={`كلمة مرور مؤقتة (${MIN_PASSWORD_LENGTH} أحرف على الأقل)`}
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secret
          ltr
          autoCapitalize="none"
          autoComplete="off"
          textContentType="none"
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </View>

      {formError && <NoticeCard tone="warning">{formError}</NoticeCard>}

      <PrimaryButton
        label={isSubmitting ? 'جارٍ الإنشاء…' : 'إنشاء حساب المندوب'}
        tone="yellow"
        size="large"
        fullWidth
        showArrow={false}
        disabled={isSubmitting}
        onPress={submit}
      />
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
});
