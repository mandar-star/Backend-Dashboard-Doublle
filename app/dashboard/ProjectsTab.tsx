'use client';

import React, { useMemo, useState } from 'react';
import { Icons } from './icons';
import { GlassCard, Pill, CardHead } from './ui';
import { Toolbar } from './TableParts';
import { BriefDrawer } from './BriefDrawer';
import { archetype, fmtDateTime, downloadCsv } from './helpers';
import type { OverviewProject, ViewModel } from './types';

export function ProjectsTab({ vm }: { vm: ViewModel }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<OverviewProject | null>(null);

  const filtered = useMemo(() => vm.projects.filter((p) => {
    const q = query.toLowerCase();
    return !q
      || (p.title ?? '').toLowerCase().includes(q)
      || (p.code ?? '').toLowerCase().includes(q)
      || (p.creatorName ?? '').toLowerCase().includes(q);
  }), [vm.projects, query]);

  const exportCsv = () => downloadCsv('doublle-projects.csv', [
    ['Code', 'Project', 'Created by', 'Org', 'Type', 'State', 'Answers', 'Created'],
    ...filtered.map((p) => [p.code, p.title ?? '', p.creatorName ?? '', p.orgName ?? '', archetype(p.archetype), p.state, p.qaCount, fmtDateTime(p.createdAt)]),
  ]);

  return (
    <div className="tab-pane">
      <GlassCard i={0} className="pad">
        <CardHead title="Projects & Briefs" sub="Click a row to open the full brief" icon="FolderKanban" accent="violet" />
        <Toolbar query={query} setQuery={setQuery} placeholder="Search project, code or creator…" onExport={exportCsv}
          summary={<span><b className="tnum">{filtered.length}</b> of <b className="tnum">{vm.projects.length}</b></span>} />
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {['Project', 'Code', 'Created by', 'Org', 'Type', 'State', 'Answers', 'Created'].map((c) => (
                  <th key={c} className={c === 'Answers' ? 'num' : ''}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="data-row clickable" onClick={() => setOpen(p)}>
                  <td>
                    <div className="proj-name-cell">
                      <span className="row-name" style={{ maxWidth: 280, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>{p.title || 'Untitled project'}</span>
                      <span className="open-hint">Open brief<Icons.ArrowUpRight size={12} /></span>
                    </div>
                  </td>
                  <td><span className="proj-code-tag tnum">{p.code}</span></td>
                  <td><span className="row-sub">{p.creatorName ?? '—'}</span></td>
                  <td>{p.orgName ? <Pill label={p.orgName} dot>{p.orgName}</Pill> : <span className="row-sub" style={{ fontStyle: 'italic' }}>—</span>}</td>
                  <td><Pill tone="blue">{archetype(p.archetype)}</Pill></td>
                  <td><Pill label={p.state ?? ''} dot>{(p.state ?? '—').replace(/_/g, ' ')}</Pill></td>
                  <td className="num tnum">{p.qaCount}</td>
                  <td className="tnum" style={{ color: 'var(--ink-soft)' }}>{fmtDateTime(p.createdAt)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: '28px 0' }}>No projects match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <BriefDrawer project={open} onClose={() => setOpen(null)} />
    </div>
  );
}
