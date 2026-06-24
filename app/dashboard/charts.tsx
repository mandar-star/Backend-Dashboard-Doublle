'use client';

import { useId, useRef, useState } from 'react';
import { useInView, useProgress } from './hooks';
import type { PaletteName } from './types';

type Pair = readonly [string, string];

const PALETTES: Record<PaletteName, Pair> = {
  blue:   ['#2F6BFF', '#6E8BFF'],
  violet: ['#8B5CF6', '#C4B5FD'],
  ok:     ['#16A34A', '#4ADE80'],
  warn:   ['#F59E0B', '#FCD34D'],
  bad:    ['#EF4444', '#FB7185'],
  ink:    ['#5B668A', '#9AA3C0'],
  amber:  ['#F59E0B', '#FCD34D'],
  green:  ['#16A34A', '#4ADE80'],
  red:    ['#EF4444', '#FB7185'],
};

function pal(name: PaletteName): Pair {
  return PALETTES[name] ?? PALETTES.blue;
}

interface GradStop { o: string; c: string; op?: number }
function GradDef({ id, stops, vertical = false }: { id: string; stops: GradStop[]; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? '0' : '1'} y2={vertical ? '1' : '0'}>
      {stops.map((s, i) => (
        <stop key={i} offset={s.o} stopColor={s.c} stopOpacity={s.op == null ? 1 : s.op} />
      ))}
    </linearGradient>
  );
}

interface Pt { x: number; y: number; v: number; d: string; i: number }

