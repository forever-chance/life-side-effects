// Проверки сборки 443 «Слава I» (fame443-data.js, fame443.js, fame443-win.js).
//   node tools/verify443_fame.js            — с индексом цен 294
//   INF=off node tools/verify443_fame.js    — без индекса
//   BASE=1 — index.html без файлов 443/444: проверки нового поведения падают.
//   ONLY=0,2 — только эти разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__fame443On — s побайтово как без файлов (известный герой, 24 месяца).
//  2. Мера fame443: растёт с репутацией, книгами и ролями; «мир» — только с переводами или известностью за границей;
//     только чтение.
//  3. Внимание: узнавания и интервью чаще с уровнем; Math.random в месяце 61 тратится так же, как без флага.
//  4. Сцена «Слух»: окно через очередь, число на кнопке = исход, неудача открывает шум; Math.random не тратится.
//  5. Цепочка шума: «Заявление» → «Первый выход» → пауза → «Возвращение»; не дома — сцен нет; айдол — своих сцен нет.
//  6. Профиль: строка «Известность», окно; отрисовка не пишет в s.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fame44[34](-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 443, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fame443On = 1; }, on);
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

// Известный герой: репутация 262, узнаваемость 61, работы 47; lv — примерно уровень меры.
async function famous(pg, lv) {
  return ev(pg, lv => {
    __adult();
    const t = s.clock.ticks, rep = [1, 1.6, 2.3, 3][lv];
    s.reputation262 = { music: { value: rep, last: t, awards: {} } };
    const z = s.life61 ??= { serial: 0, notices: [], seen: {}, nextBills: 0, lastBlock: -24, lastStreet: -12, score: 0, exposure: {} };
    z.score = [0, 20, 40, 70][lv]; z.exposure = { [s.country]: [0, 20, 45, 80][lv] };
    if (lv >= 3) z.exposure.us = 40;
    s.creative47 ??= { version: 1, works: [], offers: [], applications: [], market: null, last: -1 };
    for (let i = 0; i < [0, 3, 8, 14][lv]; i++) s.creative47.works.push({ id: 'w443-' + i, track: 'music', kind: 'paid', tick: t - i * 3, quality: 70, level184: lv >= 3 ? 5 : 3, title: 'Работа ' + i });
    return typeof fame443 === 'function' ? fame443() : null;
  }, lv);
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fame443-data.js'), j = order.indexOf('fame443.js'), w = order.indexOf('fame443-win.js'), g = order.indexOf('gate277b.js'), f439 = order.indexOf('fork439.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f439 && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g, '0. fame443-data.js и fame443.js — после fork439.js, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fame443.js', 'fame443-data.js', 'fame443-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 302, '0. кэш life-offline-317.302 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 442 && +b414[3] === cache, '0. build414 — сборка 443 и новее (442 — сверка, вышла после 444), кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'fame443'\}\]/.test(dd) && /pendingClass277\.fame443='answer'/.test(dd) && /freqTable277\.fame443/.test(dd), '0. director277-data.js: записи, окно, частота 443');
    check(BASE || /director277-data\.js\?v=317\.(30[2-9]|3[1-9]\d|[4-9]\d\d)/.test(INDEX0), '0. director277-data.js — ?v=317.302 и новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'fame443-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'fame443-data\.js'/.test(TA), '0. fame443-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /fame443:\s*443/.test(D('tools/order_check.js')), '0. order_check: LATE.fame443');
    const src = BASE ? '' : ['fame443.js', 'fame443-win.js', 'fame443-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /443/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-443.txt')) && /verify443_fame/.test(D('docs/handoff/release-suite.sh')) && fs.existsSync(path.join(ROOT, 'docs/plans/fame/texts-443.md')), '0. CLAUDE.md, CHANGES-443.txt, release-suite, тексты для владелицы');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 443' : 'код: файлы 443') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — как без файлов ----------
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = () => { for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      await famous(A.pg, 3); await famous(B.pg, 3);
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__fame443On — s побайтово как без файлов 443 (известный герой, 24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Мера ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      const levels = [];
      for (const lv of [0, 1, 2, 3]) { const F = await famous(pg, lv); levels.push(F && { lv: F.lv, score: F.score, src: (F.src || []).map(x => x.k) }); }
      console.log('     уровни:', JSON.stringify(levels));
      check(levels.every(Boolean) && levels[0].lv === 0 && levels[1].lv >= 1 && levels[2].lv >= 2 && levels[3].lv === 3, '2. мера растёт с репутацией и узнаваемостью: никто → город → страна → мир', levels);
      check(levels.every(Boolean) && levels.every((x, i) => !i || x.score >= levels[i - 1].score), '2. score не убывает', levels);
      const r = await ev(pg, () => {
        const a = SNAP(); const F = fame443(); const b = SNAP();
        // Без известности за границей «мира» нет.
        const e = s.life61.exposure; delete e.us; const F2 = fame443(); e.us = 40;
        // Книга с переводом и экранизацией.
        s.creative27 ??= { version: 1, last: s.clock.ticks, projects: [], reputation: 0 };
        const before = fame443().parts.book;
        s.creative27.projects.push({ id: 'b443', status: 'published', released: s.clock.ticks - 6, seg326: [{ k: 'tr', total: 1, m: 1, paid: 0 }], film326: { st: 'film' } });
        const after = fame443().parts.book;
        // Старое забывается.
        const now = fame443(s.clock.ticks).parts.work, later = fame443(s.clock.ticks + 240).parts.work;
        return { same: a === b, lv: F.lv, lv2: F2.lv, world2: F2.world, before, after, now, later };
      });
      check(r.same, '2. fame443 — только чтение: s не меняется', r);
      check(r.lv === 3 && r.lv2 === 2 && !r.world2, '2. без известности за границей — не выше «знают в стране»', r);
      check(r.after > r.before + 10, '2. книга с переводом и экранизацией — заметная прибавка', r);
      check(r.later < r.now * .3, '2. через 20 лет вклад старых работ почти исчез', r);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Внимание ----------
    if (want(3)) {
      const count = async lv => {
        const { pg, ctx, errors } = await page(browser, { seed: 4430 + lv });
        await famous(pg, lv);
        const r = await ev(pg, () => {
          let rec = 0, int = 0, own = 0; const R0 = s.reputation262.music.value;
          for (let i = 0; i < 120; i++) {
            const z = life61();
            const n0 = z.notices.length;
            __month();
            for (const q of z.notices.slice(n0)) { if (q.type === 'recognition') rec++; if (q.type === 'interview') int++; if (q.fame443 != null) own++; q.status = 'answered'; }
            s.reputation262.music.value = R0; s.reputation262.music.last = s.clock.ticks; // держим уровень (узнаваемость не трогаем)
          }
          return { rec, int, own, lv: fame443().lv };
        });
        await ctx.close();
        return { ...r, errors };
      };
      const low = await count(1), high = await count(3);
      console.log('     за 10 лет: город', JSON.stringify(low), '· мир', JSON.stringify(high));
      check(!low.error && !high.error && high.rec + high.int > (low.rec + low.int) * 1.5 && high.own > 0, '3. на уровне «мир» узнают и зовут на интервью заметно чаще, чем на уровне «город»', [low, high]);
      check(low.errors.length + high.errors.length === 0, '3. без ошибок страницы', [low.errors, high.errors]);
      // Новая работа в месяце: прибавка узнаваемости 61 та же, что без флага (потолок 100 не съедает её).
      const { pg: pg2, ctx: ctx2 } = await page(browser, { seed: 4438 });
      await famous(pg2, 3);
      const ex = await ev(pg2, () => {
        const out = [];
        for (const e0 of [80, 50, 98]) {
          const snap = JSON.stringify(s), res = [];
          for (const on of [1, 0]) {
            s = JSON.parse(snap); window.__fame443On = on;
            const z = life61(); z.exposure[s.country] = e0; z.lastMonth = s.clock.ticks - 1;
            s.creative47.works.push({ id: 'new443', track: 'music', kind: 'paid', tick: s.clock.ticks, quality: 80, level184: 5, title: 'Новая' });
            publicityMonth61(); res.push(Math.round(z.exposure[s.country] * 100) / 100);
          }
          s = JSON.parse(snap); out.push({ e0, on: res[0], off: res[1] });
        }
        window.__fame443On = 1;
        return out;
      });
      check(Array.isArray(ex) && ex.every(x => x.on === x.off && x.on > x.e0 - .01), '3. новая работа в месяце: узнаваемость растёт так же, как без флага', ex);
      // Переезд туда, где вас не знают, — не «мир»; не дома — своих интервью и узнаваний нет.
      const mv = await ev(pg2, () => {
        const F0 = fame443().lv, cc = s.country; s.country = cc === 'nl' ? 'de' : 'nl'; const F1 = fame443(); s.country = cc;
        const H = window.heroAway416; window.heroAway416 = () => ({ why: 'service', text: 'на службе' });
        let own = 0; for (let i = 0; i < 36; i++) { const z = life61(), n0 = z.notices.length; __month(); for (const q of z.notices.slice(n0)) { if (q.fame443 != null) own++; q.status = 'answered'; } s.reputation262.music.value = 3; }
        window.heroAway416 = H;
        return { F0, F1: F1.lv, own };
      });
      check(mv.F0 === 3 && mv.F1 <= 1, '4. переезд туда, где вас не знают, — не выше «города»', mv);
      check(mv.own === 0, '5. не дома — своих интервью и узнаваний 443 нет', mv);
      await ctx2.close();
      // Math.random в месяце 61 — столько же, сколько без флага.
      const { pg, ctx } = await page(browser, { seed: 4439 });
      await famous(pg, 3);
      const m = await ev(pg, () => {
        const snap = JSON.stringify(s), out = [];
        for (const on of [1, 0]) {
          window.__fame443On = on; let n = 0;
          for (let i = 0; i < 12; i++) { s = JSON.parse(snap); s.clock.ticks += i + 1; const stop = __rand(); publicityMonth61(); n += stop(); }
          out.push(n);
        }
        window.__fame443On = 1; s = JSON.parse(snap);
        return out;
      });
      check(Array.isArray(m) && m[0] === m[1] && m[0] > 0, '3. Math.random в месяце 61 (из одного и того же состояния) тратится так же, как без флага', m);
      await ctx.close();
    }

    // ---------- 4. Сцена «Слух» ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 2);
      const r = await ev(pg, () => {
        __month();
        s.pending = [{ type: 'fame443', k: 'rum1', t: s.clock.ticks }];
        resolvePending();
        const open = $('#modal').open, title = $('#modal h2')?.textContent || '';
        const btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
        const q = s.pending[0];
        const exp = chance436('443|rum1|' + q.t + '|a', T443.sc.rum1.o[0].p);
        const stop = __rand();
        const idx = [...document.querySelectorAll('#modal button')].findIndex(b => /Рассказать, как было/.test(b.textContent));
        const btn = document.querySelectorAll('#modal button')[idx];
        const hint = btn ? btn.textContent.replace(/\s+/g, ' ') : '';
        if (btn) btn.click();
        const used = stop();
        if ($('#modal').open) closeModal();
        return { open, title, btns, ok: exp.ok, pct: exp.pct, hint, sc: s.fame443.sc?.st || null, used, last: s.log[0]?.title, seen: s.fame443.seen?.rum1 != null };
      });
      check(r.open && /Слух/.test(r.title), '4. окно «Слух» открывается из очереди', r);
      check(r.hint && r.hint.includes(r.pct), '4. на кнопке — шанс «поверят — N%»', r);
      check(r.ok ? r.sc == null : r.sc === 'open', '4. число на кнопке = исход: не поверили — шум, поверили — тихо', r);
      check(r.last === 'Известность · Слух' && r.seen, '4. запись «Известность · Слух», сцена отмечена', r);
      check(r.used === 0, '4. Math.random на ответ не тратится', r.used);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Цепочка шума ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 2);
      const r = await ev(pg, () => {
        __month();
        const z = s.fame443, t = s.clock.ticks, rep0 = s.reputation262.music.value;
        z.sc = null;
        // Открыть шум ответом «Не отвечать» на «Старые слова».
        s.pending = [{ type: 'fame443', k: 'old1', t }]; resolvePending();
        const b1 = [...document.querySelectorAll('#modal button')].find(b => /Не отвечать/.test(b.textContent)); b1 && b1.click(); if ($('#modal').open) closeModal();
        const st1 = z.sc && z.sc.st, rep1 = s.reputation262.music.value;
        const seq = [];
        for (let i = 0; i < 40 && seq.length < 3; i++) {
          s.pending = []; z.last = -99; __month(true);
          const q = s.pending.find(q => q.type === 'fame443');
          if (!q) continue;
          s.pending = [q]; resolvePending();
          seq.push(q.k);
          const want = { apol: /готовый текст/, cold: /Взять паузу/, back: /Согласиться/ }[q.k];
          const b = [...document.querySelectorAll('#modal button')].find(b => want && want.test(b.textContent)); b && b.click(); if ($('#modal').open) closeModal();
        }
        const end = z.sc && z.sc.st;
        // Не дома — сцен нет.
        const H = window.heroAway416; window.heroAway416 = () => ({ why: 'trip', text: 'в поездке' });
        z.sc = { st: 'open', apol: 0, cold: 0, next: 0, t0: t }; s.pending = []; __month(true);
        const away = s.pending.some(q => q.type === 'fame443'); window.heroAway416 = H; s.pending = [];
        // Айдол — своих сцен нет.
        s.idol = { v: 354, stage: 'artist', cc: 'kr', g: { t0: s.clock.ticks - 3, p0: .5, m: [] } }; __month(true);
        const idol = s.pending.some(q => q.type === 'fame443'); s.idol = null; s.pending = [];
        return { st1, rep0, rep1, seq, end, away, idol };
      });
      check(r.st1 === 'open' && r.rep1 < r.rep0, '5. «Не отвечать» — шум, репутация главного направления ниже', r);
      check(JSON.stringify(r.seq) === JSON.stringify(['apol', 'cold', 'back']) && r.end === 'done', '5. цепочка: «Заявление» → «Первый выход» → пауза → «Возвращение»', r);
      check(!r.away, '5. не дома (heroAway416) — сцена не ставится', r);
      check(!r.idol, '5. у айдола 354 — свои сцены, 443 не ставит', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Профиль ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 2);
      const r = await ev(pg, () => {
        __month();
        const row = bioRows().find(x => x[0] === 'fame443');
        const a = SNAP(); render(); try { setTab('profile'); } catch (e) {} render(); const b = SNAP();
        bioDetail('fame443'); const open = $('#modal').open, txt = $('#modal').textContent; if (open) closeModal();
        const act = actionCatalog24().find(x => x.id === 'fame443');
        return { row, same: a === b, open, txt: txt.slice(0, 300), act: act && { label: act.label, reason: act.reason } };
      });
      check(r.row && r.row[1] === 'Известность' && /в стране/.test(r.row[2]), '6. в профиле — строка «Известность»', r.row);
      check(r.same, '6. отрисовка не пишет в s', r);
      check(r.open && /Откуда/.test(r.txt), '6. окно «Известность» — уровень и откуда', r.txt);
      check(r.act && r.act.reason === '', '6. «Найти действие» → «Известность»', r.act);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
