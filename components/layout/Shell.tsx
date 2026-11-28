'use client';
import Link from 'next/link'; import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LayoutDashboard, Route, Siren, SquareTerminal, Workflow, ClipboardCheck, Swords, BrainCircuit, BookOpen, ChartNoAxesCombined, Settings, Search, Flame, Bell, ChevronsLeft, ChevronsRight, Sun, Moon, Menu, X } from 'lucide-react';
import clsx from 'clsx';
import { useProgress } from '@/stores/progress';
import { LogoMark, Wordmark } from '@/components/ui/Logo';
import { levelOf, streak, dueReviews } from '@/lib/learning/selectors';
import { search } from '@/lib/search';

type Item = { href: string; label: string; icon: any; match: string[] };
const SECTIONS: { title: string; items: Item[] }[] = [
  { title: 'Overview', items: [{ href: '/', label: 'Home', icon: LayoutDashboard, match: ['/'] }, { href: '/progress', label: 'Progress & Analytics', icon: ChartNoAxesCombined, match: ['/progress'] }] },
  { title: 'Learn', items: [{ href: '/path', label: 'Learning Roadmap', icon: Route, match: ['/path', '/learn'] }, { href: '/internals', label: 'Interactive Diagrams', icon: Workflow, match: ['/internals'] }] },
  { title: 'Practice', items: [{ href: '/missions', label: 'Engineering Missions', icon: Siren, match: ['/missions'] }, { href: '/arena', label: 'SQL Arena', icon: Swords, match: ['/arena'] }, { href: '/lab', label: 'Playground', icon: SquareTerminal, match: ['/lab'] }] },
  { title: 'Retain', items: [{ href: '/review', label: 'Mastery Review', icon: BrainCircuit, match: ['/review'] }] },
  { title: 'Reference', items: [{ href: '/library', label: 'Insights & Reference', icon: BookOpen, match: ['/library'] }, { href: '/audit', label: 'Curriculum Audit', icon: ClipboardCheck, match: ['/audit'] }] },
  { title: 'Account', items: [{ href: '/settings', label: 'Settings', icon: Settings, match: ['/settings'] }] },
];
/** Theme zones by route. Tactical Command ~40% of surfaces, Obsidian HUD ~30%, Digital Sandbox ~30%. */
const ZONES: Record<'tactical' | 'sandbox' | 'leet', string[]> = {
  tactical: ['/', '/path', '/review'],                                   // command, planning, retention
  leet: ['/missions', '/arena'],                                         // problem-solving, LeetCode-style
  sandbox: ['/learn', '/lab', '/internals'],                            // experiment, visualize, play
};
const zoneOf = (p: string) => (Object.keys(ZONES) as (keyof typeof ZONES)[]).find(z => ZONES[z].some(x => (x === '/' ? p === '/' : p === x || p.startsWith(x + '/')))) ?? 'hud'; // hud: progress, library, audit, settings
const ALL = SECTIONS.flatMap(x => x.items);
const inGroup = (path: string, m: string[]) => m.some(x => (x === '/' ? path === '/' : path === x || path.startsWith(x + '/')));

