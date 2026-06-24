import { NextRequest, NextResponse } from 'next/server';
import { getAdminUser } from '@/app/lib/auth';
import { getServiceSupabase } from '@/app/lib/supabase';
import { extractQA, type QA } from '@/app/lib/brief';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface BriefDetailPayload {
  projectId:    string;
  code:         string | null;
  title:        string | null;
  archetype:    string | null;
  state:        string | null;
  createdAt:    string | null;
  creatorName:  string | null;
  creatorEmail: string | null;
  orgName:      string | null;
  qa:           QA[];
}

export async function GET(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const projectId = req.nextUrl.searchParams.get('projectId') ?? '';
  if (!UUID_RE.test(projectId)) {
    return NextResponse.json({ error: 'Invalid projectId' }, { status: 400 });
  }

  const svc = getServiceSupabase();

  const { data: project, error } = await svc
    .from('projects')
    .select('id, code, title, archetype, state, created_at, brief_content, created_by_user_id, org_id')
    .eq('id', projectId)
    .maybeSingle();

  if (error)   return NextResponse.json({ error: error.message }, { status: 500 });
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const [creatorRes, orgRes] = await Promise.all([
    project.created_by_user_id
      ? svc.from('users').select('display_name, email').eq('id', project.created_by_user_id).maybeSingle()
      : Promise.resolve({ data: null }),
    project.org_id
      ? svc.from('organizations').select('name').eq('id', project.org_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const payload: BriefDetailPayload = {
    projectId:    project.id as string,
    code:         (project.code as string) ?? null,
    title:        (project.title as string) ?? null,
    archetype:    (project.archetype as string) ?? null,
    state:        (project.state as string) ?? null,
    createdAt:    (project.created_at as string) ?? null,
    creatorName:  (creatorRes.data?.display_name as string) ?? null,
    creatorEmail: (creatorRes.data?.email as string) ?? null,
    orgName:      (orgRes.data?.name as string) ?? null,
    qa:           extractQA(project.brief_content),
  };

  return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } });
}
