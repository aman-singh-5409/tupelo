'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
export function useSteps(n: number, ms = 1400) {
  const [i, setI] = useState(0); const [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const t = setInterval(() => setI(x => { if (x >= n - 1) { setPlay(false); return x; } return x + 1; }), ms); return () => clearInterval(t); }, [play, n, ms]);
  return { i, setI, play, setPlay, next: () => setI(x => Math.min(n - 1, x + 1)), prev: () => setI(x => Math.max(0, x - 1)), reset: () => { setI(0); setPlay(false); }, n };
}
export function Controls({ s }: { s: ReturnType<typeof useSteps> }) {
  return <div className="flex items-center gap-1.5 mt-3"><button className="btn" onClick={s.prev} disabled={s.i === 0} aria-label="Step back"><SkipBack size={13} /></button>
    <button className="btn btn-p" onClick={() => { if (s.i >= s.n - 1) s.reset(); s.setPlay(!s.play); }} aria-label={s.play ? 'Pause' : 'Play'}>{s.play ? <Pause size={13} /> : <Play size={13} />}{s.play ? 'Pause' : 'Play'}</button>
    <button className="btn" onClick={s.next} disabled={s.i >= s.n - 1} aria-label="Step forward"><SkipForward size={13} /></button><button className="btn" onClick={s.reset} aria-label="Replay"><RotateCcw size={13} /></button>
    <span className="ml-auto text-xs text-mute">Step {s.i + 1} / {s.n}</span></div>;
}
export const Frame = ({ children, caption }: { children: ReactNode; caption?: ReactNode }) => <div className="card p-4">{children}{caption && <div className="mt-3 text-sm text-fg/90 min-h-[2.5rem] border-t border-line pt-3">{caption}</div>}</div>;
export const Cell = ({ children, tone = '', className = '' }: { children: ReactNode; tone?: string; className?: string }) => <div className={`px-2 py-1 rounded border text-xs font-mono ${tone || 'border-line bg-s2'} ${className}`}>{children}</div>;
export const Pill = ({ on, children, onClick }: { on: boolean; children: ReactNode; onClick: () => void }) => <button onClick={onClick} className={`btn ${on ? 'border-vi text-vi' : ''}`}>{children}</button>;
