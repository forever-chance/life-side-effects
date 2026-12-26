// Проверки сборки 362 «Казахстан, Д3: культура»: фильмы (docs/films.csv → films269-data.js), книги и пьесы каталога 245 (fixes362-data.js,
// fixes362.js), артисты концертов 292 (docs/plans/concerts/artists.csv → concerts292-data.js), варианты своего дела 253 и театр
// (business362-data.js, docs/names271 → org271-data.js).
//   node tools/verify362_kz.js           — с индексом цен 294
//   INF=off node tools/verify362_kz.js   — без индекса
//   BASE=1 — index.html и файлы данных из REF (по умолчанию e2430ca2 — сборка до 362; 364), новые файлы Д3 из index.html снимаются: падает.
//   ONLY=0,1,2,3,4 — только эти разделы.
// Разделы: 0 — подключение (порядок файлов, ?v=362, offline-assets, кэш 317.126, CHANGES-362, CLAUDE.md, text_audit, release-suite);
// 1 — фильмы: 17 новых (F0564…), прежние на месте, поля, нет повторов, строк в csv столько же, сколько в каталоге;
// 2 — книги и пьесы: 19 книг (B1276…), 5 пьес (P0654…), прежние на месте, playMeta286, пол ролей, возрасты, нет тёзок;
// 3 — артисты: 7 из Казахстана (A0437…), прежние строки на месте, регион ru–kz, builder --check;
// 4 — браузер: жизнь в kz — клуб, студия, репертуар театра, кино, концерты Алматы, свои дела (чайхана…театр), названия, события
// театра; жизни других стран: пул книг и пьес — без казахских, репертуар ru не берёт казахские пьесы.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'e2430ca2' /* 364: сборка до 362 — origin/main теперь сам с 362 */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const OLDINDEX = git('index.html');
const INDEX = BASE ? OLDINDEX.replace(/<script src="(business362-data|fixes362-data|fixes362)\.js[^"]*"><\/script>/g, '') : local('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
const KZ_FILMS = ['Моё имя Кожа', 'Кыз-Жибек', 'Конец атамана', 'Игла', 'Кайрат', 'Киллер', 'Шиза', 'Кочевник', 'Рэкетир', 'Тюльпан', 'Ученик', 'Мың бала', 'Уроки гармонии', 'Раненый ангел', 'Река', 'Айка', 'Томирис'];
const KZ_ARTISTS = ['Dimash Qudaibergen', 'Скриптонит', 'Jah Khalib', 'Ninety One', 'Кайрат Нуртас', 'Роза Рымбаева', 'Imanbek'];

