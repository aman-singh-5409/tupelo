'use client';
import { useEffect, useRef, useState } from 'react';
import { Lightbulb, CheckCircle2, XCircle, Eye, Loader2 } from 'lucide-react';
import type { Check, DatasetId } from '@/lib/types';
import { SqlWorkspace } from '@/components/sql-editor/SqlWorkspace';
import { engine } from '@/lib/database/pglite-engine';
import { evalCheck, validateQuery, type Verdict } from '@/lib/learning/validate';
import { QuizCard } from './Quiz';
import { Callout } from '@/components/ui/misc';

export interface ChallengeProps { dataset: DatasetId; prompt: string; starter: string; solution?: string; checks?: Check[]; ordered?: boolean; hints: string[]; setup?: string; explain?: string; advanced?: string; onResult: (ok: boolean, hintsUsed: number) => void; done?: boolean; resetOnMount?: boolean }
export function Challenge(p: ChallengeProps) {
  const [sql, setSql] = useState(p.starter); const [hints, setHints] = useState(0); const [ready, setReady] = useState(!p.resetOnMount); const [busy, setBusy] = useState(false);
  const [verdicts, setVerdicts] = useState<Verdict[]>([]); const [msg, setMsg] = useState<Verdict | null>(null); const [fails, setFails] = useState(0); const [peek, setPeek] = useState(false);
  const [choices, setChoices] = useState<Record<number, boolean>>({}); const [solved, setSolved] = useState(!!p.done);
  const started = useRef(false);
  useEffect(() => { if (!p.resetOnMount || started.current) return; started.current = true; (async () => { await engine.load(p.dataset, true); if (p.setup) await engine.run(p.setup); setReady(true); })(); }, []);
  const choiceIdx = (p.checks ?? []).map((c, i) => (c.kind === 'choice' ? i : -1)).filter(i => i >= 0);
  const check = async () => {
    setBusy(true); setMsg(null); let ok = false; let vs: Verdict[] = [];
    try {
      if (p.checks) {
        for (let i = 0; i < p.checks.length; i++) { const c = p.checks[i]; vs.push(c.kind === 'choice' ? { ok: choices[i] === true, msg: c.label + (choices[i] === undefined ? ' (answer below)' : '') } : await evalCheck(engine, c)); }
        ok = vs.every(v => v.ok);
      } else if (p.solution) { const v = await validateQuery(engine, p.dataset, sql, p.solution, p.ordered); vs = [v]; ok = v.ok; if (!ok && /reset|fresh/.test('')) {} }
    } catch (e: any) { vs = [{ ok: false, msg: String(e.message ?? e) }]; }
    setVerdicts(vs); setBusy(false);
    if (ok) { setSolved(true); setMsg({ ok: true, msg: 'Solved.' }); } else setFails(f => f + 1);
    p.onResult(ok, hints);
  };
  const solText = p.solution || '';
  return <div className="space-y-3">
    <Callout tone="am" title="Your task"><span className="whitespace-pre-wrap">{p.prompt}</span></Callout>
    {!ready ? <div className="card p-6 text-sm text-mute flex items-center gap-2"><Loader2 size={14} className="animate-spin" />Preparing the scenario…</div>
      : <SqlWorkspace dataset={p.dataset} sql={sql} setSql={setSql} height={150} setup={p.setup} showSchema={false} footerNote={p.solution && !p.checks ? 'Check compares your final result with the expected one; if either SQL writes data, it is run on a freshly reset dataset.' : ''} />}
    {choiceIdx.map(i => { const c = p.checks![i] as Extract<Check, { kind: 'choice' }>; return <QuizCard key={i} quiz={c.quiz} onAnswer={ok => setChoices(x => ({ ...x, [i]: ok }))} />; })}
    <div className="flex items-center gap-2 flex-wrap">
      <button className="btn btn-p" onClick={check} disabled={busy || !ready}>{busy ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}Check my solution</button>
      <button className="btn" onClick={() => setHints(h => Math.min(p.hints.length, h + 1))} disabled={hints >= p.hints.length}><Lightbulb size={14} />Hint ({hints}/{p.hints.length})</button>
      {solText && fails >= 2 && <button className="btn" onClick={() => setPeek(true)}><Eye size={14} />Show solution</button>}
      {solved && <span className="chip text-em">solved</span>}
    </div>
    {hints > 0 && <ol className="text-sm space-y-1 list-decimal pl-5 text-fg/85">{p.hints.slice(0, hints).map((h, i) => <li key={i}>{h}</li>)}</ol>}
    {verdicts.length > 0 && <ul className="text-sm space-y-1">{verdicts.map((v, i) => <li key={i} className={`flex gap-2 items-start ${v.ok ? 'text-em' : 'text-rd'}`}>{v.ok ? <CheckCircle2 size={14} className="mt-0.5 shrink-0" /> : <XCircle size={14} className="mt-0.5 shrink-0" />}{v.msg}</li>)}</ul>}
    {(peek || solved) && solText && <div className="card p-3"><div className="text-xs text-mute mb-1">Reference solution</div><pre className="text-xs font-mono whitespace-pre-wrap">{solText}</pre>{p.explain && <p className="text-sm mt-2">{p.explain}</p>}{p.advanced && <p className="text-sm mt-2 text-vi">Advanced: {p.advanced}</p>}</div>}
    {solved && p.explain && !solText && <Callout tone="em" title="Why it works">{p.explain}</Callout>}
  </div>;
}
