// Проверки сборки 376 «Аргентина, Д3: культура и открытие» (образец — verify376_ar.js): фильмы (docs/films.csv → films269-data.js), книги и пьесы
// каталога 245 (fixes376-data.js, fixes376.js), артисты концертов 292 (docs/plans/concerts/artists.csv → concerts292-data.js), варианты своего
// дела 253 и театр (business376-data.js, docs/names271 → org271-data.js) и открытие страны (ready снят в countries-registry.js).
//   node tools/verify376_ar.js           — с индексом цен 294
//   INF=off node tools/verify376_ar.js   — без индекса
//   BASE=1 — index.html и файлы данных из REF (по умолчанию 48f70e78 — сборка 374, последняя с ar ready:false), новые файлы Д3 из index.html снимаются: падает.
//   ONLY=0,1,2,3,4,5 — только эти разделы.
// Разделы: 0 — подключение (порядок файлов, ?v=376, offline-assets, кэш 317.138, CHANGES-376, CLAUDE.md, text_audit, release-suite);
// 1 — фильмы: 11 новых (F0581…), прежние на месте, поля, нет повторов; 2 — книги и пьесы: 17 книг (B1295…), 5 пьес (P0659…), playMeta286,
// пол ролей; 3 — артисты: 14 из Аргентины (A0444…), регион za–ar, builder --check; 4 — браузер: клуб, студия, репертуар, кино, концерты Буэнос-Айрес,
// свои дела (8 вариантов, 24 мес.), названия, события театра; другие страны не видят аргентинских книг и пьес; 5 — открытие: ar готова
// (countriesOf, выбор страны), паспорт CC=ar --check-new — выход 0.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const BASE = process.env.BASE === '1', REF = process.env.REF || '48f70e78' /* сборка 371 — до 376 (после перекладки; прежде 67e8e71b — 370) */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const OLDINDEX = git('index.html');
const INDEX = BASE ? OLDINDEX.replace(/<script src="(business376-data|fixes376-data|fixes376)\.js[^"]*"><\/script>/g, '') : local('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
const AR_FILMS = ['Официальная версия', 'Ночь карандашей', 'Юг', 'Сожжённые деньги', 'Девятая королева', 'Сын невесты', 'Мелкие истории', 'Святая девочка', 'Луна Авельянеды', 'Китайская сказка', 'Мятежная Патагония', 'Настольный футбол', 'Клан', 'Женщина без головы'];
const AR_ARTISTS = ['Mercedes Sosa', 'Gustavo Cerati', 'Charly García', 'Fito Páez', 'Los Fabulosos Cadillacs', 'Divididos', 'Babasónicos', 'Bajofondo', 'Tini', 'Bizarrap', 'María Becerra', 'Duki', 'Nicki Nicole', 'Lali'];
const BZ = ['BZ187', 'BZ188', 'BZ189', 'BZ190', 'BZ191', 'BZ192', 'BZ193', 'BZ194'];

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business376-data.js'), iF = order.indexOf('fixes376-data.js');
  check(iB > 0 && order[iB - 1] === 'business372-data.js', '0. business376-data.js — сразу после business372-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes372.js' && order[iF + 1] === 'fixes376.js', '0. fixes376-data.js и fixes376.js — парой сразу после fixes372.js');
  check(iF > 0 && order.indexOf('fixes27599.js') < iF && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes376; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business376-data.js — после каталога 253, перед событиями 254 и fixes27528.js (E0145/E0146 подхватят театр)');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'business376-data.js', 'fixes376-data.js', 'fixes376.js', 'countries-registry.js', 'tour-abroad103.js', 'names271-freq-data.js'];
  check(F.every(f => +v(f) >= 376), '0. ?v=376 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business376-data.js', 'fixes376-data.js', 'fixes376.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(/life-offline-317\.(14[4-9]|1[5-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.144 или новее');
  check(/fixes376-data\.js'/.test(rd('tools/text_audit.py') || '') && /business376-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes376-data.js и business376-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes376.js') || '') + (rd('fixes376-data.js') || '') + (rd('business376-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-376.txt') || '').length > 500, '0. CHANGES-376.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Аргентина, Д3: культура и открытие с 376/.test(claude) && /376 «Аргентина, Д3/.test(claude.split('\n## ')[0])), '0. CLAUDE.md: 376 наверху и раздел в «Как устроен код»');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify376_ar/.test(rs) && /CC=ar REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify376_ar и verify_newcountry для ar');
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
const films = on(1) || on(4) ? filmsOf(rd('films269-data.js')) : [];
const oldFilms = on(1) ? filmsOf(git('films269-data.js')) : [];
if (on(1)) {
  const ar = films.filter(f => AR_FILMS.includes(f.title) && f.origin === 'Аргентина' && f.id >= 'F0592');
  check(ar.length === 14, '1. фильмы: 14 аргентинских (F0592…)', ar.length);
  check(films.filter(f => f.origin === 'Аргентина').length === 17, '1. фильмы: всего 17 аргентинских (3 прежних и 14 новых)', films.filter(f => f.origin === 'Аргентина').length);
  const added = films.slice(oldFilms.length, oldFilms.length + 14) /* 387: после F0605 — эмиратские F0606… */;
  check(!BASE ? added.length === 14 && added.every((f, i) => f.id === 'F' + String(592 + i).padStart(4, '0')) : false, '1. фильмы: новые id идут подряд после F0591', added.slice(0, 2).map(f => f.id));
  check(oldFilms.every((o, i) => { const f = films[i]; return f && f.id === o.id && f.title === o.title && f.year === o.year && f.director === o.director && f.origin === o.origin && f.genre === o.genre && f.minAge === o.minAge && f.summary === o.summary; }), '1. фильмы: прежние строки на своих местах');
  check(added.length > 0 && added.every(f => f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1970 && f.year <= 2025 && f.origin === 'Аргентина'), '1. фильмы: поля заполнены, страна «Аргентина», прокат «Любая»');
  check(added.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(added.every(f => !have.has(key(f.title))) && new Set(added.map(f => key(f.title))).size === added.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const byYear = Object.fromEntries(added.map(f => [f.title, f.year + ' ' + f.director]));
  check(byYear['Девятая королева'] === '2000 Фабиан Бьелинский' && byYear['Сын невесты'] === '2001 Хуан Хосе Кампанелья' && byYear['Официальная версия'] === '1985 Луис Пуэнсо' && byYear['Настольный футбол'] === '2013 Хуан Хосе Кампанелья' && byYear['Клан'] === '2015 Пабло Траперо', '1. фильмы: контрольные пары год + режиссёр', byYear);
}

// ---------- 2. книги и пьесы ----------
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', BASE ? '' : ['fixes355-data.js', 'fixes355.js', 'fixes362-data.js', 'fixes362.js', 'fixes372-data.js', 'fixes372.js', 'fixes376-data.js', 'fixes376.js'].map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2) || on(4)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '') + ';return {catalog245, playMeta286, books376: typeof books376 === "undefined" ? [] : books376, plays376: typeof plays376 === "undefined" ? [] : plays376};')();
  global.__cat = cat;
}
if (on(2)) {
  const { catalog245: c, playMeta286: meta, books376, plays376 } = global.__cat;
  const arB = c.books.filter(b => b.country === 'Аргентина'), arP = c.plays.filter(p => p.country === 'Аргентина');
  check(arB.length === 17 && books376.length === 17, '2. книги: 17 аргентинских', arB.length);
  check(arP.length === 5 && plays376.length === 5, '2. пьесы: 5 аргентинских', arP.length);
  check(books376.every((b, i) => b.id === 'B' + (1312 + i)) && plays376.every((p, i) => p.id === 'P' + String(664 + i).padStart(4, '0')), '2. id идут подряд после B1311 и P0663');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const keys = c.books.map(x => (x.title + '|' + x.author).toLowerCase());
  check(new Set(keys).size === keys.length, '2. книги: пары «название + автор» не повторяются');
  const pt = c.plays.map(x => x.title.toLowerCase().replace(/ё/g, 'е'));
  check(plays376.every(p => pt.filter(t => t === p.title.toLowerCase().replace(/ё/g, 'е')).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check([...books376, ...plays376].every(x => x.title && x.author && x.country === 'Аргентина' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books376.every(x => x.children ? x.minAge === 6 : [12, 14, 16].includes(x.minAge)) && books376.filter(x => x.children).length === 1, '2. книги: детская — с 6 (одна), взрослые — с 12/14/16');
  check(plays376.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays376.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books376.map(b => b.author)), need = ['Хорхе Луис Борхес', 'Хулио Кортасар', 'Эрнесто Сабато', 'Хосе Эрнандес', 'Адольфо Бьой Касарес', 'Мануэль Пуиг', 'Орасио Кирога', 'Роберто Арльт'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays376.some(p => p.title === 'Мой сын — доктор') && plays376.some(p => p.author === 'Роберто Косса') && plays376.some(p => p.author === 'Гризельда Гамбаро'), '2. пьесы: Санчес, Косса и Гамбаро');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const src = rd('concerts292-data.js'), oldSrc = git('concerts292-data.js');
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(src), O = ev(oldSrc);
  const ar = D.artists.filter(a => a[2] === 'ar');
  check(ar.length === 14 && AR_ARTISTS.every(n => ar.some(a => a[1] === n)), '3. артисты: 14 аргентинских на месте', ar.map(a => a[1]));
  check(D.artists.length === O.artists.length + (BASE ? 0 : 94) /* 387: и 10 эмиратских A0472…; 399: и 15 филиппинских A0482…; 579: и 13 перуанских A0650…; 582: и 14 нигерийских A0670…; 597: и 14 новозеландских A0700…; 598: и 14 сингапурских A0720… */ && O.artists.every((a, i) => JSON.stringify(D.artists[i]) === JSON.stringify(a)), '3. артисты: прежние строки на своих местах, новые — в конце');
  check(ar.length > 0 && ar.every(a => /^A04(5[89]|6\d|7[01])$/.test(a[0]) && a[3] === '' && a[4] === 0 && D.genres[a[5]] && a[6] >= 1960 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0458…, жанр, годы, масштаб (зал или арена; стадионов нет)');
  check((D.tour.regions || []).some(r => r.includes('ar') && r.includes('es') && r.includes('mx')) && (D.tour.regions || []).some(r => r.includes('ar') && r.includes('br')), '3. регионы ar–es–mx и ar–br в таблице гастролей');
  const names = new Set(D.black);
  check(AR_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /ar–es–mx/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионах ar–es–mx и ar–br');
  let chk = ''; try { chk = cp.execSync('python3 tools/concerts292_build.py --check', { cwd: ROOT }).toString(); } catch (e) { chk = 'FAIL ' + e.message; }
  check(BASE || /собрано из текущих данных/.test(chk), '3. concerts292_build.py --check', chk);
}

// ---------- 5. открытие ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*ar:\{[^\n]*ready:false/.test(reg) && /\n\s*ar:\{/.test(reg), '5. countries-registry.js: у ar снят ready:false');
  let pass2 = { ok: false, out: '' };
  try { pass2 = { ok: true, out: cp.execSync('node tools/country_passport.js --check-new', { cwd: ROOT, env: Object.assign({}, process.env, { CC: 'ar' }), stdio: ['ignore', 'pipe', 'pipe'] }).toString() }; } catch (e) { pass2 = { ok: false, out: String(e.stdout || e.message) }; }
  check(!BASE && pass2.ok && /дыр нет/.test(pass2.out), '5. паспорт CC=ar --check-new — выход 0, дыр нет', pass2.out.slice(-400));
  let chk = ''; try { chk = cp.execSync('node tools/country_passport.js --check', { cwd: ROOT }).toString(); } catch (e) { chk = 'FAIL ' + String(e.stdout || e.message).slice(-300); }
  check(!/^FAIL/.test(chk), '5. паспорт --check (все готовые, с ar) — выход 0', chk);
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'ar\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(BASE ? false : !!lib && lib.all.includes('ar') && lib.all.length >= 32 /* 579 по проверке: и следующие страны; 582: и ng; 387: и ae; 399: и ph; 579: и pe */ && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: ALL — 28 стран с ar, ORIG25 — 25, ar — новая', lib);
  let py = ''; try { py = cp.execSync('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"', { cwd: ROOT }).toString(); } catch (e) {}
  check(!BASE && /\bar\b/.test(py.split('|')[0]) && !/\bar\b/.test(py.split('|')[1] || 'ar') /* 579 по проверке: неготовые ng, jm, mn, nz (569–573) — в PENDING; ar там нет */, '5. tools/lib/countries.py: ar в ALL, не в PENDING', py.trim());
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
    else if (BASE && /^(films269-data|concerts292-data|org271-data|countries-registry|tour-abroad103|names271-freq-data)\.js$/.test(rel)) body = Buffer.from(git(rel));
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
    const arName = countries.ar.name; out.name = arName;
    const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
    out.arBooks = pool('ar', 'book').filter(i => +i.slice(1) >= 1312).length;
    out.arPlays = pool('ar', 'play').filter(i => +i.slice(1) >= 664).length;
    out.leak = ['ru', 'kz', 'ke', 'es', 'mx', 'us'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(i => (i[0] === 'B' && +i.slice(1) >= 1312) || (i[0] === 'P' && +i.slice(1) >= 664)).length);
    out.plays2752 = typeof plays2752 === 'function' ? plays2752('ar').filter(p => +p.id.slice(1) >= 664).length : -1;
    out.roleN = plays376.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
    out.roleBad = [...roleSex376.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex376.m.filter(r => roleSex2752(r) !== 'm')];
    const EXP = { 'Олегарио': 'm', 'Хулио': 'm', 'Лусия': 'f', 'Зоило': 'm', 'Робустиана': 'f', 'Долорес': 'f', 'Стефано': 'm', 'Жена': 'f', 'Сын': 'm', 'Нона': 'f', 'Чичо': 'm', 'Аньюла': 'f', 'Кармело': 'm', 'Марта': 'f', 'Мартин': 'm', 'Франко': 'm', 'Эмма': 'f' };
    out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
    out.roleAll = plays376.flatMap(p => p.roles).every(r => r in EXP);
    out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
    // репертуар 286: пьесы ar видит театр ar; общий язык сцены ar → es, mx (374) — испанские пьесы; театр es аргентинских пьес берёт (es → mx, но не ar: односторонний)
    const kep = plays286().filter(p => p.cc === 'ar');
    out.arPlays286 = kep.length;
    out.offAr = kep.every(p => offered286({ country: 'ar' }, p));
    out.offEs = kep.map(p => offered286({ country: 'es' }, p));
    out.arSeesEs = plays286().filter(p => p.cc === 'es').every(p => offered286({ country: 'ar' }, p));
    // каталог 253
    const cat = businessCatalog253.filter(b => b.country === arName);
    out.cat = cat.map(b => [b.id, b.name, b.type]);
    out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
    out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
    out.theatreList = theatres27528.filter(t => t.country === arName).map(t => t.id);
    out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ194'));
    out.oldOk = businessCatalog253.slice(0, 186).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
    out.artists = concert292Data.artists.filter(a => a[2] === 'ar').length;
    // открытие: страна готова и в выборе
    out.ready = countryReady357('ar') && countriesOf().includes('ar') && !countryHidden357('ar');
    const sel = document.querySelector('#country');
    out.option = !!sel && [...sel.options].some(o => o.value === 'ar');
    return out;
  }, BZ);
  check(r.ready && r.option, '4. открытие: ar готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.option]);
  check(r.arBooks === 17 && r.arPlays === 5, '4. клуб и студия в ar видят 17 книг и 5 пьес', [r.arBooks, r.arPlays]);
  check(r.plays2752 === 5, '4. студия 275.2 (plays2752) в ar: все 5 пьес', r.plays2752);
  check(r.leak.every(n => n === 0), '4. в ru, kz, ke, es, mx, us новых аргентинских произведений в клубе и студии нет', r.leak);
  check(r.roleN.length === 0 && r.roleBad.length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex376 сходятся', [r.roleN, r.roleBad]);
  check(!r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новых пьес мужская или женская как в пьесе', [r.roleWrong, r.roleAll]);
  check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
  check(r.arPlays286 === 5 && r.offAr && r.arSeesEs, '4. репертуар 286: театр ar предлагает 5 своих пьес и по-прежнему испанские', [r.arPlays286, r.offAr, r.arSeesEs]);
  check(r.offEs.every(x => x === false), '4. репертуар 286: театр es аргентинских пьес не предлагает (общий язык сцены ar→es — односторонний)', r.offEs);
  check(r.cat.length === 8 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 8 вариантов ar (BZ187…BZ194), прежние на месте', r.cat);
  check(r.kinds.BZ193 === 'cinema' && r.kinds.BZ194 === 'theatre' && !['cinema', 'theatre'].includes(r.kinds.BZ189), '4. профиль: BZ193 — кинотеатр, BZ194 — театр', r.kinds);
  check(r.theatreList.join() === 'BZ194' && r.e0145.every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
  check(r.artists === 14, '4. концерты: 14 артистов ar в каталоге игры', r.artists);

  // 4b. жизнь в ar
  await pg.evaluate(() => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '30'], ['country', 'ar']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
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
    // 373: год новой жизни — rnd(2020, 2030) без зерна; «Клан» (2015) и прочие вышли раньше, но смотрим из 2026 года.
    const NOW = Math.max(filmNow269(), 2026 * 12);
    const f = filmsAvailable269({ country: 'ar', age: 30, now: NOW });
    out.filmsAr = f.filter(x => +x.id.slice(1) >= 592 && +x.id.slice(1) <= 605).length;
    out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(x => +x.id.slice(1) >= 592 && +x.id.slice(1) <= 605).length;
    out.filmsKid = filmsAvailable269({ country: 'ar', age: 8, now: NOW }).filter(x => +x.id.slice(1) >= 592 && +x.id.slice(1) <= 605).map(x => x.title);
    out.menu = {};
    for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
    out.names = {};
    for (const id of BZ) {
      const b = businessById253[id];
      try { out.names[id] = businessNames271('ar', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
    }
    const aids = new Set(), real = [];
    const y0 = s.year;
    for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('ar', 'Буэнос-Айрес', ym)) if (/^A04(5[89]|6\d|7[01])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
    out.arArtists = [...aids]; out.scales = [...new Set(real)];
    let jo = 0; for (let ym = y0 * 12; ym < (y0 + 15) * 12; ym++) for (const c of concertsMonth292('es', 'Мадрид', ym)) if (/^A04(5[89]|6\d|7[01])$/.test(c.aid)) jo++;
    out.madrid = jo;
    return out;
  }, BZ);
  check(k.cc === 'ar', '4. жизнь в Аргентине началась (' + k.city + ')', k.cc);
  check(k.filmsAr === 14 && k.filmsRu === 14, '4. кино: взрослый в ar и в ru видит 14 новых фильмов (прокат «Любая»)', [k.filmsAr, k.filmsRu]);
  check(k.filmsKid.length === 1 && k.filmsKid[0] === 'Настольный футбол', '4. кино: ребёнку 8 лет — только «Настольный футбол» (6+)', k.filmsKid);
  const wantTypes = { culture253: ['BZ193', 'BZ194'], mixed253: ['BZ189'], food253: ['BZ187', 'BZ188', 'BZ190'], lodging253: ['BZ192'], farm253: ['BZ191'] };
  check(Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. ar: в окнах видов дела есть все 8 новых вариантов', Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
  check(Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. ar: три названия без undefined у каждого нового варианта', k.names);
  check(k.arArtists.length >= 3, '4. ar: в афише Буэнос-Айреса за 12 лет — не меньше трёх аргентинских артистов', k.arArtists);
  check(k.scales.every(x => ['hall', 'arena'].includes(x)), '4. ar: масштабы — зал или арена', k.scales);
  check(typeof k.madrid === 'number', '4. es: аргентинские артисты в Мадриде бывают редко (информативно: ' + k.madrid + ' за 15 лет)');

  // 4c. каждый новый вариант открывается, и 24 месяца идут без NaN
  const own = await pg.evaluate(async (BZ) => {
    const res = [];
    deathChance258 = () => 0; /* смерть героя посреди прогона закрыла бы следующие варианты — не то, что проверяем */
    for (const id of BZ) {
      const b0 = businessById253[id];
      try {
        s.cash = 1e13 /* высокая инфляция Аргентины: к восьмому году прогона взнос фермы или лоджа больше миллиарда */; s.pending = []; if ($('#modal').open) closeModal();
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
  check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. ar: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);

  const club = await pg.evaluate(() => {
    const name = countries.ar.name;
    return catalog245.books.filter(w => w.minAge <= s.age && (w.country === 'Любая' || w.country === name)).filter(w => w.country === name).length;
  });
  check(club >= 17, '4. ar: у 30-летнего героя в пуле клуба — 17 аргентинских книг', club);

  check(errors.length === 0, '4. без ошибок страницы', errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
