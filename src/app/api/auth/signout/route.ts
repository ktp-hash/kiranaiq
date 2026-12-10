import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  } catch {
    // Ignore sign-out errors in demo mode
  }

  const origin = new URL(request.url).origin;
  const response = NextResponse.json({ ok: true, redirectTo: `${origin}/` });
  response.cookies.delete('kiranaiq_demo_shop');
  return response;
}

export async function GET(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  } catch {
    // Ignore
  }

  const homeUrl = new URL('/', request.url);
  const response = NextResponse.redirect(homeUrl);
  response.cookies.delete('kiranaiq_demo_shop');
  return response;
}
