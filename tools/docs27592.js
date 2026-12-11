// 275.92: копии текстов для владелицы — целиком из data-файлов (раньше texts-329.md и texts-281.md были сводками вручную).
//   node tools/docs27592.js — пересобирает docs/plans/business/texts-329.md и docs/plans/health/texts-281.md.
// texts-326.md собирает DOCS=1 node tools/verify326_books.js --docs-only, texts-330.md — DOCS=1 node tools/verify330_biz.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
function load(file) {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/^'use strict';/, '').replace(/^const (\w+)\s*=/gm, 'G.$1=');
  const G = {}; new Function('G', src)(G); return G;
}
const flat = (o, p = '') => o == null ? [] : typeof o === 'string' ? [[p.replace(/\.$/, ''), o]] : Array.isArray(o) ? o.flatMap((v, i) => flat(v, p + i + '.')) : typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => flat(v, p + k + '.')) : [];
const list = (pairs) => pairs.filter(([, v]) => /[А-Яа-яЁё]/.test(v)).map(([k, v]) => '- `' + k + '` — ' + v.replace(/\n/g, ' / '));

// ---------- 329 ----------
{
  const G = load('biz329-data.js'), out = ['# 329 «Своё дело: ассортимент, ценники, акции» — тексты', '',
    'Копия biz329-data.js для владелицы, собирается целиком: `node tools/docs27592.js` (275.92). Правки — в data-файле, потом пересборка.', ''];
  out.push('## Ассортимент, кухня и ценник по виду дела', '');
  for (const [k, v] of Object.entries(G.biz329Kinds || {})) {
    const items = (v.items || []).map(x => Array.isArray(x) ? x[1] : x).filter(x => typeof x === 'string');
    out.push('**' + k + '** — ' + (v.lbl ? '«' + v.lbl + '», ' : '') + 'ценник — ' + (v.tag || '') + (items.length ? ': ' + items.join('; ') : '') + '.');
    const rest = flat(Object.fromEntries(Object.entries(v).filter(([kk]) => !['items', 'lbl', 'tag'].includes(kk))));
    for (const line of list(rest)) out.push('  ' + line);
    out.push('');
  }
  out.push('## Поводы', '');
  out.push(...list(flat(G.biz329Occ)), '');
  out.push('## Даты поводов', '');
  out.push(...list(flat(G.biz329Dates)), '');
  out.push('## Окна, кнопки, записи', '');
  out.push(...list(flat(G.biz329T)), '');
  fs.writeFileSync(path.join(ROOT, 'docs/plans/business/texts-329.md'), out.join('\n') + '\n');
  console.log('docs/plans/business/texts-329.md — ' + out.length + ' строк');
}
// ---------- 281 ----------
{
  const G = load('illness281-data.js'), out = ['# 281 «Болезнь с предупреждением» — тексты', '',
    'Копия illness281-data.js для владелицы, собирается целиком: `node tools/docs27592.js` (275.92). Разметка: [м|ж] — по полу героя,',
    '{D}/{d} — болезнь, {N} — имена (именительный), {sum} — сумма, {pct} — шанс, {chance} — слово шанса, {date} — месяц.', ''];
  out.push('## Болезни', '');
  out.push(...list(flat(G.illness281List)), '');
  out.push('## Окна, кнопки, записи, мысли, финал', '');
  out.push(...list(flat(G.illness281T)), '');
  fs.writeFileSync(path.join(ROOT, 'docs/plans/health/texts-281.md'), out.join('\n') + '\n');
  console.log('docs/plans/health/texts-281.md — ' + out.length + ' строк');
}
