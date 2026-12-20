// Проверки сборки 355 «Кино, театр, книги поздних стран» (fixes355-data.js, fixes355.js, docs/films.csv → films269-data.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify355_catalog.js
//   BASE=1 — без новых строк: films269-data.js и index.html берутся из OLD_REF (по умолчанию origin/main), fixes355 из index.html
//   снимается — видно, какие проверки держит именно эта сборка (падает).
// Что проверяется:
//  1. Фильмы: у za th id eg ma — не меньше 5–7 своих, у tr no pl — не меньше 8, у nl — 7, у rs (Югославия и Сербия) — 6; id уникальны,
//     новые идут после F0504, прежние не сдвинуты (название, год, режиссёр, страна те же), число строк docs/films.csv = каталогу.
//  2. Каталог 245: книги Италии — не меньше 12, Таиланда — не меньше 12; пьес tr th id eg ma no us fr uk — не меньше 4;
//     новые id после B1262 и P0620, прежние записи не изменились, нет повторов id и пар «название + автор», поля заполнены,
//     у пьес роли — список, у детской книги minAge 6, у взрослых 14+.
//  3. Репертуар 286: у каждой новой пьесы есть строка playMeta286 (жанр t/d/c, известность 1–3, классика c/m).
//  4. Страница: каталог в игре, клуб в Италии и Таиланде видит свои книги, пьесы своей страны — в клубе; без ошибок страницы.
//  5. Подключение: порядок файлов в index.html, офлайн-кэш (файлы в offline-assets.json, имя кэша), ?v= у films269-data.js.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const ORD = require('./order_check');
const BASE = process.env.BASE === '1';
const OLD_REF = process.env.OLD_REF || 'origin/main';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const gitShow = f => cp.execFileSync('git', ['show', OLD_REF + ':' + f], { cwd: ROOT, maxBuffer: 1 << 28 }).toString('utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (ok || extra === '' ? '' : ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 300))); };

const filmsOf = src => new Function(src + ';return filmCatalog269;')();
const INDEX = BASE ? gitShow('index.html').replace(/<script src="fixes355(-data)?\.js[^"]*"><\/script>/g, '') : read('index.html');
const films = filmsOf(BASE ? gitShow('films269-data.js') : read('films269-data.js'));
const oldFilms = filmsOf(gitShow('films269-data.js'));
const orig = (() => { const t = read('catalog245-data.js'); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); })();

