// Проверки сборки 582 «Нигерия, Д2 и Д3: культура и открытие» (образец — verify399_ph.js, verify582_pe.js).
// Д2: частоты имён ng, праздники (Сала и Большая Сала по лунному году, Осун-Осогбо в Ибадане, Аргунгу в Кано, Калабарский карнавал в Порт-Харкорте),
// строка health409Age.ng, харматтан 501, допуски физиотерапевта и рентгенолаборанта.
// Д3: фильмы F0720…F0733 (docs/films.csv → films269-data.js), книги B1520… и пьесы P0760… (fixes582-data.js, fixes582.js),
// артисты A0670…A0683 (artists.csv → concerts292-data.js), своё дело BZ260…BZ266 и театр (business582-data.js, docs/names271 → org271-data.js).
// Открытие: ready снят в countries-registry.js (туристическим направлением tourAbroad103 код ng не был).
//   node tools/verify582_ng.js           — с индексом цен 294
//   INF=off node tools/verify582_ng.js   — без индекса
//   BASE=1 — index.html и файлы игры из REF (по умолчанию ca4e1972 — слияние 574, последняя с ng ready:false): падает.
//   ONLY=0,1,2,3,4,5,6,7,8 — только эти разделы; MONTHS=60 — сколько месяцев жизней; LREF=1 — побайтовая сверка §6.
// Разделы: 0 — подключение; 7 — Д2; 1 — фильмы; 2 — книги и пьесы; 3 — артисты; 5 — открытие данными;
// 4 — браузер: открытие, клуб, студия, репертуар, кино, концерты в Лагосе, свои дела (7 вариантов, 24 мес.), названия; жизни ng с рождения и с 18 лет;
// 6 — жизни ru (с рождения), de (с 18), ke (с рождения) в REF и в 582 при __pendingCountries = ['ng', 'pe'] (побайтово — только LREF=1);
// 8 — браузер: «Случайная семья» в Нигерии (cfg582): доля пар одного народа, редкость приезжих, гражданство, ручной режим.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const det = require('./det27567.js');
const V = require('./lib/ver454');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'ca4e1972', INF = process.env.INF || '';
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
const NG_FILMS = ['Жизнь в неволе', 'Осуофия в Лондоне', 'Статуэтка', 'Половина жёлтого солнца', 'Первое октября', 'Свадебная вечеринка', 'Семьдесят шесть', 'Король мальчиков', 'Львиное сердце', 'Обвинение', 'Аникулапо', 'Мами Вата', 'Чёрная книга дьякона', 'Племя по имени Иуда'];
const NG_ARTISTS = ['Fela Kuti', 'King Sunny Adé', 'Ebenezer Obey', 'Onyeka Onwenu', '2Baba', 'Burna Boy', 'Wizkid', 'Davido', 'Tiwa Savage', 'Olamide', 'Yemi Alade', 'Asake', 'Ayra Starr', 'Kizz Daniel'];
const BZ = ['BZ260', 'BZ261', 'BZ262', 'BZ263', 'BZ264', 'BZ265', 'BZ266'];
const NF = NG_FILMS.length, NA = NG_ARTISTS.length, NB = 15, NP = 4;
const fid = i => 'F' + String(720 + i).padStart(4, '0');

