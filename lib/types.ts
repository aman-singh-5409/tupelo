export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type DatasetId = 'ecommerce' | 'saas' | 'banking' | 'logistics' | 'social' | 'hotel';
export interface Domain { id: string; title: string; blurb: string; after: string[]; level: number }
export interface Quiz { q: string; options: string[]; answer: number; why: string; sql?: string }
export interface Lesson {
  id: string; title: string; domain: string; difficulty: Difficulty; mins: number; xp: number;
  prereq: string[]; concepts: string[]; objectives: string[]; dataset: DatasetId; tags: string[];
  situation: string; intuition: string; viz?: string;
  experiment: { sql: string; note: string };
  reveal: string;
  challenge?: { prompt: string; starter: string; solution: string; ordered?: boolean; hints: string[]; checks?: Check[] };
  insight: { title: string; body: string };
  retention: Quiz[];
  refs: { label: string; href: string }[];
  version: string; // PostgreSQL compatibility note
}
export interface Challenge {
  id: string; title: string; difficulty: Difficulty; topic: string; dataset: DatasetId; xp: number;
  scenario: string; prompt: string; solution: string; ordered?: boolean; hints: string[]; explain: string; advanced?: string;
  /** optional setup run before the learner starts (idempotent) */
  setup?: string; checks?: Check[];
}
export type Check =
  | { kind: 'sql'; label: string; sql: string }                      // must return a single boolean true
  | { kind: 'explain'; label: string; query: string; absent?: string; present?: string }
  | { kind: 'choice'; label: string; quiz: Quiz };
export interface Mission {
  id: string; solution?: string; title: string; category: string; difficulty: Difficulty; xp: number; dataset: DatasetId;
  story: string; setup: string; teaches: string[]; viz?: string; hints: string[]; checks: Check[]; debrief: string; concepts: string[];
}
export interface Insight { id: string; cat: string; title: string; why: string; example: string; use: string; pitfall: string; avoid: string }
export interface RefEntry { id: string; cat: string; title: string; def: string; syntax: string; example: string; mistakes: string; use: string; advanced: string; lessons: string[] }
