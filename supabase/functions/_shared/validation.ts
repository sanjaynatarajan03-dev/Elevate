export const ALLOWED_MOODLE_HOST = 'lms.ssn.edu.in';

export function validateMoodleFeedUrl(rawUrl: string): {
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
    return { ok: false, error: 'Malformed Moodle calendar URL.' };
  }
}
