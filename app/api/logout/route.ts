import { NextResponse } from 'next/server';
import { getSessionClient } from '@/app/lib/supabase';

export async function POST(): Promise<NextResponse> {
  const supabase = getSessionClient();
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
