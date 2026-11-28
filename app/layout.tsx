import './globals.css'; import { GeistSans } from 'geist/font/sans'; import type { Metadata, Viewport } from 'next'; import { Shell } from '@/components/layout/Shell';
import { JsonLd } from '@/components/seo/JsonLd'; import { SITE, SITE_URL, abs } from '@/lib/seo';
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL), applicationName: SITE.name, title: { default: `${SITE.name} · ${SITE.tagline}`, template: `%s · ${SITE.name}` }, description: SITE.description, keywords: SITE.keywords, category: 'education',
  alternates: { canonical: '/' }, formatDetection: { telephone: false, email: false, address: false },
  openGraph: { type: 'website', siteName: SITE.name, title: `${SITE.name} · ${SITE.tagline}`, description: SITE.description, url: '/', locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: `${SITE.name} · ${SITE.tagline}`, description: SITE.description },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined },
};
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#0C0E10' }, { media: '(prefers-color-scheme: light)', color: '#F7F8F7' }], width: 'device-width', initialScale: 1, colorScheme: 'dark light' };
const ld = [
  { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, alternateName: `${SITE.name}: ${SITE.tagline}`, url: abs('/'), description: SITE.description, inLanguage: 'en' },
  { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: SITE.name, applicationCategory: 'EducationalApplication', operatingSystem: 'Any (web browser)', url: abs('/'), description: SITE.description, browserRequirements: 'Requires JavaScript and WebAssembly', teaches: 'PostgreSQL, SQL, database design, query optimization, transactions' },
];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning className={GeistSans.variable}><body><JsonLd data={ld} /><Shell>{children}</Shell></body></html>;
}
