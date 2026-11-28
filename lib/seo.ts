import type { Metadata } from 'next';
/** Canonical site origin. Set NEXT_PUBLIC_SITE_URL in production (see .env.example). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')).replace(/\/$/, '');
export const SITE = {
  name: 'Tupelo', tagline: 'PostgreSQL, learned by doing',
  description: 'Learn PostgreSQL by running it. Interactive lessons, real SQL against PostgreSQL in your browser, query-plan visualizations, engineering missions and spaced repetition, from SELECT to MVCC, WAL and replication.',
  keywords: ['learn PostgreSQL', 'PostgreSQL tutorial', 'SQL practice', 'SQL playground', 'EXPLAIN ANALYZE', 'PostgreSQL indexes', 'MVCC', 'database transactions', 'query optimization', 'interactive SQL course'],
};
export const abs = (path: string) => `${SITE_URL}${path === '/' ? '' : path}`;
interface Meta { title: string; description: string; path: string; noindex?: boolean; type?: 'website' | 'article'; keywords?: string[] }
/** Per-page metadata: canonical URL, Open Graph, Twitter, robots. */
export function metaFor({ title, description, path, noindex, type = 'website', keywords }: Meta): Metadata {
  const full = `${title} · ${SITE.name}`;
  return {
    title, description, keywords: keywords ? [...keywords, ...SITE.keywords.slice(0, 3)] : undefined, alternates: { canonical: abs(path) },
    openGraph: { type, url: abs(path), title: full, description, siteName: SITE.name, locale: 'en_US' },
    twitter: { card: 'summary_large_image', title: full, description },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  };
}
/** ISO 8601 duration for schema.org timeRequired. */
export const isoMins = (m: number) => `PT${m}M`;
export const crumbs = (items: { name: string; path: string }[]) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })) });
export const clip = (t: string, n = 158) => { const s = t.replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s\S*$/, '') + '…'; };
export const firstSentence = (t: string) => t.split('\n')[0].split(/(?<=[.:])\s/)[0];
