import { NextResponse } from 'next/server';
import { getAdminUser } from '@/app/lib/auth';
import { getServiceSupabase } from '@/app/lib/supabase';
import { extractQA } from '@/app/lib/brief';
import { isPersonalEmail } from '@/app/lib/work-email';

// Always run fresh — this endpoint is polled for live data.
export const dynamic = 'force-dynamic';

const MAX_ROWS = 1000;

export interface OverviewUser {
  id:          string;
  name:        string | null;
  email:       string | null;
  orgName:     string | null;
  signedUpAt:  string | null;   // ISO; account creation
  lastLoginAt: string | null;   // ISO; auth.users.last_sign_in_at
  isPersonal:  boolean;         // signed up with a personal/disposable email → rejected by the work-email gate
}

export interface OverviewProject {
  id:          string;
  code:        string | null;
  title:       string | null;
  archetype:   string | null;
  state:       string | null;
  complexity:  string | null;
  createdAt:   string | null;
  creatorName: string | null;
  orgName:     string | null;
  qaCount:     number;          // answered questions extractable from the brief
}

export interface MeetingStats {
  total:     number;
  scheduled: number;   // has a confirmed slot and not cancelled
  cancelled: number;
  completed: number;
  requested: number;   // proposed, awaiting a confirmed slot
  byType:    { key: string; count: number }[];
}

export interface ActivityCounts {
  dau: number;   // active in last 1 day  (by last_sign_in_at)
  wau: number;   // active in last 7 days
  mau: number;   // active in last 30 days
}

export interface MeetingDetail {
  id:               string;
  projectCode:      string | null;
  projectTitle:     string | null;
  type:             string | null;   // meeting_type, e.g. discovery_call
  status:           string | null;
  topic:            string | null;
  scheduledAt:      string | null;
  cancelledAt:      string | null;
  cancelledReason:  string | null;   // free-text reason if the canceller gave one
  completedAt:      string | null;
  proposedByName:   string | null;   // who proposed/created the meeting
  pickedByName:     string | null;   // who confirmed the slot (scheduled it)
  attendeeName:     string | null;   // booker name from the scheduling payload
  attendeeEmail:    string | null;
}

export interface Counted { label: string; count: number }

export interface BriefInsights {
  platforms:       Counted[];   // platform demand aggregated across submitted briefs
  maturity:        Counted[];   // "how mature is the idea" distribution
  qaCompletion:    { question: string; answered: number }[]; // answered count per canonical question
  briefedProjects: number;      // projects with at least one answered question
}

export interface OverviewPayload {
  users:          OverviewUser[];
  projects:       OverviewProject[];
  meetings:       MeetingStats;
  meetingDetails: MeetingDetail[];
  activity:       ActivityCounts;
  briefInsights:  BriefInsights;
  fetchedAt:      string;
}

const DAY_MS = 86_400_000;

