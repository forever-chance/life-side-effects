// Проверки сборки 445 «Взгляды I» (views445-data.js, views445.js, views445-win.js).
//   node tools/verify445_views.js            — с индексом цен 294
//   INF=off node tools/verify445_views.js    — без индекса
//   BASE=1 — index.html без файлов 445: проверки нового поведения падают.   ONLY=0,2 — разделы.
//  0. Подключение, кэш 317.304 и новее, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__views445On — s побайтово как без файлов (Россия, 18 лет, 24 месяца).
//  2. Позиция героя по закону: вектор · оси 383; закон о браке — сторонник свободы «за», сторонник традиций «против».
//  3. Окно «Новый закон»: приходит через очередь в месяц объявления; «Выйти на акцию · задержат — N%» = исход;
//     задержание — запись и руководитель; Math.random не тратится; в следующем месяце ось 383 крепче.
//  4. «Праздничный стол»: вера в тексте и записи; спор за столом — окно, «переубедите — N%» = исход.
//  5. Свадьба: обряд по вере в записи; община: знакомство и помощь в беде 334.
//  6. Волонтёрство 348: вид «Общественная инициатива»; отрисовка не пишет в s; продолжение 274 снимает s.views445.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="views445(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 445, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__views445On = 1; window.__view383On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  // Разные зёрна — разный Date.now у «Родиться»: иначе visualSeed33 и все броски h2752 у жизней одинаковые.
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Переезд «как будто сейчас»: страна, город, история проживания, разрешение (как verify332).
    window.__moveTo = cc => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 }); };
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  });
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('views445-data.js'), j = order.indexOf('views445.js'), w = order.indexOf('views445-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > order.indexOf('fork439.js') && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g && order.indexOf('view383.js') < d && order.indexOf('news333.js') < d && order.indexOf('kin339.js') < d && order.indexOf('volunteer348.js') < d && order.indexOf('chance436.js') < d, '0. views445 — после fork439.js и систем 333/339/348/383/436, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['views445.js', 'views445-data.js', 'views445-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 304, '0. кэш life-offline-317.304 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 445 && +b414[3] === cache, '0. build414 — сборка 445 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'views445'\}\]/.test(dd) && /pendingClass277\.views445='answer'/.test(dd) && /freqTable277\.views445/.test(dd), '0. director277-data.js: записи, окно, частота 445');
    check(BASE || /LIVE_DATA = \{[^}]*'views445-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'views445-data\.js'/.test(D('tools/text_audit.py')), '0. views445-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /views445:\s*445/.test(D('tools/order_check.js')), '0. order_check: LATE.views445');
    const src = BASE ? '' : ['views445.js', 'views445-win.js', 'views445-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/Math\.random = (keep|function)/g, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || /445/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-445.txt')) && /verify445_views/.test(D('docs/handoff/release-suite.sh')) && fs.existsSync(path.join(ROOT, 'docs/plans/views/texts-445.md')), '0. CLAUDE.md, CHANGES-445.txt, release-suite, тексты');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 445' : 'код: файлы 445') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__views445On — s побайтово как без файлов 445 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        if (typeof support445 !== 'function') return { none: 1 };
        const free = { trad: -.8, faith: -.6, work: 0, world: 0, save: 0, trust: 0 }, tradA = { trad: .8, faith: .7, work: 0, world: 0, save: 0, trust: 0 };
        return { free: support445('marry', free), trad: support445('marry', tradA), lawM: lawOf445({ kind: 'marry', v: 'marry' }), lawN: lawOf445({ kind: 'marry', v: 'none' }), hand: lawOf445({ kind: 'hand', id: 'r|ar-ive21' }), ru: risk445('ru', 2030), no: risk445('no', 2030), ru2000: risk445('ru', 2000) };
      });
      check(r && !r.none && r.free > .5 && r.trad < -.5, '2. закон о браке: сторонник свободы «за», сторонник традиций «против»', r);
      check(r && !r.none && r.lawM && r.lawM.vec === 'marry' && r.lawN === null && r.hand && r.hand.topic === 'abort', '2. виды законов: брак, не закон, аборт из списка 333', r);
      check(r && !r.none && r.ru > r.no && r.ru > r.ru2000, '2. риск задержания по стране и году', r);
      check(errors.length === 0, '2. без ошибок', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4453 });
      const r = await ev(pg, () => {
        if (typeof openWin445 !== 'function') return { none: 1 };
        __adult(); __month(); __month();
        s.view383 = s.view383 || {}; const ax = { work: 0, trad: -.8, world: 0, save: 0, faith: -.6, trust: 0 };
        s.view383.ax = { ...ax }; s.view383.f = s.clock.ticks - 1;
        s.job = s.job || null;
        const real = all333;
        // Новость о браке объявлена в следующем месяце хода.
        all333 = cc => cc === s.country ? [{ id: 'test445|marry', kind: 'marry', v: 'marry', ay: Math.floor((s.year * 12 + s.clock.month + 1) / 12), am: (s.year * 12 + s.clock.month + 1) % 12, ey: s.year + 1, em: 0, cc }] : real(cc);
        cfg445.law.p = 1; s.views445.last = null;
        __month(true);
        const q = s.pending.find(x => x.type === 'views445');
        if (!q) { all333 = real; return { noWin: 1, pend: s.pending.map(x => x.type) }; }
        while (s.pending[0] !== q) s.pending.shift();
        const done = __rand();
        resolvePending();
        const btns = [...document.querySelectorAll('#modal button')];
        const rallyB = btns.find(b => b.textContent.includes('Выйти на акцию'));
        const txt = rallyB ? rallyB.textContent : '';
        const want = chance436('445|rally|' + q.e + '|' + q.t, risk445());
        const shownP = (/(\d+)%/.exec(txt) || [])[1], logN = s.log.length;
        if (rallyB) rallyB.click();
        if ($('#modal').open) closeModal();
        const rec = s.log.slice(0, s.log.length - logN + 1).map(e => e.title);
        const n = done();
        const pend = JSON.parse(JSON.stringify(s.views445.pend || {}));
        s.views445.mt = -1; month445();
        all333 = real;
        return { txt, shownP: shownP ? +shownP : null, wantP: want.n, ok: want.ok, rec, pend, rand: n, trad: s.view383.ax.trad };
      });
      check(r && !r.none && !r.noWin && r.txt.includes('задержат'), '3. окно «Новый закон» пришло через очередь; «Выйти на акцию · задержат — N%»', r);
      check(r && !r.none && !r.noWin && (r.shownP === r.wantP || r.wantP === 0) && r.rec.some(t => t.startsWith(r.ok ? 'Задержание · ' : 'На акции · ')), '3. число на кнопке = исход: запись по броску', r);
      check(r && !r.none && !r.noWin && r.trad < -.8, '3. в следующем месяце ось 383 крепче (традиции ↔ свобода)', r);
      check(r && !r.none && r.rand === 0, '3. окно и ответ не тратят Math.random', r && r.rand);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(4) || want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4454 });
      const r = await ev(pg, () => {
        if (typeof openWin445 !== 'function') return { none: 1 };
        __adult(); __month(); __month();
        const out = {};
        const realH = heroAxes383, realP = personAxes383;
        heroAxes383 = () => ({ work: 0, trad: -.9, world: .5, save: 0, faith: .8, trust: 0 });
        personAxes383 = p => ({ work: 0, trad: .9, world: -.7, save: 0, faith: .2, trust: 0 });
        // Праздничный стол: родитель для стола
        const par = myParents339();
        out.parents = par.length;
        const P = par[0];
        if (P) {
          const realT = tablePeople445; tablePeople445 = () => [P];
          // Текст окна: вера и тема спора
          show(T339.hol.title, 'Скоро праздник.', [{ label: 'Хорошо', fn: () => {} }]);
          out.winTxt = document.querySelector('#modal')?.textContent || '';
          if ($('#modal').open) closeModal();
          s.pending = [];
          log(T339.hol.rec, 'Новый год — у ваших родителей. Родители позвонили.', 'Семья');
          out.recFaith = s.log[0].text.includes(T445.hol.recFaith.trim());
          const q = s.pending.find(x => x.type === 'views445' && x.k === 'table');
          out.table = !!q;
          if (q) {
            while (s.pending[0] !== q) s.pending.shift();
            const done = __rand();
            resolvePending();
            const b = [...document.querySelectorAll('#modal button')].find(x => x.textContent.includes(T445.table.push));
            out.btn = b ? b.textContent : '';
            const want = chance436('445|table|' + q.n + '|' + q.t, tableOdds445(P));
            out.wantP = want.n; out.ok = want.ok;
            if (b) b.click(); if ($('#modal').open) closeModal();
            out.rec = s.log[0].text;
            out.recOk = s.log[0].text === fill445(T445.table.recOk, { N: P.name, X: T445.hol.ax[q.ax] }, P.gender);
            out.rand = done();
          }
          tablePeople445 = realT;
        }
        // Свадьба
        log('Ваша свадьба', 'Свадьба прошла.', 'Семья');
        out.wed = s.log[0].text;
        // Община
        cfg445.comm.p = 1; s.views445.comm = null; const n0 = s.people.length;
        s.people.forEach(p => { if (p.role === 'Знакомый' || p.role === 'Друг') p.country = 'zz'; });
        const hk = h445; h445 = () => 0; s.views445.mt = -1; month445(); h445 = hk;
        out.comm = s.people.length > n0 && !!s.people.find(p => p.comm445 != null);
        out.commRec = s.log[0].title;
        s.fate334 = s.fate334 || {}; s.fate334.arc = { t0: s.clock.ticks, g: 'x' }; s.views445.mt = -1; month445();
        out.arc = s.log[0].title;
        heroAxes383 = realH; personAxes383 = realP;
        return out;
      });
      check(r && !r.none && r.parents > 0 && r.recFaith && /праздник веры/.test(r.winTxt || '') && /заведёт разговор/.test(r.winTxt || ''), '4. «Праздничный стол»: у верующего героя — вера в окне и служба в записи, тема спора', r);
      check(r && !r.none && r.table && r.btn.includes('переубедите') && r.btn.includes(r.wantP + '%') && (r.ok ? r.recOk : !r.recOk), '4. спор за столом: окно, «переубедите — N%» = исход', r);
      check(r && !r.none && r.rand === 0, '4. окно спора не тратит Math.random', r && r.rand);
      check(r && !r.none && /обряд/.test(r.wed || ''), '5. свадьба: обряд по вере в записи', r && r.wed);
      check(r && !r.none && r.comm && /^Знакомство в общине · /.test(r.commRec || '') && r.arc === 'Община рядом', '5. община: знакомство и помощь в беде 334', r);
      check(errors.length === 0, '4–5. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4456 });
      const r = await ev(pg, () => {
        if (typeof openWin445 !== 'function') return { none: 1 };
        __adult(); __month(); __month();
        const out = { civic: vol348Order.includes('civic') && vol348T.kinds.civic && vol348T.kinds.civic.t };
        const a = SNAP(); render(); out.renderSame = a === SNAP();
        const F = { views445: { v: 445 } }, O = s;
        const keep = B445.transformLife274; B445.transformLife274 = () => null;
        try { transformLife274(F, O); } catch (e) { out.tErr = String(e).slice(0, 80); }
        B445.transformLife274 = keep;
        out.gone = !('views445' in F);
        return out;
      });
      check(r && !r.none && r.civic === 'Общественная инициатива', '6. волонтёрство 348: вид «Общественная инициатива»', r);
      check(r && !r.none && r.renderSame, '6. отрисовка не пишет в s', r);
      check(r && !r.none && r.gone, '6. продолжение 274 снимает s.views445', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
