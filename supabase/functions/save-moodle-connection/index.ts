import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { encryptFeedUrl } from '../_shared/crypto.ts';
import { validateMoodleFeedUrl } from '../_shared/validation.ts';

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

  const body = await req.json().catch(() => ({}));
  const validation = validateMoodleFeedUrl(String(body?.feedUrl ?? ''));
  if (!validation.ok || !validation.normalizedUrl) {
    return new Response(JSON.stringify({ error: validation.error }), { status: 400 });
  }

  try {
    const { ciphertext, iv } = await encryptFeedUrl(validation.normalizedUrl);
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { error: dbErr } = await adminClient.from('moodle_connections').upsert(
      {
        user_id: authData.user.id,
        encrypted_feed_url: ciphertext,
        encryption_iv: iv,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

    if (dbErr) {
      return new Response(JSON.stringify({ error: 'Failed to save connection.' }), {
        status: 500,
      });
    }

    return new Response(JSON.stringify({ connected: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Encryption error.' }), { status: 500 });
  }
});
