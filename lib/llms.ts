import { SITE, abs, clip, firstSentence } from './seo';
import { LESSONS } from '@/content/lessons'; import { DOMAINS } from '@/content/curriculum'; import { MISSIONS } from '@/content/missions'; import { CHALLENGES } from '@/content/challenges'; import { INSIGHTS } from '@/content/insights'; import { REFS } from '@/content/references';
const ABOUT = `${SITE.description}\n\nHow it works: lessons combine a real-world problem, an interactive visualization, runnable SQL experiments, a challenge and retention questions. SQL runs on PGlite (PostgreSQL compiled to WebAssembly) in the learner's browser, so results are real PostgreSQL output. Concurrency and replication visuals are labelled simulations. Progress is stored locally in the browser; there are no accounts.`;
const lessonsByDomain = () => DOMAINS.map(d => ({ d, ls: LESSONS.filter(l => l.domain === d.id) })).filter(x => x.ls.length);
/** /llms.txt: index following the llmstxt.org format. Generated from the same content the site renders, so it cannot drift. */
export function llmsTxt() {
  const L: string[] = [`# ${SITE.name}`, '', `> ${SITE.tagline}. Learn PostgreSQL through lessons, real SQL, visualizations and engineering missions.`, '', ABOUT, '', '## Lessons'];
  for (const { d, ls } of lessonsByDomain()) { L.push('', `### ${d.title}`, ...ls.map(l => `- [${l.title}](${abs(`/learn/${l.id}`)}): ${clip(l.objectives[0] ?? l.situation, 140)}`)); }
  L.push('', '## Practice', ...MISSIONS.map(m => `- [${m.title}](${abs(`/missions/${m.id}`)}): ${clip(firstSentence(m.story), 140)}`), ...CHALLENGES.map(c => `- [${c.title}](${abs(`/arena/${c.id}`)}): SQL practice, ${c.topic} (${c.difficulty})`));
  L.push('', '## Reference', `- [Insights & Reference](${abs('/library')}): ${INSIGHTS.length} engineering insights and ${REFS.length} reference entries`, `- [Learning roadmap](${abs('/path')}): prerequisite-ordered curriculum`, `- [Interactive diagrams](${abs('/internals')}): B-tree, MVCC, WAL, locks, query plans`, `- [Curriculum audit](${abs('/audit')}): honest coverage against the official PostgreSQL documentation`);
  L.push('', '## Optional', `- [Full content for LLMs](${abs('/llms-full.txt')}): all lesson text, insights and reference in one Markdown file`, `- [Sitemap](${abs('/sitemap.xml')})`);
  return L.join('\n') + '\n';
}
/** /llms-full.txt: the substantive text in one file. Challenge solutions are intentionally omitted. */
export function llmsFull() {
  const L: string[] = [`# ${SITE.name}: full content`, '', `> ${SITE.tagline}`, '', ABOUT, ''];
  for (const { d, ls } of lessonsByDomain()) {
    L.push(`## ${d.title}`, d.blurb, '');
    for (const l of ls) L.push(`### ${l.title}`, `URL: ${abs(`/learn/${l.id}`)}`, `Level: ${l.difficulty} · ${l.mins} min · ${l.version}`, '', `**Situation.** ${l.situation}`, '', `**Intuition.** ${l.intuition}`, '', '**Objectives.**', ...l.objectives.map(o => `- ${o}`), '', `**Experiment.** ${l.experiment.note}`, '```sql', l.experiment.sql.trim(), '```', '', `**What happened.** ${l.reveal}`, '', `**${l.insight.title}.** ${l.insight.body}`, '');
  }
  L.push('## Engineering missions', '');
  for (const m of MISSIONS) L.push(`### ${m.title}`, `URL: ${abs(`/missions/${m.id}`)} · ${m.category} · ${m.difficulty}`, '', m.story, '', `**Debrief.** ${m.debrief}`, '');
  L.push('## Engineering insights', '');
  for (const i of INSIGHTS) L.push(`### ${i.title}`, `**Why it matters.** ${i.why}`, `**Pitfall.** ${i.pitfall}`, `**Avoid it.** ${i.avoid}`, '');
  L.push('## Reference', '');
  for (const r of REFS) L.push(`### ${r.title}`, r.def, '', '```sql', r.syntax.trim(), '```', `**Common mistakes.** ${r.mistakes}`, '');
  return L.join('\n');
}