// Catmull-Rom -> cubic bezier smooth path through points.
function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return '';
  const first = pts[0];
  if (!first) return '';
  let d = `M ${first.x} ${first.y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i];
    const p2 = pts[i + 1];
    if (!p1 || !p2) continue;
    const p0 = pts[i - 1] ?? p1;
    const p3 = pts[i + 2] ?? p2;
    const t = 0.18;
    const c1x = p1.x + (p2.x - p0.x) * t;
    const c1y = p1.y + (p2.y - p0.y) * t;
    const c2x = p2.x - (p3.x - p1.x) * t;
    const c2y = p2.y - (p3.y - p1.y) * t;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/* ---- Donut / radial ring ---- */
interface DonutProps { pct?: number; size?: number; thickness?: number; palette?: PaletteName; label?: string; sub?: string }
export function Donut({ pct = 0, size = 170, thickness = 16, palette = 'blue', label, sub }: DonutProps) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1300);
  const uid = useId().replace(/:/g, '');
  const r = (size - thickness) / 2;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * ((pct / 100) * p);
  const [pa, pb] = pal(palette);
  return (
    <div ref={ref} style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs><GradDef id={`don-${uid}`} stops={[{ o: '0%', c: pa }, { o: '100%', c: pb }]} /></defs>
        <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(20,30,80,0.07)" strokeWidth={thickness} />
        <circle cx={c} cy={c} r={r} fill="none" stroke={`url(#don-${uid})`} strokeWidth={thickness} strokeLinecap="round" strokeDasharray={`${dash} ${circ}`} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div className="font-display tnum" style={{ fontSize: size * 0.2, fontWeight: 700, color: 'var(--ink)', lineHeight: 1, letterSpacing: '-0.02em' }}>
          {label != null ? label : `${Math.round(pct * p)}%`}
        </div>
        {sub && <div style={{ fontSize: 11, color: 'var(--ink-faint)', marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{sub}</div>}
      </div>
    </div>
  );
}

/* ---- Multi-ring radial (concentric) ---- */
interface RadialItem { label: string; value: number; palette: PaletteName }
export function RadialMulti({ items, size = 200, thickness = 13, gap = 6 }: { items: RadialItem[]; size?: number; thickness?: number; gap?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1300);
  const uid = useId().replace(/:/g, '');
  const c = size / 2;
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <div ref={ref} style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          {items.map((it, i) => {
            const [a, b] = pal(it.palette);
            return <GradDef key={i} id={`rm-${uid}-${i}`} stops={[{ o: '0%', c: a }, { o: '100%', c: b }]} />;
          })}
        </defs>
        {items.map((it, i) => {
          const r = c - thickness / 2 - i * (thickness + gap) - 2;
          const circ = 2 * Math.PI * r;
          const frac = (it.value / max) * p;
          return (
            <g key={i}>
              <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(20,30,80,0.06)" strokeWidth={thickness} />
              <circle cx={c} cy={c} r={r} fill="none" stroke={`url(#rm-${uid}-${i})`} strokeWidth={thickness} strokeLinecap="round" strokeDasharray={`${circ * frac} ${circ}`} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---- Smooth gradient area chart with floating tooltip ---- */
export function AreaChart({ data, height = 200, palette = 'blue', yMaxPad = 1.25 }: { data: { d: string; v: number }[]; height?: number; palette?: PaletteName; yMaxPad?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1400);
  const uid = useId().replace(/:/g, '');
  const [hover, setHover] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const W = 760;
  const H = height;
  const padX = 8;
  const padTop = 18;
  const padBot = 28;
  const max = Math.max(1, ...data.map((d) => d.v)) * yMaxPad;
  const stepX = (W - padX * 2) / Math.max(1, data.length - 1);
  const pts: Pt[] = data.map((d, i) => ({
    x: padX + i * stepX,
    y: padTop + (1 - d.v / max) * (H - padTop - padBot),
    v: d.v, d: d.d, i,
  }));
  const line = smoothPath(pts);
  const last = pts[pts.length - 1];
  const firstPt = pts[0];
  const area = last && firstPt ? `${line} L ${last.x} ${H - padBot} L ${firstPt.x} ${H - padBot} Z` : '';
  const [pa, pb] = pal(palette);

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    let bd = Infinity;
    pts.forEach((pt) => { const dd = Math.abs(pt.x - x); if (dd < bd) { bd = dd; best = pt.i; } });
    setHover(best);
  }
  const hp = hover != null ? pts[hover] : null;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div ref={wrapRef} onMouseMove={onMove} onMouseLeave={() => setHover(null)} style={{ position: 'relative' }}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
          <defs>
            <GradDef id={`area-${uid}`} vertical stops={[{ o: '0%', c: pa, op: 0.32 }, { o: '100%', c: pa, op: 0 }]} />
            <GradDef id={`stroke-${uid}`} stops={[{ o: '0%', c: pa }, { o: '100%', c: pb }]} />
            <clipPath id={`clip-${uid}`}><rect x={0} y={0} width={W * p} height={H} /></clipPath>
          </defs>
          <line x1={padX} y1={H - padBot} x2={W - padX} y2={H - padBot} stroke="rgba(20,30,80,0.08)" strokeWidth={1} />
          <g clipPath={`url(#clip-${uid})`}>
            <path d={area} fill={`url(#area-${uid})`} />
            <path d={line} fill="none" stroke={`url(#stroke-${uid})`} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {hp && (
            <g>
              <line x1={hp.x} y1={padTop - 6} x2={hp.x} y2={H - padBot} stroke={pa} strokeWidth={1} strokeDasharray="3 4" opacity={0.5} />
              <circle cx={hp.x} cy={hp.y} r={9} fill={pa} opacity={0.16} />
              <circle cx={hp.x} cy={hp.y} r={4.5} fill="#fff" stroke={pa} strokeWidth={2.5} />
            </g>
          )}
          {pts.map((pt) => (
            <text key={pt.i} x={pt.x} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--ink-faint)" fontFamily="var(--font-body)">{pt.d}</text>
          ))}
        </svg>
        {hp && (
          <div className="chart-tip" style={{ left: `${(hp.x / W) * 100}%`, top: hp.y - 16 }}>
            <span className="tnum" style={{ fontWeight: 700 }}>{hp.v}</span>
            <span style={{ color: 'var(--ink-faint)', marginLeft: 6 }}>{hp.v === 1 ? 'signup' : 'signups'}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- Vertical pill bars (rounded cap) ---- */
export function PillBars({ data, height = 132, palette = 'blue' }: { data: { d: string; v: number }[]; height?: number; palette?: PaletteName }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1100);
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.v));
  const [pa, pb] = pal(palette);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height }}>
        {data.map((d, i) => {
          const full = (d.v / max) * (height - 22);
          const hgt = Math.max(d.v > 0 ? 10 : 6, full * p);
          const active = hover === i;
          return (
            <div key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'default' }}>
              <div style={{ position: 'relative', height: height - 18, width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                {active && d.v > 0 && (
                  <div className="chart-tip" style={{ bottom: hgt + 8, top: 'auto' }}>
                    <span className="tnum" style={{ fontWeight: 700 }}>{d.v}</span>
                  </div>
                )}
                <div style={{
                  width: '72%', maxWidth: 16, height: hgt, borderRadius: 999,
                  background: d.v > 0 ? `linear-gradient(180deg, ${pb}, ${pa})` : 'rgba(20,30,80,0.08)',
                  boxShadow: d.v > 0 ? `0 4px 12px ${pa}40` : 'none',
                  transition: 'filter .2s', filter: active ? 'brightness(1.08)' : 'none',
                }} />
              </div>
              <div style={{ fontSize: 10.5, color: active ? 'var(--ink-soft)' : 'var(--ink-faint)', fontWeight: active ? 600 : 500 }}>{d.d}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---- Single horizontal gradient progress bar ---- */
export function GradientProgress({ label, count, pct, palette = 'blue', sub, max = 100 }: { label: string; count: number; pct: number; palette?: PaletteName; sub?: string; max?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1100);
  const [pa, pb] = pal(palette);
  const w = (pct / max) * 100 * p;
  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        <span style={{ fontSize: 13.5, color: 'var(--ink-soft)', fontWeight: 600, whiteSpace: 'nowrap' }}>{label}</span>
        <span className="tnum font-display" style={{ fontSize: 14, color: 'var(--ink)', fontWeight: 700, whiteSpace: 'nowrap' }}>
          <span>{count}</span>
          {sub && <span style={{ color: 'var(--ink-faint)', fontWeight: 600, marginLeft: 8, fontSize: 12.5 }}>{sub}</span>}
        </span>
      </div>
      <div style={{ height: 10, borderRadius: 999, background: 'rgba(20,30,80,0.06)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${w}%`, borderRadius: 999, background: `linear-gradient(90deg, ${pa}, ${pb})`, boxShadow: `0 2px 8px ${pa}55` }} />
      </div>
    </div>
  );
}

/* ---- Horizontal ranked bars (list) ---- */
interface RankedItem { label: string; count?: number; pct?: number }
export function RankedBars({ items, palette = 'blue', unit = '', showVal = true }: { items: RankedItem[]; palette?: PaletteName; unit?: string; showVal?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1200);
  const max = Math.max(1, ...items.map((i) => (i.count != null ? i.count : (i.pct ?? 0))));
  const [pa, pb] = pal(palette);
  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      {items.map((it, i) => {
        const val = it.count != null ? it.count : (it.pct ?? 0);
        const w = (val / max) * 100 * p;
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.label}</span>
              {showVal && (
                <span className="tnum font-display" style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {it.pct != null && it.count == null ? `${it.pct}%` : `${it.count}${unit}`}
                </span>
              )}
            </div>
            <div style={{ height: 9, borderRadius: 999, background: 'rgba(20,30,80,0.055)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${w}%`, borderRadius: 999, background: `linear-gradient(90deg, ${pa}, ${pb})`, boxShadow: `0 2px 7px ${pa}44`, transitionDelay: `${i * 40}ms` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---- Conversion funnel (vertical trapezoids) ---- */
const FUNNEL_GRADS: PaletteName[] = ['blue', 'blue', 'violet', 'violet', 'warn', 'ink'];
export function Funnel({ stages }: { stages: { label: string; count: number }[] }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const p = useProgress(inView, 1500);
  const uid = useId().replace(/:/g, '');
  const W = 720;
  const rowH = 64;
  const gap = 12;
  const H = stages.length * rowH + (stages.length - 1) * gap;
  const max = Math.max(1, ...stages.map((s) => s.count));
  const minVisible = 0.06;
  const widthFor = (c: number) => Math.max(minVisible, c / max);
  const cx = W / 2;
  return (
    <div ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ overflow: 'visible' }}>
        <defs>
          {(['blue', 'violet', 'warn', 'ink'] as PaletteName[]).map((k) => {
            const [a, b] = pal(k);
            return <GradDef key={k} id={`fn-${uid}-${k}`} stops={[{ o: '0%', c: b }, { o: '100%', c: a }]} />;
          })}
        </defs>
        {stages.map((s, i) => {
          const y = i * (rowH + gap);
          const wTop = widthFor(s.count) * (W - 60) * p;
          const next = stages[i + 1];
          const wBot = (next ? widthFor(next.count) : widthFor(s.count) * 0.82) * (W - 60) * p;
          const k = FUNNEL_GRADS[i] ?? 'ink';
          const prev = stages[i - 1];
          const conv = i === 0 || !prev ? null : prev.count === 0 ? 0 : Math.round((s.count / prev.count) * 100);
          const path = `M ${cx - wTop / 2} ${y} L ${cx + wTop / 2} ${y} L ${cx + wBot / 2} ${y + rowH} L ${cx - wBot / 2} ${y + rowH} Z`;
          const convColor = conv == null ? '' : conv >= 60 ? 'var(--ok)' : conv >= 25 ? 'var(--warn)' : 'var(--bad)';
          const convBg = conv == null ? '' : conv >= 60 ? 'rgba(22,163,74,0.12)' : conv >= 25 ? 'rgba(245,158,11,0.14)' : 'rgba(239,68,68,0.12)';
          return (
            <g key={i}>
              <path d={path} fill={`url(#fn-${uid}-${k})`} opacity={0.92} />
              <text x={cx} y={y + rowH / 2 - 3} textAnchor="middle" fontSize={13} fontWeight={600} fill="#fff" fontFamily="var(--font-body)">{s.label}</text>
              <text x={cx} y={y + rowH / 2 + 16} textAnchor="middle" fontSize={18} fontWeight={700} fill="#fff" fontFamily="var(--font-display)" className="tnum">{s.count}</text>
              <text x={6} y={y + rowH / 2 + 5} textAnchor="start" fontSize={12.5} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-display)" className="tnum">{s.count}</text>
              {conv != null && (
                <g>
                  <rect x={W - 70} y={y + rowH / 2 - 13} width={64} height={26} rx={13} fill={convBg} />
                  <text x={W - 38} y={y + rowH / 2 + 5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={convColor} fontFamily="var(--font-display)" className="tnum">{conv}%</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