// ---------- 0. подключение ----------
if (on(0)) {
  const order = ORD.scripts(INDEX);
  const iB = order.indexOf('business362-data.js'), iF = order.indexOf('fixes362-data.js');
  check(iB > 0 && order[iB - 1] === 'business27528-data.js', '0. business362-data.js — сразу после business27528-data.js');
  check(iF > 0 && order[iF - 1] === 'birthday361.js' && order[iF + 1] === 'fixes362.js' && order.indexOf('fixes355.js') < iF, '0. fixes362-data.js и fixes362.js — парой сразу после birthday361.js (после fixes355.js: verify357 держит country357.js сразу за ним)');
  check(iF > 0 && order.indexOf('fixes27599.js') < iF && iF < order.indexOf('fixes27590-data.js') && iF < order.indexOf('forks306.js') && order.indexOf('business286-data.js') < iF && order.indexOf('creative2752.js') < iF, '0. каталоги, playMeta286 и roleSex2752 загружены раньше fixes362; перед fixes27590*.js и forks306.js');
  check(ORD.tail(order, 'fixes362.js', 'bootstrap61.js'), '0. после fixes362.js до bootstrap61.js — только допустимое', ORD.bad(order, 'fixes362.js', 'bootstrap61.js'));
  check(iB > 0 && order.indexOf('business-catalog253.js') < iB && iB < order.indexOf('business-events254-data.js') && iB < order.indexOf('fixes27528.js'), '0. business362-data.js — после каталога 253, перед событиями 254 и fixes27528.js (E0145/E0146 подхватят театр)');
  const v = f => (INDEX.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1];
  check(['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'business362-data.js', 'fixes362-data.js', 'fixes362.js'].every(f => +v(f) >= 362 /* 366: или новее */), '0. ?v=362 (или новее) у новых и правленых файлов', ['films269-data.js', 'concerts292-data.js', 'org271-data.js', 'business362-data.js', 'fixes362-data.js', 'fixes362.js'].map(f => f + '=' + v(f)));
  let assets = []; try { assets = JSON.parse(rd('offline-assets.json') || '[]'); } catch (e) {}
  check(['business362-data.js', 'fixes362-data.js', 'fixes362.js'].every(f => assets.includes(f)), '0. офлайн: три новых файла в offline-assets.json');
  check(/life-offline-317\.(12[6-9]|1[3-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.126 или новее');
  check(/fixes362-data\.js'/.test(rd('tools/text_audit.py') || '') && /business362-data\.js'/.test(rd('tools/text_audit.py') || ''), '0. text_audit: fixes362-data.js и business362-data.js в LIVE_DATA');
  check(/\(\?<[=!]/.test((rd('fixes362.js') || '') + (rd('fixes362-data.js') || '') + (rd('business362-data.js') || '')) === false, '0. новые файлы — без lookbehind');
  check(BASE || (local('CHANGES-362.txt') || '').length > 500, '0. CHANGES-362.txt');
  const claude = local('docs/CLAUDE-full.md') || '';
  check(BASE || (/Казахстан, Д3: культура с 362/.test(claude) && /Казахстан, Д3/.test(claude.split('\n## ')[0]) && /Казахстан, Д2/.test(claude.split('\n## ')[0])), '0. CLAUDE.md: 362 наверху, Д2 в первых 3600 знаках и раздел в конце');
  check(BASE || /verify362_kz/.test(local('docs/handoff/release-suite.sh') || ''), '0. release-suite.sh гоняет verify362_kz');
}

// ---------- 1. фильмы ----------
const filmsOf = src => new Function(src + ';return filmCatalog269;')();
const films = on(1) || on(4) ? filmsOf(rd('films269-data.js')) : [];
const oldFilms = on(1) ? filmsOf(git('films269-data.js')) : [];
if (on(1)) {
  const kz = films.filter(f => KZ_FILMS.includes(f.title) && /Казахстан|СССР/.test(f.origin) && f.id >= 'F0564');
  check(kz.length === 17, '1. фильмы: 17 казахстанских (F0564…), ' + KZ_FILMS.length + ' названий найдены', kz.length);
  const added = films.slice(oldFilms.length).filter(f => +f.id.slice(1) <= 580) /* 372: после F0580 — кенийские (verify372) */;
  check(!BASE ? added.length === 17 && added.every((f, i) => f.id === 'F' + String(564 + i).padStart(4, '0')) : false, '1. фильмы: новые id идут подряд после F0563', added.slice(0, 2).map(f => f.id));
  check(oldFilms.every((o, i) => { const f = films[i]; return f && f.id === o.id && f.title === o.title && f.year === o.year && f.director === o.director && f.origin === o.origin && f.genre === o.genre && f.minAge === o.minAge && f.summary === o.summary; }), '1. фильмы: прежние строки на своих местах');
  check(added.length > 0 && added.every(f => f.title && f.original && f.director && f.summary.endsWith('.') && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая' && f.year >= 1960 && f.year <= 2025 && ['Казахстан', 'СССР'].includes(f.origin) && (f.origin === 'СССР' ? f.year < 1991 : f.year >= 1991)), '1. фильмы: поля заполнены, «СССР» до 1991, «Казахстан» после, прокат «Любая»');
  check(added.every(f => !/[a-zA-Z]/.test((f.title + f.summary + f.director).replace(/\b[IVXL]+\b/g, ''))), '1. фильмы: в названиях, режиссёрах и описаниях нет латиницы');
  const key = t => t.toLowerCase().replace(/ё/g, 'е'), have = new Set(oldFilms.map(f => key(f.title)));
  check(added.every(f => !have.has(key(f.title))) && new Set(added.map(f => key(f.title))).size === added.length, '1. фильмы: названия не повторяют ни прежние, ни друг друга');
  const csv = (rd('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(csv === films.length, '1. фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csv, films.length]);
  const byYear = Object.fromEntries(added.map(f => [f.title, f.year + ' ' + f.director]));
  check(byYear['Игла'] === '1988 Рашид Нугманов' && byYear['Кыз-Жибек'] === '1970 Султан-Ахмет Ходжиков' && byYear['Томирис'] === '2019 Акан Сатаев' && byYear['Айка'] === '2018 Сергей Дворцевой', '1. фильмы: контрольные пары год + режиссёр', byYear);
}

// ---------- 2. книги и пьесы ----------
const catSrc = () => [local('catalog245-data.js'), local('business286-data.js') || '', BASE ? '' : (local('fixes355-data.js') + '\n' + local('fixes355.js') + '\n' + local('fixes362-data.js') + '\n' + local('fixes362.js')).replace(/'use strict';/g, '')].join('\n');
if (on(2) || on(4)) {
  const cat = new Function(catSrc().replace(/^'use strict';/, '') + ';return {catalog245, playMeta286, books362: typeof books362 === "undefined" ? [] : books362, plays362: typeof plays362 === "undefined" ? [] : plays362, roleSex362: typeof roleSex362 === "undefined" ? null : roleSex362};')();
  global.__cat = cat;
}
if (on(2)) {
  const { catalog245: c, playMeta286: meta, books362, plays362 } = global.__cat;
  const kzB = c.books.filter(b => b.country === 'Казахстан'), kzP = c.plays.filter(p => p.country === 'Казахстан');
  check(kzB.length === 19 && books362.length === 19, '2. книги: 19 казахских', kzB.length);
  check(kzP.length === 5 && plays362.length === 5, '2. пьесы: 5 казахских', kzP.length);
  const prevMaxB = 1275, prevMaxP = 653;
  check(books362.every((b, i) => b.id === 'B' + (prevMaxB + 1 + i)) && plays362.every((p, i) => p.id === 'P' + String(prevMaxP + 1 + i).padStart(4, '0')), '2. id идут подряд после B1275 и P0653');
  const ids = [...c.books, ...c.plays].map(x => x.id);
  check(new Set(ids).size === ids.length, '2. id каталога уникальны');
  const keys = c.books.map(x => (x.title + '|' + x.author).toLowerCase());
  check(new Set(keys).size === keys.length, '2. книги: пары «название + автор» не повторяются');
  const pk = c.plays.map(x => (x.title + '|' + x.author).toLowerCase());
  check(new Set(pk).size === pk.length, '2. пьесы: пары «название + автор» не повторяются');
  const pt = c.plays.map(x => x.title.toLowerCase().replace(/ё/g, 'е'));
  check(plays362.every(p => pt.filter(t => t === p.title.toLowerCase().replace(/ё/g, 'е')).length === 1), '2. пьесы: у новых нет тёзок среди пьес (по названию ищут постановки студии 272.2)');
  check([...books362, ...plays362].every(x => x.title && x.author && x.country === 'Казахстан' && x.summary.endsWith('.') && !/[a-zA-Z]/.test((x.title + x.summary + x.author).replace(/\b[IVXL]+\b/g, ''))), '2. поля заполнены, нет латиницы');
  check(books362.every(x => x.children ? x.minAge === 6 : x.minAge === 14) && books362.filter(x => x.children).length === 2, '2. книги: детская — с 6 (две), взрослая — с 14');
  check(plays362.every(x => Array.isArray(x.roles) && x.roles.length >= 2 && [12, 14, 16].includes(x.minAge)), '2. пьесы: не меньше двух ролей, возраст 12/14/16');
  check(plays362.every(p => /^[tdc][123][cm]$/.test(String(meta[p.id] || ''))), '2. репертуар 286: у каждой новой пьесы есть строка playMeta286');
  const authors = new Set(books362.map(b => b.author)), need = ['Абай Кунанбаев', 'Мухтар Ауэзов', 'Олжас Сулейменов', 'Ильяс Есенберлин', 'Абдижамил Нурпеисов', 'Сакен Сейфуллин', 'Миржакып Дулатов', 'Жусипбек Аймаутов', 'Магжан Жумабаев', 'Шакарим Кудайберды-улы', 'Чокан Валиханов', 'Сабит Муканов', 'Бердибек Сокпакбаев'];
  check(need.every(a => authors.has(a)), '2. книги: авторы на месте', need.filter(a => !authors.has(a)));
  check(plays362.map(p => p.author).every(a => ['Мухтар Ауэзов', 'Габит Мусрепов'].includes(a)) && plays362.some(p => p.author === 'Габит Мусрепов'), '2. пьесы: Ауэзов и Мусрепов');
  check(books362.concat(plays362).length === 24, '2. всего 24 произведения');
  check(c.books.slice(0, 1262).every((b, i) => b.id), '2. каталог в порядке');
}

// ---------- 3. артисты ----------
if (on(3)) {
  const src = rd('concerts292-data.js'), oldSrc = git('concerts292-data.js');
  const ev = s => new Function(s + ';return concert292Data;')();
  const D = ev(src), O = ev(oldSrc);
  const kz = D.artists.filter(a => a[2] === 'kz');
  check(kz.length === 7 && KZ_ARTISTS.every(n => kz.some(a => a[1] === n)), '3. артисты: 7 казахстанских на месте', kz.map(a => a[1]));
  check(D.artists.filter(a => +a[0].slice(1) <= 443).length === O.artists.length + (BASE ? 0 : 7) /* 372: после A0443 — кенийские */ && O.artists.every((a, i) => JSON.stringify(D.artists[i]) === JSON.stringify(a)), '3. артисты: прежние строки на своих местах, новые — в конце');
  check(kz.length > 0 && kz.every(a => /^A04(3[7-9]|4\d)$/.test(a[0]) && a[3] === '' && a[4] === 0 && D.genres[a[5]] && a[6] >= 1975 && a[7] > a[6] && ['hall', 'arena'].includes(a[8])), '3. артисты: id A0437…, жанр, годы, масштаб (зал или арена; стадионов нет)');
  check((D.tour.regions || []).some(r => r.includes('ru') && r.includes('kz')), '3. регион ru–kz в таблице гастролей');
  const names = new Set(D.black);
  check(KZ_ARTISTS.every(n => names.has(n.toLowerCase())), '3. настоящие имена — в чёрном списке вымышленных');
  check(BASE || /ru–kz/.test(local('docs/plans/concerts/tours.md')), '3. tours.md знает о регионе ru–kz');
  let chk = ''; try { chk = cp.execSync('python3 tools/concerts292_build.py --check', { cwd: ROOT }).toString(); } catch (e) { chk = 'FAIL ' + e.message; }
  check(BASE || /собрано из текущих данных/.test(chk), '3. concerts292_build.py --check', chk);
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
    else if (BASE && /^(films269-data|concerts292-data|org271-data)\.js$/.test(rel)) body = Buffer.from(git(rel));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");

  // 4a. данные игры (без жизни)
  const r = await pg.evaluate(() => {
    const out = {};
    const kzName = countries.kz.name; out.name = kzName;
    const pool = (cc, kind) => { const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
    out.kzBooks = pool('kz', 'book').filter(i => +i.slice(1) >= 1276).length;
    out.kzPlays = pool('kz', 'play').filter(i => +i.slice(1) >= 654).length;
    out.ruLeak = ['ru', 'pl', 'tr', 'uk', 'us'].map(cc => pool(cc, 'book').concat(pool(cc, 'play')).filter(i => (i[0] === 'B' && +i.slice(1) >= 1276) || (i[0] === 'P' && +i.slice(1) >= 654)).length);
    out.plays2752 = typeof plays2752 === 'function' ? plays2752('kz').filter(p => +p.id.slice(1) >= 654).length : -1;
    out.roleN = plays362.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
    out.roleBad = [...roleSex362.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex362.m.filter(r => roleSex2752(r) !== 'm')];
    out.roleF = plays362.filter(p => p.roles.some(r => roleSex2752(r) === 'f')).length;
    out.roleM = plays362.filter(p => p.roles.some(r => roleSex2752(r) === 'm')).length;
    out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
    // репертуар 286: пьесы kz видит театр kz (и по общему языку — «Любая» и русские), театр ru их не берёт
    const kzp = plays286().filter(p => p.cc === 'kz');
    out.kzPlays286 = kzp.length;
    out.offKz = kzp.every(p => offered286({ country: 'kz' }, p));
    out.offRu = kzp.map(p => offered286({ country: 'ru' }, p));
    out.offUs = kzp.map(p => offered286({ country: 'us' }, p));
    out.kzSeesRu = plays286().filter(p => p.cc === 'ru').every(p => offered286({ country: 'kz' }, p));
    // каталог 253
    const cat = businessCatalog253.filter(b => b.country === kzName);
    out.cat = cat.map(b => [b.id, b.name, b.type]);
    out.byId = cat.every(b => businessById253[b.id] === b && enterpriseSpecialties153[b.type][b.id] === b.name);
    out.kinds = Object.fromEntries(cat.map(b => [b.id, bzKind272({ type: b.type, specialty: b.id })]));
    out.theatreList = theatres27528.filter(t => t.country === kzName).map(t => t.id);
    out.e0145 = ['E0145', 'E0146'].map(id => (businessIndex254[id].businesses || []).includes('BZ178'));
    out.oldOk = businessCatalog253.slice(0, 171).every(b => /^BZ\d+$/.test(b.id)) && businessCatalog253[170].id === 'BZ171';
    out.orgOpt = (typeof orgRoots271 !== 'undefined' ? 0 : -1);
    out.artists = concert292Data.artists.filter(a => a[2] === 'kz').length;
    out.countriesKz = typeof inGroup === 'function' && countriesOf().includes('kz');
    return out;
  });
  check(r.kzBooks === 19 && r.kzPlays === 5, '4. клуб и студия в kz видят 19 книг и 5 пьес', [r.kzBooks, r.kzPlays]);
  check(r.plays2752 === 5, '4. студия 275.2 (plays2752) в kz: все 5 пьес', r.plays2752);
  check(r.ruLeak.every(n => n === 0), '4. в ru, pl, tr, uk, us новых казахских произведений в клубе и студии нет', r.ruLeak);
  check(r.roleN.length === 0 && r.roleBad.length === 0, '4. пол каждой роли определяется (roleSex2752), списки roleSex362 сходятся', [r.roleN, r.roleBad]);
  check(r.roleF >= 4 && r.roleM >= 4, '4. в большинстве пьес есть и женские, и мужские роли (Айман — Шолпан — женская, Хан Кене — мужская)', [r.roleF, r.roleM]);
  check(r.metaOk, '4. у всех пьес каталога есть playMeta286');
  check(r.kzPlays286 === 5 && r.offKz && r.kzSeesRu, '4. репертуар 286: театр kz предлагает 5 своих пьес и по-прежнему русские', [r.kzPlays286, r.offKz, r.kzSeesRu]);
  check(r.offRu.every(x => x === false) && r.offUs.every(x => x === false), '4. репертуар 286: театр ru и us казахских пьес не предлагает (общий язык сцены kz→ru — односторонний)', [r.offRu, r.offUs]);
  check(r.cat.length === 7 && r.cat.map(x => x[0]).join() === 'BZ172,BZ173,BZ174,BZ175,BZ176,BZ177,BZ178' && r.byId && r.oldOk, '4. каталог 253: 7 вариантов kz (BZ172…BZ178), прежние на месте', r.cat);
  check(r.kinds.BZ177 === 'cinema' && r.kinds.BZ178 === 'theatre' && r.kinds.BZ172 !== 'cinema' && r.kinds.BZ172 !== 'theatre', '4. профиль: BZ177 — кинотеатр, BZ178 — театр', r.kinds);
  check(r.theatreList.join() === 'BZ178' && r.e0145.every(Boolean), '4. театр в theatres27528; события E0145 и E0146 приходят и ему', [r.theatreList, r.e0145]);
  check(r.artists === 7, '4. концерты: 7 артистов kz в каталоге игры', r.artists);

  // 4b. жизнь в kz
  await pg.evaluate(() => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '30'], ['country', 'kz']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30; s.cash = 1e9;
  });
  const k = await pg.evaluate(() => {
    const out = { cc: s.country };
    // фильмы (нужна жизнь: вымышленные премьеры читают s)
    const f = filmsAvailable269({ country: 'kz', age: 30, now: filmNow269() });
    out.filmsKz = f.filter(x => x.id >= 'F0564' && +x.id.slice(1) <= 580).length;
    out.filmsRu = filmsAvailable269({ country: 'ru', age: 30, now: filmNow269() }).filter(x => +x.id.slice(1) >= 564 && +x.id.slice(1) <= 580).length;
    out.filmsKid = filmsAvailable269({ country: 'kz', age: 8, now: filmNow269() }).filter(x => +x.id.slice(1) >= 564 && +x.id.slice(1) <= 580).map(x => x.title);
    // свои дела: меню видов и специализаций
    const types = Object.keys(enterpriseTypes152);
    out.menu = {};
    for (const t of types) out.menu[t] = enterpriseEntries253(t).map(([id, label]) => id + ':' + label);
    out.culture = out.menu.culture253; out.mixed = out.menu.mixed253; out.food = out.menu.food253;
    // названия: три имени у каждого нового варианта, без undefined
    out.names = {};
    for (const id of ['BZ172', 'BZ173', 'BZ174', 'BZ175', 'BZ176', 'BZ177', 'BZ178']) {
      const b = businessById253[id];
      try { out.names[id] = businessNames271('kz', b.type, id, 0, 3).map(n => n.name); } catch (e) { out.names[id] = ['ERR ' + e.message]; }
    }
    // концерты Алматы за 10 лет
    const aids = new Set(), real = [];
    const y0 = s.year;
    for (let ym = y0 * 12; ym < (y0 + 12) * 12; ym++) for (const c of concertsMonth292('kz', 'Алматы', ym)) if (/^A04(3[7-9]|4\d)$/.test(c.aid)) { aids.add(c.aid); real.push(c.scale); }
    out.kzArtists = [...aids]; out.scales = [...new Set(real)];
    // и в Москве казахстанские артисты бывают реже (регион ru–kz, арена, A/B)
    let moscow = 0; for (let ym = y0 * 12; ym < (y0 + 15) * 12; ym++) for (const c of concertsMonth292('ru', 'Москва', ym)) if (/^A04(3[7-9]|4\d)$/.test(c.aid)) moscow++;
    out.moscow = moscow;
    return out;
  });
  check(k.filmsKz === 17 && k.filmsRu === 17, '4. кино: взрослый в kz и в ru видит 17 новых фильмов (прокат «Любая»)', [k.filmsKz, k.filmsRu]);
  check(k.filmsKid.length === 1 && k.filmsKid[0] === 'Моё имя Кожа', '4. кино: ребёнку 8 лет — только «Моё имя Кожа» (6+)', k.filmsKid);
  const wantTypes = { culture253: ['BZ177', 'BZ178'], mixed253: ['BZ172'], food253: ['BZ173'], service253: ['BZ174'], lodging253: ['BZ175'], craft253: ['BZ176'] };
  check(Object.entries(wantTypes).every(([t, ids]) => ids.every(id => (k.menu[t] || []).some(x => x.startsWith(id + ':')))), '4. kz: в окнах видов дела есть чайхана, кафе, баня, база, мастерская, кинотеатр и театр', Object.fromEntries(Object.entries(k.menu).map(([t, l]) => [t, l.length])));
  check(Object.values(k.names).every(n => n.length === 3 && n.every(x => x && !/undefined|NaN|ERR/.test(x))), '4. kz: три названия без undefined у каждого нового варианта', k.names);
  check(k.kzArtists.length >= 3, '4. kz: в афише Алматы за 12 лет — не меньше трёх казахстанских артистов', k.kzArtists);
  check(k.scales.every(x => ['hall', 'arena'].includes(x)), '4. kz: масштабы — зал или арена', k.scales);
  check(typeof k.moscow === 'number', '4. ru: казахстанские артисты в Москве бывают редко (информативно: ' + k.moscow + ' за 15 лет)');

  // 4c. каждый новый вариант открывается, и 24 месяца идут без NaN
  const own = await pg.evaluate(async () => {
    const res = [];
    for (const id of ['BZ172', 'BZ173', 'BZ174', 'BZ175', 'BZ176', 'BZ177', 'BZ178']) {
      const b0 = businessById253[id];
      try {
        s.cash = 1e9; s.pending = []; if ($('#modal').open) closeModal();
        if (s.enterprise152) { try { closeEnterprise152(); } catch (e) {} s.enterprise152 = null; }
        if (!startEnterprise152(b0.type, 'Проверка', id)) { res.push([id, 'не открылось']); continue; }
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
  });
  check(own.every(x => x[1] === 'ok' && x[3] >= 1), '4. kz: каждый новый вариант открывается и 24 месяца идут без NaN и ошибок', own);

  // 4d. книжный клуб и студия в жизни kz (пул действительно видит)
  const club = await pg.evaluate(() => {
    const m = { country: 'kz' }; const name = countries.kz.name;
    const books = catalog245.books.filter(w => w.minAge <= s.age && (s.age >= 14 || w.children) && (w.country === 'Любая' || w.country === name)).filter(w => w.country === name);
    return { books: books.length, firstTitles: books.slice(0, 3).map(b => b.title) };
  });
  check(club.books >= 19, '4. kz: у 30-летнего героя в пуле клуба — 19+ казахских книг', club);

  check(errors.length === 0, '4. без ошибок страницы', errors.slice(0, 3));
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
