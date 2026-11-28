'use client';
import { useState } from 'react';
import { Controls, Frame, Cell, Pill, useSteps } from './kit';
import clsx from 'clsx';

const STAGES = [['FROM orders', 30000, 'Start with every row of the table.'], ['WHERE status <> \'cancelled\'', 25000, 'Rows are filtered first, so later stages do less work.'], ['GROUP BY month', 12, 'Rows collapse into one bucket per month.'], ['HAVING count(*) > 1000', 10, 'Buckets, not rows, are filtered here: aggregates only exist now.'], ['SELECT month, sum(total)', 10, 'The select list is evaluated now, which is why WHERE cannot see its aliases.'], ['ORDER BY month', 10, 'Sorting happens late.'], ['LIMIT 3', 3, 'Finally trim the output.']] as const;
export function QueryPipeline() {
  const s = useSteps(STAGES.length, 1500);
  return <Frame caption={<><b>{STAGES[s.i][0]}</b> → {STAGES[s.i][1].toLocaleString()} rows. {STAGES[s.i][2]}</>}>
    <div className="flex flex-wrap gap-2 items-center">{STAGES.map((st, k) => <div key={k} className={clsx('px-3 py-2 rounded-md border text-xs transition-all', k === s.i ? 'border-em bg-em/10 scale-105' : k < s.i ? 'border-line bg-s2' : 'border-line opacity-40')}><div className="font-mono">{st[0]}</div><div className="text-mute mt-0.5">{st[1].toLocaleString()} rows</div></div>)}</div>
    <Controls s={s} /></Frame>;
}

type T = true | false | null;
const fmt = (v: T) => v === null ? 'NULL' : v ? 'TRUE' : 'FALSE';
export function NullLogic() {
  const [a, setA] = useState<T>(true); const [b, setB] = useState<T>(null); const [op, setOp] = useState('AND');
  const res: T = op === 'AND' ? (a === false || b === false ? false : a === null || b === null ? null : true) : op === 'OR' ? (a === true || b === true ? true : a === null || b === null ? null : false) : op === '=' ? (a === null || b === null ? null : a === b) : a === b;
  const opts: T[] = [true, false, null]; const label = op === '=' ? '=' : op === 'IS NOT DISTINCT FROM' ? 'IS NOT DISTINCT FROM' : op;
  return <Frame caption={<>Rows survive <code>WHERE</code> only when the result is <b>TRUE</b>. UNKNOWN (NULL) is dropped, just like FALSE. Try <b>NULL = NULL</b>, then switch to IS NOT DISTINCT FROM.</>}>
    <div className="flex flex-wrap items-center gap-3 text-sm"><div className="flex gap-1">{opts.map(v => <Pill key={String(v)} on={a === v} onClick={() => setA(v)}>{fmt(v)}</Pill>)}</div>
      <select className="btn" value={op} onChange={e => setOp(e.target.value)} aria-label="Operator">{['AND', 'OR', '=', 'IS NOT DISTINCT FROM'].map(o => <option key={o}>{o}</option>)}</select>
      <div className="flex gap-1">{opts.map(v => <Pill key={String(v)} on={b === v} onClick={() => setB(v)}>{fmt(v)}</Pill>)}</div><span className="text-mute">=</span>
      <Cell tone={res === true ? 'border-em bg-em/10' : res === null ? 'border-am bg-am/10' : 'border-rd bg-rd/10'} className="text-sm">{fmt(res)}</Cell></div>
    <div className="mt-2 text-xs text-mute font-mono">{fmt(a)} {label} {fmt(b)}</div></Frame>;
}

const A = [1, 2, 3, 4], B = [3, 4, 5];
export function JoinViz() {
  const [t, setT] = useState('INNER');
  const rows: [number | null, number | null][] = []; 
  for (const a of A) { const m = B.includes(a); if (m) rows.push([a, a]); else if (t === 'LEFT' || t === 'FULL') rows.push([a, null]); }
  for (const b of B) if (!A.includes(b) && (t === 'RIGHT' || t === 'FULL')) rows.push([null, b]);
  if (t === 'CROSS') { rows.length = 0; for (const a of A) for (const b of B) rows.push([a, b]); }
  const cap: Record<string, string> = { INNER: 'Only keys present on both sides.', LEFT: 'Every left row; NULL where the right has no match. Filter on NULL to find missing rows.', RIGHT: 'Mirror of LEFT.', FULL: 'Everything from both sides.', CROSS: 'Every combination (A x B), no ON condition: use with care.' };
  return <Frame caption={cap[t]}><div className="flex gap-1 mb-3 flex-wrap">{['INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'].map(x => <Pill key={x} on={t === x} onClick={() => setT(x)}>{x}</Pill>)}</div>
    <div className="grid grid-cols-3 gap-4 text-xs"><div><div className="text-mute mb-1">a.id</div><div className="flex flex-col gap-1">{A.map(a => <Cell key={a} tone={B.includes(a) ? 'border-em bg-em/10' : ''}>{a}</Cell>)}</div></div>
      <div><div className="text-mute mb-1">b.id</div><div className="flex flex-col gap-1">{B.map(b => <Cell key={b} tone={A.includes(b) ? 'border-em bg-em/10' : ''}>{b}</Cell>)}</div></div>
      <div><div className="text-mute mb-1">result ({rows.length})</div><div className="flex flex-col gap-1 max-h-48 overflow-auto">{rows.map((r, i) => <Cell key={i}>{r[0] ?? 'NULL'} | {r[1] ?? 'NULL'}</Cell>)}</div></div></div></Frame>;
}

