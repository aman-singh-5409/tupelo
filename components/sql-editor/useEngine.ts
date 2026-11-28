'use client';
import { useCallback, useEffect, useState } from 'react';
import { engine } from '@/lib/database/pglite-engine';
import type { DatasetId } from '@/lib/types';
import type { SchemaTable } from '@/lib/database/engine';
export function useEngine(dataset: DatasetId) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading'); const [err, setErr] = useState(''); const [schema, setSchema] = useState<SchemaTable[]>([]);
  const refresh = useCallback(async () => { try { setSchema(await engine.schema()); } catch {} }, []);
  const load = useCallback(async (force = false) => { setStatus('loading'); try { await engine.load(dataset, force); setStatus('ready'); await refresh(); } catch (e: any) { setErr(String(e?.message ?? e)); setStatus('error'); } }, [dataset, refresh]);
  useEffect(() => { load(false); }, [load]);
  return { status, err, schema, refresh, reset: () => load(true), engine };
}
