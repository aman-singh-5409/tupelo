/** Tupelo mark: a B-tree. One root node fanning out to two leaf pages, inside a rounded tile. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="Tupelo" className="shrink-0">
    <rect width="32" height="32" rx="8" fill="rgb(var(--em) / .14)" stroke="rgb(var(--em) / .45)" />
    <path d="M16 11v4M16 15H9.5v3.5M16 15h6.5v3.5" fill="none" stroke="rgb(var(--em))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="16" cy="8.5" r="3.2" fill="rgb(var(--em))" />
    <rect x="5.5" y="18.5" width="8" height="7" rx="2" fill="rgb(var(--vi))" />
    <rect x="18.5" y="18.5" width="8" height="7" rx="2" fill="rgb(var(--vi))" opacity=".55" />
  </svg>;
}
export const Wordmark = () => <span className="font-semibold text-[16px] tracking-tight leading-none">Tupelo<span className="block text-[10px] font-normal text-mute tracking-normal mt-1">PostgreSQL, learned by doing</span></span>;
