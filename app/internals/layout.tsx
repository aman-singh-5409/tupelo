import type { Metadata } from 'next'; import { metaFor } from '@/lib/seo';
export const metadata: Metadata = metaFor({ title: 'PostgreSQL Internals Visualized', description: 'Interactive diagrams of B-trees, MVCC, WAL, VACUUM, locks and query plans, explaining how PostgreSQL actually behaves.', path: '/internals' });
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