// ---------- 1. фильмы ----------
{
  const by = {}; for (const f of films) by[f.origin] = (by[f.origin] || 0) + 1;
  const n = (...names) => names.reduce((a, x) => a + (by[x] || 0), 0);
  const need = [['ЮАР', 6, ['ЮАР']], ['Таиланд', 6, ['Таиланд']], ['Индонезия', 5, ['Индонезия']], ['Египет', 6, ['Египет']], ['Марокко', 5, ['Марокко']],
    ['Турция', 8, ['Турция']], ['Норвегия', 8, ['Норвегия']], ['Польша', 8, ['Польша']], ['Нидерланды', 7, ['Нидерланды']],
    ['Сербия (с Югославией)', 6, ['Сербия', 'Югославия', 'Сербия и Черногория']]];
  for (const [label, min, names] of need) check(n(...names) >= min, 'фильмы: ' + label + ' — не меньше ' + min, n(...names));
  const ids = films.map(f => f.id);
  check(new Set(ids).size === ids.length, 'фильмы: id уникальны');
  const keep = oldFilms.every((o, i) => { const f = films[i]; return f && f.id === o.id && f.title === o.title && f.year === o.year && f.director === o.director && f.origin === o.origin && f.genre === o.genre && f.minAge === o.minAge; });
  check(keep, 'фильмы: прежние строки на своих местах (id, название, год, режиссёр, страна, жанр, возраст)');
  const added = films.filter(f => +f.id.slice(1) > 504 && +f.id.slice(1) <= 563) /* 362: после F0563 — казахстанские фильмы */;
  check(added.every((f, i) => f.id === 'F' + String(505 + i).padStart(4, '0')), 'фильмы: новые id идут подряд после F0504', added.slice(0, 2).map(f => f.id));
  check(added.every(f => f.title && f.original && f.director && f.summary.endsWith('.') && f.year >= 1950 && f.year <= 2025 && [6, 12, 16, 18].includes(f.minAge) && f.country === 'Любая'), 'фильмы: у новых заполнены поля (год 1950–2025, возраст, прокат «Любая»)');
  check(added.every(f => !/[a-zA-Z]/.test(f.title) && !/[a-zA-Z]/.test(f.summary.replace(/\b[IVXL]+\b/g, ''))), 'фильмы: в названиях и описаниях нет латиницы');
  const titles = films.map(f => f.title.toLowerCase().replace(/ё/g, 'е'));
  const oldTitles = new Set(oldFilms.filter(f => +f.id.slice(1) <= 504).map(f => f.title.toLowerCase().replace(/ё/g, 'е')));
  const newTitles = added.map(f => f.title.toLowerCase().replace(/ё/g, 'е'));
  check(new Set(newTitles).size === newTitles.length && newTitles.every(t => !oldTitles.has(t)), 'фильмы: названия новых не повторяют ни друг друга, ни прежние');
  const csvRows = (read('docs/films.csv').match(/\r?\n(?=F\d{4},)/g) || []).length;
  check(BASE || csvRows === films.length, 'фильмы: строк в docs/films.csv столько же, сколько в каталоге', [csvRows, films.length]);
}

// ---------- 2–3. каталог 245 и репертуар 286 ----------
const cat = (() => {
  const code = [read('catalog245-data.js'), read('business286-data.js'), BASE ? '' : read('fixes355-data.js').replace(/^'use strict';/, ''), BASE ? '' : read('fixes355.js').replace(/^'use strict';/, '')].join('\n');
  return new Function(code + ';return {catalog245, playMeta286};')();
})();
{
  const { catalog245: c, playMeta286: meta } = cat;
  const cnt = (list, k) => list.filter(x => x.country === k).length;
  check(cnt(c.books, 'Италия') >= 12, 'книги: Италия — не меньше 12 (в файле данных их 7, из них один дубль 275.91)', cnt(c.books, 'Италия'));
  check(cnt(c.books, 'Таиланд') >= 12, 'книги: Таиланд — не меньше 12', cnt(c.books, 'Таиланд'));
  for (const k of ['Турция', 'Таиланд', 'Индонезия', 'Египет', 'Марокко', 'Норвегия', 'США', 'Франция', 'Великобритания'])
    check(cnt(c.plays, k) >= 4, 'пьесы: ' + k + ' — не меньше 4', cnt(c.plays, k));
  for (const kind of ['books', 'plays']) {
    const list = c[kind], o = orig[kind], ids = list.map(x => x.id);
    check(new Set(ids).size === ids.length, kind + ': id уникальны');
    check(o.every((w, i) => JSON.stringify(list[i]) === JSON.stringify(w)), kind + ': прежние записи не изменились и на своих местах');
    const maxOld = Math.max(...o.map(x => +x.id.slice(1)));
    const added = list.slice(o.length).filter(x => +x.id.slice(1) <= (kind === 'books' ? 1275 : 653)) /* 362: B1276…/P0654… — казахская литература */;
    check(added.length === 0 ? false : added.every((x, i) => +x.id.slice(1) === maxOld + 1 + i && x.id[0] === (kind === 'books' ? 'B' : 'P')), kind + ': новые id идут подряд после последнего (' + maxOld + ')', added.slice(0, 2).map(x => x.id));
    const keys = list.map(x => (x.title + '|' + x.author).toLowerCase());
    check(new Set(keys).size === keys.length, kind + ': пары «название + автор» не повторяются');
    const titles = list.map(x => x.title.toLowerCase().replace(/ё/g, 'е'));
    const dup = added.filter(x => titles.filter(t => t === x.title.toLowerCase().replace(/ё/g, 'е')).length > 1).map(x => x.title);
    check(dup.length === 0, kind + ': у новых нет тёзок в каталоге (по названию ищут постановки студии 272.2)', dup);
    check(added.every(x => x.title && x.author && x.country && x.summary.endsWith('.') && !/[a-zA-Z]/.test((x.title + x.summary + x.author).replace(/\b[IVXL]+\b/g, ''))), kind + ': у новых заполнены поля, нет латиницы');
    if (kind === 'books') check(added.every(x => x.children ? x.minAge === 6 : x.minAge === 14), 'книги: детская — с 6, взрослая — с 14');
    else {
      check(added.every(x => Array.isArray(x.roles) && x.roles.every(r => typeof r === 'string' && r) && [12, 14, 16].includes(x.minAge)), 'пьесы: roles — список строк, возраст 12/14/16');
      check(added.every(x => x.roles.length >= 2), 'пьесы: у новых не меньше двух ролей');
      const bad = list.filter(p => p.minAge > 7 && !/^[tdc][123][cm]$/.test(String(meta[p.id] || ''))).map(p => p.id);
      check(bad.length === 0, 'репертуар 286: у каждой пьесы есть строка playMeta286 (жанр, известность, классика)', bad.slice(0, 10));
    }
  }
}

