import type { MetadataRoute } from 'next'; import { abs } from '@/lib/seo';
import { LESSONS } from '@/content/lessons'; import { MISSIONS } from '@/content/missions'; import { CHALLENGES } from '@/content/challenges';
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const top = [['/', 1, 'weekly'], ['/path', 0.9, 'weekly'], ['/missions', 0.8, 'weekly'], ['/arena', 0.8, 'weekly'], ['/library', 0.7, 'monthly'], ['/internals', 0.7, 'monthly'], ['/lab', 0.6, 'monthly'], ['/audit', 0.4, 'monthly']] as const;
  return [...top.map(([p, priority, changeFrequency]) => ({ url: abs(p), lastModified: now, changeFrequency, priority })),
    ...LESSONS.map(l => ({ url: abs(`/learn/${l.id}`), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...MISSIONS.map(m => ({ url: abs(`/missions/${m.id}`), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...CHALLENGES.map(c => ({ url: abs(`/arena/${c.id}`), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.5 }))];
}
