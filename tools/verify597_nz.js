// Проверки сборки 597 «Новая Зеландия, Д2 и Д3: культура и открытие» (образец — verify582_ng.js, verify579_pe.js).
// Д2: частоты имён nz, праздники (День Вайтанги — localCalendar99; День АНЗАК в апреле и Матарики с 2022 года по лунному календарю —
// regionalHoliday178; namedHolidays130.nz), строка health409Age.nz по траекториям Новой Зеландии, цена Corolla в carNew2759.
// Д3: фильмы F0800…F0813 (docs/films.csv → films269-data.js), книги B1600… и пьесы P0800… (fixes597-data.js, fixes597.js),
// артисты A0700…A0713 (artists.csv → concerts292-data.js, гастроли nz–au), своё дело BZ270…BZ277 и театр (business597-data.js,
// docs/names271 → org271-data.js), языки сцены playLangs286.nz.
// Открытие: ready снят в countries-registry.js; туристическое направление tourAbroad103.nz (и tourExtra123.nz) убрано.
//   node tools/verify597_nz.js           — с индексом цен 294
//   INF=off node tools/verify597_nz.js   — без индекса
//   BASE=1 — index.html и файлы игры из REF (по умолчанию 73d8086a — сборка 596, последняя с nz ready:false): падает.
//   ONLY=0,1,2,3,4,5,6,7 — только эти разделы; MONTHS=60 — сколько месяцев жизней; LREF=1 — побайтовая сверка §6.
// Разделы: 0 — подключение; 7 — Д2; 1 — фильмы; 2 — книги и пьесы; 3 — артисты; 5 — открытие данными;
// 4 — браузер: открытие, клуб, студия, репертуар, кино, концерты в Окленде, свои дела (8 вариантов, 24 мес.), названия; жизни nz с рождения и с 18 лет;
// 6 — жизни ru (с рождения), de (с 18), au (с рождения) в REF и в 597 при __pendingCountries = ['nz', 'mn'] (побайтово — только LREF=1).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const det = require('./det27567.js');
const V = require('./lib/ver454');
const BASE = process.env.BASE === '1', REF = process.env.REF || '73d8086a', INF = process.env.INF || '';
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
const NZ_FILMS = ['Однажды были воинами', 'Наездник на ките', 'Небесные создания', 'Пианино', 'Охота на дикарей', 'Реальные упыри', 'Мальчик', 'Самый быстрый «Индиан»', 'Ангел за моим столом', 'Живая мертвечина', 'Власть пса', 'Тёмная лошадка', 'Хоббит: Нежданное путешествие', 'Мистер Пип'];
const NZ_ARTISTS = ['Lorde', 'Crowded House', 'Split Enz', 'Kiri Te Kanawa', 'Six60', 'BENEE', 'Kimbra', "Fat Freddy's Drop", 'Bic Runga', 'Dave Dobbyn', 'Stan Walker', 'Flight of the Conchords', 'Hollie Smith', 'Hayley Westenra'];
const BZ = ['BZ270', 'BZ271', 'BZ272', 'BZ273', 'BZ274', 'BZ275', 'BZ276', 'BZ277'];
const NF = NZ_FILMS.length, NA = NZ_ARTISTS.length, NB = 13, NP = 3;
const fid = i => 'F' + String(800 + i).padStart(4, '0');
const isNew = id => (id[0] === 'B' && +id.slice(1) >= 1600 && +id.slice(1) < 1700) || (id[0] === 'P' && +id.slice(1) >= 800 && +id.slice(1) < 900);

