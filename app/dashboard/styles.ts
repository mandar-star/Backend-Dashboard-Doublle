// Aurora Glass stylesheet, ported verbatim from the design handoff and scoped to
// `.dash-root` / `.dash-root.dark` (the app layout carries no theme class on <html>).

export const CSS = `
.dash-root {
  --accent: #2F6BFF;
  --accent-2: #6E8BFF;
  --violet: #8B5CF6;
  --ink: #0E1633;
  --ink-soft: #5B668A;
  --ink-faint: #9AA3C0;
  --ok: #16A34A;
  --warn: #F59E0B;
  --bad: #EF4444;
  --surface: rgba(255,255,255,0.55);
  --surface-2: rgba(255,255,255,0.40);
  --hairline: rgba(20,30,80,0.08);
  --card-radius: 24px;
  --nested-radius: 16px;
  --card-border: rgba(255,255,255,0.7);
  --card-shadow: 0 8px 32px rgba(20,30,80,0.08);
  --font-display: "Bricolage Grotesque", sans-serif;
  --font-body: "Plus Jakarta Sans", sans-serif;
  --bg-a: #EEF2FB;
  --bg-b: #E6EBF7;
  --aurora-blue: #3B6EF6;
  --aurora-violet: #8B5CF6;
  --aurora-op: 0.35;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  font-family: var(--font-body);
  color: var(--ink);
  background: var(--bg-b);
  -webkit-font-smoothing: antialiased;
  min-height: 100vh;
}
.dash-root.dark {
  --ink: #EEF1FB;
  --ink-soft: #A6B0D4;
  --ink-faint: #6B76A0;
  --surface: rgba(255,255,255,0.045);
  --surface-2: rgba(255,255,255,0.03);
  --hairline: rgba(255,255,255,0.08);
  --card-border: rgba(255,255,255,0.09);
  --card-shadow: 0 8px 34px rgba(0,0,0,0.45);
  --bg-a: #0B1020;
  --bg-b: #0E1428;
  --aurora-op: 0.5;
}

.dash-root * { box-sizing: border-box; }
.dash-root .font-display { font-family: var(--font-display); }
.dash-root .tnum { font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1; }

/* ---- aurora background ---- */
.dash-root .bg-atmosphere {
  position: fixed; inset: 0; z-index: -2; overflow: hidden;
  background: linear-gradient(135deg, var(--bg-a) 0%, var(--bg-b) 100%);
  transition: background .5s var(--ease);
}
.dash-root .blob { position: absolute; width: 540px; height: 540px; border-radius: 50%; filter: blur(120px); opacity: var(--aurora-op); }
.dash-root .blob.b1 { background: var(--aurora-blue); top: -160px; left: -80px; animation: drift1 26s var(--ease) infinite alternate; }
.dash-root .blob.b2 { background: var(--aurora-violet); bottom: -180px; right: -60px; animation: drift2 30s var(--ease) infinite alternate; }
.dash-root .blob.b3 { background: #4FB6F6; top: 35%; left: 45%; width: 420px; height: 420px; opacity: calc(var(--aurora-op) * 0.6); animation: drift3 24s var(--ease) infinite alternate; }
@keyframes drift1 { from { transform: translate(0,0) scale(1); } to { transform: translate(120px, 80px) scale(1.12); } }
@keyframes drift2 { from { transform: translate(0,0) scale(1); } to { transform: translate(-110px, -70px) scale(1.1); } }
@keyframes drift3 { from { transform: translate(-40px, 0) scale(1); } to { transform: translate(60px, 50px) scale(1.15); } }
.dash-root .bg-noise {
  position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: 0.03;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* ---- shell ---- */
.dash-root .app-shell { max-width: 1440px; margin: 0 auto; padding: 22px 32px 60px; position: relative; }

/* ---- nav ---- */
.dash-root .nav-wrap {
  position: sticky; top: 16px; z-index: 50;
  display: flex; align-items: center; gap: 18px;
  margin-bottom: 30px;
}
.dash-root .brand { display: flex; align-items: center; gap: 9px; padding-left: 4px; }
.dash-root .brand-dot { width: 11px; height: 11px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--violet)); box-shadow: 0 0 0 4px rgba(47,107,255,0.16), 0 2px 8px rgba(47,107,255,0.5); }
.dash-root .brand-name { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: var(--ink); }

.dash-root .nav-pill {
  display: flex; gap: 3px; padding: 6px; margin: 0 auto;
  background: var(--surface); backdrop-filter: blur(20px) saturate(140%); -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--card-border); border-radius: 999px;
  box-shadow: var(--card-shadow);
}
.dash-root .nav-item {
  display: flex; align-items: center; gap: 7px;
  padding: 9px 16px; border: none; background: transparent; cursor: pointer;
  font-family: var(--font-body); font-size: 13.5px; font-weight: 600; color: var(--ink-soft);
  border-radius: 999px; transition: all .25s var(--ease);
}
.dash-root .nav-item:hover { color: var(--ink); background: rgba(47,107,255,0.07); }
.dash-root .nav-item.active {
  color: #fff; background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 4px 14px rgba(47,107,255,0.4), inset 0 1px 1px rgba(255,255,255,0.3);
}
.dash-root .nav-right { display: flex; align-items: center; gap: 10px; }
.dash-root .clock-chip {
  display: flex; align-items: center; gap: 7px; padding: 8px 13px; font-size: 12.5px;
  background: var(--surface); backdrop-filter: blur(20px) saturate(140%); -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--card-border); border-radius: 999px; box-shadow: var(--card-shadow);
}
.dash-root .live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ok); box-shadow: 0 0 0 0 rgba(22,163,74,0.5); animation: pulse 2s var(--ease) infinite; flex-shrink: 0; }
@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(22,163,74,0.45); } 70% { box-shadow: 0 0 0 7px rgba(22,163,74,0); } 100% { box-shadow: 0 0 0 0 rgba(22,163,74,0); } }

.dash-root .icon-btn {
  display: grid; place-items: center; width: 38px; height: 38px; cursor: pointer;
  background: var(--surface); backdrop-filter: blur(20px) saturate(140%); -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--card-border); border-radius: 12px; color: var(--ink-soft);
  box-shadow: var(--card-shadow); transition: all .2s var(--ease);
}
.dash-root .icon-btn:hover { color: var(--accent); transform: translateY(-1px); }

.dash-root .btn-ghost {
  display: flex; align-items: center; gap: 7px; padding: 9px 14px; cursor: pointer; white-space: nowrap;
  font-family: var(--font-body); font-size: 13px; font-weight: 600; color: var(--ink-soft);
  background: var(--surface); backdrop-filter: blur(20px) saturate(140%); -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--card-border); border-radius: 12px; box-shadow: var(--card-shadow); transition: all .2s var(--ease);
}
.dash-root .btn-ghost:hover { color: var(--ink); transform: translateY(-1px); }
.dash-root .btn-ghost.sm { padding: 6px 11px; font-size: 12px; box-shadow: none; }
.dash-root .btn-ghost.signout:hover { color: var(--bad); }

.dash-root .btn-primary {
  display: flex; align-items: center; gap: 7px; padding: 9px 15px; cursor: pointer;
  font-family: var(--font-body); font-size: 13px; font-weight: 600; color: #fff;
  background: linear-gradient(135deg, var(--accent), var(--accent-2)); border: none;
  border-radius: 12px; box-shadow: 0 4px 14px rgba(47,107,255,0.4), inset 0 1px 1px rgba(255,255,255,0.3);
  transition: all .2s var(--ease);
}
.dash-root .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 7px 20px rgba(47,107,255,0.5), inset 0 1px 1px rgba(255,255,255,0.3); }

/* ---- header ---- */
.dash-root .page-header { margin-bottom: 26px; }
.dash-root .header-eyebrow { display: inline-flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--ink-faint); margin-bottom: 10px; }
.dash-root .welcome { font-size: 52px; font-weight: 700; letter-spacing: -0.035em; line-height: 1; color: var(--ink); margin: 0; }
.dash-root .header-sub { display: flex; align-items: center; gap: 12px; margin-top: 14px; font-size: 14px; color: var(--ink-soft); font-weight: 500; }
.dash-root .header-sub svg { color: var(--accent); }
.dash-root .header-divider { width: 4px; height: 4px; border-radius: 50%; background: var(--ink-faint); opacity: 0.5; }

/* ---- glass cards ---- */
.dash-root .glass-card {
  background: var(--surface); backdrop-filter: blur(20px) saturate(140%); -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--card-border); border-radius: var(--card-radius);
  box-shadow: var(--card-shadow), inset 0 1px 0 rgba(255,255,255,0.45);
  position: relative;
}
.dash-root.dark .glass-card { box-shadow: var(--card-shadow), inset 0 1px 0 rgba(255,255,255,0.05); }
.dash-root .glass-card.nested { border-radius: var(--nested-radius); background: var(--surface-2); box-shadow: inset 0 1px 0 rgba(255,255,255,0.35); }
.dash-root.dark .glass-card.nested { box-shadow: inset 0 1px 0 rgba(255,255,255,0.04); }
.dash-root .glass-card.pad { padding: 24px; }
.dash-root .glass-card.hoverable { transition: transform .3s var(--ease), box-shadow .3s var(--ease), border-color .3s var(--ease); }
.dash-root .glass-card.hoverable:hover { transform: translateY(-3px); box-shadow: 0 16px 44px rgba(20,30,80,0.13), inset 0 1px 0 rgba(255,255,255,0.5); border-color: rgba(255,255,255,0.9); }
.dash-root.dark .glass-card.hoverable:hover { box-shadow: 0 16px 44px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.14); }
@media (prefers-reduced-motion: no-preference) {
  .dash-root .glass-card:not(.nested) { animation: cardRise .62s var(--ease) backwards; }
}
@keyframes cardRise { from { transform: translateY(14px); } to { transform: translateY(0); } }

/* tab fade */
.dash-root .fade-in { animation: paneRise .26s var(--ease) backwards; }
@keyframes paneRise { from { transform: translateY(7px); } to { transform: translateY(0); } }
.dash-root .tab-pane { display: block; }

/* ---- grids ---- */
.dash-root .grid-hero { display: grid; grid-template-columns: 1.15fr 1fr; gap: 20px; }
.dash-root .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.dash-root .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.dash-root .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

/* ---- eyebrow / titles ---- */
.dash-root .eyebrow { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-faint); }
.dash-root .card-title { font-family: var(--font-display); font-size: 17px; font-weight: 700; letter-spacing: -0.01em; color: var(--ink); }
.dash-root .head-ico { width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; flex-shrink: 0; }
.dash-root .muted-note { font-size: 12.5px; color: var(--ink-faint); line-height: 1.5; }
.dash-root .link-btn { display: inline-flex; align-items: center; gap: 5px; background: none; border: none; cursor: pointer; font-family: var(--font-body); font-size: 13px; font-weight: 600; color: var(--accent); padding: 4px 0; transition: gap .2s var(--ease); }
.dash-root .link-btn:hover { gap: 9px; }

/* ---- hero card ---- */
.dash-root .hero-card {
  padding: 30px 32px; overflow: hidden;
  background: linear-gradient(135deg, #2F6BFF 0%, #4E7BFF 55%, #6E5CF6 120%);
  border: 1px solid rgba(255,255,255,0.25);
  box-shadow: 0 14px 44px rgba(47,107,255,0.4), inset 0 1px 0 rgba(255,255,255,0.3);
}
.dash-root .hero-aurora { position: absolute; width: 360px; height: 360px; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,0.55), transparent 70%); top: -120px; right: -80px; filter: blur(20px); opacity: 0.5; }
.dash-root .hero-bar { height: 14px; border-radius: 999px; background: rgba(255,255,255,0.22); overflow: hidden; box-shadow: inset 0 1px 3px rgba(0,0,0,0.15); }
.dash-root .hero-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, rgba(255,255,255,0.95), rgba(255,255,255,0.75)); box-shadow: 0 0 18px rgba(255,255,255,0.7); transition: width 1.3s var(--ease); }

/* ---- stat tiles ---- */
.dash-root .stat-tile { padding: 18px 20px; }
.dash-root .stat-ico { width: 36px; height: 36px; border-radius: 11px; display: grid; place-items: center; }
.dash-root .delta-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; padding: 4px 9px; border-radius: 999px; }
.dash-root .delta-chip svg { width: 12px; height: 12px; }

/* ---- meetings ---- */
.dash-root .meet-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 4px; }

/* ---- sticky / early notes ---- */
.dash-root .sticky-chip { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700; color: #B45309; background: rgba(245,158,11,0.15); padding: 6px 11px; border-radius: 999px; }
.dash-root .early-note { display: flex; align-items: center; gap: 7px; margin-top: 16px; font-size: 12px; color: var(--ink-faint); background: rgba(47,107,255,0.05); border: 1px dashed rgba(47,107,255,0.2); padding: 8px 12px; border-radius: 10px; }
.dash-root .early-note svg { color: var(--accent); flex-shrink: 0; }

/* ---- pills ---- */
.dash-root .pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 4px 11px; border-radius: 999px; white-space: nowrap; }

/* ---- row lists ---- */
.dash-root .row-list { display: flex; flex-direction: column; }
.dash-root .user-row { display: flex; align-items: center; gap: 12px; padding: 11px 0; border-top: 1px solid var(--hairline); }
.dash-root .user-row:first-child { border-top: none; }
.dash-root .row-name { font-size: 13.5px; font-weight: 600; color: var(--ink); }
.dash-root .row-sub { font-size: 12px; color: var(--ink-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dash-root .proj-code { width: 34px; height: 34px; flex-shrink: 0; border-radius: 9px; display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; font-size: 13px; color: var(--violet); background: rgba(139,92,246,0.12); font-variant-numeric: tabular-nums; }

/* ---- rejected / empty ---- */
.dash-root .rejected-card { border-color: rgba(245,158,11,0.3); }
.dash-root .rejected-head { display: flex; align-items: center; gap: 11px; }
.dash-root .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 30px 10px 14px; gap: 8px; }
.dash-root .empty-ico { width: 48px; height: 48px; border-radius: 14px; display: grid; place-items: center; color: var(--ink-faint); background: rgba(20,30,80,0.05); }

/* ---- analytics strip ---- */
.dash-root .analytics-strip { display: grid; grid-template-columns: repeat(5, 1fr); padding: 22px 8px; }
.dash-root .strip-cell { display: flex; flex-direction: column; align-items: center; gap: 0; padding: 0 16px; position: relative; }
.dash-root .strip-cell + .strip-cell::before { content: ""; position: absolute; left: 0; top: 10%; height: 80%; width: 1px; background: var(--hairline); }
.dash-root .strip-bar { width: 26px; height: 3px; border-radius: 2px; margin-top: 10px; opacity: 0.85; }

/* ---- legend inline ---- */
.dash-root .legend-inline { display: flex; gap: 14px; font-size: 11.5px; font-weight: 600; color: var(--ink-faint); }
.dash-root .legend-inline span { display: inline-flex; align-items: center; gap: 5px; }
.dash-root .legend-inline i { width: 9px; height: 9px; border-radius: 3px; display: inline-block; }

/* ---- funnel callout ---- */
.dash-root .funnel-callout { display: flex; align-items: center; gap: 9px; margin-top: 18px; font-size: 13px; color: var(--ink-soft); background: rgba(245,158,11,0.08); border: 1px solid rgba(245,158,11,0.22); padding: 11px 15px; border-radius: 12px; }
.dash-root .funnel-callout svg { color: var(--warn); flex-shrink: 0; }
.dash-root .funnel-callout b { color: var(--ink); font-weight: 700; }

/* ---- drop-off list ---- */
.dash-root .dropoff-list { display: flex; flex-direction: column; gap: 9px; }
.dash-root .dropoff-row { display: grid; grid-template-columns: 30px 1fr 70px 42px; align-items: center; gap: 10px; }
.dash-root .dropoff-q { font-size: 12px; font-weight: 700; color: var(--accent); }
.dash-root .dropoff-text { font-size: 12px; color: var(--ink-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dash-root .dropoff-track { height: 8px; border-radius: 999px; background: rgba(20,30,80,0.06); overflow: hidden; }
.dash-root .dropoff-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--ok), #4ADE80); box-shadow: 0 2px 6px rgba(22,163,74,0.35); transition: width 1s var(--ease); }
.dash-root .dropoff-pct { font-size: 12px; font-weight: 700; color: var(--ink); text-align: right; }

/* ---- sub divider ---- */
.dash-root .sub-divider { height: 1px; background: var(--hairline); margin: 20px 0 16px; }

/* ---- maturity ---- */
.dash-root .maturity-wrap { display: flex; flex-direction: column; gap: 10px; margin-top: 4px; }
.dash-root .maturity-pill { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 14px; background: color-mix(in srgb, var(--mc) 9%, transparent); border: 1px solid color-mix(in srgb, var(--mc) 22%, transparent); }
.dash-root .maturity-count { font-size: 22px; font-weight: 700; color: var(--mc); min-width: 26px; }
.dash-root .maturity-label { font-size: 14px; font-weight: 600; color: var(--ink-soft); text-transform: capitalize; }
.dash-root .maturity-track { display: flex; gap: 4px; height: 10px; margin-top: 16px; }
.dash-root .maturity-track > div { border-radius: 999px; transition: flex .8s var(--ease); }

/* ---- future states ---- */
.dash-root .states-future { display: flex; flex-direction: column; gap: 2px; margin-top: 18px; }
.dash-root .future-state { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid var(--hairline); font-size: 13px; color: var(--ink-faint); font-weight: 500; }
.dash-root .future-dot { width: 8px; height: 8px; border-radius: 50%; border: 1.5px dashed var(--ink-faint); }
.dash-root .future-zero { margin-left: auto; font-weight: 700; }

/* ---- tables ---- */
.dash-root .table-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
.dash-root .search-box { display: flex; align-items: center; gap: 9px; padding: 0 14px; height: 40px; min-width: 240px; background: var(--surface-2); border: 1px solid var(--hairline); border-radius: 12px; color: var(--ink-faint); transition: border-color .2s; }
.dash-root .search-box:focus-within { border-color: var(--accent); }
.dash-root .search-input { border: none; background: none; outline: none; font-family: var(--font-body); font-size: 13.5px; color: var(--ink); width: 100%; }
.dash-root .search-input::placeholder { color: var(--ink-faint); }
.dash-root .table-summary { font-size: 13px; color: var(--ink-soft); font-weight: 500; }
.dash-root .table-summary b { color: var(--ink); }

.dash-root .table-scroll { overflow-x: auto; margin: 0 -4px; }
.dash-root .data-table { width: 100%; border-collapse: collapse; }
.dash-root .data-table th { position: sticky; top: 0; text-align: left; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--ink-faint); padding: 0 16px 12px; white-space: nowrap; }
.dash-root .data-table th.num { text-align: right; }
.dash-root .data-table td { padding: 13px 16px; border-top: 1px solid var(--hairline); font-size: 13.5px; color: var(--ink); vertical-align: middle; }
.dash-root .data-table td.num { text-align: right; }
.dash-root .data-row { transition: background .18s var(--ease), transform .18s var(--ease); }
.dash-root .data-row:hover { background: rgba(47,107,255,0.05); }
.dash-root .data-row.clickable { cursor: pointer; }
.dash-root .cell-user { display: flex; align-items: center; gap: 10px; }
.dash-root .mono-email { font-size: 13px; color: var(--ink-soft); }
.dash-root .proj-code-tag { font-size: 12px; font-weight: 700; color: var(--violet); background: rgba(139,92,246,0.1); padding: 3px 9px; border-radius: 7px; white-space: nowrap; }
.dash-root .proj-name-cell { display: flex; flex-direction: column; gap: 3px; }
.dash-root .open-hint { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; color: var(--accent); opacity: 0; transition: opacity .2s; }
.dash-root .data-row.clickable:hover .open-hint { opacity: 1; }

/* dropdown */
.dash-root .dd-wrap { position: relative; }
.dash-root .dd-menu { position: absolute; top: calc(100% + 6px); left: 0; z-index: 30; min-width: 150px; padding: 6px; background: var(--surface); backdrop-filter: blur(20px) saturate(140%); -webkit-backdrop-filter: blur(20px) saturate(140%); border: 1px solid var(--card-border); border-radius: 12px; box-shadow: var(--card-shadow); }
.dash-root .dd-item { display: block; width: 100%; text-align: left; padding: 8px 11px; border: none; background: none; cursor: pointer; font-family: var(--font-body); font-size: 13px; font-weight: 500; color: var(--ink-soft); border-radius: 8px; }
.dash-root .dd-item:hover { background: rgba(47,107,255,0.08); color: var(--ink); }
.dash-root .dd-item.active { color: var(--accent); font-weight: 600; }

/* ---- drawer ---- */
.dash-root .drawer-backdrop { position: fixed; inset: 0; z-index: 90; background: rgba(14,22,51,0.28); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); opacity: 0; pointer-events: none; transition: opacity .35s var(--ease); }
.dash-root .drawer-backdrop.open { opacity: 1; pointer-events: auto; }
.dash-root .drawer { position: fixed; top: 0; right: 0; bottom: 0; z-index: 100; width: min(540px, 92vw); transform: translateX(102%); transition: transform .42s var(--ease); background: linear-gradient(135deg, rgba(255,255,255,0.85), rgba(245,248,255,0.8)); backdrop-filter: blur(28px) saturate(150%); -webkit-backdrop-filter: blur(28px) saturate(150%); border-left: 1px solid var(--card-border); box-shadow: -16px 0 60px rgba(20,30,80,0.18); }
.dash-root.dark .drawer { background: linear-gradient(135deg, rgba(18,24,46,0.9), rgba(12,18,38,0.88)); }
.dash-root .drawer.open { transform: translateX(0); }
.dash-root .drawer-inner { height: 100%; overflow-y: auto; padding: 28px; }
.dash-root .drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.dash-root .drawer-title { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; color: var(--ink); margin-top: 10px; line-height: 1.2; }
.dash-root .drawer-meta { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px 12px; padding: 18px; background: var(--surface-2); border: 1px solid var(--hairline); border-radius: 16px; margin-bottom: 24px; }
.dash-root .meta-item { display: flex; flex-direction: column; gap: 5px; }
.dash-root .meta-val { font-size: 13.5px; font-weight: 600; color: var(--ink); }
.dash-root .drawer-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.dash-root .qa-list { display: flex; flex-direction: column; gap: 12px; }
.dash-root .qa-item { padding: 15px 17px; background: var(--surface-2); border: 1px solid var(--hairline); border-radius: 14px; animation: cardRise .5s var(--ease) backwards; }
.dash-root .qa-q { display: flex; gap: 9px; font-size: 13px; font-weight: 600; color: var(--ink); line-height: 1.4; }
.dash-root .qa-num { font-size: 12px; font-weight: 700; color: var(--accent); flex-shrink: 0; }
.dash-root .qa-a { margin-top: 8px; padding-left: 31px; font-size: 13.5px; color: var(--ink-soft); line-height: 1.55; }

/* ---- footer ---- */
.dash-root .page-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 40px; padding-top: 22px; border-top: 1px solid var(--hairline); font-size: 12.5px; color: var(--ink-faint); }
.dash-root .footer-org { font-weight: 600; }

/* ---- chart tooltip ---- */
.dash-root .chart-tip {
  position: absolute; transform: translate(-50%, -100%); z-index: 20; pointer-events: none;
  padding: 6px 11px; font-size: 12.5px; white-space: nowrap;
  background: var(--surface); backdrop-filter: blur(14px) saturate(150%); -webkit-backdrop-filter: blur(14px) saturate(150%);
  border: 1px solid var(--card-border); border-radius: 10px; box-shadow: 0 6px 20px rgba(20,30,80,0.14); color: var(--ink);
}
.dash-root .chart-tip::after { content: ""; position: absolute; left: 50%; bottom: -5px; transform: translateX(-50%) rotate(45deg); width: 9px; height: 9px; background: var(--surface); border-right: 1px solid var(--card-border); border-bottom: 1px solid var(--card-border); }

/* ---- responsive ---- */
@media (max-width: 1100px) {
  .dash-root .grid-3 { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 900px) {
  .dash-root .app-shell { padding: 16px 18px 50px; }
  .dash-root .nav-wrap { flex-wrap: wrap; gap: 12px; top: 8px; }
  .dash-root .nav-pill { order: 3; width: 100%; overflow-x: auto; justify-content: flex-start; margin: 0; }
  .dash-root .nav-item span { display: none; }
  .dash-root .nav-item { padding: 10px 14px; }
  .dash-root .grid-hero, .dash-root .stat-grid, .dash-root .grid-3, .dash-root .grid-2, .dash-root .analytics-strip { grid-template-columns: 1fr; }
  .dash-root .welcome { font-size: 38px; }
  .dash-root .analytics-strip { grid-template-columns: 1fr 1fr; gap: 18px 0; }
  .dash-root .strip-cell + .strip-cell::before { display: none; }
}
@media (max-width: 560px) {
  .dash-root .stat-grid, .dash-root .meet-grid { grid-template-columns: 1fr 1fr; }
  .dash-root .header-sub { flex-wrap: wrap; }
  .dash-root .dropoff-text { display: none; }
  .dash-root .dropoff-row { grid-template-columns: 30px 1fr 42px; }
}

@media (prefers-reduced-motion: reduce) {
  .dash-root *, .dash-root *::before, .dash-root *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; }
  .dash-root .glass-card { opacity: 1; transform: none; }
  .dash-root .blob { animation: none; }
}
`;
