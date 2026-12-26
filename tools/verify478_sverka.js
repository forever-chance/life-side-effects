// Проверки сборки 478 «Сверка №30» (fixes478-data.js, fixes478.js) — общая сверка после 445–461.
//   node tools/verify478_sverka.js            — с индексом цен 294
//   INF=off node tools/verify478_sverka.js    — без индекса
//   BASE=1 — index.html без файлов 478: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Семейные окна 445–452 ждут друг друга: busy298…339, busyRe446, waitsRe452/461 видят окна 445, 446, 447.
//  2. Ключ записи 445, 446, 452, 461 — весь заголовок; у остальных — прежний.
//  3. Прогноз = факт со всеми системами 445–461 (взрослый с запасом, 6 месяцев, ru, de, us).
//  4. Телефон 390 px: окна 447, 453, 455, 456, 457 без горизонтальной прокрутки.
//  5. Без window.__fix478On — s побайтово как без файлов 478 (24 мес.); со всеми системами — 36 мес. без NaN в пяти
//     странах, отрисовка не пишет, «Почему настроение такое» сходится с обычным уровнем; старое сохранение без полей
//     445–461 открывается и живёт; продолжение 274 со всеми системами.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes478(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const ALL = ['__views445On', '__custody446On', '__care447On', '__idol448On', '__ev449On', '__ev450On', '__ev451On', '__kids452On', '__ui453On', '__money455On', '__study456On', '__work457On', '__fr461On', '__fix442On', '__fame443On', '__fame444On', '__fix438On', '__prof440On', '__prof441On'];

