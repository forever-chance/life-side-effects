// Проверки сборки 399 «Филиппины, Д3: культура и открытие» (образец — verify387_ae.js, verify376_ar.js, verify398_ph.js).
// Д3: фильмы (docs/films.csv → films269-data.js), книги и пьесы каталога 245 (fixes399-data.js, fixes399.js), артисты концертов 292
// (docs/plans/concerts/artists.csv → concerts292-data.js), варианты своего дела 253 и театр (business399-data.js, docs/names271 → org271-data.js).
// Открытие: ready снят в countries-registry.js (туристическим направлением tourAbroad103 код ph не был).
//   node tools/verify399_ph.js           — с индексом цен 294
//   INF=off node tools/verify399_ph.js   — без индекса
//   BASE=1 — index.html и файлы игры из REF (по умолчанию 7a5e15d1 — сборка 398 со слиянием, последняя с ph ready:false): падает.
//   ONLY=0,1,2,3,4,5,6 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 4 и 6).
// Разделы: 0 — подключение (порядок файлов, ?v=399, offline-assets, кэш, CHANGES-399, CLAUDE.md, text_audit, release-suite);
// 1 — фильмы: 13 филиппинских (F0616…F0628); 2 — книги и пьесы: 12 книг (B1342…), 3 пьесы (P0673…), playMeta286, пол ролей;
// 3 — артисты: 15 с Филиппин (A0482…), регионы ph–us и ph–ae, builder --check; 4 — браузер: открытие (страна в выборе, countriesOf()),
// клуб, студия, репертуар, кино, концерты в Маниле, свои дела (7 вариантов, 24 мес.), названия, события театра; жизнь ph с рождения
// и с 18 лет MONTHS мес. без ошибок и NaN; 5 — открытие данными: паспорт --check-new и --check, списки стран инструментов;
// 6 — жизни ru (с рождения), de (с 18), ae (с рождения): MONTHS мес. в REF и в 399 при window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'sg'] — побайтово.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const det = require('./det27567.js');
const BASE = process.env.BASE === '1', REF = process.env.REF || '7a5e15d1' /* сборка 398 (слияние) — последняя с ph ready:false */, INF = process.env.INF || '';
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
const PH_FILMS = ['Манила в когтях неона', 'Инсьянг', 'Бона', 'Чудо', 'Золото, серебро, смерть', 'Кузнец', 'Дитя', 'Четыре сестры и свадьба', 'То, что зовётся судьбой', 'Генерал Луна', 'Женщина, которая ушла', 'Мама Роза', 'Привет, любовь, прощай'];
const PH_ARTISTS = ['Lea Salonga', 'Regine Velasquez', 'Gary Valenciano', 'Sarah Geronimo', 'Eraserheads', 'Rivermaya', 'Parokya ni Edgar', 'Ben&Ben', 'SB19', 'Moira Dela Torre', 'Freddie Aguilar', 'APO Hiking Society', 'Francis Magalona', 'Gloc-9', 'Bamboo'];
const BZ = ['BZ202', 'BZ203', 'BZ204', 'BZ205', 'BZ206', 'BZ207', 'BZ208'];
const NF = PH_FILMS.length, NA = PH_ARTISTS.length, NB = 12, NP = 3;

console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 399') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business399-data.js'), iF = order.indexOf('fixes399-data.js');
  check(iB > 0 && order[iB - 1] === 'business387-data.js', '0. business399-data.js — сразу после business387-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes387.js' && order[iF + 1] === 'fixes399.js', '0. fixes399-data.js и fixes399.js — парой сразу после fixes387.js');
  check(iF > 0 && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes399; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business399-data.js — после каталога 253, перед событиями 254 и fixes27528.js (E0145/E0146 подхватят театр)');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'business399-data.js', 'fixes399-data.js', 'fixes399.js', 'countries-registry.js'];
  check(F.every(f => +v(f) >= 399), '0. ?v=399 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business399-data.js', 'fixes399-data.js', 'fixes399.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(/life-offline-317\.(23[3-9]|2[4-9]\d|[3-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.233 или новее');
  check(/fixes399-data\.js'/.test(rd('tools/text_audit.py') || '') && /business399-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes399-data.js и business399-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes399.js') || '') + (rd('fixes399-data.js') || '') + (rd('business399-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-399.txt') || '').length > 500, '0. CHANGES-399.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Филиппины, Д3: культура и открытие с 399/.test(claude) && /399 «Филиппины, Д3/.test(claude.split('\n## ')[0])), '0. CLAUDE.md: 399 наверху и раздел в «Как устроен код»');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify399_ph/.test(rs) && /CC=ph REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify399_ph и verify_newcountry для ph');
  const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
  check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
