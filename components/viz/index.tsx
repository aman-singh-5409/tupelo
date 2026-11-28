'use client';
import type { ComponentType } from 'react';
import { QueryPipeline, NullLogic, JoinViz, RecursiveCte, WindowViz } from './basic';
import { BtreeSearch, ExplainTree, MvccTimeline, IsolationSim, LockViz, WalFlow, VacuumViz, PitrTimeline, PoolViz } from './advanced';
export const VIZ: Record<string, { title: string; blurb: string; C: ComponentType; area: string }> = {
  'query-pipeline': { title: 'Query execution order', blurb: 'Step through the logical order a SELECT is evaluated.', C: QueryPipeline, area: 'SQL' },
  'null-logic': { title: 'NULL and three-valued logic', blurb: 'Build expressions and see TRUE / FALSE / UNKNOWN.', C: NullLogic, area: 'SQL' },
  'join-viz': { title: 'JOIN types', blurb: 'Switch join type and watch the result rows change.', C: JoinViz, area: 'SQL' },
  'recursive-cte': { title: 'Recursive CTE', blurb: 'Watch a tree walked one level per iteration.', C: RecursiveCte, area: 'SQL' },
  'window-viz': { title: 'Window functions', blurb: 'Compare ROW_NUMBER, RANK, DENSE_RANK, running SUM and LAG.', C: WindowViz, area: 'SQL' },
  'btree-search': { title: 'B-tree index search', blurb: 'Follow a key down the tree and compare against a sequential scan.', C: BtreeSearch, area: 'Indexes' },
  'explain-tree': { title: 'Live EXPLAIN plan', blurb: 'Real EXPLAIN ANALYZE rendered as a tree, with an index you can add.', C: ExplainTree, area: 'Performance' },
  'mvcc-timeline': { title: 'MVCC row versions', blurb: 'xmin/xmax, snapshots and visibility over a transaction timeline.', C: MvccTimeline, area: 'Internals' },
  'isolation-sim': { title: 'Isolation level simulator', blurb: 'Two sessions, three isolation levels, one race.', C: IsolationSim, area: 'Concurrency' },
  'lock-viz': { title: 'Row locks and SKIP LOCKED', blurb: 'Create a lock conflict, then dissolve it with SKIP LOCKED.', C: LockViz, area: 'Concurrency' },
  'wal-flow': { title: 'Write-ahead logging', blurb: 'From UPDATE to durable commit to crash recovery.', C: WalFlow, area: 'Internals' },
  'vacuum-viz': { title: 'VACUUM and bloat', blurb: 'Dead tuples, free space, and why files rarely shrink.', C: VacuumViz, area: 'Internals' },
  'pitr-timeline': { title: 'Point-in-time recovery', blurb: 'Pick a recovery target on a timeline.', C: PitrTimeline, area: 'Operations' },
  'pool-viz': { title: 'Connection pooling', blurb: 'Clients, pool size and the throughput curve.', C: PoolViz, area: 'Scaling' },
};
export function Viz({ id }: { id: string }) { const v = VIZ[id]; if (!v) return null; return <v.C />; }
