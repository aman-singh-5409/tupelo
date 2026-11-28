// Runs every lesson experiment, challenge reference solution and mission check against real PGlite.
import { PGlite } from '@electric-sql/pglite';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { DATASETS, RESET_SQL } from '../content/datasets';
import { LESSONS } from '../content/lessons';
import { CHALLENGES } from '../content/challenges';
import { MISSIONS } from '../content/missions';
import { INSIGHTS } from '../content/insights';
import { splitSql } from '../lib/database/split';
import { evalCheck, validateQuery } from '../lib/learning/validate';
import type { Runner } from '../lib/database/engine';

const LESSON_SOL: Record<string, string> = {
  constraints: 'CREATE TABLE pets(id int primary key, name text not null, age int check (age >= 0))',
  'btree-basics': 'CREATE INDEX ON orders(customer_id); ANALYZE orders',
  'composite-partial': 'CREATE INDEX ON orders(status, created_at DESC); ANALYZE orders',
  'acid-tx': 'BEGIN; UPDATE accounts SET balance=balance-50 WHERE id=3; UPDATE accounts SET balance=balance+50 WHERE id=4; COMMIT',
  'vacuum-bloat': "CREATE TABLE bloat_demo AS SELECT g AS id, repeat('x',50) AS pad FROM generate_series(1,20000) g; DELETE FROM bloat_demo WHERE id%10<>0; VACUUM FULL bloat_demo",
  'views-triggers': 'CREATE VIEW big_orders AS SELECT id, total FROM orders WHERE total >= 495',
  'idempotency-outbox': 'CREATE TABLE outbox(id bigserial primary key, topic text not null, payload jsonb not null, created_at timestamptz default now(), published_at timestamptz)',
};
(async () => {
  const db = new PGlite({ extensions: { btree_gist, pg_trgm } });
  await db.exec('CREATE SCHEMA ext; CREATE EXTENSION btree_gist SCHEMA ext; CREATE EXTENSION pg_trgm SCHEMA ext');
  let cur = '';
  const { norm } = { norm: (v: any): any => (v instanceof Date ? v.toISOString() : typeof v === 'bigint' ? Number(v) : v && typeof v === 'object' ? JSON.stringify(v) : v) };
  const r: Runner = {
    async load(ds, force) { if (cur === ds && !force) return; for (const q of RESET_SQL) await db.exec(q); await db.exec(DATASETS[ds].sql); cur = ds; },
    async run(sql) {
      const results: any[] = [];
      for (const s of splitSql(sql)) {
        try { for (const x of await db.exec(s)) results.push({ sql: s, fields: x.fields.map((f: any) => f.name), rows: x.rows.map((row: any) => x.fields.map((f: any) => norm(row[f.name]))), rowCount: x.affectedRows || x.rows.length, command: '', ms: 0 }); }
        catch (e: any) { return { results, error: e.message, ms: 0 }; }
      }
      return { results, ms: 0 };
    },
  };
  let fails = 0; const bad = (m: string) => { fails++; console.log('FAIL', m); };
  for (const l of LESSONS) {
    await r.load(l.dataset, true);
    const o = await r.run(l.experiment.sql); if (o.error && l.id !== 'constraints') bad(`lesson ${l.id} experiment: ${o.error}`);
    if (l.challenge) {
      if (l.challenge.solution) { const v = await validateQuery(r, l.dataset, l.challenge.solution, l.challenge.solution, l.challenge.ordered); if (!v.ok) bad(`lesson ${l.id} challenge self-check: ${v.msg}`); }
      if (l.challenge.checks) {
        await r.load(l.dataset, true);
        for (const c of l.challenge.checks) if (c.kind !== 'choice') { const v = await evalCheck(r, c); if (v.ok && l.id !== 'explain-reading') bad(`lesson ${l.id} check passes BEFORE solving: ${c.label}`); }
        const s = LESSON_SOL[l.id]; if (s) { const o2 = await r.run(s); if (o2.error) bad(`lesson ${l.id} sol: ${o2.error}`); }
        for (const c of l.challenge.checks) if (c.kind !== 'choice') { const v = await evalCheck(r, c); if (!v.ok) bad(`lesson ${l.id} check fails AFTER solution: ${v.msg}`); }
      }
    }
    for (const q of l.retention) if (q.sql) { const x = await r.run(q.sql); if (x.error) bad(`lesson ${l.id} quiz sql: ${x.error}`); }
  }
  for (const c of CHALLENGES) {
    await r.load(c.dataset, true);
    if (c.solution) { const o = await r.run(c.solution); if (o.error) bad(`challenge ${c.id}: ${o.error}`); else if (!o.results.at(-1)?.rows.length) bad(`challenge ${c.id}: empty result`); }
    if (c.checks) { await r.load(c.dataset, true); for (const k of c.checks) if (k.kind !== 'choice' && (await evalCheck(r, k)).ok) bad(`challenge ${c.id} passes before solving`); await r.run('CREATE INDEX ON orders(status, created_at DESC); ANALYZE orders'); for (const k of c.checks) if (k.kind !== 'choice' && !(await evalCheck(r, k)).ok) bad(`challenge ${c.id} fails after solution`); }
  }
  for (const m of MISSIONS) {
    await r.load(m.dataset, true); if (m.setup) { const o = await r.run(m.setup); if (o.error) bad(`mission ${m.id} setup: ${o.error}`); }
    const auto = m.checks.filter(c => c.kind !== 'choice');
    if (m.solution) {
      if ((await Promise.all(auto.map(c => evalCheck(r, c)))).every(v => v.ok)) bad(`mission ${m.id} already passes BEFORE solution`);
      const o = await r.run(m.solution); if (o.error) bad(`mission ${m.id} solution: ${o.error}`);
      for (const c of auto) { const v = await evalCheck(r, c); if (!v.ok) bad(`mission ${m.id} fails AFTER solution: ${v.msg}`); }
    }
  }
  console.log(`lessons=${LESSONS.length} challenges=${CHALLENGES.length} missions=${MISSIONS.length} insights=${INSIGHTS.length} failures=${fails}`);
  process.exit(fails ? 1 : 0);
})();
