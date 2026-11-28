'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { ChevronLeft, FileText, Lightbulb, FlaskConical, History, CheckCircle2, XCircle, Lock, Loader2, Send, BookOpen, Tag } from 'lucide-react';
import type { Check, DatasetId } from '@/lib/types';
import { SqlWorkspace } from '@/components/sql-editor/SqlWorkspace';
import { engine } from '@/lib/database/pglite-engine';
import { evalCheck, validateQuery, type Verdict } from '@/lib/learning/validate';
import { QuizCard } from './Quiz';
import { LcDiff } from '@/components/ui/lc';
import { DATASETS } from '@/content/datasets';

export interface ProblemProps {
  index?: number; title: string; difficulty: string; category: string; xp: number; backHref: string; backLabel: string; tags?: string[]; related?: { label: string; href: string }[];
  dataset: DatasetId; setup?: string; description: ReactNode; task: string; viz?: ReactNode; starter?: string; checks?: Check[]; solution?: string; ordered?: boolean; hints: string[]; explain?: string; advanced?: string;
  attempts: number; solved: boolean; onResult: (ok: boolean, hints: number) => void;
}
type LTab = 'description' | 'hints' | 'solution' | 'submissions';
export function Problem(p: ProblemProps) {
  const [tab, setTab] = useState<LTab>('description'); const [sql, setSql] = useState(p.starter ?? '-- Write your query\n'); const [ready, setReady] = useState(false);
  const [hintsShown, setHints] = useState(0); const [verdicts, setVerdicts] = useState<Verdict[] | null>(null); const [busy, setBusy] = useState(false); const [signal, setSignal] = useState(0);
  const [peek, setPeek] = useState(false); const [solved, setSolved] = useState(p.solved); const [choices, setChoices] = useState<Record<number, boolean>>({}); const [log, setLog] = useState<{ ok: boolean; at: number; ms: number }[]>([]); const started = useRef(false);
  useEffect(() => { if (started.current) return; started.current = true; (async () => { await engine.load(p.dataset, true); if (p.setup) await engine.run(p.setup); setReady(true); })(); }, []);
  const choiceIdx = (p.checks ?? []).map((c, i) => (c.kind === 'choice' ? i : -1)).filter(i => i >= 0);
  const submit = async () => {
    setBusy(true); const t0 = performance.now(); let vs: Verdict[] = []; let ok = false;
    try {
      if (p.checks) { for (let i = 0; i < p.checks.length; i++) { const c = p.checks[i]; vs.push(c.kind === 'choice' ? { ok: choices[i] === true, msg: c.label + (choices[i] === undefined ? ' (answer on the Description tab)' : '') } : await evalCheck(engine, c)); } ok = vs.every(v => v.ok); }
      else if (p.solution) { const v = await validateQuery(engine, p.dataset, sql, p.solution, p.ordered); vs = [v]; ok = v.ok; }
    } catch (e: any) { vs = [{ ok: false, msg: String(e.message ?? e) }]; }
    setVerdicts(vs); setSignal(x => x + 1); setBusy(false); setLog(l => [{ ok, at: Date.now(), ms: Math.round(performance.now() - t0) }, ...l]);
    if (ok) setSolved(true); p.onResult(ok, hintsShown);
  };
  const passed = verdicts?.every(v => v.ok);
  const verdictNode = verdicts && <div>
    <div className="flex items-baseline gap-3"><h3 className="text-xl font-semibold" style={{ color: passed ? 'rgb(var(--lc-easy, 0 184 163))' : 'rgb(var(--lc-hard, 255 55 95))' }}>{passed ? 'Accepted' : 'Wrong Answer'}</h3><span className="text-xs text-mute">{verdicts.filter(v => v.ok).length} / {verdicts.length} checks passed</span></div>
    <ul className="mt-3 space-y-1.5">{verdicts.map((v, i) => <li key={i} className={clsx('flex gap-2 items-start text-sm rounded-md px-3 py-2', v.ok ? 'bg-[rgb(var(--lc-easy,0_184_163)/.1)]' : 'bg-[rgb(var(--lc-hard,255_55_95)/.1)]')}>{v.ok ? <CheckCircle2 size={15} className="mt-0.5 shrink-0" style={{ color: 'rgb(var(--lc-easy, 0 184 163))' }} /> : <XCircle size={15} className="mt-0.5 shrink-0" style={{ color: 'rgb(var(--lc-hard, 255 55 95))' }} />}<span>{v.msg}</span></li>)}</ul>
    {!passed && <p className="text-xs text-mute mt-3">Checks inspect the real database state and query plans. Run EXPLAIN or query the catalog to see what is still wrong, or open the Hints tab.</p>}</div>;
  const TabB = ({ k, icon: I, label, n }: { k: LTab; icon: any; label: string; n?: number }) => <button onClick={() => setTab(k)} className={clsx('flex items-center gap-1.5 px-3 h-10 text-[13px] border-b-2 -mb-px transition-colors whitespace-nowrap', tab === k ? 'border-fg text-fg' : 'border-transparent text-mute hover:text-fg')}><I size={14} className={tab === k ? 'text-[rgb(var(--acc))]' : ''} />{label}{n ? <span className="text-[11px] text-mute">{n}</span> : null}</button>;
  const showSol = solved || peek;
  return <div className="p-2 grid gap-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:h-[calc(100vh-3.5rem)] lg:min-h-[620px]">
    <section className="rounded-lg bg-s1 border border-line flex flex-col min-h-[420px] lg:min-h-0 overflow-hidden">
      <div className="flex items-center border-b border-line bg-s2/50 px-1"><Link href={p.backHref} title={`Back to ${p.backLabel}`} aria-label={`Back to ${p.backLabel}`} className="grid place-items-center w-9 h-10 text-mute hover:text-fg shrink-0"><ChevronLeft size={16} /></Link><span className="w-px h-4 bg-line mr-1" />
        <TabB k="description" icon={FileText} label="Description" /><TabB k="hints" icon={Lightbulb} label="Hints" n={p.hints.length} /><TabB k="solution" icon={FlaskConical} label="Solution" /><TabB k="submissions" icon={History} label="Submissions" n={log.length || undefined} /></div>
      <div className="flex-1 overflow-auto p-5">
        {tab === 'description' && <div className="space-y-5 max-w-none">
          <div><h1 className="text-xl font-semibold">{p.index ? `${p.index}. ` : ''}{p.title}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-3"><LcDiff d={p.difficulty} pill />{solved && <span className="flex items-center gap-1 text-xs text-mute"><CheckCircle2 size={13} style={{ color: 'rgb(var(--lc-easy, 0 184 163))' }} />Solved</span>}<span className="text-xs text-mute">· +{p.xp} XP</span><span className="flex items-center gap-1 text-xs bg-s2 rounded-full px-2.5 py-0.5 text-mute"><Tag size={11} />{p.category}</span></div></div>
          <div className="text-[14.5px] leading-7 text-fg/90 whitespace-pre-wrap">{p.description}</div>
          {p.viz}
          <div><div className="text-sm font-semibold mb-1.5">Task</div><div className="text-[14px] leading-7 whitespace-pre-wrap rounded-md bg-s2/60 border border-line px-4 py-3">{p.task}</div></div>
          {choiceIdx.map(i => { const c = p.checks![i] as Extract<Check, { kind: 'choice' }>; return <QuizCard key={i} quiz={c.quiz} onAnswer={ok => setChoices(x => ({ ...x, [i]: ok }))} />; })}
          <div className="text-xs text-mute">Dataset: <span className="text-fg/80">{DATASETS[p.dataset].name}</span> · seeded, deterministic. Reset it any time from the editor.</div>
          {(p.tags?.length ?? 0) > 0 && <div><div className="text-sm font-semibold mb-1.5">Topics</div><div className="flex flex-wrap gap-1.5">{p.tags!.map(t => <span key={t} className="text-xs bg-s2 rounded-full px-2.5 py-1 text-mute">{t}</span>)}</div></div>}
          {(p.related?.length ?? 0) > 0 && <div><div className="text-sm font-semibold mb-1.5 flex items-center gap-1.5"><BookOpen size={14} />Related lessons</div><ul className="space-y-1">{p.related!.map(r => <li key={r.href}><Link href={r.href} className="text-sm text-mute hover:text-[rgb(var(--acc))]">{r.label}</Link></li>)}</ul></div>}
        </div>}
        {tab === 'hints' && <div className="space-y-3"><p className="text-sm text-mute">Hints get progressively more specific. Using them lowers the XP slightly but never blocks you.</p>
          {p.hints.map((h, i) => i < hintsShown ? <div key={i} className="rounded-md bg-s2/60 border border-line px-4 py-3"><div className="text-xs font-medium text-[rgb(var(--acc))] mb-1">Hint {i + 1}</div><p className="text-sm leading-6">{h}</p></div> : <button key={i} disabled={i > hintsShown} onClick={() => setHints(i + 1)} className="w-full flex items-center gap-2 rounded-md border border-dashed border-line px-4 py-3 text-sm text-mute hover:text-fg hover:border-mute/60 disabled:opacity-40 text-left"><Lock size={13} />{i === hintsShown ? `Reveal hint ${i + 1}` : `Hint ${i + 1}`}</button>)}</div>}
        {tab === 'solution' && (showSol ? <div className="space-y-4">{p.solution && <div><div className="text-sm font-semibold mb-1.5">Reference solution</div><pre className="text-[13px] font-mono whitespace-pre-wrap rounded-md bg-bg border border-line p-4 leading-6">{p.solution}</pre><p className="text-xs text-mute mt-2">Other approaches that produce the same outcome are also accepted.</p></div>}
            {p.explain && <div><div className="text-sm font-semibold mb-1.5">Explanation</div><p className="text-sm leading-7 text-fg/90 whitespace-pre-wrap">{p.explain}</p></div>}
            {p.advanced && <div><div className="text-sm font-semibold mb-1.5 text-vi">Going further</div><p className="text-sm leading-7 whitespace-pre-wrap">{p.advanced}</p></div>}</div>
          : <div className="text-center py-14"><Lock size={22} className="mx-auto text-mute" /><p className="text-sm mt-3">The solution is locked.</p><p className="text-xs text-mute mt-1 max-w-xs mx-auto">Solve the problem first. Struggling is how this sticks, but you are free to look.</p><button className="btn mt-4" onClick={() => { setPeek(true); setHints(p.hints.length); }}>Reveal solution anyway</button></div>)}
        {tab === 'submissions' && <div>{log.length === 0 ? <p className="text-sm text-mute py-10 text-center">No submissions yet. Press Submit to check your solution.</p> : <table className="w-full text-sm"><thead className="text-xs text-mute text-left"><tr><th className="py-2 font-normal">Status</th><th className="font-normal">Checked</th><th className="font-normal text-right">Time</th></tr></thead><tbody>{log.map((l, i) => <tr key={i} className="border-t border-line"><td className="py-2.5" style={{ color: l.ok ? 'rgb(var(--lc-easy, 0 184 163))' : 'rgb(var(--lc-hard, 255 55 95))' }}>{l.ok ? 'Accepted' : 'Wrong Answer'}</td><td className="text-mute">{new Date(l.at).toLocaleTimeString()}</td><td className="text-right text-mute tabular-nums">{l.ms} ms</td></tr>)}</tbody></table>}<p className="text-xs text-mute mt-4">Total attempts on this problem: {Math.max(p.attempts, log.length)}</p></div>}
      </div>
    </section>
    <section className="min-h-[560px] lg:min-h-0">{!ready ? <div className="h-full rounded-lg bg-s1 border border-line grid place-items-center text-sm text-mute min-h-[300px]"><span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" />Preparing the database…</span></div>
      : <SqlWorkspace fill dataset={p.dataset} sql={sql} setSql={setSql} height={230} setup={p.setup} showSchema={false} verdict={verdictNode || undefined} verdictSignal={signal}
          footerRight={<button className="h-8 px-4 rounded-md text-[13px] font-medium flex items-center gap-1.5 disabled:opacity-40 transition-colors text-white" style={{ background: 'rgb(var(--lc-easy, 0 184 163))' }} onClick={submit} disabled={busy}>{busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}Submit</button>} />}</section>
  </div>;
}