export function Shell({ children }: { children: ReactNode }) {
  const [mac, setMac] = useState(true); useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  const path = usePathname(); const router = useRouter();
  const s = useProgress(); const [open, setOpen] = useState(false); const [mob, setMob] = useState(false);
  const collapsed = s.settings.collapsed;
  useEffect(() => { document.documentElement.dataset.theme = s.settings.theme; }, [s.settings.theme]);
  useEffect(() => { setMob(false); }, [path]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o); } if (e.key === 'Escape') setOpen(false); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  useEffect(() => { let last = Date.now(); const bump = () => { last = Date.now(); }; ['keydown', 'pointerdown', 'scroll'].forEach(e => window.addEventListener(e, bump, { passive: true }));
    const t = setInterval(() => { if (!document.hidden && Date.now() - last < 60000) useProgress.getState().addMinutes(0.25); }, 15000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!s.toast) return; const t = setTimeout(() => s.dismissToast(), 4500); return () => clearTimeout(t); }, [s.toast]);
  const { lv } = s.hydrated ? levelOf(s) : { lv: { n: 1, name: 'Database Explorer' } };
  const due = s.hydrated ? dueReviews(s).length : 0; const cur = ALL.find(n => inGroup(path, n.match));
  const sidebar = (
    <nav className={clsx('flex flex-col py-4', collapsed && !mob ? 'px-3 gap-3 items-center' : 'px-3 gap-5')} aria-label="Main">
      {SECTIONS.map(sec => <div key={sec.title} role="group" aria-label={sec.title} className={clsx(collapsed && !mob && 'flex flex-col items-center gap-1 w-full')}>
        {(!collapsed || mob) ? <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-mute/70">{sec.title}</div> : <div className="w-8 mx-auto mb-2 border-t border-line" />}
        {sec.items.map(n => { const on = cur?.href === n.href; return <Link key={n.href} href={n.href} title={n.label} aria-current={on ? 'page' : undefined} className={clsx(clsx('relative flex items-center rounded-lg text-sm transition', collapsed && !mob ? 'justify-center w-11 h-11' : 'gap-3 px-3 py-2'), on ? 'bg-s2 text-fg font-medium ring-1 ring-inset ring-line' : 'text-mute hover:text-fg hover:bg-s2/50')}>
          <n.icon size={18} strokeWidth={1.75} className={clsx('shrink-0', on && 'text-em')} />{(!collapsed || mob) && <span className="truncate">{n.label}</span>}{n.href === '/review' && due > 0 && (!collapsed || mob) && <span className="ml-auto chip text-am">{due}</span>}</Link>; })}
      </div>)}
    </nav>);
  return (
    <div className="min-h-screen flex">
      <aside className={clsx('hidden md:flex flex-col border-r border-line bg-s1 sticky top-0 h-screen transition-all', collapsed ? 'w-[68px]' : 'w-64')}>
        <div className={clsx('h-14 flex items-center border-b border-line shrink-0', collapsed ? 'justify-center' : 'gap-2.5 px-4')}><Link href="/" aria-label="Tupelo home" className="flex items-center gap-2.5"><LogoMark size={30} />{!collapsed && <Wordmark />}</Link></div>
        <div className="flex-1 overflow-y-auto">{sidebar}</div>
        <div className={clsx('border-t border-line p-3 space-y-2 shrink-0', collapsed && 'flex flex-col items-center')}>
          {!collapsed && s.hydrated && <Link href="/progress" className="flex items-center gap-3 p-2.5 rounded-lg bg-s2/60 hover:bg-s2 transition"><span className="w-8 h-8 rounded-full bg-em/15 text-em grid place-items-center text-sm font-bold shrink-0">{lv.n}</span><span className="min-w-0"><span className="block text-sm font-medium truncate">{lv.name}</span><span className="block text-xs text-mute">{s.xp} XP</span></span></Link>}
          <button title={collapsed ? 'Expand sidebar' : undefined} className={clsx('rounded-lg text-mute hover:text-fg hover:bg-s2/60 flex items-center justify-center gap-2 text-xs transition', collapsed ? 'w-11 h-11' : 'w-full p-2')} onClick={() => s.setSettings({ collapsed: !collapsed })} aria-label="Toggle sidebar">{collapsed ? <ChevronsRight size={16} /> : <><ChevronsLeft size={16} />Collapse sidebar</>}</button>
        </div>
      </aside>
      {mob && <div className="fixed inset-0 z-40 md:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setMob(false)} /><aside className="absolute left-0 top-0 h-full w-64 bg-s1 border-r border-line">{sidebar}</aside></div>}
      <div className="flex-1 min-w-0 flex flex-col">
        <header data-zone={zoneOf(path)} className="h-14 border-b border-line bg-bg/85 backdrop-blur sticky top-0 z-30 flex items-center gap-4 px-4 sm:px-6">
          <button className="md:hidden p-1.5 -ml-1 text-mute hover:text-fg" onClick={() => setMob(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="hidden sm:flex items-center gap-2 min-w-[11rem] font-medium text-sm">{cur && <cur.icon size={16} style={{ color: 'rgb(var(--acc-top))' }} />}<span className="truncate">{cur?.label ?? 'Tupelo'}</span></div>
          <button onClick={() => setOpen(true)} className="flex-1 max-w-xl mx-auto flex items-center gap-2.5 h-9 px-3 rounded-lg border border-line bg-s1 text-sm text-mute hover:border-mute/60 transition"><Search size={15} /><span className="truncate">Search lessons, missions, concepts…</span><span className="ml-auto flex items-center gap-1" aria-hidden><Key>{mac ? '⌘' : 'Ctrl'}</Key><Key>K</Key></span></button>
          <div className="flex items-center gap-1.5 sm:min-w-[11rem] justify-end">
            <Link href="/progress" className="hidden lg:flex items-center gap-2 h-9 pl-2.5 pr-3 rounded-lg border border-line bg-s1 hover:border-mute/60 transition text-xs" title={`Level ${lv.n}: ${lv.name}`}><span className="w-5 h-5 rounded-full bg-em/15 text-em grid place-items-center text-[10px] font-bold">{lv.n}</span><span className="max-w-[9rem] truncate">{lv.name}</span><span className="text-mute">· {s.hydrated ? s.xp : 0} XP</span></Link>
            <Link href="/progress" className="flex items-center gap-1.5 h-9 px-2.5 rounded-lg text-sm text-am hover:bg-s2 transition" title="Daily streak"><Flame size={16} />{s.hydrated ? streak(s) : 0}</Link>
            <Link href="/review" className="relative grid place-items-center w-9 h-9 rounded-lg text-mute hover:text-fg hover:bg-s2 transition" aria-label={`${due} reviews due`} title={`${due} reviews due`}><Bell size={17} />{due > 0 && <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-am text-bg text-[10px] font-bold grid place-items-center">{due}</span>}</Link>
            <button className="grid place-items-center w-9 h-9 rounded-lg text-mute hover:text-fg hover:bg-s2 transition" onClick={() => s.setSettings({ theme: s.settings.theme === 'dark' ? 'light' : 'dark' })} aria-label="Toggle theme" title="Toggle theme">{s.settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          </div>
        </header>
        <main data-zone={zoneOf(path)} className="flex-1 min-w-0 zone-surface">{children}</main>
      </div>
      {open && <Palette onClose={() => setOpen(false)} go={h => { setOpen(false); router.push(h); }} />}
      {s.toast && <div className="fixed bottom-4 right-4 z-50 card px-4 py-3 text-sm border-em/50 shadow-xl max-w-xs flex gap-3"><span>{s.toast.msg}</span><button onClick={s.dismissToast} aria-label="Dismiss"><X size={14} /></button></div>}
    </div>);
}
const Key = ({ children }: { children: ReactNode }) => <kbd className="min-w-[22px] h-[22px] px-1.5 grid place-items-center rounded-md border border-line border-b-2 bg-s2 text-[12px] leading-none font-sans font-medium text-fg/80">{children}</kbd>;
function Palette({ onClose, go }: { onClose: () => void; go: (h: string) => void }) {
  const [q, setQ] = useState(''); const [i, setI] = useState(0); const ref = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => search(q), [q]); useEffect(() => ref.current?.focus(), []); useEffect(() => setI(0), [q]);
  return <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4" role="dialog" aria-label="Search"><div className="absolute inset-0 bg-black/60" onClick={onClose} />
    <div className="relative card w-full max-w-xl overflow-hidden shadow-2xl">
      <input ref={ref} value={q} onChange={e => setQ(e.target.value)} placeholder="Search lessons, SQL concepts, missions, insights…" className="w-full bg-transparent px-4 py-3 text-sm outline-none border-b border-line"
        onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(hits.length - 1, x + 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(0, x - 1)); } if (e.key === 'Enter' && hits[i]) go(hits[i].href); }} />
      <div className="max-h-80 overflow-y-auto">{!q && <div className="p-4 text-sm text-mute">Try “index”, “mvcc”, “window”, “vacuum”…</div>}{q && !hits.length && <div className="p-4 text-sm text-mute">No results for “{q}”.</div>}
        {hits.map((h, k) => <button key={h.href + h.title} onClick={() => go(h.href)} onMouseEnter={() => setI(k)} className={clsx('w-full text-left px-4 py-2 flex items-center gap-3 text-sm', k === i && 'bg-s2')}><span className="chip w-20 justify-center shrink-0">{h.kind}</span><span className="truncate">{h.title}</span><span className="ml-auto text-xs text-mute truncate max-w-[30%]">{h.sub}</span></button>)}</div>
    </div></div>;
}
