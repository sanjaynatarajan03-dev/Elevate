import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { errResult, okResult, ServiceResult } from './serviceTypes';

export const ALLOWED_MOODLE_HOST = 'lms.ssn.edu.in';

export interface MoodleConnectionStatus {
  connected: boolean;
  lastSyncedAt: string | null;
}

export interface MoodleSyncSummary {
  imported: number;
  updated: number;
  skipped: number;
  failed: number;
  lastSyncedAt: string;
}

export function validateMoodleUrl(rawUrl: string): {
  ok: boolean;
  normalizedUrl?: string;
  error?: string;
} {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') {
      return { ok: false, error: 'Moodle URL must use HTTPS.' };
    }
    if (parsed.hostname.toLowerCase() !== ALLOWED_MOODLE_HOST) {
      return {
        ok: false,
        error: `Hostname must be exactly ${ALLOWED_MOODLE_HOST}.`,
      };
    }
    if (parsed.port && parsed.port !== '443') {
      return { ok: false, error: 'Unsupported port. Only HTTPS (443) is allowed.' };
    }
    return { ok: true, normalizedUrl: parsed.toString() };
  } catch {
    return { ok: false, error: 'Please enter a valid Moodle calendar URL.' };
  }
}

export async function getMoodleConnectionStatus(): Promise<
  ServiceResult<MoodleConnectionStatus>
> {
  if (!isSupabaseConfigured || !supabase) {
    return errResult('Supabase is not configured.');
  }
  const { data, error } = await supabase.functions.invoke<MoodleConnectionStatus>(
    'sync-moodle',
    { body: { action: 'status' } }
  );
  if (error || !data) {
    return errResult(error?.message ?? 'Could not check Moodle status.');
  }
  return okResult(data);
}

export async function saveMoodleConnection(
  feedUrl: string
): Promise<ServiceResult<{ connected: boolean }>> {
  const validation = validateMoodleUrl(feedUrl);
  if (!validation.ok || !validation.normalizedUrl) {
    return errResult(validation.error ?? 'Invalid Moodle URL.');
  }
  if (!isSupabaseConfigured || !supabase) {
    return errResult('Supabase is not configured.');
  }
  const { data, error } = await supabase.functions.invoke<{ connected: boolean }>(
    'save-moodle-connection',
    { body: { feedUrl: validation.normalizedUrl } }
  );
  if (error || !data) {
    return errResult(error?.message ?? 'Failed to save Moodle connection.');
  }
  return okResult(data);
}

export async function syncMoodle(): Promise<ServiceResult<MoodleSyncSummary>> {
  if (!isSupabaseConfigured || !supabase) {
    return errResult('Supabase is not configured.');
  }
  const { data, error } = await supabase.functions.invoke<MoodleSyncSummary>(
    'sync-moodle',
    { body: { action: 'sync' } }
  );
  if (error || !data) {
    return errResult(error?.message ?? 'Moodle synchronization failed.');
  }
  return okResult(data);
}

export async function deleteMoodleConnection(): Promise<
  ServiceResult<{ deleted: boolean }>
> {
  if (!isSupabaseConfigured || !supabase) {
    return errResult('Supabase is not configured.');
  }
  const { data, error } = await supabase.functions.invoke<{ deleted: boolean }>(
    'delete-moodle-connection',
    { body: {} }
  );
  if (error || !data) {
    return errResult(error?.message ?? 'Failed to remove Moodle connection.');
  }
  return okResult(data);
}
