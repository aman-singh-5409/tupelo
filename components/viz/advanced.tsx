'use client';
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ReferenceDot, ResponsiveContainer, CartesianGrid } from 'recharts';
import clsx from 'clsx';
import { Controls, Frame, Cell, Pill, useSteps } from './kit';
import { engine } from '@/lib/database/pglite-engine';

// ---- B-tree search ----
const LEAVES = Array.from({ length: 27 }, (_, i) => (i + 1) * 10);
export function BtreeSearch() {
  const [key, setKey] = useState(130); const [rows, setRows] = useState(1_000_000);
  const leaf = Math.min(26, Math.max(0, Math.round(key / 10) - 1)); const mid = Math.floor(leaf / 9);
  const height = Math.max(1, Math.ceil(Math.log(rows) / Math.log(300))); const seqPages = Math.ceil(rows / 100);
  return <Frame caption={<>At <b>{rows.toLocaleString()}</b> rows a B-tree of ~300 keys per page is only <b>{height + 1} pages deep</b>, so a lookup reads about {height + 1} pages. A sequential scan reads ~<b>{seqPages.toLocaleString()}</b> (about 100 rows per 8 KB page). <span className="text-mute">Illustrative model.</span></>}>
    <div className="flex flex-wrap items-center gap-3 mb-3 text-xs"><label>Search key <input type="number" step={10} min={10} max={270} value={key} onChange={e => setKey(+e.target.value)} className="btn w-20 ml-1" /></label>
      <label>Rows <select className="btn ml-1" value={rows} onChange={e => setRows(+e.target.value)}>{[10_000, 1_000_000, 100_000_000, 10_000_000_000].map(r => <option key={r} value={r}>{r.toLocaleString()}</option>)}</select></label></div>
    <div className="flex flex-col items-center gap-3"><Cell tone="border-em bg-em/10">root [90 | 180]</Cell>
      <div className="flex gap-2">{[0, 1, 2].map(m => <Cell key={m} tone={m === mid ? 'border-em bg-em/10' : ''}>node {['<90', '90–180', '>180'][m]}</Cell>)}</div>
      <div className="flex gap-0.5 flex-wrap justify-center max-w-lg">{LEAVES.map((k, i) => <Cell key={k} tone={i === leaf ? 'border-em bg-em/20 text-em' : Math.floor(i / 9) === mid ? 'border-vi/40 bg-vi/5' : 'opacity-40 border-line'}>{k}</Cell>)}</div></div></Frame>;
}

