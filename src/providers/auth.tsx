import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type AppRole = 'customer' | 'merchant' | 'rep' | 'admin';

export type Profile = {
  id: string;
  role: AppRole;
  fullName: string | null;
  phone: string | null;
};

export const ROLE_LABELS: Record<AppRole, string> = {
  customer: 'عميل',
  merchant: 'تاجر',
  rep: 'مندوب',
  admin: 'مدير',
};

/** Result of an auth action: `error` is an Arabic message ready to show. */
export type AuthResult = { error?: string; needsEmailConfirmation?: boolean };

type AuthContextValue = {
  /** False while the saved session is being restored at launch. */
  isReady: boolean;
  /** False when .env.local has no Supabase keys; account features are then hidden. */
  isConfigured: boolean;
  session: Session | null;
  profile: Profile | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (fullName: string, email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  updateProfile: (changes: { fullName: string; phone: string }) => Promise<AuthResult>;
  changePassword: (newPassword: string) => Promise<AuthResult>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Turns Supabase auth errors into short Arabic messages. */
function toArabicError(message: string | undefined): string {
  const text = (message ?? '').toLowerCase();
  if (text.includes('invalid login credentials')) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if (text.includes('email not confirmed')) return 'أكّد بريدك الإلكتروني أولاً من الرسالة التي أرسلناها لك.';
  if (text.includes('already registered') || text.includes('already been registered')) {
    return 'هذا البريد مسجّل من قبل. جرّب تسجيل الدخول.';
  }
  if (text.includes('rate limit') || text.includes('too many')) {
    return 'محاولات كثيرة في وقت قصير. انتظر قليلاً ثم حاول مرة أخرى.';
  }
  if (text.includes('password')) return 'كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل.';
  if (text.includes('network') || text.includes('fetch')) return 'تعذّر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى.';
  return 'حدث خطأ غير متوقع. حاول مرة أخرى.';
}

const NOT_CONFIGURED: AuthResult = { error: 'الحسابات غير مفعّلة في هذه النسخة من التطبيق.' };

export function AuthProvider({ children }: PropsWithChildren) {
  const [isReady, setIsReady] = useState(!supabase);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const loadProfile = useCallback(async (userId: string | undefined) => {
    if (!supabase || !userId) {
      setProfile(null);
      return;
    }
    const { data } = await supabase
      .from('profiles')
      .select('id, role, full_name, phone')
      .eq('id', userId)
      .maybeSingle();
    setProfile(
      data ? { id: data.id, role: data.role, fullName: data.full_name, phone: data.phone } : null,
    );
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;

    client.auth.getSession().then(({ data }) => {
      setSession(data.session);
      loadProfile(data.session?.user.id).finally(() => setIsReady(true));
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      // Run outside the auth callback, as Supabase recommends, to avoid blocking it.
      setTimeout(() => loadProfile(nextSession?.user.id), 0);
    });
    return () => listener.subscription.unsubscribe();
  }, [loadProfile]);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? { error: toArabicError(error.message) } : {};
  }, []);

  const signUp = useCallback(async (fullName: string, email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return NOT_CONFIGURED;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // Only the display name is sent; the database ignores any role here.
      options: { data: { full_name: fullName.trim() } },
    });
    if (error) return { error: toArabicError(error.message) };
    // With email confirmation on, Supabase returns no session until the link is opened.
    return { needsEmailConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async ({ fullName, phone }: { fullName: string; phone: string }): Promise<AuthResult> => {
      if (!supabase || !session) return NOT_CONFIGURED;
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim() || null, phone: phone.trim() || null })
        .eq('id', session.user.id);
      if (error) return { error: toArabicError(error.message) };
      await loadProfile(session.user.id);
      return {};
    },
    [loadProfile, session],
  );

  const changePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    if (!supabase) return NOT_CONFIGURED;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (!error) return {};
    if (error.message.toLowerCase().includes('different from the old')) {
      return { error: 'اختر كلمة مرور مختلفة عن الحالية.' };
    }
    return { error: toArabicError(error.message) };
  }, []);

  const refreshProfile = useCallback(() => loadProfile(session?.user.id), [loadProfile, session]);

  return (
    <AuthContext.Provider
      value={{
        isReady,
        isConfigured: isSupabaseConfigured,
        session,
        profile,
        signIn,
        signUp,
        signOut,
        updateProfile,
        changePassword,
        refreshProfile,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
