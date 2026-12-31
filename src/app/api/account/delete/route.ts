import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { serverKey } from '@/lib/server-key';

/**
 * Deletes the auth.users row after unwavering.delete_my_data() has wiped
 * app tables. Requires SUPABASE_SECRET_KEY (or the old SUPABASE_SERVICE_ROLE_KEY) on the server.
 */
export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization') ?? '';
  const jwt = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!jwt) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = serverKey();
  if (!url || !anon) {
    return NextResponse.json({ error: 'Misconfigured' }, { status: 500 });
  }

  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!service) {
    return NextResponse.json({
      ok: true,
      authDeleted: false,
      note: 'App data deleted. Auth user remains until service role is configured.',
    });
  }

  const admin = createClient(url, service, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await admin.auth.admin.deleteUser(userData.user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, authDeleted: true });
}