// ---------- 5. подключение ----------
{
  const order = ORD.scripts(INDEX), i = order.indexOf('fixes355-data.js');
  if (BASE) check(false, 'подключение: fixes355-data.js в index.html (BASE=1 — снят, проверка падает)');
  else {
    check(i > 0 && order[i + 1] === 'fixes355.js', 'подключение: fixes355-data.js и fixes355.js идут парой');
    check(order.indexOf('fixes27599.js') < i && i < order.indexOf('fixes27590-data.js') && i < order.indexOf('forks306.js') && order.indexOf('forks306.js') < order.indexOf('bootstrap61.js'), 'подключение: после fixes27599.js, перед fixes27590*.js и forks306.js');
    check(ORD.tail(order, 'fixes355.js', 'bootstrap61.js'), 'подключение: после fixes355.js до bootstrap61.js — только допустимое', ORD.bad(order, 'fixes355.js', 'bootstrap61.js'));
    check(order.indexOf('business286-data.js') < i && order.indexOf('catalog245-data.js') < i, 'подключение: каталог 245 и playMeta286 загружены раньше');
    const assets = JSON.parse(read('offline-assets.json'));
    check(assets.includes('fixes355-data.js') && assets.includes('fixes355.js'), 'офлайн: оба файла в offline-assets.json');
    check(/life-offline-317\.(11[9]|1[2-9]\d|[2-9]\d\d)/.test(read('offline-worker.js')), 'офлайн: имя кэша поднято до 317.119 и выше');
    check(!/films269-data\.js\?v=269"/.test(INDEX), 'подключение: у films269-data.js поднят ?v=');
    check(/fixes355-data\.js'/.test(read('tools/text_audit.py')), 'text_audit: fixes355-data.js в LIVE_DATA');
  }
}

// ---------- 4. страница ----------
(async () => {
  const { chromium } = require('playwright');
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { let a = 355 >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html') body = Buffer.from(INDEX);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const r = await pg.evaluate(() => {
    const out = {};
    out.itAll = catalog245.books.filter(b => b.country === 'Италия').length; out.thAll = catalog245.books.filter(b => b.country === 'Таиланд').length;
    out.books = catalog245.books.length; out.plays = catalog245.plays.length;
    out.newBooks = catalog245.books.filter(b => +b.id.slice(1) >= 1263 && +b.id.slice(1) <= 1275).length;
    out.newPlays = catalog245.plays.filter(p => +p.id.slice(1) >= 621 && +p.id.slice(1) <= 653).length;
    out.metaOk = catalog245.plays.every(p => p.minAge <= 7 || /^[tdc][123][cm]$/.test(String(playMeta286[p.id] || '')));
    out.roleN = typeof plays355 === 'undefined' ? [] : plays355.flatMap(p => p.roles).filter(r => roleSex2752(r) === 'n');
    out.roleBad = typeof roleSex355 === 'undefined' ? [] : [...roleSex355.f.filter(r => roleSex2752(r) !== 'f'), ...roleSex355.m.filter(r => roleSex2752(r) !== 'm')];
    out.roleF = typeof plays355 === 'undefined' ? 0 : plays355.filter(p => p.roles.some(r => roleSex2752(r) === 'f') && p.roles.some(r => roleSex2752(r) === 'm')).length;
    out.films = filmCatalog269.length;
    out.dupFilm = filmCatalog269.length - new Set(filmCatalog269.map(f => f.id)).size;
    const pool = (cc, kind) => { const s0 = typeof s !== 'undefined' ? s : null; const m = { country: cc }; const name = countries[cc].name; return (kind === 'book' ? catalog245.books : catalog245.plays).filter(w => w.minAge <= 30 && (w.country === 'Любая' || w.country === name)).map(w => w.id); };
    out.itBooks = pool('it', 'book').filter(i => +i.slice(1) >= 1263).length;
    out.thBooks = pool('th', 'book').filter(i => +i.slice(1) >= 1263).length;
    out.usPlays = pool('us', 'play').filter(i => +i.slice(1) >= 621).length;
    out.ukPlays = pool('uk', 'play').filter(i => +i.slice(1) >= 621).length;
    out.gbFromUs = pool('us', 'play').includes(catalog245.plays.find(p => p.title === 'Сторож')?.id);
    out.caSees = pool('ca', 'play').filter(i => +i.slice(1) >= 621).length; // Канада: только «Любая» и «Канада» — своих новых пьес нет
    return out;
  });
  const wantBooks = BASE ? 0 : 13, wantPlays = BASE ? 0 : 33;
  check(r.newBooks === wantBooks, 'страница: новых книг в каталоге игры — ' + wantBooks, r.newBooks);
  check(r.newPlays === wantPlays, 'страница: новых пьес в каталоге игры — ' + wantPlays, r.newPlays);
  check(r.metaOk, 'страница: у всех пьес каталога есть playMeta286');
  check(r.dupFilm === 0 && r.films === films.length, 'страница: фильмов столько же, сколько в файле, id без повторов', [r.films, films.length]);
  if (!BASE) {
    check(r.roleN.length === 0 && r.roleBad.length === 0, 'страница: пол каждой новой роли определяется (roleSex2752), списки roleSex355 сходятся', [r.roleN, r.roleBad]);
    check(r.roleF >= 25, 'страница: в большинстве новых пьес есть и женские, и мужские роли', r.roleF);
    check(r.itAll >= 12 && r.itAll <= 18 && r.thAll >= 12 && r.thAll <= 18, 'страница: после склейки дублей 275.91 книг Италии и Таиланда — 12–18', [r.itAll, r.thAll]);
    check(r.itBooks === 9 && r.thBooks === 4, 'страница: клуб в Италии видит 9 новых книг, в Таиланде — 4', [r.itBooks, r.thBooks]);
    check(r.usPlays === 6 && r.ukPlays === 7, 'страница: студия в США видит 6 своих новых пьес, в Британии — 7', [r.usPlays, r.ukPlays]);
    check(r.gbFromUs === false, 'страница: пьесы Британии у студии США не смешиваются со своими (общий язык — только в репертуаре 286)');
    check(r.caSees === 0, 'страница: в Канаде новых пьес других стран в клубе нет');
  }
  check(errors.length === 0, 'страница: без ошибок при загрузке', errors);
  await browser.close();
  console.log(`\n${pass} прошло, ${fail} упало`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
