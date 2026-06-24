'use client';

import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// Eased 0->1 progress over `duration` ms, starting when `play` becomes true.
export function useProgress(play: boolean, duration = 1100, delay = 0): number {
  const [p, setP] = useState(() => (prefersReducedMotion() ? 1 : 0));
  const raf = useRef(0);
  useEffect(() => {
    if (!play) return;
    if (prefersReducedMotion()) { setP(1); return; }
    let start: number | null = null;
    let done = false;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = now - start - delay;
      if (elapsed < 0) { raf.current = requestAnimationFrame(tick); return; }
      const t = Math.min(1, elapsed / duration);
      setP(ease(t));
      if (t < 1) raf.current = requestAnimationFrame(tick);
      else done = true;
    };
    raf.current = requestAnimationFrame(tick);
    const fb = window.setTimeout(() => { if (!done) setP(1); }, delay + duration + 120);
    return () => { cancelAnimationFrame(raf.current); window.clearTimeout(fb); };
  }, [play, duration, delay]);
  return p;
}

// Fires `true` once the element scrolls into view (or immediately if already visible).
export function useInView<T extends Element>(): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } });
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    const fb = window.setTimeout(() => setInView(true), 400);
    return () => { io.disconnect(); window.clearTimeout(fb); };
  }, []);
  return [ref, inView];
}

export function useCountUp(target: number, play: boolean, duration = 950): number {
  const p = useProgress(play, duration);
  const value = target * p;
  return Number.isInteger(target) ? Math.round(value) : Math.round(value * 10) / 10;
}

export function useClock(): string {
  const [t, setT] = useState<Date | null>(null);
  useEffect(() => {
    setT(new Date());
    const i = window.setInterval(() => setT(new Date()), 1000);
    return () => window.clearInterval(i);
  }, []);
  if (!t) return '—';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;
}

export function useMounted(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setM(true), 30); return () => window.clearTimeout(t); }, []);
  return m;
}
