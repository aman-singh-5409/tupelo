import type { MetadataRoute } from 'next'; import { SITE_URL } from '@/lib/seo';
/** Private, per-user pages are excluded. AI crawlers are explicitly welcome: remove entries here to opt out. */
const PRIVATE = ['/settings', '/progress', '/review'];
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'];
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: PRIVATE }, { userAgent: AI, allow: ['/', '/llms.txt', '/llms-full.txt'], disallow: PRIVATE }], sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL };
}
