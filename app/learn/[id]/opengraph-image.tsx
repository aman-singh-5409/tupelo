import { ogImage, OG_SIZE } from '@/lib/og'; import { LESSONS, LESSON_BY_ID } from '@/content/lessons'; import { clip } from '@/lib/seo';
export const alt = 'Tupelo lesson'; export const size = OG_SIZE; export const contentType = 'image/png';
export const generateStaticParams = () => LESSONS.map(l => ({ id: l.id }));
export default async function Image({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const l = LESSON_BY_ID[id]; return ogImage(l.title, clip(l.situation, 140), `Tupelo · ${l.difficulty} · ${l.mins} min`); }
