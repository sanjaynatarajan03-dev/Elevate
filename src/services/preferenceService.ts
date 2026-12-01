import { supabase } from '@/lib/supabase';
import { ThemeMode } from '@/theme/ThemeContext';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export async function fetchThemePreference(userId: string): Promise<ServiceResult<ThemeMode>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { data, error } = await supabase
    .from('user_preferences')
    .select('theme_mode')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return errResult(error.message);
  const mode = data?.theme_mode;
  if (mode === 'light' || mode === 'dark' || mode === 'system') {
    return okResult(mode);
  }
  return okResult('light');
}

export async function saveThemePreference(
  userId: string,
  themeMode: ThemeMode
): Promise<ServiceResult<ThemeMode>> {
  if (!supabase) return errResult('Supabase is not configured.');
  const { error } = await supabase.from('user_preferences').upsert({
    user_id: userId,
    theme_mode: themeMode,
    updated_at: new Date().toISOString(),
  });

  if (error) return errResult(error.message);
  return okResult(themeMode);
}
