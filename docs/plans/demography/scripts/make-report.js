'use strict';
// stats.json + report-head.md → ../report.md, ../proposed-weights.csv, ../chat-table.md
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const S = require('../stats.json'), REAL = require('./real-data.json');
const n = v => v == null ? '—' : String(v).replace('.', ',');
const code = r => r.version === 'main' ? r.cc : r.version === 'ng582' ? 'ng@582' : r.cc;
const NAME = c => (S.find(r => r.cc === c) || {}).name || c;
const from = r => { const t = r.foreign_birth_top; if (!t.length) return '—'; return t.length === 1 ? NAME(t[0][0]) : t.slice(0, 3).map(x => NAME(x[0]) + ' ' + Math.round(x[1])).join(', '); };
const reality = r => { const b = r.real_births; if (b) return b.mother_foreign != null ? n(b.mother_foreign) + ' (р)' : n(b.any_foreign) + ' (р)'; return r.real_migrant_stock != null ? n(r.real_migrant_stock) + ' (нас.)' : '—'; };
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|', ...rows.map(r => '| ' + r.join(' | ') + ' |')].join('\n');

const t1 = table(['Страна', 'Код', 'Родитель из-за рубежа, %', 'Откуда', 'Реальность, %', 'Два местных разного происх. (local), %', 'Город рождения (100%)'],
  S.map(r => [r.name, code(r), n(r.fam_any_foreign_born), from(r), reality(r), n(r.by_mode.local?.interethnic), r.city_top[0][0]]));
const note = '«Реальность»: (р) — рождения (см. раздел 5), (нас.) — мигранты во всём населении, это **не** доля семей и годится только для порядка величины.';

const t2 = table(['Код', 'Из пар: оба местные / один / оба мигранты, %', 'Иностранное происхождение у родителей, %', 'Пары без общего гражданства, %', 'Ребёнок без гражданства страны, %', 'Родные языки ребёнка, %', 'С одним / неизвестен, %', 'Возраст мать / отец'],
  S.map(r => [code(r), [r.two_both_local, r.two_one_foreign, r.two_both_foreign].map(n).join(' / '), n(r.par_foreign_origin), n(r.fam_diff_citizenship), n(r.child_no_local_citizenship),
    Object.entries(r.child_native).slice(0, 3).map(([k, v]) => k + ' ' + Math.round(v)).join(', '), n(r.house_one) + ' / ' + n(r.house_unknown), n(r.mother_age.mean) + ' / ' + n(r.father_age.mean)]));
const t3 = table(['Код', 'Братья и сёстры: 0 / 1 / 2 / 3+, %', 'Достаток: низкий / средний / высокий, %', 'Имён матерей / фамилий', 'Частая фамилия отца', 'Портретов / топ-3, %', 'Тон портрета местных: светлый / средний / тёмный, %'],
  S.map(r => [code(r), r.siblings_dist.map(n).join(' / '), r.wealth.map(n).join(' / '), r.mother_names_distinct + ' / ' + r.surnames_distinct, r.surname_top[0][0] + ' ' + n(r.surname_top[0][1]) + '%', r.portraits_distinct + ' / ' + n(r.portraits_top3_share), Object.values(r.local_tone).map(n).join(' / ')]));

fs.writeFileSync(path.join(ROOT, 'report.md'), fs.readFileSync(path.join(__dirname, 'report-head.md'), 'utf8').replace('{{TABLES}}', () =>
  '### 6.1 Мигранты, межэтнические пары, город\n\n' + note + '\n\n' + t1 + '\n\n### 6.2 Состав семьи, гражданство, языки\n\n' + t2 + '\n\n### 6.3 Дети, достаток, повторы\n\n' + t3 + '\n'));
fs.writeFileSync(path.join(ROOT, 'chat-table.md'), t1 + '\n\n' + note + '\n');

// Предлагаемые веса случайной семьи. ЭТО ИГРОВЫЕ ДОПУЩЕНИЯ, не статистика.
// F — доля семей с родителем из-за рубежа: из данных о рождениях (для «только мать» ×1,15, как в Англии и Уэльсе), иначе
// удвоенная доля мигрантов в населении, от 1 до 45%. Делится: приезжие 35%, смешанные 40%, давно получившие гражданство 25%.
const rows = [];
for (const r of S) {
  if (r.version === 'ng582') continue;
  const b = REAL.births[r.cc], m = REAL.migrant_stock_2024.values[r.cc];
  let F, basis;
  if (b?.any_foreign != null) { F = b.any_foreign; basis = 'рождения: хотя бы один иностранный родитель'; }
  else if (b?.one_foreign != null) { F = b.one_foreign + b.both_foreign; basis = 'рождения: оба и один родитель'; }
  else if (b) { F = Math.min(50, b.mother_foreign * 1.15); basis = 'рождения у матерей-иностранок × 1,15 (допущение)'; }
  else { F = Math.max(1, Math.min(45, 2 * m)); basis = 'мигранты в населении × 2, от 1 до 45 (грубое допущение)'; }
  let mig = F * .35, mix = F * .4, set = F * .25;
  if (r.cc === 'uk') { mixed: { mix = b.one_foreign; mig = b.both_foreign * .7; set = b.both_foreign * .3; } }
  const rd = x => +x.toFixed(1);
  let v = [rd(100 - rd(mig) - rd(mix) - rd(set)), rd(mig), rd(mix), rd(set)];
  if (r.cc === 'ae') { v = ['', '', '', '']; basis = 'оставить fixes388.js'; }
  if (r.cc === 'ng') { v = [99.2, .2, .4, .2]; basis = 'взять из fixes582.js (local 97,2 + west 2)'; }
  rows.push([r.cc, r.name, ...v, basis]);
}
fs.writeFileSync(path.join(ROOT, 'proposed-weights.csv'), '\ufeff' + [['Код', 'Страна', 'Местная семья', 'Приезжие', 'Смешанная', 'Давно с гражданством', 'Основание (веса — допущение)'], ...rows].map(x => x.map(v => typeof v === 'number' ? n(v) : v).join(';')).join('\n') + '\n');
console.log(t1);
