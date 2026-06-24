'use client';

import React, { useMemo, useState } from 'react';
import { GlassCard, Pill, Avatar, CardHead } from './ui';
import { Toolbar, Dropdown } from './TableParts';
import { fmtDateTime, meetingTypeLabel, downloadCsv } from './helpers';
import type { MeetingDetail, ViewModel } from './types';

const ALL = 'All statuses';

function whenFor(m: MeetingDetail): string | null {
  return m.scheduledAt ?? m.cancelledAt ?? m.completedAt ?? null;
}

export function MeetingsTab({ vm }: { vm: ViewModel }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(ALL);

  const statuses = useMemo(() => {
    const set = new Set<string>();
    vm.meetingDetails.forEach((m) => { if (m.status) set.add(m.status); });
    return [ALL, ...[...set].sort()];
  }, [vm.meetingDetails]);

  const filtered = useMemo(() => vm.meetingDetails.filter((m) => {
    const q = query.toLowerCase();
    const matchQ = !q
      || (m.attendeeName ?? '').toLowerCase().includes(q)
      || (m.attendeeEmail ?? '').toLowerCase().includes(q)
      || (m.proposedByName ?? '').toLowerCase().includes(q);
    const matchS = status === ALL || m.status === status;
    return matchQ && matchS;
  }), [vm.meetingDetails, query, status]);

  const exportCsv = () => downloadCsv('doublle-meetings.csv', [
    ['Type', 'Status', 'When', 'Proposed by', 'Attendee', 'Email', 'Cancel reason'],
    ...filtered.map((m) => [meetingTypeLabel(m.type), m.status, fmtDateTime(whenFor(m)), m.proposedByName ?? '—', m.attendeeName ?? '', m.attendeeEmail ?? '', m.cancelledReason ?? '—']),
  ]);

  return (
    <div className="tab-pane">
      <GlassCard i={0} className="pad">
        <CardHead title="Meetings" sub="Discovery call requests & outcomes" icon="CalendarClock" accent="amber" />
        <Toolbar query={query} setQuery={setQuery} placeholder="Search attendee or proposer…" onExport={exportCsv}
          summary={<span><b className="tnum">{vm.meetings.scheduled}</b> scheduled · <b className="tnum">{vm.meetings.cancelled}</b> cancelled · <b className="tnum">{vm.meetings.total}</b> total</span>}>
          <Dropdown value={status} options={statuses} onChange={setStatus} />
        </Toolbar>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {['Type', 'Status', 'When', 'Proposed by', 'Attendee', 'Cancel reason'].map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, idx) => {
                const when = whenFor(m);
                return (
                  <tr key={m.id} className="data-row">
                    <td><span className="row-sub">{meetingTypeLabel(m.type)}</span></td>
                    <td><Pill label={m.status ?? ''} dot>{(m.status ?? '—').replace(/_/g, ' ')}</Pill></td>
                    <td className="tnum" style={{ color: when ? 'var(--ink-soft)' : 'var(--ink-faint)' }}>{when ? fmtDateTime(when) : '—'}</td>
                    <td>{m.proposedByName ? <span className="row-sub">{m.proposedByName}</span> : <span style={{ color: 'var(--ink-faint)' }}>—</span>}</td>
                    <td>
                      <div className="cell-user">
                        <Avatar name={m.attendeeName} email={m.attendeeEmail} idx={idx} size={30} />
                        <div style={{ minWidth: 0 }}>
                          <div className="row-name" style={{ fontSize: 13 }}>{m.attendeeName ?? '—'}</div>
                          <div className="row-sub" style={{ fontSize: 11.5 }}>{m.attendeeEmail}</div>
                        </div>
                      </div>
                    </td>
                    <td>{m.cancelledReason ? <Pill tone="red">{m.cancelledReason}</Pill> : <span style={{ color: 'var(--ink-faint)' }}>—</span>}</td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: '28px 0' }}>No meetings match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
