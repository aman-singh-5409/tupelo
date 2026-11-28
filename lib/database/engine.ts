// Abstraction over the SQL engine. UI code depends only on this interface,
// so a real PostgreSQL server backend can be swapped in later.
import type { DatasetId } from '../types';
export interface ResultSet { fields: string[]; rows: any[][]; rowCount: number; command: string; ms: number; sql: string }
export interface RunOutput { results: ResultSet[]; error?: string; ms: number }
export interface SchemaTable { name: string; columns: { name: string; type: string; nullable: boolean; pk: boolean }[]; rows: number }
export interface Runner { run(sql: string): Promise<RunOutput>; load(dataset: DatasetId, force?: boolean): Promise<void> }
export interface DbEngine extends Runner { readonly kind: string; schema(): Promise<SchemaTable[]>; current(): DatasetId | null }
