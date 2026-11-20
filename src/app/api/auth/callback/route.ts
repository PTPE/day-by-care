import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import createSupabaseServer from '@/utils/supabase/supabase-server';

/** 只接受站內單一路徑（/foo），擋掉 //evil.com、/\evil.com、@evil.com 等外導 */
function getSafeNextPath(next: string | null) {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return '/';
  if (next.includes('\\')) return '/';

  const resolved = new URL(next, 'http://localhost');
  if (resolved.origin !== 'http://localhost') return '/';

  return `${resolved.pathname}${resolved.search}`;
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get('code');
  const next = getSafeNextPath(searchParams.get('next'));

  if (code) {
    const supabase = createSupabaseServer(cookies());
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host'); // original origin before load balancer
      const isLocalEnv = process.env.NODE_ENV === 'development';
      if (isLocalEnv || !forwardedHost) {
        return NextResponse.redirect(new URL(next, origin));
      }
      return NextResponse.redirect(new URL(next, `https://${forwardedHost}`));
    }
  }

  return NextResponse.redirect(origin);
}
