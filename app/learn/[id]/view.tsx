'use client';
import { useParams } from 'next/navigation'; import { Hydrated } from '@/components/ui/misc'; import { LessonPlayer } from '@/components/learning/LessonPlayer';
export default function LessonPage() { const { id } = useParams<{ id: string }>(); return <Hydrated><LessonPlayer key={id} id={id} /></Hydrated>; }
