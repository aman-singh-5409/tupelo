import { ImageResponse } from 'next/og';
export const OG_SIZE = { width: 1200, height: 630 };
/** Share card: brand mark, title, subtitle. Rendered at build time. */
export function ogImage(title: string, sub: string, kicker = 'Tupelo') {
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#0C0E10', color: '#E5E7EB', fontFamily: 'sans-serif', borderTop: '8px solid #10B981' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><svg width="64" height="64" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#151A18" stroke="#10B981" strokeOpacity=".5" /><path d="M16 11v4M16 15H9.5v3.5M16 15h6.5v3.5" fill="none" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="16" cy="8.5" r="3.2" fill="#10B981" /><rect x="5.5" y="18.5" width="8" height="7" rx="2" fill="#A78BFA" /><rect x="18.5" y="18.5" width="8" height="7" rx="2" fill="#A78BFA" opacity=".55" /></svg><div style={{ fontSize: 36, fontWeight: 600 }}>{kicker}</div></div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}><div style={{ fontSize: title.length > 48 ? 60 : 76, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1 }}>{title}</div><div style={{ fontSize: 32, color: '#9CA3AF', lineHeight: 1.35 }}>{sub}</div></div>
    <div style={{ display: 'flex', fontSize: 26, color: '#10B981' }}>Real PostgreSQL, running in your browser</div></div>, OG_SIZE);
}