console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 597') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business597-data.js'), iF = order.indexOf('fixes597-data.js');
  check(iB > 0 && order[iB - 1] === 'business582-data.js', '0. business597-data.js — сразу после business582-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes582.js' && order[iF + 1] === 'fixes597.js', '0. fixes597-data.js и fixes597.js — парой сразу после fixes582.js');
  check(iF > 0 && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes597; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business597-data.js — после каталога 253, перед событиями 254 и fixes27528.js');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'names271-freq-data.js', 'local-events99.js', 'health409-data.js', 'business286-data.js', 'fixes2759-data.js', 'tour-abroad103.js', 'business597-data.js', 'fixes597-data.js', 'fixes597.js', 'countries-registry.js', 'launch414-data.js', 'ui453-data.js'];
  check(F.every(f => +v(f) >= 597), '0. ?v=597 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business597-data.js', 'fixes597-data.js', 'fixes597.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(!/\n$/.test(rd('offline-assets.json') || ''), '0. offline-assets.json — одна строка, без перевода строки в конце');
  check(V.cache(rd('offline-worker.js') || '', 475), '0. кэш life-offline-317.475 или новее');
  check(/fixes597-data\.js'/.test(rd('tools/text_audit.py') || '') && /business597-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes597-data.js и business597-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes597.js') || '') + (rd('fixes597-data.js') || '') + (rd('business597-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-597.txt') || '').length > 500, '0. CHANGES-597.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Новая Зеландия, Д2 и Д3: культура и открытие с 597/.test(claude) && /597 «Новая Зеландия, Д2 и Д3/.test(claude.split('\n')[2] || '')), '0. CLAUDE-full.md: 597 в третьей строке и раздел о системе');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify597_nz/.test(rs) && /CC=nz REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify597_nz и verify_newcountry для nz');
  const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
  check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
}

