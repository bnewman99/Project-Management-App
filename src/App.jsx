import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutDashboard, FolderKanban, DollarSign, Calendar, FileText, Plus, X, Search,
  AlertCircle, CheckCircle2, Clock, MapPin, User, ChevronDown, ChevronLeft,
  Trash2, Hammer, ArrowUpRight, Wind, Loader2, Hexagon, CalendarDays, FileSpreadsheet,
  CircleDot, Upload, Eye, Download, File as FileIcon, Image as ImageIcon, FileType,
  Paperclip,
} from 'lucide-react';
import { Store } from './lib/storage.js';
import { FileStore } from './lib/files.js';
import { exportProjectWorkbook, exportCosts, exportSchedule, exportPortfolio } from './lib/excel.js';

// ============================================================================
//  THEME & STYLES
// ============================================================================
const styles = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

:root {
  --ink: #0e1614;
  --paper: #fdfbf6;
  --cream: #f4efe5;
  --cream-2: #ebe5d6;
  --line: #d9d3c4;
  --line-soft: #e8e2d3;
  --moss: #0e4f3e;
  --moss-2: #1a6b56;
  --leaf: #3fb88a;
  --leaf-soft: #d4ede0;
  --amber: #c97a2c;
  --amber-soft: #f3e2c8;
  --rust: #a14224;
  --slate: #5a6360;
  --slate-2: #8a908b;
}

* { box-sizing: border-box; }
html, body, #root { margin: 0; padding: 0; }
body {
  font-family: 'DM Sans', sans-serif;
  background: var(--paper);
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}
.m2x-root {
  min-height: 100vh;
  background-image:
    radial-gradient(circle at 10% 0%, rgba(63,184,138,0.04), transparent 40%),
    radial-gradient(circle at 95% 100%, rgba(14,79,62,0.05), transparent 50%);
}

.font-display { font-family: 'Fraunces', serif; font-feature-settings: 'ss01'; letter-spacing: -0.01em; }
.font-mono { font-family: 'JetBrains Mono', monospace; }
.tabular { font-variant-numeric: tabular-nums; }

.card { background: var(--paper); border: 1px solid var(--line); border-radius: 6px; }
.card-cream { background: var(--cream); border: 1px solid var(--line); border-radius: 6px; }

.btn-primary {
  background: var(--ink); color: var(--paper);
  padding: 8px 14px; border-radius: 4px; font-weight: 500; font-size: 13px;
  display: inline-flex; align-items: center; gap: 6px; cursor: pointer;
  border: 1px solid var(--ink); transition: all 0.15s;
}
.btn-primary:hover { background: var(--moss); border-color: var(--moss); }

.btn-ghost {
  background: transparent; color: var(--ink);
  padding: 8px 14px; border-radius: 4px; font-weight: 500; font-size: 13px;
  display: inline-flex; align-items: center; gap: 6px; cursor: pointer;
  border: 1px solid var(--line); transition: all 0.15s;
}
.btn-ghost:hover { background: var(--cream); border-color: var(--slate-2); }

.btn-danger {
  background: transparent; color: var(--rust);
  padding: 6px 10px; border-radius: 4px; font-weight: 500; font-size: 12px;
  display: inline-flex; align-items: center; gap: 4px; cursor: pointer;
  border: 1px solid transparent; transition: all 0.15s;
}
.btn-danger:hover { background: rgba(161,66,36,0.08); }

.input, .select, .textarea {
  width: 100%; padding: 9px 12px; font-size: 13px;
  border: 1px solid var(--line); border-radius: 4px;
  background: var(--paper); color: var(--ink);
  font-family: 'DM Sans', sans-serif; transition: all 0.15s;
}
.input:focus, .select:focus, .textarea:focus {
  outline: none; border-color: var(--moss);
  box-shadow: 0 0 0 3px rgba(14,79,62,0.08);
}
.label { font-size: 11px; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.08em; color: var(--slate); margin-bottom: 6px; display: block; }

.pill {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 500;
  letter-spacing: 0.02em;
}

.nav-item {
  display: flex; align-items: center; gap: 10px; padding: 9px 12px;
  border-radius: 4px; font-size: 13px; font-weight: 500;
  color: var(--slate); cursor: pointer; transition: all 0.15s;
}
.nav-item:hover { background: var(--cream); color: var(--ink); }
.nav-item.active { background: var(--ink); color: var(--paper); }

.divider-text {
  display: flex; align-items: center; gap: 10px;
  font-size: 10px; font-weight: 600; letter-spacing: 0.12em;
  text-transform: uppercase; color: var(--slate-2);
}
.divider-text::before, .divider-text::after {
  content: ''; flex: 1; height: 1px; background: var(--line);
}

.metric-num {
  font-family: 'Fraunces', serif; font-weight: 500;
  font-size: 36px; letter-spacing: -0.02em; line-height: 1;
}

.table-row { transition: background 0.1s; }
.table-row:hover { background: var(--cream); }

.scroll-y { overflow-y: auto; }
.scroll-y::-webkit-scrollbar { width: 6px; }
.scroll-y::-webkit-scrollbar-thumb { background: var(--line); border-radius: 3px; }

.fade-in { animation: fadeIn 0.3s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }

.modal-backdrop {
  position: fixed; inset: 0; background: rgba(14,22,20,0.5);
  display: flex; align-items: center; justify-content: center; padding: 20px;
  z-index: 50; animation: fadeIn 0.2s ease-out;
}
.modal-panel {
  background: var(--paper); border-radius: 8px; border: 1px solid var(--line);
  max-width: 540px; width: 100%; max-height: 90vh; overflow-y: auto;
  box-shadow: 0 20px 60px rgba(14,22,20,0.18);
}

.status-bar { height: 4px; border-radius: 2px; background: var(--cream-2); overflow: hidden; }
.status-bar-fill { height: 100%; background: var(--moss); transition: width 0.6s; }
.status-bar-fill.over { background: var(--rust); }

.gantt-row { display: grid; grid-template-columns: 200px 1fr; min-height: 40px; align-items: center; border-bottom: 1px solid var(--line-soft); }
.gantt-bar { height: 22px; border-radius: 4px; position: relative; cursor: pointer; transition: all 0.15s; }
.gantt-bar:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(14,79,62,0.15); }

.dropzone {
  border: 2px dashed var(--line);
  border-radius: 8px;
  background: var(--cream);
  transition: all 0.2s;
  cursor: pointer;
}
.dropzone:hover, .dropzone.active {
  border-color: var(--moss);
  background: var(--leaf-soft);
}