// ---- live EXPLAIN tree ----
const QUERIES: Record<string, string> = { 'by primary key': 'SELECT * FROM orders WHERE id = 500', 'by customer (no index yet)': 'SELECT * FROM orders WHERE customer_id = 42', 'join + group': "SELECT c.country, count(*), sum(o.total) FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = 'paid' GROUP BY c.country" };
function PlanNode({ n, depth = 0, max }: { n: any; depth?: number; max: number }) {
  const t = n['Actual Total Time'] ?? 0; const est = n['Plan Rows'], act = n['Actual Rows'], loops = n['Actual Loops'] ?? 1; const off = act !== undefined && Math.max(est, act) / Math.max(1, Math.min(est, act)) > 5;
  return <div style={{ marginLeft: depth ? 16 : 0 }} className="mt-1.5"><div className={clsx('border rounded-md px-3 py-2 text-xs', off ? 'border-am/60 bg-am/5' : 'border-line bg-s2')}>
    <div className="flex gap-2 flex-wrap items-baseline"><b className="text-vi">{n['Node Type']}</b>{n['Relation Name'] && <span>on {n['Relation Name']}</span>}{n['Index Name'] && <span className="text-mute">using {n['Index Name']}</span>}<span className="ml-auto font-mono">{t.toFixed(2)} ms</span></div>
    <div className="mt-1 text-mute font-mono">est rows {est} · actual rows {act} × {loops} loops · cost {n['Total Cost']}{n['Shared Hit Blocks'] !== undefined && ` · buffers hit ${n['Shared Hit Blocks']}`}</div>
    {n['Filter'] && <div className="text-mute font-mono">Filter: {n['Filter']}{n['Rows Removed by Filter'] !== undefined && ` (removed ${n['Rows Removed by Filter']})`}</div>}
    <div className="h-1 bg-bg rounded mt-1.5"><div className="h-1 rounded bg-em" style={{ width: `${Math.min(100, (t / Math.max(max, 0.01)) * 100)}%` }} /></div>{off && <div className="text-am mt-1">Estimate is far from actual: check statistics.</div>}</div>
    {(n.Plans ?? []).map((c: any, i: number) => <PlanNode key={i} n={c} depth={depth + 1} max={max} />)}</div>;
}
export function ExplainTree() {
  const [q, setQ] = useState('by customer (no index yet)'); const [plan, setPlan] = useState<any>(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(true); const [info, setInfo] = useState('');
  const run = async () => { setBusy(true); setErr(''); try { await engine.load('ecommerce'); const o = await engine.run(`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${QUERIES[q]}`); if (o.error) throw new Error(o.error); const j = JSON.parse(String(o.results.at(-1)!.rows[0][0])); setPlan(j[0]); } catch (e: any) { setErr(e.message); } setBusy(false); };
  useEffect(() => { run(); }, [q]);
  const max = plan?.Plan?.['Actual Total Time'] ?? 1;
  return <Frame caption={<>This runs <code>EXPLAIN (ANALYZE, BUFFERS)</code> on the real in-browser PostgreSQL. Compare shapes and row counts; absolute times reflect WebAssembly, not a production server. {info}</>}>
    <div className="flex gap-1 flex-wrap mb-2">{Object.keys(QUERIES).map(k => <Pill key={k} on={q === k} onClick={() => setQ(k)}>{k}</Pill>)}
      <button className="btn ml-auto" onClick={async () => { await engine.load('ecommerce'); await engine.run('CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id); ANALYZE orders'); setInfo('Index idx_orders_customer created. Re-run the customer query.'); run(); }}>+ index on customer_id</button></div>
    <code className="block text-xs bg-s2 p-2 rounded mb-2 font-mono">{QUERIES[q]}</code>
    {busy && <div className="text-xs text-mute">Planning…</div>}{err && <div className="text-xs text-rd">{err}</div>}{plan && !busy && <><PlanNode n={plan.Plan} max={max} /><div className="text-xs text-mute mt-2">Planning {plan['Planning Time']?.toFixed(2)} ms · Execution {plan['Execution Time']?.toFixed(2)} ms</div></>}</Frame>;
}

// ---- MVCC ----
const MV = [
  { t: 'T100 INSERTs the row and commits', v: [{ id: 'v1', xmin: 100, xmax: '–', state: 'live' }], who: 'Everyone starting later sees v1.' },
  { t: 'T101 begins (Repeatable Read) and takes its snapshot', v: [{ id: 'v1', xmin: 100, xmax: '–', state: 'live' }], who: 'T101 snapshot: sees everything committed before it, i.e. v1.' },
  { t: 'T102 UPDATEs the row: v1 is stamped xmax=102 and v2 is created', v: [{ id: 'v1', xmin: 100, xmax: 102, state: 'old' }, { id: 'v2', xmin: 102, xmax: '–', state: 'live' }], who: 'Nothing is overwritten. T102 sees v2, its own write.' },
  { t: 'T102 COMMITs', v: [{ id: 'v1', xmin: 100, xmax: 102, state: 'old' }, { id: 'v2', xmin: 102, xmax: '–', state: 'live' }], who: 'New transactions see v2. T101 still sees v1 because 102 committed after its snapshot.' },
  { t: 'T101 ends. VACUUM runs', v: [{ id: 'v1', xmin: 100, xmax: 102, state: 'dead' }, { id: 'v2', xmin: 102, xmax: '–', state: 'live' }], who: 'No snapshot can see v1 now, so VACUUM reclaims its space. A long-running T101 would have blocked this.' },
];
export function MvccTimeline() {
  const s = useSteps(MV.length, 2200); const st = MV[s.i];
  return <Frame caption={<><b>{st.t}</b><br />{st.who}</>}><table className="w-full text-xs font-mono"><thead className="text-mute"><tr><th className="text-left">version</th><th className="text-left">xmin (created by)</th><th className="text-left">xmax (ended by)</th><th className="text-left">status</th></tr></thead><tbody>
    {st.v.map(r => <tr key={r.id} className={clsx(r.state === 'dead' && 'opacity-40 line-through', r.state === 'old' && 'text-am')}><td className="py-1">{r.id}</td><td>{r.xmin}</td><td>{r.xmax}</td><td>{r.state}</td></tr>)}</tbody></table><Controls s={s} /></Frame>;
}

// ---- Isolation simulator ----
export function IsolationSim() {
  const [lvl, setLvl] = useState<'RC' | 'RR' | 'SER'>('RC'); const s = useSteps(5, 2000);
  const steps = [
    ['T1', 'BEGIN; SELECT balance → 100', 'T1 reads 100.'],
    ['T2', 'UPDATE balance = 150; COMMIT', 'T2 commits a change in the middle of T1.'],
    ['T1', 'SELECT balance again', lvl === 'RC' ? 'Returns 150: each statement gets a fresh snapshot (non-repeatable read).' : 'Returns 100: T1 keeps its transaction snapshot.'],
    ['T1', 'UPDATE balance = balance + 10', lvl === 'RC' ? 'Re-evaluates against the committed 150 and writes 160. The atomic expression avoids a lost update.' : 'ERROR 40001: could not serialize access due to concurrent update. T1 must ROLLBACK and retry.'],
    ['T1', lvl === 'RC' ? 'COMMIT → balance 160' : 'ROLLBACK, retry from the top → sees 150 → writes 160', 'PostgreSQL never allows dirty reads at any level.'],
  ];
  return <Frame caption={<><b>{steps[s.i][0]}</b>: {steps[s.i][2]}</>}>
    <div className="flex gap-1 mb-3">{([['RC', 'Read Committed'], ['RR', 'Repeatable Read'], ['SER', 'Serializable']] as const).map(([k, n]) => <Pill key={k} on={lvl === k} onClick={() => { setLvl(k); s.reset(); }}>{n}</Pill>)}</div>
    <div className="grid grid-cols-2 gap-3 text-xs">{['T1', 'T2'].map(t => <div key={t} className="border border-line rounded-md p-2 min-h-[7rem]"><div className="text-mute mb-1">Session {t}</div>{steps.slice(0, s.i + 1).filter(x => x[0] === t).map((x, i) => <div key={i} className={clsx('font-mono py-0.5', steps[s.i] === x && 'text-em')}>{x[1]}</div>)}</div>)}</div>
    <p className="text-xs text-mute mt-2">Simulation of documented behaviour. The Serializable path assumes a write-write conflict; true SSI can also abort read-only dependency cycles.</p><Controls s={s} /></Frame>;
}

// ---- Locks / SKIP LOCKED ----
export function LockViz() {
  const [skip, setSkip] = useState(false); const [locks, setLocks] = useState<Record<number, string>>({}); const [wait, setWait] = useState<Record<string, number | null>>({ T1: null, T2: null }); const [log, setLog] = useState<string[]>([]);
  const claim = (t: string) => { const target = skip ? [1, 2, 3, 4].find(r => !locks[r]) : 1;
    if (target === undefined) { setLog(l => [...l, `${t}: no unlocked rows left`]); return; }
    if (locks[target] && locks[target] !== t) { setWait(w => ({ ...w, [t]: target })); setLog(l => [...l, `${t} WAITS for row ${target} held by ${locks[target]}`]); return; }
    setLocks(l => ({ ...l, [target]: t })); setLog(l => [...l, `${t} locked row ${target}`]); };
  const commit = (t: string) => { setLocks(l => Object.fromEntries(Object.entries(l).filter(([, v]) => v !== t))); setWait({ T1: null, T2: null }); setLog(l => [...l, `${t} COMMIT: locks released, waiters wake up`]); };
  const reset = () => { setLocks({}); setWait({ T1: null, T2: null }); setLog([]); };
  return <Frame caption={skip ? 'FOR UPDATE SKIP LOCKED: T2 silently moves to the next free row, so workers never collide.' : 'FOR UPDATE: T2 asks for the same first row and blocks until T1 commits. Workers serialise on one row.'}>
    <div className="flex gap-1 mb-3"><Pill on={!skip} onClick={() => { setSkip(false); reset(); }}>FOR UPDATE</Pill><Pill on={skip} onClick={() => { setSkip(true); reset(); }}>FOR UPDATE SKIP LOCKED</Pill></div>
    <div className="flex gap-2 mb-3">{[1, 2, 3, 4].map(r => <Cell key={r} tone={locks[r] ? 'border-am bg-am/10' : ''} className="w-24 text-center">row {r}<div className="text-[10px] text-mute">{locks[r] ? `locked by ${locks[r]}` : 'free'}</div></Cell>)}</div>
    <div className="flex gap-2 flex-wrap">{['T1', 'T2'].map(t => <div key={t} className="flex gap-1 items-center"><button className="btn" disabled={wait[t] !== null} onClick={() => claim(t)}>{t} claim next</button><button className="btn" onClick={() => commit(t)}>{t} commit</button>{wait[t] !== null && <span className="chip text-rd">waiting on row {wait[t]}</span>}</div>)}<button className="btn ml-auto" onClick={reset}>Reset</button></div>
    <div className="mt-2 text-xs font-mono text-mute min-h-[3rem]">{log.slice(-4).map((l, i) => <div key={i}>{l}</div>)}</div></Frame>;
}

// ---- WAL ----
const WALS = [['1. Client runs UPDATE … COMMIT', 'client'], ['2. Page changed in shared buffers (dirty), nothing on the data file yet', 'buf'], ['3. A WAL record describing the change is appended to the WAL buffer', 'walbuf'], ['4. At COMMIT the WAL is flushed (fsync) to disk. Only now is the client told "committed"', 'wal'], ['5. Later, a checkpoint writes dirty pages to the data files', 'data'], ['6. Crash before step 5? On restart PostgreSQL replays WAL from the last checkpoint and the change reappears', 'replay']];
export function WalFlow() {
  const s = useSteps(WALS.length, 2200); const on = (k: string) => WALS.findIndex(w => w[1] === k) <= s.i;
  const Box = ({ k, label }: { k: string; label: string }) => <Cell tone={on(k) ? (WALS[s.i][1] === k ? 'border-em bg-em/15' : 'border-vi bg-vi/10') : 'opacity-30 border-line'} className="text-center py-3">{label}</Cell>;
  return <Frame caption={WALS[s.i][0]}><div className="grid grid-cols-2 sm:grid-cols-5 gap-2"><Box k="client" label="Client" /><Box k="buf" label="Shared buffers" /><Box k="walbuf" label="WAL buffer" /><Box k="wal" label="WAL on disk" /><Box k="data" label="Data files" /></div><Controls s={s} /></Frame>;
}

// ---- VACUUM ----
type Cl = 'live' | 'dead' | 'free';
export function VacuumViz() {
  const [cells, setCells] = useState<Cl[]>(Array(24).fill('live')); const [note, setNote] = useState('24 live tuples. File = 24 slots.');
  const update = () => { const c = [...cells]; let n = 0; c.forEach((v, i) => { if (v === 'live' && i % 2 === 0) { c[i] = 'dead'; n++; } }); for (let k = 0; k < n; k++) { const f = c.findIndex(x => x === 'free'); if (f >= 0) c[f] = 'live'; else c.push('live'); } setCells(c); setNote(`UPDATE wrote ${n} new versions; old versions are now dead tuples.`); };
  const del = () => { setCells(cells.map((v, i) => (v === 'live' && i % 3 === 0 ? 'dead' : v))); setNote('DELETE only marks tuples dead. The file does not shrink.'); };
  const vac = () => { const c = cells.map(v => (v === 'dead' ? 'free' : v) as Cl); while (c.length && c[c.length - 1] === 'free') c.pop(); setCells(c); setNote('VACUUM: dead slots become reusable free space; only trailing empty space is returned to the OS.'); };
  const full = () => { setCells(cells.filter(v => v === 'live')); setNote('VACUUM FULL rewrote the table compactly (takes an ACCESS EXCLUSIVE lock).'); };
  const counts = { live: cells.filter(x => x === 'live').length, dead: cells.filter(x => x === 'dead').length, free: cells.filter(x => x === 'free').length };
  return <Frame caption={<>{note} <span className="text-mute">Live {counts.live} · dead {counts.dead} · free {counts.free} · file {cells.length} slots</span></>}><div className="flex gap-2 mb-3 flex-wrap"><button className="btn" onClick={update}>UPDATE half</button><button className="btn" onClick={del}>DELETE a third</button><button className="btn btn-p" onClick={vac}>VACUUM</button><button className="btn" onClick={full}>VACUUM FULL</button><button className="btn ml-auto" onClick={() => { setCells(Array(24).fill('live')); setNote('Reset.'); }}>Reset</button></div>
    <div className="grid grid-cols-12 gap-1">{cells.map((c, i) => <div key={i} className={clsx('h-7 rounded text-[9px] grid place-items-center border', c === 'live' && 'bg-em/20 border-em/50', c === 'dead' && 'bg-rd/20 border-rd/50', c === 'free' && 'border-dashed border-line text-mute')}>{c}</div>)}</div></Frame>;
}

// ---- PITR ----
export function PitrTimeline() {
  const [target, setTarget] = useState(14 * 60 + 6); const [mode, setMode] = useState<'dump' | 'pitr'>('pitr'); const bad = 14 * 60 + 7; const base = 2 * 60;
  const h = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const ok = mode === 'pitr' && target >= base && target < bad;
  return <Frame caption={mode === 'dump' ? <>A nightly dump restores the database as of <b>02:00</b>: 12 hours of valid work is lost.</> : target >= bad ? <span className="text-rd">Target {h(target)} is after the DELETE: the damage is replayed too.</span> : target < base ? <span className="text-rd">Target is before the base backup: impossible.</span> : <>Restore the 02:00 base backup, replay archived WAL up to <b>{h(target)}</b>: you lose at most {bad - target} min of work.</>}>
    <div className="flex gap-1 mb-3"><Pill on={mode === 'dump'} onClick={() => setMode('dump')}>Nightly pg_dump</Pill><Pill on={mode === 'pitr'} onClick={() => setMode('pitr')}>Base backup + WAL archive</Pill></div>
    <div className="relative h-10 border-b border-line mb-1"><div className="absolute left-0 right-0 top-4 h-1 bg-s2" /><div className="absolute top-4 h-1 bg-em/50" style={{ left: `${(base / 1440) * 100}%`, width: `${(Math.max(0, (mode === 'pitr' ? target : base) - base) / 1440) * 100}%` }} />
      <div className="absolute top-0 text-[10px] text-em" style={{ left: `${(base / 1440) * 100}%` }}>▼ backup 02:00</div><div className="absolute top-0 text-[10px] text-rd" style={{ left: `${(bad / 1440) * 100}%` }}>▼ DELETE 14:07</div></div>
    {mode === 'pitr' && <input type="range" min={0} max={1439} value={target} onChange={e => setTarget(+e.target.value)} className="w-full" aria-label="Recovery target time" />}
    <div className={clsx('text-xs mt-1', ok ? 'text-em' : 'text-mute')}>recovery_target_time = {mode === 'pitr' ? h(target) : '(n/a)'} {ok && '✓ valid'}</div><p className="text-xs text-mute mt-2">Conceptual simulation: this browser engine cannot archive WAL or run pg_basebackup.</p></Frame>;
}

// ---- Pooling ----
export function PoolViz() {
  const [clients, setClients] = useState(200); const [pool, setPool] = useState(20); const cores = 8;
  const tp = (p: number) => Math.round(1000 * (p / (1 + Math.pow(p / (cores * 3), 2))) / 4);
  const data = Array.from({ length: 60 }, (_, i) => ({ pool: i + 1, tps: tp(i + 1) }));
  return <Frame caption={<>{clients} clients share {pool} server connections: <b>{Math.max(0, clients - pool)}</b> wait in the pooler queue instead of spawning {clients} backend processes. Throughput peaks near 2–4× cores ({cores} cores here), then falls from contention. <span className="text-mute">Illustrative model, not a benchmark.</span></>}>
    <div className="grid sm:grid-cols-2 gap-3 text-xs mb-3"><label>Clients: {clients}<input className="w-full" type="range" min={1} max={500} value={clients} onChange={e => setClients(+e.target.value)} /></label><label>Pool size: {pool}<input className="w-full" type="range" min={1} max={60} value={pool} onChange={e => setPool(+e.target.value)} /></label></div>
    <div className="h-44"><ResponsiveContainer><LineChart data={data}><CartesianGrid stroke="rgb(var(--line))" /><XAxis dataKey="pool" tick={{ fontSize: 10, fill: 'rgb(var(--mute))' }} /><YAxis tick={{ fontSize: 10, fill: 'rgb(var(--mute))' }} /><Tooltip contentStyle={{ background: 'rgb(var(--s1))', border: '1px solid rgb(var(--line))', fontSize: 12 }} /><Line dataKey="tps" stroke="rgb(var(--vi))" dot={false} strokeWidth={2} /><ReferenceDot x={pool} y={tp(pool)} r={5} fill="rgb(var(--em))" stroke="none" /></LineChart></ResponsiveContainer></div></Frame>;
}
