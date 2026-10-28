/** Client-side checks for the account forms. The server enforces its own rules too. */

export const MIN_PASSWORD_LENGTH = 8;
const MAX_NAME_LENGTH = 120;
const MAX_PHONE_LENGTH = 30;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9٠-٩\s-]{7,}$/;

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

export function emailError(email: string): string | undefined {
  if (!email.trim()) return 'اكتب بريدك الإلكتروني.';
  if (!EMAIL_PATTERN.test(email.trim())) return 'البريد الإلكتروني غير صحيح.';
  return undefined;
}

export function validateSignIn(email: string, password: string): FieldErrors<'email' | 'password'> {
  const errors: FieldErrors<'email' | 'password'> = {};
  const email_ = emailError(email);
  if (email_) errors.email = email_;
  if (!password) errors.password = 'اكتب كلمة المرور.';
  return errors;
}

export function validateSignUp(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): FieldErrors<'fullName' | 'email' | 'password' | 'confirmPassword'> {
  const errors: FieldErrors<'fullName' | 'email' | 'password' | 'confirmPassword'> = {};
  const name = input.fullName.trim();
  if (name.length < 2) errors.fullName = 'اكتب اسمك (حرفان على الأقل).';
  else if (name.length > MAX_NAME_LENGTH) errors.fullName = `الاسم أطول من ${MAX_NAME_LENGTH} حرفاً.`;
  const email = emailError(input.email);
  if (email) errors.email = email;
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `كلمة المرور ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`;
  }
  if (input.confirmPassword !== input.password) errors.confirmPassword = 'كلمتا المرور غير متطابقتين.';
  return errors;
}

export function validateProfile(input: { fullName: string; phone: string }): FieldErrors<'fullName' | 'phone'> {
  const errors: FieldErrors<'fullName' | 'phone'> = {};
  const name = input.fullName.trim();
  if (name.length > 0 && name.length < 2) errors.fullName = 'الاسم قصير جداً.';
  if (name.length > MAX_NAME_LENGTH) errors.fullName = `الاسم أطول من ${MAX_NAME_LENGTH} حرفاً.`;
  const phone = input.phone.trim();
  if (phone && (phone.length > MAX_PHONE_LENGTH || !PHONE_PATTERN.test(phone))) {
    errors.phone = 'رقم الهاتف غير صحيح.';
  }
  return errors;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}

export function validateNewPassword(password: string, confirmPassword: string): FieldErrors<'password' | 'confirmPassword'> {
  const errors: FieldErrors<'password' | 'confirmPassword'> = {};
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = `كلمة المرور ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`;
  if (confirmPassword !== password) errors.confirmPassword = 'كلمتا المرور غير متطابقتين.';
  return errors;
}

export function validateNewRep(input: {
  fullName: string;
  email: string;
  password: string;
}): FieldErrors<'fullName' | 'email' | 'password'> {
  const errors: FieldErrors<'fullName' | 'email' | 'password'> = {};
  const name = input.fullName.trim();
  if (name.length < 2 || name.length > MAX_NAME_LENGTH) errors.fullName = 'اكتب اسم المندوب (حرفان على الأقل).';
  const email = emailError(input.email);
  if (email) errors.email = email;
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `كلمة المرور المؤقتة ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`;
  }
  return errors;
}
