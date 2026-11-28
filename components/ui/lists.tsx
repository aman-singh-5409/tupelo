'use client';
import Link from 'next/link'; import { CheckCircle2, Lock, Circle, CircleDot } from 'lucide-react';
import { LESSON_BY_ID } from '@/content/lessons'; import { useProgress } from '@/stores/progress'; import { unlocked } from '@/lib/learning/selectors'; import { effectiveScore } from '@/lib/learning/mastery'; import { Bar, Diff } from './misc';
export function LessonRow({ id }: { id: string }) {
  const l = LESSON_BY_ID[id]; const s = useProgress(); const done = s.lessons[id]?.done; const lock = !done && !unlocked(s, id); const m = effectiveScore(s.mastery[id]);
  return <Link href={`/learn/${id}`} className="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-s2 border border-transparent hover:border-line">
    {done ? <CheckCircle2 size={16} className="text-em shrink-0" /> : lock ? <Lock size={14} className="text-mute shrink-0" /> : s.mastery[id] ? <CircleDot size={16} className="text-vi shrink-0" /> : <Circle size={16} className="text-mute shrink-0" />}
    <div className="min-w-0 flex-1"><div className="text-sm truncate">{l.title}</div><div className="text-xs text-mute">{l.mins} min · {l.xp} XP</div></div><Diff d={l.difficulty} />{done && <div className="w-16 hidden sm:block"><Bar v={m} /></div>}</Link>;
}
