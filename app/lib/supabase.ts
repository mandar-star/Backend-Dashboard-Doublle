/**
 * Supabase clients for the admin dashboard.
 *
 *   getSessionClient() — cookie-backed, anon key. Used only to read the signed-in
 *                        admin's session (auth.getUser) and to sign in/out.
 *   getServiceSupabase() — service-role key, RLS bypassed. Used for every data
 *                          read so the dashboard can see all orgs cross-tenant.
 *                          Server-only; never import into a 'use client' file.
 */
import { cookies } from 'next/headers';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Service-role client. Bypasses RLS — server-only (route handlers / RSC).
 * Never import into a 'use client' file. Vendored from the Doublle monorepo
 * `@doublle/lib` so this dashboard repo is self-contained.
 */
export function getServiceSupabase(): SupabaseClient {
  return createClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Dedicated cookie name so the dashboard session never clobbers the client or
// internal apps when several run on localhost (cookies scope to host, not port).
const COOKIE_NAME = 'sb-doublle-admin';

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

export function getSessionClient() {
  const cookieStore = cookies();
  return createServerClient(
    env('NEXT_PUBLIC_SUPABASE_URL'),
    env('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
    {
      cookieOptions: { name: COOKIE_NAME },
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try { cookieStore.set({ name, value, ...options }); } catch { /* RSC read-only */ }
        },
        remove(name: string, options: CookieOptions) {
          try { cookieStore.set({ name, value: '', ...options }); } catch { /* RSC read-only */ }
        },
      },
    },
  );
}
