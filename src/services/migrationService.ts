import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { upsertProfile } from '@/services/profileService';
import { saveThemePreference } from '@/services/preferenceService';
import { errResult, okResult, ServiceResult } from './serviceTypes';

const PROFILE_STORAGE_KEY = '@elevate/profile';
const THEME_STORAGE_KEY = '@elevate/theme_mode';

export async function runIdempotentLocalMigration(
  userId: string
): Promise<ServiceResult<{ migrated: boolean }>> {
  if (!supabase) return errResult('Supabase is not configured.');

  // 1. Check if migration already completed for this user
  const { data: existing, error: checkErr } = await supabase
    .from('user_migrations')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (checkErr) return errResult(checkErr.message);
  if (existing) return okResult({ migrated: false });

  // 2. Migrate local AsyncStorage profile & theme if present
  try {
    const rawProfile = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (rawProfile) {
      const parsed = JSON.parse(rawProfile);
      if (parsed && typeof parsed.name === 'string') {
        await upsertProfile(userId, parsed);
      }
    }

    const rawTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (rawTheme === 'light' || rawTheme === 'dark' || rawTheme === 'system') {
      await saveThemePreference(userId, rawTheme);
    }
  } catch (err) {
    return errResult(err instanceof Error ? err.message : 'Local migration failed.');
  }

  // 3. Record migration completion only after cloud writes succeed
  const { error: markErr } = await supabase.from('user_migrations').upsert({
    user_id: userId,
    source_version: 1,
    migrated_at: new Date().toISOString(),
  });

  if (markErr) return errResult(markErr.message);
  return okResult({ migrated: true });
}
