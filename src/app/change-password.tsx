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
import { hasErrors, MIN_PASSWORD_LENGTH, validateNewPassword, type FieldErrors } from '@/utils/auth-validation';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/more');
}

/** Lets a signed-in user replace their password, e.g. the temporary one a rep receives. */
export default function ChangePasswordScreen() {
  const insets = useSafeAreaInsets();
  const { changePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'password' | 'confirmPassword'>>({});
  const [message, setMessage] = useState<{ tone: 'info' | 'warning'; text: string }>();
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const nextErrors = validateNewPassword(password, confirmPassword);
    setErrors(nextErrors);
    setMessage(undefined);
    if (hasErrors(nextErrors)) return;

    setIsSaving(true);
    const result = await changePassword(password);
    setIsSaving(false);
    if (result.error) {
      setMessage({ tone: 'warning', text: result.error });
    } else {
      setPassword('');
      setConfirmPassword('');
      setMessage({ tone: 'info', text: 'تم تغيير كلمة المرور.' });
    }
  };

  return (
    <SheetScreen title="تغيير كلمة المرور" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
      <AppText variant="body" color={BrandColors.textSecondary}>
        إذا استلمت كلمة مرور مؤقتة من إدارة شمسك، غيّرها هنا إلى كلمة لا يعرفها غيرك.
      </AppText>

      <View style={styles.form}>
        <FormField
          label={`كلمة المرور الجديدة (${MIN_PASSWORD_LENGTH} أحرف على الأقل)`}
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
          label="تأكيد كلمة المرور الجديدة"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
          secret
          ltr
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={save}
        />
      </View>

      {message && <NoticeCard tone={message.tone}>{message.text}</NoticeCard>}

      <PrimaryButton
        label={isSaving ? 'جارٍ الحفظ…' : 'حفظ كلمة المرور'}
        tone="yellow"
        size="large"
        fullWidth
        showArrow={false}
        disabled={isSaving}
        onPress={save}
      />
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
});
