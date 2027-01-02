// Проверки сборки 599 «Монголия, Д2 и Д3: культура и открытие» (образец — verify597_nz.js).
// Д2: частоты имён mn (с родовым именем — овогом), праздники (Наадам — localCalendar99; Цагаан сар — holidayDate178; день рождения Чингисхана
// в ноябре и День независимости 29 декабря — regionalHoliday178; namedHolidays130.mn), строка health409Age.mn по траекториям Монголии,
// корни названий mn без казахских слов, оставшихся от образца (roots285/mn.json).
// Д3: фильмы F0840…F0851 (docs/films.csv → films269-data.js), книги B1640… и пьеса P0820 (fixes599-data.js, fixes599.js),
// артисты A0740…A0750 (artists.csv → concerts292-data.js, гастроли mn–kz–ru и mn–cn), своё дело BZ290…BZ297 и театр (business599-data.js,
// docs/names271 → org271-data.js), языки сцены playLangs286.mn.
// Открытие: ready снят в countries-registry.js; туристических направлений tourAbroad103.mn и tourExtra123.mn нет.
//   node tools/verify599_mn.js           — с индексом цен 294
//   INF=off node tools/verify599_mn.js   — без индекса
//   BASE=1 — index.html и файлы игры из REF (по умолчанию 5d6328bb — сборка 597, последняя с mn ready:false): падает.
//   ONLY=0,1,2,3,4,5,6,7 — только эти разделы; MONTHS=60 — сколько месяцев жизней; LREF=1 — побайтовая сверка §6.
// Разделы: 0 — подключение; 7 — Д2; 1 — фильмы; 2 — книги и пьесы; 3 — артисты; 5 — открытие данными;
// 4 — браузер: открытие, клуб, студия, репертуар, кино, концерты в Улан-Баторе, свои дела (8 вариантов, 24 мес.), названия; жизни mn с рождения и с 18 лет;
// 6 — жизни ru (с рождения), de (с 18), kz (с рождения) в REF и в 599 при __pendingCountries = ['mn'] (побайтово — только LREF=1).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const det = require('./det27567.js');
const V = require('./lib/ver454');
const BASE = process.env.BASE === '1', REF = process.env.REF || '5d6328bb', INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 60);
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const OLDINDEX = git('index.html');
const INDEX = BASE ? OLDINDEX : local('index.html');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || e.message) }; } };
const MN_FILMS = ['История плачущего верблюда', 'Пещера жёлтой собаки', 'Жилы мира', 'Прозрачный Тамир', 'Цогт-тайджи', 'Город ветров', 'Если бы я мог впасть в спячку', 'Продавщица', 'Страна собак'];
const MORE_FILMS = { F0842: ['Два коня Чингисхана', 'Германия'], F0844: ['Монгол', 'Казахстан'], F0847: ['Охотница за орлами', 'Великобритания'] }; /* о Монголии, производство — не монгольское (599 по проверке: «Два коня Чингисхана» — немецкое, без монгольского сопродюсера) */
const MN_ARTISTS = ['The HU', 'Altan Urag', 'Харанга', 'Хурд', 'Соёл Эрдэнэ', 'Сарантуяа', 'Ариунаа', 'Rokit Bay', 'Magnolian', 'Khusugtun', 'Намжилын Норовбанзад'];
const BZ = ['BZ290', 'BZ291', 'BZ292', 'BZ293', 'BZ294', 'BZ295', 'BZ296', 'BZ297'];
const NF = MN_FILMS.length, NMORE = Object.keys(MORE_FILMS).length, NA = MN_ARTISTS.length, NB = 8, NP = 1;
const FIDS = ['F0840', 'F0841', 'F0843', 'F0845', 'F0846', 'F0848', 'F0849', 'F0850', 'F0851'];
const isNew = id => (id[0] === 'B' && +id.slice(1) >= 1640 && +id.slice(1) < 1660) || (id[0] === 'P' && +id.slice(1) >= 820 && +id.slice(1) < 830);

