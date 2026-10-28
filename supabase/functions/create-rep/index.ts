// create-rep: lets an admin create a rep account.
//
// Runs on Supabase (Deno). It uses the project's secret key, which exists only on
// the server and never in the app. The caller must be signed in as an admin; the
// new account is confirmed straight away (no email needed) and gets the rep role.
// The admin shares the temporary password with the rep, who changes it in the app.

import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

/** The project's secret key: the new `sb_secret_` key if present, else the legacy service_role key. */
function secretKey(): string | undefined {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
    if (typeof keys.default === 'string') return keys.default;
  } catch {
    // Fall back to the legacy variable below.
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? undefined;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const url = Deno.env.get('SUPABASE_URL');
  const key = secretKey();
  if (!url || !key) return json({ error: 'server_not_configured' }, 500);

  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  // 1. The caller must be a signed-in admin.
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'not_signed_in' }, 401);
  const { data: caller, error: callerError } = await admin.auth.getUser(token);
  if (callerError || !caller.user) return json({ error: 'not_signed_in' }, 401);

  const { data: callerProfile } = await admin
    .from('profiles')
    .select('role')
    .eq('id', caller.user.id)
    .maybeSingle();
  if (callerProfile?.role !== 'admin') return json({ error: 'not_admin' }, 403);

  // 2. Validate the new rep's details.
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!EMAIL_PATTERN.test(email)) return json({ error: 'invalid_email' }, 400);
  if (fullName.length < 2 || fullName.length > 120) return json({ error: 'invalid_name' }, 400);
  if (password.length < MIN_PASSWORD_LENGTH) return json({ error: 'weak_password' }, 400);

  // 3. Create the confirmed account, then give it the rep role.
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (createError || !created.user) {
    const exists = /already|registered|exists/i.test(createError?.message ?? '');
    return json({ error: exists ? 'email_exists' : 'create_failed' }, exists ? 409 : 500);
  }

  const { error: roleError } = await admin.from('profiles').update({ role: 'rep' }).eq('id', created.user.id);
  if (roleError) return json({ error: 'role_failed', userId: created.user.id }, 500);

  await admin.from('audit_log').insert({
    actor_id: caller.user.id,
    action: 'rep.created',
    entity_type: 'profile',
    entity_id: created.user.id,
    details: { email },
  });

  return json({ ok: true, userId: created.user.id });
});
