import { LESSONS } from '@/content/lessons';
import { DOMAINS, LEVELS } from '@/content/curriculum';
import { INSIGHTS } from '@/content/insights';
import { effectiveScore, isWeak, streakOf } from './mastery';
import type { State } from '@/stores/progress';
export const domainMastery = (s: State, domain: string) => { const ls = LESSONS.filter(l => l.domain === domain); return ls.length ? Math.round(ls.reduce((a, l) => a + effectiveScore(s.mastery[l.id]), 0) / ls.length) : 0; };
export function levelOf(s: State) {
  let lv = LEVELS[0];
  for (const L of LEVELS) if (s.xp >= L.xp && L.need.every(d => domainMastery(s, d) >= 30)) lv = L; else if (s.xp < L.xp) break;
  const next = LEVELS.find(L => L.n === lv.n + 1);
  const blocker = next && s.xp >= next.xp ? next.need.filter(d => domainMastery(s, d) < 30) : [];
  return { lv, next, blocker };
}
export const overallMastery = (s: State) => { const ms = LESSONS.map(l => effectiveScore(s.mastery[l.id])); return Math.round(ms.reduce((a, b) => a + b, 0) / ms.length); };
export const lessonOrder = [...LESSONS].sort((a, b) => (DOMAINS.find(d => d.id === a.domain)!.level - DOMAINS.find(d => d.id === b.domain)!.level));
export const unlocked = (s: State, id: string) => LESSONS.find(l => l.id === id)!.prereq.every(p => s.lessons[p]?.done);
export const nextLesson = (s: State) => lessonOrder.find(l => !s.lessons[l.id]?.done && unlocked(s, l.id));
export const dueReviews = (s: State, now = Date.now()) => Object.entries(s.mastery).filter(([id, m]) => s.lessons[id]?.done && m.due <= now).map(([id]) => id);
export const upcomingReviews = (s: State, now = Date.now()) => Object.entries(s.mastery).filter(([id, m]) => s.lessons[id]?.done && m.due > now).sort((a, b) => a[1].due - b[1].due).map(([id, m]) => ({ id, due: m.due }));
export const weakConcepts = (s: State) => Object.entries(s.mastery).filter(([, m]) => isWeak(m)).map(([id]) => id);
export const streak = (s: State) => streakOf(Object.keys(s.days).filter(d => s.days[d].xp > 0 || s.days[d].reviews > 0));
const CAT: Record<string, string[]> = { Indexes: ['indexing'], Performance: ['optimization', 'indexing'], Internals: ['internals', 'transactions'], Operations: ['operations', 'internals'], Scaling: ['scaling'], Design: ['design'], JSON: ['json'], Transactions: ['transactions'], Concurrency: ['concurrency'], SQL: ['sql-mastery', 'sql-fundamentals'] };
export const insightUnlocked = (s: State, cat: string) => (CAT[cat] ?? []).some(d => LESSONS.some(l => l.domain === d && s.lessons[l.id]?.done));
export const unlockedInsights = (s: State) => INSIGHTS.filter(i => insightUnlocked(s, i.cat)).length;
