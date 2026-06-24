'use client';

import React, { useMemo, useState } from 'react';
import { Icons } from './icons';
import { GlassCard, Pill, Avatar, CardHead } from './ui';
import { Toolbar, Dropdown } from './TableParts';
import { displayName, fmtDateTime, downloadCsv } from './helpers';
import type { ViewModel } from './types';

const ALL = 'All orgs';
const NONE = 'No org';

export function UsersTab({ vm }: { vm: ViewModel }) {
  const [query, setQuery] = useState('');
  const [org, setOrg] = useState(ALL);

  const orgs = useMemo(() => {
    const set = new Set<string>();
    vm.users.forEach((u) => { if (u.orgName) set.add(u.orgName); });
    return [ALL, ...[...set].sort(), NONE];
  }, [vm.users]);

  const filtered = useMemo(() => vm.users.filter((u) => {
    const q = query.toLowerCase();
    const matchQ = !q || displayName(u).toLowerCase().includes(q) || (u.email ?? '').toLowerCase().includes(q);
    const matchO = org === ALL || (org === NONE ? !u.orgName : u.orgName === org);
    return matchQ && matchO;
  }), [vm.users, query, org]);

  const exportCsv = () => downloadCsv('doublle-users.csv', [
    ['Name', 'Email', 'Org', 'Signed up', 'Last login'],
    ...filtered.map((u) => [displayName(u), u.email ?? '', u.orgName ?? '—', fmtDateTime(u.signedUpAt), fmtDateTime(u.lastLoginAt)]),
  ]);

  return (
    <div className="tab-pane">
      <GlassCard i={0} className="pad">
        <CardHead title="Users" sub="Everyone who has signed up" icon="Users" accent="blue" />
        <Toolbar query={query} setQuery={setQuery} placeholder="Search name or email…" onExport={exportCsv}
          summary={<span><b className="tnum">{filtered.length}</b> of <b className="tnum">{vm.users.length}</b></span>}>
          <Dropdown value={org} options={orgs} onChange={setOrg} />
        </Toolbar>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {['Name', 'Email', 'Org', 'Signed up', 'Last login'].map((c, i) => (
                  <th key={c} className={i >= 3 ? 'num' : ''}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, idx) => (
                <tr key={u.id} className="data-row">
                  <td>
                    <div className="cell-user">
                      <Avatar name={u.name} email={u.email} idx={idx} size={32} />
                      <span className="row-name">{displayName(u)}</span>
                    </div>
                  </td>
                  <td><span className="mono-email">{u.email}</span></td>
                  <td>{u.orgName ? <Pill label={u.orgName} dot>{u.orgName}</Pill> : <span className="row-sub" style={{ fontStyle: 'italic' }}>—</span>}</td>
                  <td className="num tnum">{fmtDateTime(u.signedUpAt)}</td>
                  <td className="num tnum">{u.lastLoginAt ? fmtDateTime(u.lastLoginAt) : <span style={{ color: 'var(--ink-faint)' }}>—</span>}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: '28px 0' }}>No users match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <GlassCard i={4} className="pad rejected-card" style={{ marginTop: 20 }}>
        <div className="rejected-head">
          <div className="head-ico" style={{ color: '#B45309', background: 'rgba(245,158,11,0.16)' }}>
            <Icons.TriangleAlert size={16} />
          </div>
          <div>
            <div className="card-title">Personal-email signups</div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-faint)', marginTop: 2 }}>Flagged by the work-email gate</div>
          </div>
          <div className="font-display tnum" style={{ fontSize: 28, fontWeight: 700, color: '#B45309', marginLeft: 'auto' }}>{vm.personalUsers.length}</div>
        </div>
        {vm.personalUsers.length === 0 ? (
          <div className="empty-state" style={{ paddingTop: 18, paddingBottom: 18 }}>
            <div className="empty-ico"><Icons.Inbox size={22} /></div>
            <div style={{ fontWeight: 600, color: 'var(--ink-soft)' }}>No personal-email sign-ups</div>
          </div>
        ) : (
          <div className="table-scroll" style={{ marginTop: 8 }}>
            <table className="data-table">
              <tbody>
                {vm.personalUsers.map((u, idx) => (
                  <tr key={u.id} className="data-row">
                    <td>
                      <div className="cell-user">
                        <Avatar name={u.name} email={u.email} idx={idx} size={30} />
                        <span className="row-name">{displayName(u)}</span>
                      </div>
                    </td>
                    <td><span className="mono-email">{u.email}</span></td>
                    <td className="num tnum">{fmtDateTime(u.signedUpAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
