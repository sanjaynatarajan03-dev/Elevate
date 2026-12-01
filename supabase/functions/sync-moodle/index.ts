import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import ICAL from 'npm:ical.js@2.0.1';
import { decryptFeedUrl } from '../_shared/crypto.ts';
import { validateMoodleFeedUrl } from '../_shared/validation.ts';

const MAX_ICS_BYTES = 5 * 1024 * 1024; // 5MB limit
const FETCH_TIMEOUT_MS = 10000;

const SUBMISSION_URL_MODS = [
  '/mod/assign/',
  '/mod/quiz/',
  '/mod/workshop/',
  '/mod/lesson/',
  '/mod/vpl/',
];

const SUBMISSION_KEYWORDS = [
  'is due',
  'closes',
  'submission',
  'assignment',
  'quiz',
  'deadline',
  'turn in',
];

const EXCLUDE_KEYWORDS = [
  'holiday',
  'vacation',
  'pongal',
  'diwali',
  'christmas',
  'republic day',
  'independence day',
  'gandhi jayanti',
  'announcement',
  'timetable',
  'lecture',
];

function isGenuineSubmissionDeadline(
  veventComp: ICAL.Component,
  event: ICAL.Event
): boolean {
  const summary = (event.summary ?? '').toLowerCase();
  const description = (event.description ?? '').toLowerCase();
  const url = String(veventComp.getFirstPropertyValue('url') ?? '').toLowerCase();
  const categories = String(
    veventComp.getFirstPropertyValue('categories') ?? ''
  ).toLowerCase();
  const combined = `${summary} ${description} ${categories}`;

  if (EXCLUDE_KEYWORDS.some((kw) => combined.includes(kw))) {
    return false;
  }

  if (SUBMISSION_URL_MODS.some((mod) => url.includes(mod))) {
    return true;
  }

  if (SUBMISSION_KEYWORDS.some((kw) => combined.includes(kw))) {
    return true;
  }

  return false;
}

async function safeFetchIcs(url: string): Promise<string> {
  let currentUrl = url;
  for (let hop = 0; hop < 3; hop++) {
    const check = validateMoodleFeedUrl(currentUrl);
    if (!check.ok || !check.normalizedUrl) {
      throw new Error('Blocked redirect or invalid Moodle host.');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(check.normalizedUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) throw new Error('Invalid redirect response.');
        currentUrl = new URL(location, check.normalizedUrl).toString();
        continue;
      }

      if (!res.ok) {
        throw new Error(`Moodle feed returned status ${res.status}.`);
      }

      const contentLength = res.headers.get('content-length');
      if (contentLength) {
        const declaredBytes = Number(contentLength);
        if (Number.isFinite(declaredBytes) && declaredBytes > MAX_ICS_BYTES) {
          throw new Error('Moodle calendar feed exceeds size limit.');
        }
      }

      if (!res.body) {
        throw new Error('Moodle calendar feed returned an empty body.');
      }

      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            totalBytes += value.byteLength;
            if (totalBytes > MAX_ICS_BYTES) {
              await reader.cancel();
              throw new Error('Moodle calendar feed exceeds size limit.');
            }
            chunks.push(value);
          }
        }
      } finally {
        reader.releaseLock();
      }

      const merged = new Uint8Array(totalBytes);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }

      return new TextDecoder().decode(merged);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('Too many redirects.');
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: authData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !authData.user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const userId = authData.user.id;
  const adminClient = createClient(supabaseUrl, serviceKey);

  // Action: status check without returning URL
  const body = await req.json().catch(() => ({}));
  const { data: conn, error: connErr } = await adminClient
    .from('moodle_connections')
    .select('encrypted_feed_url, encryption_iv, last_synced_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (connErr) {
    return new Response(JSON.stringify({ error: 'Failed to check connection.' }), {
      status: 500,
    });
  }

  if (body?.action === 'status') {
    return new Response(
      JSON.stringify({
        connected: Boolean(conn),
        lastSyncedAt: conn?.last_synced_at ?? null,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (!conn) {
    return new Response(JSON.stringify({ error: 'No Moodle connection configured.' }), {
      status: 404,
    });
  }

  try {
    const feedUrl = await decryptFeedUrl(conn.encrypted_feed_url, conn.encryption_iv);
    const icsText = await safeFetchIcs(feedUrl);
    const jcal = ICAL.parse(icsText);
    const comp = new ICAL.Component(jcal);
    const vevents = comp.getAllSubcomponents('vevent');

    const { data: existingRows } = await adminClient
      .from('deadlines')
      .select('id, external_id, status')
      .eq('user_id', userId)
      .eq('source', 'moodle');

    const existingMap = new Map(
      (existingRows ?? []).map((r) => [r.external_id, r])
    );

    let imported = 0;
    let updated = 0;
    let skipped = 0;
    let failed = 0;

    for (const veventComp of vevents) {
      try {
        const event = new ICAL.Event(veventComp);
        const uid = event.uid?.trim();
        const summary = event.summary?.trim();
        const startDate = event.startDate;

        if (!uid || !summary || !startDate) {
          skipped++;
          continue;
        }

        const existing = existingMap.get(uid);

        if (!isGenuineSubmissionDeadline(veventComp, event)) {
          if (existing && existing.status !== 'Completed') {
            await adminClient
              .from('deadlines')
              .delete()
              .eq('id', existing.id)
              .eq('user_id', userId)
              .eq('source', 'moodle');
          }
          skipped++;
          continue;
        }

        const dueDate = startDate.toJSDate().toISOString().slice(0, 10);
        const description = event.description?.trim() || null;
        const isCancelled =
          String(veventComp.getFirstPropertyValue('status') ?? '').toUpperCase() ===
          'CANCELLED';
        if (existing) {
          if (existing.status === 'Completed') {
            skipped++;
            continue;
          }
          const { error: upErr } = await adminClient
            .from('deadlines')
            .update({
              title: isCancelled ? `[Cancelled] ${summary}` : summary,
              description,
              due_date: dueDate,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existing.id)
            .eq('user_id', userId);

          if (upErr) failed++;
          else updated++;
        } else {
          if (isCancelled) {
            skipped++;
            continue;
          }
          const { error: insErr } = await adminClient.from('deadlines').insert({
            user_id: userId,
            title: summary,
            description,
            category: 'College',
            priority: 'Medium',
            status: 'Pending',
            due_date: dueDate,
            source: 'moodle',
            external_id: uid,
          });

          if (insErr) failed++;
          else imported++;
        }
      } catch {
        failed++;
      }
    }

    const syncedAt = new Date().toISOString();
    await adminClient
      .from('moodle_connections')
      .update({ last_synced_at: syncedAt })
      .eq('user_id', userId);

    return new Response(
      JSON.stringify({ imported, updated, skipped, failed, lastSyncedAt: syncedAt }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Moodle synchronization failed.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
