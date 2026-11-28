import type { Lesson } from '@/lib/types';
import { part1 } from './part1'; import { part2 } from './part2'; import { part3 } from './part3';
import { LESSON_CHECKS } from './checks';
export const LESSONS: Lesson[] = [...part1, ...part2, ...part3].map(l =>
  l.challenge && LESSON_CHECKS[l.id] ? { ...l, challenge: { ...l.challenge, checks: LESSON_CHECKS[l.id] } } : l);
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map(l => [l.id, l]));
