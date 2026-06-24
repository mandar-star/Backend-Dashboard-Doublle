import type {
  CountedItem, DayBucket, OverviewPayload, OverviewProject, OverviewUser, Tone, ViewModel,
} from './types';
import type { ActivityCounts, MeetingStats } from '../api/overview/route';

const ARCHETYPE_LABEL: Record<string, string> = {
  web: 'Web App', app: 'Mobile App', landing: 'Landing Page', dashboard: 'Dashboard',
};
const MEETING_TYPE_LABEL: Record<string, string> = {
  discovery_call: 'Discovery call', kickoff: 'Kickoff', review: 'Review', other: 'Other',
};

export const EMPTY_MEETINGS: MeetingStats = {
  total: 0, scheduled: 0, cancelled: 0, completed: 0, requested: 0, byType: [],
};
export const EMPTY_ACTIVITY: ActivityCounts = { dau: 0, wau: 0, mau: 0 };

export function fmtDateTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function archetype(a: string | null): string {
  if (!a) return '—';
  return ARCHETYPE_LABEL[a] ?? a;
}

export function meetingTypeLabel(t: string | null): string {
  if (!t) return '—';
  return MEETING_TYPE_LABEL[t] ?? t.replace(/_/g, ' ');
}

export function displayName(u: { name?: string | null; email?: string | null }): string {
  if (u.name && u.name.trim()) return u.name;
  const handle = (u.email ?? '').split('@')[0] ?? '';
  return handle.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || '—';
}

export function toneFor(s: string | null): Tone {
  const x = (s ?? '').toLowerCase();
  if (/(submit|done|complete|filled|confirmed|active)/.test(x)) return 'green';
  if (/(request|pending|wait|schedul|propos)/.test(x)) return 'amber';
  if (/(cancel|reject|fail|no_show)/.test(x)) return 'red';
  if (/thence/.test(x)) return 'violet';
  return 'blue';
}

export function downloadCsv(filename: string, rows: (string | number | null)[][]): void {
  const esc = (v: string | number | null): string => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function tally(items: (string | null)[], labeler: (k: string) => string): CountedItem[] {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = it || 'unknown';
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()]
    .map(([key, count]) => ({ label: labeler(key), count }))
    .sort((a, b) => b.count - a.count);
}

const DAY_KEYS = 14;

interface DayCell { key: string; bucket: DayBucket }

function emptyDays(): DayCell[] {
  const cells: DayCell[] = [];
  const now = new Date();
  for (let i = DAY_KEYS - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    cells.push({
      key: d.toISOString().slice(0, 10),
      bucket: { d: d.toLocaleDateString(undefined, { weekday: 'narrow' }), v: 0 },
    });
  }
  return cells;
}

export function build14DayBuckets(dates: (string | null)[]): DayBucket[] {
  const cells = emptyDays();
  const idx = new Map(cells.map((c, i) => [c.key, i]));
  for (const iso of dates) {
    if (!iso) continue;
    const i = idx.get(iso.slice(0, 10));
    const cell = i != null ? cells[i] : undefined;
    if (cell) cell.bucket.v++;
  }
  return cells.map((c) => c.bucket);
}

// Cumulative running total per day — used for the stat-tile sparklines.
export function build14DayCumulative(dates: (string | null)[]): number[] {
  const buckets = build14DayBuckets(dates);
  let running = 0;
  return buckets.map((b) => (running += b.v));
}

export function buildViewModel(data: OverviewPayload | null): ViewModel {
  const users = data?.users ?? [];
  const projects = data?.projects ?? [];
  const meetings = data?.meetings ?? EMPTY_MEETINGS;
  const meetingDetails = data?.meetingDetails ?? [];
  const activity = data?.activity ?? EMPTY_ACTIVITY;
  const insights = data?.briefInsights ?? { platforms: [], maturity: [], qaCompletion: [], briefedProjects: 0 };

  const states = tally(projects.map((p) => p.state), (k) => k.replace(/_/g, ' '));

  const cancelMap = new Map<string, number>();
  for (const m of meetingDetails) {
    if (m.cancelledAt == null && m.status !== 'cancelled') continue;
    const key = m.cancelledReason?.trim() || 'No reason given';
    cancelMap.set(key, (cancelMap.get(key) ?? 0) + 1);
  }

  const scheduledDates = meetingDetails
    .filter((m) => m.scheduledAt != null && m.cancelledAt == null)
    .map((m) => m.scheduledAt);
  const cancelledDates = meetingDetails
    .filter((m) => m.cancelledAt != null || m.status === 'cancelled')
    .map((m) => m.cancelledAt);

  return {
    users,
    workUsers:     users.filter((u) => !u.isPersonal),
    personalUsers: users.filter((u) => u.isPersonal),
    projects,
    meetings,
    meetingDetails,
    activity,
    signups:       build14DayBuckets(users.map((u) => u.signedUpAt)),
    funnel: [
      { label: 'Signups',            count: users.length },
      { label: 'Projects created',   count: projects.length },
      { label: 'Briefs submitted',   count: insights.briefedProjects },
      { label: 'Meetings requested', count: meetings.requested },
      { label: 'Meetings scheduled', count: meetings.scheduled },
      { label: 'Completed',          count: meetings.completed },
    ],
    platforms:     insights.platforms,
    maturity:      insights.maturity,
    qaCompletion:  insights.qaCompletion,
    briefedProjects: insights.briefedProjects,
    totalAnswers:  projects.reduce((s, p) => s + p.qaCount, 0),
    archTypes:     tally(projects.map((p) => p.archetype), archetype),
    states,
    cancelReasons: [...cancelMap.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
    meetingStatus: [
      { label: 'Requested', value: meetings.requested, palette: 'warn' },
      { label: 'Cancelled', value: meetings.cancelled, palette: 'bad' },
      { label: 'Scheduled', value: meetings.scheduled, palette: 'blue' },
      { label: 'Completed', value: meetings.completed, palette: 'ok' },
    ],
    dominantState: states[0]?.label ?? '—',
    usersSpark:     build14DayCumulative(users.map((u) => u.signedUpAt)).slice(-7),
    projectsSpark:  build14DayCumulative(projects.map((p) => p.createdAt)).slice(-7),
    scheduledSpark: build14DayCumulative(scheduledDates).slice(-7),
    cancelledSpark: build14DayCumulative(cancelledDates).slice(-7),
  };
}

export function initials(name: string | null, email?: string | null): string {
  const src = (name || email || '').trim();
  if (!src || src === '—') return '•';
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  const a = parts[0]?.[0] ?? '';
  const b = parts[1]?.[0] ?? '';
  return (a + b).toUpperCase() || src[0]?.toUpperCase() || '•';
}
