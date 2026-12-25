// Проверки сборки 494 «Госэкзамен как судьба» (exam494-data.js, exam494.js, exam494-win.js).
//   node tools/verify494_exam.js            — с индексом цен 294
//   INF=off node tools/verify494_exam.js    — без индекса
//   BASE=1 — index.html без файлов 494: проверки нового поведения падают.
//   ONLY=0,2 — только эти разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__exam494On — s побайтово как без файлов (школьник в Корее, 16 месяцев через экзамен).
//  2. Последний год: срок до экзамена, давление, курс подготовки — цена = списание у родителей, часы недели;
//     отрисовка окна не пишет в s.
//  3. День экзамена: курс прибавляет к баллу; провал — настроение ниже и окно «После экзамена».
//  4. Пересдача: через год в тот же месяц новый балл (final320 с re494), запись «Пересдача · …»; не больше двух.
//  5. Сцены последнего года: окно через очередь, запись, лимит.
//  6. Госслужба: подготовка годами, шанс растёт, окно в месяц экзамена; число на кнопке = исход; сдали — допуск и
//     предложение места; прежний допуск 295 к госслужбе ведёт сюда.
//  7. Прогноз = факт после оплаты курсов (thought277.auto.base = 0).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="exam494(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'kr', seed = 494, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__exam494On = 1; }, on);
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
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('background', 'mid'); set('familyOrigin17', 'local');
  }, [country, gender, age]);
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
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()) || re.test(b.textContent));
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()));
    window.__logs = re => s.log.filter(e => re.test(e.title || '')).map(e => e.title + ' | ' + (e.text || ''));
    window.__gateOpen = () => { const k = typeof gate276 === 'function' ? gate276 : null; if (k) gate276 = () => true; return () => { if (k) gate276 = k; }; };
    window.__parentsCash = () => (typeof minorExpenseAdults137 === 'function' ? minorExpenseAdults137() : []).reduce((n, p) => n + (Number(p.privateCash) || 0), 0);
    // Школьник за `left` месяцев до экзамена: возраст 16 или 17, день рождения — так, чтобы экзамен пришёлся на 17.
    window.__kid = (left = 8) => {
      const cc = s.country, M = student320Exam[cc][1], m0 = s.clock.month;
      const examM = (m0 + left) % 12; if (examM !== M) { s.clock.month = ((M - left) % 12 + 12) % 12; }
      s.age = 16; s.birthYear = s.year - 16; s.birthMonth = (s.clock.month + 1) % 12; // день рождения в следующем месяце — к экзамену 17
      if (left <= 1) { s.age = 17; s.birthMonth = (s.clock.month + 6) % 12; }
      familySchoolState(); s.school.grades = 70; s.school.country = cc; delete s.school.final320; if (path16().study) path16().study = null;
      s.health = 90; s.mood = 60; s.clock.fatigue = 10;
    };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без exam494*' : 'код: exam494*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('exam494-data.js'), j = order.indexOf('exam494.js'), f = order.indexOf('fixes27590-data.js'), w = order.indexOf('exam494-win.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('fixes487.js') && ORD.tail(order, j, f), '0. exam494*.js — после fixes487, перед fixes27590*.js', order.slice(j - 2, j + 3));
      check(BASE || w >= 0 && w < order.indexOf('gate277b.js'), '0. exam494-win.js — до gate277b.js');
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || ['exam494.js', 'exam494-data.js', 'exam494-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 352) && V.dv(INDEX0, 352), '0. кэш и ?v director277-data.js — 317.352 или новее');
      check(BASE || /name:'494'/.test(D('launch414-data.js')) && /\['494',/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /fn:'exam494'/.test(D('director277-data.js')) && /exam494-data\.js/.test(D('tools/text_audit.py')) && /exam494: 494/.test(D('tools/order_check.js')), '0. director277-data, text_audit, order_check');
      const src = BASE ? '' : D('exam494.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Госэкзамен как судьба с 494/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-494.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/exam/texts-494.md')), '0. CLAUDE.md, CHANGES-494.txt, тексты для владелицы');
      check(BASE || ['kr', 'cn', 'jp', 'in'].every(cc => { const t = D('exam494-data.js'); return new RegExp('\\n  ' + cc + ':\\{c:\'[ABC]\'').test(t); }), '0. таблица стран kr, cn, jp, in — с уверенностью');
    }

    // ---------- 1. Без флага — побайтово ----------
    if (want(1)) {
      let A, B;
      for (let k = 0; k < 3; k++) {
        A = await page(browser, { on: false }); B = await page(browser, { on: false, base: true });
        if (await ev(A.pg, () => SNAP()) === await ev(B.pg, () => SNAP())) break;
        console.log('     (рождение разошлось — ещё раз)'); await A.ctx.close(); await B.ctx.close();
      }
      const run = () => { __kid(8); for (let i = 0; i < 16; i++) __month(); return SNAP(); };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__exam494On — s побайтово как без файлов 494 (16 мес. через экзамен)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2–5 ----------
    if (want(2) || want(3) || want(4) || want(5)) {
      const X = await page(browser, { seed: 4941 }); const pg = X.pg;
      if (want(2)) {
        const r = await ev(pg, () => {
          if (typeof examAt494 !== 'function') return { none: 1 };
          __kid(8); __month(); // первый месяц — снимок
          const e = examAt494(), left = e - s.clock.ticks, ph = phase494() != null;
          __month();
          const f0 = s.clock.fatigue; month494(); const press = s.clock.fatigue - f0;
          const a = SNAP(); examMenu494(); const labels = __labels(); const ro = SNAP() === a;
          const q = cramQuote494(), p0 = __parentsCash(), c0 = s.cash;
          const g = __gateOpen(); let ok; try { ok = buyCram494(); } finally { g(); }
          if ($('#modal').open) closeModal();
          const paid = p0 - __parentsCash(), own = c0 - s.cash;
          const sc = schedule23();
          const w = week276(); const line = (w.lines || []).find(l => l.key === 'exam494');
          return { e, left, ph, press, labels, ro, price: q && q.v, ok, paid: Math.round(paid), own: Math.round(own), cram: s.exam494.cram, hrs: sc.exam494, line: line && line.hours, H: cfg494.cc.kr.cram.hours };
        });
        check(r && !r.none && r.ph && r.left > 0 && r.left <= 12, '2. срок до экзамена считается, последний год — давление', r);
        check(r && r.press >= 1, '2. давление: усталость растёт каждый месяц', r);
        check(r && r.ro && r.labels && r.labels.some(l => /^Хагвон до экзамена · /.test(l)), '2. окно «Сунын: последний год»: «Хагвон до экзамена · сумма»; отрисовка не пишет в s', r);
        check(r && r.ok && r.price > 0 && Math.abs(r.paid - r.price) <= 1 && r.own === 0 && r.cram, '2. курс: цена на кнопке = списание с денег родителей', r);
        check(r && r.hrs === r.H && r.line === r.hrs, '2. часы курса — в неделе 276 строкой «Подготовка к экзамену»', r);
      }
      if (want(3)) {
        const r = await ev(pg, () => {
          if (typeof examAt494 !== 'function') return { none: 1 };
          const e = examAt494(); if (e == null) return { noExam: 1 };
          // Балл без курса и с курсом — тем же зерном.
          let guard = 0; while (s.clock.ticks < e - 1 && guard++ < 14) __month();
          const keep = s.exam494.cram; const sc0 = JSON.stringify(s.school);
          const T = s.clock.ticks; s.clock.ticks = e; const withC = examScore320(s, true); s.exam494.cram = null; const noC = examScore320(s, true); s.exam494.cram = keep; s.clock.ticks = T;
          s.school.grades = 30; // провал
          const m0 = s.mood;
          __month(true);
          const ex = s.school.final320, q = (s.pending || []).find(x => x.type === 'exam494' && x.k === 'fail');
          const rec = __logs(/^Выпускные экзамены · /);
          return { B: cfg494.cc.kr.cram.bonus, P: cfg494.cc.kr.pass, d: withC.score - noC.score, b: withC.b494, ex, fail: !!q, moodDrop: m0 - s.mood, rec, unchanged: JSON.stringify(JSON.parse(sc0).grades) !== undefined };
        });
        check(r && !r.none && !r.noExam && r.d > 0 && r.b >= r.B * .5, '3. курс прибавляет к баллу экзамена', r);
        check(r && r.ex && r.ex.score < r.P && r.fail && r.moodDrop >= 3, '3. провал: настроение ниже и окно «После экзамена»', r);
        check(r && r.rec && r.rec.length === 1 && /Внутри пусто/.test(r.rec[0]), '3. к записи экзамена дописано, как это ощущается', r);
      }
      if (want(4)) {
        const r = await ev(pg, () => {
          if (typeof openWin494 !== 'function') return { none: 1 };
          s.pending = s.pending.filter(x => x.type === 'exam494' && x.k === 'fail');
          if (!s.pending.length) return { noWin: 1 };
          resolvePending(); const labels = __labels();
          const g = __gateOpen(); try { __btn(/^Готовиться ещё год и пересдать$/).click(); } finally { g(); }
          if ($('#modal').open) closeModal();
          const re = JSON.parse(JSON.stringify(s.exam494.re)), old = s.school.final320.score;
          s.school.grades = 80;
          let n = 0; while (s.exam494.re.st === 'on' && n++ < 14) __month();
          const ex = s.school.final320, rec = __logs(/^Пересдача · /);
          return { labels, re, old, ex, rec, n, err: window.__err494, T: s.clock.ticks, M: s.clock.month, st: s.exam494.re.st };
        });
        check(r && !r.none && !r.noWin && r.labels.some(l => /^Поступать с тем, что есть$/.test(l)) && r.labels.some(l => /^Ещё год с курсами для /.test(l)), '4. окно после провала: пересдать, с курсами, поступать, другой путь', r);
        check(r && r.re && r.re.st === 'on' && r.n >= 10 && r.n <= 13, '4. «Готовиться ещё год» — пересдача через год', r);
        check(r && r.ex && r.ex.re494 === 1 && r.ex.score > r.old && r.rec && r.rec.length === 1, '4. пересдача: новый балл в final320, запись «Пересдача · Сунын»', r);
      }
      if (want(5)) {
        const r = await ev(pg, () => {
          if (typeof openWin494 !== 'function') return { none: 1 };
          __kid(10); delete s.exam494.ph; s.exam494.cram = null; s.exam494.re = null; s.exam494.reN = 0;
          cfg494.scene.p = 1; cfg494.scene.gap = 0;
          let q = null;
          for (let i = 0; i < 4 && !q; i++) { s.pending = []; __month(true); q = (s.pending || []).find(x => x.type === 'exam494' && x.k === 'sc'); }
          if (!q) return { noWin: 1, p: s.pending.map(x=>x.type), ph: phase494(), e: examAt494(), f: freq494(), z: s.exam494.ph, age: s.age, fin: !!s.school.final320, hs: heroSchool320() };
          s.exam494.ph.seen = s.exam494.ph.seen.filter(x => x !== q.sc); s.exam494.ph.n = Math.max(0, s.exam494.ph.n - 1); s.pending = [q]; q.t = s.clock.ticks; resolvePending(); const labels = __labels();
          const first = T494.sc[q.sc].o[0].label; __btn(new RegExp('^' + first + '$')).click(); if ($('#modal').open) closeModal();
          const rec = s.log.slice(0, 6).map(e => e.title).find(x => x === T494.sc[q.sc].title) || s.log[0].title;
          for (let i = 0; i < 4; i++) __month();
          return { sc: q.sc, labels, rec, n: s.exam494.ph.n, T: T494.sc[q.sc].title, max: cfg494.scene.max };
        });
        check(r && !r.none && !r.noWin && r.labels.length >= 2 && r.rec === r.T, '5. сцена последнего года: окно и запись', r);
        check(r && r.n <= r.max, '5. сцен — не больше двух', r);
      }
      check(X.errors.length === 0, '2–5. без ошибок страницы', X.errors);
      await X.ctx.close();
    }

    // ---------- 6–7. Госслужба ----------
    if (want(6) || want(7)) {
      const X = await page(browser, { seed: 4946 }); const pg = X.pg;
      await ev(pg, () => {
        s.age = 26; s.birthYear = s.year - 26; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.cash = 5e7;
        try { thought277.auto.base = 0; } catch (e) {}
        const x = path16(); x.diplomas = x.diplomas || [];
        x.diplomas.push({ field: 'business', level: 'bachelor', country: s.country, program46: null, tick: s.clock.ticks - 30 });
      });
      if (want(6)) {
        const r = await ev(pg, () => {
          if (typeof civMenu494 !== 'function') return { none: 1 };
          __month();
          const dip = civDip494('kr');
          licenseMenu295('civil', 'kr'); const t1 = document.querySelector('#modal h2')?.textContent || ''; if ($('#modal').open) closeModal();
          const p0 = civP494('kr');
          const g = __gateOpen(); try { startCiv494(); } finally { g(); }
          for (let i = 0; i < 14; i++) __month();
          const p1 = civP494('kr'), m = s.exam494.cv.m;
          // В месяц экзамена — окно.
          let q = null, n = 0;
          while (!q && n++ < 13) { __month(true); q = (s.pending || []).find(x => x.type === 'exam494' && x.k === 'civ'); if (!q) s.pending = []; }
          if (!q) return { noWin: 1, cv: s.exam494.cv, dip };
          s.pending = [q]; resolvePending(); const labels = __labels();
          const cv = s.exam494.cv, key = '494|civ|' + q.cc + '|' + (cv.n || 0) + '|' + cv.t0, p = civP494('kr'), want = h2752(key) < p;
          const sit = __btn(/^Сдавать/); const lab = sit && ((typeof optLabel273 === 'function' ? optLabel273(sit) : '') || sit.textContent);
          sit.click(); if ($('#modal').open) closeModal();
          const passed = s.exam494.cv.st === 'done';
          const app = path16().jobApplications.find(a => a.exam494);
          return { dip, t1, p0, p1, m, labels, lab, want, passed, rec: s.log[0].title, lic: path16().licenses.includes('civil:kr'), app: app && { st: app.status, prof: app.vacancy.profession, sal: app.vacancy.salary } };
        });
        check(r && !r.none && r.dip && /экзамен на госслужбу/i.test(r.t1), '6. прежний допуск 295 к госслужбе в Корее ведёт в окно экзамена', r);
        check(r && r.p1 > r.p0 && r.m >= 12, '6. шанс растёт с годами подготовки', r);
        check(r && !r.noWin && r.labels.some(l => /^Сдавать/.test(l)) && r.labels.some(l => /^Пропустить этот год$/.test(l)), '6. окно экзамена в месяц страны: сдавать, пропустить, бросить', r);
        check(r && r.passed === r.want, '6. число на кнопке = исход (h2752)', r);
        check(r && (r.passed ? r.lic && r.app && r.app.st === 'offered' && r.app.prof === 'civil' && r.app.sal > 0 && r.rec === 'Экзамен на госслужбу сдан' : r.rec === 'Экзамен на госслужбу не сдан'), '6. сдали — допуск и предложение места; нет — запись', r);
        const r2 = await ev(pg, () => {
          if (typeof civWin494 !== 'function') return { none: 1 };
          // Второй прогон: уверенно сдаём (шанс 0,9) — предложение места.
          s.exam494.cv = { cc: 'kr', t0: s.clock.ticks, m: 30, n: 0, st: 'prep', course: -1, lastY: null };
          const keep = cfg494.cc.kr.civ.cap, kb = cfg494.cc.kr.civ.base; cfg494.cc.kr.civ.cap = .9; cfg494.cc.kr.civ.base = .9;
          let q = null, n = 0;
          while (!q && n++ < 13) { __month(true); q = (s.pending || []).find(x => x.type === 'exam494' && x.k === 'civ'); if (!q) s.pending = []; }
          if (!q) { cfg494.cc.kr.civ.cap = keep; cfg494.cc.kr.civ.base = kb; return { noWin: 1 }; }
          s.pending = [q]; resolvePending();
          const cv = s.exam494.cv, key = '494|civ|' + q.cc + '|' + (cv.n || 0) + '|' + cv.t0, want = h2752(key) < civP494('kr');
          __btn(/^Сдавать/).click(); if ($('#modal').open) closeModal();
          cfg494.cc.kr.civ.cap = keep; cfg494.cc.kr.civ.base = kb;
          const app = path16().jobApplications.filter(a => a.exam494).pop();
          return { want, st: s.exam494.cv.st, lic: path16().licenses.includes('civil:kr'), app: app && app.status };
        });
        check(r2 && !r2.none && (r2.want ? r2.st === 'done' && r2.lic && r2.app === 'offered' : r2.st !== 'done'), '6. при высоком шансе: допуск и предложение «Специалист госслужбы»', r2);
      }
      if (want(7)) {
        const r = await ev(pg, () => {
          if (typeof buyCivCourse494 !== 'function') return { none: 1 };
          s.exam494.cv = { cc: 'kr', t0: s.clock.ticks, m: 3, n: 0, st: 'prep', course: -1, lastY: null };
          const c0 = s.cash, q = civCourseQuote494('kr');
          const ok = buyCivCourse494();
          const spent = c0 - s.cash;
          const F = forecast27514(4);
          const fact = []; for (let i = 0; i < 4; i++) { __month(); fact.push(s.cash); }
          return { ok, spent: Math.round(spent), price: q.v, F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round) };
        });
        check(r && !r.none && r.ok && Math.abs(r.spent - r.price) <= 1, '7. курсы подготовки: цена на кнопке = списание', r);
        check(r && r.F && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= 1), '7. прогноз = факт после оплаты (4 мес.)', r);
      }
      check(X.errors.length === 0, '6–7. без ошибок страницы', X.errors);
      await X.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