console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 599') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business599-data.js'), iF = order.indexOf('fixes599-data.js');
  check(iB > 0 && order[iB - 1] === 'business597-data.js', '0. business599-data.js — сразу после business597-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes597.js' && order[iF + 1] === 'fixes599.js', '0. fixes599-data.js и fixes599.js — парой сразу после fixes597.js');
  check(iF > 0 && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes599; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business599-data.js — после каталога 253, перед событиями 254 и fixes27528.js');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'names271-freq-data.js', 'local-events99.js', 'health409-data.js', 'mortality2581-data.js', 'names271-data.js', 'where278-data.js', 'business599-data.js', 'fixes599-data.js', 'fixes599.js', 'countries-registry.js', 'launch414-data.js', 'ui453-data.js'];
  check(F.every(f => +v(f) >= 599), '0. ?v=599 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business599-data.js', 'fixes599-data.js', 'fixes599.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(!/\n$/.test(rd('offline-assets.json') || ''), '0. offline-assets.json — одна строка, без перевода строки в конце');
  check(V.cache(rd('offline-worker.js') || '', 477), '0. кэш life-offline-317.477 или новее');
  check(/fixes599-data\.js'/.test(rd('tools/text_audit.py') || '') && /business599-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes599-data.js и business599-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes599.js') || '') + (rd('fixes599-data.js') || '') + (rd('business599-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-599.txt') || '').length > 500, '0. CHANGES-599.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Монголия, Д2 и Д3: культура и открытие с 599/.test(claude) && /599 «Монголия, Д2 и Д3/.test(claude.split('\n')[2] || '')), '0. CLAUDE-full.md: 599 в третьей строке и раздел о системе');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify599_mn/.test(rs) && /CC=mn REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify599_mn и verify_newcountry для mn');
  const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
  check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
}

