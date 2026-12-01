import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export interface AuthResult {
  ok: boolean;
  needsEmailVerification?: boolean;
  error?: string;
}

function sanitizeAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before signing in.';
  }
  if (lower.includes('network')) {
    return 'Network error. Please check your internet connection.';
  }
  return message;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: sanitizeAuthError(error.message) };
  return { ok: true };
}

export interface SignUpProfileDetails {
  fullName: string;
  collegeName: string;
  department: string;
  academicYear: string;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  details: string | SignUpProfileDetails
): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const profileDetails: SignUpProfileDetails =
    typeof details === 'string'
      ? { fullName: details, collegeName: '', department: '', academicYear: '' }
      : details;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: profileDetails.fullName.trim() || 'Student',
        college: profileDetails.collegeName.trim(),
        department: profileDetails.department.trim(),
        academic_year: profileDetails.academicYear.trim(),
      },
    },
  });
  if (error) return { ok: false, error: sanitizeAuthError(error.message) };

  const hasSession = Boolean(data.session);
  const identitiesCount = Array.isArray(data.user?.identities) ? data.user.identities.length : null;

  if (data.user && identitiesCount === 0) {
    return {
      ok: false,
      error: 'An account with this email already exists. Please sign in or reset your password.',
    };
  }

  if (data.user && hasSession) {
    await supabase.from('profiles').upsert({
      id: data.user.id,
      full_name: profileDetails.fullName.trim() || 'Student',
      college: profileDetails.collegeName.trim(),
      department: profileDetails.department.trim(),
      academic_year: profileDetails.academicYear.trim(),
    });
    await supabase.from('attendance_settings').upsert({
      user_id: data.user.id,
      target_percentage: 75,
    });
    await supabase.from('user_preferences').upsert({
      user_id: data.user.id,
      theme_mode: 'light',
    });
  }

  return {
    ok: true,
    needsEmailVerification: !hasSession,
  };
}

export async function sendPasswordReset(email: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
  if (error) return { ok: false, error: sanitizeAuthError(error.message) };
  return { ok: true };
}

export async function verifyEmailOtp(
  email: string,
  token: string,
  type: 'signup' | 'recovery'
): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const trimmedEmail = email.trim();
  const trimmedToken = token.trim();
  if (!trimmedEmail || !/^\d{8}$/.test(trimmedToken)) {
    return { ok: false, error: 'Please enter a valid 8-digit verification code.' };
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email: trimmedEmail,
    token: trimmedToken,
    type,
  });

  if (error) {
    return { ok: false, error: sanitizeAuthError(error.message) };
  }
  if (!data.session) {
    return {
      ok: false,
      error: 'Verification succeeded, but no session was established. Please try again.',
    };
  }
  return { ok: true };
}

export async function signOutUser(): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true };
  }
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, error: sanitizeAuthError(error.message) };
  return { ok: true };
}

export async function resendConfirmationEmail(email: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured. Check your environment keys.' };
  }

  const trimmedEmail = email.trim();
  if (!trimmedEmail) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: trimmedEmail,
  });

  if (error) return { ok: false, error: sanitizeAuthError(error.message) };
  return { ok: true };
}

export async function updateUserPassword(newPassword: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured. Check your environment keys.' };
  }

  if (newPassword.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { ok: false, error: sanitizeAuthError(error.message) };
  return { ok: true };
}
