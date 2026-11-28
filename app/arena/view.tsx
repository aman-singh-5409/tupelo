'use client';
import { CHALLENGES } from '@/content/challenges'; import { useProgress } from '@/stores/progress'; import { Hydrated } from '@/components/ui/misc'; import { ProblemTable } from '@/components/ui/ProblemTable';
export default function Arena() { const s = useProgress();
  return <Hydrated><ProblemTable title="SQL Arena" catLabel="Topic" sub="Write the query. Answers are validated by comparing your result with the expected result, not by matching text."
    rows={CHALLENGES.map(c => ({ id: c.id, href: `/arena/${c.id}`, title: c.title, category: c.topic, difficulty: c.difficulty, xp: c.xp, solved: !!s.challenges[c.id]?.solved, attempted: (s.challenges[c.id]?.attempts ?? 0) > 0 }))} /></Hydrated>; }
