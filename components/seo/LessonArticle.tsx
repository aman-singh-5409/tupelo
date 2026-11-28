import Link from 'next/link';
import type { Lesson } from '@/lib/types';
import { LESSON_BY_ID } from '@/content/lessons';
import { DOMAINS } from '@/content/curriculum';
/** Server-rendered lesson text for crawlers and slow connections. The interactive lesson replaces it once loaded. */
export function LessonArticle({ l }: { l: Lesson }) {
  const d = DOMAINS.find(x => x.id === l.domain);
  return <article className="max-w-3xl mx-auto px-5 sm:px-8 py-8">
    <p className="text-xs text-mute">{d?.title} · {l.mins} min · {l.difficulty}</p>
    <h1 className="text-2xl font-semibold tracking-tight mt-1">{l.title}</h1>
    <h2 className="text-sm font-semibold mt-6">The situation</h2><p className="mt-1 leading-relaxed">{l.situation}</p>
    <h2 className="text-sm font-semibold mt-6">The intuition</h2><p className="mt-1 leading-relaxed">{l.intuition}</p>
    <h2 className="text-sm font-semibold mt-6">What you will learn</h2><ul className="mt-1 list-disc pl-5 space-y-1">{l.objectives.map(o => <li key={o}>{o}</li>)}</ul>
    <h2 className="text-sm font-semibold mt-6">{l.insight.title}</h2><p className="mt-1 leading-relaxed">{l.insight.body}</p>
    {l.prereq.length > 0 && <><h2 className="text-sm font-semibold mt-6">Builds on</h2><ul className="mt-1 list-disc pl-5">{l.prereq.filter(p => LESSON_BY_ID[p]).map(p => <li key={p}><Link href={`/learn/${p}`} className="underline">{LESSON_BY_ID[p].title}</Link></li>)}</ul></>}
    <p className="text-xs text-mute mt-8">{l.version}</p>
  </article>;
}