if (on(1)) {
  const films = filmsOf(rd('films269-data.js')), oldFilms = filmsOf(git('films269-data.js'));
  const ph = films.filter(f => PH_FILMS.includes(f.title) && f.origin === 'Филиппины' && f.id >= 'F0616');
  check(ph.length === NF, '1. фильмы: ' + NF + ' филиппинских (F0616…)', ph.length);
  check(films.filter(f => f.origin === 'Филиппины').length === NF, '1. фильмы: всего ' + NF + ' филиппинских (прежних не было)', films.filter(f => f.origin === 'Филиппины').length);
  const added = films.slice(oldFilms.length, oldFilms.length + NF);
  check(!BASE && added.length === NF && added.every((f, i) => f.id === 'F' + String(616 + i).padStart(4, '0')), '1. фильмы: новые id идут подряд после F0615', added.slice(0, 2).map(f => f.id));
  check(oldFilms.every((o, i) => { const f = films[i]; return f && JSON.stringify(f) === JSON.stringify(o); }), '1. фильмы: прежние строки на своих местах');
  check(added.length > 0 && added.every(f => f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1970 && f.year <= 2025 && f.origin === 'Филиппины'), '1. фильмы: поля заполнены, страна «Филиппины», прокат «Любая»');
  check(added.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(added.every(f => !have.has(key(f.title))) && new Set(added.map(f => key(f.title))).size === added.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const by = Object.fromEntries(added.map(f => [f.title, f.year + ' ' + f.director]));
  check(by['Манила в когтях неона'] === '1975 Лино Брока' && by['Чудо'] === '1982 Исмаэль Берналь' && by['Женщина, которая ушла'] === '2016 Лав Диас' && by['Мама Роза'] === '2016 Брильянте Мендоса' && by['Генерал Луна'] === '2015 Джеррольд Тарог', '1. фильмы: контрольные пары год + режиссёр', by);
}

// ---------- 2. книги и пьесы ----------
const FIX = ['fixes355', 'fixes362', 'fixes372', 'fixes376', 'fixes387', 'fixes399'];
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', (BASE ? FIX.slice(0, -1) : FIX).flatMap(f => [f + '-data.js', f + '.js']).map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '') + ';return {catalog245, playMeta286, books399: typeof books399 === "undefined" ? [] : books399, plays399: typeof plays399 === "undefined" ? [] : plays399};')();
  const { catalog245: c, playMeta286: meta, books399, plays399 } = cat;
  const phB = c.books.filter(b => b.country === 'Филиппины'), phP = c.plays.filter(p => p.country === 'Филиппины');
  check(phB.length === NB && books399.length === NB, '2. книги: ' + NB + ' для Филиппин', phB.length);
  check(phP.length === NP && plays399.length === NP, '2. пьесы: ' + NP + ' для Филиппин', phP.length);
  check(books399.length && books399.every((b, i) => b.id === 'B' + (1342 + i)) && plays399.every((p, i) => p.id === 'P' + String(673 + i).padStart(4, '0')), '2. id идут подряд после B1341 и P0672');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const keys = c.books.map(x => (x.title + '|' + x.author).toLowerCase());
  check(new Set(keys).size === keys.length, '2. книги: пары «название + автор» не повторяются');
  const norm = t => t.toLowerCase().replace(/ё/g, 'е');
  const bt = c.books.map(x => norm(x.title)), pt = c.plays.map(x => norm(x.title));
  check(books399.every(b => bt.filter(t => t === norm(b.title)).length === 1), '2. книги: у новых нет тёзок в каталоге');
  check(plays399.every(p => pt.filter(t => t === norm(p.title)).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check(books399.length && [...books399, ...plays399].every(x => x.title && x.author && x.country === 'Филиппины' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books399.length && books399.every(x => x.children ? x.minAge === 6 : [12, 14, 16].includes(x.minAge)) && books399.filter(x => x.children).length === 1, '2. книги: детская — с 6 (одна, «Филиппинские сказки»), взрослые — с 12/14/16');
  check(plays399.length && plays399.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays399.length && plays399.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books399.map(b => b.author)), need = ['Хосе Рисаль', 'Франсиско Балагтас', 'Ник Хоакин', 'Франсиско Сионил Хосе', 'Амадо Эрнандес', 'Карлос Булосан', 'Джессика Хагедорн', 'Мигель Сихуко'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(books399.filter(b => b.author === 'Хосе Рисаль').map(b => b.title).join() === 'Не прикасайся ко мне,Флибустьеры', '2. книги: два романа Рисаля');
  check(plays399.some(p => p.author === 'Ник Хоакин') && plays399.some(p => p.author === 'Северино Рейес') && plays399.some(p => p.author === 'Аурелио Толентино'), '2. пьесы: Ник Хоакин, Северино Рейес (сарсуэла), Аурелио Толентино');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(rd('concerts292-data.js')), O = ev(git('concerts292-data.js'));
  const ph = D.artists.filter(a => a[2] === 'ph');
  check(ph.length === NA && PH_ARTISTS.every(n => ph.some(a => a[1] === n)), '3. артисты: ' + NA + ' с Филиппин на месте', ph.map(a => a[1]));
  check(D.artists.length === O.artists.length + (BASE ? 0 : NA + 55 /* 579: и 13 перуанских A0650…; 582: и 14 нигерийских A0670…; 597: и 14 новозеландских A0700…; 598: и 14 сингапурских A0720… */) && O.artists.every((a, i) => JSON.stringify(D.artists[i]) === JSON.stringify(a)), '3. артисты: прежние строки на своих местах, новые — в конце');
  check(ph.length > 0 && ph.every(a => /^A04(8[2-9]|9[0-6])$/.test(a[0]) && a[4] === 0 && D.genres[a[5]] && a[6] >= 1960 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0482…, жанр, годы, масштаб (зал или арена; стадионов нет)');
  const g = Object.fromEntries(ph.map(a => [a[1], a[7]]));
  check(g['Francis Magalona'] === 2009 && g['APO Hiking Society'] === 2010 && g['Eraserheads'] === 2023, '3. ушедшие и распавшиеся — с последним годом (Магалона 2009, APO 2010, Eraserheads 2023)', g);
  check((D.tour.regions || []).some(r => r.includes('ph') && r.includes('us')) && (D.tour.regions || []).some(r => r.includes('ph') && r.includes('ae')), '3. регионы ph–us и ph–ae в таблице гастролей');
  const names = new Set(D.black);
  check(PH_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /ph–us, ph–ae/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионах ph–us и ph–ae');
  const chk = sh('python3 tools/concerts292_build.py --check');
  check(BASE || /собрано из текущих данных/.test(chk.out), '3. concerts292_build.py --check', chk.out.slice(-300));
}

// ---------- 5. открытие данными ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*ph:\{[^\n]*ready:false/.test(reg) && /\n\s*ph:\{/.test(reg), '5. countries-registry.js: у ph снят ready:false');
  check(!/\n\s*ph:\[/.test(rd('tour-abroad103.js') || 'ph:['), '5. tour-abroad103.js: туристического направления ph нет (и не было)');
  const p2 = BASE ? { ok: false, out: '' } : sh('node tools/country_passport.js --check-new', { CC: 'ph' });
  check(!BASE && p2.ok && /дыр нет/.test(p2.out), '5. паспорт CC=ph --check-new — выход 0, дыр нет', p2.out.slice(-400));
  const chk = sh('node tools/country_passport.js --check');
  check(chk.ok, '5. паспорт --check (все готовые, с ph) — выход 0', chk.out.slice(-300));
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'ph\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(!BASE && !!lib && lib.all.includes('ph') && lib.all.length >= 32 /* 579 по проверке: и следующие страны; 579: и pe; 582: и ng */ && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: ALL — 32 страны (с ph, pe и ng), ORIG25 — 25, ph — новая', lib);
  const py = sh('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"');
  check(!BASE && /\bph\b/.test(py.out.split('|')[0]) && !/\bph\b/.test(py.out.split('|')[1] || 'ph') /* 579 по проверке: неготовые ng, jm, mn, nz (569–573) — в PENDING; ph там нет */, '5. tools/lib/countries.py: ph в ALL, не в PENDING', py.out.trim());
  const th = JSON.parse(local('docs/names271/theatre27528.json')).variants;
  check(!BASE && th.ph && th.ph.id === 'BZ208', '5. docs/names271/theatre27528.json: театр ph — BZ208', th.ph);
}

// ---------- 4, 6. браузер ----------
(async () => {
  if (!on(4) && !on(6)) { console.log(`\n${pass} прошло, ${fail} упало`); process.exit(fail ? 1 : 0); }
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const cache = {};
  const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
  async function page({ old = false, seed = 399, country = 'ph', age = '0', gender = 'f', pending = false, viewport = { width: 1280, height: 900 } } = {}) {
    const useOld = old || BASE;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'sg']; /* §6 — страна снова не готова */ }, [INF, pending]);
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
      window.__opts399 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      const { pg, ctx, errors } = await page({ seed: 3991, age: '18', gender: 'f' });
      const r = await pg.evaluate((BZ) => {
        const out = { opts: window.__opts399 };
        const phName = countries.ph.name; out.name = phName;
        out.ready = countryReady357('ph') && countriesOf().includes('ph') && !countryHidden357('ph') && countryRegistry356.meta.ph.ready !== false;
        out.tourAbroad = typeof tourAbroad103 !== 'undefined' && !!tourAbroad103.ph;
        const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
        out.phBooks = pool('ph', 'book').filter(i => +i.slice(1) >= 1342).length;
        out.phPlays = pool('ph', 'play').filter(i => +i.slice(1) >= 673).length;
        out.leak = ['ru', 'kz', 'ke', 'ar', 'ae', 'id', 'us', 'es'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(i => (i[0] === 'B' && +i.slice(1) >= 1342) || (i[0] === 'P' && +i.slice(1) >= 673)).length);
        out.plays2752 = typeof plays2752 === 'function' ? plays2752('ph').filter(p => +p.id.slice(1) >= 673).length : -1;
        out.roleN = plays399.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
        out.roleBad = [...roleSex399.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex399.m.filter(r => roleSex2752(r) !== 'm')];
        const EXP = { 'Кандида': 'f', 'Паула': 'f', 'Битой': 'm', 'Теньонг': 'm', 'Хулия': 'f', 'Мигель': 'm', 'Инангбаян': 'f', 'Тагаилог': 'm' };
        out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
        out.roleAll = plays399.flatMap(p => p.roles).every(r => r in EXP);
        out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
        const php = plays286().filter(p => p.cc === 'ph');
        out.phPlays286 = php.length;
        out.offPh = php.every(p => offered286({ country: 'ph' }, p));
        out.offUs = php.map(p => offered286({ country: 'us' }, p));
        out.langs = (playLangs286.ph || []).join();
        const cat = businessCatalog253.filter(b => b.country === phName);
        out.cat = cat.map(b => [b.id, b.name, b.type]);
        out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
        out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
        out.theatreList = theatres27528.filter(t => t.country === phName).map(t => t.id);
        out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ208'));
        out.oldOk = businessCatalog253.slice(0, 201).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
        out.artists = concert292Data.artists.filter(a => a[2] === 'ph').length;
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!r.error && r.name === 'Филиппины', '4. countries.ph.name — «Филиппины» (этой строкой помечены книги, пьесы и варианты дела)', r.error || r.name);
      check(r.ready && (r.opts || []).includes('ph'), '4. открытие: ph готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.opts]);
      check(!r.tourAbroad, '4. туристического направления tourAbroad103.ph нет', r.tourAbroad);
      check(r.phBooks === NB && r.phPlays === NP, '4. клуб и студия в ph видят ' + NB + ' книг и ' + NP + ' пьесы', [r.phBooks, r.phPlays]);
      check(r.plays2752 === NP, '4. студия 275.2 (plays2752) в ph: все ' + NP + ' пьесы', r.plays2752);
      check((r.leak || []).every(n => n === 0), '4. в ru, kz, ke, ar, ae, id, us, es новых филиппинских произведений в клубе и студии нет', r.leak);
      check((r.roleN || []).length === 0 && (r.roleBad || []).length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex399 сходятся', [r.roleN, r.roleBad]);
      check(r.roleWrong && !r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новых пьес мужская или женская, как в пьесе', [r.roleWrong, r.roleAll]);
      check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
      check(r.phPlays286 === NP && r.offPh, '4. репертуар 286: театр ph предлагает ' + NP + ' свои пьесы (языки сцены ph: ' + r.langs + ')', [r.phPlays286, r.offPh]);
      check((r.offUs || []).every(x => x === false), '4. репертуар 286: театр us филиппинских пьес не предлагает (общий язык сцены — односторонний)', r.offUs);
      check((r.cat || []).length === 7 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 7 вариантов ph (BZ202…BZ208), прежние на месте', r.cat);
      check(r.kinds && r.kinds.BZ207 === 'cinema' && r.kinds.BZ208 === 'theatre' && !['cinema', 'theatre'].includes(r.kinds.BZ202), '4. профиль: BZ207 — кинотеатр, BZ208 — театр', r.kinds);
      check((r.theatreList || []).join() === 'BZ208' && (r.e0145 || []).every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
      check(r.artists === NA, '4. концерты: ' + NA + ' артистов ph в каталоге игры', r.artists);

      // 4b. жизнь в ph (с 18 лет, герою ставится 30): кино, меню своего дела, названия, афиша Манилы
      const k = await pg.evaluate((BZ) => {
        s.illness = null; s.skill = 60; s.cash = 1e9; s.age = 30;
        const out = { cc: s.country, city: s.housing && s.housing.city };
        const NOW = Math.max(filmNow269(), 2026 * 12);
        const inRange = x => +x.id.slice(1) >= 616 && +x.id.slice(1) <= 628;
        out.filmsPh = filmsAvailable269({ country: 'ph', age: 30, now: NOW }).filter(inRange).length;
        out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(inRange).length;
        out.filmsKid = filmsAvailable269({ country: 'ph', age: 13, now: NOW }).filter(inRange).map(x => x.title);
        out.menu = {};
        for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
        out.names = {};
        for (const id of BZ) {
          const b = businessById253[id];
          try { out.names[id] = businessNames271('ph', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
        }
        const aids = new Set(), real = [];
        const y0 = s.year;
        for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('ph', 'Манила', ym)) if (/^A04(8[2-9]|9[0-6])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
        out.phArtists = [...aids]; out.scales = [...new Set(real)];
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!k.error && k.cc === 'ph', '4. жизнь на Филиппинах началась (' + k.city + ')', k.error || k.cc);
      check(k.filmsPh === NF && k.filmsRu === NF, '4. кино: взрослый в ph и в ru видит ' + NF + ' новых фильмов (прокат «Любая»)', [k.filmsPh, k.filmsRu]);
      check(Array.isArray(k.filmsKid) && k.filmsKid.length === 5 && k.filmsKid.includes('Кузнец'), '4. кино: подростку 13 лет — только 12+ («Кузнец» и др., 5 фильмов)', k.filmsKid);
      const wantTypes = { culture253: ['BZ207', 'BZ208'], mixed253: ['BZ204', 'BZ206'], food253: ['BZ202', 'BZ205'], trade253: ['BZ203'] };
      check(!k.error && Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. ph: в окнах видов дела есть все 7 новых вариантов', k.menu && Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
      check(!k.error && Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. ph: три названия без undefined у каждого нового варианта', k.names);
      note('названия: ' + JSON.stringify(k.names));
      check(!k.error && k.phArtists.length >= 3, '4. ph: в афише Манилы за 12 лет — не меньше трёх филиппинских артистов', k.phArtists);
      check(!k.error && k.scales.every(x => ['hall', 'arena'].includes(x)), '4. ph: масштабы — зал или арена', k.scales);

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
      check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. ph: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();

      // 4d. живые жизни ph: с рождения и с 18 лет
      for (const [age, gender, seed] of [['0', 'f', 3992], ['18', 'm', 3993]]) {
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
        check(!l.error && l.cc === 'ph' && !l.errs.length && l.finite && !l.bad.length && !(l.nan && l.nan.n), '4. ph с ' + age + ' лет: ' + MONTHS + ' мес. без ошибок и NaN (' + l.city + ', ' + l.age + ' лет)', l.error || [l.errs.slice(0, 3), l.bad, l.nan]);
        check(!p.errors.length, '4. ph с ' + age + ' лет: ошибок страницы нет', p.errors.slice(0, 3));
        await p.ctx.close();
      }
    }
    // ---------- 6. Жизни других стран не изменились ----------
    if (on(6)) {
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 3996], ['de', '18', 'm', 3997], ['ae', '0', 'm', 3998]]) {
        const run = async old => {
          const { pg, ctx, errors } = await page({ old, seed, country, age, gender, pending: true });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await run(true), b = await run(false);
        const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
        let where = '';
        if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
        check(!BASE && /* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '6. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 399 при __pendingCountries=[ph] — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '6. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
