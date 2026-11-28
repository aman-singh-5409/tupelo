'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Lock, ArrowRight, ArrowLeft, Check, Sparkles, Compass, Lightbulb, FlaskConical, Swords, BrainCircuit, Flag, ChevronDown } from 'lucide-react';
import { LESSON_BY_ID } from '@/content/lessons';
import { MISSIONS } from '@/content/missions';
import { DOMAINS } from '@/content/curriculum';
import { useProgress } from '@/stores/progress';
import { SqlWorkspace } from '@/components/sql-editor/SqlWorkspace';
import { Viz } from '@/components/viz';
import { Challenge } from './Challenge';
import { QuizCard } from './Quiz';
import { Diff } from '@/components/ui/misc';
import { engine } from '@/lib/database/pglite-engine';
import { lessonOrder, unlocked } from '@/lib/learning/selectors';

const ICON: Record<string, any> = { Problem: Compass, Understand: Lightbulb, Experiment: FlaskConical, Challenge: Swords, Insight: Sparkles, Check: BrainCircuit, Next: Flag };
const WIDE = new Set(['Challenge', 'Insight', 'Check', 'Next']);

export function LessonPlayer({ id }: { id: string }) {
  const l = LESSON_BY_ID[id]; const P = useProgress();
  const steps = useMemo(() => l ? ['Problem', 'Understand', 'Experiment', ...(l.challenge ? ['Challenge'] : []), 'Insight', 'Check', 'Next'] : [], [l]);
  const [i, setI] = useState(0); const [sql, setSql] = useState(l?.experiment.sql ?? ''); const [answered, setAnswered] = useState<Record<number, boolean>>({}); const [chSolved, setChSolved] = useState(!!P.challenges['L:' + id]?.solved); const [reveal, setReveal] = useState(false);
  useEffect(() => { if (l) engine.load(l.dataset, true); }, [id]);
  if (!l) return <div className="p-6">Lesson not found.</div>;
  const name = steps[i]; const domain = DOMAINS.find(d => d.id === l.domain)!; const locked = !unlocked(P, id); const done = P.lessons[id]?.done;
  const allAnswered = l.retention.every((_, k) => answered[k] !== undefined);
  const finish = () => { P.completeLesson(id, Math.round(l.xp * (l.challenge ? 0.6 : 1))); setI(steps.length - 1); };
  const nxt = lessonOrder.find(x => !P.lessons[x.id]?.done && x.id !== id && unlocked(P, x.id)); const mission = MISSIONS.find(m => m.concepts.includes(id));
  const wide = WIDE.has(name);
  const vizPanel = l.viz ? <Viz id={l.viz} /> : <div className="rounded-lg border border-line bg-s1 p-5"><div className="label mb-3">Concepts in this lesson</div><div className="flex flex-wrap gap-1.5">{l.concepts.map(c => <span key={c} className="chip">{c}</span>)}</div><div className="label mt-6 mb-3">You will be able to</div><ul className="space-y-2 text-sm">{l.objectives.map(o => <li key={o} className="flex gap-2"><Check size={15} className="text-em mt-0.5 shrink-0" />{o}</li>)}</ul></div>;
  return <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 rise" key={id}>
    <div className="flex items-center gap-2 text-xs text-mute mb-1"><Link href={`/path?d=${l.domain}`} className="hover:text-fg">{domain.title}</Link><span>·</span><span>{l.mins} min</span><span>·</span><span>{l.xp} XP</span><Diff d={l.difficulty} />{done && <span className="chip text-em ml-1"><Check size={11} className="mr-1" />completed</span>}</div>
    <h1 className="text-xl font-semibold tracking-tight">{l.title}</h1>
    {locked && !done && <p className="mt-3 text-sm text-am flex items-center gap-2"><Lock size={13} />Builds on {l.prereq.filter(p => !P.lessons[p]?.done).map(p => <Link key={p} className="underline" href={`/learn/${p}`}>{LESSON_BY_ID[p].title}</Link>)}. You can continue; some ideas may be new.</p>}

    <ol className="flex items-center gap-1 my-5 overflow-x-auto pb-1" aria-label="Lesson steps">{steps.map((s, k) => { const I = ICON[s]; const on = k === i; const past = k < i; return <li key={s} className="flex items-center"><button onClick={() => setI(k)} aria-current={on ? 'step' : undefined} className={clsx('flex items-center gap-1.5 h-8 px-3 rounded-md text-xs whitespace-nowrap transition-colors', on ? 'bg-s2 text-fg ring-1 ring-inset ring-line' : past ? 'text-fg/80 hover:bg-s2/60' : 'text-mute hover:text-fg')}>{past ? <Check size={13} className="text-em" /> : <I size={13} className={on ? 'text-em' : ''} />}{s}</button>{k < steps.length - 1 && <span className="w-4 h-px bg-line mx-0.5" />}</li>; })}</ol>

    <div className={clsx('grid gap-6', !wide && 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]')}>
      {name === 'Problem' && <><div className="lg:sticky lg:top-20 self-start space-y-4"><div className="label text-am">The situation</div><p className="text-lg leading-relaxed">{l.situation}</p><button className="btn btn-p" onClick={() => setI(1)}>See how it works <ArrowRight size={14} /></button></div>{vizPanel}</>}
      {name === 'Understand' && <><div className="lg:sticky lg:top-20 self-start space-y-4"><div className="label text-vi">The intuition</div><p className="text-lg leading-relaxed">{l.intuition}</p><div className="flex flex-wrap gap-1.5">{l.concepts.map(c => <span key={c} className="chip">{c}</span>)}</div></div>{vizPanel}</>}
      {name === 'Experiment' && <><div className="lg:sticky lg:top-20 self-start space-y-4"><div className="label text-em">Experiment</div><p className="text-base leading-relaxed">{l.experiment.note}</p>
        <div className="border-t border-line pt-3"><button className="flex items-center gap-2 text-sm text-fg/90 hover:text-fg" onClick={() => setReveal(!reveal)} aria-expanded={reveal}><ChevronDown size={14} className={clsx('transition-transform', reveal && 'rotate-180')} />What PostgreSQL actually did</button>{reveal && <p className="text-sm text-mute leading-relaxed mt-2 rise">{l.reveal}<span className="block text-xs mt-2 text-mute/70">Compatibility: {l.version}</span></p>}</div></div>
        <SqlWorkspace dataset={l.dataset} sql={sql} setSql={setSql} height={220} showSchema={false} /></>}
      {name === 'Challenge' && l.challenge && <Challenge resetOnMount dataset={l.dataset} prompt={l.challenge.prompt} starter={l.challenge.starter} solution={l.challenge.solution} checks={l.challenge.checks} ordered={l.challenge.ordered} hints={l.challenge.hints}
        done={chSolved} onResult={(ok, h) => { P.recordAttempt('challenges', 'L:' + id, ok, h, Math.round(l.xp * 0.4), l.difficulty); P.evidence(id, { correct: ok, difficulty: { beginner: 0.3, intermediate: 0.55, advanced: 0.75, expert: 0.9 }[l.difficulty], independent: h === 0, kind: 'challenge' }); if (ok) setChSolved(true); }} />}
      {name === 'Insight' && <div className="max-w-2xl"><div className="label text-vi flex items-center gap-1.5 mb-3"><Sparkles size={12} />Insider insight</div><h2 className="text-xl font-semibold mb-2">{l.insight.title}</h2><p className="text-base leading-relaxed text-fg/90">{l.insight.body}</p></div>}
      {name === 'Check' && <div className="max-w-2xl space-y-3"><p className="text-sm text-mute">Answer from memory. Retrieval is what makes it stick.</p>{l.retention.map((q, k) => <QuizCard key={k} quiz={q} dataset={l.dataset} onAnswer={ok => { setAnswered(a => ({ ...a, [k]: ok })); P.evidence(id, { correct: ok, difficulty: 0.35, independent: true, kind: 'retention' }); }} />)}
        <button className="btn btn-p" disabled={!allAnswered} onClick={finish}>{done ? 'Continue' : 'Complete lesson'} <ArrowRight size={14} /></button>{l.challenge && !chSolved && <p className="text-xs text-am">The challenge is worth {Math.round(l.xp * 0.4)} XP and raises mastery more than quizzes do.</p>}</div>}
      {name === 'Next' && <div className="max-w-2xl space-y-4"><div><h2 className="text-xl font-semibold">{done ? 'Lesson complete' : 'Almost there'}</h2><p className="text-sm text-mute mt-1">{done ? 'This concept is now tracked and scheduled for review, so it stays with you.' : 'Finish the check step to complete.'}</p></div>
        <div className="divide-y divide-line border-y border-line">{nxt && <Link href={`/learn/${nxt.id}`} className="flex items-center gap-3 py-3 hover:text-em group"><span className="label w-24">Next lesson</span><span className="font-medium flex-1">{nxt.title}</span><ArrowRight size={15} className="text-mute group-hover:text-em" /></Link>}{mission && <Link href={`/missions/${mission.id}`} className="flex items-center gap-3 py-3 hover:text-am group"><span className="label w-24">Apply it</span><span className="font-medium flex-1">{mission.title}</span><ArrowRight size={15} className="text-mute group-hover:text-am" /></Link>}<Link href="/review" className="flex items-center gap-3 py-3 hover:text-vi group"><span className="label w-24">Retain it</span><span className="font-medium flex-1">Mastery Review</span><ArrowRight size={15} className="text-mute group-hover:text-vi" /></Link></div></div>}
    </div>
    <div className="flex justify-between mt-8 pt-4 border-t border-line"><button className="btn" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}><ArrowLeft size={14} />Back</button>{i < steps.length - 2 && <button className="btn btn-p" onClick={() => setI(i + 1)}>Continue <ArrowRight size={14} /></button>}</div>
  </div>;
}
