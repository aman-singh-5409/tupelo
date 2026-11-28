import Link from 'next/link';
/** Server-rendered, crawlable version of a page. Shown while the interactive app hydrates, and to anything that does not run JavaScript. */
export function Crawl({ title, intro, groups }: { title: string; intro: string; groups: { heading: string; note?: string; items: { href: string; title: string; desc?: string }[] }[] }) {
  return <div className="max-w-4xl mx-auto px-5 sm:px-8 py-8">
    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1><p className="text-mute mt-2 max-w-2xl leading-relaxed">{intro}</p>
    {groups.map(g => <section key={g.heading} className="mt-8"><h2 className="text-base font-semibold border-b border-line pb-2">{g.heading}</h2>{g.note && <p className="text-sm text-mute mt-2">{g.note}</p>}
      <ul className="mt-2 divide-y divide-line/60">{g.items.map(it => <li key={it.href} className="py-2.5"><Link href={it.href} className="font-medium hover:underline">{it.title}</Link>{it.desc && <p className="text-sm text-mute mt-0.5">{it.desc}</p>}</li>)}</ul></section>)}
  </div>;
}
