'use server';

import { redirect } from 'next/navigation';
import { getSessionClient } from '@/app/lib/supabase';

export interface LoginState { error: string | null }

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  const allowed = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  if (!allowed) return { error: 'Dashboard not configured (ADMIN_EMAIL missing).' };

  // Reject before hitting Supabase so non-admins get no signal about accounts.
  if (email !== allowed) return { error: 'This account is not authorized.' };

  const supabase = getSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: 'Invalid email or password.' };

  redirect('/');
}
