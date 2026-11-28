import type { Metadata } from 'next'; import { notFound } from 'next/navigation';
import View from './view'; import { Hydrated } from '@/components/ui/misc'; import { Crawl } from '@/components/seo/Crawl'; import { JsonLd } from '@/components/seo/JsonLd';
import { CHALLENGES } from '@/content/challenges'; import { metaFor, clip, abs, crumbs, SITE } from '@/lib/seo';
export const dynamicParams = false;
export const generateStaticParams = () => CHALLENGES.map(c => ({ id: c.id }));
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; const c = CHALLENGES.find(x => x.id === id); if (!c) return {};
  return metaFor({ title: `${c.title}: SQL practice (${c.topic})`, description: clip(`${c.scenario} ${c.prompt}`), path: `/arena/${id}`, type: 'article', keywords: [c.topic] }); }
export default async function Challenge({ params }: P) {
  const { id } = await params; const c = CHALLENGES.find(x => x.id === id); if (!c) notFound();
  return <><JsonLd data={[{ '@context': 'https://schema.org', '@type': 'LearningResource', name: c.title, description: clip(`${c.scenario} ${c.prompt}`, 300), url: abs(`/arena/${id}`), inLanguage: 'en', learningResourceType: 'Practice problem', educationalLevel: c.difficulty, teaches: c.topic, isAccessibleForFree: true, publisher: { '@type': 'Organization', name: SITE.name } },
    crumbs([{ name: SITE.name, path: '/' }, { name: 'SQL Arena', path: '/arena' }, { name: c.title, path: `/arena/${id}` }])]} />
    <Hydrated fallback={<Crawl title={c.title} intro={c.scenario} groups={[{ heading: 'The task', items: [{ href: '/arena', title: c.prompt }] }]} />}><View /></Hydrated></>;
}
