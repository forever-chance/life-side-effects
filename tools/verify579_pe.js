// Проверки сборки 579 «Перу, Д2 и Д3: культура и открытие» (образец — verify398_ph.js, verify399_ph.js).
// Д2: частоты имён pe, праздники (Фиестас Патриас — июль, День всех святых — ноябрь), строка health409Age.pe, смог Лимы 501, допуск школьного психолога.
// Д3: фильмы F0700…F0713 (docs/films.csv → films269-data.js), книги B1500… и пьесы P0750… (fixes579-data.js, fixes579.js),
// артисты A0650…A0662 (artists.csv → concerts292-data.js), своё дело BZ250…BZ256 и театр (business579-data.js, docs/names271 → org271-data.js).
// Номера — с запасом после последних (параллельные сборки других стран берут следующие подряд).
// Открытие: ready снят в countries-registry.js (туристическим направлением tourAbroad103 код pe не был).
//   node tools/verify579_pe.js           — с индексом цен 294
//   INF=off node tools/verify579_pe.js   — без индекса
//   BASE=1 — index.html и файлы игры из REF (по умолчанию 9b4a1cc8 — слияние 570, последняя с pe ready:false): падает.
//   ONLY=0,1,2,3,4,5,6,7 — только эти разделы; MONTHS=60 — сколько месяцев жизней; LREF=1 — побайтовая сверка §6.
// Разделы: 0 — подключение; 7 — Д2 (праздники, частоты, health409Age, смог, допуск); 1 — фильмы; 2 — книги и пьесы; 3 — артисты;
// 5 — открытие данными (реестр, паспорт, списки инструментов); 4 — браузер: открытие, клуб, студия, репертуар, кино, концерты в Лиме,
// свои дела (7 вариантов, 24 мес.), названия; жизни pe с рождения и с 18 лет без ошибок и NaN;
// 6 — жизни ru (с рождения), de (с 18), ar (с рождения) в REF и в 579 при __pendingCountries = ['pe', 'ng', 'nz', 'sg'] (побайтово — только LREF=1).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const det = require('./det27567.js');
const V = require('./lib/ver454');
const BASE = process.env.BASE === '1', REF = process.env.REF || '9b4a1cc8', INF = process.env.INF || '';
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
const PE_FILMS = ['Город и псы', 'Пасть волка', 'Капитан Пантоха и рота добрых услуг', 'Дни Сантьяго', 'Мадейнуса', 'Молоко скорби', 'Против течения', 'Октябрь', 'Асу маре', 'Магальянес', 'Ретабло', 'Вечность', 'Песня без имени', 'Айнбо: Сердце джунглей'];
const PE_ARTISTS = ['Chabuca Granda', 'Susana Baca', 'Eva Ayllón', 'Gian Marco', 'Libido', 'Grupo 5', 'Agua Marina', 'Los Mirlos', 'Juan Diego Flórez', 'Daniela Darcourt', 'Bareto', 'Mar de Copas', 'Tony Succar'];
const BZ = ['BZ250', 'BZ251', 'BZ252', 'BZ253', 'BZ254', 'BZ255', 'BZ256'];
const NF = PE_FILMS.length, NA = PE_ARTISTS.length, NB = 14, NP = 3;
const fid = i => 'F' + String(700 + i).padStart(4, '0');

console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 579') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business579-data.js'), iF = order.indexOf('fixes579-data.js');
  check(iB > 0 && order[iB - 1] === 'business399-data.js', '0. business579-data.js — сразу после business399-data.js');
  check(iF > 0 && order[iF - 1] === 'fixes399.js' && order[iF + 1] === 'fixes579.js', '0. fixes579-data.js и fixes579.js — парой сразу после fixes399.js');
  check(iF > 0 && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes579; перед fixes27590*.js и forks306.js');
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business579-data.js — после каталога 253, перед событиями 254 и fixes27528.js');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  const F = ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'names271-freq-data.js', 'local-events99.js', 'eco501-data.js', 'prof295-data.js', 'health409-data.js', 'prof290-data.js', 'where278-data.js', 'business579-data.js', 'fixes579-data.js', 'fixes579.js', 'countries-registry.js', 'launch414-data.js', 'ui453-data.js'];
  check(F.every(f => +v(f) >= 579), '0. ?v=579 (или новее) у новых и правленых файлов', F.map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business579-data.js', 'fixes579-data.js', 'fixes579.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(V.cache(rd('offline-worker.js') || '', 452), '0. кэш life-offline-317.452 или новее');
  check(/fixes579-data\.js'/.test(rd('tools/text_audit.py') || '') && /business579-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes579-data.js и business579-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes579.js') || '') + (rd('fixes579-data.js') || '') + (rd('business579-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-579.txt') || '').length > 500, '0. CHANGES-579.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Перу, Д2 и Д3: культура и открытие с 579/.test(claude) && /579 «Перу, Д2 и Д3/.test(claude.split('\n## ')[0])), '0. CLAUDE.md: 579 наверху и раздел в «Как устроен код»');
  const rs = local('docs/handoff/release-suite.sh') || '';
  check(BASE || (/verify579_pe/.test(rs) && /CC=pe REF=\w+ node tools\/verify_newcountry\.js/.test(rs)), '0. release-suite.sh гоняет verify579_pe и verify_newcountry для pe');
  const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
  check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
}

