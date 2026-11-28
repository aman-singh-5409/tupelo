'use client';
import { TerminalSquare } from 'lucide-react';
import { useState } from 'react'; import Link from 'next/link';
import { Hydrated, Page } from '@/components/ui/misc'; import { SqlWorkspace } from '@/components/sql-editor/SqlWorkspace'; import { DATASETS } from '@/content/datasets'; import { LESSONS } from '@/content/lessons'; import { DOMAINS } from '@/content/curriculum'; import { LessonRow } from '@/components/ui/lists';
import type { DatasetId } from '@/lib/types'; import clsx from 'clsx';
const START: Record<DatasetId, string> = { ecommerce: 'SELECT c.country, count(*) AS orders, sum(o.total) AS revenue\nFROM orders o JOIN customers c ON c.id = o.customer_id\nGROUP BY c.country ORDER BY revenue DESC;', saas: "SELECT o.plan, count(*) FROM users u JOIN organizations o ON o.id = u.org_id GROUP BY 1;", banking: 'SELECT * FROM accounts ORDER BY balance DESC LIMIT 10;', logistics: 'SELECT origin, destination, count(*) FROM shipments GROUP BY 1,2 ORDER BY 3 DESC LIMIT 10;', social: 'SELECT u.handle, count(*) AS posts FROM posts p JOIN users u ON u.id = p.user_id GROUP BY 1 ORDER BY 2 DESC LIMIT 10;', hotel: 'SELECT r.kind, count(*) AS bookings FROM bookings b JOIN rooms r ON r.id = b.room_id GROUP BY 1;' };
export default function Lab() {
  const [tab, setTab] = useState<'play' | 'guided'>('play'); const [ds, setDs] = useState<DatasetId>('ecommerce'); const [sql, setSql] = useState(START.ecommerce);
  return <Hydrated><Page title="Playground" icon={TerminalSquare} sub="Real PostgreSQL running in your browser (PGlite, WebAssembly). Explore freely, or follow a guided scenario.">
    <div className="flex gap-1 mb-4">{[['play', 'Playground'], ['guided', 'Guided Sandbox']].map(([k, n]) => <button key={k} className={clsx('btn', tab === k && 'border-em text-em')} onClick={() => setTab(k as any)}>{n}</button>)}</div>
    {tab === 'play' && <div className="space-y-3"><p className="text-sm text-mute">{DATASETS[ds].blurb} Changes persist in this session until you reset or switch dataset. Press ⌘/Ctrl+Enter to run.</p><SqlWorkspace dataset={ds} sql={sql} setSql={setSql} height={280} switchDataset={d => { setDs(d); setSql(START[d]); }} /></div>}
    {tab === 'guided' && <div className="space-y-4">{DOMAINS.map(d => { const ls = LESSONS.filter(l => l.domain === d.id); return ls.length ? <div key={d.id} className="card p-3"><div className="text-sm font-medium px-3 pb-1">{d.title}</div>{ls.map(l => <LessonRow key={l.id} id={l.id} />)}</div> : null; })}</div>}
  </Page></Hydrated>;
}
