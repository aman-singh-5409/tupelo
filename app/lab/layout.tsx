import type { Metadata } from 'next'; import { metaFor } from '@/lib/seo';
export const metadata: Metadata = metaFor({ title: 'SQL Playground in Your Browser', description: 'Run real PostgreSQL in your browser with a schema explorer, EXPLAIN ANALYZE plan view and query history. No install, no server.', path: '/lab' });
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
