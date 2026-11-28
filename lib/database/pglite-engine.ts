'use client';
import type { DbEngine, ResultSet, RunOutput, SchemaTable } from './engine';
import { splitSql } from './split';
import type { DatasetId } from '../types';
import { DATASETS, RESET_SQL } from '@/content/datasets';

let dbP: Promise<any> | null = null;
async function getDb() {
  if (!dbP) dbP = (async () => {
    const { PGlite } = await import('@electric-sql/pglite');
    const { btree_gist } = await import('@electric-sql/pglite/contrib/btree_gist');
    const { pg_trgm } = await import('@electric-sql/pglite/contrib/pg_trgm');
    const db = new PGlite({ extensions: { btree_gist, pg_trgm } });
    await db.waitReady;
    await db.exec('CREATE SCHEMA IF NOT EXISTS ext; CREATE EXTENSION IF NOT EXISTS btree_gist SCHEMA ext; CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA ext;');
    return db;
  })();
  return dbP;
}
const norm = (v: any): any => (v instanceof Date ? v.toISOString() : typeof v === 'bigint' ? Number(v) : v && typeof v === 'object' ? JSON.stringify(v) : v);

class PgliteEngine implements DbEngine {
  readonly kind = 'PGlite (PostgreSQL in WebAssembly, in-memory)';
  private cur: DatasetId | null = null;
  private loading: Promise<void> = Promise.resolve();
  current() { return this.cur; }
  load(dataset: DatasetId, force = false) {
    this.loading = this.loading.then(async () => {
      if (this.cur === dataset && !force) return;
      const db = await getDb();
      for (const q of RESET_SQL) await db.exec(q);
      await db.exec(DATASETS[dataset].sql);
      this.cur = dataset;
    });
    return this.loading;
  }
  async run(sql: string): Promise<RunOutput> {
    await this.loading;
    const db = await getDb();
    const results: ResultSet[] = []; const t0 = performance.now();
    for (const stmt of splitSql(sql)) {
      const t = performance.now();
      try {
        const res = await db.exec(stmt);
        const ms = performance.now() - t;
        for (const r of res) results.push({ sql: stmt, fields: r.fields.map((f: any) => f.name), rows: r.rows.map((row: any) => r.fields.map((f: any) => norm(row[f.name]))), rowCount: r.affectedRows || r.rows.length, command: stmt.trim().split(/\s+/)[0].toUpperCase(), ms });
      } catch (e: any) { return { results, error: String(e?.message ?? e), ms: performance.now() - t0 }; }
    }
    return { results, ms: performance.now() - t0 };
  }
  async schema(): Promise<SchemaTable[]> {
    await this.loading;
    const db = await getDb();
    const cols = (await db.query(`SELECT c.table_name t, c.column_name n, c.data_type ty, c.is_nullable='YES' nl,
      EXISTS(SELECT 1 FROM information_schema.key_column_usage k JOIN information_schema.table_constraints tc ON tc.constraint_name=k.constraint_name AND tc.table_schema=k.table_schema
        WHERE tc.constraint_type='PRIMARY KEY' AND k.table_name=c.table_name AND k.column_name=c.column_name AND k.table_schema='public') pk
      FROM information_schema.columns c JOIN information_schema.tables t ON t.table_name=c.table_name AND t.table_schema=c.table_schema
      WHERE c.table_schema='public' AND t.table_type='BASE TABLE' ORDER BY c.table_name, c.ordinal_position`)).rows;
    const out = new Map<string, SchemaTable>();
    for (const c of cols) {
      if (!out.has(c.t)) out.set(c.t, { name: c.t, columns: [], rows: 0 });
      out.get(c.t)!.columns.push({ name: c.n, type: c.ty, nullable: c.nl, pk: c.pk });
    }
    for (const t of out.values()) { try { t.rows = Number((await db.query(`SELECT count(*) c FROM "${t.name}"`)).rows[0].c); } catch {} }
    return [...out.values()];
  }
}
export const engine: DbEngine = new PgliteEngine();
