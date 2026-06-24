'use client';

import React from 'react';
import { Icons } from './icons';
import { GlassCard, CardHead, EarlyNote } from './ui';
import { Donut, RadialMulti, AreaChart, RankedBars, GradientProgress, Funnel } from './charts';
import { useInView, useProgress } from './hooks';
import type { PaletteName, ViewModel } from './types';

const MATURITY_HUES = ['#2F6BFF', '#8B5CF6', '#0EA5E9'];
const PALETTE_COLOR: Record<string, string> = {
  warn: '#F59E0B', bad: '#EF4444', blue: '#2F6BFF', ok: '#16A34A', violet: '#8B5CF6', ink: '#0E1633',
};
const FUTURE_STATES = ['Draft', 'In Review', 'Discovery', 'Engaged', 'Completed'];

function StatStrip({ vm }: { vm: ViewModel }) {
  const items: { label: string; value: number; tone: string }[] = [
    { label: 'Signups', value: vm.users.length, tone: '#2F6BFF' },
    { label: 'Briefs filled', value: vm.briefedProjects, tone: '#16A34A' },
    { label: 'Answers', value: vm.totalAnswers, tone: '#8B5CF6' },
    { label: 'Weekly active', value: vm.activity.wau, tone: '#0EA5E9' },
    { label: 'Meetings', value: vm.meetings.total, tone: '#F59E0B' },
  ];
  return (
    <div className="analytics-strip glass-card" style={{ animationDelay: '0ms' }}>
      {items.map((it) => (
        <div key={it.label} className="strip-cell">
          <div className="font-display tnum" style={{ fontSize: 28, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.02em' }}>{it.value}</div>
          <div className="eyebrow" style={{ marginTop: 4 }}>{it.label}</div>
          <span className="strip-bar" style={{ background: it.tone }} />
        </div>
      ))}
    </div>
  );
}

interface Step { from: string; to: string; conv: number }

function biggestDropoffs(funnel: ViewModel['funnel']): Step[] {
  const steps: Step[] = [];
  for (let i = 1; i < funnel.length; i++) {
    const prev = funnel[i - 1];
    const cur = funnel[i];
    if (!prev || !cur) continue;
    const conv = prev.count === 0 ? 0 : Math.round((cur.count / prev.count) * 100);
    steps.push({ from: prev.label, to: cur.label, conv });
  }
  return [...steps].sort((a, b) => a.conv - b.conv).slice(0, 2);
}

function DropoffRow({ idx, label, question, pct }: { idx: number; label: string; question: string; pct: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1100);
  return (
    <div ref={ref} className="dropoff-row">
      <span className="dropoff-q font-display tnum">{label}</span>
      <span className="dropoff-text">{question}</span>
      <div className="dropoff-track">
        <div className="dropoff-fill" style={{ width: `${pct * p}%`, transitionDelay: `${idx * 30}ms` }} />
      </div>
      <span className="dropoff-pct font-display tnum">{pct}%</span>
    </div>
  );
}

function RingLegend({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <span style={{ width: 9, height: 9, borderRadius: '50%', background: color, flexShrink: 0, boxShadow: `0 0 0 3px ${color}22` }} />
      <span style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 500, flex: 1 }}>{label}</span>
      <span className="font-display tnum" style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>{value}</span>
    </div>
  );
}

