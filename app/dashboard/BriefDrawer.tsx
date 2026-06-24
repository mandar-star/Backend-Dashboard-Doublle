'use client';

import React, { useEffect, useState } from 'react';
import { Icons } from './icons';
import { Pill } from './ui';
import { archetype, fmtDateTime, displayName, downloadCsv } from './helpers';
import type { OverviewProject } from './types';
import type { BriefDetailPayload } from '../api/brief/route';

interface BriefDrawerProps {
  project: OverviewProject | null;
  onClose: () => void;
}

function MetaItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="meta-item">
      <div className="eyebrow">{label}</div>
      <div className="meta-val">{value}</div>
    </div>
  );
}

export function BriefDrawer({ project, onClose }: BriefDrawerProps) {
  const [detail, setDetail] = useState<BriefDetailPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!project) { setDetail(null); setError(null); return; }
    let active = true;
    setDetail(null);
    setError(null);
    (async () => {
      try {
        const res = await fetch(`/api/brief?projectId=${encodeURIComponent(project.id)}`, { cache: 'no-store' });
        if (!res.ok) { if (active) setError(`Could not load brief (${res.status}).`); return; }
        const json = (await res.json()) as BriefDetailPayload;
        if (active) setDetail(json);
      } catch {
        if (active) setError('Network error loading brief.');
      }
    })();
    return () => { active = false; };
  }, [project]);

  const exportBrief = () => {
    if (!detail || !project) return;
    downloadCsv(`${detail.code ?? project.code}-brief.csv`, [
      ['#', 'Question', 'Answer'],
      ...detail.qa.map((x, i) => [i + 1, x.q, x.a]),
    ]);
  };

  const open = project != null;
  const creator = detail?.creatorName || project?.creatorName || displayName({ email: detail?.creatorEmail ?? null });
  const org = detail?.orgName || project?.orgName || '—';
  const type = archetype(detail?.archetype ?? project?.archetype ?? null);
  const state = (detail?.state || project?.state || '').replace(/_/g, ' ') || '—';

  return (
    <>
      <div className={`drawer-backdrop${open ? ' open' : ''}`} onClick={onClose} />
      <aside className={`drawer${open ? ' open' : ''}`} role="dialog" aria-hidden={!open}>
        {project && (
          <div className="drawer-inner">
            <div className="drawer-head">
              <div style={{ flex: 1, minWidth: 0 }}>
                <span className="proj-code-tag tnum">{project.code}</span>
                <div className="drawer-title font-display">{project.title || 'Untitled project'}</div>
              </div>
              <button className="icon-btn" onClick={onClose} style={{ flexShrink: 0 }}>
                <Icons.X size={18} />
              </button>
            </div>

            <div className="drawer-meta">
              <MetaItem label="Created by" value={creator} />
              <MetaItem label="Org" value={<Pill label={org} dot>{org}</Pill>} />
              <MetaItem label="Type" value={<Pill tone="blue">{type}</Pill>} />
              <MetaItem label="State" value={<Pill tone="green" dot>{state}</Pill>} />
              <MetaItem label="Answers" value={<span className="tnum">{project.qaCount} / 10</span>} />
              <MetaItem label="Created" value={<span className="tnum">{fmtDateTime(detail?.createdAt ?? project.createdAt)}</span>} />
            </div>

            <div className="drawer-section-head">
              <span className="eyebrow">Brief — questions &amp; answers</span>
              {detail && detail.qa.length > 0 && (
                <button className="btn-ghost sm" onClick={exportBrief}>
                  <Icons.Download size={13} /> Export
                </button>
              )}
            </div>

            {error && (
              <div className="qa-item" style={{ color: 'var(--bad)' }}>{error}</div>
            )}
            {!detail && !error && (
              <div className="muted-note" style={{ textAlign: 'center', padding: '24px 0' }}>Loading brief…</div>
            )}

            {detail && (
              detail.qa.length > 0 ? (
                <div className="qa-list">
                  {detail.qa.map((item, i) => (
                    <div key={i} className="qa-item" style={{ animationDelay: `${i * 45}ms` }}>
                      <div className="qa-q">
                        <span className="qa-num font-display tnum">Q{i + 1}</span>
                        <span>{item.q}</span>
                      </div>
                      <div className="qa-a">
                        {item.a || <span style={{ color: 'var(--ink-faint)', fontStyle: 'italic' }}>—</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="muted-note" style={{ textAlign: 'center', padding: '24px 0' }}>No structured questions recorded for this brief.</div>
              )
            )}
          </div>
        )}
      </aside>
    </>
  );
}
