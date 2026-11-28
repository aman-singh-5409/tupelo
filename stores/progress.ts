'use client';
import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import { applyEvidence, newMastery, dateKey, type Evidence, type Mastery } from '@/lib/learning/mastery';
import { ACHIEVEMENTS } from '@/lib/learning/achievements';

const idbStorage: StateStorage = {
  getItem: async k => (typeof indexedDB === 'undefined' ? null : (await idbGet(k)) ?? null),
  setItem: async (k, v) => { if (typeof indexedDB !== 'undefined') await idbSet(k, v); },
  removeItem: async k => { if (typeof indexedDB !== 'undefined') await idbDel(k); },
};
export interface Day { xp: number; mins: number; reviews: number; reviewsOk: number; solved: number }
export interface Attempt { solved: boolean; attempts: number; hints: number; firstSolvedAt?: number }
export interface LogEntry { t: number; type: string; ref: string; ok: boolean; difficulty?: string }
export interface State {
  hydrated: boolean; xp: number; days: Record<string, Day>; mastery: Record<string, Mastery>;
  lessons: Record<string, { done: boolean; at?: number }>; challenges: Record<string, Attempt>; missions: Record<string, Attempt>;
  achievements: Record<string, number>; history: { sql: string; at: number; ds: string; ok: boolean }[]; log: LogEntry[];
  snapshots: Record<string, number>; settings: { theme: 'dark' | 'light'; collapsed: boolean; dailyGoal: number };
  toast?: { id: number; msg: string };
  addXp(n: number, reason?: string): void; addMinutes(m: number): void; evidence(concept: string, e: Evidence): void;
  completeLesson(id: string, xp: number): void; recordAttempt(kind: 'challenges' | 'missions', id: string, ok: boolean, hints: number, xp: number, difficulty: string): void;
  recordReview(ok: boolean): void; pushHistory(sql: string, ds: string, ok: boolean): void; setSettings(s: Partial<State['settings']>): void;
  resetAll(): void; dismissToast(): void; notify(msg: string): void;
}
const today = () => dateKey();
const blank = (): Day => ({ xp: 0, mins: 0, reviews: 0, reviewsOk: 0, solved: 0 });
const initial = { xp: 0, days: {}, mastery: {}, lessons: {}, challenges: {}, missions: {}, achievements: {}, history: [], log: [], snapshots: {}, settings: { theme: 'dark' as const, collapsed: false, dailyGoal: 40 } };

export const useProgress = create<State>()(persist((set, get) => {
  const touch = (patch: (s: State) => Partial<State>) => { set(patch as any); get(); const s = get(); const got: string[] = [];
    const ach = { ...s.achievements }; for (const a of ACHIEVEMENTS) if (!ach[a.id] && a.test(s)) { ach[a.id] = Date.now(); got.push(a.title); }
    const vals = Object.values(s.mastery); const avg = vals.length ? Math.round(vals.reduce((x, m) => x + m.score, 0) / vals.length) : 0;
    set({ ...(got.length ? { achievements: ach, toast: { id: Date.now(), msg: `Achievement unlocked: ${got.join(', ')}` } } : {}), snapshots: { ...s.snapshots, [today()]: avg } }); };
  return {
    hydrated: false, ...initial,
    addXp: (n) => touch(s => ({ xp: s.xp + n, days: { ...s.days, [today()]: { ...(s.days[today()] ?? blank()), xp: (s.days[today()]?.xp ?? 0) + n } } })),
    addMinutes: m => set(s => ({ days: { ...s.days, [today()]: { ...(s.days[today()] ?? blank()), mins: (s.days[today()]?.mins ?? 0) + m } } })),
    evidence: (c, e) => touch(s => ({ mastery: { ...s.mastery, [c]: applyEvidence(s.mastery[c] ?? newMastery(), e) } })),
    completeLesson: (id, xp) => { if (get().lessons[id]?.done) return; touch(s => ({ lessons: { ...s.lessons, [id]: { done: true, at: Date.now() } }, log: [...s.log, { t: Date.now(), type: 'lesson', ref: id, ok: true }].slice(-800) })); get().addXp(xp); },
    recordAttempt: (kind, id, ok, hints, xp, difficulty) => {
      const prev = get()[kind][id] ?? { solved: false, attempts: 0, hints: 0 };
      const first = ok && !prev.solved;
      touch(s => ({ [kind]: { ...s[kind], [id]: { solved: prev.solved || ok, attempts: prev.attempts + 1, hints: Math.max(prev.hints, hints), firstSolvedAt: first ? Date.now() : prev.firstSolvedAt } },
        days: first ? { ...s.days, [today()]: { ...(s.days[today()] ?? blank()), solved: (s.days[today()]?.solved ?? 0) + 1 } } : s.days,
        log: [...s.log, { t: Date.now(), type: kind === 'challenges' ? 'challenge' : 'mission', ref: id, ok, difficulty }].slice(-800) }) as any);
      if (first) get().addXp(Math.round(xp * (hints === 0 ? 1 : hints < 3 ? 0.8 : 0.6)));
    },
    recordReview: ok => { const todayRev = get().days[today()]?.reviews ?? 0;
      touch(s => ({ days: { ...s.days, [today()]: { ...(s.days[today()] ?? blank()), reviews: todayRev + 1, reviewsOk: (s.days[today()]?.reviewsOk ?? 0) + (ok ? 1 : 0) } }, log: [...s.log, { t: Date.now(), type: 'review', ref: '', ok }].slice(-800) }));
      if (ok && todayRev < 12) get().addXp(5); },
    pushHistory: (sql, ds, ok) => touch(s => ({ history: [{ sql, at: Date.now(), ds, ok }, ...s.history.filter(h => h.sql !== sql)].slice(0, 60) })),
    setSettings: p => set(s => ({ settings: { ...s.settings, ...p } })),
    resetAll: () => set({ ...initial }), notify: msg => set({ toast: { id: Date.now(), msg } }), dismissToast: () => set({ toast: undefined }),
  };
}, { name: 'pgmastery-v1', storage: createJSONStorage(() => idbStorage), partialize: s => ({ xp: s.xp, days: s.days, mastery: s.mastery, lessons: s.lessons, challenges: s.challenges, missions: s.missions, achievements: s.achievements, history: s.history, log: s.log, snapshots: s.snapshots, settings: s.settings }) as any,
  onRehydrateStorage: () => () => useProgress.setState({ hydrated: true }) }));
if (typeof window !== 'undefined') setTimeout(() => { if (!useProgress.getState().hydrated) useProgress.setState({ hydrated: true }); }, 1500);
