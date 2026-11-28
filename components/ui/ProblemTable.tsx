'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { CheckCircle2, Circle, Search, Minus } from 'lucide-react';
import { LC, LcDiff } from './lc';
export interface Row { id: string; href: string; title: string; category: string; difficulty: string; xp: number; solved: boolean; attempted: boolean }
const DIFFS = ['beginner', 'intermediate', 'advanced', 'expert'];
export function ProblemTable({ title, sub, rows, catLabel }: { title: string; sub: string; rows: Row[]; catLabel: string }) {
  const [q, setQ] = useState(''); const [d, setD] = useState('all'); const [c, setC] = useState('all'); const [st, setSt] = useState('all');
  const cats = useMemo(() => [...new Set(rows.map(r => r.category))], [rows]);
  const list = rows.filter(r => (d === 'all' || r.difficulty === d) && (c === 'all' || r.category === c) && (st === 'all' || (st === 'solved' ? r.solved : !r.solved)) && r.title.toLowerCase().includes(q.toLowerCase()));
  const solved = rows.filter(r => r.solved).length; const by = (x: string) => ({ s: rows.filter(r => r.difficulty === x && r.solved).length, t: rows.filter(r => r.difficulty === x).length });
  const Pill = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => <button onClick={onClick} className={clsx('h-8 px-3 rounded-full text-[13px] transition-colors', on ? 'bg-fg text-bg font-medium' : 'bg-s2 text-mute hover:text-fg')}>{children}</button>;
  return <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 rise">
    <div className="flex flex-wrap items-end justify-between gap-4 mb-5"><div><h1 className="text-xl font-semibold">{title}</h1><p className="text-sm text-mute mt-1 max-w-xl">{sub}</p></div>
      <div className="flex items-center gap-5 rounded-lg bg-s1 px-4 py-3"><div className="text-center"><div className="text-xl font-semibold tabular-nums leading-none">{solved}<span className="text-sm text-mute font-normal">/{rows.length}</span></div><div className="text-[11px] text-mute mt-1">Solved</div></div>
        <div className="space-y-0.5 text-xs">{DIFFS.filter(x => by(x).t).map(x => <div key={x} className="flex items-center gap-3 justify-between min-w-[110px]"><LcDiff d={x} /><span className="tabular-nums text-mute">{by(x).s}/{by(x).t}</span></div>)}</div></div></div>
    <div className="flex flex-wrap items-center gap-2 mb-3"><div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search problems" className="h-8 pl-8 pr-3 rounded-md bg-s2 text-sm outline-none placeholder:text-mute w-52 focus:ring-1 focus:ring-[rgb(var(--acc))]" /></div>
      <select value={d} onChange={e => setD(e.target.value)} aria-label="Difficulty" className="h-8 px-3 rounded-md bg-s2 text-[13px]"><option value="all">Difficulty</option>{DIFFS.map(x => <option key={x} value={x}>{LC[x].label}</option>)}</select>
      <select value={st} onChange={e => setSt(e.target.value)} aria-label="Status" className="h-8 px-3 rounded-md bg-s2 text-[13px]"><option value="all">Status</option><option value="todo">Todo</option><option value="solved">Solved</option></select></div>
    <div className="flex flex-wrap gap-2 mb-4"><Pill on={c === 'all'} onClick={() => setC('all')}>All {catLabel}</Pill>{cats.map(x => <Pill key={x} on={c === x} onClick={() => setC(x)}>{x}</Pill>)}</div>
    <div className="rounded-lg overflow-hidden">
      <div className="hidden sm:grid grid-cols-[48px_minmax(0,1fr)_180px_70px_90px] px-4 py-2 text-xs text-mute border-b border-line bg-s1"><span>Status</span><span>Title</span><span>{catLabel}</span><span>XP</span><span>Difficulty</span></div>
      {list.map((r, i) => <Link key={r.id} href={r.href} className={clsx('grid sm:grid-cols-[48px_minmax(0,1fr)_180px_70px_90px] items-center gap-x-2 px-4 py-3 text-sm hover:bg-s2 transition-colors', i % 2 === 0 ? 'bg-s1' : 'bg-bg')}>
        <span className="hidden sm:block">{r.solved ? <CheckCircle2 size={16} style={{ color: `rgb(${LC.beginner.c})` }} /> : r.attempted ? <Minus size={16} className="text-am" /> : <Circle size={16} className="text-line" />}</span>
        <span className="truncate font-medium">{i + 1}. {r.title}</span><span className="hidden sm:block text-mute truncate">{r.category}</span><span className="hidden sm:block text-mute tabular-nums">{r.xp}</span><span className="text-xs sm:text-sm"><LcDiff d={r.difficulty} /></span></Link>)}
      {list.length === 0 && <div className="py-12 text-center text-sm text-mute bg-s1">No problems match your filters.</div>}
    </div></div>;
}
