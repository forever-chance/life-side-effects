'use strict';
// Разбор ../raw/*.json.gz → ../countries.csv (сравнительная таблица) и ../stats.json (подробности по странам).
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..'), RAW = path.join(ROOT, 'raw');
const REAL = require('./real-data.json');

// Допущение аудита: какие метки происхождения у местных по рождению родителей означают приезжие корни
// (в игре такого признака нет).
const DIASPORA = {
  uk: 'индийское пакистанское бангладешское нигерийское карибское польское',
  fr: 'алжирское марокканское португальское тунисское итальянское турецкое',
  de: 'турецкое польское украинское сирийское румынское итальянское сербское',
  nl: 'суринамское марокканское турецкое индонезийское польское карибское',
  es: 'марокканское колумбийское румынское венесуэльское итальянское перуанское пакистанское',
  it: 'румынское албанское марокканское китайское украинское египетское',
  no: 'польское украинское литовское сирийское шведское сомалийское пакистанское',
  us: 'мексиканское ирландское пуэрториканское китайское индийское филиппинское кубинское',
  ca: 'индийское китайское алжирское марокканское', au: 'китайское итальянское индийское',
  br: 'португальское итальянское японское немецкое', ar: 'итальянское испанское сирийское немецкое еврейское',
  jp: 'корейское китайское вьетнамское бразильское', kr: 'китайское вьетнамское непальское узбекское',
  ru: 'армянское корё-сарам', ke: 'индийское', za: 'индийское', ph: 'китайско-филиппинское американское корейское японское индийское испанское английское',
  nz: 'китайское индийское самоанское английское тонганское филиппинское южноафриканское', pe: 'китайско-перуанское японо-перуанское венесуэльское',
  ng: 'ливанское индийское китайское', jm: 'ливанское английское американское индийское китайское', mn: 'русское китайское',
  sg: 'филиппинское индонезийское английское японское корейское'
};
const pct = (a, b) => b ? +(100 * a / b).toFixed(1) : null;
const count = arr => { const m = new Map(); for (const x of arr) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
const top = (arr, n = 5) => count(arr).slice(0, n).map(([k, v]) => [k, pct(v, arr.length)]);
const share = (arr, f) => pct(arr.filter(f).length, arr.length);
const mean = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : null;
const quant = (a, q) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(q * (b.length - 1))]; };

