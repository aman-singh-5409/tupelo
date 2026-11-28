import type { Metadata } from 'next'; import { metaFor } from '@/lib/seo';
export const metadata: Metadata = metaFor({ title: 'Progress & Analytics', description: 'Your mastery, retention and activity.', path: '/progress', noindex: true });
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
