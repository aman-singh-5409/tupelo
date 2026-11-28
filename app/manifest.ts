import type { MetadataRoute } from 'next'; import { SITE } from '@/lib/seo';
export default function manifest(): MetadataRoute.Manifest {
  return { name: `${SITE.name}: ${SITE.tagline}`, short_name: SITE.name, description: SITE.description, start_url: '/', display: 'standalone', background_color: '#0C0E10', theme_color: '#0C0E10', categories: ['education', 'developer tools'], icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }] };
}
