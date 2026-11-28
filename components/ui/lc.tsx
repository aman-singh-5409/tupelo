'use client';
import clsx from 'clsx';
/** LeetCode-style difficulty. Platform scale beginner..expert maps to Easy / Medium / Hard / Expert. */
export const LC: Record<string, { label: string; c: string }> = {
  beginner: { label: 'Easy', c: 'var(--lc-easy, 0 184 163)' }, intermediate: { label: 'Medium', c: 'var(--lc-med, 255 192 30)' },
  advanced: { label: 'Hard', c: 'var(--lc-hard, 255 55 95)' }, expert: { label: 'Expert', c: 'var(--lc-hard, 255 55 95)' },
};
export const LcDiff = ({ d, pill }: { d: string; pill?: boolean }) => { const x = LC[d] ?? LC.intermediate; return <span className={clsx('text-xs font-medium', pill && 'px-2.5 py-0.5 rounded-full')} style={{ color: `rgb(${x.c})`, ...(pill ? { background: `rgb(${x.c} / .12)` } : {}) }}>{x.label}</span>; };
