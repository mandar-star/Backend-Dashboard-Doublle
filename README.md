# Backend Dashboard — Doublle

Live admin dashboard for the Doublle platform. Cross-tenant view of users,
projects & briefs, and discovery-call meetings, with an analytics tab
(conversion funnel, signups trend, platform demand, idea maturity).

Built with **Next.js 14 (App Router)**, **React 18**, **TypeScript** (strict),
**Supabase** (service-role reads), and hand-built SVG charts ("Aurora Glass" UI).

## Stack

- Next.js `14.2.5`, React `18.3.1`, TypeScript `5.5.4` (strict + `noUncheckedIndexedAccess`)
- Supabase JS + SSR — service-role client for cross-org reads
- `lucide-react` icons, `recharts` (legacy), Tailwind for the login page

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3003
```

### Environment

| Var | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key (session/auth) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service-role key (RLS-bypassing reads) — server only |
| `ADMIN_EMAIL` | The single email allowed to view the dashboard |

## Routes

- `/` — dashboard (redirects to `/login` if not the admin)
- `/login` — admin sign-in
- `/api/overview` — aggregated live data (polled)
- `/api/brief?projectId=…` — full brief Q&A for one project
- `/api/logout` — clears the admin session

## Scripts

- `npm run dev` — dev server on :3003
- `npm run build` / `npm run start` — production build / serve
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — Next lint

> Extracted as a standalone app from the Doublle monorepo; the two shared
> helpers it used (`getServiceSupabase`, `isPersonalEmail`) are vendored under
> `app/lib/`.
