'use client';
import { useParams } from 'next/navigation';
import { MISSIONS } from '@/content/missions'; import { LESSON_BY_ID } from '@/content/lessons'; import { useProgress } from '@/stores/progress'; import { Hydrated } from '@/components/ui/misc'; import { Problem } from '@/components/learning/Problem'; import { Viz } from '@/components/viz';
function M() { const { id } = useParams<{ id: string }>(); const m = MISSIONS.find(x => x.id === id); const P = useProgress();
  if (!m) return <div className="p-8 text-sm text-mute">Mission not found.</div>;
  return <Problem key={m.id} index={MISSIONS.indexOf(m) + 1} title={m.title} difficulty={m.difficulty} category={m.category} xp={m.xp} backHref="/missions" backLabel="Missions" tags={m.teaches}
    related={m.concepts.filter(c => LESSON_BY_ID[c]).map(c => ({ label: LESSON_BY_ID[c].title, href: `/learn/${c}` }))} dataset={m.dataset} setup={m.setup} description={m.story} task="Fix it. Investigate first with EXPLAIN or catalog queries, then make the change. Submit runs checks against the actual database state and query plans."
    viz={m.viz ? <Viz id={m.viz} /> : undefined} checks={m.checks} hints={m.hints} solution={m.solution?.replace(/\\n/g, '\n')} explain={m.debrief} attempts={P.missions[m.id]?.attempts ?? 0} solved={!!P.missions[m.id]?.solved}
    onResult={(ok, h) => { P.recordAttempt('missions', m.id, ok, h, m.xp, m.difficulty); m.concepts.forEach(c => P.evidence(c, { correct: ok, difficulty: 0.7, independent: h === 0, kind: 'mission' })); }} />; }
export default function MissionPage() { return <Hydrated><M /></Hydrated>; }
