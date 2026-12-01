# Elevate Phase 9 — Moodle Integration Final Security & Code Review

**Audit Type:** Static Security & Code Review (No live SQL or Edge Functions executed)
**Verdict:** **READY AFTER FIXES**

---

## 1. Encryption & Key Management (`_shared/crypto.ts`)
- **INFO**: Uses Web Crypto `AES-GCM` with a 256-bit key derived via `SHA-256` from `Deno.env.get('MOODLE_ENCRYPTION_KEY')` and a fresh 12-byte `crypto.getRandomValues` IV per encryption. `AES-GCM` automatically verifies the authentication tag on `crypto.subtle.decrypt`.
- **LOW**: `crypto.ts` hashes `MOODLE_ENCRYPTION_KEY` with `SHA-256` without enforcing a minimum raw key length (e.g., `>= 32` characters). A short secret would still produce a 256-bit hash, but with low entropy.
  - **Fix**: Enforce `if (rawKey.length < 32) throw new Error(...)` in `getAesKey()`.

## 2. Database & RLS (`003_moodle_integration.sql`)
- **INFO**: `public.moodle_connections` has RLS enabled with **no client-readable policies**, preventing `anon` or `authenticated` clients from reading `encrypted_feed_url` or `encryption_iv` directly.
- **INFO**: `user_id` is `UNIQUE` and references `auth.users(id) ON DELETE CASCADE`.

## 3. Edge Function Auth & SSRF (`save-moodle-connection`, `sync-moodle`, `delete-moodle-connection`)
- **INFO**: All three Edge Functions derive `user_id` exclusively from `userClient.auth.getUser()` using the `Authorization` JWT header, never from client request bodies.
- **INFO**: `save-moodle-connection` and `sync-moodle` enforce `https://`, exact hostname `lms.ssn.edu.in`, and port `443` only, with `redirect: 'manual'` (validating every redirect hop) and a `10s` `AbortController` timeout.
- **MEDIUM**: In `sync-moodle/index.ts`, `const text = await res.text()` reads the entire response body into memory before checking `text.length > MAX_ICS_BYTES` (5MB). A malicious or misconfigured server could send a multi-hundred-MB payload before the check runs.
  - **Fix**: Check `res.headers.get('content-length')` first and stream/read chunks with a running byte counter capped at `MAX_ICS_BYTES`.

## 4. iCalendar Parsing & Deadline Mapping (`sync-moodle/index.ts`)
- **INFO**: Uses `npm:ical.js@2.0.1` for RFC 5545 parsing (handles folded lines, escaped text, timezones, and `STATUS:CANCELLED`).
- **INFO**: Preserves `Completed` Moodle deadlines and never overwrites `manual` deadlines.
- **LOW**: `sync-moodle` does not expand `RRULE` recurring events or `RECURRENCE-ID` overrides; it imports the base `VEVENT` `DTSTART`.

## 5. TypeScript & Deno Checking (`tsconfig.json`)
- **MEDIUM**: `supabase/functions` was excluded from `tsconfig.json` so `tsc --noEmit` would not fail on Deno globals/URL imports. As a result, Edge Functions are not independently type-checked in CI unless `deno check` is run.
  - **Fix**: Run `deno check supabase/functions/**/*.ts` in CI or local pre-deploy checks.

---

## Required Fixes Before Production Deployment
1. **Streaming size guard** in `supabase/functions/sync-moodle/index.ts`: **FIXED** — Added `Content-Length` pre-check and `ReadableStream` byte-capped reader (`MAX_ICS_BYTES = 5 * 1024 * 1024`) that cancels the reader immediately if accumulated bytes exceed 5 MB.
2. **Minimum key length check** (`>= 32` chars) in `supabase/functions/_shared/crypto.ts`: **FIXED** — Enforced `!rawKey || rawKey.length < 32` in `getAesKey()`.
3. **Independent Deno type checking**: **CONFIGURED** — Added `npm run check:edge` (`deno check` on all 3 Edge Function entry points) in `package.json` and documented it in `docs/MOODLE_INTEGRATION.md`.

## Post-Fix Validation Results
- `npx.cmd tsc --noEmit`: Passed with **0 errors**.
- `npx.cmd expo-doctor`: **20/20 checks passed**, no issues detected.
- `deno check ...`: **Not executed** (`deno` CLI is not installed in this environment). Live deployment and end-to-end Moodle `.ics` sync remain pending until `deno check`, migration `003`, `MOODLE_ENCRYPTION_KEY` secret, and Edge Function deployment are completed.
