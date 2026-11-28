import type { Metadata } from 'next';
import View from './view'; import { Hydrated } from '@/components/ui/misc'; import { Crawl } from '@/components/seo/Crawl';
import { metaFor } from '@/lib/seo'; import { CHALLENGES } from '@/content/challenges';
export const metadata: Metadata = metaFor({ title: 'SQL Practice Problems', description: 'Practice SQL with real PostgreSQL: GROUP BY, joins, window functions, recursive CTEs, LATERAL, JSONB and more. Answers are validated by result, not text.', path: '/arena', keywords: ['SQL practice problems', 'SQL window functions practice', 'SQL interview practice'] });
export default function Arena() { return <Hydrated fallback={<Crawl title="SQL Practice Problems" intro="Write the query. Your result is compared with the expected result, so any correct approach is accepted." groups={[{ heading: 'Problems', items: CHALLENGES.map(c => ({ href: `/arena/${c.id}`, title: c.title, desc: c.topic })) }]} />}><View /></Hydrated>; }
