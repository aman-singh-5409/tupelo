'use client';
import { useParams } from 'next/navigation';
import { CHALLENGES } from '@/content/challenges'; import { useProgress } from '@/stores/progress'; import { Hydrated } from '@/components/ui/misc'; import { Problem } from '@/components/learning/Problem';
function C() { const { id } = useParams<{ id: string }>(); const c = CHALLENGES.find(x => x.id === id); const P = useProgress();
  if (!c) return <div className="p-8 text-sm text-mute">Challenge not found.</div>;
  return <Problem key={c.id} index={CHALLENGES.indexOf(c) + 1} title={c.title} difficulty={c.difficulty} category={c.topic} xp={c.xp} backHref="/arena" backLabel="Arena" tags={[c.topic]} dataset={c.dataset} setup={c.setup}
    description={c.scenario} task={c.prompt} starter={'-- Write your query\n'} solution={c.solution || undefined} checks={c.checks} ordered={c.ordered} hints={c.hints} explain={c.explain} advanced={c.advanced}
    attempts={P.challenges[c.id]?.attempts ?? 0} solved={!!P.challenges[c.id]?.solved} onResult={(ok, h) => P.recordAttempt('challenges', c.id, ok, h, c.xp, c.difficulty)} />; }
export default function ArenaChallenge() { return <Hydrated><C /></Hydrated>; }
