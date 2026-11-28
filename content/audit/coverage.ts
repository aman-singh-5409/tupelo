import toc from './pg-docs-toc.json';
export type Status = 'covered' | 'partial' | 'gap' | 'out-of-scope';
// number|status|lesson ids (comma)|note — judged against the actual lesson content in this repo.
const R = `1|partial|what-is-postgres|Architecture overview and catalog exploration; installation not covered.
2|covered|select-filter,joins,group-having|Tutorial SQL fully practised.
3|covered|views-triggers,acid-tx,window-functions,constraints|Views, FKs, transactions, windows, inheritance not covered.
4|partial|types-null,case-coalesce|Expressions and NULL; lexical structure and operator precedence not taught explicitly.
5|partial|constraints,normalization,rls-roles|Constraints, keys, privileges, RLS. Gap: partitioning, inheritance, generated-column depth, foreign tables.
6|covered|dml-returning,acid-tx|INSERT/UPDATE/DELETE/RETURNING/ON CONFLICT.
7|covered|select-filter,group-having,joins,ctes-recursive,window-functions,lateral-distinct-on|Core query features. Gap: GROUPING SETS/ROLLUP/CUBE, VALUES lists.
8|partial|types-null,jsonb,constraints|Gap: ranges (used in a mission only), arrays, network, geometric, enums, domains, bit strings.
9|partial|case-coalesce,jsonb,fts|Selected functions. Gap: regex, date/time functions, aggregates catalogue.
10|partial|case-coalesce|Casting only.
11|partial|btree-basics,composite-partial,fts|B-tree deeply; GIN touched. Gap: GiST, SP-GiST, BRIN, Hash, opclasses.
12|partial|fts|tsvector/tsquery/GIN/trigram basics. Gap: configurations, dictionaries, ranking tuning.
13|covered|mvcc,isolation-levels,locks-skip-locked|MVCC, isolation, row locks. Gap: table-lock modes matrix, advisory locks, deadlock hands-on.
14|covered|explain-reading,pagination,btree-basics,composite-partial|Planner use. Gap: extended statistics, join-order controls.
15|gap||Parallel query not yet covered.
16|gap||Installation not covered (planned: Operations).
17|out-of-scope||Building from source: contributor topic.
18|gap||Server setup/lifecycle (initdb, pg_ctl, shutdown modes) planned.
19|partial|replication-pooling,backups-pitr|pg_settings inspection only; tuning not covered.
20|gap||pg_hba.conf and authentication planned (Security).
21|partial|rls-roles|Roles and privileges basics.
22|gap||CREATE/DROP DATABASE, templates, tablespaces planned.
23|gap||Collation and locale planned.
24|partial|vacuum-bloat|VACUUM/bloat. Gap: ANALYZE scheduling, REINDEX, wraparound, log rotation.
25|partial|backups-pitr|Concepts and PITR simulation; cannot run pg_dump in the browser.
26|partial|replication-pooling|Concepts only; no hands-on.
27|partial|locks-skip-locked,replication-pooling|pg_locks/pg_stat_activity touched. Gap: pg_stat_statements, cumulative stats views.
28|partial|wal-checkpoint|WAL concept and LSN. Gap: configuration.
29|gap||Logical replication planned.
30|gap||JIT not covered.
31|out-of-scope||Regression tests: contributor topic.
32|out-of-scope||libpq C API: application-development lesson covers patterns, not C bindings.
33|gap||Large objects planned.
34|out-of-scope||ECPG embedded SQL.
35|partial|what-is-postgres|information_schema queries.
36|gap||Extending SQL (custom functions, operators, types) planned.
37|partial|views-triggers|Concepts; no hands-on trigger exercise yet.
38|gap||Event triggers planned.
39|gap||Rule system (rarely used; planned for completeness).
40|gap||Procedural languages overview planned.
41|gap||PL/pgSQL hands-on planned.
42|out-of-scope||PL/Tcl.
43|out-of-scope||PL/Perl.
44|out-of-scope||PL/Python.
45|out-of-scope||SPI is for C extension authors.
46|out-of-scope||Background workers (extension authors).
47|gap||Logical decoding planned.
48|out-of-scope||Replication progress tracking (extension authors).
49|out-of-scope||Archive modules (extension authors).
50|out-of-scope||OAuth validator modules (extension authors).
51|partial|what-is-postgres,query-pipeline|Overview via query pipeline visual.
52|partial|what-is-postgres|pg_catalog use. Gap: systematic tour.
53|partial|locks-skip-locked,replication-pooling|pg_locks, pg_stat_activity, pg_settings.
54|out-of-scope||Frontend/backend wire protocol.
55|out-of-scope||Coding conventions (contributors).
56|out-of-scope||Native language support (contributors).
57|out-of-scope||Writing PL handlers.
58|out-of-scope||Writing FDWs (FDW use is a gap under Extending).
59|out-of-scope||Table sampling methods.
60|out-of-scope||Custom scan providers.
61|gap||GEQO planner: planned in optimiser internals.
62|out-of-scope||Table AM interface.
63|out-of-scope||Index AM interface.
64|out-of-scope||WAL for extensions.
65|partial|btree-basics,fts|B-tree and GIN only.
66|partial|mvcc,vacuum-bloat|Tuple versions and bloat. Gap: page layout, TOAST, FSM/VM.
67|partial|mvcc,acid-tx|Transaction IDs via xmin. Gap: subtransactions, wraparound.
68|out-of-scope||Catalog declaration internals.
69|partial|explain-reading|Estimated vs actual rows. Gap: pg_stats, extended statistics.
70|out-of-scope||Backup manifest format.
A|partial|isolation-levels|SQLSTATE 40001/40P01/23505 mentioned.
B|gap||Date/time support: arithmetic covered only incidentally in challenges.
C|out-of-scope||Key words list.
D|partial|select-filter|Standard vs PostgreSQL-specific noted per lesson.
E|out-of-scope||Release notes (version caveats are noted per lesson).
F|partial|fts,jsonb|pg_trgm and btree_gist used. Gap: pg_stat_statements, postgres_fdw, hstore, pgcrypto.
G|partial|backups-pitr|pg_dump/pg_basebackup discussed, not runnable here.
H|out-of-scope||External projects.
I|out-of-scope||Source repository.
J|out-of-scope||Documentation toolchain.
K|gap||Limits appendix planned.
L|out-of-scope||Acronyms.
M|out-of-scope||Glossary.
N|out-of-scope||Colour support.
O|out-of-scope||Obsolete features.`;
const map = new Map(R.split('\n').map(l => { const [n, st, ls, ...note] = l.split('|'); return [n, { status: st as Status, lessons: ls ? ls.split(',') : [], note: note.join('|') }] as const; }));
export const AUDIT = (toc.chapters as { part: string; href: string; title: string }[]).map(c => {
  const num = c.title.split('.')[0]; const m = map.get(num);
  return { part: c.part, href: c.href, num, title: c.title.replace(/^\S+\.\s*/, ''), status: m?.status ?? ('gap' as Status), lessons: m?.lessons ?? [], note: m?.note ?? 'Not yet reviewed.' };
});
export const AUDIT_META = { source: toc.source, docVersion: (toc as any).docVersion as string, fetched: toc.fetched };
