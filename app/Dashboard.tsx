'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icons, getIcon } from './dashboard/icons';
import { CSS } from './dashboard/styles';
import { buildViewModel } from './dashboard/helpers';
import { useClock } from './dashboard/hooks';
import { DashboardTab } from './dashboard/DashboardTab';
import { AnalyticsTab } from './dashboard/AnalyticsTab';
import { UsersTab } from './dashboard/UsersTab';
import { ProjectsTab } from './dashboard/ProjectsTab';
import { MeetingsTab } from './dashboard/MeetingsTab';
import type { OverviewPayload, Theme } from './dashboard/types';

const POLL_MS = 5000;
const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

const TABS: { id: string; icon: string }[] = [
  { id: 'Dashboard', icon: 'LayoutGrid' },
  { id: 'Users', icon: 'Users' },
  { id: 'Projects', icon: 'FolderKanban' },
  { id: 'Meetings', icon: 'CalendarClock' },
  { id: 'Analytics', icon: 'ChartArea' },
];

export function Dashboard({ adminEmail }: { adminEmail: string }) {
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState('Dashboard');
  const [theme, setTheme] = useState<Theme>('light');
  const [fadeKey, setFadeKey] = useState(0);
  const clock = useClock();
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/overview', { cache: 'no-store' });
      if (!res.ok) {
        setError(res.status === 403 ? 'Session expired — refresh to sign in.' : `Load failed (${res.status}).`);
        return;
      }
      setData((await res.json()) as OverviewPayload);
      setError(null);
    } catch {
      setError('Network error while refreshing.');
    }
  }, []);

  useEffect(() => {
    load();
    timer.current = setInterval(load, POLL_MS);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [load]);

  useEffect(() => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = FONT_HREF;
    document.head.appendChild(l);
    return () => { document.head.removeChild(l); };
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login';
  }, []);

  const changeTab = useCallback((t: string) => {
    setTab((prev) => {
      if (t === prev) return prev;
      setFadeKey((k) => k + 1);
      return t;
    });
  }, []);

  const vm = useMemo(() => buildViewModel(data), [data]);

  let view: React.ReactNode = null;
  if (tab === 'Dashboard') view = <DashboardTab vm={vm} setTab={changeTab} />;
  else if (tab === 'Analytics') view = <AnalyticsTab vm={vm} />;
  else if (tab === 'Users') view = <UsersTab vm={vm} />;
  else if (tab === 'Projects') view = <ProjectsTab vm={vm} />;
  else if (tab === 'Meetings') view = <MeetingsTab vm={vm} />;

  return (
    <div className={`dash-root${theme === 'dark' ? ' dark' : ''}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="bg-atmosphere">
        <div className="blob b1" />
        <div className="blob b2" />
        <div className="blob b3" />
      </div>
      <div className="bg-noise" />

      <div className="app-shell">
        <div className="nav-wrap">
          <div className="brand">
            <span className="brand-dot" />
            <span className="brand-name font-display">Doublle</span>
          </div>
          <nav className="nav-pill">
            {TABS.map((t) => {
              const Ic = getIcon(t.icon);
              const active = tab === t.id;
              return (
                <button key={t.id} className={`nav-item${active ? ' active' : ''}`} onClick={() => changeTab(t.id)}>
                  {Ic && <Ic size={15} />}
                  <span>{t.id}</span>
                </button>
              );
            })}
          </nav>
          <div className="nav-right">
            <div className="clock-chip">
              <span className="live-dot" />
              <span style={{ color: 'var(--ink-soft)', fontWeight: 600 }}>Live</span>
              <span style={{ opacity: 0.4 }}>·</span>
              <span className="tnum" style={{ fontWeight: 600, color: 'var(--ink)' }}>{clock}</span>
            </div>
            <button className="icon-btn" onClick={() => setTheme((d) => (d === 'dark' ? 'light' : 'dark'))} title="Toggle theme">
              {theme === 'dark' ? <Icons.Sun size={17} /> : <Icons.Moon size={17} />}
            </button>
            <button className="btn-ghost signout" onClick={logout}>
              <Icons.LogOut size={14} /><span>Sign out</span>
            </button>
          </div>
        </div>

        <header className="page-header">
          <div className="header-eyebrow">
            <span className="live-dot" />
            Admin console
          </div>
          <h1 className="welcome font-display">Welcome back</h1>
          <div className="header-sub">
            <Icons.Mail size={15} />
            <span>{adminEmail || 'admin@doublle.com'}</span>
            <span className="header-divider" />
            <span className="tnum">{vm.users.length} users</span>
            <span className="header-divider" />
            <span className="tnum">{vm.projects.length} projects</span>
            <span className="header-divider" />
            <span className="tnum">{vm.meetings.total} meetings</span>
          </div>
          {error && (
            <div style={{ marginTop: 14, fontSize: 13, color: 'var(--bad)', fontWeight: 600 }}>{error}</div>
          )}
        </header>

        <main key={fadeKey} className="tab-content fade-in">{view}</main>

        <footer className="page-footer">
          <span>Doublle · guided client-intake &amp; lead-qualification</span>
          <span className="footer-org">for Thence</span>
        </footer>
      </div>
    </div>
  );
}
