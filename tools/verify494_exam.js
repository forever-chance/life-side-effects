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
//  8. По проверке: место по сданному экзамену берут и без навыка направления (диплом другого направления); в записи —
//     зарплата в месяц; допуск 295 уже есть или заявка идёт — окно 295; язык; взрослый без денег — курсы серые;
//     курс и пересдачу можно бросить (не начались — оплату вернут тем, кто платил, журнал семьи без записи); «Год
//     подготовки» 299 и пересдача 494 не складываются; на службе — часов нет, пересдача на год позже; в месяц экзамена
//     сцен нет, окно «После экзамена» не теряется из-за сцены у шлюза.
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
const T494_prepBusy = (D('exam494-data.js').match(/prepBusy:'([^']*)'/) || [])[1] || '—';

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
      check(BASE || +(/name:'(\d+)'/.exec(D('launch414-data.js'))||[])[1] >= 494 && /\['494',/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /fn:'exam494'/.test(D('director277-data.js')) && /exam494-data\.js/.test(D('tools/text_audit.py')) && /exam494: 494/.test(D('tools/order_check.js')), '0. director277-data, text_audit, order_check');
      const src = BASE ? '' : D('exam494.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Госэкзамен как судьба с 494/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-494.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/exam/texts-494.md')), '0. CLAUDE.md, CHANGES-494.txt, тексты для владелицы');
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
        check(r && !r.none && !r.noWin && (r.labels || []).some(l => /^Поступать с тем, что есть$/.test(l)) && (r.labels || []).some(l => /^Ещё год с курсами для /.test(l)), '4. окно после провала: пересдать, с курсами, поступать, другой путь', r);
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
        check(r && !r.none && !r.noWin && (r.labels || []).some(l => /^Сдавать/.test(l)) && (r.labels || []).some(l => /^Пропустить этот год$/.test(l)), '6. окно экзамена в месяц страны: сдавать, пропустить, бросить', r);
        check(r && !r.none && r.passed === r.want, '6. число на кнопке = исход (h2752)', r);
        check(r && !r.none && (r.passed ? r.lic && r.app && r.app.st === 'offered' && r.app.prof === 'civil' && r.app.sal > 0 && r.rec === 'Экзамен на госслужбу сдан' : r.rec === 'Экзамен на госслужбу не сдан'), '6. сдали — допуск и предложение места; нет — запись', r);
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

    // ---------- 8. По проверке ----------
    if (want(8)) {
      const K = await page(browser, { seed: 4948 }); const pk = K.pg;
      const r = await ev(pk, () => {
        if (typeof quitCram494 !== 'function') return { none: 1 };
        const out = {};
        __kid(8); __month();
        // 8а. Курс бросили в тот же месяц — оплату вернули родителям, записи журнала нет, часов нет.
        const p0 = __parentsCash(), L0 = s.family17.ledger.length;
        let g = __gateOpen(); try { buyCram494(); } finally { g(); }
        if ($('#modal').open) closeModal();
        out.paid = Math.round(p0 - __parentsCash()); out.key = s.exam494.cram && s.exam494.cram.key;
        examMenu494(); out.quitBtn = __labels().some(l => /^Бросить курс$/i.test(l)); if ($('#modal').open) closeModal();
        quitCram494();
        out.back = Math.round(p0 - __parentsCash()); out.led = s.family17.ledger.length - L0; out.cram = s.exam494.cram || null;
        out.h0 = schedule23().exam494 || 0;
        out.recQ = s.log[0].title + ' | ' + s.log[0].text;
        // 8б. Курс идёт два месяца — бросили: часы освободились, оплату не вернули, прибавка — за пройденные месяцы.
        g = __gateOpen(); try { buyCram494(); } finally { g(); }
        if ($('#modal').open) closeModal();
        __month(); __month();
        const H1 = schedule23().exam494 || 0;
        const items = items27576().filter(it => String(it.key).startsWith('exam494'));
        out.item = items.map(it => it.key + ':' + it.hours + ':' + it.exit.label);
        const p1 = __parentsCash(), L1 = s.family17.ledger.length;
        items.find(it => it.key === 'exam494cram').exit.fn();
        out.h1 = H1; out.h2 = schedule23().exam494 || 0; out.kept = Math.round(p1 - __parentsCash()) === 0 && s.family17.ledger.length === L1;
        out.until = s.exam494.cram.until === s.clock.ticks - 1;
        const T = s.clock.ticks, e = examAt494(); s.clock.ticks = e; out.bonus = bonus494('kr'); s.clock.ticks = T;
        out.full = cfg494.cc.kr.cram.bonus;
        // 8в. В месяц экзамена сцен нет; окно «После экзамена» приходит, даже если сцена ждёт у шлюза.
        cfg494.scene.p = 1; cfg494.scene.gap = 0; cfg494.scene.max = 9;
        let guard = 0; while (s.clock.ticks < e - 1 && guard++ < 14) __month();
        s.exam494.ph = { seen: [], n: 0, last: -99 }; s.school.grades = 30;
        __month(true);
        out.examTick = s.clock.ticks === e; out.scInPending = s.pending.filter(q => q.type === 'exam494').map(q => q.k);
        // То же — со сценой, отложенной шлюзом.
        out.failOk = s.pending.some(q => q.type === 'exam494' && q.k === 'fail');
        out.failNode = (s.pending.find(q => q.type === 'exam494' && q.k === 'fail') || {}).node || '';
        // (окно у шлюза: ставим вручную и проверяем push494)
        const q0 = s.pending.find(q => q.type === 'exam494' && q.k === 'fail');
        s.pending = []; s.director277.g.held = [{ q: { type: 'exam494', k: 'sc', sc: 'quit', t: s.clock.ticks } }];
        out.pushWithHeld = push494({ type: 'exam494', k: 'fail', t: s.clock.ticks, n: 1, cc: 'kr' });
        out.pushTwice = push494({ type: 'exam494', k: 'fail', t: s.clock.ticks, n: 1, cc: 'kr' });
        s.director277.g.held = []; s.pending = [q0 || s.pending.find(q => q.k === 'fail')].filter(Boolean);
        // 8г. «Год подготовки» 299 уже идёт — пересдача 494 серая.
        s.clock.tasks.push({ id: 't299', kind: 'prep299', state: 'active', label: 'Год подготовки', progress: 1, duration: 12, hours: 6 });
        resolvePending();
        const reBtn = __btn(/^Готовиться ещё год и пересдать$/);
        out.reDis = !!reBtn && (reBtn.disabled || reBtn.getAttribute('aria-disabled') === 'true');
        if ($('#modal').open) closeModal();
        s.clock.tasks = s.clock.tasks.filter(t => t.id !== 't299');
        // Без него — пересдача; теперь «Год подготовки» 299 серая.
        s.pending = [{ type: 'exam494', k: 'fail', t: s.clock.ticks, n: 1, cc: 'kr' }]; resolvePending();
        g = __gateOpen(); try { __btn(/^Готовиться ещё год и пересдать$/).click(); } finally { g(); }
        if ($('#modal').open) closeModal();
        out.reOn = s.exam494.re && s.exam494.re.st;
        const prog = programs16.find(q => q.country === 'kr' && q.level === 'bachelor');
        path16().applications.push({ id: 'fake299', program: prog.id, status: 'rejected', submitted: s.clock.ticks - 1 });
        out.prepWhy = prepWhy299(prog);
        path16().applications = path16().applications.filter(a => a.id !== 'fake299');
        // 8д. На службе: часов пересдачи нет, в месяц пересдачи — перенос на год.
        out.hRe = schedule23().exam494 || 0;
        const HA = window.heroAway416; window.heroAway416 = () => ({ why: 'service', text: 'на службе', until: null });
        out.hAway = schedule23().exam494 || 0;
        const at0 = s.exam494.re.at, f0 = JSON.stringify(s.school.final320);
        let n = 0; while (s.clock.ticks < at0 && n++ < 14) __month();
        out.post = { at: s.exam494.re.at - at0, same: JSON.stringify(s.school.final320) === f0, rec: __logs(/^Пересдача переносится$/).length, st: s.exam494.re.st };
        window.heroAway416 = HA;
        // 8е. Бросить подготовку к пересдаче — из «Обязательств».
        const it = items27576().find(x => x.key === 'exam494re');
        out.reItem = !!it; if (it) it.exit.fn();
        out.reAfter = { st: s.exam494.re.st, h: schedule23().exam494 || 0, rec: s.log[0].title };
        return out;
      });
      check(r && !r.none && r.paid > 0 && r.quitBtn && r.back === 0 && r.led === 0 && !r.cram && r.h0 === 0 && /вернули/.test(r.recQ), '8. курс бросили в месяц оплаты — оплату вернули родителям, журнал семьи без записи, часов нет', r);
      check(r && r.h1 > 0 && r.h2 === 0 && r.kept && r.until && r.item && r.item.some(x => /^exam494cram:/.test(x)), '8. курс бросили через два месяца — из «Обязательств»: часы освободились, оплату не вернули', r);
      check(r && r.bonus > 0 && r.bonus < r.full, '8. прибавка брошенного курса — за пройденные месяцы', r);
      check(r && r.examTick && r.failOk && !r.scInPending.includes('sc'), '8. в месяц экзамена сцен нет — окно «После экзамена» приходит', r);
      check(r && r.pushWithHeld === true && r.pushTwice === false && /^fail\|1\|/.test(r.failNode || ''), '8. окно «После экзамена» не теряется из-за сцены у шлюза; второе такое же — нет; у окна свой node для шлюза', r);
      check(r && r.reDis && r.reOn === 'on' && r.prepWhy === T494_prepBusy, '8. «Год подготовки» 299 и пересдача 494 не складываются', r);
      check(r && r.hRe > 0 && r.hAway === 0 && r.post && r.post.at >= 11 && r.post.same && r.post.rec === 1 && r.post.st === 'on', '8. на службе часов пересдачи нет; пересдача — на год позже, запись', r);
      check(r && r.reItem && r.reAfter.st === 'quit' && r.reAfter.h === 0 && r.reAfter.rec === 'Подготовка к пересдаче брошена', '8. подготовку к пересдаче бросили из «Обязательств»', r);
      check(K.errors.length === 0, '8. без ошибок страницы (школьник)', K.errors);
      await K.ctx.close();

      const A = await page(browser, { seed: 4946 }); const pa = A.pg;
      const r2 = await ev(pa, () => {
        if (typeof civWhy494 !== 'function') return { none: 1 };
        const out = {};
        s.age = 26; s.birthYear = s.year - 26; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.cash = 100;
        const x = path16(); s.skill = 10; x.experience.skills = {};
        x.diplomas.push({ field: 'arts', level: 'bachelor', country: s.country, program46: null, tick: s.clock.ticks - 30 });
        __month();
        // Взрослый без денег — курсы серые.
        s.exam494.cv = { cc: 'kr', t0: s.clock.ticks, m: 3, n: 0, st: 'prep', course: -1, lastY: null };
        civMenu494(); const cb = __btn(/^Курсы подготовки на год/);
        out.courseDis = !!cb && (cb.disabled || cb.getAttribute('aria-disabled') === 'true'); if ($('#modal').open) closeModal();
        // Язык ниже нужного — сдавать нельзя.
        const LV = window.level16; window.level16 = () => 1; out.noLang = civWhy494('kr'); window.level16 = LV;
        // Сдали — место берут и без навыка направления; в записи — зарплата в месяц.
        s.cash = 5e7;
        s.exam494.cv = { cc: 'kr', t0: s.clock.ticks, m: 30, n: 0, st: 'prep', course: -1, lastY: null };
        const kc = cfg494.cc.kr.civ.cap, kb = cfg494.cc.kr.civ.base; cfg494.cc.kr.civ.cap = .99; cfg494.cc.kr.civ.base = .99;
        let q = null, n = 0;
        while (!q && n++ < 13) { __month(true); q = (s.pending || []).find(x => x.type === 'exam494' && x.k === 'civ'); if (!q) s.pending = []; }
        out.q = !!q;
        if (q) {
          s.pending = [q]; resolvePending(); __btn(/^Сдавать/).click(); if ($('#modal').open) closeModal();
          out.st = s.exam494.cv.st; out.recText = s.log.find(e => e.title === 'Экзамен на госслужбу сдан')?.text || '';
          const app = path16().jobApplications.filter(a => a.exam494).pop();
          if (app) {
            out.month = typeof money === 'function' ? money(app.vacancy.salary / 12) : '';
            const toasts = []; const TT = window.toast; window.toast = m => toasts.push(m);
            acceptJob16(app.id); startJob16(app.id); if ($('#modal').open) closeModal();
            window.toast = TT; out.toasts = toasts; out.job = s.job && s.job.professionId;
          }
        }
        cfg494.cc.kr.civ.cap = kc; cfg494.cc.kr.civ.base = kb;
        // Допуск уже есть — второй раз не сдают; окно 295 — своё.
        out.hasLic = x.licenses.includes('civil:kr'); s.exam494.cv = null;
        out.whyLic = civWhy494('kr');
        licenseMenu295('civil', 'kr'); out.h2lic = document.querySelector('#modal h2')?.textContent || ''; if ($('#modal').open) closeModal();
        // Заявка на допуск 295 ещё идёт — окно 295 её показывает.
        x.licenses = x.licenses.filter(l => l !== 'civil:kr');
        s.clock.tasks.push({ id: 'tLic', kind: 'pathLicense', profession: 'civil', country: 'kr', label: 'Профессиональный допуск · Специалист госслужбы', state: 'active', progress: 2, duration: 12, hours: 6 });
        licenseMenu295('civil', 'kr'); out.h2live = document.querySelector('#modal h2')?.textContent || ''; out.txtLive = (document.querySelector('#modal')?.innerText || '').slice(0, 300); if ($('#modal').open) closeModal();
        s.clock.tasks = s.clock.tasks.filter(t => t.id !== 'tLic');
        licenseMenu295('civil', 'kr'); out.h2free = document.querySelector('#modal h2')?.textContent || ''; if ($('#modal').open) closeModal();
        return out;
      });
      check(r2 && !r2.none && r2.courseDis, '8. взрослый без денег — «Курсы подготовки на год» серые', r2);
      check(r2 && /на языке страны/.test(r2.noLang || ''), '8. язык страны ниже нужного — экзамен сдавать нельзя', r2);
      check(r2 && r2.q && r2.st === 'done' && r2.job === 'civil' && !(r2.toasts || []).length, '8. место по сданному экзамену берут и с дипломом другого направления, без навыка направления', r2);
      check(r2 && r2.month && r2.recText.includes(r2.month + ' в месяц'), '8. в записи «Экзамен на госслужбу сдан» — зарплата в месяц', r2);
      check(r2 && r2.hasLic && r2.whyLic === 'Допуск к госслужбе уже есть' && !/экзамен на госслужбу/i.test(r2.h2lic), '8. допуск уже есть — экзамен 494 не нужен, окно допуска — своё', r2);
      check(r2 && !/экзамен на госслужбу/i.test(r2.h2live) && /рассматрива/i.test(r2.txtLive) && /экзамен на госслужбу/i.test(r2.h2free), '8. заявка на допуск 295 ещё идёт — окно 295 её показывает; без неё — окно 494', r2);
      check(A.errors.length === 0, '8. без ошибок страницы (взрослый)', A.errors);
      await A.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