// ---------- 7. Д2: данные ----------
if (on(7)) {
  const ev = (files, ret) => { try { return new Function(files.map(rd).join('\n;\n').replace(/'use strict';/g, '') + ';return ' + ret + ';')(); } catch (e) { return { error: e.message }; } };
  const L = (() => { const t = rd('local-events99.js') || ''; const cut = t.indexOf('const localEventsBase99'); try { return new Function(t.slice(0, cut < 0 ? t.length : cut).replace(/'use strict';/g, '') + ';return {cal:localCalendar99.pe,named:namedHolidays130.pe,reg:regionalHoliday178};')(); } catch (e) { return { error: e.message }; } })(); /* до обёрток месяца — только таблицы */
  check(!L.error && L.cal && L.cal[0] === 7 && /Фиестас Патриас/.test(L.cal[1]), '7. localCalendar99.pe — Фиестас Патриас в июле (7; в 570 стоял июнь)', L.error || L.cal && L.cal.slice(0, 2));
  check(!L.error && (L.named || []).includes('День всех святых') && (L.named || []).includes('Инти Райми'), '7. namedHolidays130.pe знает День всех святых и Инти Райми', L.named);
  let rh = null; try { rh = L.reg && [L.reg('pe', 'Куско', 6), L.reg('pe', 'Лима', 10), L.reg('pe', 'Арекипа', 11), L.reg('pe', 'Арекипа', 6)].map(x => x ? x[1] : null); } catch (e) { rh = ['ERR ' + e.message]; }
  check(!BASE && rh && rh[0] === 'Инти Райми' && rh[1] === 'Сеньор-де-лос-Милагрос' && rh[2] === 'День всех святых' && rh[3] === null, '7. regionalHoliday178: Куско — июнь, Лима — октябрь, вся страна — ноябрь', rh);
  const fr = ev(['names271-freq-data.js'], 'namesFreq271Data.countries.pe');
  const cnt = o => o ? Object.values(o).join('|').split('|').filter(Boolean).length : 0;
  check(!BASE && fr && !fr.error && cnt(fr.f) >= 30 && cnt(fr.m) >= 30 && cnt(fr.s) >= 30, '7. частоты имён pe — женские, мужские и фамилии (по 30+)', fr && (fr.error || [cnt(fr.f), cnt(fr.m), cnt(fr.s)]));
  const H = ev(['health409-data.js'], '{c:health409Country.pe,a:health409Age.pe}');
  check(!H.error && H.c && H.a && H.a.m > 60 && H.a.m < 85 && H.a.f > H.a.m && H.a.f < 90, '7. health409Age.pe — подобрано (мужчины < женщины)', H);
  const E = ev(['eco501-data.js'], 'cfg501.smog.pe');
  check(!BASE && Array.isArray(E) && E.length >= 3 && E.every(m => m >= 0 && m <= 11), '7. eco501: смог Лимы (зимние месяцы гаруа)', E);
  let rules = null; try { rules = JSON.parse(rd('docs/prof295/rules.json')); } catch (e) {}
  check(!BASE && !!(rules && rules.license && rules.license.countries && rules.license.countries.schoolpsych && rules.license.countries.schoolpsych.pe), '7. допуск школьного психолога в Перу — регистрация в коллегии');
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
if (on(1)) {
  const films = filmsOf(rd('films269-data.js')), oldFilms = filmsOf(git('films269-data.js'));
  const pe = films.filter(f => f.origin === 'Перу');
  check(pe.length === NF && PE_FILMS.every(t => pe.some(f => f.title === t)), '1. фильмы: ' + NF + ' перуанских (прежних не было)', pe.map(f => f.title));
  check(pe.length === NF && pe.every((f, i) => f.id === fid(i)), '1. фильмы: id F0700…F0713 подряд', pe.map(f => f.id));
  const oldIds = new Set(oldFilms.map(f => f.id));
  check(oldFilms.every(o => { const f = films.find(x => x.id === o.id); return f && JSON.stringify(f) === JSON.stringify(o); }), '1. фильмы: прежние строки не изменились');
  check(pe.length > 0 && pe.every(f => !oldIds.has(f.id) && f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1970 && f.year <= 2025), '1. фильмы: поля заполнены, страна «Перу», прокат «Любая»');
  check(pe.every(f => !/[a-zA-Z]/.test(f.title + f.summary + f.director)), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(pe.every(f => !have.has(key(f.title))) && new Set(pe.map(f => key(f.title))).size === pe.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const by = Object.fromEntries(pe.map(f => [f.title, f.year + ' ' + f.director]));
  check(by['Город и псы'] === '1985 Франсиско Ломбарди' && by['Молоко скорби'] === '2009 Клаудия Льоса' && by['Вечность'] === '2017 Оскар Катакора' && by['Песня без имени'] === '2019 Мелина Леон', '1. фильмы: контрольные пары год + режиссёр', by);
}

// ---------- 2. книги и пьесы ----------
const FIX = ['fixes355', 'fixes362', 'fixes372', 'fixes376', 'fixes387', 'fixes399', 'fixes579'];
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', (BASE ? FIX.slice(0, -1) : FIX).flatMap(f => [f + '-data.js', f + '.js']).map(local).join('\n').replace(/'use strict';/g, '')].join('\n');
if (on(2)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '') + ';return {catalog245, playMeta286, books579: typeof books579 === "undefined" ? [] : books579, plays579: typeof plays579 === "undefined" ? [] : plays579};')();
  const { catalog245: c, playMeta286: meta, books579, plays579 } = cat;
  const peB = c.books.filter(b => b.country === 'Перу'), peP = c.plays.filter(p => p.country === 'Перу');
  check(peB.length === NB && books579.length === NB, '2. книги: ' + NB + ' для Перу', peB.length);
  check(peP.length === NP && plays579.length === NP, '2. пьесы: ' + NP + ' для Перу', peP.length);
  check(books579.length && books579.every((b, i) => b.id === 'B' + (1500 + i)) && plays579.every((p, i) => p.id === 'P' + String(750 + i).padStart(4, '0')), '2. id B1500… и P0750… подряд');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const norm = t => t.toLowerCase().replace(/ё/g, 'е');
  const bt = c.books.map(x => norm(x.title)), pt = c.plays.map(x => norm(x.title));
  check(books579.every(b => bt.filter(t => t === norm(b.title)).length === 1), '2. книги: у новых нет тёзок в каталоге');
  check(plays579.every(p => pt.filter(t => t === norm(p.title)).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check(books579.length && [...books579, ...plays579].every(x => x.title && x.author && x.country === 'Перу' && x.summary.endsWith('.') && !/[a-zA-Z]/.test(x.title + x.summary + x.author)), '2. поля заполнены, нет латиницы');
  check(books579.length && books579.every(x => x.children ? x.minAge === 6 : [12, 14, 16].includes(x.minAge)) && books579.filter(x => x.children).length === 1, '2. книги: детская — с 6 (одна, «Андские сказки»), взрослые — с 12/14/16');
  check(plays579.length && plays579.every(x => Array.isArray(x.roles) && x.roles.length >= 1 && [12, 14, 16].includes(x.minAge)), '2. пьесы: роли есть, возраст 12/14/16');
  check(plays579.length && plays579.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books579.map(b => b.author)), need = ['Марио Варгас Льоса', 'Хосе Мария Аргедас', 'Сиро Алегрия', 'Инка Гарсиласо де ла Вега', 'Рикардо Пальма', 'Сесар Вальехо'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays579.some(p => p.title === 'Ольянтай') && plays579.some(p => p.author === 'Мануэль Асенсио Сегура') && plays579.some(p => p.title === 'Барышня из Такны'), '2. пьесы: «Ольянтай», Асенсио Сегура, «Барышня из Такны»');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(rd('concerts292-data.js')), O = ev(git('concerts292-data.js'));
  const pe = D.artists.filter(a => a[2] === 'pe');
  check(pe.length === NA && PE_ARTISTS.every(n => pe.some(a => a[1] === n)), '3. артисты: ' + NA + ' из Перу на месте', pe.map(a => a[1]));
  check(O.artists.every(a => JSON.stringify(D.artists.find(x => x[0] === a[0])) === JSON.stringify(a)), '3. артисты: прежние строки не изменились');
  check(pe.length > 0 && pe.every(a => /^A06(5\d|6[0-2])$/.test(a[0]) && a[4] === 0 && D.genres[a[5]] && a[6] >= 1950 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0650…A0662, жанр, годы, масштаб (зал или арена)');
  const g = Object.fromEntries(pe.map(a => [a[1], a[7]]));
  check(g['Chabuca Granda'] === 1983, '3. ушедшие — с последним годом (Чабука Гранда — 1983)', g);
  check((D.tour.regions || []).some(r => r.includes('pe') && r.includes('ar')) && (D.tour.regions || []).some(r => r.includes('pe') && r.includes('es') && r.includes('mx')), '3. регионы pe–ar и pe–es–mx в таблице гастролей');
  const names = new Set(D.black);
  check(PE_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /pe–ar, pe–es–mx/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионах pe–ar и pe–es–mx');
  const chk = sh('python3 tools/concerts292_build.py --check');
  check(BASE || /собрано из текущих данных/.test(chk.out), '3. concerts292_build.py --check', chk.out.slice(-300));
}

// ---------- 5. открытие данными ----------
if (on(5)) {
  const reg = rd('countries-registry.js') || '';
  check(!/\n\s*pe:\{[^\n]*ready:false/.test(reg) && /\n\s*pe:\{/.test(reg), '5. countries-registry.js: у pe снят ready:false');
  check(!/\n\s*pe:\[/.test(rd('tour-abroad103.js') || 'pe:['), '5. tour-abroad103.js: туристического направления pe нет');
  const p2 = BASE ? { ok: false, out: '' } : sh('node tools/country_passport.js --check-new', { CC: 'pe' });
  check(!BASE && p2.ok && /дыр нет/.test(p2.out), '5. паспорт CC=pe --check-new — выход 0, дыр нет', p2.out.slice(-400));
  const chk = sh('node tools/country_passport.js --check');
  check(chk.ok, '5. паспорт --check (все готовые, с pe) — выход 0', chk.out.slice(-300));
  let lib = null; try { lib = JSON.parse(cp.execSync('node -e "const C=require(\'./tools/lib/countries.js\');console.log(JSON.stringify({all:C.ALL,orig:C.ORIG25,isNew:C.isNew(\'pe\')}))"', { cwd: ROOT }).toString()); } catch (e) {}
  check(!BASE && !!lib && lib.all.includes('pe') && lib.orig.length === 25 && lib.isNew, '5. tools/lib/countries.js: pe в ALL, ORIG25 — 25, pe — новая', lib && [lib.all.length, lib.isNew]);
  const py = sh('python3 -c "import sys;sys.path.insert(0,\'tools/lib\');import countries as C;print(\',\'.join(C.ALL),\'|\',\',\'.join(C.PENDING))"');
  check(!BASE && /\bpe\b[^|]*\|/.test(py.out) && !/\|.*\bpe\b/.test(py.out), '5. tools/lib/countries.py: pe в ALL, не в PENDING', py.out.trim());
  const th = JSON.parse(local('docs/names271/theatre27528.json')).variants;
  check(!BASE && th.pe && th.pe.id === 'BZ256', '5. docs/names271/theatre27528.json: театр pe — BZ256', th.pe);
}

// ---------- 4, 6. браузер ----------
(async () => {
  if (!on(4) && !on(6)) { console.log(`\n${pass} прошло, ${fail} упало`); process.exit(fail ? 1 : 0); }
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const cache = {};
  const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
  async function page({ old = false, seed = 579, country = 'pe', age = '0', gender = 'f', pending = false, viewport = { width: 1280, height: 900 } } = {}) {
    const useOld = old || BASE;
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['pe', 'ng', 'nz', 'sg']; /* §6 — страна снова не готова; ng открыта после REF (582); неготовые jm, mn, nz перечислять не нужно */ }, [INF, pending]);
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
      window.__opts579 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      const { pg, ctx, errors } = await page({ seed: 5791, age: '18', gender: 'f' });
      const r = await pg.evaluate((BZ) => {
        const out = { opts: window.__opts579 };
        const peName = countries.pe.name; out.name = peName;
        out.ready = countryReady357('pe') && countriesOf().includes('pe') && !countryHidden357('pe') && countryRegistry356.meta.pe.ready !== false;
        out.tourAbroad = typeof tourAbroad103 !== 'undefined' && !!tourAbroad103.pe;
        const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
        out.peBooks = pool('pe', 'book').filter(i => +i.slice(1) >= 1500 && +i.slice(1) < 1600).length;
        out.pePlays = pool('pe', 'play').filter(i => +i.slice(1) >= 750 && +i.slice(1) < 800).length;
        out.leak = ['ru', 'kz', 'ke', 'ar', 'ae', 'ph', 'us', 'es', 'mx'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(i => (i[0] === 'B' && +i.slice(1) >= 1500 && +i.slice(1) < 1600) || (i[0] === 'P' && +i.slice(1) >= 750 && +i.slice(1) < 800)).length);
        out.plays2752 = typeof plays2752 === 'function' ? plays2752('pe').filter(p => +p.id.slice(1) >= 750 && +p.id.slice(1) < 800).length : -1;
        out.roleN = plays579.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
        out.roleBad = [...roleSex579.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex579.m.filter(r => roleSex2752(r) !== 'm')];
        const EXP = { 'Ольянтай': 'm', 'Кусикойльюр': 'f', 'Пачакутек': 'm', 'Руминьяуи': 'm', 'Пики-Чаки': 'm', 'Има Сумак': 'f', 'Нья Катита': 'f', 'Руфина': 'f', 'Хесус': 'm', 'Хулиана': 'f', 'Мануэль': 'm', 'Алехо': 'm', 'Мамаэ': 'f', 'Белисарио': 'm', 'Дедушка Педро': 'm', 'Бабушка Кармен': 'f', 'Хоакин': 'm', 'Амелия': 'f' };
        out.roleWrong = Object.entries(EXP).filter(([r, x]) => roleSex2752(r) !== x).map(e => e[0]);
        out.roleAll = plays579.flatMap(p => p.roles).every(r => r in EXP);
        out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
        const pep = plays286().filter(p => p.cc === 'pe');
        out.pePlays286 = pep.length;
        out.offPe = pep.every(p => offered286({ country: 'pe' }, p));
        out.offEs = pep.map(p => offered286({ country: 'es' }, p));
        out.langs = (playLangs286.pe || []).join();
        const cat = businessCatalog253.filter(b => b.country === peName);
        out.cat = cat.map(b => [b.id, b.name, b.type]);
        out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
        out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
        out.theatreList = theatres27528.filter(t => t.country === peName).map(t => t.id);
        out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ256'));
        out.oldOk = businessCatalog253.slice(0, 208).every((b, i) => b.id === 'BZ' + String(i + 1).padStart(3, '0'));
        out.artists = concert292Data.artists.filter(a => a[2] === 'pe').length;
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!r.error && r.name === 'Перу', '4. countries.pe.name — «Перу» (этой строкой помечены книги, пьесы и варианты дела)', r.error || r.name);
      check(r.ready && (r.opts || []).includes('pe'), '4. открытие: pe готова (countryReady357, countriesOf) и есть в выборе страны', [r.ready, r.opts]);
      check(!r.tourAbroad, '4. туристического направления tourAbroad103.pe нет', r.tourAbroad);
      check(r.peBooks === NB && r.pePlays === NP, '4. клуб и студия в pe видят ' + NB + ' книг и ' + NP + ' пьесы', [r.peBooks, r.pePlays]);
      check(r.plays2752 === NP, '4. студия 275.2 (plays2752) в pe: все ' + NP + ' пьесы', r.plays2752);
      check((r.leak || []).every(n => n === 0), '4. в ru, kz, ke, ar, ae, ph, us, es, mx новых перуанских произведений в клубе и студии нет', r.leak);
      check((r.roleN || []).length === 0 && (r.roleBad || []).length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex579 сходятся', [r.roleN, r.roleBad]);
      check(r.roleWrong && !r.roleWrong.length && r.roleAll, '4. пол ролей: каждая роль новых пьес мужская или женская, как в пьесе', [r.roleWrong, r.roleAll]);
      check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
      check(r.pePlays286 === NP && r.offPe, '4. репертуар 286: театр pe предлагает ' + NP + ' свои пьесы (языки сцены pe: ' + r.langs + ')', [r.pePlays286, r.offPe]);
      check((r.offEs || []).every(x => x === false), '4. репертуар 286: театр es перуанских пьес не предлагает (общий язык сцены — односторонний)', r.offEs);
      check((r.cat || []).length === 7 && r.cat.map(x => x[0]).join() === BZ.join() && r.byId && r.oldOk, '4. каталог 253: 7 вариантов pe (BZ250…BZ256), прежние на месте', r.cat);
      check(r.kinds && r.kinds.BZ255 === 'cinema' && r.kinds.BZ256 === 'theatre' && !['cinema', 'theatre'].includes(r.kinds.BZ250), '4. профиль: BZ255 — кинотеатр, BZ256 — театр', r.kinds);
      check((r.theatreList || []).join() === 'BZ256' && (r.e0145 || []).every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
      check(r.artists === NA, '4. концерты: ' + NA + ' артистов pe в каталоге игры', r.artists);

      // 4b. жизнь в pe (с 18 лет, герою ставится 30): кино, меню своего дела, названия, афиша Манилы
      const k = await pg.evaluate((BZ) => {
        s.illness = null; s.skill = 60; s.cash = 1e9; s.age = 30;
        const out = { cc: s.country, city: s.housing && s.housing.city };
        const NOW = Math.max(filmNow269(), 2026 * 12);
        const inRange = x => +x.id.slice(1) >= 700 && +x.id.slice(1) <= 713;
        out.filmsPe = filmsAvailable269({ country: 'pe', age: 30, now: NOW }).filter(inRange).length;
        out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: NOW }).filter(inRange).length;
        out.filmsKid = filmsAvailable269({ country: 'pe', age: 13, now: NOW }).filter(inRange).map(x => x.title);
        out.menu = {};
        for (const t of Object.keys(enterpriseTypes152)) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
        out.names = {};
        for (const id of BZ) {
          const b = businessById253[id];
          try { out.names[id] = businessNames271('pe', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
        }
        const aids = new Set(), real = [];
        const y0 = s.year;
        for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('pe', 'Лима', ym)) if (/^A06(5\d|6[0-2])$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
        out.peArtists = [...aids]; out.scales = [...new Set(real)];
        return out;
      }, BZ).catch(e => ({ error: String(e.message) }));
      check(!k.error && k.cc === 'pe', '4. жизнь в Перу началась (' + k.city + ')', k.error || k.cc);
      check(k.filmsPe === NF && k.filmsRu === NF, '4. кино: взрослый в pe и в ru видит ' + NF + ' новых фильмов (прокат «Любая»)', [k.filmsPe, k.filmsRu]);
      check(Array.isArray(k.filmsKid) && k.filmsKid.length === 3 && k.filmsKid.includes('Вечность'), '4. кино: подростку 13 лет — только 12+ и 6+ («Асу маре», «Вечность», «Айнбо»)', k.filmsKid);
      const wantTypes = { culture253: ['BZ255', 'BZ256'], food253: ['BZ250', 'BZ251', 'BZ252'], lodging253: ['BZ253'], craft253: ['BZ254'] };
      check(!k.error && Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. pe: в окнах видов дела есть все 7 новых вариантов', k.menu && Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
      check(!k.error && Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. pe: три названия без undefined у каждого нового варианта', k.names);
      note('названия: ' + JSON.stringify(k.names));
      check(!k.error && k.peArtists.length >= 3, '4. pe: в афише Лимы за 12 лет — не меньше трёх перуанских артистов', k.peArtists);
      check(!k.error && k.scales.every(x => ['hall', 'arena'].includes(x)), '4. pe: масштабы — зал или арена', k.scales);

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
      check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. pe: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();

      // 4d. живые жизни pe: с рождения и с 18 лет
      for (const [age, gender, seed] of [['0', 'f', 5792], ['18', 'm', 5793]]) {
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
        check(!l.error && l.cc === 'pe' && !l.errs.length && l.finite && !l.bad.length && !(l.nan && l.nan.n), '4. pe с ' + age + ' лет: ' + MONTHS + ' мес. без ошибок и NaN (' + l.city + ', ' + l.age + ' лет)', l.error || [l.errs.slice(0, 3), l.bad, l.nan]);
        check(!p.errors.length, '4. pe с ' + age + ' лет: ошибок страницы нет', p.errors.slice(0, 3));
        await p.ctx.close();
      }
    }
    // ---------- 6. Жизни других стран не изменились ----------
    if (on(6)) {
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 5796], ['de', '18', 'm', 5797], ['ar', '0', 'm', 5798]]) {
        const run = async old => {
          const { pg, ctx, errors } = await page({ old, seed, country, age, gender, pending: true });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await run(true), b = await run(false);
        const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
        let where = '';
        if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
        check(!BASE && /* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '6. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 579 при __pendingCountries=[pe] — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '6. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
