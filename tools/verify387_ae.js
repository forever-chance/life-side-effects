// Проверки сборки 387 «ОАЭ, Д2 и Д3: культура и открытие» (образец — verify376_ar.js и verify370_ke.js).
// Д2: частоты имён (docs/names271/freq-south.json → names271-freq-data.js), праздники (local-events99.js: начало Рамадана по лунному году,
// День единения — декабрь, День памяти — ноябрь), смертность mortality2581Country.ae по траекториям ae.
// Д3: фильмы (docs/films.csv → films269-data.js), книги и пьесы каталога 245 (fixes387-data.js, fixes387.js), артисты концертов 292
// (docs/plans/concerts/artists.csv → concerts292-data.js), варианты своего дела 253 и театр (business387-data.js, docs/names271 → org271-data.js).
// Открытие: ready снят в countries-registry.js, tourAbroad103.ae убран.
//   node tools/verify387_ae.js           — с индексом цен 294
//   INF=off node tools/verify387_ae.js   — без индекса
//   BASE=1 — index.html и файлы данных из REF (по умолчанию d146637b — сборка 384, последняя с ae ready:false), новые файлы из index.html снимаются: падает.
//   ONLY=0,1,2,3,4,5,6 — только эти разделы.
// Разделы: 0 — подключение (порядок файлов, ?v=387, offline-assets, кэш, CHANGES-387, CLAUDE.md, text_audit, release-suite);
// 1 — фильмы: 10 эмиратских (F0606…F0615); 2 — книги и пьесы: 13 книг (B1329…), 4 пьесы (P0669…), playMeta286, пол ролей;
// 3 — артисты: 10 из ОАЭ (A0472…), регионы ae–eg–ma и ae–in, builder --check; 4 — браузер: клуб, студия, репертуар, кино, концерты в Дубае,
// свои дела (7 вариантов, 24 мес.), названия, события театра, праздники, частоты имён; 5 — открытие: ae готова, паспорт --check-new;
// 6 — Д2 данными: частоты имён, смертность, праздники в local-events99.js.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'd146637b' /* сборка 384 — последняя с ae ready:false */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const OLDINDEX = git('index.html');
const INDEX = BASE ? OLDINDEX.replace(/<script src="(business387-data|fixes387-data|fixes387)\.js[^"]*"><\/script>/g, '') : local('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
const AE_FILMS = ['Город жизни', 'Из А в Б', 'Достойные', 'Зинзана', 'Джинн', 'Билал', 'Тень моря', 'Только мужчины ходят на кладбище', 'Бабушкина ферма', 'Рашид и Раджаб'];
const AE_ARTISTS = ['Хусейн аль-Джасми', 'Ахлам', 'Балкис', 'Фаиз ас-Саид', 'Эйда аль-Менхали', 'Мейхад Хамад', 'Диана Хаддад', 'Абдулла Бальхейр', 'Фатима Захрат аль-Айн', 'Мансур Зайед'];
const BZ = ['BZ195', 'BZ196', 'BZ197', 'BZ198', 'BZ199', 'BZ200', 'BZ201'];

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business387-data.js'), iF = order.indexOf('fixes387-data.js');
  check(iB > 0 && order[iB - 1] === 'business376-data.js', '0. business387-data.js — сразу после business376-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes376.js' && order[iF + 1] === 'fixes387.js', '0. fixes387-data.js и fixes387.js — парой сразу после fixes376.js');
  check(iF > 0 && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes387; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business387-data.js — после каталога 253, перед событиями 254 и fixes27528.js (E0145/E0146 подхватят театр)');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'business387-data.js', 'fixes387-data.js', 'fixes387.js', 'countries-registry.js', 'tour-abroad103.js', 'names271-freq-data.js', 'local-events99.js', 'mortality2581-data.js'];
  check(F.every(f => +v(f) >= 387), '0. ?v=387 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business387-data.js', 'fixes387-data.js', 'fixes387.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(/life-offline-317\.(15[3-9]|1[6-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.153 или новее');
  check(/fixes387-data\.js'/.test(rd('tools/text_audit.py') || '') && /business387-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes387-data.js и business387-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes387.js') || '') + (rd('fixes387-data.js') || '') + (rd('business387-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-387.txt') || '').length > 500, '0. CHANGES-387.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/ОАЭ, Д2 и Д3: культура и открытие с 387/.test(claude) && /387 «ОАЭ, Д2 и Д3/.test(claude.split('\n## ')[0])), '0. CLAUDE.md: 387 наверху и раздел в «Как устроен код»');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify387_ae/.test(rs) && /CC=ae REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify387_ae и verify_newcountry для ae');
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
const films = on(1) || on(4) ? filmsOf(rd('films269-data.js')) : [];
const oldFilms = on(1) ? filmsOf(git('films269-data.js')) : [];
if (on(1)) {
  const ae = films.filter(f => AE_FILMS.includes(f.title) && f.origin === 'ОАЭ' && f.id >= 'F0606');
  check(ae.length === 10, '1. фильмы: 10 эмиратских (F0606…)', ae.length);
  check(films.filter(f => f.origin === 'ОАЭ').length === 10, '1. фильмы: всего 10 эмиратских (прежних не было)', films.filter(f => f.origin === 'ОАЭ').length);
  const added = films.slice(oldFilms.length, oldFilms.length + 10);
  check(!BASE ? added.length === 10 && added.every((f, i) => f.id === 'F' + String(606 + i).padStart(4, '0')) : false, '1. фильмы: новые id идут подряд после F0605', added.slice(0, 2).map(f => f.id));
  check(oldFilms.every((o, i) => { const f = films[i]; return f && f.id === o.id && f.title === o.title && f.year === o.year && f.director === o.director && f.origin === o.origin && f.genre === o.genre && f.minAge === o.minAge && f.summary === o.summary; }), '1. фильмы: прежние строки на своих местах');
  check(added.length > 0 && added.every(f => f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 2000 && f.year <= 2025 && f.origin === 'ОАЭ'), '1. фильмы: поля заполнены, страна «ОАЭ», прокат «Любая»');
  check(added.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(added.every(f => !have.has(key(f.title))) && new Set(added.map(f => key(f.title))).size === added.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const byYear = Object.fromEntries(added.map(f => [f.title, f.year + ' ' + f.director]));
  check(byYear['Город жизни'] === '2009 Али Мостафа' && byYear['Из А в Б'] === '2014 Али Мостафа' && byYear['Зинзана'] === '2015 Маджид аль-Ансари' && byYear['Джинн'] === '2013 Тоуб Хупер' && byYear['Только мужчины ходят на кладбище'] === '2016 Абдулла аль-Кааби', '1. фильмы: контрольные пары год + режиссёр', byYear);
}

// ---------- 2. книги и пьесы ----------
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', BASE ? '' : ['fixes355-data.js', 'fixes355.js', 'fixes362-data.js', 'fixes362.js', 'fixes372-data.js', 'fixes372.js', 'fixes376-data.js', 'fixes376.js', 'fixes387-data.js', 'fixes387.js'].map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2) || on(4)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '') + ';return {catalog245, playMeta286, books387: typeof books387 === "undefined" ? [] : books387, plays387: typeof plays387 === "undefined" ? [] : plays387};')();
  global.__cat = cat;
}
if (on(2)) {
  const { catalog245: c, playMeta286: meta, books387, plays387 } = global.__cat;
  const aeB = c.books.filter(b => b.country === 'ОАЭ'), aeP = c.plays.filter(p => p.country === 'ОАЭ');
  check(aeB.length === 13 && books387.length === 13, '2. книги: 13 для ОАЭ', aeB.length);
  check(aeP.length === 4 && plays387.length === 4, '2. пьесы: 4 для ОАЭ', aeP.length);
  check(books387.every((b, i) => b.id === 'B' + (1329 + i)) && plays387.every((p, i) => p.id === 'P' + String(669 + i).padStart(4, '0')), '2. id идут подряд после B1328 и P0668');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const keys = c.books.map(x => (x.title + '|' + x.author).toLowerCase());
  check(new Set(keys).size === keys.length, '2. книги: пары «название + автор» не повторяются');
  const bt = c.books.map(x => x.title.toLowerCase().replace(/ё/g, 'е'));
  check(books387.every(b => bt.filter(t => t === b.title.toLowerCase().replace(/ё/g, 'е')).length === 1), '2. книги: у новых нет тёзок в каталоге');
  const pt = c.plays.map(x => x.title.toLowerCase().replace(/ё/g, 'е'));
  check(plays387.every(p => pt.filter(t => t === p.title.toLowerCase().replace(/ё/g, 'е')).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check([...books387, ...plays387].every(x => x.title && x.author && x.country === 'ОАЭ' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books387.every(x => x.children ? x.minAge === 6 : [12, 14, 16].includes(x.minAge)) && books387.filter(x => x.children).length === 1, '2. книги: детская — с 6 (одна, «Калила и Димна»), взрослые — с 12/14/16');
  check(plays387.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays387.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books387.map(b => b.author)), need = ['Мухаммад бин Рашид Аль-Мактум' /* 388 */, 'Ахмед ибн Маджид', 'Мухаммад Аль-Мурр', 'Нура ан-Номан', 'Ибн аль-Мукаффа', 'Ибн Туфайль', 'Ибн Баттута', 'Халиль Джебран'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays387.filter(p => p.author === 'Султан бин Мухаммад Аль-Касими').length === 3 && plays387.some(p => p.author === 'Ахмед Шауки'), '2. пьесы: три — Султан аль-Касими, одна — Ахмед Шауки');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const src = rd('concerts292-data.js'), oldSrc = git('concerts292-data.js');
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(src), O = ev(oldSrc);
  const ae = D.artists.filter(a => a[2] === 'ae');
  check(ae.length === 10 && AE_ARTISTS.every(n => ae.some(a => a[1] === n)), '3. артисты: 10 эмиратских на месте', ae.map(a => a[1]));
  check(D.artists.length === O.artists.length + (BASE ? 0 : 80) /* 399: и 15 филиппинских A0482…; 579: и 13 перуанских A0650…; 582: и 14 нигерийских A0670…; 597: и 14 новозеландских A0700…; 598: и 14 сингапурских A0720… */ && O.artists.every((a, i) => JSON.stringify(D.artists[i]) === JSON.stringify(a)), '3. артисты: прежние строки на своих местах, новые — в конце');
  check(ae.length > 0 && ae.every(a => /^A04(7[2-9]|8[01])$/.test(a[0]) && a[4] === 0 && D.genres[a[5]] && a[6] >= 1970 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0472…, жанр, годы, масштаб (зал или арена; стадионов нет)');
  check((D.tour.regions || []).some(r => r.includes('ae') && r.includes('eg') && r.includes('ma')) && (D.tour.regions || []).some(r => r.includes('ae') && r.includes('in')), '3. регионы ae–eg–ma и ae–in в таблице гастролей');
  const names = new Set(D.black);
  check(AE_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /ae–eg–ma/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионах ae–eg–ma и ae–in');
  let chk = ''; try { chk = cp.execSync('python3 tools/concerts292_build.py --check', { cwd: ROOT }).toString(); } catch (e) { chk = 'FAIL ' + e.message; }
  check(BASE || /собрано из текущих данных/.test(chk), '3. concerts292_build.py --check', chk);
}

// ---------- 5. открытие ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*ae:\{[^\n]*ready:false/.test(reg) && /\n\s*ae:\{/.test(reg), '5. countries-registry.js: у ae снят ready:false');
  check(!/\n\s*ae:\[/.test(rd('tour-abroad103.js') || 'ae:['), '5. tour-abroad103.js: туристического направления ae больше нет (иначе Дубай в поездках дважды)');
  check(/\n\s*ae:\[/.test(rd('tour-destinations102.js') || ''), '5. tour-destinations102.js: места поездок в ОАЭ (Хатта, Джебель-Джайс…) остаются');
  let pass2 = { ok: false, out: '' };
  try { pass2 = { ok: true, out: cp.execSync('node tools/country_passport.js --check-new', { cwd: ROOT, env: Object.assign({}, process.env, { CC: 'ae' }), stdio: ['ignore', 'pipe', 'pipe'] }).toString() }; } catch (e) { pass2 = { ok: false, out: String(e.stdout || e.message) }; }
  check(!BASE && pass2.ok && /дыр нет/.test(pass2.out), '5. паспорт CC=ae --check-new — выход 0, дыр нет', pass2.out.slice(-400));
  let chk = ''; try { chk = cp.execSync('node tools/country_passport.js --check', { cwd: ROOT }).toString(); } catch (e) { chk = 'FAIL ' + String(e.stdout || e.message).slice(-300); }
  check(!/^FAIL/.test(chk), '5. паспорт --check (все готовые, с ae) — выход 0', chk);
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'ae\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(BASE ? false : !!lib && lib.all.includes('ae') && lib.all.length >= 32 /* 579 по проверке: и следующие страны; 582: и ng; 399: и ph; 579: и pe */ && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: ALL — 29 стран с ae, ORIG25 — 25, ae — новая', lib);
  let py = ''; try { py = cp.execSync('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"', { cwd: ROOT }).toString(); } catch (e) {}
  check(!BASE && /\bae\b/.test(py.split('|')[0]) && !/\bae\b/.test(py.split('|')[1] || 'ae') /* 579 по проверке: неготовые ng, jm, mn, nz (569–573) — в PENDING; ae там нет */, '5. tools/lib/countries.py: ae в ALL, не в PENDING', py.trim());
}

// ---------- 6. Д2 данными ----------
if (on(6)) {
  const freq = new Function((rd('names271-freq-data.js') || '') + ';return namesFreq271Data;')();
  const f = freq.countries.ae;
  const pool = JSON.parse(local('docs/names271/south.json')).ae;
  const cnt = o => Object.values(o || {}).reduce((n, x) => n + x.split('|').length, 0);
  check(!!f && cnt(f.f) === pool.f.length && cnt(f.m) === pool.m.length && cnt(f.s) === pool.surnames.length, '6. частоты имён ae: все имена и фамилии пула (39 / 40 / 40)', f ? [cnt(f.f), cnt(f.m), cnt(f.s)] : 'нет');
  check(!!f && /(^|\|)Хамдан(\||$)/.test(Object.entries(f.m).filter(([k]) => /new/.test(k) && !/old/.test(k)).map(e => e[1]).join('|')) && /(^|\|)Мубарак(\||$)/.test(Object.entries(f.m).filter(([k]) => /old/.test(k) && !/new/.test(k)).map(e => e[1]).join('|')), '6. частоты: Хамдан — новое имя, Мубарак — старое');
  let fb = ''; try { fb = cp.execSync('python3 tools/names271_freq_build.py --check', { cwd: ROOT }).toString(); } catch (e) { fb = 'FAIL ' + String(e.stdout || e.message).slice(-300); }
  check(BASE || !/^FAIL/.test(fb), '6. names271_freq_build.py --check', fb.slice(-300));
  const mort = rd('mortality2581-data.js') || '';
  const row = (mort.match(/\n\s*ae:\{m:(\d+),f:(\d+),k:([\d.]+),c:'(\w)'\}[^\n]*/) || []);
  check(row.length && /387/.test(row[0]) && +row[1] > +row[2] && +row[1] >= 40 && +row[1] <= 200, '6. mortality2581Country.ae — подобрано по траекториям ae (строка с пометкой 387, м > ж)', row[0] || 'нет');
  const le = rd('local-events99.js') || '';
  check(/\n\s*ae:\[12,'День единения'/.test(le), '6. localCalendar99.ae — декабрь (Национальный день 2 декабря)');
  check(/country==='ae'\)return new Date/.test(le) && /country==='ae'&&month===11/.test(le), '6. holidayDate178(ae) — Рамадан по лунному году; regionalHoliday178 — День памяти (ноябрь)');
}

// ---------- 4. браузер ----------
(async () => {
  if (!on(4)) { console.log(`\n${pass} прошло, ${fail} упало`); process.exit(fail ? 1 : 0); }
  const { chromium } = require('playwright');
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, INF);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html') body = Buffer.from(INDEX);
    else if (BASE && /^(films269-data|concerts292-data|org271-data|countries-registry|tour-abroad103|names271-freq-data|local-events99|mortality2581-data)\.js$/.test(rel)) body = Buffer.from(git(rel));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");

  // 4a. данные игры (без жизни)
  const r = await pg.evaluate((BZ) => {
    const out = {};
    const aeName = countries.ae.name; out.name = aeName;
    const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
    out.aeBooks = pool('ae', 'book').filter(i => +i.slice(1) >= 1329).length;
    out.aePlays = pool('ae', 'play').filter(i => +i.slice(1) >= 669).length;
    out.leak = ['ru', 'kz', 'ke', 'ar', 'eg', 'ma', 'in', 'us'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(i => (i[0] === 'B' && +i.slice(1) >= 1329) || (i[0] === 'P' && +i.slice(1) >= 669)).length);
    out.plays2752 = typeof plays2752 === 'function' ? plays2752('ae').filter(p => +p.id.slice(1) >= 669).length : -1;
    out.roleN = plays387.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
    out.roleBad = [...roleSex387.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex387.m.filter(r => roleSex2752(r) !== 'm')];
    const EXP = { 'Хулагу': 'm', 'Халиф': 'm', 'Визирь': 'm', 'Нимрод': 'm', 'Ибрахим': 'm', 'Шамшун': 'm', 'Далила': 'f', 'Али-бей': 'm', 'Абу-з-Захаб': 'm' };
    out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
    out.roleAll = plays387.flatMap(p => p.roles).every(r => r in EXP);
    out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
    // репертуар 286: театр ae видит свои пьесы и египетские, марокканские, английские, американские (playLangs286.ae, 384); театр eg эмиратских не берёт
    const aep = plays286().filter(p => p.cc === 'ae');
    out.aePlays286 = aep.length;
    out.offAe = aep.every(p => offered286({ country: 'ae' }, p));
    out.offEg = aep.map(p => offered286({ country: 'eg' }, p));
    out.aeSeesEg = plays286().filter(p => p.cc === 'eg').every(p => offered286({ country: 'ae' }, p));
    // каталог 253
    const cat = businessCatalog253.filter(b => b.country === aeName);
    out.cat = cat.map(b => [b.id, b.name, b.type]);
    out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
    out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
    out.theatreList = theatres27528.filter(t => t.country === aeName).map(t => t.id);
    out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ201'));
    out.oldOk = businessCatalog253.slice(0, 194).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
    out.artists = concert292Data.artists.filter(a => a[2] === 'ae').length;
    // открытие: страна готова и в выборе; туристического направления ae нет
    out.ready = countryReady357('ae') && countriesOf().includes('ae') && !countryHidden357('ae');
    const sel = document.querySelector('#country');
    out.option = !!sel && [...sel.options].some(o => o.value === 'ae');
    out.tourAbroad = typeof tourAbroad103 !== 'undefined' && !!tourAbroad103.ae;
    out.dest = (tourDestinations102.ae || []).length;
    // праздники
    out.ram = [2024, 2025, 2026].map(y => holidayDate178('ae', y).toISOString().slice(0, 10));
    out.arCarn = holidayDate178('ar', 2024) && holidayDate178('ar', 2024).toISOString().slice(0, 10);
    out.reg = regionalHoliday178('ae', 'Дубай', 11) && regionalHoliday178('ae', 'Дубай', 11)[1];
    out.named = namedHolidays130.ae.join('|');
    out.cal = localCalendar99.ae[0];
    // частоты имён
    out.freq = !!(namesFreq271Data.countries.ae && namesFreq271Data.countries.ae.m);
    return out;
  }, BZ);
  check(r.name === 'ОАЭ', '4. countries.ae.name — «ОАЭ» (этой строкой помечены книги, пьесы и варианты дела)', r.name);
  check(r.ready && r.option, '4. открытие: ae готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.option]);
  check(!r.tourAbroad && r.dest >= 5, '4. tourAbroad103.ae убран, места поездок tourDestinations102.ae остаются', [r.tourAbroad, r.dest]);
  check(r.aeBooks === 13 && r.aePlays === 4, '4. клуб и студия в ae видят 13 книг и 4 пьесы', [r.aeBooks, r.aePlays]);
  check(r.plays2752 === 4, '4. студия 275.2 (plays2752) в ae: все 4 пьесы', r.plays2752);
  check(r.leak.every(n => n === 0), '4. в ru, kz, ke, ar, eg, ma, in, us новых эмиратских произведений в клубе и студии нет', r.leak);
  check(r.roleN.length === 0 && r.roleBad.length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex387 сходятся', [r.roleN, r.roleBad]);
  check(!r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новых пьес мужская или женская как в пьесе', [r.roleWrong, r.roleAll]);
  check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
  check(r.aePlays286 === 4 && r.offAe && r.aeSeesEg, '4. репертуар 286: театр ae предлагает 4 свои пьесы и по-прежнему египетские', [r.aePlays286, r.offAe, r.aeSeesEg]);
  check(r.offEg.every(x => x === false), '4. репертуар 286: театр eg эмиратских пьес не предлагает (общий язык сцены ae→eg — односторонний)', r.offEg);
  check(r.cat.length === 7 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 7 вариантов ae (BZ195…BZ201), прежние на месте', r.cat);
  check(r.kinds.BZ200 === 'cinema' && r.kinds.BZ201 === 'theatre' && !['cinema', 'theatre'].includes(r.kinds.BZ195), '4. профиль: BZ200 — кинотеатр, BZ201 — театр', r.kinds);
  check(r.theatreList.join() === 'BZ201' && r.e0145.every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
  check(r.artists === 10, '4. концерты: 10 артистов ae в каталоге игры', r.artists);
  check(r.ram.join() === '2024-03-11,2025-03-01,2026-02-18', '4. праздники: начало Рамадана — 11.03.2024, 01.03.2025, 18.02.2026 (на 11 дней раньше каждый год)', r.ram);
  check(r.arCarn === '2024-02-13', '4. попутно: карнавал Аргентины по Пасхе (13.02.2024; addedHolidays178.ar с 374 не приходил)', r.arCarn);
  check(r.reg === 'День памяти' && r.cal === 12 && r.named === 'День единения|Рамадан|День памяти', '4. праздники: День единения — декабрь, День памяти — ноябрь, названия в namedHolidays130', [r.reg, r.cal, r.named]);
  check(r.freq, '4. частоты имён ae в namesFreq271Data');

  // 4b. жизнь в ae
  await pg.evaluate(() => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '30'], ['country', 'ae']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30; s.cash = 1e9;
  });
  const k = await pg.evaluate((BZ) => {
    const out = { cc: s.country, city: s.housing && s.housing.city };
    const NOW = Math.max(filmNow269(), 2026 * 12);
    const f = filmsAvailable269({ country: 'ae', age: 30, now: NOW });
    out.filmsAe = f.filter(x => +x.id.slice(1) >= 606 && +x.id.slice(1) <= 615).length;
    out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(x => +x.id.slice(1) >= 606 && +x.id.slice(1) <= 615).length;
    out.filmsKid = filmsAvailable269({ country: 'ae', age: 8, now: NOW }).filter(x => +x.id.slice(1) >= 606 && +x.id.slice(1) <= 615).map(x => x.title);
    out.menu = {};
    for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
    out.names = {};
    for (const id of BZ) {
      const b = businessById253[id];
      try { out.names[id] = businessNames271('ae', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
    }
    const aids = new Set(), real = [];
    const y0 = s.year;
    for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('ae', 'Дубай', ym)) if (/^A04(7[2-9]|8[01])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
    out.aeArtists = [...aids]; out.scales = [...new Set(real)];
    let jo = 0; for (let ym = y0 * 12; ym < (y0 + 15) * 12; ym++) for (const c of concertsMonth292('eg', 'Каир', ym)) if (/^A04(7[2-9]|8[01])$/.test(c.aid)) jo++;
    out.cairo = jo;
    // частоты имён: 400 новорождённых мальчиков в ae — Хамдан встречается, Мубарак реже
    out.nameErr = '';
    try { const ns = []; for (let i = 0; i < 300; i++) { const p = person('Знакомый', 1, 'm', 'ae'); ns.push(p.name.split(' ')[0]); } out.ns = ns.length; } catch (e) { out.nameErr = e.message; }
    return out;
  }, BZ);
  check(k.cc === 'ae', '4. жизнь в ОАЭ началась (' + k.city + ')', k.cc);
  check(k.filmsAe === 10 && k.filmsRu === 10, '4. кино: взрослый в ae и в ru видит 10 новых фильмов (прокат «Любая»)', [k.filmsAe, k.filmsRu]);
  check(k.filmsKid.length === 1 && k.filmsKid[0] === 'Бабушкина ферма', '4. кино: ребёнку 8 лет — только «Бабушкина ферма» (6+)', k.filmsKid);
  const wantTypes = { culture253: ['BZ200', 'BZ201'], mixed253: ['BZ195'], food253: ['BZ196'], trade253: ['BZ197', 'BZ198'], lodging253: ['BZ199'] };
  check(Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. ae: в окнах видов дела есть все 7 новых вариантов', Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
  check(Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. ae: три названия без undefined у каждого нового варианта', k.names);
  check(k.aeArtists.length >= 3, '4. ae: в афише Дубая за 12 лет — не меньше трёх эмиратских артистов', k.aeArtists);
  check(k.scales.every(x => ['hall', 'arena'].includes(x)), '4. ae: масштабы — зал или арена', k.scales);
  check(typeof k.cairo === 'number', '4. eg: эмиратские артисты в Каире бывают редко (информативно: ' + k.cairo + ' за 15 лет)');
  check(!k.nameErr, '4. ae: имена людей собираются без ошибок', k.nameErr);

  // 4c. каждый новый вариант открывается, и 24 месяца идут без NaN
  const own = await pg.evaluate(async (BZ) => {
    const res = [];
    deathChance258 = () => 0; /* смерть героя посреди прогона закрыла бы следующие варианты — не то, что проверяем */
    for (const id of BZ) {
      const b0 = businessById253[id];
      try {
        s.cash = 1e9; s.pending = []; if ($('#modal').open) closeModal();
        if (s.enterprise152) { try { closeEnterprise152(); } catch (e) {} s.enterprise152 = null; }
        if (!startEnterprise152(b0.type, 'Проверка', id)) { res.push([id, 'не открылось', s.dead ? 'герой умер' : '', s.enterprise152 && s.enterprise152.status, String(enterpriseBlock152()), s.cash, s.age, s.country]); continue; }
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
  }, BZ);
  check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. ae: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);

  const club = await pg.evaluate(() => {
    const name = countries.ae.name;
    return catalog245.books.filter(w => w.minAge <= s.age && (w.country === 'Любая' || w.country === name)).filter(w => w.country === name).length;
  });
  check(club >= 13, '4. ae: у героя в пуле клуба — 13 книг для ОАЭ', club);

  check(errors.length === 0, '4. без ошибок страницы', errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