console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 582') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business582-data.js'), iF = order.indexOf('fixes582-data.js');
  check(iB > 0 && ['business399-data.js', 'business579-data.js'].includes(order[iB - 1]), '0. business582-data.js — сразу после business399-data.js (или business579-data.js Перу)');
  check(iF > 0 && ['fixes399.js', 'fixes579.js'].includes(order[iF - 1]) && order[iF + 1] === 'fixes582.js', '0. fixes582-data.js и fixes582.js — парой сразу после fixes399.js (или fixes579.js Перу)');
  check(iF > 0 && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes582; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business582-data.js — после каталога 253, перед событиями 254 и fixes27528.js');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'names271-freq-data.js', 'local-events99.js', 'eco501-data.js', 'prof295-data.js', 'health409-data.js', 'prof305-data.js', 'where278-data.js', 'business582-data.js', 'fixes582-data.js', 'fixes582.js', 'countries-registry.js', 'launch414-data.js', 'ui453-data.js'];
  check(F.every(f => +v(f) >= 582), '0. ?v=582 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business582-data.js', 'fixes582-data.js', 'fixes582.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(V.cache(rd('offline-worker.js') || '', 455), '0. кэш life-offline-317.455 или новее');
  check(/fixes582-data\.js'/.test(rd('tools/text_audit.py') || '') && /business582-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes582-data.js и business582-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes582.js') || '') + (rd('fixes582-data.js') || '') + (rd('business582-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-582.txt') || '').length > 500, '0. CHANGES-582.txt');
  const claude = local('CLAUDE.md') || '';
  check(BASE || (/Нигерия, Д2 и Д3: культура и открытие с 582/.test(claude) && /582 «Нигерия, Д2 и Д3/.test(claude.split('\n## ')[0])), '0. CLAUDE.md: 582 наверху и раздел в «Как устроен код»');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify582_ng/.test(rs) && /CC=ng REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify582_ng и verify_newcountry для ng');
  const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
  check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
}

