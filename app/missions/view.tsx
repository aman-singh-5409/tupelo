'use client';
import { MISSIONS } from '@/content/missions'; import { useProgress } from '@/stores/progress'; import { Hydrated } from '@/components/ui/misc'; import { ProblemTable } from '@/components/ui/ProblemTable';
export default function Missions() { const s = useProgress();
  return <Hydrated><ProblemTable title="Engineering Missions" catLabel="Topic" sub="You own a real application database. Investigate, fix, and prove it: checks run against the actual database state and query plans."
    rows={MISSIONS.map(m => ({ id: m.id, href: `/missions/${m.id}`, title: m.title, category: m.category, difficulty: m.difficulty, xp: m.xp, solved: !!s.missions[m.id]?.solved, attempted: (s.missions[m.id]?.attempts ?? 0) > 0 }))} /></Hydrated>; }
