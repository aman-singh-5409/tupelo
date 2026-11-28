import type { State } from '@/stores/progress';
import { streakOf } from './mastery';
const done = (s: State, ...ids: string[]) => ids.every(i => s.lessons[i]?.done);
const solved = (r: Record<string, { solved: boolean }>) => Object.values(r).filter(x => x.solved).length;
export const ACHIEVEMENTS: { id: string; title: string; desc: string; test: (s: State) => boolean }[] = [
  { id: 'first-query', title: 'First Query', desc: 'Run your first SQL statement.', test: s => s.history.length > 0 },
  { id: 'join-explorer', title: 'Join Explorer', desc: 'Complete the JOINs lesson.', test: s => done(s, 'joins') },
  { id: 'window-specialist', title: 'Window Function Specialist', desc: 'Complete the window functions lesson with 60%+ mastery.', test: s => done(s, 'window-functions') && (s.mastery['window-functions']?.score ?? 0) >= 60 },
  { id: 'index-investigator', title: 'Index Investigator', desc: 'Complete both index lessons.', test: s => done(s, 'btree-basics', 'composite-partial') },
  { id: 'plan-reader', title: 'Query Plan Reader', desc: 'Complete the EXPLAIN lesson.', test: s => done(s, 'explain-reading') },
  { id: 'transaction-defender', title: 'Transaction Defender', desc: 'Complete the ACID and isolation lessons.', test: s => done(s, 'acid-tx', 'isolation-levels') },
  { id: 'mvcc-explorer', title: 'MVCC Explorer', desc: 'Complete the MVCC lesson.', test: s => done(s, 'mvcc') },
  { id: 'deadlock-detective', title: 'Deadlock Detective', desc: 'Complete the locking lesson and solve the disappearing-update mission.', test: s => done(s, 'locks-skip-locked') && !!s.missions['disappearing-update']?.solved },
  { id: 'production-rescuer', title: 'Production Rescuer', desc: 'Solve three engineering missions.', test: s => solved(s.missions) >= 3 },
  { id: 'arena-5', title: 'Arena Regular', desc: 'Solve five SQL Arena challenges.', test: s => solved(s.challenges) >= 5 },
  { id: 'streak-3', title: 'Three-Day Streak', desc: 'Learn on three consecutive days.', test: s => streakOf(Object.keys(s.days).filter(d => s.days[d].xp > 0)) >= 3 },
  { id: 'retention-10', title: 'It Stuck', desc: 'Answer 10 review items correctly.', test: s => Object.values(s.days).reduce((a, d) => a + d.reviewsOk, 0) >= 10 },
  { id: 'pg-specialist', title: 'PostgreSQL Specialist', desc: 'Reach level 9.', test: s => s.xp >= 3200 },
];
