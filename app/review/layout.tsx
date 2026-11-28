import type { Metadata } from 'next'; import { metaFor } from '@/lib/seo';
export const metadata: Metadata = metaFor({ title: 'Mastery Review', description: 'Spaced-repetition review of your PostgreSQL concepts.', path: '/review', noindex: true });
export default function Layout({ children }: { children: React.ReactNode }) { return children; }
