import type { Metadata } from 'next'; import { notFound } from 'next/navigation';
import View from './view'; import { Hydrated } from '@/components/ui/misc'; import { Crawl } from '@/components/seo/Crawl'; import { JsonLd } from '@/components/seo/JsonLd';
import { MISSIONS } from '@/content/missions'; import { metaFor, clip, abs, crumbs, SITE } from '@/lib/seo';
export const dynamicParams = false;
export const generateStaticParams = () => MISSIONS.map(m => ({ id: m.id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; const m = MISSIONS.find(x => x.id === id); if (!m) return {};
  return metaFor({ title: `${m.title}: PostgreSQL ${m.category} problem`, description: clip(m.story.replace(/SELECT[\s\S]*?;/, '').trim() || m.story), path: `/missions/${id}`, type: 'article', keywords: m.teaches }); }
export default async function Mission({ params }: P) {
  const { id } = await params; const m = MISSIONS.find(x => x.id === id); if (!m) notFound();
  return <><JsonLd data={[{ '@context': 'https://schema.org', '@type': 'LearningResource', name: m.title, description: clip(m.story, 300), url: abs(`/missions/${id}`), inLanguage: 'en', learningResourceType: 'Practice problem', educationalLevel: m.difficulty, teaches: m.teaches, isAccessibleForFree: true, publisher: { '@type': 'Organization', name: SITE.name } },
    crumbs([{ name: SITE.name, path: '/' }, { name: 'Missions', path: '/missions' }, { name: m.title, path: `/missions/${id}` }])]} />
    <Hydrated fallback={<Crawl title={m.title} intro={m.story} groups={[{ heading: 'You will practise', items: m.teaches.map(t => ({ href: '/missions', title: t })) }]} />}><View /></Hydrated></>;
}