.flex { display: flex; }
.grid { display: grid; }
.hidden { display: none; }
.items-center { align-items: center; }
.items-start { align-items: flex-start; }
.items-end { align-items: flex-end; }
.items-baseline { align-items: baseline; }
.justify-between { justify-content: space-between; }
.justify-end { justify-content: flex-end; }
.justify-center { justify-content: center; }
.flex-1 { flex: 1; }
.flex-wrap { flex-wrap: wrap; }
.flex-col { flex-direction: column; }
.flex-shrink-0 { flex-shrink: 0; }
.gap-1 { gap: 4px; } .gap-1\\.5 { gap: 6px; } .gap-2 { gap: 8px; } .gap-3 { gap: 12px; } .gap-4 { gap: 16px; } .gap-6 { gap: 24px; }
.grid-cols-1 { grid-template-columns: repeat(1, 1fr); }
.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
.grid-cols-4 { grid-template-columns: repeat(4, 1fr); }
.col-span-2 { grid-column: span 2 / span 2; }
.mb-0\\.5 { margin-bottom: 2px; } .mb-1 { margin-bottom: 4px; } .mb-1\\.5 { margin-bottom: 6px; }
.mb-2 { margin-bottom: 8px; } .mb-3 { margin-bottom: 12px; } .mb-4 { margin-bottom: 16px; } .mb-5 { margin-bottom: 20px; }
.mb-6 { margin-bottom: 24px; } .mb-8 { margin-bottom: 32px; }
.mt-0\\.5 { margin-top: 2px; } .mt-1 { margin-top: 4px; } .mt-1\\.5 { margin-top: 6px; } .mt-2 { margin-top: 8px; }
.mt-3 { margin-top: 12px; } .mt-4 { margin-top: 16px; } .mt-6 { margin-top: 24px; } .mt-8 { margin-top: 32px; }
.ml-auto { margin-left: auto; }
.mr-2 { margin-right: 8px; }
.p-1 { padding: 4px; } .p-2 { padding: 8px; } .p-3 { padding: 12px; } .p-4 { padding: 16px; } .p-5 { padding: 20px; } .p-8 { padding: 32px; }
.px-1 { padding-left: 4px; padding-right: 4px; } .px-2 { padding-left: 8px; padding-right: 8px; }
.px-3 { padding-left: 12px; padding-right: 12px; } .px-4 { padding-left: 16px; padding-right: 16px; }
.py-2 { padding-top: 8px; padding-bottom: 8px; } .py-2\\.5 { padding-top: 10px; padding-bottom: 10px; }
.py-3 { padding-top: 12px; padding-bottom: 12px; } .py-12 { padding-top: 48px; padding-bottom: 48px; }
.pt-1 { padding-top: 4px; } .pt-3 { padding-top: 12px; } .pb-3 { padding-bottom: 12px; } .pb-4 { padding-bottom: 16px; }
.pl-0 { padding-left: 0; }
.text-xs { font-size: 11px; line-height: 1.45; } .text-sm { font-size: 13px; line-height: 1.5; }
.text-base { font-size: 14px; } .text-lg { font-size: 16px; }
.text-xl { font-size: 18px; } .text-2xl { font-size: 22px; } .text-3xl { font-size: 28px; }
.text-right { text-align: right; } .text-center { text-align: center; } .text-left { text-align: left; }
.font-medium { font-weight: 500; } .font-semibold { font-weight: 600; } .font-bold { font-weight: 700; }
.w-2 { width: 8px; } .w-60 { width: 240px; } .w-full { width: 100%; }
.h-2 { height: 8px; }
.min-w-0 { min-width: 0; } .min-w-64 { min-width: 256px; }
.max-w-2xl { max-width: 42rem; }
.rounded { border-radius: 4px; } .rounded-full { border-radius: 9999px; }
.cursor-pointer { cursor: pointer; }
.relative { position: relative; } .absolute { position: absolute; }
.top-0 { top: 0; } .bottom-0 { bottom: 0; } .left-0 { left: 0; } .right-0 { right: 0; }
.inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
.opacity-0 { opacity: 0; }
.overflow-hidden { overflow: hidden; }
.overflow-y-auto { overflow-y: auto; }
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.whitespace-nowrap { white-space: nowrap; }
.bg-transparent { background: transparent; }
.border-0 { border: 0; }
.outline-none { outline: none; }
.mx-auto { margin-left: auto; margin-right: auto; }
.h-full { height: 100%; }
.group:hover .group-hover\\:opacity-100 { opacity: 1; }
.animate-spin { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.last\\:mb-0:last-child { margin-bottom: 0; }
`;

// ============================================================================
//  SEED DATA
//  The app ships with no pre-loaded projects — everything starts empty and is
//  created by the user. These remain as empty defaults for first-run state.
// ============================================================================
const today = () => new Date().toISOString().slice(0, 10);

const seedProjects = [];
const seedCosts = [];
const seedSchedule = [];
const seedReports = [];

// ============================================================================
//  HELPERS
// ============================================================================
const fmt$ = (n) => n == null ? '—' : '$' + Math.round(n).toLocaleString();
const fmt$compact = (n) => {
  if (n == null) return '—';
  if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
  if (Math.abs(n) >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'k';
  return '$' + n.toFixed(0);
};
const fmtDate = (s) => {
  if (!s) return '—';
  const d = new Date(s + (s.length === 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
const fmtDateShort = (s) => {
  if (!s) return '—';
  const d = new Date(s + (s.length === 10 ? 'T12:00:00' : ''));
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
const fmtFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GB';
};
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const statusMeta = {
  active:   { label: 'Active',   bg: '#d4ede0', fg: '#0e4f3e', dot: '#3fb88a' },
  planning: { label: 'Planning', bg: '#f3e2c8', fg: '#a14224', dot: '#c97a2c' },
  on_hold:  { label: 'On hold',  bg: '#ebe5d6', fg: '#5a6360', dot: '#8a908b' },
  complete: { label: 'Complete', bg: '#e6e3da', fg: '#1a6b56', dot: '#1a6b56' },
};
const costTypeMeta = {
  proposal:     { label: 'Proposal',     bg: '#ebe5d6', fg: '#5a6360' },
  change_order: { label: 'Change Order', bg: '#f3e2c8', fg: '#a14224' },
  invoice:      { label: 'Invoice',      bg: '#d4ede0', fg: '#0e4f3e' },
  other:        { label: 'Other',        bg: '#ebe5d6', fg: '#5a6360' },
};
const costStatusMeta = {
  approved: { label: 'Approved', bg: '#d4ede0', fg: '#0e4f3e' },
  pending:  { label: 'Pending',  bg: '#f3e2c8', fg: '#a14224' },
  paid:     { label: 'Paid',     bg: '#e6e3da', fg: '#1a6b56' },
  rejected: { label: 'Rejected', bg: '#f4d5cb', fg: '#a14224' },
};
const taskStatusMeta = {
  planned:     { label: 'Planned',     bg: '#ebe5d6', fg: '#5a6360', bar: '#8a908b' },
  in_progress: { label: 'In progress', bg: '#d4ede0', fg: '#0e4f3e', bar: '#3fb88a' },
  done:        { label: 'Done',        bg: '#e6e3da', fg: '#1a6b56', bar: '#1a6b56' },
  blocked:     { label: 'Blocked',     bg: '#f4d5cb', fg: '#a14224', bar: '#a14224' },
};

const projectColorVar = (c) => c === 'moss' ? 'var(--moss)' : c === 'amber' ? 'var(--amber)' : 'var(--leaf)';

const fileIconFor = (type, size = 18) => {
  if (!type) return <FileIcon size={size} />;
  if (type.startsWith('image/')) return <ImageIcon size={size} />;
  if (type === 'application/pdf') return <FileText size={size} />;
  if (type.includes('spreadsheet') || type.includes('excel') || type === 'text/csv') return <FileSpreadsheet size={size} />;
  if (type.startsWith('text/')) return <FileType size={size} />;
  return <FileIcon size={size} />;
};

// ============================================================================
//  ATOMS
// ============================================================================
const Pill = ({ children, meta }) => (
  <span className="pill" style={{ background: meta.bg, color: meta.fg }}>
    {meta.dot && <span style={{ width: 6, height: 6, borderRadius: 999, background: meta.dot }} />}
    {children || meta.label}
  </span>
);

const SectionHeader = ({ title, eyebrow, action }) => (
  <div className="flex items-end justify-between mb-5 pb-3" style={{ borderBottom: '1px solid var(--line)' }}>
    <div>
      {eyebrow && <div className="font-mono text-xs mb-1" style={{ color: 'var(--slate-2)', letterSpacing: '0.1em' }}>{eyebrow.toUpperCase()}</div>}
      <h2 className="font-display text-2xl" style={{ fontWeight: 500 }}>{title}</h2>
    </div>
    {action && <div className="flex gap-2">{action}</div>}
  </div>
);

const EmptyState = ({ icon: Icon, title, hint }) => (
  <div className="card flex flex-col items-center justify-center py-12 px-4 text-center">
    <div style={{ width: 44, height: 44, borderRadius: 999, background: 'var(--cream-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
      <Icon size={20} style={{ color: 'var(--slate)' }} />
    </div>
    <p className="font-display text-lg mb-1">{title}</p>
    <p className="text-sm" style={{ color: 'var(--slate)' }}>{hint}</p>
  </div>
);

const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--line)' }}>
          <h3 className="font-display text-xl" style={{ fontWeight: 500 }}>{title}</h3>
          <button onClick={onClose} className="btn-ghost" style={{ padding: 6 }}><X size={16} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

// ============================================================================
//  DASHBOARD (portfolio overview)
// ============================================================================
const Dashboard = ({ projects, costs, reports, schedule, onOpenProject, onExportPortfolio }) => {
  const totalCommitted = costs.reduce((s, c) => s + (c.amount || 0), 0);
  const totalApproved = costs.filter(c => c.status === 'approved' || c.status === 'paid').reduce((s, c) => s + c.amount, 0);
  const totalPending = costs.filter(c => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
  const activeProjects = projects.filter(p => p.status === 'active').length;

  const recentCosts = [...costs].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 6);
  const upcomingTasks = schedule
    .filter(s => s.status !== 'done' && new Date(s.end) >= new Date(today()))
    .sort((a, b) => a.end.localeCompare(b.end))
    .slice(0, 5);

  return (
    <div className="fade-in">
      <SectionHeader
        eyebrow="Portfolio" title="Overview"
        action={projects.length > 0 ? <button className="btn-ghost" onClick={onExportPortfolio}><Download size={13} /> Export portfolio (.xlsx)</button> : null}
      />

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="card p-5">
          <div className="label flex items-center justify-between">Active projects <FolderKanban size={13} /></div>
          <div className="metric-num">{activeProjects}</div>
          <div className="text-xs mt-1" style={{ color: 'var(--slate)' }}>of {projects.length} total</div>
        </div>
        <div className="card p-5" style={{ background: 'var(--cream)' }}>
          <div className="label flex items-center justify-between">Committed <DollarSign size={13} /></div>
          <div className="metric-num tabular">{fmt$compact(totalCommitted)}</div>
          <div className="text-xs mt-1" style={{ color: 'var(--slate)' }}>{costs.length} line items</div>
        </div>
        <div className="card p-5">
          <div className="label flex items-center justify-between">Approved <CheckCircle2 size={13} /></div>
          <div className="metric-num tabular" style={{ color: 'var(--moss)' }}>{fmt$compact(totalApproved)}</div>
          <div className="status-bar mt-2"><div className="status-bar-fill" style={{ width: `${totalCommitted ? (totalApproved / totalCommitted) * 100 : 0}%` }} /></div>
        </div>
        <div className="card p-5">
          <div className="label flex items-center justify-between">Pending <Clock size={13} /></div>
          <div className="metric-num tabular" style={{ color: 'var(--amber)' }}>{fmt$compact(totalPending)}</div>
          <div className="text-xs mt-1" style={{ color: 'var(--slate)' }}>{costs.filter(c => c.status === 'pending').length} awaiting</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <div className="divider-text mb-3" style={{ width: 'auto' }}>Projects</div>
          <div className="grid grid-cols-1 gap-3">
            {projects.map(p => {
              const pCosts = costs.filter(c => c.projectId === p.id);
              const spent = pCosts.reduce((s, c) => s + c.amount, 0);
              const pct = p.budget ? (spent / p.budget) * 100 : 0;
              const pTasks = schedule.filter(s => s.projectId === p.id);
              const tasksDone = pTasks.filter(s => s.status === 'done').length;
              return (
                <div key={p.id} className="card p-4 cursor-pointer table-row" onClick={() => onOpenProject(p.id)}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div style={{ width: 36, height: 36, borderRadius: 6, background: projectColorVar(p.color), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Hexagon size={18} style={{ color: 'var(--paper)' }} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-lg" style={{ fontWeight: 600 }}>{p.name}</h3>
                          <span className="font-mono text-xs" style={{ color: 'var(--slate-2)' }}>{p.code}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs mt-0.5" style={{ color: 'var(--slate)' }}>
                          <span className="flex items-center gap-1"><MapPin size={11} />{p.location}</span>
                          <span className="flex items-center gap-1"><User size={11} />{p.manager}</span>
                        </div>
                      </div>
                    </div>
                    <Pill meta={statusMeta[p.status]} />
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-xs" style={{ borderTop: '1px solid var(--line-soft)', paddingTop: 12 }}>
                    <div><div className="label mb-0.5">Budget</div><div className="font-mono tabular" style={{ fontSize: 13 }}>{fmt$compact(p.budget)}</div></div>
                    <div>
                      <div className="label mb-0.5">Spent · {pct.toFixed(0)}%</div>
                      <div className="font-mono tabular" style={{ fontSize: 13, color: pct > 90 ? 'var(--rust)' : 'var(--ink)' }}>{fmt$compact(spent)}</div>
                      <div className="status-bar mt-1"><div className={'status-bar-fill ' + (pct > 100 ? 'over' : '')} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
                    </div>
                    <div><div className="label mb-0.5">Tasks · {tasksDone}/{pTasks.length}</div><div className="font-mono tabular" style={{ fontSize: 13 }}>{p.phase}</div></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="divider-text mb-3" style={{ width: 'auto' }}>Recent costs</div>
          <div className="card mb-6">
            {recentCosts.length === 0 ? <div className="p-4 text-sm" style={{ color: 'var(--slate)' }}>No costs yet.</div> :
              recentCosts.map((c, i) => {
                const proj = projects.find(p => p.id === c.projectId);
                return (
                  <div key={c.id} className="p-3 cursor-pointer table-row" style={{ borderBottom: i < recentCosts.length - 1 ? '1px solid var(--line-soft)' : 'none' }} onClick={() => onOpenProject(c.projectId)}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{proj?.name}</span>
                      <span className="font-mono text-sm tabular" style={{ fontWeight: 600 }}>{fmt$compact(c.amount)}</span>
                    </div>
                    <div className="text-xs" style={{ color: 'var(--slate)' }}>{c.description}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Pill meta={costTypeMeta[c.type] || costTypeMeta.other} />
                      <span className="text-xs" style={{ color: 'var(--slate-2)' }}>{fmtDateShort(c.date)}</span>
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="divider-text mb-3" style={{ width: 'auto' }}>Upcoming milestones</div>
          <div className="card">
            {upcomingTasks.length === 0 ? <div className="p-4 text-sm" style={{ color: 'var(--slate)' }}>Nothing on the horizon.</div> :
              upcomingTasks.map((t, i) => {
                const proj = projects.find(p => p.id === t.projectId);
                const daysLeft = daysBetween(today(), t.end);
                return (
                  <div key={t.id} className="p-3 cursor-pointer table-row" style={{ borderBottom: i < upcomingTasks.length - 1 ? '1px solid var(--line-soft)' : 'none' }} onClick={() => onOpenProject(t.projectId)}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="text-xs font-medium">{t.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--slate)' }}>{proj?.name} · ends {fmtDateShort(t.end)}</div>
                      </div>
                      <span className="font-mono text-xs tabular" style={{ color: daysLeft < 14 ? 'var(--amber)' : 'var(--slate)' }}>{daysLeft}d</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
//  PROJECTS LIST
// ============================================================================
const ProjectsList = ({ projects, costs, schedule, onOpenProject, onAdd }) => (
  <div className="fade-in">
    <SectionHeader eyebrow="Portfolio" title="Projects" action={<button className="btn-primary" onClick={onAdd}><Plus size={14} /> New project</button>} />
    {projects.length === 0 ? (
      <EmptyState icon={FolderKanban} title="No projects yet" hint="Create your first project to start tracking costs, schedule, reports, and files." />
    ) : (
      <div className="grid grid-cols-2 gap-4">
        {projects.map(p => {
          const pCosts = costs.filter(c => c.projectId === p.id);
          const spent = pCosts.reduce((s, c) => s + c.amount, 0);
          const pct = p.budget ? (spent / p.budget) * 100 : 0;
          const pTasks = schedule.filter(s => s.projectId === p.id);
          const tasksDone = pTasks.filter(s => s.status === 'done').length;
          return (
            <div key={p.id} className="card p-5 cursor-pointer table-row" onClick={() => onOpenProject(p.id)}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div style={{ width: 44, height: 44, borderRadius: 8, background: projectColorVar(p.color), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Hexagon size={22} style={{ color: 'var(--paper)' }} />
                  </div>
                  <div>
                    <h3 className="font-display text-xl" style={{ fontWeight: 600 }}>{p.name}</h3>
                    <div className="font-mono text-xs" style={{ color: 'var(--slate-2)' }}>{p.code}</div>
                  </div>
                </div>
                <Pill meta={statusMeta[p.status]} />
              </div>
              <p className="text-sm mb-4" style={{ color: 'var(--slate)', lineHeight: 1.55 }}>{p.description}</p>
              <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                <div className="flex items-center gap-1.5" style={{ color: 'var(--slate)' }}><MapPin size={12} />{p.location}</div>
                <div className="flex items-center gap-1.5" style={{ color: 'var(--slate)' }}><User size={12} />{p.manager}</div>
                <div className="flex items-center gap-1.5" style={{ color: 'var(--slate)' }}><CalendarDays size={12} />{fmtDate(p.startDate)} → {fmtDate(p.targetDate)}</div>
                <div className="flex items-center gap-1.5" style={{ color: 'var(--slate)' }}><Hammer size={12} />{p.phase}</div>
              </div>
              <div style={{ borderTop: '1px solid var(--line-soft)', paddingTop: 12 }}>
                <div className="flex items-end justify-between mb-1.5">
                  <div className="label">Spent / Budget</div>
                  <div className="font-mono text-xs tabular" style={{ color: 'var(--slate)' }}>{pct.toFixed(0)}% · {tasksDone}/{pTasks.length} tasks</div>
                </div>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="font-mono text-lg tabular" style={{ fontWeight: 600 }}>{fmt$compact(spent)}</span>
                  <span className="font-mono text-xs tabular" style={{ color: 'var(--slate-2)' }}>/ {fmt$compact(p.budget)}</span>
                </div>
                <div className="status-bar"><div className={'status-bar-fill ' + (pct > 100 ? 'over' : '')} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);

// ============================================================================
//  PROJECT DETAIL (tabs: overview / costs / schedule / reports / files)
// ============================================================================
const ProjectDetail = ({ project, costs, schedule, reports, onBack, onAddCost, onAddTask, onAddReport, onDelCost, onDelTask, onDelReport, onDelProject }) => {
  const [tab, setTab] = useState('overview');
  const [fileCount, setFileCount] = useState(0);

  // refresh file count when entering this project
  useEffect(() => {
    let mounted = true;
    FileStore.list(project.id).then((items) => { if (mounted) setFileCount(items.length); });
    return () => { mounted = false; };
  }, [project.id]);

  const pCosts = costs.filter(c => c.projectId === project.id);
  const pSched = schedule.filter(s => s.projectId === project.id);
  const pReports = reports.filter(r => r.projectId === project.id);
  const spent = pCosts.reduce((s, c) => s + c.amount, 0);
  const pct = project.budget ? (spent / project.budget) * 100 : 0;

  const byType = pCosts.reduce((acc, c) => { acc[c.type] = (acc[c.type] || 0) + c.amount; return acc; }, {});

  return (
    <div className="fade-in">
      <button onClick={onBack} className="text-xs flex items-center gap-1 mb-3" style={{ color: 'var(--slate)', background: 'transparent', border: 0, cursor: 'pointer', padding: 0 }}>
        <ChevronLeft size={13} /> All projects
      </button>
      <div className="flex items-start justify-between mb-5 pb-4" style={{ borderBottom: '1px solid var(--line)' }}>
        <div className="flex items-start gap-4">
          <div style={{ width: 52, height: 52, borderRadius: 10, background: projectColorVar(project.color), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Hexagon size={26} style={{ color: 'var(--paper)' }} />
          </div>
          <div>
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-3xl" style={{ fontWeight: 500 }}>{project.name}</h2>
              <span className="font-mono text-sm" style={{ color: 'var(--slate-2)' }}>{project.code}</span>
              <Pill meta={statusMeta[project.status]} />
            </div>
            <div className="flex items-center gap-4 text-sm mt-1" style={{ color: 'var(--slate)' }}>
              <span className="flex items-center gap-1"><MapPin size={13} />{project.location}</span>
              <span className="flex items-center gap-1"><User size={13} />{project.manager}</span>
              <span className="flex items-center gap-1"><CalendarDays size={13} />{fmtDate(project.startDate)} → {fmtDate(project.targetDate)}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => exportProjectWorkbook(project, pCosts, pSched, pReports)}>
            <Download size={13} /> Export .xlsx
          </button>
          <button className="btn-danger" onClick={() => { if (confirm(`Delete project "${project.name}"? This removes all its data including files.`)) onDelProject(project.id); }}>
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      <div className="flex gap-1 mb-6 flex-wrap">
        {[
          { k: 'overview',  label: 'Overview', icon: LayoutDashboard },
          { k: 'costs',     label: `Costs · ${pCosts.length}`, icon: DollarSign },
          { k: 'schedule',  label: `Schedule · ${pSched.length}`, icon: Calendar },
          { k: 'reports',   label: `Daily reports · ${pReports.length}`, icon: FileText },
          { k: 'files',     label: `Files · ${fileCount}`, icon: Paperclip },
        ].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} className="nav-item" style={{ ...(tab === t.k ? { background: 'var(--ink)', color: 'var(--paper)' } : {}), border: 0 }}>
            <t.icon size={13} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="card p-4"><div className="label">Budget</div><div className="metric-num tabular" style={{ fontSize: 26 }}>{fmt$compact(project.budget)}</div></div>
            <div className="card p-4" style={{ background: 'var(--cream)' }}>
              <div className="label">Spent · {pct.toFixed(0)}%</div>
              <div className="metric-num tabular" style={{ fontSize: 26, color: pct > 90 ? 'var(--rust)' : 'var(--ink)' }}>{fmt$compact(spent)}</div>
              <div className="status-bar mt-2"><div className={'status-bar-fill ' + (pct > 100 ? 'over' : '')} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
            </div>
            <div className="card p-4"><div className="label">Remaining</div><div className="metric-num tabular" style={{ fontSize: 26, color: 'var(--moss)' }}>{fmt$compact((project.budget || 0) - spent)}</div></div>
            <div className="card p-4"><div className="label">Open tasks</div><div className="metric-num tabular" style={{ fontSize: 26 }}>{pSched.filter(s => s.status !== 'done').length}</div></div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="divider-text mb-3" style={{ width: 'auto' }}>Description</div>
              <div className="card p-5"><p className="text-sm" style={{ lineHeight: 1.65 }}>{project.description}</p></div>
            </div>
            <div>
              <div className="divider-text mb-3" style={{ width: 'auto' }}>Cost by type</div>
              <div className="card p-5">
                {Object.entries(byType).length === 0 ? <p className="text-sm" style={{ color: 'var(--slate)' }}>No costs yet.</p> :
                  Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
                    <div key={k} className="mb-3 last:mb-0">
                      <div className="flex items-center justify-between mb-1">
                        <Pill meta={costTypeMeta[k] || costTypeMeta.other} />
                        <span className="font-mono text-sm tabular" style={{ fontWeight: 600 }}>{fmt$(v)}</span>
                      </div>
                      <div className="status-bar"><div className="status-bar-fill" style={{ width: `${spent ? (v / spent) * 100 : 0}%` }} /></div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'costs' && <CostsTable items={pCosts} projects={[project]} project={project} onAdd={() => onAddCost(project.id)} onDel={onDelCost} />}
      {tab === 'schedule' && <ScheduleView items={pSched} projects={[project]} project={project} onAdd={() => onAddTask(project.id)} onDel={onDelTask} />}
      {tab === 'reports' && <ReportsList items={pReports} projects={[project]} onAdd={() => onAddReport(project.id)} onDel={onDelReport} />}
      {tab === 'files' && <FilesView projectId={project.id} onCountChange={setFileCount} />}
    </div>
  );
};

// ============================================================================
//  COSTS TABLE
// ============================================================================
const CostsTable = ({ items, projects, project, onAdd, onDel }) => {
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date_desc');

  const filtered = useMemo(() => {
    let arr = items;
    if (filterType) arr = arr.filter(c => c.type === filterType);
    if (filterStatus) arr = arr.filter(c => c.status === filterStatus);
    if (search) {
      const q = search.toLowerCase();
      arr = arr.filter(c => (c.description || '').toLowerCase().includes(q) || (c.vendor || '').toLowerCase().includes(q) || (c.refDoc || '').toLowerCase().includes(q));
    }
    arr = [...arr];
    if (sortBy === 'date_desc') arr.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (sortBy === 'date_asc') arr.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    if (sortBy === 'amount_desc') arr.sort((a, b) => b.amount - a.amount);
    if (sortBy === 'amount_asc') arr.sort((a, b) => a.amount - b.amount);
    return arr;
  }, [items, filterType, filterStatus, search, sortBy]);

  const total = filtered.reduce((s, c) => s + c.amount, 0);
  const cols = '90px 1fr 130px 110px 100px 110px 40px';

  return (
    <div className="fade-in">
      <SectionHeader eyebrow="Financial" title="Cost tracking" action={
        <>
          <button className="btn-ghost" onClick={() => exportCosts(filtered, projects, project)} disabled={filtered.length === 0}>
            <Download size={13} /> Export .xlsx
          </button>
          <button className="btn-primary" onClick={onAdd}><Plus size={14} /> Add cost</button>
        </>
      } />

      <div className="card p-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-64" style={{ background: 'var(--cream)', borderRadius: 4, padding: '6px 10px', border: '1px solid var(--line)' }}>
            <Search size={14} style={{ color: 'var(--slate)' }} />
            <input className="bg-transparent border-0 text-sm flex-1 outline-none" style={{ fontFamily: 'DM Sans' }} placeholder="Search description, vendor, ref…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="select" style={{ width: 'auto' }} value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="">All types</option>
            {Object.entries(costTypeMeta).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="select" style={{ width: 'auto' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(costStatusMeta).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="select" style={{ width: 'auto' }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date_desc">Newest first</option>
            <option value="date_asc">Oldest first</option>
            <option value="amount_desc">Highest amount</option>
            <option value="amount_asc">Lowest amount</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="grid items-center px-4 py-2.5 text-xs font-medium" style={{ gridTemplateColumns: cols, background: 'var(--cream)', color: 'var(--slate)', borderBottom: '1px solid var(--line)', letterSpacing: '0.04em' }}>
          <div>DATE</div><div>DESCRIPTION</div><div>VENDOR</div><div>TYPE</div><div>STATUS</div><div className="text-right">AMOUNT</div><div></div>
        </div>
        {filtered.length === 0 ? (
          <div className="p-8 text-center" style={{ color: 'var(--slate)' }}>
            <FileSpreadsheet size={28} className="mx-auto mb-2" style={{ color: 'var(--slate-2)' }} />
            <p className="text-sm">No cost items match your filters.</p>
          </div>
        ) : (
          filtered.map(c => (
            <div key={c.id} className="grid items-center px-4 py-3 text-sm table-row" style={{ gridTemplateColumns: cols, borderBottom: '1px solid var(--line-soft)' }}>
              <div className="font-mono text-xs" style={{ color: 'var(--slate)' }}>{fmtDateShort(c.date)}</div>
              <div>
                <div style={{ fontWeight: 500 }}>{c.description}</div>
                {c.refDoc && <div className="font-mono text-xs mt-0.5" style={{ color: 'var(--slate-2)' }}>{c.refDoc}</div>}
              </div>
              <div className="text-xs" style={{ color: 'var(--slate)' }}>{c.vendor}</div>
              <div><Pill meta={costTypeMeta[c.type] || costTypeMeta.other} /></div>
              <div><Pill meta={costStatusMeta[c.status] || costStatusMeta.pending} /></div>
              <div className="font-mono text-right tabular" style={{ fontWeight: 600 }}>{fmt$(c.amount)}</div>
              <div className="text-right">
                <button className="btn-danger" style={{ padding: 4 }} onClick={() => { if (confirm('Delete this cost item?')) onDel(c.id); }}><Trash2 size={12} /></button>
              </div>
            </div>
          ))
        )}
        {filtered.length > 0 && (
          <div className="grid items-center px-4 py-3" style={{ gridTemplateColumns: cols, background: 'var(--cream)', borderTop: '1px solid var(--line)' }}>
            <div></div>
            <div className="text-xs font-medium" style={{ letterSpacing: '0.04em' }}>TOTAL · {filtered.length} ITEMS</div>
            <div></div><div></div><div></div>
            <div className="font-mono text-right tabular" style={{ fontWeight: 700, fontSize: 15 }}>{fmt$(total)}</div>
            <div></div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
//  SCHEDULE / GANTT
// ============================================================================
const ScheduleView = ({ items, projects, project, onAdd, onDel }) => {
  if (items.length === 0) {
    return (
      <div className="fade-in">
        <SectionHeader eyebrow="Timeline" title="Schedule" action={<button className="btn-primary" onClick={onAdd}><Plus size={14} /> Add task</button>} />
        <EmptyState icon={Calendar} title="No tasks yet" hint="Add a milestone to start building your schedule." />
      </div>
    );
  }

  const sortedItems = [...items].sort((a, b) => a.start.localeCompare(b.start));
  const minD = new Date(sortedItems.reduce((m, x) => x.start < m ? x.start : m, sortedItems[0].start));
  const maxD = new Date(sortedItems.reduce((m, x) => x.end > m ? x.end : m, sortedItems[0].end));
  const totalDays = Math.max(1, daysBetween(minD.toISOString().slice(0, 10), maxD.toISOString().slice(0, 10)));

  const months = [];
  const cur = new Date(minD); cur.setDate(1);
  while (cur <= maxD) {
    const startOffset = Math.max(0, daysBetween(minD.toISOString().slice(0, 10), cur.toISOString().slice(0, 10)));
    months.push({ label: cur.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }), start: startOffset, key: cur.toISOString() });
    cur.setMonth(cur.getMonth() + 1);
  }

  const todayOffset = daysBetween(minD.toISOString().slice(0, 10), today());
  const todayPct = (todayOffset / totalDays) * 100;

  return (
    <div className="fade-in">
      <SectionHeader eyebrow="Timeline" title="Schedule" action={
        <>
          <button className="btn-ghost" onClick={() => exportSchedule(items, projects, project)} disabled={items.length === 0}>
            <Download size={13} /> Export .xlsx
          </button>
          <button className="btn-primary" onClick={onAdd}><Plus size={14} /> Add task</button>
        </>
      } />

      <div className="card overflow-hidden">
        <div className="gantt-row" style={{ background: 'var(--cream)', borderBottom: '1px solid var(--line)' }}>
          <div className="px-4 py-2 text-xs font-medium" style={{ color: 'var(--slate)', letterSpacing: '0.04em' }}>TASK</div>
          <div className="relative" style={{ height: 32 }}>
            {months.map((m, i) => {
              const leftPct = (m.start / totalDays) * 100;
              return (
                <div key={m.key} className="absolute flex items-center px-2 text-xs font-mono" style={{ left: `${leftPct}%`, top: 0, bottom: 0, color: 'var(--slate)', borderLeft: i === 0 ? 'none' : '1px solid var(--line-soft)' }}>
                  {m.label}
                </div>
              );
            })}
            {todayPct >= 0 && todayPct <= 100 && (
              <div className="absolute" style={{ left: `${todayPct}%`, top: 0, bottom: 0, width: 1, background: 'var(--rust)' }}>
                <div className="absolute rounded-full" style={{ width: 8, height: 8, top: -4, left: -3.5, background: 'var(--rust)' }}></div>
              </div>
            )}
          </div>
        </div>

        {sortedItems.map(t => {
          const proj = projects.find(p => p.id === t.projectId);
          const startOffset = daysBetween(minD.toISOString().slice(0, 10), t.start);
          const duration = Math.max(1, daysBetween(t.start, t.end));
          const leftPct = (startOffset / totalDays) * 100;
          const widthPct = (duration / totalDays) * 100;
          const meta = taskStatusMeta[t.status];
          return (
            <div key={t.id} className="gantt-row group">
              <div className="px-4 py-2 5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{t.name}</div>
                    {t.owner && <div className="text-xs truncate" style={{ color: 'var(--slate-2)' }}>{t.owner}</div>}
                  </div>
                  <button className="btn-danger" style={{ padding: 4 }} onClick={() => { if (confirm('Delete this task?')) onDel(t.id); }}><Trash2 size={12} /></button>
                </div>
              </div>
              <div className="relative" style={{ height: 38 }}>
                {todayPct >= 0 && todayPct <= 100 && (
                  <div className="absolute" style={{ left: `${todayPct}%`, top: 0, bottom: 0, width: 1, background: 'var(--rust)', opacity: 0.4 }}></div>
                )}
                <div className="gantt-bar absolute" style={{ left: `${leftPct}%`, width: `${widthPct}%`, background: meta.bar, opacity: t.status === 'done' ? 0.6 : 1, top: '50%', transform: 'translateY(-50%)' }} title={`${t.name} · ${fmtDateShort(t.start)} → ${fmtDateShort(t.end)}`}>
                  <div className="px-2 h-full flex items-center text-xs whitespace-nowrap overflow-hidden" style={{ color: 'var(--paper)', fontWeight: 500 }}>
                    {fmtDateShort(t.start)} → {fmtDateShort(t.end)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-4 text-xs" style={{ color: 'var(--slate)' }}>
        {Object.entries(taskStatusMeta).map(([k, m]) => (
          <div key={k} className="flex items-center gap-1.5">
            <span style={{ width: 10, height: 10, borderRadius: 2, background: m.bar }} /> {m.label}
          </div>
        ))}
        <div className="flex items-center gap-1.5 ml-auto">
          <span style={{ width: 2, height: 12, background: 'var(--rust)' }} /> Today
        </div>
      </div>
    </div>
  );
};

// ============================================================================
//  DAILY REPORTS
// ============================================================================
const ReportsList = ({ items, projects, onAdd, onDel }) => {
  const [expanded, setExpanded] = useState({});
  const sorted = [...items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  return (
    <div className="fade-in">
      <SectionHeader eyebrow="Field" title="Daily reports" action={<button className="btn-primary" onClick={onAdd}><Plus size={14} /> New report</button>} />

      {sorted.length === 0 ? (
        <EmptyState icon={FileText} title="No reports yet" hint="Field reports help track daily progress, weather, crew, and issues." />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {sorted.map(r => {
            const open = expanded[r.id];
            return (
              <div key={r.id} className="card">
                <div className="p-4 cursor-pointer" onClick={() => setExpanded({ ...expanded, [r.id]: !open })}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="font-display text-lg" style={{ fontWeight: 500 }}>{fmtDate(r.date)}</div>
                    </div>
                    <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--slate)' }}>
                      <span className="flex items-center gap-1"><User size={11} />{r.author}</span>
                      {r.weather && <span className="flex items-center gap-1"><Wind size={11} />{r.weather}</span>}
                      {r.crewCount != null && r.crewCount > 0 && <span className="font-mono tabular">{r.crewCount} crew</span>}
                      <ChevronDown size={14} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </div>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--slate)', lineHeight: 1.55, display: '-webkit-box', WebkitLineClamp: open ? 'unset' : 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.work}</p>
                </div>
                {open && (
                  <div className="px-4 pb-4" style={{ borderTop: '1px solid var(--line-soft)' }}>
                    <div className="grid grid-cols-1 gap-3 pt-3">
                      {r.issues && (
                        <div>
                          <div className="label flex items-center gap-1.5 mb-1"><AlertCircle size={12} style={{ color: 'var(--amber)' }} /> Issues / blockers</div>
                          <p className="text-sm" style={{ lineHeight: 1.55 }}>{r.issues}</p>
                        </div>
                      )}
                      {r.nextSteps && (
                        <div>
                          <div className="label flex items-center gap-1.5 mb-1"><ArrowUpRight size={12} style={{ color: 'var(--moss)' }} /> Next steps</div>
                          <p className="text-sm" style={{ lineHeight: 1.55 }}>{r.nextSteps}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end mt-3">
                      <button className="btn-danger" onClick={(e) => { e.stopPropagation(); if (confirm('Delete this report?')) onDel(r.id); }}><Trash2 size={12} /> Delete</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ============================================================================
//  FILES VIEW (drag/drop + IndexedDB)
// ============================================================================
const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB per file

const FilesView = ({ projectId, onCountChange }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await FileStore.list(projectId);
      setFiles(list);
      onCountChange?.(list.length);
    } catch (e) {
      console.error(e);
      setError('Failed to load files.');
    }
    setLoading(false);
  }, [projectId, onCountChange]);

  useEffect(() => { refresh(); }, [refresh]);

  const handleFiles = async (fileList) => {
    setError('');
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    const arr = Array.from(fileList);
    const oversize = arr.filter((f) => f.size > MAX_FILE_BYTES).map((f) => f.name);
    const ok = arr.filter((f) => f.size <= MAX_FILE_BYTES);
    try {
      for (const f of ok) {
        await FileStore.add({ projectId, file: f });
      }
    } catch (e) {
      console.error(e);
      setError('Upload failed. Browser storage may be full.');
    }
    if (oversize.length) {
      setError(`Skipped (over 50MB): ${oversize.join(', ')}`);
    }
    setUploading(false);
    refresh();
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };
  const onDragOver = (e) => { e.preventDefault(); setDragActive(true); };
  const onDragLeave = (e) => { e.preventDefault(); setDragActive(false); };

  const handleDelete = async (meta) => {
    if (!confirm(`Delete "${meta.name}"?`)) return;
    await FileStore.remove(meta.id);
    refresh();
  };

  return (
    <div className="fade-in">
      <SectionHeader eyebrow="Documents" title="Files" action={
        <button className="btn-primary" onClick={() => inputRef.current?.click()}>
          <Upload size={14} /> Upload files
        </button>
      } />

      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }}
      />

      {/* Dropzone */}
      <div
        className={'dropzone p-5 mb-4 text-center ' + (dragActive ? 'active' : '')}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
        style={{ padding: files.length === 0 ? 48 : 20 }}
      >
        {uploading ? (
          <div className="flex items-center justify-center gap-2" style={{ color: 'var(--moss)' }}>
            <Loader2 size={18} className="animate-spin" /> <span className="text-sm">Saving file(s)…</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3">
            <Upload size={files.length === 0 ? 22 : 16} style={{ color: 'var(--slate)' }} />
            <div className="text-left">
              <div className={files.length === 0 ? 'font-display text-lg' : 'text-sm font-medium'} style={{ fontWeight: files.length === 0 ? 500 : 600 }}>
                Drop files here, or click to browse
              </div>
              <div className="text-xs" style={{ color: 'var(--slate)' }}>
                Stored locally in this browser · up to 50&nbsp;MB per file · PDF, drawings, photos, spreadsheets, anything
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="card p-3 mb-4 flex items-center gap-2" style={{ background: 'var(--amber-soft)', borderColor: 'var(--amber)', color: 'var(--rust)' }}>
          <AlertCircle size={14} /> <span className="text-sm">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="card p-8 text-center" style={{ color: 'var(--slate)' }}>
          <Loader2 size={20} className="animate-spin mx-auto mb-2" /> Loading files…
        </div>
      ) : files.length === 0 ? (
        <EmptyState icon={Paperclip} title="No files yet" hint="Drop PDFs, drawings, photos, or any project documents above to attach them to this project." />
      ) : (
        <div className="card overflow-hidden">
          <div className="grid items-center px-4 py-2.5 text-xs font-medium" style={{ gridTemplateColumns: '40px 1fr 100px 130px 200px', background: 'var(--cream)', color: 'var(--slate)', borderBottom: '1px solid var(--line)', letterSpacing: '0.04em' }}>
            <div></div><div>NAME</div><div className="text-right">SIZE</div><div>UPLOADED</div><div className="text-right">ACTIONS</div>
          </div>
          {files.map(f => (
            <div key={f.id} className="grid items-center px-4 py-3 text-sm table-row" style={{ gridTemplateColumns: '40px 1fr 100px 130px 200px', borderBottom: '1px solid var(--line-soft)' }}>
              <div style={{ color: 'var(--slate)' }}>{fileIconFor(f.type)}</div>
              <div className="min-w-0">
                <div style={{ fontWeight: 500 }} className="truncate" title={f.name}>{f.name}</div>
                <div className="font-mono text-xs" style={{ color: 'var(--slate-2)' }}>{f.type || 'unknown'}</div>
              </div>
              <div className="font-mono text-xs text-right tabular" style={{ color: 'var(--slate)' }}>{fmtFileSize(f.size)}</div>
              <div className="text-xs" style={{ color: 'var(--slate)' }}>{fmtDate(f.uploadedAt.slice(0, 10))}</div>
              <div className="flex justify-end gap-1">
                <button className="btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => FileStore.openInTab(f)} title="Open in new tab">
                  <Eye size={12} /> View
                </button>
                <button className="btn-ghost" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => FileStore.download(f)} title="Download">
                  <Download size={12} /> Download
                </button>
                <button className="btn-danger" style={{ padding: 4 }} onClick={() => handleDelete(f)} title="Delete">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
//  FORMS
// ============================================================================
const ProjectForm = ({ onSave, onCancel }) => {
  const [f, setF] = useState({
    id: uid(), name: '', code: '', location: '', address: '', manager: '', status: 'planning', phase: '',
    startDate: today(), targetDate: today(), budget: 0, description: '', color: 'leaf',
  });
  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div><label className="label">Project name</label><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">Code</label><input className="input" value={f.code} onChange={e => setF({ ...f, code: e.target.value })} placeholder="e.g. TR-2026" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div><label className="label">Location</label><input className="input" value={f.location} onChange={e => setF({ ...f, location: e.target.value })} /></div>
        <div><label className="label">Project manager</label><input className="input" value={f.manager} onChange={e => setF({ ...f, manager: e.target.value })} /></div>
      </div>
      <div className="mb-3"><label className="label">Address</label><input className="input" value={f.address || ''} onChange={e => setF({ ...f, address: e.target.value })} /></div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div><label className="label">Status</label>
          <select className="select" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
            {Object.entries(statusMeta).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div><label className="label">Phase</label><input className="input" value={f.phase} onChange={e => setF({ ...f, phase: e.target.value })} placeholder="e.g. Construction" /></div>
        <div><label className="label">Color</label>
          <select className="select" value={f.color} onChange={e => setF({ ...f, color: e.target.value })}>
            <option value="leaf">Leaf green</option><option value="moss">Moss</option><option value="amber">Amber</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div><label className="label">Start date</label><input type="date" className="input" value={f.startDate} onChange={e => setF({ ...f, startDate: e.target.value })} /></div>
        <div><label className="label">Target end</label><input type="date" className="input" value={f.targetDate} onChange={e => setF({ ...f, targetDate: e.target.value })} /></div>
        <div><label className="label">Budget ($)</label><input type="number" className="input" value={f.budget} onChange={e => setF({ ...f, budget: parseFloat(e.target.value) || 0 })} /></div>
      </div>
      <div className="mb-3"><label className="label">Description</label><textarea className="textarea" rows={4} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} /></div>
      <div className="flex justify-end gap-2 mt-4">
        <button className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" onClick={() => onSave(f)}>Save project</button>
      </div>
    </>
  );
};

const CostForm = ({ projects, defaultProjectId, onSave, onCancel }) => {
  const [f, setF] = useState({
    id: uid(), projectId: defaultProjectId || projects[0]?.id || '', date: today(), vendor: '',
    category: 'Electrical', type: 'proposal', description: '', amount: 0, status: 'pending', refDoc: '',
  });
  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div><label className="label">Project</label>
          <select className="select" value={f.projectId} onChange={e => setF({ ...f, projectId: e.target.value })}>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div><label className="label">Date</label><input type="date" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></div>
      </div>
      <div className="mb-3"><label className="label">Description</label><input className="input" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder="e.g. 1000A DP & Generator Trailer Feeds" /></div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div><label className="label">Vendor</label><input className="input" value={f.vendor} onChange={e => setF({ ...f, vendor: e.target.value })} /></div>
        <div><label className="label">Category</label>
          <select className="select" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>
            <option>Electrical</option><option>Civil</option><option>Mechanical</option><option>Piping</option><option>Equipment</option><option>Permits</option><option>Labor</option><option>Other</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div><label className="label">Type</label>
          <select className="select" value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>
            {Object.entries(costTypeMeta).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div><label className="label">Status</label>
          <select className="select" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
            {Object.entries(costStatusMeta).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div><label className="label">Amount ($)</label><input type="number" className="input" value={f.amount} onChange={e => setF({ ...f, amount: parseFloat(e.target.value) || 0 })} /></div>
      </div>
      <div className="mb-3"><label className="label">Ref / Document #</label><input className="input" value={f.refDoc} onChange={e => setF({ ...f, refDoc: e.target.value })} placeholder="CO-12, prop 250609, invoice #…" /></div>
      <div className="flex justify-end gap-2 mt-4">
        <button className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" onClick={() => onSave(f)}>Save cost</button>
      </div>
    </>
  );
};

const TaskForm = ({ projects, defaultProjectId, onSave, onCancel }) => {
  const [f, setF] = useState({
    id: uid(), projectId: defaultProjectId || projects[0]?.id || '', name: '',
    start: today(), end: today(), status: 'planned', owner: '',
  });
  return (
    <>
      <div className="mb-3"><label className="label">Task / milestone</label><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div><label className="label">Project</label>
          <select className="select" value={f.projectId} onChange={e => setF({ ...f, projectId: e.target.value })}>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div><label className="label">Owner</label><input className="input" value={f.owner} onChange={e => setF({ ...f, owner: e.target.value })} placeholder="Crew or person" /></div>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div><label className="label">Start</label><input type="date" className="input" value={f.start} onChange={e => setF({ ...f, start: e.target.value })} /></div>
        <div><label className="label">End</label><input type="date" className="input" value={f.end} onChange={e => setF({ ...f, end: e.target.value })} /></div>
        <div><label className="label">Status</label>
          <select className="select" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
            {Object.entries(taskStatusMeta).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" onClick={() => onSave(f)}>Save task</button>
      </div>
    </>
  );
};

const ReportForm = ({ projects, defaultProjectId, onSave, onCancel }) => {
  const [f, setF] = useState({
    id: uid(), projectId: defaultProjectId || projects[0]?.id || '', date: today(),
    author: '', weather: '', crewCount: 0, work: '', issues: '', nextSteps: '',
  });
  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div><label className="label">Project</label>
          <select className="select" value={f.projectId} onChange={e => setF({ ...f, projectId: e.target.value })}>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div><label className="label">Date</label><input type="date" className="input" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div><label className="label">Author</label><input className="input" value={f.author} onChange={e => setF({ ...f, author: e.target.value })} /></div>
        <div><label className="label">Weather</label><input className="input" value={f.weather} onChange={e => setF({ ...f, weather: e.target.value })} placeholder="Clear, 52°F" /></div>
        <div><label className="label">Crew count</label><input type="number" className="input" value={f.crewCount} onChange={e => setF({ ...f, crewCount: parseInt(e.target.value) || 0 })} /></div>
      </div>
      <div className="mb-3"><label className="label">Work completed</label><textarea className="textarea" rows={3} value={f.work} onChange={e => setF({ ...f, work: e.target.value })} /></div>
      <div className="mb-3"><label className="label">Issues / blockers</label><textarea className="textarea" rows={2} value={f.issues} onChange={e => setF({ ...f, issues: e.target.value })} /></div>
      <div className="mb-3"><label className="label">Next steps</label><textarea className="textarea" rows={2} value={f.nextSteps} onChange={e => setF({ ...f, nextSteps: e.target.value })} /></div>
      <div className="flex justify-end gap-2 mt-4">
        <button className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" onClick={() => onSave(f)}>Save report</button>
      </div>
    </>
  );
};

// ============================================================================
//  ROOT APP
// ============================================================================
export default function App() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('projects');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [costs, setCosts] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [reports, setReports] = useState([]);
  const [modal, setModal] = useState(null);
  const [modalDefault, setModalDefault] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        // Cleanup: older versions of the app pre-loaded demo projects
        // (Timber Ridge, Effingham, Rumpke) into this browser's localStorage and
        // IndexedDB. Wipe any of that previously stored data so returning visitors
        // start from a clean, empty workspace.
        //
        // This is versioned rather than a one-shot boolean: visitors who already
        // ran an earlier cleanup (and so had the old `m2x:purged` flag set) would
        // otherwise never be cleaned again, leaving stale demo projects in place.
        // Bumping PURGE_VERSION forces the wipe to run exactly once more for every
        // browser, then stay quiet on subsequent loads.
        const PURGE_VERSION = 2;
        const purgedVersion = await Store.get('m2x:purge-version', 0);
        if (purgedVersion < PURGE_VERSION) {
          await Promise.all([
            Store.remove('m2x:projects'),
            Store.remove('m2x:costs'),
            Store.remove('m2x:schedule'),
            Store.remove('m2x:reports'),
            Store.remove('m2x:init'),
            Store.remove('m2x:purged'), // retire the old one-shot flag
          ]);
          try { await FileStore.clearAll(); } catch (e) { console.error('File store wipe failed', e); }
          await Store.set('m2x:purge-version', PURGE_VERSION);
        }

        const [pr, co, sc, rp] = await Promise.all([
          Store.get('m2x:projects', []),
          Store.get('m2x:costs', []),
          Store.get('m2x:schedule', []),
          Store.get('m2x:reports', []),
        ]);
        setProjects(pr); setCosts(co); setSchedule(sc); setReports(rp);
      } catch (e) {
        console.error('Bootstrap failed:', e);
        setProjects(seedProjects); setCosts(seedCosts); setSchedule(seedSchedule); setReports(seedReports);
      }
      setLoading(false);
    })();
  }, []);

  const saveProjects = async (next) => { setProjects(next); await Store.set('m2x:projects', next); };
  const saveCosts = async (next) => { setCosts(next); await Store.set('m2x:costs', next); };
  const saveSchedule = async (next) => { setSchedule(next); await Store.set('m2x:schedule', next); };
  const saveReports = async (next) => { setReports(next); await Store.set('m2x:reports', next); };

  const addProject = (p) => { saveProjects([...projects, p]); setModal(null); };
  const addCost = (c) => { saveCosts([...costs, c]); setModal(null); };
  const addTask = (t) => { saveSchedule([...schedule, t]); setModal(null); };
  const addReport = (r) => { saveReports([...reports, r]); setModal(null); };

  const delProject = async (id) => {
    saveProjects(projects.filter(p => p.id !== id));
    saveCosts(costs.filter(c => c.projectId !== id));
    saveSchedule(schedule.filter(s => s.projectId !== id));
    saveReports(reports.filter(r => r.projectId !== id));
    try { await FileStore.removeProject(id); } catch (e) { console.error(e); }
    setSelectedProjectId(null); setView('projects');
  };
  const delCost = (id) => saveCosts(costs.filter(c => c.id !== id));
  const delTask = (id) => saveSchedule(schedule.filter(s => s.id !== id));
  const delReport = (id) => saveReports(reports.filter(r => r.id !== id));

  const openProject = (id) => { setSelectedProjectId(id); setView('project'); };
  const project = projects.find(p => p.id === selectedProjectId);

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="m2x-root flex items-center justify-center" style={{ minHeight: '100vh' }}>
          <div className="text-center">
            <Loader2 size={32} className="animate-spin mx-auto mb-3" style={{ color: 'var(--moss)' }} />
            <div className="text-sm" style={{ color: 'var(--slate)' }}>Loading M2X Project Hub…</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="m2x-root flex">
        <aside className="w-60 flex-shrink-0 p-4" style={{ borderRight: '1px solid var(--line)', minHeight: '100vh' }}>
          <div className="flex items-center gap-2 mb-8 px-2 pt-1">
            <div style={{ width: 32, height: 32, background: 'var(--moss)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Hexagon size={18} style={{ color: 'var(--leaf)' }} fill="var(--leaf)" />
            </div>
            <div>
              <div className="font-display text-base" style={{ fontWeight: 600, lineHeight: 1 }}>M2X</div>
              <div className="text-xs" style={{ color: 'var(--slate-2)', lineHeight: 1 }}>Project Hub</div>
            </div>
          </div>

          <div className="divider-text mb-2 px-1" style={{ width: 'auto' }}>Workspace</div>
          <nav className="flex flex-col gap-1 mb-6">
            <div className={'nav-item ' + (view === 'dashboard' ? 'active' : '')} onClick={() => { setView('dashboard'); setSelectedProjectId(null); }}>
              <LayoutDashboard size={14} /> Overview
            </div>
            <div className={'nav-item ' + (view === 'projects' || view === 'project' ? 'active' : '')} onClick={() => { setView('projects'); setSelectedProjectId(null); }}>
              <FolderKanban size={14} /> Projects
              <span className="ml-auto font-mono text-xs">{projects.length}</span>
            </div>
          </nav>

          {projects.length > 0 && (
            <>
              <div className="divider-text mb-2 px-1" style={{ width: 'auto' }}>Jump to project</div>
              <nav className="flex flex-col gap-1 mb-6">
                {projects.map(p => (
                  <div
                    key={p.id}
                    className={'nav-item ' + (view === 'project' && selectedProjectId === p.id ? 'active' : '')}
                    onClick={() => { setSelectedProjectId(p.id); setView('project'); }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: projectColorVar(p.color), flexShrink: 0 }} />
                    <span className="truncate">{p.name}</span>
                  </div>
                ))}
              </nav>
            </>
          )}

          <div className="divider-text mb-2 px-1" style={{ width: 'auto' }}>Quick add</div>
          <div className="flex flex-col gap-1">
            <button className="nav-item" style={{ width: '100%', textAlign: 'left', border: 0, background: 'transparent' }} onClick={() => setModal('project')}><Plus size={13} /> Project</button>
            <button className="nav-item" style={{ width: '100%', textAlign: 'left', border: 0, background: 'transparent' }} onClick={() => setModal('cost')}><Plus size={13} /> Cost item</button>
            <button className="nav-item" style={{ width: '100%', textAlign: 'left', border: 0, background: 'transparent' }} onClick={() => setModal('task')}><Plus size={13} /> Schedule task</button>
            <button className="nav-item" style={{ width: '100%', textAlign: 'left', border: 0, background: 'transparent' }} onClick={() => setModal('report')}><Plus size={13} /> Daily report</button>
          </div>

          <div className="mt-8 px-2 text-xs" style={{ color: 'var(--slate-2)' }}>
            <div className="flex items-center gap-1.5">
              <CircleDot size={10} style={{ color: 'var(--leaf)' }} />
              <span>Local persistence on</span>
            </div>
            <div className="mt-1" style={{ lineHeight: 1.4 }}>Data and files are stored in this browser and survive between sessions.</div>
          </div>
        </aside>

        <main className="flex-1 p-8 scroll-y" style={{ maxHeight: '100vh' }}>
          {view === 'dashboard' && (
            <Dashboard
              projects={projects} costs={costs} reports={reports} schedule={schedule}
              onOpenProject={openProject}
              onExportPortfolio={() => exportPortfolio(projects, costs, schedule, reports)}
            />
          )}
          {view === 'projects' && (
            <ProjectsList
              projects={projects} costs={costs} schedule={schedule}
              onOpenProject={openProject} onAdd={() => setModal('project')}
            />
          )}
          {view === 'project' && project && (
            <ProjectDetail
              project={project} costs={costs} schedule={schedule} reports={reports}
              onBack={() => { setView('projects'); setSelectedProjectId(null); }}
              onAddCost={(pid) => { setModalDefault(pid); setModal('cost'); }}
              onAddTask={(pid) => { setModalDefault(pid); setModal('task'); }}
              onAddReport={(pid) => { setModalDefault(pid); setModal('report'); }}
              onDelCost={delCost} onDelTask={delTask} onDelReport={delReport}
              onDelProject={delProject}
            />
          )}
        </main>

        <Modal open={modal === 'project'} onClose={() => setModal(null)} title="New project">
          <ProjectForm onSave={addProject} onCancel={() => setModal(null)} />
        </Modal>
        <Modal open={modal === 'cost'} onClose={() => setModal(null)} title="Add cost item">
          <CostForm projects={projects} defaultProjectId={modalDefault} onSave={addCost} onCancel={() => setModal(null)} />
        </Modal>
        <Modal open={modal === 'task'} onClose={() => setModal(null)} title="Add schedule task">
          <TaskForm projects={projects} defaultProjectId={modalDefault} onSave={addTask} onCancel={() => setModal(null)} />
        </Modal>
        <Modal open={modal === 'report'} onClose={() => setModal(null)} title="New daily report">
          <ReportForm projects={projects} defaultProjectId={modalDefault} onSave={addReport} onCancel={() => setModal(null)} />
        </Modal>
      </div>
    </>
  );
}
