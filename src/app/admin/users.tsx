import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChoiceChip } from '@/components/assistant/choice-chip';
import { EmptyState } from '@/components/assistant/empty-state';
import { NoticeCard } from '@/components/assistant/notice-card';
import { SearchBar } from '@/components/home/search-bar';
import { AppText } from '@/components/ui/app-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SheetScreen } from '@/components/ui/sheet-screen';
import { BrandColors, Radius } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { listUsers, setUserRole, type AdminUser } from '@/lib/admin';
import { ROLE_LABELS, useAuth, type AppRole } from '@/providers/auth';
import { alignStartRTL, rowRTL } from '@/utils/rtl';

const SEARCH_DELAY_MS = 300;
const ASSIGNABLE_ROLES: Exclude<AppRole, 'merchant'>[] = ['customer', 'rep', 'admin'];

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/admin');
}

/** Admin list of users with their roles. Roles change through admin_set_role in the database. */
export default function AdminUsersScreen() {
  const insets = useSafeAreaInsets();
  const { profile, refreshProfile } = useAuth();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<AdminUser[]>();
  const [loadError, setLoadError] = useState<string>();
  const [reloadKey, setReloadKey] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const result = await listUsers(query);
      if (cancelled) return;
      setUsers(result.data);
      setLoadError(result.error);
    }, SEARCH_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, reloadKey]);

  const onRoleChanged = (userId: string) => {
    setOpenId(null);
    setReloadKey((key) => key + 1);
    if (userId === profile?.id) refreshProfile();
  };

  return (
    <SheetScreen title="المستخدمون والأدوار" backLabel="رجوع" onBack={goBack} bottomInset={insets.bottom}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="ابحث بالاسم أو البريد..."
        variant="filled"
        clearable
      />

      {loadError ? (
        <NoticeCard tone="warning">{loadError}</NoticeCard>
      ) : !users ? (
        <AppText variant="body" color={BrandColors.textSecondary}>
          جارٍ التحميل…
        </AppText>
      ) : users.length === 0 ? (
        <EmptyState
          icon={{ ios: 'person.crop.circle.badge.questionmark', android: 'person_search' }}
          title="لا يوجد مستخدمون"
          description={query.trim() ? `لا يوجد مستخدم يطابق «${query.trim()}».` : 'لم يسجّل أحد بعد.'}
        />
      ) : (
        <View style={styles.list}>
          <AppText variant="captionBold" color={BrandColors.textSecondary}>
            {`${users.length} مستخدم`}
          </AppText>
          {users.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              isSelf={user.id === profile?.id}
              isOpen={openId === user.id}
              onToggle={() => setOpenId((current) => (current === user.id ? null : user.id))}
              onRoleChanged={() => onRoleChanged(user.id)}
            />
          ))}
        </View>
      )}
    </SheetScreen>
  );
}

function UserCard({
  user,
  isSelf,
  isOpen,
  onToggle,
  onRoleChanged,
}: {
  user: AdminUser;
  isSelf: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onRoleChanged: () => void;
}) {
  const [role, setRole] = useState<AppRole>(user.role);
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    if (role === user.role || role === 'merchant') return;
    setIsSaving(true);
    setError(undefined);
    const result = await setUserRole(user.id, role);
    setIsSaving(false);
    if (result.error) setError(result.error);
    else onRoleChanged();
  };

  return (
    <View style={[styles.card, isOpen && styles.cardOpen]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={`${user.fullName ?? user.email}، ${ROLE_LABELS[user.role]}`}
        onPress={onToggle}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}>
        <View style={styles.headerText}>
          <AppText variant="bodyBold" numberOfLines={1}>
            {user.fullName || 'بدون اسم'}
            {isSelf ? ' (أنت)' : ''}
          </AppText>
          <AppText variant="caption" color={BrandColors.textSecondary} numberOfLines={1}>
            {user.email}
          </AppText>
          {!user.emailConfirmed && (
            <AppText variant="label" color={BrandColors.danger}>
              البريد غير مؤكّد
            </AppText>
          )}
        </View>
        <View style={[styles.roleChip, user.role === 'admin' && styles.roleAdmin]}>
          <AppText variant="label" color={user.role === 'admin' ? BrandColors.white : BrandColors.navy}>
            {ROLE_LABELS[user.role]}
          </AppText>
        </View>
      </Pressable>

      {isOpen && (
        <View style={styles.editor}>
          {user.role === 'merchant' ? (
            <AppText variant="caption" color={BrandColors.textSecondary}>
              نوع «تاجر» يأتي من الموافقة على المتجر، ولا يتغيّر من هنا.
            </AppText>
          ) : (
            <>
              <AppText variant="captionBold" color={BrandColors.textSecondary}>
                نوع الحساب
              </AppText>
              <View style={styles.chips}>
                {ASSIGNABLE_ROLES.map((option) => (
                  <ChoiceChip
                    key={option}
                    label={ROLE_LABELS[option]}
                    selected={role === option}
                    onPress={() => setRole(option)}
                  />
                ))}
              </View>
              {role === 'admin' && user.role !== 'admin' && (
                <NoticeCard tone="warning">المدير يستطيع تغيير أدوار الجميع والموافقة على المتاجر والمنتجات.</NoticeCard>
              )}
              {error && <NoticeCard tone="warning">{error}</NoticeCard>}
              <PrimaryButton
                label={isSaving ? 'جارٍ الحفظ…' : 'حفظ نوع الحساب'}
                tone="navy"
                fullWidth
                showArrow={false}
                disabled={isSaving || role === user.role}
                onPress={save}
              />
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.two,
  },
  card: {
    borderRadius: Radius.md,
    backgroundColor: BrandColors.gray,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  cardOpen: {
    backgroundColor: BrandColors.white,
    borderColor: BrandColors.yellow,
  },
  header: {
    flexDirection: rowRTL,
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  headerText: {
    flex: 1,
    gap: Spacing.half,
    alignItems: alignStartRTL,
  },
  pressed: {
    opacity: 0.7,
  },
  roleChip: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
    backgroundColor: BrandColors.yellowSoft,
  },
  roleAdmin: {
    backgroundColor: BrandColors.navy,
  },
  editor: {
    gap: Spacing.two + Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
  },
  chips: {
    flexDirection: rowRTL,
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
