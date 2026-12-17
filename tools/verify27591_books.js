// Проверки сборки 275.91 «Дубли каталога книг» (fixes27591.js): B1056, B1161, B1219 склеены с B0785, B1160, B1240 как в 275.15.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27591_books.js
// BASE=1 — без fixes27591.js (тег снимается из index.html): видно, какие проверки держит именно новый файл.
// Что проверяется:
//  1. Каталог: трёх дублей нет, основные на месте (482 книги), «Полураспад» (B0485) стал «Полжизни», P0190 — с 16 лет, остальные
//     произведения те же, что в файле данных (кроме правок 275.15).
//  2. Клуб: в Италии, Норвегии, Египте и Марокко читают основные книги, дублей в выборе нет; «Сонэдзаки» в студии — с 16.
//  3. Старое сохранение: книга клуба и прошлые программы с дублями читаются как основные до переписывания и переписываются
//     при открытии жизни из хранилища (перезагрузка страницы) и в начале месяца; «Прочитанное в клубах» и «Любимое» героя
//     видят основную книгу один раз.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (ok || extra === '' ? '' : ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700))); };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(() => { let a = 27591 >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(INDEX.replace(/<script src="fixes27591\.js[^"]*"><\/script>/, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors };
}
async function life(pg, country = 'ru', age = 30) {
  await pg.evaluate(([c, a]) => { try { localStorage.clear(); } catch (e) {} for (const [k, v] of [['startAge', String(a)], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
  });
}

(async () => {
  const browser = await chromium.launch();
  const orig = (() => { const t = read('catalog245-data.js'); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); })();
  const DUP = { B1056: 'B0785', B1161: 'B1160', B1219: 'B1240' };

  // ---------- 1. каталог ----------
  {
    const { pg, errors } = await open(browser);
    await life(pg, 'ru', 30);
    const r = await pg.evaluate(() => ({
      books: catalog245.books.map(b => [b.id, b.title, b.minAge]), plays: catalog245.plays.map(p => [p.id, p.title, p.minAge]),
    }));
    // 355: книги B1263+ и пьесы P0621+ дописаны сборкой 355 (fixes355.js) — здесь считаем только то, что было в файле данных.
    r.books = r.books.filter(b => +b[0].slice(1) <= 1262); r.plays = r.plays.filter(p => +p[0].slice(1) <= 620);
    const ids = new Set(r.books.map(b => b[0])), by = Object.fromEntries(r.books.map(b => [b[0], b]));
    if (!BASE) {
      check(Object.keys(DUP).every(d => !ids.has(d)) && Object.values(DUP).every(m => ids.has(m)), '1: дублей B1056, B1161, B1219 нет, B0785, B1160, B1240 на месте');
      check(r.books.length === 482 && r.plays.length === 222, '1: 482 книги и 222 пьесы', [r.books.length, r.plays.length]);
      check(by.B0485 && by.B0485[1] === 'Полжизни' && !r.books.some(b => /Полураспад/.test(b[1])), '1: B0485 называется «Полжизни»', by.B0485);
      const was = new Map(orig.books.map(b => [b.id, b]));
      const diff = r.books.filter(b => was.get(b[0]).title !== b[1]).map(b => b[0]);
      check(diff.join() === 'B0485', '1: заглавие меняется только у B0485', diff);
      const pw = new Map(orig.plays.map(p => [p.id, p]));
      const pd = r.plays.filter(p => pw.get(p[0]).minAge !== p[2] || pw.get(p[0]).title !== p[1]).map(p => p[0] + ':' + pw.get(p[0]).minAge + '→' + p[2]);
      check(pd.join() === 'P0190:14→16', '1: у пьес меняется только P0190 — с 14 до 16', pd);
    } else {
      check(ids.has('B1056') && ids.has('B1161') && ids.has('B1219') && by.B0485[1] === 'Полураспад', '1 (BASE): без файла дубли в каталоге, заглавие прежнее');
    }
    check(errors.length === 0, '1: ошибок страницы нет', errors);
    await pg.context().close();
  }

  // ---------- 2. клуб и студия ----------
  {
    const { pg, errors } = await open(browser);
    await life(pg, 'ru', 30);
    const r = await pg.evaluate(() => {
      const out = {};
      const kinds = Object.keys(clubsCatalog19);
      const book = kinds.find(k => { try { return clubKind245({ type: k }) === 'book'; } catch (e) { return false; } });
      const play = kinds.find(k => { try { return clubKind245({ type: k }) === 'play'; } catch (e) { return false; } });
      out.kinds = [book, play];
      const m = { id: 'club-t', type: book, country: s.country, city: residenceCity(), status: 'active', program245: null, programHistory245: [] };
      s.clubs19 ??= { memberships: [] }; s.clubs19.memberships = [m];
      const pool = (country, age, mm = m) => { mm.country = country; s.age = age; return clubPool245(mm).map(w => w.id); };
      out.it = pool('it', 30); out.no = pool('no', 30); out.eg = pool('eg', 30); out.ma = pool('ma', 30); out.ru = pool('ru', 30);
      out.it6 = pool('it', 8);
      if (play) {
        const pm = { id: 'club-p', type: play, country: 'jp', city: residenceCity(), status: 'active', program245: null, programHistory245: [] };
        s.clubs19.memberships.push(pm);
        out.jp15 = pool('jp', 15, pm); out.jp16 = pool('jp', 16, pm);
      }
      return out;
    });
    console.log('     клуб: ' + JSON.stringify(r.kinds));
    if (!BASE) {
      check(r.it.includes('B0785') && !r.it.includes('B1056'), '2: Италия — «Пиноккио» (B0785), «Приключений Пиноккио» нет', [r.it.includes('B0785'), r.it.includes('B1056')]);
      check(r.it6.includes('B0785') && !r.it6.includes('B1056'), '2: ребёнок 8 лет в Италии — тоже B0785');
      check(r.no.includes('B1160') && !r.no.includes('B1161'), '2: Норвегия — «Кардамон» (B1160), B1161 нет');
      check(r.eg.includes('B1240') && !r.eg.includes('B1219') && r.ma.includes('B1240') && !r.ma.includes('B1219'), '2: Египет и Марокко — «Тысяча и одна ночь» (B1240), B1219 нет');
      check(!r.ru.some(i => DUP[i]), '2: в России дублей нет');
      check(r.jp15 && !r.jp15.includes('P0190') && r.jp16.includes('P0190'), '2: «Сонэдзаки» (P0190) в студии Японии — не в 15, есть в 16', [r.jp15 && r.jp15.includes('P0190'), r.jp16 && r.jp16.includes('P0190')]);
    }
    check(errors.length === 0, '2: ошибок страницы нет', errors);
    await pg.context().close();
  }

  // ---------- 3. старое сохранение ----------
  {
    const { pg, errors } = await open(browser);
    await life(pg, 'ru', 30);
    const setup = () => pg.evaluate(() => {
      const kinds = Object.keys(clubsCatalog19);
      const book = kinds.find(k => { try { return clubKind245({ type: k }) === 'book'; } catch (e) { return false; } });
      const m = { id: 'club-old', type: book, name: 'Клуб', country: s.country, city: residenceCity(), status: 'active', joined: 0, program245: { work: 'B1056', progress: 1, started: 1, role: null },
        programHistory245: [{ work: 'B1161', progress: 2, finished: 3 }, { work: 'B1160', progress: 2, finished: 5 }, { work: 'B0001', progress: 2, finished: 7 }, { work: 'B1219', progress: 2, finished: 9 }] };
      s.clubs19 ??= { memberships: [] }; s.clubs19.memberships = [m];
      s.age = 30;
      // до миграции
      const out = { before: clubWork245(m)?.id || null };
      out.read = typeof read326 === 'function' ? read326().map(r => r.w.id) : null;
      return out;
    });
    const b = await setup();
    console.log('     до переписывания: ' + JSON.stringify(b));
    if (!BASE) check(b.before === 'B0785', '3: книга клуба B1056 читается как «Пиноккио» до переписывания', b.before);
    // переписывание: ensureUX (открытие) и начало месяца
    const r = await pg.evaluate(() => {
      const m = s.clubs19.memberships[0];
      ensureUX();
      const out = { work: m.program245.work, hist: m.programHistory245.map(p => p.work) };
      out.read = read326().map(r => r.w.id);
      out.fav = heroItems292('books').map(x => x.id + ':' + x.n).sort();
      out.label = favLabel292('books', 'B1160');
      // месяц: ещё раз с дублем в программе
      m.program245.work = 'B1161';
      try { autonomousMonth(); } catch (e) { out.err = String(e); }
      out.workMonth = m.program245 && m.program245.work;
      return out;
    });
    if (!BASE) {
      check(r.work === 'B0785' && r.hist.join() === 'B1160,B1160,B0001,B1240', '3: ensureUX переписал программу и историю на основные', r);
      check(r.read.filter(i => i === 'B1160').length === 1 && r.read.includes('B1240') && !r.read.some(i => DUP[i]), '3: «Прочитанное в клубах» — основная книга один раз', r.read);
      check(r.fav.includes('B1160:2') && r.fav.includes('B1240:1'), '3: «Любимое» героя считает дубль основной книгой (B1160 дважды)', r.fav);
      check(/Кардамон/.test(r.label), '3: подпись «Любимого» — «Кардамон»', r.label);
      check(!r.err && r.workMonth === 'B1160', '3: начало месяца переписывает и не падает', [r.err, r.workMonth]);
    }
    // открытие из хранилища: дубль в сохранении, перезагрузка страницы
    await pg.evaluate(() => {
      const m = s.clubs19.memberships[0];
      m.program245 = { work: 'B1219', progress: 1, started: 1, role: null };
      m.programHistory245 = [{ work: 'B1056', progress: 2, finished: 3 }, { work: 'B1161', progress: 2, finished: 5 }];
      save(); flushSave264();
    });
    await pg.evaluate(async () => { if (window.store304 && store304.idle) await store304.idle(); });
    await pg.reload();
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&s.clubs19&&!document.querySelector('#country')", null, { timeout: 30000 }).catch(() => {});
    const o = await pg.evaluate(() => {
      const m = s?.clubs19?.memberships?.[0];
      if (!m) return null;
      const out = { work: m.program245 && m.program245.work, hist: (m.programHistory245 || []).map(p => p.work), cur: clubWork245(m)?.id || null };
      try { out.read = read326().map(r => r.w.id); } catch (e) { out.err = String(e); }
      return out;
    });
    console.log('     после перезагрузки: ' + JSON.stringify(o));
    if (!BASE) {
      check(o && o.cur === 'B1240' && o.read && o.read.slice().sort().join() === 'B0785,B1160', '3: жизнь из хранилища с дублями открывается, книга и «Прочитанное» — основные', o);
      check(o && o.work === 'B1240' && o.hist.join() === 'B0785,B1160', '3: после открытия id в сохранении уже основные', o);
    }
    check(errors.length === 0, '3: ошибок страницы нет', errors);
    await pg.context().close();
  }

  await browser.close();
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без fixes27591.js)' : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
