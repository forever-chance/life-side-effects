// Проверки сборки 345 «Поступление и приёмный сезон» (admission345-data.js, admission345.js).
//   node tools/verify345_admission.js            — с индексом цен 294
//   INF=off node tools/verify345_admission.js    — без индекса
//   BASE=1 — index.html без admission345*.js: проверки нового поведения падают (так было до 345).
//   ONLY=0,2,5 — разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit, order_check), без Math.random и lookbehind, 25 стран.
//  1. Под webdriver без window.__adm345On всё как раньше: заявка без v345, предложение висит 18 месяцев.
//  2. Сезон: заявка помнит начало учёбы в месяц набора страны; предложение — до начала (не 18 мес.); принятое начать
//     раньше T − 1 нельзя (причина), потом можно; не начали к концу — место пропадает с записью.
//     Принять другое место — прежнее принятое освобождается. Заявка не тратит Math.random игры, то же состояние — тот же бросок.
//  3. Лист ожидания: «почти прошли» — waitlist с шансом; месяц ответа — место или «не дошёл» ровно по шансу (h2752).
//  4. Условное зачисление: язык на ступень ниже — заявку можно подать, условие в заявке и в карточке; начать без языка нельзя.
//  5. Стипендии: два вида, шанс = 1 − (1 − M)(1 − N), бросок не тратит Math.random; за успехи — продление по оценкам,
//     прогноз (tuition16 на тике продления) = месяц.
//  6. Заочно при начале учёбы — кнопка в окне предложения, учёба с partTime276; часы одним числом (studyHours276 = неделя).
//  7. Карточка программы: строки «Начало», «Колледж»; отрисовка и окна ничего не пишут; NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="admission345(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 345, gender = 'f', on = true, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__adm345On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  if (process.env.DEBUG) pg.on('console', m => { if (m.type() === 'error') console.log('console.error:', m.text().slice(0, 600)); });
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age]) => {
    window.__born = (cc = country, sa = age) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', sa); set('gender', gender); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
      window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      for (const l in lang16) path16().languages[l] = Math.max(path16().languages[l] || 0, 6);
    };
    __born();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Программа в своём городе и стране: переезд и разрешение не нужны.
    window.__prog = (lv = 'bachelor', extra = () => true) => programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === lv && !/-(en|fr|ar|hi|tr)$/.test(p.id) && extra(p) && !admission16(p).why.length);
    window.__finishAdm = (a) => { const t = s.clock.tasks.find(q => q.kind === 'pathAdmission' && q.application === a.id); if (!t) return false; t.state = 'running'; finishTask(t); return true; };
    window.__finishSc = (a) => { const t = s.clock.tasks.find(q => q.kind === 'pathScholarship' && q.application === a.id); if (!t) return false; t.state = 'running'; finishTask(t); return true; };
    window.__countRandom = (fn) => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; try { fn(); } finally { Math.random = R; } return n; };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без admission345*.js' : 'код: admission345*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const m = order.indexOf('mirror342.js'), d = order.indexOf('admission345-data.js'), j = order.indexOf('admission345.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const ok0 = order.filter(x => /^(kin339|elder338|career337|divorce341|family340|mirror342)/.test(x)).map(x => order.indexOf(x));
      check(BASE || d > m && ok0.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. admission345-data.js и admission345.js — после файлов 337–342, перед fixes27590*.js и forks306.js', order.slice(m - 1, k + 1));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['admission345.js', 'admission345-data.js'].every(x => off.includes(x)) && !raw.endsWith('\n'), '0. offline-assets.json: два файла, одна строка');
      check(BASE || /life-offline-317\.(10[5-9]|1[1-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша — 317.105 или новее');
      const dd = D('director277-data.js');
      check(BASE || /Лист ожидания\|Место из листа ожидания/.test(dd) && /director277-data\.js\?v=317\.(10[5-9]|1[1-9]\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: записи 345 — ответ, ?v= поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'admission345-data\.js'/.test(ta), '0. admission345-data.js — в LIVE_DATA text_audit');
      check(BASE || /admission345:\s*345/.test(D('tools/order_check.js')), '0. order_check: LATE.admission345');
      const src = BASE ? '' : D('admission345.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src.replace(/Math\.random=function/g, '')) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('admission345-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /admission345/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-345.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/admission/plan-345.md')), '0. CLAUDE.md, CHANGES-345.txt, plan-345.md');
      const rows = BASE ? null : eval(D('admission345-data.js').replace(/^'use strict';/, '') + ';({adm345Country})');
      const ccs = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
      check(BASE || ccs.every(cc => { const r = rows.adm345Country[cc]; return r && ['i', 'v', 'wl', 'cd', 'part', 'sm', 'sn', 'vn', 'c', 'src'].every(q => r[q] !== undefined) && r.i.every(x => x >= 0 && x < 12) && r.v.every(x => x >= 0 && x < 12); }), '0. adm345Country — все 25 стран, месяцы 0–11, уверенность и источник');
    }

    // ---------- 1. Выключено под webdriver без флага ----------
    if (want(1)) {
      const { pg, ctx } = await page(browser, { on: false, seed: 3451 });
      const r = await ev(pg, () => {
        s.cash = 1e6; const p = __prog(); if (!p) return { error: 'нет программы' };
        apply16(p.id); const a = path16().applications.find(q => q.program === p.id);
        a.roll = 0; __finishAdm(a);
        return { v: a.v345 === undefined, st: a.status, left: a.expires - s.clock.ticks, on: typeof on345 === 'function' ? on345() : null };
      });
      check(!BASE && r && r.v && r.st === 'offered' && r.left === 18 && r.on === false, '1. без window.__adm345On: заявка без v345, предложение висит 18 месяцев', r);
      await ctx.close();
    }

    // ---------- 2. Сезон, сроки, «принять другое» ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3452, country: 'de' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const p = __prog(); if (!p) return { error: 'нет программы' };
        const S0 = SNAP();
        const calls = __countRandom(() => apply16(p.id));
        const a = path16().applications.find(q => q.program === p.id);
        const v = a.v345, roll1 = a.roll;
        s = JSON.parse(S0); apply16(p.id); const roll2 = path16().applications.find(q => q.program === p.id).roll;
        s = JSON.parse(S0); apply16(p.id);
        const A = path16().applications.find(q => q.program === p.id);
        const T = A.v345.T, cal = cal345(T).month, intake = adm345Country.de.i.includes(cal), lead = T - s.clock.ticks;
        const sent = s.log.find(e => e.title === 'Документы отправлены')?.text || '';
        A.roll = 0; __finishAdm(A);
        const off = { st: A.status, dl: A.expires - s.clock.ticks, T: T - s.clock.ticks, rec: s.log.find(e => e.title === 'Предложение о зачислении')?.text || '' };
        acceptStudy16(A.id);
        const acc = { st: A.status, end: A.v345.end - T };
        // Раньше T − 1 начать нельзя.
        const waitWhy = wait345(A);
        const n0 = path16().study;
        studyStart16(A.id, 'self');
        const blocked = !path16().study && !n0;
        const why2733 = typeof startWhy2733 === 'function' ? startWhy2733(A, p, 'self') : '';
        // Второе место в том же городе: принять его — прежнее освобождается.
        const q = __prog('bachelor', x => x.id !== p.id && x.university !== p.university) || __prog('bachelor', x => x.id !== p.id);
        let other = null;
        if (q) { path16().retry[q.id] = 0; apply16(q.id); const B = path16().applications.find(z => z.program === q.id); B.roll = 0; __finishAdm(B); acceptStudy16(B.id); other = { a: A.status, b: B.status, txt: s.log.find(e => e.title === 'Предложение принято')?.text || '' }; }
        // Конец срока: место пропадает.
        const B2 = q && path16().applications.find(z => z.program === q.id);
        let lapse = null;
        if (B2) { B2.v345.ready = s.clock.ticks; s.clock.ticks = B2.v345.end + 1; month345(); lapse = { st: B2.status, rec: s.log[0]?.title || '' }; }
        // В месяц T − 1 начать можно.
        s = JSON.parse(S0); s.cash = 1e6; apply16(p.id); const C = path16().applications.find(z => z.program === p.id); C.roll = 0; __finishAdm(C); acceptStudy16(C.id);
        C.v345.T = s.clock.ticks + 1; C.v345.end = C.v345.T + 2;
        studyStart16(C.id, 'self'); if ($('#modal').open) closeModal();
        const started = path16().study?.application === C.id;
        return { calls, roll1, roll2, intake, lead, sent, off, acc, waitWhy, blocked, why2733, other, lapse, started, bad: __bad() };
      });
      check(!BASE && r && r.calls === 0 && r.roll1 === r.roll2, '2. заявка не тратит Math.random игры, то же состояние — тот же бросок', r && { calls: r.calls, r1: r.roll1, r2: r.roll2 });
      check(!BASE && r && r.intake && r.lead >= 3 && r.lead <= 15 && /Учёба начнётся в/.test(r.sent), '2. начало учёбы — месяц набора страны, не раньше чем через 3 месяца; в записи о заявке', r && { i: r.intake, l: r.lead, s: r.sent });
      check(!BASE && r && r.off.st === 'offered' && r.off.dl >= 1 && r.off.dl <= 3 && r.off.dl <= Math.max(1, r.off.T) && /Учёба начнётся/.test(r.off.rec), '2. предложение — ответить не позже начала учёбы и не дольше 3 месяцев (было 18)', r && r.off);
      check(!BASE && r && r.acc.st === 'accepted' && r.acc.end === 2 && r.waitWhy && r.blocked && r.why2733 === r.waitWhy, '2. принятое место: начать раньше T − 1 нельзя — причина в окне, начать — до T + 2', r && { acc: r.acc, w: r.waitWhy, b: r.blocked, w2: r.why2733 });
      check(!BASE && r && r.other && r.other.a === 'declined' && r.other.b === 'accepted' && /освободили/.test(r.other.txt), '2. приняли другое место — прежнее освобождено, не «предложено» снова', r && r.other);
      check(!BASE && r && r.lapse && r.lapse.st === 'expired' && /^Учёба не началась · /.test(r.lapse.rec), '2. не начали к сроку — место пропадает с записью', r && r.lapse);
      check(!BASE && r && r.started, '2. в месяц перед началом семестра учёба начинается', r && r.started);
      check(!BASE && r && !r.bad.length && !errors.length, '2. без NaN и ошибок', { bad: r && r.bad, errors });
      await ctx.close();
    }

    // ---------- 3. Лист ожидания ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3453, country: 'us' });
      const r = await ev(pg, () => {
        s.cash = 1e6; for (const l in lang16) path16().languages[l] = 6; const p = __prog(); if (!p) return { error: 'нет программы', why: programs16.filter(p => p.country === s.country && p.city === residenceCity() && p.level === 'bachelor').slice(0, 4).map(p => admission16(p).why), city: residenceCity() };
        apply16(p.id); const a = path16().applications.find(q => q.program === p.id);
        a.roll = Math.min(.99, a.probability + .02); __finishAdm(a);
        const wl = a.v345.wl, st = a.status, rec = s.log[0]?.title || '';
        const expect = h345('wl|' + a.id + '|' + a.submitted) < wl.pr;
        const S1 = SNAP();
        s.clock.ticks = wl.at; month345();
        const A = path16().applications.find(q => q.program === p.id);
        const out = { st: A.status, rec: s.log[0]?.title || '' };
        // Далеко от шанса — просто отказ.
        s = JSON.parse(S1); const x = path16(); const B = x.applications.find(q => q.program === p.id);
        return { st, rec, wl, expect, out, bad: __bad() };
      });
      check(!BASE && r && r.st === 'waitlist' && r.wl && r.wl.pr >= .3 && r.wl.pr <= .6 && /^Лист ожидания · /.test(r.rec), '3. «почти прошли» — лист ожидания с шансом и записью', r);
      check(!BASE && r && r.out && (r.expect ? r.out.st === 'offered' && /^Место из листа ожидания · /.test(r.out.rec) : r.out.st === 'rejected' && /^Лист ожидания не дошёл · /.test(r.out.rec)), '3. месяц ответа: исход — ровно по шансу на карточке (h2752)', r && { e: r.expect, o: r.out });
      const r2 = await ev(pg, () => {
        __born(); s.cash = 1e6; for (const l in lang16) path16().languages[l] = 6; const p = __prog(); if (!p) return 'нет программы'; apply16(p.id); const a = path16().applications.find(q => q.program === p.id);
        a.roll = Math.min(.999, a.probability + .4); __finishAdm(a); return a.status;
      });
      check(!BASE && r2 === 'rejected', '3. далеко от шанса — обычный отказ', r2);
      check(!BASE && !errors.length && r && !r.bad.length, '3. без NaN и ошибок', errors);
      await ctx.close();
    }

    // ---------- 4. Условное зачисление ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3454, country: 'uk' });
      const r = await ev(pg, () => {
        s.cash = 1e6;
        // Программа на другом языке страны с требованием выше вашего на одну ступень.
        const x = path16();
        const p = programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === 'bachelor' && p.minLanguage >= 2 && !x.native.includes(p.language) && lang16[p.language]) ||
          programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === 'bachelor' && p.minLanguage >= 2);
        if (!p) return { error: 'нет программы' };
        const keep = x.languages[p.language]; x.languages[p.language] = p.minLanguage - 1;
        const plain = admission16(p).why.slice();
        ctx345.cond++; let c; try { c = admission16(p); } finally { ctx345.cond--; }
        apply16(p.id); const a = x.applications.find(q => q.program === p.id);
        const T = a?.v345?.T;
        a.roll = 0; __finishAdm(a); acceptStudy16(a.id); a.v345.T = s.clock.ticks + 1; a.v345.end = a.v345.T + 2;
        const why = startWhy2733(a, p, 'self');
        studyStart16(a.id, 'self'); if ($('#modal').open) closeModal();
        const started = !!path16().study;
        a.v345.ready = s.clock.ticks; s.clock.ticks = a.v345.end + 1; month345();
        x.languages[p.language] = keep;
        return { plain, cond: c.cond345, why0: c.why, v: a?.v345?.cond, why, started, st: a.status, rec: s.log[0]?.text || '', T, own: x.native.includes(p.language) };
      });
      check(!BASE && r && r.plain && r.plain.length === 1 && r.cond && r.cond[0].k === 'lang' && r.why0.length === 0 && r.v && r.v[0].k === 'lang', '4. язык на ступень ниже — подать можно, условие записано в заявку', r);
      check(!BASE && r && r.why && !r.started && r.st === 'expired' && /Условие зачисления не выполнено/.test(r.rec), '4. к началу без языка — начать нельзя, место пропадает с причиной', r);
      check(!BASE && !errors.length, '4. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 5. Стипендии ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3455, country: 'fr' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const p = __prog(); if (!p) return { error: 'нет программы' };
        const q = scParts345(p), comb = scholarship16(p);
        apply16(p.id); const a = path16().applications.find(z => z.program === p.id); a.roll = 0; __finishAdm(a); acceptStudy16(a.id);
        const S0 = SNAP();
        const calls = __countRandom(() => scholarshipApply16(a.id));
        const sc = a.scholarship, roll = sc.roll;
        s = JSON.parse(S0); scholarshipApply16(path16().applications.find(z => z.program === p.id).id);
        const same = path16().applications.find(z => z.program === p.id).scholarship.roll === roll;
        // За успехи: бросок ниже шанса «за успехи».
        const A = path16().applications.find(z => z.program === p.id);
        A.scholarship.roll = 0; A.scholarship.pm = Math.max(.01, A.scholarship.pm); A.scholarship.probability = Math.max(A.scholarship.probability, .5);
        __finishSc(A);
        const kind = A.scholarship.kind345, aw = A.scholarship.status;
        A.v345.T = s.clock.ticks + 1; A.v345.end = A.v345.T + 2; studyStart16(A.id, 'self'); if ($('#modal').open) closeModal();
        const t = path16().study, rev = A.scholarship.rev345 - s.clock.ticks;
        const fee0 = tuition16(p, A);
        // Прогноз на тике продления при плохих оценках — без стипендии; месяц продления — так же.
        t.grades = 40; const T = s.clock.ticks; s.clock.ticks = A.scholarship.rev345; const feeRev = tuition16(p, A);
        month345(); const lost = A.scholarship.status, feeAfter = tuition16(p, A), rec = s.log[0]?.title || '';
        s.clock.ticks = T;
        return { q, comb, calls, same, kind, aw, rev, fee0, feeRev, feeAfter, lost, rec, full: localAmount16(p.fee, p.country), bad: __bad() };
      });
      check(!BASE && r && Math.abs(r.comb - Math.min(.9, Math.max(.05, 1 - (1 - r.q.merit) * (1 - r.q.need)))) < 1e-9, '5. шанс стипендии — оба вида одной заявкой', r && { q: r.q, c: r.comb });
      check(!BASE && r && r.calls === 0 && r.same, '5. заявка на стипендию не тратит Math.random игры, бросок тот же', r && { c: r.calls, s: r.same });
      check(!BASE && r && r.kind === 'merit' && r.aw === 'awarded' && r.rev === 12, '5. стипендия за успехи — продление через год после начала учёбы', r && { k: r.kind, a: r.aw, r: r.rev });
      check(!BASE && r && r.fee0 < r.full - .5 && Math.abs(r.feeRev - r.full) < .5 && Math.abs(r.feeAfter - r.full) < .5 && r.lost === 'lost' && /^Стипендия не продлена · /.test(r.rec), '5. оценки ниже порога: на тике продления прогноз и месяц — полная цена, запись', r && { f0: r.fee0, fr: r.feeRev, fa: r.feeAfter, full: r.full, l: r.lost, rec: r.rec });
      check(!BASE && r && !r.bad.length && !errors.length, '5. без NaN и ошибок', { bad: r && r.bad, errors });
      await ctx.close();
    }

    // ---------- 6. Заочно и часы ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3456, country: 'ru' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const p = __prog(); if (!p) return { error: 'нет программы', why: programs16.filter(p => p.country === s.country && p.city === residenceCity() && p.level === 'bachelor').slice(0, 4).map(p => admission16(p).why) };
        apply16(p.id); const a = path16().applications.find(z => z.program === p.id); a.roll = 0; __finishAdm(a); acceptStudy16(a.id);
        a.v345.T = s.clock.ticks + 1; a.v345.end = a.v345.T + 2;
        openDecision24('study', a.id);
        const labels = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
        const has = labels.some(l => l.startsWith('Учиться заочно'));
        if ($('#modal').open) closeModal();
        draft345.part[a.id] = true;
        const half = studyHours276(p, true), full = studyHours276(p);
        studyStart16(a.id, 'self'); if ($('#modal').open) closeModal();
        const t = path16().study, q = schedule23();
        return { has, labels: labels.slice(0, 12), part: !!t?.partTime276, half, full, week: q.study, rec: s.log.find(e => e.title === 'Учёба началась')?.text || '' };
      });
      check(!BASE && r && r.has, '6. в окне принятого места — «Учиться заочно»', r);
      check(!BASE && r && r.part && /заочная/.test(r.rec), '6. учёба началась заочно (partTime276), в записи', r && { p: r.part, rec: r.rec });
      check(!BASE && r && r.full === 32 && r.half === 16 && r.week >= 16 && r.week < 19, '6. часы одним числом: карточка и неделя — 32 ч, заочно 16 (в неделе — плюс дорога)', r && { f: r.full, h: r.half, w: r.week });
      check(!BASE && !errors.length, '6. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 7. Карточка программы, отрисовка не пишет ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3457, country: 'de' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const p = __prog(); const v = programs16.find(q => q.country === s.country && q.level === 'vocational');
        const S0 = SNAP();
        programDetails16(p.id); const t1 = $('#modal').textContent; closeModal();
        programDetails16(v.id); const t2 = $('#modal').textContent; closeModal();
        apply16(p.id); render(); const S1 = SNAP();
        const A = path16().applications.find(q => q.program === p.id);
        programDetails16(p.id); if ($('#modal').open) closeModal();
        decisionItems24(); requestCard58(A, 'study'); render();
        const S2 = SNAP(), same = S2 === S1;
        if (!same) { const a = JSON.parse(S1), b = JSON.parse(S2), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); window.__df = out; }
        return { df: window.__df, start: /Начало/.test(t1), college: /Ausbildung/.test(t2), same, bad: __bad(), w: S0 === S0 };
      });
      check(!BASE && r && r.start && r.college, '7. карточка программы: «Начало» и у колледжа — Ausbildung', r);
      check(!BASE && r && r.same && !r.bad.length, '7. отрисовка и окна ничего не пишут, NaN нет', r);
      check(!BASE && !errors.length, '7. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 8. Иностранец: запас на визу и переезд, перенос на следующий набор, 17 лет ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3458, country: 'ru' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const x = path16();
        const p = programs16.find(q => q.country === 'de' && q.level === 'bachelor' && !admission16(q).why.length);
        if (!p) return { error: 'нет программы' };
        const t0 = s.clock.ticks; apply16(p.id); const a = x.applications.find(q => q.program === p.id);
        const lead = a.v345.T - t0, need = leadFor345(p);
        a.roll = 0; __finishAdm(a); acceptStudy16(a.id);
        // Виза подана — к концу срока место переносят, а не теряют.
        x.permitApplications.push({ id: 'perm-t345', kind: 'study', source: a.id, country: 'de', status: 'submitted', probability: 1, roll: 0, started: s.clock.ticks });
        const T0 = a.v345.T; s.clock.ticks = a.v345.end + 1; month345();
        const post = { st: a.status, n: a.v345.post, T: a.v345.T - T0, rec: s.log[0]?.title || '' };
        // Ничего не идёт — место пропадает.
        x.permitApplications = []; s.clock.ticks = a.v345.end + 1; month345();
        const gone = { st: a.status, rec: s.log[0]?.title || '' };
        // Своя страна: готовы только сейчас — ещё месяц, потом место пропадает.
        const q = __prog(); apply16(q.id); const b = x.applications.find(z => z.program === q.id); b.roll = 0; __finishAdm(b); acceptStudy16(b.id);
        s.clock.ticks = b.v345.end + 1; delete b.v345.ready; b.v345.ready = undefined;
        const save0 = b.v345.ready; b.v345.ready = null; delete b.v345.ready;
        // «Готовность» впервые — в этом месяце.
        month345(); const hold = b.status; s.clock.ticks++; month345(); const after = b.status;
        return { lead, need, post, gone, hold, after, bad: __bad() };
      });
      check(!BASE && r && r.lead >= 7 && r.need >= 7, '8. иностранцу набор — с запасом на визу (3 мес.) и переезд', r && { l: r.lead, n: r.need });
      check(!BASE && r && r.post && r.post.st === 'accepted' && r.post.n === 1 && r.post.T >= 1 && /^Учёба — со следующего набора · /.test(r.post.rec), '8. виза ещё идёт к концу срока — место на следующий набор, с записью', r && r.post);
      check(!BASE && r && r.gone && r.gone.st === 'expired' && /^Учёба не началась · /.test(r.gone.rec), '8. ничего не идёт — место пропадает', r && r.gone);
      check(!BASE && r && r.hold === 'accepted' && r.after === 'expired', '8. готовы только в этом месяце — ещё месяц, чтобы начать', r && { h: r.hold, a: r.after });
      const r17 = await ev(pg, () => {
        __born('ru', '17'); s.cash = 1e6; s.age = 17;
        const p = programs16.find(q => q.country === 'de' && q.level === 'bachelor' && !admission16(q).why.length);
        if (!p) return { error: 'нет программы', w: programs16.filter(q => q.country === 'de' && q.level === 'bachelor').slice(0, 3).map(q => admission16(q).why) };
        const n = needs345(p), t0 = s.clock.ticks; apply16(p.id); const a = path16().applications.find(q => q.program === p.id);
        const lead = a && a.v345.T - t0; a.roll = 0; __finishAdm(a); acceptStudy16(a.id); s.clock.ticks = a.v345.end + 1; month345();
        return { to18: n.to18, lead, age: s.age, st: a.status, post: a.v345.post };
      });
      check(!BASE && r17 && r17.to18 > 0 && r17.lead >= r17.to18 + 3 + 1 + 1 && r17.st === 'accepted' && r17.post === 1, '8. 17 лет: набор — после 18 лет, визы и переезда; пока ждёт 18 — место переносят', r17);
      check(!BASE && r && !r.bad.length && !errors.length, '8. без NaN и ошибок', { bad: r && r.bad, errors });
      await ctx.close();
    }

    // ---------- 9. Заочно — только гражданину или не по учебной визе; условие о дипломе — с направлением ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3459, country: 'ru' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const x = path16();
        const p = programs16.find(q => q.country === 'de' && q.level === 'bachelor' && !admission16(q).why.length);
        apply16(p.id); const a = x.applications.find(q => q.program === p.id); a.roll = 0; __finishAdm(a); acceptStudy16(a.id);
        x.permits.push({ country: 'de', basis: 'study', source: a.id, work: true, study: true, workHours: 20, expires: s.clock.ticks + 48 });
        const visa = partOk345(a), workVisa = permission16('de', 'work');
        x.permits.push({ country: 'de', basis: 'work', work: true, study: true, expires: null });
        const work = partOk345(a);
        // Условие «диплом бакалавра»: идёт бакалавриат за 2 мес. до конца.
        const ba = programs16.find(q => q.country === s.country && q.city === residenceCity() && q.level === 'bachelor' && !admission16(q).why.length);
        const mOther = programs16.find(q => q.country === s.country && q.level === 'master' && q.field !== ba.field && !fields16[ba.field].related.includes(q.field));
        const mSame = programs16.find(q => q.country === s.country && q.level === 'master' && q.field === ba.field && (q.track45 == null));
        x.study = { id: 'study-t345', application: 'none', program: ba.id, progress: ba.months - 2, payer: 'self', status: 'active', research: 0, grades: 70, badTerms: 0 };
        const cOther = mOther ? condOf345(mOther, admission16(mOther).why) : 'нет',
          cSame = mSame ? condOf345(mSame, admission16(mSame).why) : 'нет';
        x.study = null;
        return { visa, workVisa, work, cOther, cSame, why: mSame && admission16(mSame).why };
      });
      check(!BASE && r && r.workVisa === true && r.visa && /визе/.test(r.visa) && r.work === '', '9. «Учиться заочно»: по учебной визе нельзя (хотя подработка разрешена), по рабочему разрешению — можно', r);
      check(!BASE && r && r.cOther === null && Array.isArray(r.cSame) && r.cSame[0].k === 'dip', '9. условное зачисление в магистратуру — только если диплом идущего бакалавриата её открывает', r);
      check(!BASE && !errors.length, '9. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 10. Стипендия: кредит, нужда, экран; принять новое — старое место не трогать ----------
    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { seed: 34510, country: 'fr' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const x = path16(); const p = __prog();
        apply16(p.id); const A = x.applications.find(z => z.program === p.id); A.roll = 0; __finishAdm(A); acceptStudy16(A.id);
        scholarshipApply16(A.id); A.scholarship.roll = 0; A.scholarship.pm = Math.max(.01, A.scholarship.pm); A.scholarship.probability = Math.max(.5, A.scholarship.probability); __finishSc(A);
        A.v345.T = s.clock.ticks + 1; A.v345.end = A.v345.T + 2; studyStart16(A.id, 'loan'); if ($('#modal').open) closeModal();
        const t = x.study, loan = s.debts.find(d => d.pathStudy && d.studyId === t?.id);
        const b0 = loan?.balance; t.grades = 40; t.progress = 6; s.clock.ticks = A.scholarship.rev345; month345();
        const b1 = loan?.balance, rec = s.log[0]?.text || '', cov = A.scholarship.coverage;
        const screen = { lost: status16.lost, dec: status16.declined, st: scholarState2733(A) };
        // Нужда: «низкое» детство, но высокая зарплата сейчас — нужды нет; на обеспечении бедных родителей — есть.
        s.background = 'low'; s.housing.mode = 'own'; s.job = { salary: c().cost * 5, title: 'x', professionId: 'cook16', workplace: { country: s.country, city: residenceCity() } };
        const rich = needBg345();
        s.background = 'high'; s.job = null; s.cash = 0; for (const q of parents17()) { q.finance17 = { ...(q.finance17 || {}), incomeRatio: .2 }; q.privateCash = 0; } s.housing.mode = 'parents';
        const poor = needBg345();
        return { b0, b1, rec, cov, screen, rich, poor, bad: __bad() };
      });
      check(!BASE && r && r.b0 >= 0 && r.b1 > r.b0 && /добавлен к нему/.test(r.rec), '10. стипендию не продлили при кредите на всю учёбу — остаток добавлен к кредиту, запись честная', r);
      check(!BASE && r && r.screen.lost && r.screen.dec && /не продлили/.test(r.screen.st), '10. статусы «не продлили» и «вы отказались» — словами', r && r.screen);
      check(!BASE && r && r.rich === 0 && r.poor === .15, '10. стипендия по нужде — по нынешним деньгам: богатый сейчас — без нужды, на обеспечении бедных родителей — нужда', r && { rich: r.rich, poor: r.poor });
      const r2 = await ev(pg, () => {
        __born(); s.cash = 1e6; const x = path16(); const p = __prog(), q = __prog('bachelor', z => z.id !== p.id);
        apply16(p.id); const A = x.applications.find(z => z.program === p.id); A.roll = 0; __finishAdm(A); acceptStudy16(A.id);
        delete A.v345; // заявка прежней сборки
        apply16(q.id); const B = x.applications.find(z => z.program === q.id); B.roll = 0; __finishAdm(B); acceptStudy16(B.id);
        return { a: A.status, b: B.status };
      });
      check(!BASE && r2 && r2.a === 'offered' && r2.b === 'accepted', '10. принять новое место — прежнее место старой заявки снова «предложено», как было', r2);
      check(!BASE && r && !r.bad.length && !errors.length, '10. без NaN и ошибок', { bad: r && r.bad, errors });
      await ctx.close();
    }

    // ---------- 11. Карточки: окончание от сезона, заочные цена и часы, черновик по жизни, «Начало» старой заявки ----------
    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { seed: 34511, country: 'ru' });
      const r = await ev(pg, () => {
        s.cash = 1e6; const x = path16(); const p = __prog();
        apply16(p.id); const a = x.applications.find(z => z.program === p.id); a.roll = 0; __finishAdm(a); acceptStudy16(a.id);
        const T = a.v345.T, load = studyLoad273(p);
        const c0 = offerBuild2733(a, p, { title: 'x', opts: [] }, null);
        const end0 = c0.rows.find(q => q.label === 'Получите')?.note || '';
        const want0 = md345(Math.max(T, s.clock.ticks) + load.months, monthOf273);
        dpart345()[a.id] = true;
        const c1 = offerBuild2733(a, p, { title: 'x', opts: [] }, null);
        const price = c1.rows.find(q => q.label === 'Цена'), fee = tuition16(p, a);
        const half = price && price.value.startsWith(money(fee / 2)) && /16 ч/.test(price.note || '');
        const end1 = c1.rows.find(q => q.label === 'Получите')?.note || '';
        const want1 = md345(Math.max(T, s.clock.ticks) + load.months * 2, monthOf273);
        // Другая жизнь — черновик пуст.
        const sid = s.saveId; s.saveId = 'other345'; const other = !!dpart345()[a.id]; s.saveId = sid;
        // Старая поданная заявка — без строки «Начало».
        const q = __prog('bachelor', z => z.id !== p.id); apply16(q.id); const b = x.applications.find(z => z.program === q.id); delete b.v345;
        const cb = programBuild273(q, { title: 'x' });
        const oldRow = cb.rows.some(z => z.label === 'Начало');
        const data = adm345Country.de.vt + adm345Country.nl.vt + adm345Country.pl.vt;
        return { end0, want0, end1, want1, half, price, other, oldRow, noPay: !/зарплат/.test(data) };
      });
      check(!BASE && r && r.end0.includes(r.want0) && r.end1.includes(r.want1) && /заочно/.test(r.end1), '11. «окончание не раньше» — от начала сезона, заочно — вдвое дольше', r);
      check(!BASE && r && r.half, '11. заочно в окне места: цена в месяц и часы — вдвое меньше', r && r.price);
      check(!BASE && r && r.other === false, '11. черновик «заочно» — только для открытой жизни', r);
      check(!BASE && r && r.oldRow === false, '11. у старой поданной заявки — без даты сезона', r);
      check(!BASE && r && r.noPay, '11. колледжи — без обещания зарплаты ученика', r);
      check(!BASE && !errors.length, '11. без ошибок', errors);
      await ctx.close();
    }
  } finally {
    await browser.close();
    console.log(`\n${pass} ok, ${fail} FAIL`);
    process.exit(fail ? 1 : 0);
  }
})();
