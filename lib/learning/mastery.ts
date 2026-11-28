// Mastery + spaced repetition (adapted SM-2). Pure functions, unit-testable.
export interface Mastery { score: number; attempts: number; correct: number; ease: number; interval: number; reps: number; lapses: number; due: number; last: number; independent: number; kinds: string[] }
export const DAY = 86400000;
export const newMastery = (): Mastery => ({ score: 0, attempts: 0, correct: 0, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, last: 0, independent: 0, kinds: [] });
export type Rating = 'again' | 'hard' | 'good' | 'easy';
export interface Evidence { correct: boolean; difficulty: number /*0..1*/; independent: boolean; kind: string; rating?: Rating; now?: number }

/** Score moves toward 100 faster for hard, independent, varied evidence; falls on mistakes. */
export function applyEvidence(m: Mastery, e: Evidence): Mastery {
  const now = e.now ?? Date.now();
  const n = { ...m, kinds: m.kinds.includes(e.kind) ? m.kinds : [...m.kinds, e.kind] };
  n.attempts++; n.last = now;
  const variety = 1 + Math.min(0.3, 0.1 * (n.kinds.length - 1));
  if (e.correct) {
    n.correct++; if (e.independent) n.independent++;
    const w = (0.35 + 0.4 * e.difficulty) * (e.independent ? 1 : 0.55) * variety;
    n.score = Math.min(100, n.score + (100 - n.score) * Math.min(0.6, w));
  } else n.score = Math.max(0, n.score * 0.85 - 2);
  // SM-2 style schedule
  const q = !e.correct ? 1 : e.rating === 'hard' ? 3 : e.rating === 'easy' ? 5 : e.rating === 'again' ? 2 : 4;
  if (q < 3) { n.reps = 0; n.interval = 1; n.lapses++; }
  else { n.reps++; n.interval = n.reps === 1 ? 1 : n.reps === 2 ? 3 : Math.round(n.interval * n.ease); }
  n.ease = Math.max(1.3, n.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  n.due = now + n.interval * DAY;
  return n;
}
/** Retention decays: effective score shrinks the longer a concept is overdue. */
export function effectiveScore(m: Mastery | undefined, now = Date.now()): number {
  if (!m || !m.attempts) return 0;
  const over = Math.max(0, (now - m.due) / DAY);
  return Math.round(m.score * Math.max(0.5, 1 - over * 0.03));
}
export const isWeak = (m: Mastery | undefined, now = Date.now()) => !!m && m.attempts > 0 && (effectiveScore(m, now) < 50 || m.lapses > 1);
export const dateKey = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
export function streakOf(days: string[], today = dateKey()): number {
  const set = new Set(days); let d = new Date(today + 'T00:00:00Z').getTime(); if (!set.has(dateKey(d))) d -= DAY;
  let s = 0; while (set.has(dateKey(d))) { s++; d -= DAY; } return s;
}
