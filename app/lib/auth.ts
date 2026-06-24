/**
 * Access gate. The dashboard exposes every org's data, so only the single
 * ADMIN_EMAIL may view it. Both pages (requireAdmin) and API routes (isAdmin)
 * verify the signed-in Supabase user's email against ADMIN_EMAIL.
 */
import type { User } from '@supabase/supabase-js';
import { getSessionClient } from './supabase';

function adminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
}

export async function getAdminUser(): Promise<User | null> {
  const expected = adminEmail();
  if (!expected) return null;

  const supabase = getSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return null;

  return user.email.trim().toLowerCase() === expected ? user : null;
}
