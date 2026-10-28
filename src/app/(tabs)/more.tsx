import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ActionTile } from '@/components/assistant/action-tile';
import { NoticeCard } from '@/components/assistant/notice-card';
import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SheetScreen } from '@/components/ui/sheet-screen';
import { BrandColors, Radius, Shadows } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { ROLE_LABELS, useAuth } from '@/providers/auth';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

/** "المزيد": the account (sign in, profile, sign out) and information about the app. */
export default function MoreScreen() {
  const { isConfigured, isReady, session, profile, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
  };

  return (
    <SheetScreen title="المزيد" backLabel="الرئيسية" onBack={() => router.navigate('/')}>
      <AppText variant="heading">حسابي</AppText>

      {!isConfigured ? (
        <NoticeCard>الحسابات غير مفعّلة في هذه النسخة من التطبيق.</NoticeCard>
      ) : !isReady ? (
        <AppText variant="body" color={BrandColors.textSecondary}>
          جارٍ التحميل…
        </AppText>
      ) : session ? (
        <>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Icon name={{ ios: 'person.fill', android: 'person' }} size={28} color={BrandColors.navy} />
            </View>
            <View style={styles.profileText}>
              <AppText variant="bodyBold" numberOfLines={1}>
                {profile?.fullName || 'مستخدم شمسك'}
              </AppText>
              <AppText variant="caption" color={BrandColors.textSecondary} numberOfLines={1}>
                {session.user.email}
              </AppText>
              {profile && (
                <View style={styles.roleChip}>
                  <AppText variant="label">{ROLE_LABELS[profile.role]}</AppText>
                </View>
              )}
            </View>
          </View>

          {profile?.role === 'admin' && (
            <ActionTile
              title="لوحة الإدارة"
              description="المستخدمون والأدوار وإضافة المندوبين"
              icon={{ ios: 'shield.lefthalf.filled', android: 'admin_panel_settings' }}
              onPress={() => router.push('/admin')}
            />
          )}
          <ActionTile
            title="بيانات الحساب"
            description="الاسم ورقم الهاتف"
            icon={{ ios: 'person.text.rectangle', android: 'badge' }}
            onPress={() => router.push('/account')}
          />
          <ActionTile
            title="تغيير كلمة المرور"
            description="غيّر كلمة المرور، خاصة إذا استلمت كلمة مؤقتة"
            icon={{ ios: 'key.fill', android: 'key' }}
            onPress={() => router.push('/change-password')}
          />
          <PrimaryButton
            label={isSigningOut ? 'جارٍ تسجيل الخروج…' : 'تسجيل الخروج'}
            tone="outline"
            fullWidth
            showArrow={false}
            disabled={isSigningOut}
            onPress={handleSignOut}
          />
        </>
      ) : (
        <View style={styles.signedOut}>
          <AppText variant="body" color={BrandColors.textSecondary}>
            سجّل الدخول لمتابعة طلباتك، أو أنشئ حساباً جديداً مجاناً.
          </AppText>
          <PrimaryButton
            label="تسجيل الدخول"
            tone="yellow"
            fullWidth
            showArrow={false}
            onPress={() => router.push('/auth/sign-in')}
          />
          <PrimaryButton
            label="إنشاء حساب"
            tone="outline"
            fullWidth
            showArrow={false}
            onPress={() => router.push('/auth/sign-up')}
          />
        </View>
      )}

      <AppText variant="heading">قريباً</AppText>
      <NoticeCard>تسجيل المتاجر، لوحة التاجر والمندوب، والدعم والمساعدة.</NoticeCard>

      <AppText variant="caption" color={BrandColors.textMuted} align="center">
        {`شمسك · الإصدار ${Constants.expoConfig?.version ?? '1.0.0'}`}
      </AppText>
    </SheetScreen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: BrandColors.white,
    borderWidth: 1,
    borderColor: BrandColors.border,
    boxShadow: Shadows.card,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
    gap: Spacing.half,
    alignItems: alignStartRTL,
  },
  roleChip: {
    marginTop: Spacing.half,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellowSoft,
  },
  signedOut: {
    gap: Spacing.two + Spacing.one,
  },
});