// Split a free-text answer that lists multiple values (platforms, etc.).
function splitMulti(answer: string): string[] {
  return answer
    .split(/,|\band\b|\n|•|\u2022|\//gi)
    .map((s) => s.trim())
    .filter(Boolean);
}

function tallyCounted(items: string[]): Counted[] {
  const m = new Map<string, number>();
  for (const it of items) m.set(it, (m.get(it) ?? 0) + 1);
  return [...m.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const svc = getServiceSupabase();

  const [usersRes, orgsRes, projectsRes, meetingsRes, authRes] = await Promise.all([
    svc.from('users')
      .select('id, email, display_name, created_at, default_org_id')
      .order('created_at', { ascending: false })
      .limit(MAX_ROWS),
    svc.from('organizations').select('id, name'),
    svc.from('projects')
      .select('id, code, title, archetype, state, complexity, created_at, created_by_user_id, org_id, brief_content')
      .order('created_at', { ascending: false })
      .limit(MAX_ROWS),
    svc.from('meetings')
      .select('id, project_id, status, scheduled_at, cancelled_at, cancelled_reason, completed_at, meeting_type, topic, proposed_by_user_id, picked_by_user_id, attendee_name, attendee_email')
      .order('created_at', { ascending: false })
      .limit(MAX_ROWS),
    svc.auth.admin.listUsers({ page: 1, perPage: MAX_ROWS }),
  ]);

  const firstError = usersRes.error || orgsRes.error || projectsRes.error || meetingsRes.error;
  if (firstError) {
    return NextResponse.json({ error: firstError.message }, { status: 500 });
  }

  const orgNameById = new Map<string, string | null>(
    (orgsRes.data ?? []).map((o) => [o.id as string, (o.name as string) ?? null]),
  );

  // auth.users carries last_sign_in_at; merge it into the profile rows by id.
  const lastLoginById = new Map<string, string | null>(
    (authRes.data?.users ?? []).map((u) => [u.id, u.last_sign_in_at ?? null]),
  );

  const userNameById = new Map<string, string | null>();

  const users: OverviewUser[] = (usersRes.data ?? []).map((u) => {
    const name = (u.display_name as string) ?? null;
    const email = (u.email as string) ?? null;
    userNameById.set(u.id as string, name);
    return {
      id:          u.id as string,
      name,
      email,
      orgName:     u.default_org_id ? (orgNameById.get(u.default_org_id as string) ?? null) : null,
      signedUpAt:  (u.created_at as string) ?? null,
      lastLoginAt: lastLoginById.get(u.id as string) ?? null,
      isPersonal:  email ? isPersonalEmail(email) : false,
    };
  });

  const projects: OverviewProject[] = (projectsRes.data ?? []).map((p) => ({
    id:          p.id as string,
    code:        (p.code as string) ?? null,
    title:       (p.title as string) ?? null,
    archetype:   (p.archetype as string) ?? null,
    state:       (p.state as string) ?? null,
    complexity:  (p.complexity as string) ?? null,
    createdAt:   (p.created_at as string) ?? null,
    creatorName: p.created_by_user_id ? (userNameById.get(p.created_by_user_id as string) ?? null) : null,
    orgName:     p.org_id ? (orgNameById.get(p.org_id as string) ?? null) : null,
    qaCount:     extractQA(p.brief_content).length,
  }));

  // Brief-derived analytics: parse each brief once, aggregate platforms,
  // idea maturity, and per-question completion.
  const platformValues: string[] = [];
  const maturityValues: string[] = [];
  const answeredByQuestion = new Map<string, number>();
  let briefedProjects = 0;

  for (const p of projectsRes.data ?? []) {
    const qa = extractQA(p.brief_content);
    if (qa.length > 0) briefedProjects++;
    for (const { q, a } of qa) {
      const ql = q.toLowerCase();
      if (ql.includes('platform')) platformValues.push(...splitMulti(a));
      else if (ql.includes('mature') || ql.includes('idea right now')) maturityValues.push(a.trim());
      answeredByQuestion.set(q, (answeredByQuestion.get(q) ?? 0) + 1);
    }
  }

  const briefInsights: BriefInsights = {
    platforms:    tallyCounted(platformValues),
    maturity:     tallyCounted(maturityValues),
    qaCompletion: [...answeredByQuestion.entries()]
      .map(([question, answered]) => ({ question, answered }))
      .sort((a, b) => b.answered - a.answered),
    briefedProjects,
  };

  const meetingRows = meetingsRes.data ?? [];
  const typeCounts = new Map<string, number>();
  for (const m of meetingRows) {
    const key = (m.meeting_type as string) || 'other';
    typeCounts.set(key, (typeCounts.get(key) ?? 0) + 1);
  }
  const meetings: MeetingStats = {
    total:     meetingRows.length,
    cancelled: meetingRows.filter((m) => m.cancelled_at != null || m.status === 'cancelled').length,
    completed: meetingRows.filter((m) => m.completed_at != null || m.status === 'completed').length,
    scheduled: meetingRows.filter((m) => m.scheduled_at != null && m.cancelled_at == null).length,
    requested: meetingRows.filter((m) => m.status === 'requested').length,
    byType:    [...typeCounts.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count),
  };

  const projectMetaById = new Map<string, { code: string | null; title: string | null }>(
    projects.map((p) => [p.id, { code: p.code, title: p.title }]),
  );

  const meetingDetails: MeetingDetail[] = meetingRows.map((m) => {
    const meta = m.project_id ? projectMetaById.get(m.project_id as string) : undefined;
    return {
      id:              m.id as string,
      projectCode:     meta?.code ?? null,
      projectTitle:    meta?.title ?? null,
      type:            (m.meeting_type as string) ?? null,
      status:          (m.status as string) ?? null,
      topic:           (m.topic as string) ?? null,
      scheduledAt:     (m.scheduled_at as string) ?? null,
      cancelledAt:     (m.cancelled_at as string) ?? null,
      cancelledReason: (m.cancelled_reason as string) ?? null,
      completedAt:     (m.completed_at as string) ?? null,
      proposedByName:  m.proposed_by_user_id ? (userNameById.get(m.proposed_by_user_id as string) ?? null) : null,
      pickedByName:    m.picked_by_user_id ? (userNameById.get(m.picked_by_user_id as string) ?? null) : null,
      attendeeName:    (m.attendee_name as string) ?? null,
      attendeeEmail:   (m.attendee_email as string) ?? null,
    };
  });

  const now = Date.now();
  const activeWithin = (days: number) =>
    (authRes.data?.users ?? []).filter((u) => {
      if (!u.last_sign_in_at) return false;
      return now - new Date(u.last_sign_in_at).getTime() <= days * DAY_MS;
    }).length;
  const activity: ActivityCounts = {
    dau: activeWithin(1),
    wau: activeWithin(7),
    mau: activeWithin(30),
  };

  const payload: OverviewPayload = {
    users,
    projects,
    meetings,
    meetingDetails,
    activity,
    briefInsights,
    fetchedAt: new Date().toISOString(),
  };

  return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } });
}
