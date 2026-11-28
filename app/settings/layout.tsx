import type { Metadata } from 'next'; import { metaFor } from '@/lib/seo';
export const metadata: Metadata = metaFor({ title: 'Settings', description: 'Preferences and data controls.', path: '/settings', noindex: true });
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
