import type { Metadata } from 'next'; import { notFound } from 'next/navigation';
import View from './view'; import { Hydrated } from '@/components/ui/misc'; import { LessonArticle } from '@/components/seo/LessonArticle'; import { JsonLd } from '@/components/seo/JsonLd';
import { LESSONS, LESSON_BY_ID } from '@/content/lessons'; import { DOMAINS } from '@/content/curriculum'; import { metaFor, clip, abs, isoMins, crumbs, SITE } from '@/lib/seo';
export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map(l => ({ id: l.id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; const l = LESSON_BY_ID[id]; if (!l) return {};
  return metaFor({ title: `${l.title} (PostgreSQL)`, description: clip(`${l.situation} ${l.objectives[0] ?? ''}`), path: `/learn/${id}`, type: 'article', keywords: [...l.tags, ...l.concepts] }); }
export default async function Lesson({ params }: P) {
  const { id } = await params; const l = LESSON_BY_ID[id]; if (!l) notFound(); const d = DOMAINS.find(x => x.id === l.domain)!;
  return <><JsonLd data={[{ '@context': 'https://schema.org', '@type': 'LearningResource', name: l.title, description: clip(l.situation, 300), url: abs(`/learn/${id}`), inLanguage: 'en', learningResourceType: 'Interactive lesson', educationalLevel: l.difficulty, timeRequired: isoMins(l.mins), teaches: l.objectives, keywords: l.tags.join(', '), isAccessibleForFree: true, isPartOf: { '@type': 'Course', name: `${SITE.name}: ${d.title}`, url: abs('/path') }, publisher: { '@type': 'Organization', name: SITE.name, url: abs('/') } },
    crumbs([{ name: SITE.name, path: '/' }, { name: 'Roadmap', path: '/path' }, { name: l.title, path: `/learn/${id}` }])]} />
    <Hydrated fallback={<LessonArticle l={l} />}><View /></Hydrated></>;
}
