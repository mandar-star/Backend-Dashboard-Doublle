'use client';

import React, { useState } from 'react';
import { Icons, getIcon } from './icons';

interface ToolbarProps {
  query: string;
  setQuery: (q: string) => void;
  placeholder: string;
  onExport: () => void;
  summary?: React.ReactNode;
  children?: React.ReactNode;
}

export function Toolbar({ query, setQuery, placeholder, onExport, summary, children }: ToolbarProps) {
  return (
    <div className="table-toolbar">
      <div className="search-box">
        <Icons.Search size={15} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder} className="search-input" />
      </div>
      {children}
      <div style={{ flex: 1 }} />
      {summary && <div className="table-summary">{summary}</div>}
      <button className="btn-primary" onClick={onExport}>
        <Icons.Download size={14} /> Export CSV
      </button>
    </div>
  );
}

interface DropdownProps {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  icon?: string;
}

export function Dropdown({ value, options, onChange, icon }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const Ic = (icon ? getIcon(icon) : undefined) ?? Icons.Filter;
  return (
    <div className="dd-wrap">
      <button className="btn-ghost" onClick={() => setOpen((o) => !o)} onBlur={() => setTimeout(() => setOpen(false), 150)}>
        <Ic size={14} />
        <span>{value}</span>
        <Icons.ChevronDown size={14} style={{ opacity: 0.6 }} />
      </button>
      {open && (
        <div className="dd-menu">
          {options.map((o) => (
            <button key={o} className={`dd-item${o === value ? ' active' : ''}`} onMouseDown={() => { onChange(o); setOpen(false); }}>
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
