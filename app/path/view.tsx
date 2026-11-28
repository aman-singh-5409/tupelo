'use client';
import { Route } from 'lucide-react';
import { Suspense } from 'react';
import Link from 'next/link'; import { useSearchParams, useRouter } from 'next/navigation';
import clsx from 'clsx'; import { Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { DOMAINS } from '@/content/curriculum'; import { LESSONS } from '@/content/lessons'; import { MISSIONS } from '@/content/missions';
import { useProgress } from '@/stores/progress'; import { domainMastery } from '@/lib/learning/selectors';
import { Hydrated, Page, Bar } from '@/components/ui/misc'; import { LessonRow } from '@/components/ui/lists';
const depth: Record<string, number> = {}; const dep = (id: string): number => depth[id] ??= Math.max(-1, ...DOMAINS.find(d => d.id === id)!.after.map(dep)) + 1;
DOMAINS.forEach(d => dep(d.id));
const STAGES = ['Foundations', 'Core skills', 'Applied skills', 'Deep dives', 'Production', 'Mastery'];
function PathView() {
  const s = useProgress(); const sp = useSearchParams(); const router = useRouter(); const sel = sp.get('d') ?? 'foundations';
  const stages = Array.from({ length: Math.max(...Object.values(depth)) + 1 }, (_, c) => DOMAINS.filter(d => depth[d.id] === c));
  const open = (id: string) => DOMAINS.find(x => x.id === id)!.after.every(a => LESSONS.filter(l => l.domain === a).some(l => s.lessons[l.id]?.done));
  const d = DOMAINS.find(x => x.id === sel) ?? DOMAINS[0]; const ls = LESSONS.filter(l => l.domain === d.id); const ms = MISSIONS.filter(m => m.concepts.some(c => ls.some(l => l.id === c)));
  return <Page icon={Route} title="Learning Roadmap" sub="Work through the stages in order, or jump to any domain. Each domain builds on the ones before it.">
    <div className="space-y-6">{stages.map((ds, c) => <section key={c}><div className="flex items-center gap-3 mb-3"><span className="w-6 h-6 rounded-full bg-s2 border border-line grid place-items-center text-xs text-mute">{c + 1}</span><h2 className="text-sm font-semibold">{STAGES[c] ?? `Stage ${c + 1}`}</h2><div className="flex-1 h-px bg-line" /></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{ds.map(x => { const m = domainMastery(s, x.id); const o = open(x.id); const n = LESSONS.filter(l => l.domain === x.id); const dn = n.filter(l => s.lessons[l.id]?.done).length;
        return <button key={x.id} onClick={() => { router.replace(`/path?d=${x.id}`, { scroll: false }); document.getElementById('detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className={clsx('card p-4 text-left transition hover:-translate-y-0.5', sel === x.id ? 'border-em ring-1 ring-em/40' : 'hover:border-mute/60')}>
          <div className="flex items-center gap-2"><span className="font-medium">{x.title}</span>{dn === n.length && n.length > 0 ? <CheckCircle2 size={15} className="ml-auto text-em" /> : !o && <Lock size={13} className="ml-auto text-mute" />}</div>
          <p className="text-xs text-mute mt-1 min-h-[2.5rem]">{x.blurb}</p><div className="flex justify-between text-xs text-mute mt-3 mb-1.5"><span>{dn}/{n.length} lessons</span><span>{m}% mastery</span></div><Bar v={m} />
          {x.after.length > 0 && <div className="text-[11px] text-mute mt-2.5">Builds on {x.after.map(a => DOMAINS.find(y => y.id === a)!.title).join(', ')}</div>}</button>; })}</div></section>)}</div>
    <div id="detail" className="grid md:grid-cols-3 gap-4 mt-8 scroll-mt-20"><div className="md:col-span-2 card p-5"><h2 className="text-lg font-semibold">{d.title}</h2><p className="text-sm text-mute mb-3">{d.blurb}</p>{!open(d.id) && <p className="text-xs text-am mb-3">Recommended after finishing a lesson in each prerequisite domain. Lessons stay open if you want to jump ahead.</p>}<div className="space-y-0.5">{ls.map(l => <LessonRow key={l.id} id={l.id} />)}</div></div>
      <div className="card p-5 h-fit"><h3 className="text-sm font-medium mb-2">Related missions</h3>{ms.length ? ms.map(m => <Link key={m.id} href={`/missions/${m.id}`} className="flex items-center gap-2 text-sm py-2 hover:text-am">{s.missions[m.id]?.solved ? <CheckCircle2 size={14} className="text-em" /> : <ArrowRight size={14} className="text-mute" />}{m.title}</Link>) : <p className="text-xs text-mute">No mission targets this domain yet.</p>}</div></div></Page>;
}
export default function PathPage() { return <Hydrated><Suspense><PathView /></Suspense></Hydrated>; }
