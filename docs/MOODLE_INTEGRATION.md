# Elevate — Moodle iCal Integration Guide

## 1. Where Students Find Their Moodle Calendar URL
> **Privacy Notice:** Your personal Moodle calendar subscription URL is a private credential that grants read access to your calendar feed. Never share it publicly.

1. Log in to **https://lms.ssn.edu.in**.
2. Open **Calendar** → **Export Calendar**.
3. Select **All events** and **Recent and next 60 days** (or **This month**).
4. Click **Get calendar URL** and copy the `https://lms.ssn.edu.in/...` link.
5. In Elevate, open **Profile → Moodle Integration**, paste the URL, and tap **Save Moodle Connection**.

## 2. Backend Architecture
- **Database (`supabase/migrations/003_moodle_integration.sql`)**: Stores `encrypted_feed_url` and `encryption_iv` in `public.moodle_connections` with RLS enabled and **no client-readable policies**.
- **Edge Functions (`supabase/functions/`)**:
  - `save-moodle-connection`: Validates `https://lms.ssn.edu.in`, encrypts with AES-256-GCM + fresh 12-byte IV, and upserts into `moodle_connections`.
  - `sync-moodle`: Decrypts the URL server-side, fetches `.ics` with SSRF/redirect/size/timeout guards, parses with `ical.js` (RFC 5545), and upserts into `public.deadlines` (`source = 'moodle'`, `external_id = UID`) while preserving `Completed` statuses.
  - `delete-moodle-connection`: Deletes only the authenticated user's connection.

## 3. Deployment & Secrets
1. Apply `supabase/migrations/003_moodle_integration.sql` in the Supabase SQL Editor.
2. Set the server-side encryption secret:
   ```bash
   supabase secrets set MOODLE_ENCRYPTION_KEY="your-strong-random-32-byte-secret"
   ```
3. Deploy the Edge Functions:
   ```bash
   supabase functions deploy save-moodle-connection
   supabase functions deploy sync-moodle
   supabase functions deploy delete-moodle-connection
   ```
4. Type-check the Deno Edge Functions before deploying:
   ```bash
   npm run check:edge
   ```

## 4. Known Limitations
- Manual synchronization only (no background sync in Phase 9).
- Requires live Supabase project, `003_moodle_integration.sql`, `MOODLE_ENCRYPTION_KEY` secret, and deployed Edge Functions.
