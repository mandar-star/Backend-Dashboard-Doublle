'use client';

import React from 'react';
import { Icons, getIcon } from './icons';
import { useInView, useCountUp } from './hooks';
import { initials } from './helpers';
import type { Tone } from './types';

interface ToneStyle { bg: string; fg: string; dot: string }

export const PILL_TONES: Record<Tone, ToneStyle> = {
  green:  { bg: 'rgba(22,163,74,0.12)',  fg: '#15803D', dot: '#16A34A' },
  amber:  { bg: 'rgba(245,158,11,0.15)', fg: '#B45309', dot: '#F59E0B' },
  red:    { bg: 'rgba(239,68,68,0.12)',  fg: '#DC2626', dot: '#EF4444' },
  blue:   { bg: 'rgba(47,107,255,0.12)', fg: '#1D4ED8', dot: '#2F6BFF' },
  violet: { bg: 'rgba(139,92,246,0.13)', fg: '#7C3AED', dot: '#8B5CF6' },
  gray:   { bg: 'rgba(20,30,80,0.07)',   fg: '#5B668A', dot: '#9AA3C0' },
};

export function pillToneFor(label: string): Tone {
  const s = label.toLowerCase();
  if (/(submitted|done|complete|completed|filled|active|confirmed)/.test(s)) return 'green';
  if (/(requested|pending|waiting|scheduled|proposed)/.test(s)) return 'amber';
  if (/(cancel|reject|fail)/.test(s)) return 'red';
  if (/thence/.test(s)) return 'violet';
  if (/doublle/.test(s)) return 'blue';
  return 'gray';
}

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  i?: number;
  hover?: boolean;
  nested?: boolean;
  onClick?: () => void;
}

export function GlassCard({ children, className = '', style, i = 0, hover = false, nested = false, onClick }: GlassCardProps) {
  const cls = ['glass-card', nested ? 'nested' : '', hover ? 'hoverable' : '', className].filter(Boolean).join(' ');
  return (
    <div className={cls} onClick={onClick} style={{ animationDelay: `${i * 60}ms`, ...style }}>
      {children}
    </div>
  );
}

export function Label({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div className="eyebrow" style={style}>{children}</div>;
}

const AVATAR_HUES: [string, string][] = [
  ['#2F6BFF', '#6E8BFF'], ['#8B5CF6', '#C4B5FD'], ['#0EA5E9', '#7DD3FC'], ['#6366F1', '#A5B4FC'],
];

interface AvatarProps { name?: string | null; email?: string | null; size?: number; idx?: number }

export function Avatar({ name, email, size = 36, idx = 0 }: AvatarProps) {
  const pair = AVATAR_HUES[idx % AVATAR_HUES.length] ?? AVATAR_HUES[0]!;
  const [a, b] = pair;
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.36, fontWeight: 700, color: '#fff', letterSpacing: '0.01em',
      background: `linear-gradient(135deg, ${a}, ${b})`,
      boxShadow: `0 3px 10px ${a}40, inset 0 1px 1px rgba(255,255,255,0.4)`,
      fontFamily: 'var(--font-body)',
    }}>
      {initials(name ?? null, email)}
    </div>
  );
}

interface PillProps { children: React.ReactNode; tone?: Tone; dot?: boolean; label?: string }

export function Pill({ children, tone, dot = false, label }: PillProps) {
  const resolved = tone ?? pillToneFor(label ?? (typeof children === 'string' ? children : ''));
  const t = PILL_TONES[resolved];
  return (
    <span className="pill" style={{ background: t.bg, color: t.fg }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: '50%', background: t.dot, flexShrink: 0 }} />}
      {children}
    </span>
  );
}

const DOT_COLORS: Record<string, string> = {
  blue: '#2F6BFF', violet: '#8B5CF6', amber: '#F59E0B', red: '#EF4444', green: '#16A34A',
};

interface StatTileProps {
  label: string;
  value: number;
  suffix?: string;
  icon?: string;
  tone?: 'blue' | 'violet' | 'amber' | 'red' | 'green';
  delta?: string;
  deltaTone?: Tone;
  spark?: number[];
  i?: number;
}

export function StatTile({ label, value, suffix = '', icon, tone = 'blue', delta, deltaTone = 'green', spark, i = 0 }: StatTileProps) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const n = useCountUp(value, inView);
  const Ic = icon ? getIcon(icon) : null;
  const color = DOT_COLORS[tone] ?? DOT_COLORS.blue!;
  const dt = PILL_TONES[deltaTone];
  return (
    <div ref={ref} className="stat-tile glass-card nested hoverable" style={{ animationDelay: `${i * 60}ms` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {Ic && (
          <div className="stat-ico" style={{ color, background: `${color}1a` }}>
            <Ic size={17} />
          </div>
        )}
        {delta != null && (
          <span className="delta-chip" style={{ color: dt.fg, background: dt.bg }}>
            <Icons.TrendingUp size={12} />{delta}
          </span>
        )}
      </div>
      <div className="font-display tnum" style={{ fontSize: 32, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.02em', lineHeight: 1.05, marginTop: 12 }}>
        {n}{suffix}
      </div>
      <div className="eyebrow" style={{ marginTop: 6 }}>{label}</div>
      {spark && <MiniSpark data={spark} color={color} />}
    </div>
  );
}

export function MiniSpark({ data, color }: { data: number[]; color: string }) {
  const W = 120, H = 26;
  const max = Math.max(1, ...data);
  const step = data.length > 1 ? W / (data.length - 1) : W;
  const pts = data.map((v, i) => `${i * step},${H - (v / max) * (H - 4) - 2}`).join(' ');
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ marginTop: 10, display: 'block', overflow: 'visible' }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
    </svg>
  );
}

const ACCENT_COLORS: Record<string, string> = {
  blue: '#2F6BFF', violet: '#8B5CF6', amber: '#F59E0B', green: '#16A34A', red: '#EF4444',
};

interface CardHeadProps {
  title: string;
  sub?: string;
  right?: React.ReactNode;
  icon?: string;
  accent?: 'blue' | 'violet' | 'amber' | 'green' | 'red';
}

export function CardHead({ title, sub, right, icon, accent = 'blue' }: CardHeadProps) {
  const Ic = icon ? getIcon(icon) : null;
  const color = ACCENT_COLORS[accent] ?? ACCENT_COLORS.blue!;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
      <div style={{ display: 'flex', gap: 11, alignItems: 'center' }}>
        {Ic && (
          <div className="head-ico" style={{ color, background: `${color}14` }}>
            <Ic size={16} />
          </div>
        )}
        <div>
          <div className="card-title">{title}</div>
          {sub && <div style={{ fontSize: 12.5, color: 'var(--ink-faint)', marginTop: 2 }}>{sub}</div>}
        </div>
      </div>
      {right}
    </div>
  );
}

export function EarlyNote({ children }: { children?: React.ReactNode }) {
  return (
    <div className="early-note">
      <Icons.Sparkles size={12} />{children ?? 'Early data — chart scales as volume grows'}
    </div>
  );
}
