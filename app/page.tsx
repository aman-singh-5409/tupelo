import type { Metadata } from 'next';
import View from './view'; import { Hydrated } from '@/components/ui/misc'; import { Crawl } from '@/components/seo/Crawl';
import { SITE, metaFor } from '@/lib/seo'; import { DOMAINS } from '@/content/curriculum'; import { LESSONS } from '@/content/lessons';
export const metadata: Metadata = { ...metaFor({ title: `${SITE.name} · ${SITE.tagline}`, description: SITE.description, path: '/', keywords: SITE.keywords }), title: { absolute: `${SITE.name} · ${SITE.tagline}` } };
export default function Home() {
  return <Hydrated fallback={<Crawl title="Learn PostgreSQL by running it" intro={`${SITE.description}`} groups={DOMAINS.map(d => ({ heading: d.title, note: d.blurb, items: LESSONS.filter(l => l.domain === d.id).map(l => ({ href: `/learn/${l.id}`, title: l.title, desc: l.objectives[0] })) })).filter(g => g.items.length)} />}><View /></Hydrated>;
}