// ---------- 7. Д2: данные ----------
if (on(7)) {
  const ev = (files, ret) => { try { return new Function(files.map(rd).join('\n;\n').replace(/'use strict';/g, '') + ';return ' + ret + ';')(); } catch (e) { return { error: e.message }; } };
  const L = (() => { const t = rd('local-events99.js') || ''; const cut = t.indexOf('const localEventsBase99'); try { return new Function('var s = null;' + t.slice(0, cut < 0 ? t.length : cut).replace(/'use strict';/g, '') + ';return {cal:localCalendar99.ng,named:namedHolidays130.ng,reg:regionalHoliday178,year:y=>{s={year:y};}};')(); } catch (e) { return { error: e.message }; } })(); /* до обёрток месяца — только таблицы */
  check(!L.error && L.cal && L.cal[0] === 10 && /независимости/.test(L.cal[1]), '7. localCalendar99.ng — День независимости в октябре', L.error || L.cal && L.cal.slice(0, 2));
  check(!L.error && ['Сала', 'Большая Сала', 'Рождество', 'Осун-Осогбо', 'Аргунгу', 'Калабарский карнавал'].every(x => (L.named || []).includes(x)), '7. namedHolidays130.ng знает Салу, Большую Салу, Рождество и праздники городов', L.named);
  let rh = null; try { rh = L.reg && [['Ибадан', 8], ['Кано', 3], ['Порт-Харкорт', 12], ['Лагос', 12], ['Кано', 12], ['Лагос', 8]].map(([c, m]) => { const x = L.reg('ng', c, m); return x && !/Сала/.test(x[1]) ? x[1] : null; }); } catch (e) { rh = ['ERR ' + e.message]; }
  check(!BASE && rh && rh[0] === 'Осун-Осогбо' && rh[1] === 'Аргунгу' && rh[2] === 'Калабарский карнавал' && rh[3] === 'Рождество' && rh[4] === null && rh[5] === null, '7. regionalHoliday178: Осун-Осогбо — Ибадан, август; Аргунгу — Кано, март; карнавал — Порт-Харкорт, декабрь; Рождество — не в Кано', rh);
  const adha = []; try { for (let y = 2024; y <= 2033; y++) { let m0 = null; for (let m = 1; m <= 12; m++) { L.year(y); const x = L.reg('ng', 'Абуджа', m); if (x && x[1] === 'Большая Сала') { m0 = m; break; } } adha.push(m0); } } catch (e) { adha.push('ERR ' + e.message); }
  try { L.year(0); } catch (e) {}
  note('Большая Сала по годам 2024…2033: ' + adha.join(','));
  check(!BASE && adha.length === 10 && adha.every(m => typeof m === 'number') && adha[0] === 6 && adha[9] < 6, '7. Большая Сала идёт по лунному году (2024 — июнь, к 2033 — весна)', adha);
  const fr = ev(['names271-freq-data.js'], 'namesFreq271Data.countries.ng');
  const cnt = o => o ? Object.values(o).join('|').split('|').filter(Boolean).length : 0;
  check(!BASE && fr && !fr.error && cnt(fr.f) >= 30 && cnt(fr.m) >= 30 && cnt(fr.s) >= 30, '7. частоты имён ng — женские, мужские и фамилии (по 30+)', fr && (fr.error || [cnt(fr.f), cnt(fr.m), cnt(fr.s)]));
  const H = ev(['health409-data.js'], '{c:health409Country.ng,a:health409Age.ng}');
  check(!H.error && H.c && H.a && H.a.m > 55 && H.a.m < 85 && H.a.f > H.a.m && H.a.f < 90 && !(H.a.m === 63.8 && H.a.f === 70.8), '7. health409Age.ng — подобрано по траекториям Нигерии (мужчины < женщины; в 569 стояло по Кении)', H);
  const HC = ev(['expansion95.js', 'house-catalog41.js'], '(()=>{const z=houseCatalog41.filter(x=>x.country==="za"),n=houseCatalog41.filter(x=>x.country==="ng");const r=z.length&&n.length?n[0].purchase[0]/z[0].purchase[0]:0;return {n:n.length,z:z.length,r:r,want:expansion95.ng.profile.cost/expansion95.za.profile.cost};})()');
  check(!HC.error && HC.n > 0 && HC.n === HC.z && Math.abs(HC.r / HC.want - 1) < .01, '7. houseCatalog41: цены домов ng — дома ЮАР × cost Нигерии / cost ЮАР (ранды → найры, по проверке 581)', HC);
  const OG = ev(['org271-data.js'], '(()=>{const c=org271Data.countries.ng;return {types:c.typeNames,roots:c.roots.map(r=>r[0])};})()');
  const donor = OG.error ? [] : [...OG.types, ...OG.roots].filter(x => /Шебин|Шиса-ньяма|Сафари-лодж|Шопрайт/.test(x));
  check(!OG.error && !donor.length, '7. названия организаций ng — без донорских «Шебин», «Шиса-ньяма», «Сафари-лодж» и настоящей сети «Шопрайт»', OG.error || donor);
  const E = ev(['eco501-data.js'], 'cfg501.dust.ng');
  check(!BASE && Array.isArray(E) && E.length >= 2 && E.includes(0) && E.includes(11), '7. eco501: харматтан — пыль с декабря по февраль', E);
  let rules = null; try { rules = JSON.parse(rd('docs/prof295/rules.json')); } catch (e) {}
  const lc = rules && rules.license && rules.license.countries || {};
  check(!BASE && !!(lc.physio && lc.physio.ng && lc.radiographer && lc.radiographer.ng), '7. допуски физиотерапевта (MRTB) и рентгенолаборанта (RRBN) в Нигерии', [lc.physio && lc.physio.ng, lc.radiographer && lc.radiographer.ng]);
  const rt = ev(['prof305-data.js'], 'residTitles305.lawyer && residTitles305.lawyer.ng');
  check(!BASE && typeof rt === 'string' && rt.length > 3, '7. residTitles305.lawyer.ng — слушатель школы права', rt);
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
if (on(1)) {
  const films = filmsOf(rd('films269-data.js')), oldFilms = filmsOf(git('films269-data.js'));
  const ng = films.filter(f => f.origin === 'Нигерия');
  check(ng.length === NF && NG_FILMS.every(t => ng.some(f => f.title === t)), '1. фильмы: ' + NF + ' нигерийских (прежних не было)', ng.map(f => f.title));
  check(ng.length === NF && ng.every((f, i) => f.id === fid(i)), '1. фильмы: id F0720…F0733 подряд', ng.map(f => f.id));
  const oldIds = new Set(oldFilms.map(f => f.id));
  check(oldFilms.every(o => { const f = films.find(x => x.id === o.id); return f && JSON.stringify(f) === JSON.stringify(o); }), '1. фильмы: прежние строки не изменились');
  check(ng.length > 0 && ng.every(f => !oldIds.has(f.id) && f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1970 && f.year <= 2025), '1. фильмы: поля заполнены, страна «Нигерия», прокат «Любая»');
  check(ng.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(ng.every(f => !have.has(key(f.title))) && new Set(ng.map(f => key(f.title))).size === ng.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const by = Object.fromEntries(ng.map(f => [f.title, f.year + ' ' + f.director]));
  check(by['Жизнь в неволе'] === '1992 Крис Оби Рапу' && by['Свадебная вечеринка'] === '2016 Кеми Адетиба' && by['Мами Вата'] === '2023 Си Джей Обаси' && by['Аникулапо'] === '2022 Кунле Афолаян', '1. фильмы: контрольные пары год + режиссёр', by);
}

// ---------- 2. книги и пьесы ----------
const FIX = ['fixes355', 'fixes362', 'fixes372', 'fixes376', 'fixes387', 'fixes399', 'fixes582'];
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', (BASE ? FIX.slice(0, -1) : FIX).flatMap(f => [f + '-data.js', f + '.js']).map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '') + ';return {catalog245, playMeta286, books582: typeof books582 === "undefined" ? [] : books582, plays582: typeof plays582 === "undefined" ? [] : plays582};')();
  const { catalog245: c, playMeta286: meta, books582, plays582 } = cat;
  const peB = c.books.filter(b => b.country === 'Нигерия'), peP = c.plays.filter(p => p.country === 'Нигерия');
  check(peB.length === NB && books582.length === NB, '2. книги: ' + NB + ' для Нигерии', peB.length);
  check(peP.length === NP && plays582.length === NP, '2. пьесы: ' + NP + ' для Нигерии', peP.length);
  check(books582.length && books582.every((b, i) => b.id === 'B' + (1520 + i)) && plays582.every((p, i) => p.id === 'P' + String(760 + i).padStart(4, '0')), '2. id B1520… и P0760… подряд');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const norm = t => t.toLowerCase().replace(/ё/g, 'е');
  const bt = c.books.map(x => norm(x.title)), pt = c.plays.map(x => norm(x.title));
  check(books582.every(b => bt.filter(t => t === norm(b.title)).length === 1), '2. книги: у новых нет тёзок в каталоге');
  check(plays582.every(p => pt.filter(t => t === norm(p.title)).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check(books582.length && [...books582, ...plays582].every(x => x.title && x.author && x.country === 'Нигерия' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books582.length && books582.every(x => x.children ? [6, 8].includes(x.minAge) : [12, 14, 16].includes(x.minAge)) && books582.filter(x => x.children).length === 2, '2. книги: детские — с 6 и 8 («Сказки о черепахе», «Чике и река»), взрослые — с 12/14/16');
  check(plays582.length && plays582.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays582.length && plays582.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books582.map(b => b.author)), need = ['Чинуа Ачебе', 'Воле Шойинка', 'Чимаманда Нгози Адичи', 'Бен Окри', 'Амос Тутуола', 'Флора Нвапа', 'Бучи Эмечета', 'Хелон Хабила'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays582.filter(p => p.author === 'Воле Шойинка').length === 3 && plays582.some(p => p.title === 'Боги не виноваты' && p.author === 'Ола Ротими'), '2. пьесы: три Шойинки и «Боги не виноваты» Олы Ротими');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(rd('concerts292-data.js')), O = ev(git('concerts292-data.js'));
  const ng = D.artists.filter(a => a[2] === 'ng');
  check(ng.length === NA && NG_ARTISTS.every(n => ng.some(a => a[1] === n)), '3. артисты: ' + NA + ' из Нигерии на месте', ng.map(a => a[1]));
  check(O.artists.every(a => JSON.stringify(D.artists.find(x => x[0] === a[0])) === JSON.stringify(a)), '3. артисты: прежние строки не изменились');
  check(ng.length > 0 && ng.every(a => /^A06(7\d|8[0-3])$/.test(a[0]) && a[4] === 0 && D.genres[a[5]] && a[6] >= 1950 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0670…A0683, жанр, годы, масштаб (зал или арена)');
  const g = Object.fromEntries(ng.map(a => [a[1], a[7]]));
  check(g['Fela Kuti'] === 1997, '3. ушедшие — с последним годом (Фела Кути — 1997)', g);
  check((D.tour.regions || []).some(r => r.includes('ng') && r.includes('uk')) && (D.tour.regions || []).some(r => r.includes('ng') && r.includes('za') && r.includes('ke')), '3. регионы ng–uk и ng–za–ke в таблице гастролей');
  const names = new Set(D.black);
  check(NG_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /ng–uk, ng–za–ke/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионах ng–uk и ng–za–ke');
  const chk = sh('python3 tools/concerts292_build.py --check');
  check(BASE || /собрано из текущих данных/.test(chk.out), '3. concerts292_build.py --check', chk.out.slice(-300));
}

// ---------- 5. открытие данными ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*ng:\{[^\n]*ready:false/.test(reg) && /\n\s*ng:\{/.test(reg), '5. countries-registry.js: у ng снят ready:false');
  check(!/\n\s*ng:\[/.test(rd('tour-abroad103.js') || 'ng:['), '5. tour-abroad103.js: туристического направления ng нет');
  const p2 = BASE ? { ok: false, out: '' } : sh('node tools/country_passport.js --check-new', { CC: 'ng' });
  check(!BASE && p2.ok && /дыр нет/.test(p2.out), '5. паспорт CC=ng --check-new — выход 0, дыр нет', p2.out.slice(-400));
  const chk = sh('node tools/country_passport.js --check');
  check(chk.ok, '5. паспорт --check (все готовые, с ng) — выход 0', chk.out.slice(-300));
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'ng\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(!BASE && !!lib && lib.all.includes('ng') && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: ng в ALL, ORIG25 — 25, ng — новая', lib && [lib.all.length, lib.isNew]);
  const py = sh('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"');
  check(!BASE && /\bng\b[^|]*\|/.test(py.out) && !/\|.*\bng\b/.test(py.out), '5. tools/lib/countries.py: ng в ALL, не в PENDING', py.out.trim());
  const th = JSON.parse(local('docs/names271/theatre27528.json')).variants;
  check(!BASE && th.ng && th.ng.id === 'BZ266', '5. docs/names271/theatre27528.json: театр ng — BZ266', th.ng);
}

// ---------- 4, 6. браузер ----------
(async () => {
  if (!on(4) && !on(6) && !on(8)) { console.log(`\n${pass} прошло, ${fail} упало`); process.exit(fail ? 1 : 0); }
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const cache = {};
  const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
  async function page({ old = false, seed = 582, country = 'ng', age = '0', gender = 'f', pending = false, viewport = { width: 1280, height: 900 } } = {}) {
    const useOld = old || BASE;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ng', 'pe']; /* §6 — страна снова не готова; pe открыта после REF (579); неготовые jm, mn, nz перечислять не нужно */ }, [INF, pending]);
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
      window.__opts582 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      const { pg, ctx, errors } = await page({ seed: 5821, age: '18', gender: 'f' });
      const r = await pg.evaluate((BZ) => {
        const out = { opts: window.__opts582 };
        const peName = countries.ng.name; out.name = peName;
        out.ready = countryReady357('ng') && countriesOf().includes('ng') && !countryHidden357('ng') && countryRegistry356.meta.ng.ready !== false;
        out.tourAbroad = typeof tourAbroad103 !== 'undefined' && !!tourAbroad103.ng;
        const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
        out.peBooks = pool('ng', 'book').filter(i => +i.slice(1) >= 1520 && +i.slice(1) < 1600).length;
        out.pePlays = pool('ng', 'play').filter(i => +i.slice(1) >= 760 && +i.slice(1) < 800).length;
        out.leak = ['ru', 'kz', 'ke', 'ar', 'ae', 'ph', 'us', 'uk', 'za'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(i => (i[0] === 'B' && +i.slice(1) >= 1520 && +i.slice(1) < 1600) || (i[0] === 'P' && +i.slice(1) >= 760 && +i.slice(1) < 800)).length);
        out.plays2752 = typeof plays2752 === 'function' ? plays2752('ng').filter(p => +p.id.slice(1) >= 760 && +p.id.slice(1) < 800).length : -1;
        out.roleN = plays582.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
        out.roleBad = [...roleSex582.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex582.m.filter(r => roleSex2752(r) !== 'm')];
        const EXP = { 'Элесин': 'm', 'Ийалоджа': 'f', 'Олунде': 'm', 'Пилкингс': 'm', 'Джейн Пилкингс': 'f', 'Амуса': 'm', 'Сиди': 'f', 'Лакунле': 'm', 'Баруока': 'm', 'Садику': 'f', 'Брат Иеро': 'm', 'Чуме': 'm', 'Амопе': 'f', 'Торговка': 'f', 'Член парламента': 'm', 'Одевале': 'm', 'Оджуола': 'f', 'Адеропо': 'm', 'Баба Факунле': 'm', 'Алака': 'm' };
        out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
        out.roleAll = plays582.flatMap(p => p.roles).every(r => r in EXP);
        out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
        const pep = plays286().filter(p => p.cc === 'ng');
        out.pePlays286 = pep.length;
        out.offPe = pep.every(p => offered286({ country: 'ng' }, p));
        out.offEs = pep.map(p => offered286({ country: 'uk' }, p));
        out.langs = (playLangs286.ng || []).join();
        const cat = businessCatalog253.filter(b => b.country === peName);
        out.cat = cat.map(b => [b.id, b.name, b.type]);
        out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
        out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
        out.theatreList = theatres27528.filter(t => t.country === peName).map(t => t.id);
        out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ266'));
        out.oldOk = businessCatalog253.slice(0, 208).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
        out.artists = concert292Data.artists.filter(a => a[2] === 'ng').length;
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!r.error && r.name === 'Нигерия', '4. countries.ng.name — «Нигерия» (этой строкой помечены книги, пьесы и варианты дела)', r.error || r.name);
      check(r.ready && (r.opts || []).includes('ng'), '4. открытие: ng готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.opts]);
      check(!r.tourAbroad, '4. туристического направления tourAbroad103.ng нет', r.tourAbroad);
      check(r.peBooks === NB && r.pePlays === NP, '4. клуб и студия в ng видят ' + NB + ' книг и ' + NP + ' пьесы', [r.peBooks, r.pePlays]);
      check(r.plays2752 === NP, '4. студия 275.2 (plays2752) в ng: все ' + NP + ' пьесы', r.plays2752);
      check((r.leak || []).every(n => n === 0), '4. в ru, kz, ke, ar, ae, ph, us, uk, za новых нигерийских произведений в клубе и студии нет', r.leak);
      check((r.roleN || []).length === 0 && (r.roleBad || []).length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex582 сходятся', [r.roleN, r.roleBad]);
      check(r.roleWrong && !r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новых пьес мужская или женская, как в пьесе', [r.roleWrong, r.roleAll]);
      check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
      check(r.pePlays286 === NP && r.offPe, '4. репертуар 286: театр ng предлагает ' + NP + ' свои пьесы (языки сцены ng: ' + r.langs + ')', [r.pePlays286, r.offPe]);
      check((r.offEs || []).every(x => x === false), '4. репертуар 286: театр uk нигерийских пьес не предлагает (общий язык сцены — односторонний)', r.offEs);
      check((r.cat || []).length === 7 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 7 вариантов ng (BZ260…BZ266), прежние на месте', r.cat);
      check(r.kinds && r.kinds.BZ265 === 'cinema' && r.kinds.BZ266 === 'theatre' && !['cinema', 'theatre'].includes(r.kinds.BZ264), '4. профиль: BZ265 — кинотеатр, BZ266 — театр, студия звукозаписи — не театр', r.kinds);
      check((r.theatreList || []).join() === 'BZ266' && (r.e0145 || []).every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
      check(r.artists === NA, '4. концерты: ' + NA + ' артистов ng в каталоге игры', r.artists);

      // 4b. жизнь в ng (с 18 лет, герою ставится 30): кино, меню своего дела, названия, афиша Лагоса
      const k = await pg.evaluate((BZ) => {
        s.illness = null; s.skill = 60; s.cash = 1e9; s.age = 30;
        const out = { cc: s.country, city: s.housing && s.housing.city };
        const NOW = Math.max(filmNow269(), 2026 * 12);
        const inRange = x => +x.id.slice(1) >= 720 && +x.id.slice(1) <= 733;
        out.filmsPe = filmsAvailable269({ country: 'ng', age: 30, now: NOW }).filter(inRange).length;
        out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(inRange).length;
        out.filmsKid = filmsAvailable269({ country: 'ng', age: 13, now: NOW }).filter(inRange).map(x => x.title);
        out.menu = {};
        for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
        out.names = {};
        for (const id of BZ) {
          const b = businessById253[id];
          try { out.names[id] = businessNames271('ng', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
        }
        const aids = new Set(), real = [];
        const y0 = s.year;
        for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('ng', 'Лагос', ym)) if (/^A06(7\d|8[0-3])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
        out.peArtists = [...aids]; out.scales = [...new Set(real)];
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!k.error && k.cc === 'ng', '4. жизнь в Нигерии началась (' + k.city + ')', k.error || k.cc);
      check(k.filmsPe === NF && k.filmsRu === NF, '4. кино: взрослый в ng и в ru видит ' + NF + ' новых фильмов (прокат «Любая»)', [k.filmsPe, k.filmsRu]);
      check(Array.isArray(k.filmsKid) && k.filmsKid.length === 3 && k.filmsKid.includes('Львиное сердце'), '4. кино: подростку 13 лет — только 12+ («Осуофия в Лондоне», «Свадебная вечеринка», «Львиное сердце»)', k.filmsKid);
      const wantTypes = { culture253: ['BZ265', 'BZ266'], food253: ['BZ260', 'BZ261'], trade253: ['BZ262'], service253: ['BZ263'], creative253: ['BZ264'] };
      check(!k.error && Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. ng: в окнах видов дела есть все 7 новых вариантов', k.menu && Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
      check(!k.error && Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. ng: три названия без undefined у каждого нового варианта', k.names);
      note('названия: ' + JSON.stringify(k.names));
      check(!k.error && k.peArtists.length >= 3, '4. ng: в афише Лагоса за 12 лет — не меньше трёх нигерийских артистов', k.peArtists);
      check(!k.error && k.scales.every(x => ['hall', 'arena'].includes(x)), '4. ng: масштабы — зал или арена', k.scales);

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
      check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. ng: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();

      // 4d. живые жизни ng: с рождения и с 18 лет
      for (const [age, gender, seed] of [['0', 'f', 5822], ['18', 'm', 5823]]) {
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
        check(!l.error && l.cc === 'ng' && !l.errs.length && l.finite && !l.bad.length && !(l.nan && l.nan.n), '4. ng с ' + age + ' лет: ' + MONTHS + ' мес. без ошибок и NaN (' + l.city + ', ' + l.age + ' лет)', l.error || [l.errs.slice(0, 3), l.bad, l.nan]);
        check(!p.errors.length, '4. ng с ' + age + ' лет: ошибок страницы нет', p.errors.slice(0, 3));
        await p.ctx.close();
      }
    }
    // ---------- 6. Жизни других стран не изменились ----------
    if (on(6)) {
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 5826], ['de', '18', 'm', 5827], ['ke', '0', 'm', 5828]]) {
        const run = async old => {
          const { pg, ctx, errors } = await page({ old, seed, country, age, gender, pending: true });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await run(true), b = await run(false);
        const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
        let where = '';
        if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
        check(!BASE && /* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '6. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 582 при __pendingCountries=[ng] — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '6. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    }
    // ---------- 8. «Случайная семья» в Нигерии (cfg582) ----------
    if (on(8)) {
      const { pg, ctx, errors } = await page({ seed: 5829, country: 'ng', age: '0', gender: 'f' });
      const r = await pg.evaluate(() => {
        const WA = ['бенинское', 'ганское', 'тоголезское', 'нигерское', 'малийское'], NG = ['хауса', 'йоруба', 'игбо', 'нигерийское'];
        const born = mode => { s = null; intro(); document.getElementById('country').value = 'ng'; document.getElementById('startAge').value = '0'; document.getElementById('name').value = '';
          document.getElementById('familyOrigin17').value = mode; start(); if ($('#modal').open) closeModal(); return s.people.filter(p => ['Мать', 'Отец'].includes(p.role)); };
        const out = { n: 300, pairs: 0, same: 0, west: 0, foreign: 0, dual: [], settled: [], manual: null };
        for (let i = 0; i < out.n; i++) {
          const ps = born('random'), o = ps.map(p => p.origins[0]), away = ps.some(p => p.birthCountry !== 'ng');
          if (away) out.foreign++; else if (o.some(x => WA.includes(x))) out.west++;
          else if (ps.length === 2 && o.every(x => NG.includes(x))) { out.pairs++; if (o[0] === o[1]) out.same++; }
        }
        const keep = { modes: cfg582.modes, foreign: cfg582.foreign };
        for (const cc of ['in', 'cn']) for (const plan of ['mixed', 'migrant', 'settled']) {
          cfg582.modes = { [plan]: 1 }; cfg582.foreign = { [cc]: 1 };
          for (let i = 0; i < 4; i++) {
            const ps = born('random'), c = s.citizenships;
            if (c.includes('ng') && c.includes(cc)) out.dual.push(cc + ' ' + plan + ' ' + c.join('+'));
            if (plan === 'settled' && (c.join() !== 'ng' || ps.some(p => p.citizenships.join() !== 'ng'))) out.settled.push(c.join('+'));
          }
        }
        Object.assign(cfg582, keep);
        out.manual = born('migrant').map(p => p.birthCountry).join();
        return out;
      });
      const share = r.same / r.pairs;
      check(share > .82 && share < .93, '8. местные пары: один народ у 85–90% (на 300 семьях — 82–93%)', [r.same, r.pairs]);
      check(r.foreign <= 8 && r.west >= 1 && r.west <= 18, '8. случайная семья: приезжие редки, корни из соседних стран есть и редки', [r.foreign, r.west]);
      check(!r.dual.length && !r.settled.length, '8. нет двойного гражданства с Индией и Китаем; натурализованные — только нигерийцы', [r.dual, r.settled]);
      check(/^uk(,uk)?$/.test(r.manual), '8. ручной режим «мигранты» — как прежде', r.manual);
      check(!errors.length, '8. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