const TREE: Record<number, number[]> = { 1: [2, 3, 4], 2: [5, 6], 3: [7], 4: [], 5: [8, 9], 6: [], 7: [], 8: [], 9: [] };
const LEVEL: Record<number, number> = { 1: 0, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 3, 9: 3 };
export function RecursiveCte() {
  const s = useSteps(5, 1500);
  const shown = Object.keys(LEVEL).map(Number).filter(n => LEVEL[n] <= Math.min(s.i, 3));
  const lv = (n: number) => LEVEL[n]; const active = s.i === 4 ? -1 : s.i;
  return <Frame caption={s.i === 0 ? 'Anchor: the starting row (WHERE id = 1).' : s.i < 4 ? `Iteration ${s.i}: join the previous level's rows to find their direct reports. New rows: ${shown.filter(n => lv(n) === s.i).join(', ')}` : 'An iteration found no new rows, so the recursion ends. The result is every row collected.'}>
    <div className="flex gap-6 flex-wrap">{[0, 1, 2, 3].map(L => <div key={L}><div className="text-[10px] text-mute mb-1 uppercase">depth {L}</div><div className="flex flex-col gap-1">{Object.keys(LEVEL).map(Number).filter(n => lv(n) === L).map(n => <Cell key={n} tone={shown.includes(n) ? (lv(n) === active ? 'border-em bg-em/15' : 'border-vi bg-vi/10') : 'opacity-20 border-line'}>user {n}</Cell>)}</div></div>)}</div><Controls s={s} /></Frame>;
}

const ROWS = [['eng', 'ana', 90], ['eng', 'bo', 80], ['eng', 'cy', 80], ['ops', 'di', 70], ['ops', 'ed', 60]] as const;
export function WindowViz() {
  const [f, setF] = useState('sum');
  const out = ROWS.map((r, i) => { const part = ROWS.filter(x => x[0] === r[0]); const idx = part.findIndex(x => x[1] === r[1]); 
    if (f === 'sum') return part.slice(0, idx + 1).reduce((a, x) => a + x[2], 0);
    if (f === 'row_number') return idx + 1; if (f === 'rank') return 1 + part.filter(x => x[2] > r[2]).length;
    if (f === 'dense_rank') return 1 + new Set(part.filter(x => x[2] > r[2]).map(x => x[2])).size; return idx ? part[idx - 1][2] : null; });
  const sql: Record<string, string> = { sum: 'sum(sal) OVER (PARTITION BY dept ORDER BY sal DESC)', row_number: 'row_number() OVER (PARTITION BY dept ORDER BY sal DESC)', rank: 'rank() OVER (PARTITION BY dept ORDER BY sal DESC)', dense_rank: 'dense_rank() OVER (...)', lag: 'lag(sal) OVER (PARTITION BY dept ORDER BY sal DESC)' };
  return <Frame caption={<>Rows are kept, not collapsed. <code>{sql[f]}</code>. Watch how ties (80, 80) behave in RANK vs DENSE_RANK vs ROW_NUMBER.</>}>
    <div className="flex gap-1 mb-3 flex-wrap">{Object.keys(sql).map(x => <Pill key={x} on={f === x} onClick={() => setF(x)}>{x}</Pill>)}</div>
    <table className="text-xs font-mono"><thead><tr className="text-mute"><th className="pr-4 text-left">dept</th><th className="pr-4 text-left">name</th><th className="pr-4 text-left">sal</th><th className="text-left">{f}</th></tr></thead><tbody>{ROWS.map((r, i) => <tr key={i} className={r[0] === 'ops' ? 'text-vi' : ''}><td className="pr-4">{r[0]}</td><td className="pr-4">{r[1]}</td><td className="pr-4">{r[2]}</td><td className="text-em">{out[i] ?? 'NULL'}</td></tr>)}</tbody></table></Frame>;
}
