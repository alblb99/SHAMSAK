import { supabase } from '@/lib/supabase';
import type { AppRole } from '@/providers/auth';

/**
 * Admin-only calls. The database refuses them for anyone who is not an admin
 * (admin_list_users, admin_set_role and the create-rep Edge Function all check),
 * so hiding the screens in the app is a convenience, not the protection.
 */

export type AdminUser = {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: AppRole;
  createdAt: string;
  emailConfirmed: boolean;
};

type Result<T> = { data?: T; error?: string };

const NOT_CONFIGURED = 'الحسابات غير مفعّلة في هذه النسخة من التطبيق.';
const GENERIC_ERROR = 'حدث خطأ غير متوقع. حاول مرة أخرى.';

export async function listUsers(search: string): Promise<Result<AdminUser[]>> {
  if (!supabase) return { error: NOT_CONFIGURED };
  const { data, error } = await supabase.rpc('admin_list_users', { p_search: search.trim() || null });
  if (error) return { error: error.code === '42501' ? 'هذه الصفحة للمدير فقط.' : GENERIC_ERROR };
  return {
    data: (data ?? []).map(
      (row: {
        id: string;
        email: string;
        full_name: string | null;
        phone: string | null;
        role: AppRole;
        created_at: string;
        email_confirmed: boolean;
      }) => ({
        id: row.id,
        email: row.email,
        fullName: row.full_name,
        phone: row.phone,
        role: row.role,
        createdAt: row.created_at,
        emailConfirmed: row.email_confirmed,
      }),
    ),
  };
}

export async function setUserRole(userId: string, role: Exclude<AppRole, 'merchant'>): Promise<Result<true>> {
  if (!supabase) return { error: NOT_CONFIGURED };
  const { error } = await supabase.rpc('admin_set_role', { p_user_id: userId, p_role: role });
  if (!error) return { data: true };
  if (error.message.includes('last admin')) return { error: 'لا يمكن إزالة صلاحية آخر مدير.' };
  if (error.code === '42501') return { error: 'هذه العملية للمدير فقط.' };
  return { error: GENERIC_ERROR };
}

const CREATE_REP_ERRORS: Record<string, string> = {
  email_exists: 'هذا البريد مسجّل من قبل. يمكنك تغيير نوع حسابه إلى «مندوب» من قائمة المستخدمين.',
  invalid_email: 'البريد الإلكتروني غير صحيح.',
  invalid_name: 'اكتب اسم المندوب (حرفان على الأقل).',
  weak_password: 'كلمة المرور المؤقتة 8 أحرف على الأقل.',
  not_admin: 'هذه العملية للمدير فقط.',
  not_signed_in: 'سجّل الدخول مرة أخرى ثم حاول.',
};

/** Creates a confirmed rep account through the create-rep Edge Function. */
export async function createRep(input: { fullName: string; email: string; password: string }): Promise<Result<true>> {
  if (!supabase) return { error: NOT_CONFIGURED };
  const { data, error } = await supabase.functions.invoke('create-rep', {
    body: { fullName: input.fullName.trim(), email: input.email.trim(), password: input.password },
  });
  if (!error && data?.ok) return { data: true };

  // On HTTP errors supabase-js puts the Response in error.context.
  let code: string | undefined = data?.error;
  const response = (error as { context?: Response } | null)?.context;
  if (!code && response && typeof response.json === 'function') {
    code = await response
      .json()
      .then((body: { error?: string }) => body.error)
      .catch(() => undefined);
  }
  if (!code && error?.name === 'FunctionsFetchError') return { error: 'تعذّر الاتصال. تأكد من الإنترنت ثم حاول مرة أخرى.' };
  return { error: (code && CREATE_REP_ERRORS[code]) ?? GENERIC_ERROR };
}
