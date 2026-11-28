import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: { extend: {
    colors: {
      bg: 'rgb(var(--bg) / <alpha-value>)', s1: 'rgb(var(--s1) / <alpha-value>)', s2: 'rgb(var(--s2) / <alpha-value>)',
      line: 'rgb(var(--line) / <alpha-value>)', fg: 'rgb(var(--fg) / <alpha-value>)', mute: 'rgb(var(--mute) / <alpha-value>)',
      em: 'rgb(var(--em) / <alpha-value>)', 'em-hi': 'rgb(var(--em-hi) / <alpha-value>)', vi: 'rgb(var(--vi) / <alpha-value>)', am: 'rgb(var(--am) / <alpha-value>)', rd: 'rgb(var(--rd) / <alpha-value>)',
    },
    fontSize: { xs: ['0.78rem', '1.2rem'], sm: ['0.875rem', '1.4rem'], base: ['0.9375rem', '1.6rem'], lg: ['1.0625rem', '1.65rem'], xl: ['1.25rem', '1.75rem'], '2xl': ['1.5rem', '2rem'] },
    borderRadius: { sm: 'var(--r-sm)', DEFAULT: 'var(--r-sm)', md: 'var(--r-md)', lg: 'var(--r-lg)', xl: 'var(--r-lg)', '2xl': 'var(--r-lg)' },
    fontFamily: { sans: ['var(--font-geist-sans)','Inter','system-ui','sans-serif'], mono: ['JetBrains Mono','ui-monospace','SF Mono','Menlo','monospace'] },
  } },
  plugins: [],
} satisfies Config;
