import type { Runner } from '../database/engine';
import type { Check, DatasetId } from '../types';
export interface Verdict { ok: boolean; msg: string }
const WRITES = /\b(insert|update|delete|create|drop|alter|vacuum|truncate)\b/i;

export async function evalCheck(r: Runner, c: Check): Promise<Verdict> {
  if (c.kind === 'choice') return { ok: false, msg: 'Answer the question' };
  if (c.kind === 'sql') {
    const o = await r.run(c.sql);
    if (o.error) return { ok: false, msg: `${c.label}: ${o.error.split('\n')[0]}` };
    const v = o.results.at(-1)?.rows[0]?.[0];
    return { ok: v === true || v === 't' || v === 'true', msg: c.label };
  }
  const o = await r.run('EXPLAIN ' + c.query);
  if (o.error) return { ok: false, msg: `${c.label}: ${o.error.split('\n')[0]}` };
  const plan = o.results.at(-1)!.rows.map(x => x[0]).join('\n');
  if (c.absent && plan.includes(c.absent)) return { ok: false, msg: `${c.label} (plan still contains "${c.absent}")` };
  if (c.present && !plan.includes(c.present)) return { ok: false, msg: `${c.label} (plan lacks "${c.present}")` };
  return { ok: true, msg: c.label };
}

const lastRows = (o: { results: any[] }) => [...o.results].reverse().find(x => x.fields.length > 0);
const keyed = (rows: any[][], ordered: boolean) => { const k = rows.map(r => JSON.stringify(r.map(v => (typeof v === 'string' && /^-?\d+\.\d+$/.test(v) ? Number(v) : v)))); return ordered ? k : k.sort(); };

/** Validate by outcome: compare the learner's final result set to the reference solution's. */
export async function validateQuery(r: Runner, ds: DatasetId, learner: string, solution: string, ordered = false): Promise<Verdict> {
  const reset = WRITES.test(solution) || WRITES.test(learner);
  if (reset) await r.load(ds, true);
  const exp = await r.run(solution);
  if (exp.error) return { ok: false, msg: 'Reference solution failed: ' + exp.error };
  if (reset) await r.load(ds, true);
  const got = await r.run(learner);
  if (got.error) return { ok: false, msg: got.error.split('\n')[0] };
  const e = lastRows(exp), g = lastRows(got);
  if (!g) return { ok: false, msg: 'Your SQL did not return a result set.' };
  if (!e) return { ok: true, msg: 'Executed.' };
  if (e.fields.length !== g.fields.length) return { ok: false, msg: `Expected ${e.fields.length} column(s), got ${g.fields.length}.` };
  const ek = keyed(e.rows, ordered), gk = keyed(g.rows, ordered);
  if (ek.length !== gk.length) return { ok: false, msg: `Expected ${ek.length} row(s), got ${gk.length}.` };
  const bad = ek.findIndex((x, i) => x !== gk[i]);
  if (bad >= 0) return { ok: false, msg: ordered ? `Row ${bad + 1} differs (order matters here).` : `Row sets differ (first mismatch near row ${bad + 1}).` };
  return { ok: true, msg: `Matches the expected result (${gk.length} row${gk.length === 1 ? '' : 's'}).` };
}
