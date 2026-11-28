import { ogImage, OG_SIZE } from '@/lib/og'; import { SITE } from '@/lib/seo';
export const alt = `${SITE.name}: ${SITE.tagline}`; export const size = OG_SIZE; export const contentType = 'image/png';
export default function Image() { return ogImage(SITE.tagline, 'Interactive lessons, real SQL, query-plan visualizations and engineering missions.'); }
