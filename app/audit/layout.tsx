import type { Metadata } from 'next'; import { metaFor } from '@/lib/seo';
export const metadata: Metadata = metaFor({ title: 'Curriculum Audit', description: 'An honest audit of this curriculum against the official PostgreSQL documentation', path: '/audit' });
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
