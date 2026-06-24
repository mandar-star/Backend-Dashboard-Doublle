'use client';

import React from 'react';
import { Icons } from './icons';
import { GlassCard, Pill, Avatar, StatTile, CardHead } from './ui';
import { Donut, PillBars, GradientProgress } from './charts';
import { useInView, useProgress, useCountUp } from './hooks';
import { displayName, archetype, meetingTypeLabel } from './helpers';
import type { ViewModel } from './types';

interface TabProps {
  vm: ViewModel;
  setTab: (tab: string) => void;
}

function Hero({ dominantState, briefed, projectCount }: { dominantState: string; briefed: number; projectCount: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1400);
  const pct = projectCount > 0 ? Math.round((briefed / projectCount) * 100) : 0;
  return (
    <div ref={ref} className="hero-card glass-card" style={{ animationDelay: '0ms' }}>
      <div className="hero-aurora" />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="eyebrow" style={{ color: 'rgba(255,255,255,0.7)' }}>Dominant funnel state</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
          <div className="font-display" style={{ fontSize: 38, fontWeight: 700, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1, textTransform: 'capitalize' }}>
            {dominantState}
          </div>
          <div className="font-display tnum" style={{ fontSize: 38, fontWeight: 700, color: 'rgba(255,255,255,0.9)' }}>{pct}%</div>
        </div>
        <div style={{ color: 'rgba(255,255,255,0.78)', fontSize: 14, marginTop: 12, maxWidth: 360 }}>
          {briefed} of {projectCount} project{projectCount === 1 ? '' : 's'} reached this stage — the funnel&rsquo;s leading state right now.
        </div>
        <div className="hero-bar" style={{ marginTop: 22 }}>
          <div className="hero-bar-fill" style={{ width: `${pct * p}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, color: 'rgba(255,255,255,0.72)', fontSize: 12.5 }}>
          <span className="tnum">{briefed} of {projectCount} projects</span>
          <span style={{ textTransform: 'capitalize' }}>{dominantState}</span>
        </div>
      </div>
    </div>
  );
}

const MEET_COLORS: Record<string, string> = { blue: '#2F6BFF', amber: '#F59E0B', green: '#16A34A', red: '#EF4444' };

function MeetingTile({ label, value, tone }: { label: string; value: number; tone: 'blue' | 'amber' | 'green' | 'red' }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const n = useCountUp(value, inView);
  const color = MEET_COLORS[tone] ?? MEET_COLORS.blue!;
  return (
    <div ref={ref} className="glass-card nested hoverable" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, boxShadow: `0 0 0 3px ${color}22` }} />
        <span className="eyebrow">{label}</span>
      </div>
      <div className="font-display tnum" style={{ fontSize: 30, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.02em', lineHeight: 1 }}>{n}</div>
    </div>
  );
}

function LegendRow({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: 11, height: 11, borderRadius: 3, background: color, flexShrink: 0 }} />
      <span style={{ fontSize: 13.5, color: 'var(--ink-soft)', fontWeight: 500 }}>{label}</span>
      <span className="font-display tnum" style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginLeft: 4 }}>{value}</span>
    </div>
  );
}

function StickyChip({ dauMau }: { dauMau: number }) {
  const tone = dauMau >= 30 ? 'green' : dauMau >= 10 ? 'amber' : 'red';
  const note = dauMau >= 30 ? '· healthy' : dauMau >= 10 ? '· watch' : '· needs attention';
  const bg = tone === 'green' ? 'rgba(22,163,74,0.14)' : tone === 'amber' ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.13)';
  const fg = tone === 'green' ? '#15803D' : tone === 'amber' ? '#B45309' : '#DC2626';
  return (
    <div className="sticky-chip" style={{ background: bg, color: fg }}>
      <Icons.TriangleAlert size={13} />
      <span>DAU/MAU </span>
      <span className="tnum" style={{ fontWeight: 700 }}>{dauMau}%</span>
      <span style={{ opacity: 0.7 }}>{note}</span>
    </div>
  );
}

export function DashboardTab({ vm, setTab }: TabProps) {
  const userCount = vm.users.length;
  const projectCount = vm.projects.length;
  const total = userCount || 1;
  const topType = vm.archTypes[0];
  const typePct = projectCount > 0 && topType ? Math.round((topType.count / projectCount) * 100) : 0;
  const briefPct = projectCount > 0 ? Math.round((vm.briefedProjects / projectCount) * 100) : 0;
  const dauPct = Math.round((vm.activity.dau / total) * 100);
  const wauPct = Math.round((vm.activity.wau / total) * 100);
  const mauPct = Math.round((vm.activity.mau / total) * 100);
  const dauMau = vm.activity.mau > 0 ? Math.round((vm.activity.dau / vm.activity.mau) * 100) : 0;
  const topMeetingType = vm.meetings.byType[0];

  return (
    <div className="tab-pane">
      <div className="grid-hero">
        <Hero dominantState={vm.dominantState} briefed={vm.briefedProjects} projectCount={projectCount} />
        <div className="stat-grid">
          <StatTile i={1} label="Users" value={userCount} icon="Users" tone="blue" spark={vm.usersSpark} />
          <StatTile i={2} label="Projects" value={projectCount} icon="FolderKanban" tone="violet" spark={vm.projectsSpark} />
          <StatTile i={3} label="Meetings scheduled" value={vm.meetings.scheduled} icon="CalendarClock" tone="amber" spark={vm.scheduledSpark} />
          <StatTile i={4} label="Meetings cancelled" value={vm.meetings.cancelled} icon="X" tone="red" deltaTone="red" spark={vm.cancelledSpark} />
        </div>
      </div>

      <div className="grid-3" style={{ marginTop: 20 }}>
        <GlassCard i={5} hover className="pad">
          <CardHead title="Signups" sub="Last 14 days" icon="TrendingUp" accent="blue"
            right={
              <div style={{ textAlign: 'right' }}>
                <div className="font-display tnum" style={{ fontSize: 26, fontWeight: 700, color: 'var(--ink)', lineHeight: 1 }}>{userCount}</div>
                <div className="eyebrow" style={{ marginTop: 2 }}>total</div>
              </div>
            } />
          <PillBars data={vm.signups} palette="blue" />
        </GlassCard>

        <GlassCard i={6} hover className="pad">
          <CardHead title="Brief completion" sub={`${vm.totalAnswers} answers across ${vm.briefedProjects} briefs`} icon="CircleCheck" accent="green" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 4 }}>
            <Donut pct={briefPct} size={150} thickness={15} palette="blue" sub="filled" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <LegendRow color="#2F6BFF" label="Filled briefs" value={vm.briefedProjects} />
              <LegendRow color="rgba(20,30,80,0.18)" label="Pending" value={Math.max(0, projectCount - vm.briefedProjects)} />
            </div>
          </div>
        </GlassCard>

        <GlassCard i={7} hover className="pad">
          <CardHead title="Project types" sub="Distribution by build type" icon="Layers" accent="violet" />
          <div style={{ marginTop: 6 }}>
            {topType
              ? <GradientProgress label={topType.label} count={topType.count} pct={typePct} palette="violet" sub={`· ${typePct}%`} />
              : <div className="muted-note">No projects yet.</div>}
          </div>
          {vm.archTypes.slice(1).length > 0
            ? <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {vm.archTypes.slice(1).map((t) => (
                  <GradientProgress key={t.label} label={t.label} count={t.count} pct={projectCount > 0 ? Math.round((t.count / projectCount) * 100) : 0} palette="blue" />
                ))}
              </div>
            : <div className="muted-note" style={{ marginTop: 18 }}>Other build types appear here as the catalog grows.</div>}
        </GlassCard>
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <GlassCard i={8} hover className="pad">
          <CardHead title="Active users" sub={`of ${userCount} total`} icon="Users" accent="blue" right={<StickyChip dauMau={dauMau} />} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 6 }}>
            <GradientProgress label="Daily active" count={vm.activity.dau} pct={dauPct} palette="ink" max={100} />
            <GradientProgress label="Weekly active" count={vm.activity.wau} pct={wauPct} palette="blue" max={100} />
            <GradientProgress label="Monthly active" count={vm.activity.mau} pct={mauPct} palette="violet" max={100} />
          </div>
        </GlassCard>

        <GlassCard i={9} hover className="pad">
          <CardHead title="Meetings" sub="Discovery call pipeline" icon="CalendarClock" accent="amber"
            right={<button className="link-btn" onClick={() => setTab('Meetings')}>View details<Icons.ArrowRight size={14} /></button>} />
          <div className="meet-grid">
            <MeetingTile label="Scheduled" value={vm.meetings.scheduled} tone="blue" />
            <MeetingTile label="Requested" value={vm.meetings.requested} tone="amber" />
            <MeetingTile label="Completed" value={vm.meetings.completed} tone="green" />
            <MeetingTile label="Cancelled" value={vm.meetings.cancelled} tone="red" />
          </div>
          {topMeetingType && (
            <div style={{ marginTop: 16 }}>
              <GradientProgress label={meetingTypeLabel(topMeetingType.key)} count={topMeetingType.count} pct={100} palette="amber" sub="· total" />
            </div>
          )}
        </GlassCard>
      </div>

      <div className="grid-3" style={{ marginTop: 20 }}>
        <GlassCard i={10} hover className="pad">
          <CardHead title="Recent users" sub="Newest signups" icon="Users" accent="blue" />
          <div className="row-list">
            {vm.users.slice(0, 5).map((u, idx) => (
              <div key={u.id} className="user-row">
                <Avatar name={u.name} email={u.email} idx={idx} size={34} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="row-name">{displayName(u)}</div>
                  <div className="row-sub">{u.email}</div>
                </div>
                {u.orgName
                  ? <Pill label={u.orgName} dot>{u.orgName}</Pill>
                  : <span className="row-sub" style={{ fontStyle: 'italic' }}>no org</span>}
              </div>
            ))}
            {vm.users.length === 0 && <div className="muted-note" style={{ padding: '14px 0' }}>No signups yet.</div>}
          </div>
        </GlassCard>

        <GlassCard i={11} hover className="pad">
          <CardHead title="Recent projects" sub="Latest briefs" icon="FolderKanban" accent="violet" />
          <div className="row-list">
            {vm.projects.slice(0, 5).map((pr) => (
              <div key={pr.id} className="user-row">
                <div className="proj-code">{(pr.code ?? '—').replace('DBLE-', '')}</div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="row-name" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{pr.title || archetype(pr.archetype)}</div>
                  <div className="row-sub">{(pr.creatorName || '—') + ' · ' + (pr.orgName || '—')}</div>
                </div>
                <Pill label={pr.state ?? ''} dot>{(pr.state ?? '—').replace(/_/g, ' ')}</Pill>
              </div>
            ))}
            {vm.projects.length === 0 && <div className="muted-note" style={{ padding: '14px 0' }}>No projects yet.</div>}
          </div>
        </GlassCard>

        <GlassCard i={12} hover className="pad rejected-card">
          <div className="rejected-head">
            <div className="head-ico" style={{ color: '#B45309', background: 'rgba(245,158,11,0.16)' }}>
              <Icons.TriangleAlert size={16} />
            </div>
            <div>
              <div className="card-title">Personal-email signups</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-faint)', marginTop: 2 }}>Work-email gate</div>
            </div>
            <div className="font-display tnum" style={{ fontSize: 30, fontWeight: 700, color: '#B45309', marginLeft: 'auto' }}>{vm.personalUsers.length}</div>
          </div>
          {vm.personalUsers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-ico"><Icons.Inbox size={22} /></div>
              <div style={{ fontWeight: 600, color: 'var(--ink-soft)' }}>No personal-email sign-ups</div>
              <div className="muted-note" style={{ textAlign: 'center', marginTop: 4 }}>Personal-email signups surface here when they slip past the gate.</div>
            </div>
          ) : (
            <div className="row-list" style={{ marginTop: 8 }}>
              {vm.personalUsers.slice(0, 5).map((u, idx) => (
                <div key={u.id} className="user-row">
                  <Avatar name={u.name} email={u.email} idx={idx} size={34} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="row-name">{displayName(u)}</div>
                    <div className="row-sub">{u.email}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
