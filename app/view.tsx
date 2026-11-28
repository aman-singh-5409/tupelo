'use client';
import Link from 'next/link';
import { ArrowRight, Flame, Clock, Siren, Route, Zap } from 'lucide-react';
import clsx from 'clsx';
import { useProgress } from '@/stores/progress';
import { Hydrated, Bar } from '@/components/ui/misc';
import { DOMAINS } from '@/content/curriculum'; import { LESSON_BY_ID, LESSONS } from '@/content/lessons'; import { MISSIONS } from '@/content/missions'; import { ACHIEVEMENTS } from '@/lib/learning/achievements';
import { levelOf, nextLesson, dueReviews, weakConcepts, domainMastery, overallMastery, streak, upcomingReviews } from '@/lib/learning/selectors';
import { dateKey, DAY, effectiveScore } from '@/lib/learning/mastery';

const sentence = (t: string) => t.split('\n')[0].split(/(?<=[.:])\s/)[0];
const Ring = ({ v, size = 36, children }: { v: number; size?: number; children?: React.ReactNode }) => { const r = (size - 5) / 2, c = 2 * Math.PI * r; return <div className="relative shrink-0" style={{ width: size, height: size }}><svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--s2))" strokeWidth="3" /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--em))" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, v) / 100)} style={{ transition: 'stroke-dashoffset var(--dur-3) var(--ease)' }} /></svg><div className="absolute inset-0 grid place-items-center text-[11px] font-semibold">{children}</div></div>; };
const Section = ({ title, aside, children, panel = true }: { title: string; aside?: React.ReactNode; children: React.ReactNode; panel?: boolean }) => <section className={panel ? 'card p-4 min-h-[148px]' : ''}><div className="flex items-baseline justify-between pb-2 border-b border-line"><h2 className="label">{title}</h2>{aside}</div>{children}</section>;
const Row = ({ href, title, meta, tone }: { href: string; title: string; meta?: React.ReactNode; tone?: string }) => <Link href={href} className="flex items-center gap-3 py-2.5 border-b border-line/60 hover:bg-s1/70 -mx-2 px-2 rounded transition-colors group"><span className="text-sm flex-1 truncate">{title}</span>{meta && <span className={clsx('text-xs', tone ?? 'text-mute')}>{meta}</span>}<ArrowRight size={13} className="text-mute opacity-0 group-hover:opacity-100 transition-opacity" /></Link>;