export function AnalyticsTab({ vm }: { vm: ViewModel }) {
  const drops = biggestDropoffs(vm.funnel);
  const briefed = vm.briefedProjects || 1;
  const presentStates = new Set(vm.states.map((s) => s.label.toLowerCase()));
  const futureStates = FUTURE_STATES.filter((s) => !presentStates.has(s.toLowerCase()));
  const projectCount = vm.projects.length || 1;

  return (
    <div className="tab-pane">
      <StatStrip vm={vm} />

      <GlassCard i={1} className="pad" style={{ marginTop: 20 }}>
        <CardHead title="Conversion funnel" sub="Stage volume and step-to-step conversion" icon="Target" accent="blue"
          right={
            <div className="legend-inline">
              <span><i style={{ background: 'var(--ok)' }} />≥60%</span>
              <span><i style={{ background: 'var(--warn)' }} />25–59%</span>
              <span><i style={{ background: 'var(--bad)' }} />&lt;25%</span>
            </div>
          } />
        <Funnel stages={vm.funnel} />
        {drops.length > 0 && (
          <div className="funnel-callout">
            <Icons.TriangleAlert size={14} />
            <span>
              Biggest drop-offs:{' '}
              {drops.map((d, i) => (
                <React.Fragment key={`${d.from}-${d.to}`}>
                  <b>{d.from.toLowerCase()} → {d.to.toLowerCase()} ({d.conv}%)</b>
                  {i < drops.length - 1 ? ' and ' : ''}
                </React.Fragment>
              ))}
              {' '}— the conversion cliffs to fix.
            </span>
          </div>
        )}
      </GlassCard>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <GlassCard i={2} hover className="pad">
          <CardHead title="Signups trend" sub="Daily, last 14 days" icon="ChartArea" accent="blue"
            right={
              <div style={{ textAlign: 'right' }}>
                <div className="font-display tnum" style={{ fontSize: 24, fontWeight: 700, color: 'var(--ink)' }}>{vm.users.length}</div>
                <div className="eyebrow">total</div>
              </div>
            } />
          <AreaChart data={vm.signups} height={210} palette="blue" />
        </GlassCard>

        <GlassCard i={3} hover className="pad">
          <CardHead title="Brief drop-off by question" sub="Completion per question" icon="CircleCheck" accent="green" />
          {vm.qaCompletion.length > 0 ? (
            <div className="dropoff-list">
              {vm.qaCompletion.map((q, i) => (
                <DropoffRow key={i} idx={i} label={`Q${i + 1}`} question={q.question} pct={Math.min(100, Math.round((q.answered / briefed) * 100))} />
              ))}
            </div>
          ) : (
            <div className="muted-note" style={{ padding: '18px 0' }}>No brief answers recorded yet.</div>
          )}
          <EarlyNote>Per-question drop-off sharpens as brief volume grows.</EarlyNote>
        </GlassCard>
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <GlassCard i={4} hover className="pad">
          <CardHead title="Platform demand" sub="Aggregated across all briefs" icon="Layers" accent="violet" />
          {vm.platforms.length > 0
            ? <RankedBars items={vm.platforms} palette="violet" />
            : <div className="muted-note" style={{ padding: '18px 0' }}>No platform data yet.</div>}
        </GlassCard>

        <GlassCard i={5} hover className="pad">
          <CardHead title="Meeting status breakdown" sub={`${vm.meetings.total} discovery calls`} icon="CalendarClock" accent="amber" />
          <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <RadialMulti size={188} thickness={12} gap={7}
                items={vm.meetingStatus.map((s) => ({ label: s.label, value: s.value, palette: s.palette }))} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11, flex: 1, minWidth: 130 }}>
              {vm.meetingStatus.map((s) => (
                <RingLegend key={s.label} color={PALETTE_COLOR[s.palette] ?? '#2F6BFF'} label={s.label} value={s.value} />
              ))}
            </div>
          </div>
          <div className="sub-divider" />
          <div className="eyebrow" style={{ marginBottom: 12 }}>Cancellation reasons</div>
          {vm.cancelReasons.length > 0
            ? <RankedBars items={vm.cancelReasons} palette="bad" />
            : <div className="muted-note">No cancellations recorded.</div>}
        </GlassCard>
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <GlassCard i={6} hover className="pad">
          <CardHead title="Idea maturity" sub="&ldquo;How mature is the idea?&rdquo;" icon="Sparkles" accent="violet" />
          {vm.maturity.length > 0 ? (
            <>
              <div className="maturity-wrap">
                {vm.maturity.map((m, i) => (
                  <div key={m.label} className="maturity-pill" style={{ ['--mc' as string]: MATURITY_HUES[i % 3] }}>
                    <span className="maturity-count font-display tnum">{m.count}</span>
                    <span className="maturity-label">{m.label}</span>
                  </div>
                ))}
              </div>
              <div className="maturity-track">
                {vm.maturity.map((m, i) => (
                  <div key={m.label} style={{ flex: m.count, background: MATURITY_HUES[i % 3] }} />
                ))}
              </div>
            </>
          ) : (
            <div className="muted-note" style={{ padding: '18px 0' }}>No maturity signals captured yet.</div>
          )}
        </GlassCard>

        <GlassCard i={7} hover className="pad">
          <CardHead title="Project states" sub="Lifecycle distribution" icon="FolderKanban" accent="blue" />
          <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {vm.states.map((s) => (
              <GradientProgress key={s.label} label={s.label} count={s.count} pct={Math.round((s.count / projectCount) * 100)} palette="blue" sub={`· ${Math.round((s.count / projectCount) * 100)}%`} />
            ))}
            {vm.states.length === 0 && <div className="muted-note">No projects yet.</div>}
          </div>
          {futureStates.length > 0 && (
            <div className="states-future">
              {futureStates.map((s) => (
                <div key={s} className="future-state">
                  <span className="future-dot" />
                  <span>{s}</span>
                  <span className="tnum future-zero">0</span>
                </div>
              ))}
            </div>
          )}
          <div className="muted-note" style={{ marginTop: 14 }}>Downstream states are wired and populate as projects advance.</div>
        </GlassCard>
      </div>
    </div>
  );
}
