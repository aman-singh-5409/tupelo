/** Split SQL text into statements, respecting quotes, dollar-quoting and comments. */
export function splitSql(sql: string): string[] {
  const out: string[] = []; let cur = ''; let i = 0;
  while (i < sql.length) {
    const c = sql[i], n = sql[i + 1];
    if (c === '-' && n === '-') { const e = sql.indexOf('\n', i); const end = e < 0 ? sql.length : e; cur += sql.slice(i, end); i = end; continue; }
    if (c === '/' && n === '*') { const e = sql.indexOf('*/', i + 2); const end = e < 0 ? sql.length : e + 2; cur += sql.slice(i, end); i = end; continue; }
    if (c === "'" || c === '"') { let j = i + 1; while (j < sql.length) { if (sql[j] === c) { if (sql[j + 1] === c) { j += 2; continue; } break; } j++; } cur += sql.slice(i, j + 1); i = j + 1; continue; }
    if (c === '$') { const m = /^\$[A-Za-z_0-9]*\$/.exec(sql.slice(i)); if (m) { const e = sql.indexOf(m[0], i + m[0].length); const end = e < 0 ? sql.length : e + m[0].length; cur += sql.slice(i, end); i = end; continue; } }
    if (c === ';') { if (cur.replace(/--.*$/gm, '').trim()) out.push(cur.trim()); cur = ''; i++; continue; }
    cur += c; i++;
  }
  if (cur.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim()) out.push(cur.trim());
  return out;
}