function Dash() {
  const s = useProgress(); const { lv, next, blocker } = levelOf(s); const nl = nextLesson(s); const due = dueReviews(s); const weak = weakConcepts(s); const up = upcomingReviews(s);
  const mission = MISSIONS.find(m => !s.missions[m.id]?.solved && m.concepts.every(c => !c || s.lessons[c]?.done)) ?? MISSIONS.find(m => !s.missions[m.id]?.solved);
  const days = Array.from({ length: 28 }, (_, i) => { const k = dateKey(Date.now() - (27 - i) * DAY); return { k, xp: s.days[k]?.xp ?? 0 }; });
  const today = s.days[dateKey()]?.xp ?? 0; const goal = s.settings.dailyGoal; const first = Object.keys(s.lessons).length === 0;
  const recent = Object.entries(s.lessons).filter(([, v]) => v.done).sort((a, b) => (b[1].at ?? 0) - (a[1].at ?? 0)).slice(0, 4).map(([id]) => id);
  const ach = Object.entries(s.achievements).sort((a, b) => b[1] - a[1])[0];
  const lvPct = next ? Math.min(100, ((s.xp - lv.xp) / (next.xp - lv.xp)) * 100) : 100;
  const focusIsMission = !first && !nl && !!mission;
  return <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 space-y-8 rise">
    {/* status strip: one slim surface, not four KPI cards */}
    <div className="rounded-lg border border-line bg-s1 grid grid-cols-2 md:grid-cols-4 divide-x divide-line">
      <div className="flex items-center gap-3 px-4 py-3"><Ring v={lvPct}>{lv.n}</Ring><div className="min-w-0"><div className="text-sm font-medium truncate">{lv.name}</div><div className="text-xs text-mute tabular-nums">{s.xp} XP{next && ` · ${Math.max(0, next.xp - s.xp)} to L${next.n}`}</div></div></div>
      <div className="flex items-center gap-3 px-4 py-3"><Flame size={18} className="text-am" /><div><div className="text-sm font-medium tabular-nums">{streak(s)} day streak</div><div className="text-xs text-mute">{streak(s) ? 'Learn today to extend it' : 'Learn today to begin'}</div></div></div>
      <div className="flex items-center gap-3 px-4 py-3 border-t md:border-t-0"><Ring v={overallMastery(s)}>{''}</Ring><div><div className="text-sm font-medium tabular-nums">{overallMastery(s)}% mastery</div><div className="text-xs text-mute">{LESSONS.filter(l => s.lessons[l.id]?.done).length}/{LESSONS.length} lessons</div></div></div>
      <div className="px-4 py-3 border-t md:border-t-0"><div className="flex items-center gap-1.5 text-xs text-mute"><Zap size={12} className="text-em" />Today<span className="ml-auto tabular-nums text-fg">{today}/{goal} XP</span></div><div className="mt-2"><Bar v={(today / goal) * 100} h="h-1" /></div></div>
    </div>

    <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10">
      <div className="space-y-9">
        {/* focal point */}
        <section className="relative pl-5 border-l-2 border-em">
          <div className="label text-em">{due.length >= 3 ? 'Retain what you learned' : focusIsMission ? 'Next mission' : first ? 'Start here' : 'Next up'}</div>
          {due.length >= 3 ? <><h1 className="text-2xl font-semibold tracking-tight mt-2">Review {due.length} concepts before they fade</h1><p className="text-mute mt-2 max-w-xl">Short, mixed practice protects the mastery you have already earned.</p><Link href="/review" className="btn btn-p mt-5">Start review <ArrowRight size={14} /></Link></>
            : nl ? <><h1 className="text-2xl font-semibold tracking-tight mt-2">{nl.title}</h1><div className="flex items-center gap-3 mt-2 text-xs text-mute"><span>{DOMAINS.find(d => d.id === nl.domain)?.title}</span><span className="flex items-center gap-1"><Clock size={12} />{nl.mins} min</span><span className="text-em">+{nl.xp} XP</span></div>
              <p className="text-mute mt-4 max-w-2xl leading-relaxed">{nl.situation}</p><div className="flex gap-2 mt-5"><Link href={`/learn/${nl.id}`} className="btn btn-p">{s.mastery[nl.id] ? 'Continue' : 'Start lesson'} <ArrowRight size={14} /></Link><Link href="/path" className="btn"><Route size={14} />Roadmap</Link></div></>
            : mission ? <><h1 className="text-2xl font-semibold tracking-tight mt-2">{mission.title}</h1><p className="text-mute mt-3 max-w-2xl leading-relaxed">{sentence(mission.story)}</p><Link href={`/missions/${mission.id}`} className="btn btn-p mt-5">Open incident <ArrowRight size={14} /></Link></> : <h1 className="text-2xl font-semibold mt-2">Everything is complete. Revisit weak concepts in Review.</h1>}
          {!focusIsMission && mission && <Link href={`/missions/${mission.id}`} className="mt-6 flex items-center gap-3 text-sm group w-fit"><Siren size={14} className="text-am" /><span className="text-mute">Then try the mission</span><span className="font-medium group-hover:text-am">{mission.title}</span><span className="text-xs text-mute">+{mission.xp} XP</span></Link>}
        </section>

        <div className="grid md:grid-cols-2 gap-5">
          <Section title={`Review queue · ${due.length} due`} aside={<Link href="/review" className="text-xs text-mute hover:text-fg">Open</Link>}>
            {due.length ? due.slice(0, 4).map(id => <Row key={id} href="/review" title={LESSON_BY_ID[id].title} meta="due" tone="text-am" />) : <p className="text-sm text-mute py-3">{up[0] ? `Nothing due. Next review ${new Date(up[0].due).toLocaleDateString()}.` : 'Complete a lesson to start your review schedule.'}</p>}</Section>
          <Section title="Needs reinforcement">{weak.length ? weak.slice(0, 4).map(id => <Row key={id} href={`/learn/${id}`} title={LESSON_BY_ID[id]?.title} meta={`${effectiveScore(s.mastery[id])}%`} tone="text-am" />) : <p className="text-sm text-mute py-3">Nothing flagged. Weak spots appear after mistakes or overdue reviews.</p>}</Section>
          <Section title="Recently explored">{recent.length ? recent.map(id => <Row key={id} href={`/learn/${id}`} title={LESSON_BY_ID[id].title} meta={`${effectiveScore(s.mastery[id])}%`} />) : <p className="text-sm text-mute py-3">Lessons you finish show up here.</p>}</Section>
          <Section title="Next level">{next ? <div className="py-3"><div className="flex justify-between text-sm"><span>L{next.n} · {next.name}</span><span className="text-mute tabular-nums">{s.xp}/{next.xp}</span></div><div className="mt-2"><Bar v={lvPct} h="h-1" /></div>{blocker.length > 0 && <p className="text-xs text-am mt-2">Also needs 30% mastery in {blocker.map(b => DOMAINS.find(d => d.id === b)?.title).join(', ')}.</p>}{ach && <p className="text-xs text-mute mt-3">Latest achievement: <span className="text-em">{ACHIEVEMENTS.find(a => a.id === ach[0])?.title}</span></p>}</div> : <p className="text-sm text-mute py-3">Top level reached.</p>}</Section>
        </div>
      </div>

      <aside className="space-y-8">
        <Section panel={false} title="Mastery by domain" aside={<Link href="/path" className="text-xs text-mute hover:text-fg">Roadmap</Link>}>
          <ul className="pt-1">{DOMAINS.map(d => { const m = domainMastery(s, d.id); return <li key={d.id}><Link href={`/path?d=${d.id}`} className="flex items-center gap-3 py-1.5 group"><span className="text-[13px] flex-1 truncate text-fg/85 group-hover:text-fg">{d.title}</span><span className="w-16"><Bar v={m} h="h-1" color={m >= 60 ? 'bg-em' : 'bg-vi'} /></span><span className="text-xs text-mute w-8 text-right tabular-nums">{m}%</span></Link></li>; })}</ul></Section>
        <Section panel={false} title="Activity · 28 days"><div className="grid gap-[3px] pt-3" style={{ gridTemplateColumns: 'repeat(14,1fr)' }}>{days.map(d => <div key={d.k} title={`${d.k}: ${d.xp} XP`} className="aspect-square rounded-sm" style={{ background: d.xp ? `rgb(var(--em) / ${Math.min(1, 0.3 + d.xp / 150)})` : 'rgb(var(--s2))' }} />)}</div></Section>
      </aside>
    </div>
  </div>;
}
export default function Home() { return <Hydrated><Dash /></Hydrated>; }