// ---------- 7. Д2: данные ----------
if (on(7)) {
  const ev = (files, ret) => { try { return new Function(files.map(rd).join('\n;\n').replace(/'use strict';/g, '') + ';return ' + ret + ';')(); } catch (e) { return { error: e.message }; } };
  const L = (() => { const t = rd('local-events99.js') || ''; const cut = t.indexOf('const localEventsBase99'); try { return new Function('var s = null;' + t.slice(0, cut < 0 ? t.length : cut).replace(/'use strict';/g, '') + ';return {cal:localCalendar99.nz,named:namedHolidays130.nz,reg:regionalHoliday178,year:y=>{s={year:y};}};')(); } catch (e) { return { error: e.message }; } })();
  check(!L.error && L.cal && L.cal[0] === 2 && /Вайтанги/.test(L.cal[1]), '7. localCalendar99.nz — День Вайтанги в феврале', L.error || L.cal && L.cal.slice(0, 2));
  check(!L.error && ['День Вайтанги', 'День АНЗАК', 'Матарики'].every(x => (L.named || []).includes(x)), '7. namedHolidays130.nz знает День Вайтанги, День АНЗАК и Матарики', L.named);
  let anzac = null; try { L.year(2030); anzac = ['Окленд', 'Веллингтон', 'Крайстчерч'].map(c => (L.reg('nz', c, 4) || [])[1]); } catch (e) { anzac = ['ERR ' + e.message]; }
  check(!BASE && anzac && anzac.every(x => x === 'День АНЗАК'), '7. regionalHoliday178: День АНЗАК в апреле во всех городах', anzac);
  const mat = {}; try { for (const y of [2021, 2022, 2023, 2024, 2025, 2026]) { L.year(y); mat[y] = [6, 7].filter(m => ((L.reg('nz', 'Окленд', m) || [])[1]) === 'Матарики'); } } catch (e) { mat.err = e.message; }
  try { L.year(0); } catch (e) {}
  note('Матарики по годам: ' + JSON.stringify(mat));
  check(!BASE && !mat.err && mat[2021].length === 0 && mat[2022] + '' === '6' && mat[2023] + '' === '7' && mat[2024] + '' === '6' && mat[2025] + '' === '6' && mat[2026] + '' === '7', '7. Матарики — с 2022 года, в июне или июле по лунному календарю (2022 июнь, 2023 июль, 2024 июнь, 2025 июнь, 2026 июль)', mat);
  /* 597 по проверке: месяцы Матарики 2022–2052 — по закону о Матарики 2022 года (даты утверждены до 2052); дальше — ровно один месяц в году, июнь или июль */
  const LAW = { 2022: 6, 2023: 7, 2024: 6, 2025: 6, 2026: 7, 2027: 6, 2028: 7, 2029: 7, 2030: 6, 2031: 7, 2032: 7, 2033: 6, 2034: 7, 2035: 6, 2036: 7, 2037: 7, 2038: 6, 2039: 7, 2040: 7, 2041: 7, 2042: 7, 2043: 7, 2044: 6, 2045: 7, 2046: 6, 2047: 7, 2048: 7, 2049: 6, 2050: 7, 2051: 6, 2052: 6 };
  const law = []; try { for (let y = 2022; y <= 2120; y++) { L.year(y); const ms = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(m => ((L.reg('nz', 'Веллингтон', m) || [])[1]) === 'Матарики'); if (ms.length !== 1 || (LAW[y] ? ms[0] !== LAW[y] : ![6, 7].includes(ms[0]))) law.push(y + ':' + ms); } } catch (e) { law.push('ERR ' + e.message); }
  try { L.year(0); } catch (e) {}
  check(!BASE && law.length === 0, '7. Матарики 2022–2052 — месяц по закону (июль в 2028, 2036, 2039, 2041, 2043, 2047; июнь в 2051), до 2120 — раз в году, в июне или июле', law);
  let other = null; try { L.year(2030); other = ['au', 'uk', 'pe'].map(cc => [4, 6, 7].map(m => (L.reg(cc, 'Окленд', m) || [])[1]).filter(x => /АНЗАК|Матарики/.test(x || '')).length); } catch (e) { other = ['ERR ' + e.message]; }
  check(!BASE && other && other.every(n => n === 0), '7. у других стран новых праздников нет', other);
  const fr = ev(['names271-freq-data.js'], 'namesFreq271Data.countries.nz');
  const cnt = o => o ? Object.values(o).join('|').split('|').filter(Boolean).length : 0;
  check(!BASE && fr && !fr.error && cnt(fr.f) >= 35 && cnt(fr.m) >= 35 && cnt(fr.s) >= 35, '7. частоты имён nz — женские, мужские и фамилии (по 35+)', fr && (fr.error || [cnt(fr.f), cnt(fr.m), cnt(fr.s)]));
  const H = ev(['health409-data.js'], '{c:health409Country.nz,a:health409Age.nz}');
  check(!H.error && H.c && H.a && H.a.m > 65 && H.a.m < 90 && H.a.f > H.a.m && H.a.f < 92 && !(H.a.m === 76.8 && H.a.f === 79.3), '7. health409Age.nz — подобрано по траекториям Новой Зеландии (в 571 стояла оценка по au {76.8, 79.3})', H);
  const car = ev(['fixes2759-data.js'], "carNew2759['Toyota Corolla'][1].nz");
  check(!BASE && car > 20000 && car < 60000, '7. carNew2759: цена новой Corolla в Новой Зеландии (модель есть на рынке nz)', car);
  /* 597 по проверке: пояснения корней названий nz (подсказка на кнопке имени своего дела) — в 571 пул собран из au.json, пояснения остались австралийскими */
  const OR = ev(['org271-data.js'], 'org271Data.countries.nz.roots.map(r => [r[0], r[3] || ""])');
  const oz = Array.isArray(OR) ? OR.filter(([, g]) => /Сидне|Мельбурн|Квинсленд|Аделаид|Брисбен|Перт[аеу]?(?![а-яё])|Канберр|Тасмани(?!ей)|Уэльс|австралийск|эвкалипт|Банджо|Матильд|Роттнест|Баррамунди|баррамунди/.test(g)) : ['ERR ' + (OR && OR.error)];
  check(!BASE && Array.isArray(OR) && OR.length > 300 && oz.length === 0, '7. корни названий nz: пояснения о Новой Зеландии, без Сиднея, Мельбурна и австралийского сленга (в 571 — копия пояснений au)', oz.slice(0, 8));
  const PL = ev(['business286-data.js'], 'playLangs286.nz');
  check(!BASE && Array.isArray(PL) && PL.includes('uk') && PL.includes('au'), '7. playLangs286.nz — театр берёт английские и австралийские пьесы', PL);
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
if (on(1)) {
  const films = filmsOf(rd('films269-data.js')), oldFilms = filmsOf(git('films269-data.js'));
  const nz = films.filter(f => f.origin === 'Новая Зеландия' && !oldFilms.some(o => o.id === f.id));
  check(nz.length === NF && NZ_FILMS.every(t => nz.some(f => f.title === t)), '1. фильмы: ' + NF + ' новых новозеландских', nz.map(f => f.title));
  check(nz.length === NF && nz.every((f, i) => f.id === fid(i)), '1. фильмы: id F0800…F0813 подряд', nz.map(f => f.id));
  check(films.filter(f => f.origin === 'Новая Зеландия').length >= NF + 4, '1. фильмы: вместе с «Властелином колец» — 18 и больше');
  const oldIds = new Set(oldFilms.map(f => f.id));
  check(oldFilms.every(o => { const f = films.find(x => x.id === o.id); return f && JSON.stringify(f) === JSON.stringify(o); }), '1. фильмы: прежние строки не изменились');
  check(nz.length > 0 && nz.every(f => !oldIds.has(f.id) && f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1970 && f.year <= 2025), '1. фильмы: поля заполнены, страна «Новая Зеландия», прокат «Любая»');
  check(nz.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(nz.every(f => !have.has(key(f.title))) && new Set(nz.map(f => key(f.title))).size === nz.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const by = Object.fromEntries(nz.map(f => [f.title, f.year + ' ' + f.director]));
  check(by['Однажды были воинами'] === '1994 Ли Тамахори' && by['Наездник на ките'] === '2002 Ники Каро' && by['Пианино'] === '1993 Джейн Кэмпион' && by['Охота на дикарей'] === '2016 Тайка Вайтити', '1. фильмы: контрольные пары год + режиссёр', by);
  const before = local('films269-data.js'), chk = BASE ? { ok: false, out: '' } : sh('python3 tools/films_csv.py');
  check(BASE || (chk.ok && local('films269-data.js') === before), '1. films269-data.js собран из docs/films.csv', chk.out.slice(-300));
}

// ---------- 2. книги и пьесы ----------
const FIX = ['fixes355', 'fixes362', 'fixes372', 'fixes376', 'fixes387', 'fixes399', 'fixes579', 'fixes582', 'fixes597'];
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', (BASE ? FIX.slice(0, -1) : FIX).flatMap(f => [f + '-data.js', f + '.js']).map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '').replace(/^if \(typeof cfg582[\s\S]*?\n}\n/m, '') + ';return {catalog245, playMeta286, books597: typeof books597 === "undefined" ? [] : books597, plays597: typeof plays597 === "undefined" ? [] : plays597};')();
  const { catalog245: c, playMeta286: meta, books597, plays597 } = cat;
  const nzB = c.books.filter(b => b.country === 'Новая Зеландия'), nzP = c.plays.filter(p => p.country === 'Новая Зеландия');
  check(nzB.length === NB && books597.length === NB, '2. книги: ' + NB + ' для Новой Зеландии', nzB.length);
  check(nzP.length === NP && plays597.length === NP, '2. пьесы: ' + NP + ' для Новой Зеландии', nzP.length);
  check(books597.length && books597.every((b, i) => b.id === 'B' + (1600 + i)) && plays597.every((p, i) => p.id === 'P' + String(800 + i).padStart(4, '0')), '2. id B1600… и P0800… подряд');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const norm = t => t.toLowerCase().replace(/ё/g, 'е');
  const bt = c.books.map(x => norm(x.title)), pt = c.plays.map(x => norm(x.title));
  check(books597.every(b => bt.filter(t => t === norm(b.title)).length === 1), '2. книги: у новых нет тёзок в каталоге');
  check(plays597.every(p => pt.filter(t => t === norm(p.title)).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check(books597.length && [...books597, ...plays597].every(x => x.title && x.author && x.country === 'Новая Зеландия' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books597.length && books597.every(x => x.children ? [6, 8, 10].includes(x.minAge) : [12, 14, 16].includes(x.minAge)) && books597.filter(x => x.children).length === 3, '2. книги: детские — с 6 и 10 («Мауи и солнце», «Лохматый Маклари…», «Под горой»), взрослые — с 12/14/16');
  check(plays597.length && plays597.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays597.length && plays597.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books597.map(b => b.author)), need = ['Кэтрин Мэнсфилд', 'Элеанор Каттон', 'Джанет Фрейм', 'Уити Ихимаэра', 'Ллойд Джонс', 'Алан Дафф', 'Найо Марш', 'Патриша Грейс', 'Маргарет Махи', 'Морис Ги'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays597.filter(p => p.author === 'Брюс Мейсон').length === 2 && plays597.some(p => p.title === 'Кризис среднего возраста' && p.author === 'Роджер Холл'), '2. пьесы: две пьесы Брюса Мейсона и «Кризис среднего возраста» Роджера Холла');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(rd('concerts292-data.js')), O = ev(git('concerts292-data.js'));
  const nz = D.artists.filter(a => a[2] === 'nz');
  check(nz.length === NA && NZ_ARTISTS.every(n => nz.some(a => a[1] === n)), '3. артисты: ' + NA + ' из Новой Зеландии на месте', nz.map(a => a[1]));
  check(O.artists.every(a => JSON.stringify(D.artists.find(x => x[0] === a[0])) === JSON.stringify(a)), '3. артисты: прежние строки не изменились');
  check(nz.length > 0 && nz.every(a => /^A07(0\d|1[0-3])$/.test(a[0]) && a[4] === 0 && D.genres[a[5]] && a[6] >= 1950 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0700…A0713, жанр, годы, масштаб (зал или арена)');
  const g = Object.fromEntries(nz.map(a => [a[1], a[7]]));
  check(g['Split Enz'] === 1984 && g['Kiri Te Kanawa'] === 2017, '3. ушедшие со сцены — с последним годом (Split Enz — 1984, Кири Те Канава — 2017)', g);
  check((D.tour.regions || []).some(r => r.includes('nz') && r.includes('au')), '3. регион nz–au в таблице гастролей');
  const names = new Set(D.black);
  check(NZ_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /nz–au/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионе nz–au');
  const chk = sh('python3 tools/concerts292_build.py --check');
  check(BASE || /собрано из текущих данных/.test(chk.out), '3. concerts292_build.py --check', chk.out.slice(-300));
}

// ---------- 5. открытие данными ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*nz:\{[^\n]*ready:false/.test(reg) && /\n\s*nz:\{/.test(reg), '5. countries-registry.js: у nz снят ready:false');
  check(!/\n\s*nz:\[/.test(rd('tour-abroad103.js') || 'nz:['), '5. tour-abroad103.js: туристического направления nz нет (ни tourAbroad103, ни tourExtra123)');
  const p2 = BASE ? { ok: false, out: '' } : sh('node tools/country_passport.js --check-new', { CC: 'nz' });
  check(!BASE && p2.ok && /дыр нет/.test(p2.out), '5. паспорт CC=nz --check-new — выход 0, дыр нет', p2.out.slice(-400));
  const chk = sh('node tools/country_passport.js --check');
  check(chk.ok, '5. паспорт --check (все готовые, с nz) — выход 0', chk.out.slice(-300));
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'nz\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(!BASE && !!lib && lib.all.includes('nz') && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: nz в ALL, ORIG25 — 25, nz — новая', lib && [lib.all.length, lib.isNew]);
  const py = sh('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"');
  check(!BASE && /\bnz\b[^|]*\|/.test(py.out) && !/\|.*\bnz\b/.test(py.out), '5. tools/lib/countries.py: nz в ALL, не в PENDING', py.out.trim());
  const th = JSON.parse(local('docs/names271/theatre27528.json')).variants;
  check(!BASE && th.nz && th.nz.id === 'BZ277', '5. docs/names271/theatre27528.json: театр nz — BZ277', th.nz);
  const og = sh('python3 tools/org271_merge.py --check && python3 tools/org271_build.py --check');
  check(BASE || og.ok, '5. org271: корни собраны из текущих данных (у каждого варианта nz — от трёх корней)', og.out.slice(-300));
}

// ---------- 4, 6. браузер ----------
(async () => {
  if (!on(4) && !on(6)) { console.log(`\n${pass} прошло, ${fail} упало`); process.exit(fail ? 1 : 0); }
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const cache = {};
  const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
  async function page({ old = false, seed = 597, country = 'nz', age = '0', gender = 'f', pending = false, viewport = { width: 1280, height: 900 } } = {}) {
    const useOld = old || BASE;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__pendingCountries = ['nz', 'mn']; }, [INF, pending]); // Перу и Нигерия уже открыты в REF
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
      window.__opts597 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      const { pg, ctx, errors } = await page({ seed: 5971, age: '18', gender: 'f' });
      const r = await pg.evaluate(([BZ, lo, hi]) => {
        const isNew = id => (id[0] === 'B' && +id.slice(1) >= 1600 && +id.slice(1) < 1700) || (id[0] === 'P' && +id.slice(1) >= 800 && +id.slice(1) < 900);
        const out = { opts: window.__opts597 };
        const nzName = countries.nz.name; out.name = nzName;
        out.ready = countryReady357('nz') && countriesOf().includes('nz') && !countryHidden357('nz') && countryRegistry356.meta.nz.ready !== false;
        out.tourAbroad = typeof tourAbroad103 !== 'undefined' && !!tourAbroad103.nz;
        out.tourExtra = typeof tourExtra123 !== 'undefined' && !!tourExtra123.nz;
        const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
        out.nzBooks = pool('nz', 'book').filter(isNew).length;
        out.nzPlays = pool('nz', 'play').filter(isNew).length;
        out.leak = ['ru', 'au', 'uk', 'us', 'ca', 'za', 'ng', 'pe', 'ph'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(isNew).length);
        out.plays2752 = typeof plays2752 === 'function' ? plays2752('nz').filter(p => isNew(p.id)).length : -1;
        out.roleN = plays597.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
        out.roleBad = [...roleSex597.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex597.m.filter(r => roleSex2752(r) !== 'm')];
        const EXP = { 'Мальчик': 'm', 'Фирпо': 'm', 'Отец': 'm', 'Мать': 'f', 'Ароха Матаира': 'f', 'Куини': 'f', 'Джонни': 'm', 'Рой': 'm', 'Преподобный Седжвик': 'm', 'Миссис Аткинсон': 'f', 'Колин': 'm', 'Элизабет': 'f', 'Рег': 'm', 'Изабел': 'f', 'Джуди': 'f', 'Роберт': 'm' };
        out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
        out.roleAll = plays597.flatMap(p => p.roles).every(r => r in EXP);
        out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
        const nzp = plays286().filter(p => p.cc === 'nz');
        out.nzPlays286 = nzp.length;
        out.offNz = nzp.every(p => offered286({ country: 'nz' }, p));
        out.offUk = nzp.map(p => offered286({ country: 'uk' }, p));
        out.langs = (playLangs286.nz || []).join();
        const cat = businessCatalog253.filter(b => b.country === nzName);
        out.cat = cat.map(b => [b.id, b.name, b.type]);
        out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
        out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
        out.theatreList = theatres27528.filter(t => t.country === nzName).map(t => t.id);
        out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ277'));
        out.oldOk = businessCatalog253.slice(0, 208).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
        out.artists = concert292Data.artists.filter(a => a[2] === 'nz').length;
        return out;
      }, [BZ]).catch(e => ({ error: String(e.message) }));
      check(!r.error && r.name === 'Новая Зеландия', '4. countries.nz.name — «Новая Зеландия» (этой строкой помечены книги, пьесы и варианты дела)', r.error || r.name);
      check(r.ready && (r.opts || []).includes('nz'), '4. открытие: nz готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.opts]);
      check(!r.tourAbroad && !r.tourExtra, '4. туристического направления tourAbroad103.nz (и tourExtra123.nz) нет', [r.tourAbroad, r.tourExtra]);
      check(r.nzBooks === NB && r.nzPlays === NP, '4. клуб и студия в nz видят ' + NB + ' книг и ' + NP + ' пьесы', [r.nzBooks, r.nzPlays]);
      check(r.plays2752 === NP, '4. студия 275.2 (plays2752) в nz: все ' + NP + ' пьесы', r.plays2752);
      check((r.leak || []).every(n => n === 0), '4. в ru, au, uk, us, ca, za, ng, pe, ph новых новозеландских произведений в клубе и студии нет', r.leak);
      check((r.roleN || []).length === 0 && (r.roleBad || []).length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex597 сходятся', [r.roleN, r.roleBad]);
      check(r.roleWrong && !r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новых пьес мужская или женская, как в пьесе', [r.roleWrong, r.roleAll]);
      check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
      check(r.nzPlays286 === NP && r.offNz, '4. репертуар 286: театр nz предлагает ' + NP + ' свои пьесы (языки сцены nz: ' + r.langs + ')', [r.nzPlays286, r.offNz]);
      check((r.offUk || []).every(x => x === false), '4. репертуар 286: театр uk новозеландских пьес не предлагает (общий язык сцены — односторонний)', r.offUk);
      check((r.cat || []).length === 8 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 8 вариантов nz (BZ270…BZ277), прежние на месте', r.cat);
      check(r.kinds && r.kinds.BZ276 === 'cinema' && r.kinds.BZ277 === 'theatre', '4. профиль: BZ276 — кинотеатр, BZ277 — театр', r.kinds);
      check((r.theatreList || []).join() === 'BZ277' && (r.e0145 || []).every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
      check(r.artists === NA, '4. концерты: ' + NA + ' артистов nz в каталоге игры', r.artists);

      // 4b. жизнь в nz (с 18 лет, герою ставится 30): кино, меню своего дела, названия, афиша Окленда
      const k = await pg.evaluate((BZ) => {
        s.illness = null; s.skill = 60; s.cash = 1e9; s.age = 30;
        const out = { cc: s.country, city: s.housing && s.housing.city };
        const NOW = Math.max(filmNow269(), 2026 * 12);
        const inRange = x => +x.id.slice(1) >= 800 && +x.id.slice(1) <= 813;
        out.filmsNz = filmsAvailable269({ country: 'nz', age: 30, now: NOW }).filter(inRange).length;
        out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(inRange).length;
        out.filmsKid = filmsAvailable269({ country: 'nz', age: 13, now: NOW }).filter(inRange).map(x => x.title);
        out.menu = {};
        for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
        out.names = {};
        for (const id of BZ) {
          const b = businessById253[id];
          try { out.names[id] = businessNames271('nz', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
        }
        const aids = new Set(), real = [];
        const y0 = s.year;
        for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('nz', 'Окленд', ym)) if (/^A07(0\d|1[0-3])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
        out.nzArtists = [...aids]; out.scales = [...new Set(real)];
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!k.error && k.cc === 'nz', '4. жизнь в Новой Зеландии началась (' + k.city + ')', k.error || k.cc);
      check(k.filmsNz === NF && k.filmsRu === NF, '4. кино: взрослый в nz и в ru видит ' + NF + ' новых фильмов (прокат «Любая»)', [k.filmsNz, k.filmsRu]);
      check(Array.isArray(k.filmsKid) && k.filmsKid.length === 6 && k.filmsKid.includes('Наездник на ките'), '4. кино: подростку 13 лет — только 12+ (шесть фильмов, среди них «Наездник на ките»)', k.filmsKid);
      const wantTypes = { culture253: ['BZ276', 'BZ277'], food253: ['BZ270', 'BZ271'], farm253: ['BZ272'], lodging253: ['BZ273'], production253: ['BZ274'], craft253: ['BZ275'] };
      check(!k.error && Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. nz: в окнах видов дела есть все 8 новых вариантов', k.menu && Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
      check(!k.error && Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. nz: три названия без undefined у каждого нового варианта', k.names);
      note('названия: ' + JSON.stringify(k.names));
      check(!k.error && k.nzArtists.length >= 3, '4. nz: в афише Окленда за 12 лет — не меньше трёх новозеландских артистов', k.nzArtists);
      check(!k.error && k.scales.every(x => ['hall', 'arena'].includes(x)), '4. nz: масштабы — зал или арена', k.scales);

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
      check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. nz: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();

      // 4d. живые жизни nz: с рождения и с 18 лет
      for (const [age, gender, seed] of [['0', 'f', 5972], ['18', 'm', 5973]]) {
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
        check(!l.error && l.cc === 'nz' && !l.errs.length && l.finite && !l.bad.length && !(l.nan && l.nan.n), '4. nz с ' + age + ' лет: ' + MONTHS + ' мес. без ошибок и NaN (' + l.city + ', ' + l.age + ' лет)', l.error || [l.errs.slice(0, 3), l.bad, l.nan]);
        check(!p.errors.length, '4. nz с ' + age + ' лет: ошибок страницы нет', p.errors.slice(0, 3));
        await p.ctx.close();
      }
    }
    // ---------- 6. Жизни других стран не изменились ----------
    if (on(6)) {
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 5976], ['de', '18', 'm', 5977], ['au', '0', 'm', 5978]]) {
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
        check(!BASE && (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '6. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 597 при __pendingCountries=[nz]' + (process.env.LREF ? ' — JSON.stringify(s) побайтово' : ' — без ошибок (побайтово — LREF=1)') + ' (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '6. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    }
  } catch (e) { check(false, 'браузер: исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})();
