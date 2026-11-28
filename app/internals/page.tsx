'use client';
import { Workflow } from 'lucide-react';
import { useState } from 'react'; import clsx from 'clsx';
import { VIZ, Viz } from '@/components/viz'; import { Page, Callout } from '@/components/ui/misc'; import { LESSONS } from '@/content/lessons'; import Link from 'next/link';
export default function Internals() { const [id, setId] = useState('mvcc-timeline'); const v = VIZ[id]; const related = LESSONS.filter(l => l.viz === id);
  return <Page title="Interactive Diagrams" icon={Workflow} sub="Interactive visual explanations. Some run against the real in-browser engine (marked live); others simulate documented behaviour.">
    <Callout tone="am" title="Simulation vs reality">Animations are pedagogical models of PostgreSQL behaviour. Only the EXPLAIN plan view runs real queries. Timings in this app come from WebAssembly in your browser, not a production server.</Callout>
    <div className="grid lg:grid-cols-[260px_1fr] gap-4 mt-4"><div className="flex lg:flex-col gap-1 overflow-x-auto">{Object.entries(VIZ).map(([k, x]) => <button key={k} onClick={() => setId(k)} className={clsx('text-left px-3 py-2 rounded-md border text-sm whitespace-nowrap lg:whitespace-normal', id === k ? 'border-em bg-em/10' : 'border-transparent hover:bg-s2')}><div>{x.title}{k === 'explain-tree' && <span className="chip ml-2 text-em">live</span>}</div><div className="text-[10px] text-mute">{x.area}</div></button>)}</div>
      <div key={id}><h2 className="font-medium">{v.title}</h2><p className="text-sm text-mute mb-3">{v.blurb}</p><Viz id={id} />{related.length > 0 && <div className="mt-3 text-sm">Used in: {related.map(l => <Link key={l.id} href={`/learn/${l.id}`} className="underline mr-2">{l.title}</Link>)}</div>}</div></div></Page>; }
