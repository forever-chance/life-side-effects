// Проверки сборки 372 «Кения, Д3: культура и открытие» (образец — verify362_kz.js): фильмы (docs/films.csv → films269-data.js), книги и пьесы
// каталога 245 (fixes372-data.js, fixes372.js), артисты концертов 292 (docs/plans/concerts/artists.csv → concerts292-data.js), варианты своего
// дела 253 и театр (business372-data.js, docs/names271 → org271-data.js) и открытие страны (ready снят в countries-registry.js).
//   node tools/verify372_ke.js           — с индексом цен 294
//   INF=off node tools/verify372_ke.js   — без индекса
//   BASE=1 — index.html и файлы данных из REF (по умолчанию c7b208c8 — сборка 371; до перекладки на 371 — 67e8e71b, сборка 370), новые файлы Д3 из index.html снимаются: падает.
//   ONLY=0,1,2,3,4,5 — только эти разделы.
// Разделы: 0 — подключение (порядок файлов, ?v=372, offline-assets, кэш 317.138, CHANGES-372, CLAUDE.md, text_audit, release-suite);
// 1 — фильмы: 11 новых (F0581…), прежние на месте, поля, нет повторов; 2 — книги и пьесы: 17 книг (B1295…), 5 пьес (P0659…), playMeta286,
// пол ролей; 3 — артисты: 14 из Кении (A0444…), регион za–ke, builder --check; 4 — браузер: клуб, студия, репертуар, кино, концерты Найроби,
// свои дела (8 вариантов, 24 мес.), названия, события театра; другие страны не видят кенийских книг и пьес; 5 — открытие: ke готова
// (countriesOf, выбор страны), паспорт CC=ke --check-new — выход 0.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'c7b208c8' /* сборка 371 — до 372 (после перекладки; прежде 67e8e71b — 370) */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const OLDINDEX = git('index.html');
const INDEX = BASE ? OLDINDEX.replace(/<script src="(business372-data|fixes372-data|fixes372)\.js[^"]*"><\/script>/g, '') : local('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
const KE_FILMS = ['Сайкати', 'Опасная связь', 'Соул бой', 'Найроби: половина жизни', 'Что-то необходимое', 'Ни сиси', 'Кати Кати', 'Рафики', 'Супа Модо', 'Субира', 'Шимони'];
const KE_ARTISTS = ['Sauti Sol', 'Bien', 'Eric Wainaina', 'Nameless', 'Jua Cali', 'Nyashinski', 'Khaligraph Jones', 'Octopizzo', 'Otile Brown', 'Bensoul', 'Akothee', 'Suzanna Owiyo', 'Them Mushrooms', 'Ayub Ogada'];
const BZ = ['BZ179', 'BZ180', 'BZ181', 'BZ182', 'BZ183', 'BZ184', 'BZ185', 'BZ186'];

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business372-data.js'), iF = order.indexOf('fixes372-data.js');
  check(iB > 0 && order[iB - 1] === 'business362-data.js', '0. business372-data.js — сразу после business362-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes362.js' && order[iF + 1] === 'fixes372.js', '0. fixes372-data.js и fixes372.js — парой сразу после fixes362.js');
  check(iF > 0 && order.indexOf('fixes27599.js') < iF && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes372; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business372-data.js — после каталога 253, перед событиями 254 и fixes27528.js (E0145/E0146 подхватят театр)');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'business372-data.js', 'fixes372-data.js', 'fixes372.js', 'countries-registry.js'];
  check(F.every(f => +v(f) >= 372), '0. ?v=372 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business372-data.js', 'fixes372-data.js', 'fixes372.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(/life-offline-317\.(13[8-9]|1[4-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.138 или новее');
  check(/fixes372-data\.js'/.test(rd('tools/text_audit.py') || '') && /business372-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes372-data.js и business372-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes372.js') || '') + (rd('fixes372-data.js') || '') + (rd('business372-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-372.txt') || '').length > 500, '0. CHANGES-372.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Кения, Д3: культура и открытие с 372/.test(claude) && /372 «Кения, Д3/.test(claude.split('\n## ')[0])), '0. CLAUDE.md: 372 наверху и раздел в «Как устроен код»');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify372_ke/.test(rs) && /CC=ke REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify372_ke и verify_newcountry для ke');
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
const films = on(1) || on(4) ? filmsOf(rd('films269-data.js')) : [];
const oldFilms = on(1) ? filmsOf(git('films269-data.js')) : [];
if (on(1)) {
  const ke = films.filter(f => KE_FILMS.includes(f.title) && f.origin === 'Кения' && f.id >= 'F0581');
  check(ke.length === 11, '1. фильмы: 11 кенийских (F0581…)', ke.length);
  const added = films.slice(oldFilms.length, oldFilms.length + 11) /* 376: после F0591 — аргентинские F0592… */;
  check(!BASE ? added.length === 11 && added.every((f, i) => f.id === 'F' + String(581 + i).padStart(4, '0')) : false, '1. фильмы: новые id идут подряд после F0580', added.slice(0, 2).map(f => f.id));
  check(oldFilms.every((o, i) => { const f = films[i]; return f && f.id === o.id && f.title === o.title && f.year === o.year && f.director === o.director && f.origin === o.origin && f.genre === o.genre && f.minAge === o.minAge && f.summary === o.summary; }), '1. фильмы: прежние строки на своих местах');
  check(added.length > 0 && added.every(f => f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1990 && f.year <= 2025 && f.origin === 'Кения'), '1. фильмы: поля заполнены, страна «Кения», прокат «Любая»');
  check(added.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(added.every(f => !have.has(key(f.title))) && new Set(added.map(f => key(f.title))).size === added.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const byYear = Object.fromEntries(added.map(f => [f.title, f.year + ' ' + f.director]));
  check(byYear['Рафики'] === '2018 Ванури Кахиу' && byYear['Найроби: половина жизни'] === '2012 Дэвид «Тош» Гитонга' && byYear['Супа Модо'] === '2018 Ликарион Вайнайна' && byYear['Сайкати'] === '1992 Энн Мунгаи', '1. фильмы: контрольные пары год + режиссёр', byYear);
}

// ---------- 2. книги и пьесы ----------
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', BASE ? '' : ['fixes355-data.js', 'fixes355.js', 'fixes362-data.js', 'fixes362.js', 'fixes372-data.js', 'fixes372.js'].map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2) || on(4)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '') + ';return {catalog245, playMeta286, books372: typeof books372 === "undefined" ? [] : books372, plays372: typeof plays372 === "undefined" ? [] : plays372};')();
  global.__cat = cat;
}
if (on(2)) {
  const { catalog245: c, playMeta286: meta, books372, plays372 } = global.__cat;
  const keB = c.books.filter(b => b.country === 'Кения'), keP = c.plays.filter(p => p.country === 'Кения');
  check(keB.length === 17 && books372.length === 17, '2. книги: 17 кенийских', keB.length);
  check(keP.length === 5 && plays372.length === 5, '2. пьесы: 5 кенийских', keP.length);
  check(books372.every((b, i) => b.id === 'B' + (1295 + i)) && plays372.every((p, i) => p.id === 'P' + String(659 + i).padStart(4, '0')), '2. id идут подряд после B1294 и P0658');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const keys = c.books.map(x => (x.title + '|' + x.author).toLowerCase());
  check(new Set(keys).size === keys.length, '2. книги: пары «название + автор» не повторяются');
  const pt = c.plays.map(x => x.title.toLowerCase().replace(/ё/g, 'е'));
  check(plays372.every(p => pt.filter(t => t === p.title.toLowerCase().replace(/ё/g, 'е')).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check([...books372, ...plays372].every(x => x.title && x.author && x.country === 'Кения' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books372.every(x => x.children ? x.minAge === 6 : [12, 14, 16].includes(x.minAge)) && books372.filter(x => x.children).length === 1, '2. книги: детская — с 6 (одна), взрослые — с 12/14/16');
  check(plays372.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays372.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books372.map(b => b.author)), need = ['Нгуги ва Тхионго', 'Маргарет Огола', 'Мейджа Мванги', 'Грейс Огот', 'Бинйаванга Вайнайна', 'Ивонн Адхиамбо Овуор', 'Вангари Маатаи'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays372.some(p => p.title === 'Я женюсь, когда захочу') && plays372.some(p => p.author === 'Фрэнсис Имбуга'), '2. пьесы: Нгуги ва Тхионго и Фрэнсис Имбуга');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const src = rd('concerts292-data.js'), oldSrc = git('concerts292-data.js');
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(src), O = ev(oldSrc);
  const ke = D.artists.filter(a => a[2] === 'ke');
  check(ke.length === 14 && KE_ARTISTS.every(n => ke.some(a => a[1] === n)), '3. артисты: 14 кенийских на месте', ke.map(a => a[1]));
  check(D.artists.length === O.artists.length + (BASE ? 0 : 108) /* 376: и 14 аргентинских A0458…; 387: и 10 эмиратских A0472…; 399: и 15 филиппинских A0482…; 579: и 13 перуанских A0650…; 582: и 14 нигерийских A0670…; 597: и 14 новозеландских A0700…; 598: и 14 сингапурских A0720… */ && O.artists.every((a, i) => JSON.stringify(D.artists[i]) === JSON.stringify(a)), '3. артисты: прежние строки на своих местах, новые — в конце');
  check(ke.length > 0 && ke.every(a => /^A04(4[4-9]|5[0-7])$/.test(a[0]) && a[3] === '' && a[4] === 0 && D.genres[a[5]] && a[6] >= 1970 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0444…, жанр, годы, масштаб (зал или арена; стадионов нет)');
  check((D.tour.regions || []).some(r => r.includes('za') && r.includes('ke')), '3. регион za–ke в таблице гастролей');
  const names = new Set(D.black);
  check(KE_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /za–ke/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионе za–ke');
  let chk = ''; try { chk = cp.execSync('python3 tools/concerts292_build.py --check', { cwd: ROOT }).toString(); } catch (e) { chk = 'FAIL ' + e.message; }
  check(BASE || /собрано из текущих данных/.test(chk), '3. concerts292_build.py --check', chk);
}

// ---------- 5. открытие ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*ke:\{[^\n]*ready:false/.test(reg) && /\n\s*ke:\{/.test(reg), '5. countries-registry.js: у ke снят ready:false');
  let pass2 = { ok: false, out: '' };
  try { pass2 = { ok: true, out: cp.execSync('node tools/country_passport.js --check-new', { cwd: ROOT, env: Object.assign({}, process.env, { CC: 'ke' }), stdio: ['ignore', 'pipe', 'pipe'] }).toString() }; } catch (e) { pass2 = { ok: false, out: String(e.stdout || e.message) }; }
  check(!BASE && pass2.ok && /дыр нет/.test(pass2.out), '5. паспорт CC=ke --check-new — выход 0, дыр нет', pass2.out.slice(-400));
  let chk = ''; try { chk = cp.execSync('node tools/country_passport.js --check', { cwd: ROOT }).toString(); } catch (e) { chk = 'FAIL ' + String(e.stdout || e.message).slice(-300); }
  check(!/^FAIL/.test(chk), '5. паспорт --check (все готовые, с ke) — выход 0', chk);
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'ke\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(BASE ? false : !!lib && lib.all.includes('ke') && lib.all.length >= 32 /* 579 по проверке: и следующие страны; 582: и ng; 579: и pe; 376: и ar; 387: и ae; 399: и ph */ && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: ALL — 27 стран с ke, ORIG25 — 25, ke — новая', lib);
  let py = ''; try { py = cp.execSync('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"', { cwd: ROOT }).toString(); } catch (e) {}
  check(!BASE && /\bke\b/.test(py.split('|')[0]) && !/\bke\b/.test(py.split('|')[1] || 'ke') /* 579 по проверке: неготовые ng, jm, mn, nz (569–573) — в PENDING; ke там нет */, '5. tools/lib/countries.py: ke в ALL, не в PENDING', py.trim());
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
    else if (BASE && /^(films269-data|concerts292-data|org271-data|countries-registry)\.js$/.test(rel)) body = Buffer.from(git(rel));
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
    const keName = countries.ke.name; out.name = keName;
    const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
    out.keBooks = pool('ke', 'book').filter(i => +i.slice(1) >= 1295).length;
    out.kePlays = pool('ke', 'play').filter(i => +i.slice(1) >= 659).length;
    out.leak = ['ru', 'kz', 'za', 'uk', 'us'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(i => (i[0] === 'B' && +i.slice(1) >= 1295) || (i[0] === 'P' && +i.slice(1) >= 659)).length);
    out.plays2752 = typeof plays2752 === 'function' ? plays2752('ke').filter(p => +p.id.slice(1) >= 659).length : -1;
    out.roleN = plays372.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
    out.roleBad = [...roleSex372.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex372.m.filter(r => roleSex2752(r) !== 'm')];
    out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
    // репертуар 286: пьесы ke видит театр ke; общий язык сцены ke → uk, us, za (370) — английские пьесы; театр uk кенийских не берёт
    const kep = plays286().filter(p => p.cc === 'ke');
    out.kePlays286 = kep.length;
    out.offKe = kep.every(p => offered286({ country: 'ke' }, p));
    out.offUk = kep.map(p => offered286({ country: 'uk' }, p));
    out.keSeesUk = plays286().filter(p => p.cc === 'uk').every(p => offered286({ country: 'ke' }, p));
    // каталог 253
    const cat = businessCatalog253.filter(b => b.country === keName);
    out.cat = cat.map(b => [b.id, b.name, b.type]);
    out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
    out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
    out.theatreList = theatres27528.filter(t => t.country === keName).map(t => t.id);
    out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ186'));
    out.oldOk = businessCatalog253.slice(0, 178).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
    out.artists = concert292Data.artists.filter(a => a[2] === 'ke').length;
    // открытие: страна готова и в выборе
    out.ready = countryReady357('ke') && countriesOf().includes('ke') && !countryHidden357('ke');
    const sel = document.querySelector('#country');
    out.option = !!sel && [...sel.options].some(o => o.value === 'ke');
    return out;
  }, BZ);
  check(r.ready && r.option, '4. открытие: ke готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.option]);
  check(r.keBooks === 17 && r.kePlays === 5, '4. клуб и студия в ke видят 17 книг и 5 пьес', [r.keBooks, r.kePlays]);
  check(r.plays2752 === 5, '4. студия 275.2 (plays2752) в ke: все 5 пьес', r.plays2752);
  check(r.leak.every(n => n === 0), '4. в ru, kz, za, uk, us новых кенийских произведений в клубе и студии нет', r.leak);
  check(r.roleN.length === 0 && r.roleBad.length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex372 сходятся', [r.roleN, r.roleBad]);
  check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
  check(r.kePlays286 === 5 && r.offKe && r.keSeesUk, '4. репертуар 286: театр ke предлагает 5 своих пьес и по-прежнему английские', [r.kePlays286, r.offKe, r.keSeesUk]);
  check(r.offUk.every(x => x === false), '4. репертуар 286: театр uk кенийских пьес не предлагает (общий язык сцены ke→uk — односторонний)', r.offUk);
  check(r.cat.length === 8 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 8 вариантов ke (BZ179…BZ186), прежние на месте', r.cat);
  check(r.kinds.BZ185 === 'cinema' && r.kinds.BZ186 === 'theatre' && !['cinema', 'theatre'].includes(r.kinds.BZ180), '4. профиль: BZ185 — кинотеатр, BZ186 — театр', r.kinds);
  check(r.theatreList.join() === 'BZ186' && r.e0145.every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
  check(r.artists === 14, '4. концерты: 14 артистов ke в каталоге игры', r.artists);

  // 4b. жизнь в ke
  await pg.evaluate(() => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '30'], ['country', 'ke']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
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
    // 373: год новой жизни — rnd(2020, 2030) без зерна; «Шимони» (2022) в 2020–2022 ещё не вышел — смотрим из 2026 года.
    const NOW = Math.max(filmNow269(), 2026 * 12);
    const f = filmsAvailable269({ country: 'ke', age: 30, now: NOW });
    out.filmsKe = f.filter(x => +x.id.slice(1) >= 581 && +x.id.slice(1) <= 591).length;
    out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(x => +x.id.slice(1) >= 581 && +x.id.slice(1) <= 591).length;
    out.filmsKid = filmsAvailable269({ country: 'ke', age: 8, now: NOW }).filter(x => +x.id.slice(1) >= 581 && +x.id.slice(1) <= 591).map(x => x.title);
    out.menu = {};
    for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
    out.names = {};
    for (const id of BZ) {
      const b = businessById253[id];
      try { out.names[id] = businessNames271('ke', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
    }
    const aids = new Set(), real = [];
    const y0 = s.year;
    for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('ke', 'Найроби', ym)) if (/^A04(4[4-9]|5[0-7])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
    out.keArtists = [...aids]; out.scales = [...new Set(real)];
    let jo = 0; for (let ym = y0 * 12; ym < (y0 + 15) * 12; ym++) for (const c of concertsMonth292('za', 'Йоханнесбург', ym)) if (/^A04(4[4-9]|5[0-7])$/.test(c.aid)) jo++;
    out.joburg = jo;
    return out;
  }, BZ);
  check(k.cc === 'ke', '4. жизнь в Кении началась (' + k.city + ')', k.cc);
  check(k.filmsKe === 11 && k.filmsRu === 11, '4. кино: взрослый в ke и в ru видит 11 новых фильмов (прокат «Любая»)', [k.filmsKe, k.filmsRu]);
  check(k.filmsKid.length === 1 && k.filmsKid[0] === 'Супа Модо', '4. кино: ребёнку 8 лет — только «Супа Модо» (6+)', k.filmsKid);
  const wantTypes = { culture253: ['BZ185', 'BZ186'], mixed253: ['BZ180'], food253: ['BZ179'], service253: ['BZ183'], lodging253: ['BZ181'], craft253: ['BZ182'], farm253: ['BZ184'] };
  check(Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. ke: в окнах видов дела есть все 8 новых вариантов', Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
  check(Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. ke: три названия без undefined у каждого нового варианта', k.names);
  check(k.keArtists.length >= 3, '4. ke: в афише Найроби за 12 лет — не меньше трёх кенийских артистов', k.keArtists);
  check(k.scales.every(x => ['hall', 'arena'].includes(x)), '4. ke: масштабы — зал или арена', k.scales);
  check(typeof k.joburg === 'number', '4. za: кенийские артисты в Йоханнесбурге бывают редко (информативно: ' + k.joburg + ' за 15 лет)');

  // 4c. каждый новый вариант открывается, и 24 месяца идут без NaN
  const own = await pg.evaluate(async (BZ) => {
    const res = [];
    deathChance258 = () => 0; /* смерть героя посреди прогона закрыла бы следующие варианты — не то, что проверяем */
    for (const id of BZ) {
      const b0 = businessById253[id];
      try {
        s.cash = 1e9; s.pending = []; if ($('#modal').open) closeModal();
        if (s.enterprise152) { try { closeEnterprise152(); } catch (e) {} s.enterprise152 = null; }
        if (!startEnterprise152(b0.type, 'Проверка', id)) { res.push([id, 'не открылось', s.dead ? 'герой умер' : '', s.enterprise152 && s.enterprise152.status]); continue; }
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
  check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. ke: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);

  const club = await pg.evaluate(() => {
    const name = countries.ke.name;
    return catalog245.books.filter(w => w.minAge <= s.age && (w.country === 'Любая' || w.country === name)).filter(w => w.country === name).length;
  });
  check(club >= 17, '4. ke: у 30-летнего героя в пуле клуба — 17 кенийских книг', club);

  check(errors.length === 0, '4. без ошибок страницы', errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
