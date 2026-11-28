'use client';
import CodeMirror from '@uiw/react-codemirror';
import { sql as sqlLang, PostgreSQL } from '@codemirror/lang-sql';
import { EditorView, keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { splitSql } from '@/lib/database/split';
import { Play, RotateCcw, Copy, Eraser, History, Table2, Loader2, ChevronRight, AlertTriangle, Check, ListTree, PanelLeft, Code2, FlaskConical } from 'lucide-react';
import clsx from 'clsx';
import type { DatasetId } from '@/lib/types';
import type { ResultSet, RunOutput } from '@/lib/database/engine';
import { useEngine } from './useEngine';
import { useProgress } from '@/stores/progress';
import { DATASET_LIST } from '@/content/datasets';

const hl = HighlightStyle.define([{ tag: t.keyword, color: 'rgb(var(--vi))' }, { tag: [t.string, t.special(t.string)], color: 'rgb(var(--em))' }, { tag: t.number, color: 'rgb(var(--am))' }, { tag: t.comment, color: 'rgb(var(--mute))', fontStyle: 'italic' }, { tag: [t.typeName, t.standard(t.name)], color: 'rgb(var(--am))' }]);
const theme = EditorView.theme({ '&': { color: 'rgb(var(--fg))' }, '.cm-content': { fontFamily: "'JetBrains Mono',ui-monospace,Menlo,monospace", caretColor: 'rgb(var(--fg))' }, '.cm-activeLine': { background: 'rgb(var(--s2) / .5)' }, '.cm-gutters': { color: 'rgb(var(--mute))' }, '.cm-activeLineGutter': { background: 'transparent' }, '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { background: 'rgb(var(--vi) / .3) !important' }, '.cm-tooltip': { background: 'rgb(var(--s1))', border: '1px solid rgb(var(--line))' }, '.cm-tooltip-autocomplete ul li[aria-selected]': { background: 'rgb(var(--s2))', color: 'rgb(var(--fg))' } });

export function ResultView({ r }: { r: ResultSet }) {
  const rows = r.rows.slice(0, 200);
  return <div className="border border-line rounded-md overflow-hidden mb-3">
    <div className="px-3 py-1.5 bg-s2 text-xs flex gap-3 items-center text-mute"><span className="font-mono text-fg">{r.command}</span>{r.fields.length ? <span>{r.rows.length} row{r.rows.length === 1 ? '' : 's'}</span> : <span>{r.rowCount} affected</span>}<span className="ml-auto">{r.ms.toFixed(1)} ms</span></div>
    {r.fields.length > 0 && <div className="overflow-auto max-h-72"><table className="w-full text-xs font-mono"><thead className="sticky top-0 bg-s1"><tr>{r.fields.map((f, i) => <th key={i} className="text-left px-3 py-1.5 font-medium text-mute border-b border-line whitespace-nowrap">{f}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-line/50 hover:bg-s2/50">{row.map((v, j) => <td key={j} className={clsx('px-3 py-1 whitespace-pre-wrap max-w-md align-top', typeof v === 'number' && 'text-right text-am', v === null && 'text-mute italic')}>{v === null ? 'NULL' : typeof v === 'boolean' ? String(v) : String(v)}</td>)}</tr>)}</tbody></table>
      {r.rows.length > 200 && <div className="px-3 py-1 text-xs text-mute">Showing first 200 of {r.rows.length}.</div>}</div>}
  </div>;
}

interface Props { dataset: DatasetId; sql: string; setSql: (s: string) => void; height?: number; switchDataset?: (d: DatasetId) => void; onRun?: (o: RunOutput) => void; setup?: string; showSchema?: boolean; resetKey?: number; footerNote?: string; onReady?: () => void; footerRight?: ReactNode; verdict?: ReactNode; verdictSignal?: number; fill?: boolean }
type Tab = 'verdict' | 'results' | 'plan' | 'history';
const planTone = (l: string) => /Seq Scan/.test(l) ? 'text-am' : /Index (Only )?Scan|Bitmap/.test(l) ? 'text-em' : /Sort|Hash|Join|Nested|Aggregate|Limit/.test(l) ? 'text-vi' : 'text-fg/85';
const IconBtn = ({ children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...p} className={clsx('grid place-items-center h-7 min-w-7 px-1.5 rounded-md text-mute hover:text-fg hover:bg-s2 transition-colors text-xs gap-1.5', p.className)}>{children}</button>;
export function SqlWorkspace({ dataset, sql, setSql, height = 200, switchDataset, onRun, setup, showSchema = true, footerNote, footerRight, verdict, verdictSignal, fill }: Props) {
  const { status, err, schema, refresh, reset, engine } = useEngine(dataset);
  const [out, setOut] = useState<RunOutput | null>(null); const [running, setRunning] = useState(false); const [confirm, setConfirm] = useState(false);
  const [tab, setTab] = useState<Tab>(verdict ? 'verdict' : 'results'); const [copied, setCopied] = useState(false); const [sch, setSch] = useState(showSchema); const [edH, setEdH] = useState(height);
  const [plan, setPlan] = useState<string[] | null>(null); const [planErr, setPlanErr] = useState('');
  const push = useProgress(s => s.pushHistory); const history = useProgress(s => s.history); const ref = useRef({ sql, run: async () => {} });
  useEffect(() => { if (verdictSignal) setTab('verdict'); }, [verdictSignal]);
  const run = async () => {
    const text = ref.current.sql; if (!text.trim() || status !== 'ready') return; setRunning(true); setTab('results');
    const o = await engine.run(text); setOut(o); setRunning(false); push(text, dataset, !o.error); onRun?.(o); refresh();
  };
  const explain = async () => {
    const first = splitSql(ref.current.sql)[0]; if (!first || status !== 'ready') return; setRunning(true); setTab('plan'); setPlanErr('');
    const analyze = /^\s*(select|with)\b/i.test(first) && !/\b(insert|update|delete)\b/i.test(first);
    const o = await engine.run(`EXPLAIN (${analyze ? 'ANALYZE, BUFFERS, ' : ''}COSTS) ${first}`); setRunning(false);
    if (o.error) { setPlan(null); setPlanErr(o.error); } else setPlan(o.results.at(-1)!.rows.map(r => String(r[0])));
  };
  ref.current = { sql, run };
  const doReset = async () => { if (!confirm) { setConfirm(true); setTimeout(() => setConfirm(false), 3000); return; } setConfirm(false); setOut(null); setPlan(null); await reset(); if (setup) await engine.run(setup); await refresh(); };
  const drag = (e: React.PointerEvent) => { const y0 = e.clientY, h0 = edH; const mv = (ev: PointerEvent) => setEdH(Math.max(96, Math.min(640, h0 + ev.clientY - y0))); const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); };
  const extensions = useMemo(() => [sqlLang({ dialect: PostgreSQL, upperCaseKeywords: true, schema: Object.fromEntries(schema.map(s => [s.name, s.columns.map(c => c.name)])) }), theme, syntaxHighlighting(hl), Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { ref.current.run(); return true; } }]))], [schema]);
  const last = out?.results.at(-1); const dsName = DATASET_LIST.find(d => d.id === dataset)?.name;
  const TabBtn = ({ k, icon: I, label, n }: { k: Tab; icon: any; label: string; n?: number }) => <button onClick={() => setTab(k)} className={clsx('flex items-center gap-1.5 px-3 h-9 text-[13px] border-b-2 -mb-px transition-colors', tab === k ? 'border-fg text-fg' : 'border-transparent text-mute hover:text-fg')}><I size={13} />{label}{n ? <span className="text-mute">{n}</span> : null}</button>;
  return <div className={clsx('rounded-lg bg-s1 overflow-hidden flex flex-col border border-line', fill && 'h-full')}>
    {/* header strip: language + dataset on the left, tools on the right */}
    <div className="flex items-center gap-2 px-3 h-10 bg-s2/60 border-b border-line">
      <Code2 size={15} className="text-em" /><span className="text-[13px] font-medium">PostgreSQL</span><span className="text-mute text-xs">·</span>
      {switchDataset ? <select aria-label="Dataset" className="bg-transparent text-xs text-mute hover:text-fg outline-none cursor-pointer" value={dataset} onChange={e => switchDataset(e.target.value as DatasetId)}>{DATASET_LIST.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select> : <span className="text-xs text-mute">{dsName}</span>}
      <div className="ml-auto flex items-center gap-0.5">
        <IconBtn className={sch ? 'text-fg bg-s2' : ''} onClick={() => setSch(!sch)} title="Schema explorer" aria-pressed={sch}><PanelLeft size={14} /></IconBtn>
        <IconBtn onClick={() => { navigator.clipboard?.writeText(sql); setCopied(true); setTimeout(() => setCopied(false), 1200); }} title="Copy code">{copied ? <Check size={14} /> : <Copy size={14} />}</IconBtn>
        <IconBtn className={confirm ? 'text-rd' : ''} onClick={doReset} title={confirm ? 'Click again to confirm: reloads the dataset' : 'Reset database to seed data'}><RotateCcw size={14} />{confirm && <span>Confirm?</span>}</IconBtn>
      </div></div>
    <div className={clsx('flex min-h-0', fill && 'flex-1')}>
      {sch && <aside className="hidden sm:block w-52 shrink-0 border-r border-line overflow-auto text-xs bg-bg/30" style={{ maxHeight: fill ? undefined : edH + 300 }}>
        <div className="label px-3 py-2.5">Tables</div>
        {status === 'loading' && <div className="px-3 text-mute">Loading…</div>}
        {schema.map(t => <details key={t.name} className="px-1.5 group"><summary className="cursor-pointer list-none py-1 px-1.5 rounded flex items-center gap-1.5 hover:bg-s2/60"><ChevronRight size={11} className="text-mute transition-transform group-open:rotate-90" /><span className="font-mono text-[12px]">{t.name}</span><span className="ml-auto text-mute tabular-nums">{t.rows}</span></summary>
          <ul className="ml-4 pl-2 border-l border-line pb-1.5">{t.columns.map(c => <li key={c.name} className="font-mono text-[11.5px] py-0.5 flex gap-2 cursor-pointer hover:text-em" onClick={() => setSql(sql + c.name)} title={`${c.type}${c.nullable ? '' : ' NOT NULL'}`}><span className={c.pk ? 'text-am' : ''}>{c.name}</span><span className="text-mute/70 truncate">{c.type.replace('timestamp with time zone', 'timestamptz').replace('character varying', 'varchar').replace('integer', 'int')}</span></li>)}</ul></details>)}
      </aside>}
      <div className="flex-1 min-w-0 flex flex-col">
        <div style={{ height: edH }} className="relative overflow-hidden shrink-0">
          {status === 'loading' && <div className="absolute inset-0 z-10 bg-bg/80 grid place-items-center text-sm text-mute"><span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" />Starting PostgreSQL (WASM) and loading {dsName}…</span></div>}
          {status === 'error' && <div className="p-4 text-sm text-rd flex gap-2"><AlertTriangle size={16} />Engine failed to start: {err}</div>}
          <CodeMirror value={sql} onChange={setSql} height={`${edH}px`} extensions={extensions} basicSetup={{ lineNumbers: true, autocompletion: true, highlightActiveLine: true, foldGutter: false }} theme="none" />
        </div>
        <div onPointerDown={drag} role="separator" aria-orientation="horizontal" aria-label="Resize editor" className="h-1.5 cursor-row-resize bg-bg/60 border-y border-line hover:bg-fg/10 transition-colors shrink-0" />
        <div className="flex items-center border-b border-line px-1 shrink-0">{verdict && <TabBtn k="verdict" icon={FlaskConical} label="Test Result" />}<TabBtn k="results" icon={Table2} label="Output" n={out?.results.length} /><TabBtn k="plan" icon={ListTree} label="Plan" /><TabBtn k="history" icon={History} label="History" n={history.length} />
          {tab === 'results' && out && <button className="ml-auto mr-2 text-xs text-mute hover:text-fg flex items-center gap-1" onClick={() => setOut(null)}><Eraser size={12} />Clear</button>}</div>
        <div className={clsx('p-3 overflow-auto', fill ? 'flex-1 min-h-[120px]' : 'min-h-[150px] max-h-[420px]')}>
          {tab === 'verdict' && (verdict ?? <div className="text-sm text-mute py-6 text-center">You must run your code first.</div>)}
          {tab === 'results' && <>
            {!out && <div className="text-sm text-mute py-5 text-center">Run a query to see its output here. <span className="text-mute/70">Statements run one at a time, so VACUUM, BEGIN/COMMIT and CREATE INDEX CONCURRENTLY work. {footerNote}</span></div>}
            {out?.results.map((r, i) => <ResultView key={i} r={r} />)}
            {out?.error && <div className="rounded-md border border-rd/40 bg-rd/10 p-3 text-xs font-mono text-rd flex gap-2 whitespace-pre-wrap"><AlertTriangle size={14} className="shrink-0 mt-0.5" />{out.error}</div>}</>}
          {tab === 'plan' && <>{!plan && !planErr && <div className="text-sm text-mute py-5 text-center">Press <b>Explain</b> to see how PostgreSQL would run the first statement. Green nodes use indexes, amber nodes scan whole tables.</div>}
            {planErr && <div className="text-xs font-mono text-rd whitespace-pre-wrap">{planErr}</div>}
            {plan && <pre className="text-[12.5px] leading-6">{plan.map((l, i) => <div key={i} className={planTone(l)}>{l}</div>)}</pre>}</>}
          {tab === 'history' && <>{history.length === 0 && <div className="text-sm text-mute py-5 text-center">Queries you run appear here.</div>}{history.slice(0, 30).map((h, i) => <button key={i} className="flex w-full text-left items-center gap-2 px-2 py-1.5 rounded hover:bg-s2/60 font-mono text-xs" onClick={() => { setSql(h.sql); setTab('results'); }}><span className={h.ok ? 'text-em' : 'text-rd'}>●</span><span className="truncate">{h.sql.replace(/\s+/g, ' ')}</span><span className="ml-auto text-mute shrink-0">{h.ds}</span></button>)}</>}
        </div>
      </div>
    </div>
    {/* bottom bar: status on the left, Explain / Run / Submit on the right */}
    <div className="flex items-center gap-3 px-3 h-12 border-t border-line bg-s1 shrink-0">
      <span className="flex items-center gap-1.5 text-xs text-mute"><span className={clsx('w-1.5 h-1.5 rounded-full', status === 'ready' ? (running ? 'bg-am animate-pulse' : 'bg-em') : status === 'error' ? 'bg-rd' : 'bg-am animate-pulse')} />{status === 'ready' ? (running ? 'Running' : 'Ready') : status === 'error' ? 'Error' : 'Starting'}</span>
      <span className="hidden md:inline text-xs text-mute tabular-nums">{out?.error ? 'error' : last ? `${last.fields.length ? last.rows.length + ' rows' : last.rowCount + ' affected'} · ${out!.ms.toFixed(0)} ms (WASM)` : ''}</span>
      <div className="ml-auto flex items-center gap-2">
        <button className="h-8 px-3 rounded-md text-[13px] text-mute hover:text-fg hover:bg-s2 flex items-center gap-1.5 disabled:opacity-40" onClick={explain} disabled={status !== 'ready' || running} title="Show the query plan"><ListTree size={14} />Explain</button>
        <button className="h-8 px-4 rounded-md text-[13px] font-medium bg-s2 hover:bg-line text-fg flex items-center gap-1.5 disabled:opacity-40 transition-colors" onClick={run} disabled={status !== 'ready' || running}>{running && tab !== 'plan' ? <Loader2 size={13} className="animate-spin" /> : <Play size={12} fill="currentColor" />}Run<kbd className="text-[10px] text-mute font-sans ml-1">⌘↵</kbd></button>
        {footerRight}
      </div></div>
  </div>;
}