// ---------- 7. Д2: данные ----------
if (on(7)) {
  const ev = (files, ret) => { try { return new Function(files.map(rd).join('\n;\n').replace(/'use strict';/g, '') + ';return ' + ret + ';')(); } catch (e) { return { error: e.message }; } };
  const L = (() => { const t = rd('local-events99.js') || ''; const cut = t.indexOf('const localEventsBase99'); try { return new Function('var s = null;' + t.slice(0, cut < 0 ? t.length : cut).replace(/'use strict';/g, '') + ';return {cal:localCalendar99.mn,named:namedHolidays130.mn,reg:regionalHoliday178,hd:holidayDate178,add:addedHolidays178.mn,year:y=>{s=y?{year:y}:null;}};')(); } catch (e) { return { error: e.message }; } })();
  check(!L.error && L.cal && L.cal[0] === 7 && /Наадам/.test(L.cal[1]), '7. localCalendar99.mn — Наадам в июле (573)', L.error || L.cal && L.cal.slice(0, 2));
  let ts = null; try { ts = [2024, 2025, 2026, 2030].map(y => { const d = L.hd('mn', y); return d ? d.getUTCMonth() + 1 : 0; }); } catch (e) { ts = ['ERR ' + e.message]; }
  check(!L.error && ts.every(m => m >= 1 && m <= 3) && (L.add || [])[0] === 'Цагаан сар', '7. Цагаан сар — holidayDate178 (с конца января до начала марта по лунному календарю, 573)', [ts, L.add && L.add[0]]);
  /* 599 по проверке: Цагаан сар — 21 февраля 2023 (не 22 января, как китайский Новый год), 10 февраля 2024, 1 марта 2025, 18 февраля 2026 */
  let td = null; try { td = [2023, 2024, 2025, 2026].map(y => { const d = L.hd('mn', y); return d ? d.toISOString().slice(5, 10) : ''; }); } catch (e) { td = ['ERR ' + e.message]; }
  check(!BASE && td && td.join() === '02-21,02-10,03-01,02-18', '7. Цагаан сар по годам — 21.02.2023, 10.02.2024, 01.03.2025, 18.02.2026 (599 по проверке)', td);
  check(!L.error && ['Наадам', 'Цагаан сар', 'День независимости', 'День рождения Чингисхана'].every(x => (L.named || []).includes(x)), '7. namedHolidays130.mn знает Наадам, Цагаан сар, День независимости и день рождения Чингисхана', L.named);
  let reg = null; try { L.year(2030); reg = ['Улан-Батор', 'Эрдэнэт', 'Ховд'].map(c => [(L.reg('mn', c, 11) || [])[1], (L.reg('mn', c, 12) || [])[1]]); } catch (e) { reg = [['ERR ' + e.message]]; }
  check(!BASE && reg && reg.every(([n, d]) => n === 'День рождения Чингисхана' && d === 'День независимости'), '7. regionalHoliday178: день рождения Чингисхана в ноябре и День независимости в декабре во всех городах', reg);
  let rest = null; try { rest = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(m => L.reg('mn', 'Улан-Батор', m)); } catch (e) { rest = ['ERR']; }
  check(!BASE && rest && rest.length === 0, '7. regionalHoliday178.mn — только ноябрь и декабрь (Наадам и Цагаан сар — своими путями)', rest);
  let other = null; try { L.year(2030); other = ['kz', 'ru', 'cn', 'nz'].map(cc => [11, 12].map(m => (L.reg(cc, 'Улан-Батор', m) || [])[1]).filter(x => /Чингис/.test(x || '')).length); } catch (e) { other = ['ERR ' + e.message]; }
  check(!BASE && other && other.every(n => n === 0), '7. у других стран новых праздников нет', other);
  const fr = ev(['names271-freq-data.js'], 'namesFreq271Data.countries.mn');
  const cnt = o => o ? Object.values(o).join('|').split('|').filter(Boolean).length : 0;
  check(!BASE && fr && !fr.error && cnt(fr.f) >= 40 && cnt(fr.m) >= 40 && cnt(fr.s) >= 25, '7. частоты имён mn — женские, мужские и родовые имена (40+, 40+, 25+)', fr && (fr.error || [cnt(fr.f), cnt(fr.m), cnt(fr.s)]));
  check(!BASE && fr && fr.s && (fr.s['3'] || '').split('|').includes('Боржигин'), '7. частоты mn: Боржигин — самое частое родовое имя', fr && fr.s);
  const NP = ev(['names271-data.js'], 'names271Data.countries.mn');
  const all = NP && !NP.error ? [...NP.f, ...NP.m, ...NP.surnames] : [];
  check(!BASE && all.length >= 120 && all.every(n => /^[А-Яа-яЁё][А-Яа-яЁё -]*$/.test(n)), '7. пул имён mn — ө и ү переданы русскими у и о (сборщик 271 пропускает их, в 573 терялись 10 имён)', [all.length, all.filter(n => !/^[А-Яа-яЁё][А-Яа-яЁё -]*$/.test(n))]);
  const H = ev(['health409-data.js'], '{c:health409Country.mn,a:health409Age.mn}');
  check(!H.error && H.c && H.a && H.a.m > 60 && H.a.m < 85 && H.a.f > H.a.m && H.a.f < 90 && !(H.a.m === 68 && H.a.f === 75.9), '7. health409Age.mn — подобрано по траекториям Монголии (в 573 стояла оценка {68.0, 75.9})', H);
  const MR = ev(['mortality2581-data.js'], 'mortality2581Country.mn');
  check(!MR.error && MR.m === 300 && MR.f === 130 && MR.k === 6, '7. mortality2581Country.mn — 45q15 мужчин 300 (330 с ОПЖ 66 не сходилось), 15q1 6‰ (было 14)', MR);
  /* 599: корни названий mn (подсказка на кнопке имени своего дела) — в 573 пул собран из kz.json; казахские слова Бастау, Тулпар, Иртыш,
     Наурыз, Бауырсак… остались, а у двадцати монгольских в пояснении — пометка сборки «(573: монгольское слово вместо казахского)». */
  const OR = ev(['org271-data.js'], 'org271Data.countries.mn.roots.map(r => [r[0], r[3] || ""])');
  const KZ = ['Бастау', 'Шипагер', 'Дарын', 'Тулпар', 'Шапагат', 'Ак Жол', 'Мирас', 'Достар', 'Тамаша', 'Каспий', 'Иртыш', 'Наурыз', 'Дастархан', 'Ыстык', 'Бауырсак'];
  const bad = Array.isArray(OR) ? OR.filter(([r, g]) => KZ.includes(r) || /573|казах|Казах|Пятёрочк|Медси|Медлайн|областн|русская печь|церков/.test(g)) : ['ERR'];
  check(!BASE && Array.isArray(OR) && OR.length > 400 && bad.length === 0, '7. корни названий mn: без казахских слов и пометок сборки, пояснения — о Монголии', bad.slice(0, 8));
  check(!BASE && Array.isArray(OR) && ['Арура', 'Хийморь', 'Боорцог', 'Туул', 'Цагаан сар'].every(x => OR.some(r => r[0] === x)), '7. корни названий mn: монгольские вместо казахских (Арура, Хийморь, Боорцог, Туул, Цагаан сар)');
  const PL = ev(['business286-data.js'], 'playLangs286.mn');
  check(Array.isArray(PL) && PL.includes('ru'), '7. playLangs286.mn — театр берёт и русские пьесы (573)', PL);
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
if (on(1)) {
  const films = filmsOf(rd('films269-data.js')), oldFilms = filmsOf(git('films269-data.js'));
  const oldIds = new Set(oldFilms.map(f => f.id));
  const mn = films.filter(f => f.origin === 'Монголия' && !oldIds.has(f.id));
  check(mn.length === NF && MN_FILMS.every(t => mn.some(f => f.title === t)), '1. фильмы: ' + NF + ' новых монгольских', mn.map(f => f.title));
  check(mn.length === NF && mn.map(f => f.id).join() === FIDS.join(), '1. фильмы: id F0840…F0851', mn.map(f => f.id));
  check(Object.entries(MORE_FILMS).every(([id, [t, o]]) => films.some(f => f.id === id && f.title === t && f.origin === o)), '1. фильмы о Монголии другого производства: «Два коня Чингисхана» (Германия), «Монгол» (Казахстан) и «Охотница за орлами» (Великобритания)');
  const fresh = films.filter(f => !oldIds.has(f.id));
  check(fresh.length === NF + NMORE && fresh.every(f => +f.id.slice(1) >= 840 && +f.id.slice(1) < 860), '1. фильмы: новые id только в диапазоне F0840+ (598 берёт F0820+)', fresh.map(f => f.id));
  check(oldFilms.every(o => { const f = films.find(x => x.id === o.id); return f && JSON.stringify(f) === JSON.stringify(o); }), '1. фильмы: прежние строки не изменились');
  check(fresh.length > 0 && fresh.every(f => f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1940 && f.year <= 2025), '1. фильмы: поля заполнены, прокат «Любая»');
  check(fresh.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(fresh.every(f => !have.has(key(f.title))) && new Set(fresh.map(f => key(f.title))).size === fresh.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const by = Object.fromEntries(fresh.map(f => [f.title, f.year + ' ' + f.director]));
  check(by['История плачущего верблюда'] === '2003 Бямбасурэн Даваа, Луиджи Фальорни' && by['Пещера жёлтой собаки'] === '2005 Бямбасурэн Даваа' && by['Монгол'] === '2007 Сергей Бодров' && by['Город ветров'] === '2023 Лхагвадулам Пурэв-Очир' && by['Цогт-тайджи'] === '1945 Юрий Тарич', '1. фильмы: годы и режиссёры', by);
  const before = local('films269-data.js'), chk = BASE ? { ok: false, out: '' } : sh('python3 tools/films_csv.py');
  check(BASE || (chk.ok && local('films269-data.js') === before), '1. films269-data.js собран из docs/films.csv', chk.out.slice(-300));
}

// ---------- 2. книги и пьесы ----------
const FIX = ['fixes355', 'fixes362', 'fixes372', 'fixes376', 'fixes387', 'fixes399', 'fixes579', 'fixes582', 'fixes597', 'fixes599'];
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', (BASE ? FIX.slice(0, -1) : FIX).flatMap(f => [f + '-data.js', f + '.js']).map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '').replace(/^if \(typeof cfg582[\s\S]*?\n}\n/m, '') + ';return {catalog245, playMeta286, books599: typeof books599 === "undefined" ? [] : books599, plays599: typeof plays599 === "undefined" ? [] : plays599};')();
  const { catalog245: c, playMeta286: meta, books599, plays599 } = cat;
  const mnB = c.books.filter(b => b.country === 'Монголия'), mnP = c.plays.filter(p => p.country === 'Монголия');
  check(mnB.length === NB && books599.length === NB, '2. книги: ' + NB + ' для Монголии', mnB.length);
  check(mnP.length === NP && plays599.length === NP, '2. пьесы: ' + NP + ' для Монголии', mnP.length);
  check(books599.length && books599.every((b, i) => b.id === 'B' + (1640 + i)) && plays599.every((p, i) => p.id === 'P' + String(820 + i).padStart(4, '0')), '2. id B1640… и P0820… подряд (598 берёт B1620+ и P0810+)');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const norm = t => t.toLowerCase().replace(/ё/g, 'е');
  const bt = c.books.map(x => norm(x.title)), pt = c.plays.map(x => norm(x.title));
  check(books599.every(b => bt.filter(t => t === norm(b.title)).length === 1), '2. книги: у новых нет тёзок в каталоге');
  check(plays599.every(p => pt.filter(t => t === norm(p.title)).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check(books599.length && [...books599, ...plays599].every(x => x.title && x.author && x.country === 'Монголия' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books599.length && books599.every(x => x.children ? [6, 8, 10].includes(x.minAge) : [10, 12, 14, 16].includes(x.minAge)) && books599.filter(x => x.children).length === 1, '2. книги: детская — одна, с 6 лет («Как верблюд лишился рогов»)');
  check(plays599.length && plays599.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays599.length && plays599.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books599.map(b => b.author)), need = ['Чадраабалын Лодойдамба', 'Бямбын Ринчен', 'Цэндийн Дамдинсурэн', 'Дашдоржийн Нацагдорж'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(['Сокровенное сказание монголов', 'Гэсэр', 'Джангар', 'Прозрачный Тамир'].every(t => books599.some(b => b.title === t)), '2. книги: «Сокровенное сказание», «Гэсэр», «Джангар», «Прозрачный Тамир»');
  check(plays599.some(p => p.title === 'Три печальных холма' && p.author === 'Дашдоржийн Нацагдорж'), '2. пьеса: «Три печальных холма» Нацагдоржа');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(rd('concerts292-data.js')), O = ev(git('concerts292-data.js'));
  const mn = D.artists.filter(a => a[2] === 'mn');
  check(mn.length === NA && MN_ARTISTS.every(n => mn.some(a => a[1] === n)), '3. артисты: ' + NA + ' из Монголии на месте', mn.map(a => a[1]));
  check(O.artists.every(a => JSON.stringify(D.artists.find(x => x[0] === a[0])) === JSON.stringify(a)), '3. артисты: прежние строки не изменились');
  check(mn.length > 0 && mn.every(a => /^A07(4\d|50)$/.test(a[0]) && a[4] === 0 && D.genres[a[5]] && a[6] >= 1950 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0740…A0750 (598 берёт A0720+), жанр, годы, масштаб (зал или арена)', mn.map(a => a.slice(0, 9)));
  const g = Object.fromEntries(mn.map(a => [a[1], a[7]]));
  check(g['Намжилын Норовбанзад'] === 2002, '3. ушедшие со сцены — с последним годом (Норовбанзад — 2002)', g);
  check((D.tour.regions || []).some(r => r.includes('mn') && r.includes('kz') && r.includes('ru')) && (D.tour.regions || []).some(r => r.includes('mn') && r.includes('cn')), '3. регионы mn–kz–ru и mn–cn в таблице гастролей');
  const names = new Set(D.black);
  check(MN_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /mn–kz–ru, mn–cn/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионах mn–kz–ru и mn–cn');
  const chk = sh('python3 tools/concerts292_build.py --check');
  check(BASE || /собрано из текущих данных/.test(chk.out), '3. concerts292_build.py --check', chk.out.slice(-300));
}

// ---------- 5. открытие данными ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*mn:\{[^\n]*ready:false/.test(reg) && /\n\s*mn:\{/.test(reg), '5. countries-registry.js: у mn снят ready:false');
  check(!/\n\s*mn:\[/.test(rd('tour-abroad103.js') || 'mn:[') && !/Улан-Батор/.test(rd('tour-abroad103.js') || 'Улан-Батор'), '5. tour-abroad103.js: туристического направления mn нет (ни tourAbroad103, ни tourExtra123)');
  const p2 = BASE ? { ok: false, out: '' } : sh('node tools/country_passport.js --check-new', { CC: 'mn' });
  check(!BASE && p2.ok && /дыр нет/.test(p2.out), '5. паспорт CC=mn --check-new — выход 0, дыр нет', p2.out.slice(-400));
  const chk = sh('node tools/country_passport.js --check');
  check(chk.ok, '5. паспорт --check (все готовые, с mn) — выход 0', chk.out.slice(-300));
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'mn\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(!BASE && !!lib && lib.all.includes('mn') && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: mn в ALL, ORIG25 — 25, mn — новая', lib && [lib.all.length, lib.isNew]);
  const py = sh('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"');
  check(!BASE && /\bmn\b[^|]*\|/.test(py.out) && !/\|.*\bmn\b/.test(py.out), '5. tools/lib/countries.py: mn в ALL, не в PENDING', py.out.trim());
  const th = JSON.parse(local('docs/names271/theatre27528.json')).variants;
  check(!BASE && th.mn && th.mn.id === 'BZ297', '5. docs/names271/theatre27528.json: театр mn — BZ297', th.mn);
  const og = sh('python3 tools/org271_merge.py --check && python3 tools/org271_build.py --check');
  check(BASE || og.ok, '5. org271: корни собраны из текущих данных (у каждого варианта mn — от трёх корней)', og.out.slice(-300));
}

// ---------- 4, 6. браузер ----------
(async () => {
  if (!on(4) && !on(6)) { console.log(`\n${pass} прошло, ${fail} упало`); process.exit(fail ? 1 : 0); }
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const cache = {};
  const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
  async function page({ old = false, seed = 599, country = 'mn', age = '0', gender = 'f', pending = false, viewport = { width: 1280, height: 900 } } = {}) {
    const useOld = old || BASE;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__pendingCountries = ['mn']; }, [INF, pending]); // Новая Зеландия уже открыта в REF
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'game.local') return r.abort();
      const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
      if (rel === 'index.html') return r.fulfill({ status: 200, body: useOld ? OLDINDEX : INDEX, headers: { 'content-type': 'text/html' } });
      if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
      if (useOld && /\.(js|css|json)$/.test(rel)) { const t = fromRef(rel); if (t != null) return r.fulfill({ status: 200, body: t, headers: { 'content-type': TYPES[path.extname(rel)] || 'text/plain' } }); }
      const f = path.join(ROOT, rel);
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
    });
    await det.install(ctx, { seed });
    const pg = await ctx.newPage(); const errors = [];
    pg.on('pageerror', e => errors.push(String(e.message)));
    await pg.goto('http://game.local/index.html');
    await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
    await pg.evaluate(([seed, country, age, gender]) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      window.__opts599 = [...document.querySelectorAll('#country option')].map(o => o.value);
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', age); set('gender', gender); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
      window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      window.__month = () => {
        if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
      };
      window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
      window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out.slice(0, 10); };
    }, [seed, country, age, gender]);
    return { pg, ctx, errors };
  }
  try {
    if (on(4)) {
      // 4a. открытие и данные игры
      const { pg, ctx, errors } = await page({ seed: 5991, age: '18', gender: 'f' });
      const r = await pg.evaluate(([BZ, lo, hi]) => {
        const isNew = id => (id[0] === 'B' && +id.slice(1) >= 1640 && +id.slice(1) < 1660) || (id[0] === 'P' && +id.slice(1) >= 820 && +id.slice(1) < 830);
        const out = { opts: window.__opts599 };
        const nzName = countries.mn.name; out.name = nzName;
        out.ready = countryReady357('mn') && countriesOf().includes('mn') && !countryHidden357('mn') && countryRegistry356.meta.mn.ready !== false;
        out.tourAbroad = typeof tourAbroad103 !== 'undefined' && !!tourAbroad103.mn;
        out.tourExtra = typeof tourExtra123 !== 'undefined' && !!tourExtra123.mn;
        const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
        out.nzBooks = pool('mn', 'book').filter(isNew).length;
        out.nzPlays = pool('mn', 'play').filter(isNew).length;
        out.leak = ['ru', 'kz', 'cn', 'uk', 'us', 'nz', 'ng', 'pe', 'ph'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(isNew).length);
        out.plays2752 = typeof plays2752 === 'function' ? plays2752('mn').filter(p => isNew(p.id)).length : -1;
        out.roleN = plays599.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
        out.roleBad = [...roleSex599.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex599.m.filter(r => roleSex2752(r) !== 'm')];
        const EXP = { 'Юндэн': 'm', 'Нансалмаа': 'f', 'Хоролмаа': 'f', 'Балган': 'm' }; /* 599 по проверке: роли драмы и оперы — без родителей Нансалмаа */
        out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
        out.roleAll = plays599.flatMap(p => p.roles).every(r => r in EXP);
        out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
        const nzp = plays286().filter(p => p.cc === 'mn');
        out.nzPlays286 = nzp.length;
        out.offNz = nzp.every(p => offered286({ country: 'mn' }, p));
        out.offUk = nzp.map(p => offered286({ country: 'ru' }, p));
        out.langs = (playLangs286.mn || []).join();
        const cat = businessCatalog253.filter(b => b.country === nzName);
        out.cat = cat.map(b => [b.id, b.name, b.type]);
        out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
        out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
        out.theatreList = theatres27528.filter(t => t.country === nzName).map(t => t.id);
        out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ297'));
        out.oldOk = businessCatalog253.slice(0, 208).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
        out.artists = concert292Data.artists.filter(a => a[2] === 'mn').length;
        return out;
      }, [BZ]).catch(e => ({ error: String(e.message) }));
      check(!r.error && r.name === 'Монголия', '4. countries.mn.name — «Монголия» (этой строкой помечены книги, пьесы и варианты дела)', r.error || r.name);
      check(r.ready && (r.opts || []).includes('mn'), '4. открытие: mn готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.opts]);
      check(!r.tourAbroad && !r.tourExtra, '4. туристического направления tourAbroad103.mn (и tourExtra123.mn) нет', [r.tourAbroad, r.tourExtra]);
      check(r.nzBooks === NB && r.nzPlays === NP, '4. клуб и студия в mn видят ' + NB + ' книг и ' + NP + ' пьесы', [r.nzBooks, r.nzPlays]);
      check(r.plays2752 === NP, '4. студия 275.2 (plays2752) в mn: все ' + NP + ' пьесы', r.plays2752);
      check((r.leak || []).every(n => n === 0), '4. в ru, kz, cn, uk, us, nz, ng, pe, ph новых монгольских произведений в клубе и студии нет', r.leak);
      check((r.roleN || []).length === 0 && (r.roleBad || []).length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex599 сходятся', [r.roleN, r.roleBad]);
      check(r.roleWrong && !r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новой пьесы мужская или женская, как в пьесе', [r.roleWrong, r.roleAll]);
      check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
      check(r.nzPlays286 === NP && r.offNz, '4. репертуар 286: театр mn предлагает ' + NP + ' свои пьесы (языки сцены mn: ' + r.langs + ')', [r.nzPlays286, r.offNz]);
      check((r.offUk || []).every(x => x === false), '4. репертуар 286: театр ru монгольских пьес не предлагает (общий язык сцены — односторонний)', r.offUk);
      check((r.cat || []).length === 8 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 8 вариантов mn (BZ290…BZ297), прежние на месте', r.cat);
      check(r.kinds && r.kinds.BZ296 === 'cinema' && r.kinds.BZ297 === 'theatre', '4. профиль: BZ296 — кинотеатр, BZ297 — театр', r.kinds);
      check((r.theatreList || []).join() === 'BZ297' && (r.e0145 || []).every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
      check(r.artists === NA, '4. концерты: ' + NA + ' артистов mn в каталоге игры', r.artists);

      // 4b. жизнь в mn (с 18 лет, герою ставится 30): кино, меню своего дела, названия, афиша Улан-Батора
      const k = await pg.evaluate((BZ) => {
        s.illness = null; s.skill = 60; s.cash = 1e9; s.age = 30;
        const out = { cc: s.country, city: s.housing && s.housing.city };
        const NOW = Math.max(filmNow269(), 2026 * 12);
        const inRange = x => +x.id.slice(1) >= 840 && +x.id.slice(1) <= 851;
        out.filmsNz = filmsAvailable269({ country: 'mn', age: 30, now: NOW }).filter(inRange).length;
        out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(inRange).length;
        out.filmsKid = filmsAvailable269({ country: 'mn', age: 13, now: NOW }).filter(inRange).map(x => x.title);
        out.menu = {};
        for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
        out.names = {};
        for (const id of BZ) {
          const b = businessById253[id];
          try { out.names[id] = businessNames271('mn', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
        }
        const aids = new Set(), real = [];
        const y0 = s.year;
        for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('mn', 'Улан-Батор', ym)) if (/^A07(4\d|50)$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
        out.nzArtists = [...aids]; out.scales = [...new Set(real)];
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!k.error && k.cc === 'mn', '4. жизнь в Монголии началась (' + k.city + ')', k.error || k.cc);
      check(k.filmsNz === NF + NMORE && k.filmsRu === NF + NMORE, '4. кино: взрослый в mn и в ru видит ' + (NF + NMORE) + ' новых фильмов (прокат «Любая»)', [k.filmsNz, k.filmsRu]);
      check(Array.isArray(k.filmsKid) && k.filmsKid.length === 8 && k.filmsKid.includes('Пещера жёлтой собаки') && !k.filmsKid.includes('Продавщица'), '4. кино: подростку 13 лет — только до 12+ (восемь фильмов, среди них «Пещера жёлтой собаки», без «Продавщицы»)', k.filmsKid);
      const wantTypes = { culture253: ['BZ296', 'BZ297'], food253: ['BZ290'], farm253: ['BZ291'], lodging253: ['BZ292'], production253: ['BZ293'], craft253: ['BZ294', 'BZ295'] };
      check(!k.error && Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. mn: в окнах видов дела есть все 8 новых вариантов', k.menu && Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
      check(!k.error && Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. mn: три названия без undefined у каждого нового варианта', k.names);
      note('названия: ' + JSON.stringify(k.names));
      check(!k.error && k.nzArtists.length >= 3, '4. mn: в афише Улан-Батора за 12 лет — не меньше трёх монгольских артистов', k.nzArtists);
      check(!k.error && k.scales.every(x => ['hall', 'arena'].includes(x)), '4. mn: масштабы — зал или арена', k.scales);

      // 4c. каждый новый вариант открывается, и 24 месяца идут без NaN
      const own = await pg.evaluate(async (BZ) => {
        const res = [];
        deathChance258 = () => 0; /* смерть героя посреди прогона закрыла бы следующие варианты — не то, что проверяем */
        for (const id of BZ) {
          const b0 = businessById253[id];
          try {
            s.cash = 1e9; s.pending = []; if ($('#modal').open) closeModal();
            if (s.enterprise152) { try { closeEnterprise152(); } catch (e) {} s.enterprise152 = null; }
            if (!startEnterprise152(b0.type, 'Проверка', id)) { res.push([id, 'не открылось', s.dead ? 'герой умер' : '', String(enterpriseBlock152()), s.cash, s.age, s.country]); continue; }
            const b = s.enterprise152; b.fit263 = 1; s.cash = c().cost * 24;
            let err = '';
            for (let m = 0; m < 24 && !s.dead && b.status === 'active'; m++) {
              try { s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; } } catch (e) { err = 'месяц ' + m + ': ' + e.message; break; }
            }
            const h = b.history || [];
            const nan = h.filter(x => !['sales', 'costs', 'cash'].every(k => Number.isFinite(x[k]))).length;
            res.push([id, err || (nan || !Number.isFinite(s.cash) ? 'NaN' : 'ok'), bzKind272(b), h.length]);
          } catch (e) { res.push([id, 'ошибка: ' + e.message]); }
        }
        return res;
      }, BZ).catch(e => [['ERR', e.message]]);
      check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. mn: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();

      // 4d. живые жизни mn: с рождения и с 18 лет
      for (const [age, gender, seed] of [['0', 'f', 5992], ['18', 'm', 5993]]) {
        const p = await page({ seed, age, gender });
        const l = await p.pg.evaluate(n => {
          const out = { cc: s.country, city: residenceCity(), errs: [] };
          for (let i = 0; i < n; i++) {
            try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); }
            if (i % 6 === 5) { try { render(); } catch (e) { out.errs.push('render ' + e.message); } }
            if (s.dead) break;
          }
          out.age = s.age; out.finite = Number.isFinite(s.cash); out.nan = window.__nan27573 || null; out.bad = __bad();
          return out;
        }, MONTHS).catch(e => ({ error: String(e.message) }));
        check(!l.error && l.cc === 'mn' && !l.errs.length && l.finite && !l.bad.length && !(l.nan && l.nan.n), '4. mn с ' + age + ' лет: ' + MONTHS + ' мес. без ошибок и NaN (' + l.city + ', ' + l.age + ' лет)', l.error || [l.errs.slice(0, 3), l.bad, l.nan]);
        check(!p.errors.length, '4. mn с ' + age + ' лет: ошибок страницы нет', p.errors.slice(0, 3));
        await p.ctx.close();
      }
    }
    // ---------- 6. Жизни других стран не изменились ----------
    if (on(6)) {
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 5996], ['de', '18', 'm', 5997], ['kz', '0', 'm', 5998]]) {
        const run = async old => {
          const { pg, ctx, errors } = await page({ old, seed, country, age, gender, pending: true });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await run(true), b = await run(false);
        const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
        let where = '';
        if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
        if (!same) note(country + ': расхождение с REF — ' + where.slice(0, 400));
        check(!BASE && (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '6. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 599 при __pendingCountries=[mn]' + (process.env.LREF ? ' — JSON.stringify(s) побайтово' : ' — без ошибок (побайтово — LREF=1)') + ' (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '6. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    }
  } catch (e) { check(false, 'браузер: исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})();
