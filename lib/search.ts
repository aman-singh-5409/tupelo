import { LESSONS } from '@/content/lessons'; import { CHALLENGES } from '@/content/challenges'; import { MISSIONS } from '@/content/missions';
import { INSIGHTS } from '@/content/insights'; import { REFS } from '@/content/references'; import { DOMAINS } from '@/content/curriculum';
export interface Hit { kind: string; title: string; sub: string; href: string; hay: string }
export const INDEX: Hit[] = [
  ...LESSONS.map(l => ({ kind: 'Lesson', title: l.title, sub: l.domain, href: `/learn/${l.id}`, hay: [l.title, ...l.concepts, ...l.tags, l.situation].join(' ').toLowerCase() })),
  ...CHALLENGES.map(c => ({ kind: 'Challenge', title: c.title, sub: `${c.difficulty} · ${c.topic}`, href: `/arena/${c.id}`, hay: [c.title, c.topic, c.scenario].join(' ').toLowerCase() })),
  ...MISSIONS.map(m => ({ kind: 'Mission', title: m.title, sub: m.category, href: `/missions/${m.id}`, hay: [m.title, m.category, ...m.teaches, m.story].join(' ').toLowerCase() })),
  ...INSIGHTS.map(i => ({ kind: 'Insight', title: i.title, sub: i.cat, href: `/library?tab=insights&q=${encodeURIComponent(i.title.slice(0, 30))}`, hay: [i.title, i.cat, i.why].join(' ').toLowerCase() })),
  ...REFS.map(r => ({ kind: 'Reference', title: r.title, sub: r.cat, href: `/library?tab=reference&q=${encodeURIComponent(r.title)}`, hay: [r.title, r.def, r.syntax].join(' ').toLowerCase() })),
  ...DOMAINS.map(d => ({ kind: 'Domain', title: d.title, sub: d.blurb, href: `/path?d=${d.id}`, hay: (d.title + ' ' + d.blurb).toLowerCase() })),
];
export function search(q: string, limit = 12): Hit[] {
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean); if (!toks.length) return [];
  return INDEX.map(h => ({ h, s: toks.reduce((a, t) => a + (h.title.toLowerCase().includes(t) ? 3 : h.hay.includes(t) ? 1 : -100), 0) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, limit).map(x => x.h);
}
