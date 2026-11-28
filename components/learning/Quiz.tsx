'use client';
import { useState } from 'react';
import clsx from 'clsx';
import { Play } from 'lucide-react';
import type { Quiz } from '@/lib/types';
import { engine } from '@/lib/database/pglite-engine';
import { ResultView } from '@/components/sql-editor/SqlWorkspace';
import type { RunOutput } from '@/lib/database/engine';

export function QuizCard({ quiz, onAnswer, dataset, locked }: { quiz: Quiz; onAnswer?: (correct: boolean) => void; dataset?: string; locked?: boolean }) {
  const [pick, setPick] = useState<number | null>(null); const [out, setOut] = useState<RunOutput | null>(null);
  const done = pick !== null;
  return <div className="card p-4"><div className="text-sm font-medium mb-3">{quiz.q}</div>
    {quiz.sql && <div className="mb-3"><code className="block text-xs bg-s2 p-2 rounded font-mono">{quiz.sql}</code>{done && <button className="btn mt-2" onClick={async () => { if (dataset) await engine.load(dataset as any); setOut(await engine.run(quiz.sql!)); }}><Play size={12} />Run it and check</button>}{out?.results.map((r, i) => <div key={i} className="mt-2"><ResultView r={r} /></div>)}</div>}
    <div className="flex flex-col gap-2">{quiz.options.map((o, i) => <button key={i} disabled={done || locked} onClick={() => { setPick(i); onAnswer?.(i === quiz.answer); }} className={clsx('text-left text-sm px-3 py-2 rounded-md border transition', !done && 'border-line hover:border-vi', done && i === quiz.answer && 'border-em bg-em/10', done && pick === i && i !== quiz.answer && 'border-rd bg-rd/10', done && pick !== i && i !== quiz.answer && 'opacity-50 border-line')}>{o}</button>)}</div>
    {done && <div className={clsx('mt-3 text-sm', pick === quiz.answer ? 'text-em' : 'text-am')}>{pick === quiz.answer ? 'Correct. ' : 'Not quite. '}<span className="text-fg/85">{quiz.why}</span></div>}</div>;
}