function analyze(d) {
  const { cc, lives, meta } = d;
  const dia = new Set((DIASPORA[cc] || '').split(' ').filter(Boolean));
  if (cc === 'ae') for (const l of lives) for (const p of l.par) if (p.o && p.o !== 'эмиратское') dia.add(p.o);
  const P = lives.flatMap(l => l.par);
  const two = lives.filter(l => l.par.length === 2);
  const abroad = p => p.bc !== cc;
  const foreignOrigin = p => abroad(p) || dia.has(p.o);
  const fb = l => l.par.filter(abroad).length;
  const localPairs = two.filter(l => !fb(l));
  const noLocalCit = p => !p.cit.includes(cc);
  const disjoint = l => !l.par[0].cit.some(c => l.par[1].cit.includes(c));
  const notSame = l => [...l.par[0].cit].sort().join() !== [...l.par[1].cit].sort().join();

  const r = { version: d.label, cc, name: meta.name, n: lives.length, fails: d.fails, errors: d.errors };
  r.mode = Object.fromEntries(count(lives.map(l => l.mode)).map(([k, v]) => [k, pct(v, lives.length)]));
  // семьи по всем известным родителям
  r.fam_any_foreign_born = share(lives, l => fb(l) > 0);
  r.two_parent_families = pct(two.length, lives.length);
  r.two_both_local = share(two, l => fb(l) === 0);
  r.two_one_foreign = share(two, l => fb(l) === 1);
  r.two_both_foreign = share(two, l => fb(l) === 2);
  r.fam_any_foreign_origin = share(lives, l => l.par.some(foreignOrigin));
  r.par_foreign_born = share(P, abroad);
  r.par_foreign_origin = share(P, foreignOrigin);
  const F = P.filter(abroad);
  r.foreign_countries_n = new Set(F.map(p => p.bc)).size;
  r.foreign_birth_top = top(F.map(p => p.bc), 4);
  r.foreign_origin_top = top(P.filter(foreignOrigin).map(p => p.o), 8);
  r.origin_top_local = top(P.filter(p => !abroad(p)).map(p => p.o), 10);
  r.par_foreign_citizen = share(P, noLocalCit);
  r.par_dual_citizen = share(P, p => p.cit.length > 1);
  r.fam_diff_citizenship = share(two, disjoint);
  r.fam_not_same_citizenship = share(two, notSame);
  r.par_temporary = share(P, p => p.perm === false);
  r.par_living_abroad = share(P, p => p.live !== cc);
  r.local_pairs_interethnic = share(localPairs, l => l.par[0].o !== l.par[1].o);
  r.two_interethnic_all = share(two, l => l.par[0].o !== l.par[1].o);
  // ребёнок
  r.child_no_local_citizenship = share(lives, l => !l.cit.includes(cc));
  r.child_multi_citizenship = share(lives, l => l.cit.length > 1);
  r.child_native = Object.fromEntries(top(lives.map(l => l.nat.join('+')), 6));
  r.child_local_lang_weak = meta.lang ? share(lives, l => (l.lang[meta.lang] || 0) < 6) : null;
  r.child_bilingual = share(lives, l => l.nat.length > 1);
  // города
  r.city_top = top(lives.map(l => l.bcity), 8);
  r.city_first = pct(lives.filter(l => l.bcity === meta.cities?.[0]).length, lives.length);
  r.city_main = pct(lives.filter(l => l.bcity === meta.mainCity).length, lives.length);
  r.cities_in_game = meta.cities?.length;
  r.cities_used = new Set(lives.map(l => l.bcity)).size;
  r.home_differs_birthcity = share(lives, l => l.bcity !== l.hcity);
  r.local_parent_born_in_child_city = share(lives.flatMap(l => l.par.filter(p => !abroad(p)).map(p => [p.city, l.bcity])), x => x[0] === x[1]);
  // состав
  r.house_both = share(lives, l => l.house === 'both');
  r.house_one = share(lives, l => l.house === 'one');
  r.house_unknown = share(lives, l => l.house === 'unknown');
  const M = P.filter(p => p.r === 'm').map(p => p.age), Fa = P.filter(p => p.r === 'f').map(p => p.age);
  r.mother_age = { mean: mean(M), p10: quant(M, .1), p90: quant(M, .9), min: quant(M, 0), max: quant(M, 1) };
  r.father_age = { mean: mean(Fa), p10: quant(Fa, .1), p90: quant(Fa, .9), min: quant(Fa, 0), max: quant(Fa, 1) };
  r.siblings_mean = mean(lives.map(l => l.sib));
  r.siblings_dist = [0, 1, 2, 3].map(k => share(lives, l => k === 3 ? l.sib >= 3 : l.sib === k));
  r.half_siblings_families = share(lives, l => l.half > 0);
  r.grandparents_mean = mean(lives.map(l => l.gp));
  r.wealth = ['low', 'mid', 'high'].map(k => share(lives, l => l.bg === k));
  // профессии
  const jobs = P.map(p => p.job).filter(Boolean);
  r.jobs_distinct = new Set(jobs).size;
  r.jobs_top5_share = +top(jobs, 5).reduce((a, x) => a + x[1], 0).toFixed(1);
  r.jobs_top = top(jobs, 5);
  r.jobs_by_wealth = Object.fromEntries(['low', 'high'].map(k => [k, top(lives.filter(l => l.bg === k).flatMap(l => l.par.map(p => p.job)), 5)]));
  // повторы
  const mg = P.filter(p => p.r === 'm'), fg = P.filter(p => p.r === 'f');
  r.mother_names_distinct = new Set(mg.map(p => p.g)).size;
  r.mother_name_top = top(mg.map(p => p.g), 3);
  r.surnames_distinct = new Set(P.map(p => p.sur)).size;
  r.surname_top = top(fg.map(p => p.sur), 3);
  r.surname_top1 = r.surname_top[0]?.[1];
  r.child_name_distinct = new Set(lives.map(l => l.name)).size;
  r.child_name_top = top(lives.map(l => l.name), 3);
  // вероятность совпадения у двух случайно взятых семей
  const coll = arr => +(100 * count(arr).reduce((a, [, v]) => a + v * (v - 1), 0) / (arr.length * (arr.length - 1))).toFixed(3);
  r.collide_mother_fullname = coll(mg.map(p => p.g + ' ' + p.sur));
  r.collide_surname = coll(lives.map(l => l.sur));
  const por = P.map(p => p.por).filter(Boolean);
  r.portraits_distinct = new Set(por).size;
  r.portraits_top3_share = +top(por, 3).reduce((a, x) => a + x[1], 0).toFixed(1);
  r.collide_portrait = coll(por);
  const tones = arr => Object.fromEntries(['light', 'medium', 'deep'].map(t => [t, share(arr, p => p.tone === t)]));
  const L = P.filter(p => !foreignOrigin(p));
  r.local_tone = tones(L);
  r.local_east_asian_face = share(L, p => p.shape === 'east-asian');
  // имя и происхождение
  let checked = 0, outside = 0, noPool = 0; const noPoolSet = [];
  for (const p of P) {
    const pool = d.pools[p.o]; if (!pool) continue;
    const list = p.r === 'm' ? pool.f : pool.m;
    if (list?.length) { checked++; if (!list.includes(p.g)) outside++; }
    else if (!pool.culture && foreignOrigin(p)) { noPool++; noPoolSet.push(p.o); }
  }
  r.name_outside_origin_pool = pct(outside, checked);
  r.foreign_origin_without_name_pool = pct(noPool, P.length);
  r.origins_without_name_pool = [...new Set(noPoolSet)];
  // режимы по отдельности (случайный выбор записан в identity17)
  r.by_mode = {};
  for (const m of new Set(lives.map(l => l.mode))) {
    const X = lives.filter(l => l.mode === m), XT = X.filter(l => l.par.length === 2), first = meta.origins17?.[0];
    r.by_mode[m] = { share: pct(X.length, lives.length), any_foreign_born: share(X, l => fb(l) > 0), interethnic: share(XT, l => l.par[0].o !== l.par[1].o), any_majority_label: share(X, l => l.par.some(p => p.o === first)) };
  }
  // люди вокруг
  const S = d.npc.filter(p => p.via === 'social'), O = d.npc.filter(p => p.via === 'person');
  r.npc_social_foreign_born = share(S, p => p.bc !== cc);
  r.npc_social_second_gen = share(S, p => p.mig === 2);
  r.npc_social_no_local_cit = share(S, p => p.cit.length && !p.cit.includes(cc));
  r.npc_social_empty_cit = share(S, p => !p.cit.length);
  r.npc_social_migrant_top = top(S.filter(p => p.mig).map(p => p.o), 6);
  r.npc_other_foreign_born = share(O, p => p.bc && p.bc !== cc);
  // настройки игры
  r.donor = meta.donor;
  r.npc_migration_table = meta.npcMigration;
  r.single_birth_setting = meta.rates?.singleBirth;
  r.real_migrant_stock = REAL.migrant_stock_2024.values[cc] ?? null;
  r.real_births = REAL.births[cc] ?? null;
  return r;
}

