import type { Check } from '@/lib/types';
// State-based validation for lesson challenges (outcome, not query text).
export const LESSON_CHECKS: Record<string, Check[]> = {
  constraints: [
    { kind: 'sql', label: 'Table pets exists with a primary key', sql: "SELECT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='pets'::regclass AND contype='p')" },
    { kind: 'sql', label: 'A CHECK constraint exists', sql: "SELECT EXISTS(SELECT 1 FROM pg_constraint WHERE conrelid='pets'::regclass AND contype='c')" },
    { kind: 'sql', label: 'name is NOT NULL', sql: "SELECT EXISTS(SELECT 1 FROM pg_attribute WHERE attrelid='pets'::regclass AND attname='name' AND attnotnull)" },
  ],
  'btree-basics': [{ kind: 'explain', label: 'customer_id lookup avoids a Seq Scan on orders', query: 'SELECT * FROM orders WHERE customer_id = 42', absent: 'Seq Scan on orders' }],
  'composite-partial': [
    { kind: 'explain', label: 'No Seq Scan on orders', query: "SELECT id FROM orders WHERE status = 'paid' ORDER BY created_at DESC LIMIT 20", absent: 'Seq Scan on orders' },
    { kind: 'explain', label: 'No separate Sort node', query: "SELECT id FROM orders WHERE status = 'paid' ORDER BY created_at DESC LIMIT 20", absent: 'Sort' },
  ],
  'explain-reading': [{ kind: 'choice', label: 'Which node?', quiz: { q: 'Plan for WHERE id = 5 on orders (id is the primary key)?', options: ['Seq Scan', 'Index Scan using the primary key index', 'Hash Join'], answer: 1, why: 'The primary key has a unique B-tree index; one row is fetched via it.' } }],
  'acid-tx': [
    { kind: 'sql', label: 'Account 3 lost exactly 50', sql: 'SELECT balance = 461 FROM accounts WHERE id = 3' },
    { kind: 'sql', label: 'Account 4 gained exactly 50', sql: 'SELECT balance = 698 FROM accounts WHERE id = 4' },
  ],
  'vacuum-bloat': [
    { kind: 'sql', label: '2,000 rows remain', sql: 'SELECT count(*) = 2000 FROM bloat_demo' },
    { kind: 'sql', label: 'File is below 500 KB', sql: "SELECT pg_relation_size('bloat_demo') < 500000" },
  ],
  'views-triggers': [
    { kind: 'sql', label: 'View big_orders exists', sql: "SELECT EXISTS(SELECT 1 FROM pg_views WHERE viewname='big_orders')" },
    { kind: 'sql', label: 'View returns only totals >= 495', sql: 'SELECT count(*) > 0 AND min(total) >= 495 FROM big_orders' },
  ],
  'idempotency-outbox': [
    { kind: 'sql', label: 'outbox has the required columns', sql: "SELECT count(*) = 5 FROM information_schema.columns WHERE table_name='outbox' AND column_name IN ('id','topic','payload','created_at','published_at')" },
    { kind: 'sql', label: 'payload is jsonb NOT NULL', sql: "SELECT EXISTS(SELECT 1 FROM pg_attribute WHERE attrelid='outbox'::regclass AND attname='payload' AND attnotnull AND atttypid='jsonb'::regtype)" },
  ],
};