async function page(browser, { country = 'ru', seed = 478, gender = 'f', on = true, base = false, age = '18', flags = ALL, width = 1280, keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix478On = 1; }, [on, flags]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await ctx.addInitScript(k => { if (k) window.__keepSave = 1; }, keepSave);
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
  // По проверке 507–508: зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами часы игры
  // (pulse раз в 250 мс) берут Date.now, счётчик det сдвигается — под нагрузкой жизнь выходила другой (мигал раздел
  // «побайтово как без файлов»).
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    if (!window.__keepSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = () => { s.age = 40; s.birthYear = s.year - 40; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), f61 = order.indexOf('friends461.js'), d = order.indexOf('fixes478-data.js'), j = order.indexOf('fixes478.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f61 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes478-data.js и fixes478.js — после friends461.js, перед fixes27590*.js', order.slice(f61, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes478.js', 'fixes478-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 328, '0. кэш life-offline-317.328 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 478 && +b414[3] === cache, '0. build414 — сборка 478 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || require('./lib/ver454').dv(INDEX0, 328), '0. director277-data.js — ?v не меньше своего номера (541)');
    check(BASE || /\['478','Сверка №30',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 478');
    const wn = D('ui453-data.js');
    check(BASE || ['442', '443', '444', '445', '446', '447', '448', '449', '450', '451', '452', '453', '454', '455', '456', '457', '461'].every(n => wn.includes("['" + n + "',")), '0. «Что нового»: строки 442–461 все');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes478-data\.js'/.test(TA), '0. fixes478-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes478:\s*478/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes478');
    const src = BASE ? '' : ['fixes478.js', 'fixes478-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка —|до неё) 478/.test(head) && /Сверка №30 с 478/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-478.txt')) && /verify478_sverka/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-478.txt, release-suite');
    // Прокладки отката 448/455/456 вместе: самостоятельные, ES5.
    let es5 = true, acorn = null; try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); } try { acorn.parse(D('fixes27590-q.js'), { ecmaVersion: 5 }); } catch (e) { es5 = String(e.message); }
    check(es5 === true, '0. fixes27590-q.js (прокладки 448, 455, 456) — ES5', es5);
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 478' : 'код: файлы 478') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Семейные окна ждут друг друга ----------
    if (want(1)) {
      for (const on of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { on });
        const r = await ev(pg, () => {
          const out = {};
          const D7 = s.director277 ??= {}, made = !D7.g; const G7 = D7.g ??= { held: [] };
          const run = (q, held) => { s.pending = held ? [] : [q]; const g = G7; g.held = held ? [{ q }] : []; const v = { b298: busy298(), b300: busy300(), b303: busy303(), b311: busy311(), b338: busy338(), b446: busy446(), w452: waitsRe452(famRe452), w461: waitsRe461(famRe461) }; s.pending = []; g.held = []; return v; };
          out.cust = run({ type: 'cust446' }); out.care = run({ type: 'care447' }); out.kidsHeld = run({ type: 'kids452' }, true); out.custHeld = run({ type: 'cust446' }, true); out.none = run({ type: 'xyz' });
          if (made) delete D7.g;
          return out;
        });
        if (on) {
          check(r.cust && r.cust.b298 && r.cust.b300 && r.cust.b303 && r.cust.b311 && r.cust.b338, '1. окно «Опеки» 446 в очереди — сцены 298, 300, 303, 311, 338 ждут', r.cust);
          check(r.care && r.care.b446 && r.care.b298, '1. окно ухода 447 — ждут «Опека» 446 и сцены 298', r.care);
          check(r.kidsHeld && r.kidsHeld.b446, '1. окно «Детей» 452, отложенное шлюзом, — «Опека» 446 ждёт', r.kidsHeld);
          check(r.custHeld && r.custHeld.w452 && r.custHeld.w461, '1. окно «Опеки» 446, отложенное шлюзом, — ждут «Дети» 452 и «Дружба» 461', r.custHeld);
          check(r.none && !Object.values(r.none).some(Boolean), '1. чужое окно — никто не ждёт', r.none);
        } else check(r.cust && !r.cust.b298 && !r.care.b446, '1. без __fix478On — как прежде', r);
        check(errors.length === 0, '1. без ошибок страницы', errors);
        await ctx.close();
      }
    }

    // ---------- 2. Ключ записи ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const k = (tok, t) => { if (tok) ctx277.push(tok); try { return titleKey277(t, ''); } finally { if (tok) ctx277.splice(ctx277.lastIndexOf(tok), 1); } };
        return { fr: k('fr461', 'Рядом · Нина'), kids: k('kids452', 'Ночёвка · Олег'), v: k('views445', 'Спор за столом · Мама'), c: k('cust446a', 'Суд о переезде · Анна'), other: k('', 'Рядом · Нина'), money: k('money455', 'Ремонт после жильцов · Казань') };
      });
      check(r.fr === 'Рядом · Нина' && r.kids === 'Ночёвка · Олег' && r.v === 'Спор за столом · Мама' && r.c === 'Суд о переезде · Анна', '2. записи 445, 446, 452, 461 — ключ весь заголовок', r);
      check(r.other === 'Рядом' && r.money === 'Ремонт после жильцов', '2. остальные записи — прежний ключ', r);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Прогноз = факт со всеми системами ----------
    if (want(3)) {
      for (const [cc, seed] of [['ru', 4781], ['de', 4782], ['us', 4784]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed });
        const r = await ev(pg, () => {
          for (let i = 0; i < 30; i++) { __month(); if (s.dead) break; }
          try { thought277.auto.base = 0; } catch (e) {}
          s.cash += countries[s.country].cost * 3; /* запас: без него счета не платятся, и прогноз уходит в минус — так и задумано */
          const F = forecast27514(6), fact = [];
          for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); }
          return { d: F.map((f, i) => Math.round(fact[i] - f.cash)), bad: __bad() };
        });
        check(r && r.d && r.d.every(x => Math.abs(x) <= 2) && r.bad.length === 0, `3. ${cc}: прогноз на полгода = факт со всеми системами 445–461`, r);
        check(errors.length === 0, `3. ${cc}: без ошибок страницы`, errors);
        await ctx.close();
      }
    }

    // ---------- 4. Телефон 390 px ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { width: 390 });
      await pg.setViewportSize({ width: 390, height: 844 });
      const r = await ev(pg, () => {
        __adult();
        const wide = () => { const m = $('#modal'); return [...m.querySelectorAll('*')].filter(e => e.scrollWidth > e.clientWidth + 2 && !['hidden', 'clip'].includes(getComputedStyle(e).overflowX) && e.clientWidth > 0).map(e => e.tagName + '.' + e.className).slice(0, 4); };
        const out = {};
        render(); out.screen = { sw: document.documentElement.scrollWidth, bw: document.body.scrollWidth };
        for (const f of ['heroCareMenu447', 'datingMenu453', 'fontMenu453', 'newsMenu453', 'fabMenu453', 'depMenu455', 'rentMenu455', 'phdMenu456', 'remitMenu457']) {
          if (typeof window[f] !== 'function') { out[f] = 'нет'; continue; }
          try { window[f](); out[f] = $('#modal').open ? { w: wide(), mw: Math.round($('#modal').getBoundingClientRect().width) } : 'закрыто'; } catch (e) { out[f] = 'ошибка ' + String(e).slice(0, 120); }
          if ($('#modal').open) closeModal();
        }
        return out;
      });
      check(r && r.screen && r.screen.sw <= 391 && r.screen.bw <= 391, '4. главный экран на 390 px (строка о городе у часов 453) — без горизонтальной прокрутки', r && r.screen);
      const badOnes = Object.entries(r || {}).filter(([k]) => k !== 'screen').filter(([k, v]) => typeof v === 'string' ? /ошибка|нет/.test(v) : v.w.length || v.mw > 391);
      check(r && !r.error && badOnes.length === 0, '4. окна 447, 453, 455, 456, 457 на 390 px — без ошибок и горизонтальной прокрутки', badOnes.length ? badOnes : r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Без флага — как без файлов; со всеми системами — без NaN ----------
    if (want(5)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = () => { for (let i = 0; i < 24; i++) __month(); try { render(); week276(); items27576(); } catch (e) {} return SNAP(); };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '5. без window.__fix478On — s побайтово как без файлов 478 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '5. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
      for (const [cc, age] of [['ru', '0'], ['de', '18'], ['ph', '0'], ['us', '18'], ['kr', '18']]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, age, seed: 478 + cc.charCodeAt(0) });
        const r = await ev(pg, () => {
          for (let i = 0; i < 36; i++) { __month(); if (s.dead) break; }
          let w = null;
          try { const x = SNAP(); render(); week276(); items27576(); w = x === SNAP(); } catch (e) { return { err: String(e) }; }
          let mood = null; try { const P = moodParts351(); mood = P ? Math.abs((P.rows || P).reduce((a, p) => a + (+p.v || 0), 0) - moodBase27545()) : null; } catch (e) { mood = 'нет: ' + String(e).slice(0, 80); }
          // Старое сохранение без полей 445–461: открывается и живёт.
          const old = JSON.parse(SNAP()); for (const k of ['views445', 'cust446', 'care447', 'ev450', 'ev451', 'kids452', 'money455', 'work457', 'fr461']) delete old[k];
          let oldErr = null; try { s = old; render(); for (let i = 0; i < 6; i++) __month(); render(); } catch (e) { oldErr = String(e).slice(0, 200); }
          return { bad: __bad(), cash: s.cash, age: s.age, write: w, mood, oldErr };
        });
        check(r && !r.err && r.bad && r.bad.length === 0 && Number.isFinite(r.cash), `5. ${cc}, ${age} лет, все системы 445–461: 36 мес. без NaN`, r);
        check(r && r.write === true, `5. ${cc}: отрисовка, неделя, «Обязательства» не пишут в s`, r);
        check(r && typeof r.mood === 'number' && r.mood < 0.01, `5. ${cc}: «Почему настроение такое» = обычный уровень`, r && r.mood);
        check(r && r.oldErr === null, `5. ${cc}: старое сохранение без полей 445–461 открывается и живёт`, r && r.oldErr);
        check(errors.length === 0, `5. ${cc}: без ошибок страницы`, errors);
        await ctx.close();
      }
    }

    // ---------- 6. Продолжение 274 со всеми системами ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', keepSave: true });
      const r = await ev(pg, async () => {
        __adult(); s.age = 60; s.birthYear = s.year - 60;
        const k = person('Ребенок', 30, 'f', s.country); k.city18 = residenceCity(); s.people.push(k); familyState27(); if (k.bio27) k.bio27.parents = ['player']; k.role = 'Ребенок';
        for (let i = 0; i < 6; i++) __month();
        s.dead = true; s.ending = 'x'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {}
        try { save(); } catch (e) {} if (typeof flushSave264 === 'function') flushSave264(); if (window.store304 && store304.idle) await store304.idle();
        const ok = continueAs274(k.id);
        const keys = ['views445', 'cust446', 'care447', 'kids452', 'money455', 'work457', 'fr461'].filter(x => s[x] && !s[x].fresh && Object.keys(s[x]).length > 3);
        let err = null; try { for (let i = 0; i < 6; i++) __month(); render(); } catch (e) { err = String(e).slice(0, 200); }
        return { ok, name: s.name, keys, err, bad: __bad() };
      });
      check(r && r.ok && !r.err && r.bad.length === 0, '6. продолжение 274 со всеми системами 445–461: живёт 6 мес. без ошибок и NaN', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