const all = fs.readdirSync(RAW).filter(f => f.endsWith('.json.gz')).map(f => analyze(JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(RAW, f))))));
all.sort((a, b) => a.cc.localeCompare(b.cc) || a.version.localeCompare(b.version));
fs.writeFileSync(path.join(ROOT, 'stats.json'), JSON.stringify(all, null, 1));

const list = x => (x || []).map(([k, v]) => `${k} ${String(v).replace('.', ',')}%`).join(' | ');
const opened = new Set(['ng', 'jm', 'mn', 'nz', 'sg']);
const status = r => r.version === 'main' ? (opened.has(r.cc) ? 'main, закрыта (в прогоне открыта принудительно)' : 'main, открыта') : ({ ng582: 'ветка nigeria-582, не слита', tz581: 'ветка tanzania-581, не слита', np583: 'ветка nepal-583, не слита' })[r.version];
const COLS = [
  ['Код', r => r.cc], ['Страна', r => r.name], ['Версия кода', status], ['Семей', r => r.n],
  ['Семьи с родителем, рождённым за рубежом, %', r => r.fam_any_foreign_born],
  ['Полные пары, %', r => r.two_parent_families], ['Из пар: оба местные, %', r => r.two_both_local], ['Из пар: один мигрант, %', r => r.two_one_foreign], ['Из пар: оба мигранты, %', r => r.two_both_foreign],
  ['Семьи с иностранным происхождением (включая диаспоры), %', r => r.fam_any_foreign_origin],
  ['Родители, рождённые за рубежом, %', r => r.par_foreign_born], ['Родители иностранного происхождения, %', r => r.par_foreign_origin],
  ['Стран-источников у родителей', r => r.foreign_countries_n], ['Страны рождения родителей-мигрантов', r => list(r.foreign_birth_top)],
  ['Частые иностранные происхождения (доля среди таких родителей)', r => list(r.foreign_origin_top)],
  ['Родители без местного гражданства, %', r => r.par_foreign_citizen], ['Родители с двумя гражданствами, %', r => r.par_dual_citizen],
  ['Пары без общего гражданства, %', r => r.fam_diff_citizenship], ['Родители с временным статусом, %', r => r.par_temporary], ['Родители живут за рубежом при рождении, %', r => r.par_living_abroad],
  ['Межэтнические среди пар, где оба родились в стране, %', r => r.local_pairs_interethnic], ['Межэтнические среди всех пар, %', r => r.two_interethnic_all],
  ['Ребёнок без гражданства страны рождения, %', r => r.child_no_local_citizenship], ['Ребёнок с двумя+ гражданствами, %', r => r.child_multi_citizenship],
  ['Родные языки ребёнка', r => list(Object.entries(r.child_native))], ['Ребёнок слабо знает язык страны, %', r => r.child_local_lang_weak], ['Ребёнок-билингв, %', r => r.child_bilingual],
  ['Городов в игре', r => r.cities_in_game], ['Городов рождения в прогоне', r => r.cities_used], ['Рождены в первом городе списка, %', r => r.city_first], ['Города рождения', r => list(r.city_top)],
  ['Местный родитель родился в городе ребёнка, %', r => r.local_parent_born_in_child_city],
  ['Живут с обоими, %', r => r.house_both], ['С одним (второй известен), %', r => r.house_one], ['Второй неизвестен, %', r => r.house_unknown],
  ['Возраст матери, средний', r => r.mother_age.mean], ['Мать: мин–макс', r => r.mother_age.min + '–' + r.mother_age.max], ['Возраст отца, средний', r => r.father_age.mean], ['Отец: мин–макс', r => r.father_age.min + '–' + r.father_age.max],
  ['Братьев и сестёр, среднее', r => r.siblings_mean], ['Без братьев и сестёр, %', r => r.siblings_dist[0]], ['Один, %', r => r.siblings_dist[1]], ['Два, %', r => r.siblings_dist[2]], ['Три и больше, %', r => r.siblings_dist[3]],
  ['Достаток: бедные, %', r => r.wealth[0]], ['средние, %', r => r.wealth[1]], ['обеспеченные, %', r => r.wealth[2]],
  ['Профессий родителей, разных', r => r.jobs_distinct], ['Топ-5 профессий, %', r => r.jobs_top5_share],
  ['Имён матерей, разных', r => r.mother_names_distinct], ['Фамилий, разных', r => r.surnames_distinct], ['Самая частая фамилия отца, %', r => r.surname_top1],
  ['Совпадение полного имени матери у двух семей, %', r => r.collide_mother_fullname], ['Портретов родителей, разных', r => r.portraits_distinct], ['Топ-3 портрета, %', r => r.portraits_top3_share],
  ['Местные родители: светлый тон портрета, %', r => r.local_tone.light], ['средний, %', r => r.local_tone.medium], ['тёмный, %', r => r.local_tone.deep], ['Местные родители: восточноазиатское лицо, %', r => r.local_east_asian_face],
  ['Имя не из набора своего происхождения, %', r => r.name_outside_origin_pool],
  ['Знакомые (NPC): родились за рубежом, %', r => r.npc_social_foreign_born], ['NPC второе поколение, %', r => r.npc_social_second_gen], ['NPC: происхождения приезжих', r => list(r.npc_social_migrant_top)],
  ['Реальность: мигранты в населении 2024 (ООН), % — не доля семей', r => r.real_migrant_stock],
  ['Реальность: рождения у матерей-иностранок, %', r => r.real_births?.mother_foreign], ['Реальность: рождения хотя бы с одним иностранным родителем, %', r => r.real_births?.any_foreign ?? (r.real_births?.one_foreign ? +(r.real_births.one_foreign + r.real_births.both_foreign).toFixed(1) : null)]
];
const cell = v => { if (v == null) return ''; let s = typeof v === 'number' ? String(v).replace('.', ',') : String(v); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
fs.writeFileSync(path.join(ROOT, 'countries.csv'), '\ufeff' + [COLS.map(c => cell(c[0])).join(';'), ...all.map(r => COLS.map(c => cell(c[1](r))).join(';'))].join('\n') + '\n');
console.log('стран/версий:', all.length);
