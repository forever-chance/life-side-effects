// Проверки сборки 520 «Цена ухода за родителями для героя» (care520-data.js, care520.js, care520-win.js).
//   node tools/verify520_care.js            — с индексом цен 294
//   INF=off node tools/verify520_care.js    — без индекса
//   BASE=1 — index.html без care520*.js: проверки нового поведения падают.
// Детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок, офлайн-список, кэш, director, text_audit, order_check, таблица стран на весь реестр.
//  1. Без window.__care520On под webdriver — s побайтово как без файлов 520 (уход «сам», партнёр, работа, 8 месяцев).
//  2. Отпуск по уходу по закону (Япония): кнопки, просьба, ответ, z.leave с care520; строка пособия, monthlyBudget;
//     прогноз = факт через весь отпуск; запись «Отпуск по уходу» и конец отпуска.
//  3. Право ниже закона: США в небольшой организации — по договорённости (шанс = отпуск 302); Китай — особого отпуска нет.
//  4. Стресс ухода: слагаемое настроения, строка «Уход за родными» в «Почему настроение такое» (сумма = moodBase27545).
//  5. Партнёр: напряжение с причиной care520, предел за год; сцена «Ты всё время там» — варианты с шансом, итог.
//  6. Выгорание 281.1: работа и уход вместе — месяц перегрузки.
//  7. Отрисовка не пишет в s, NaN нет, Math.random в окнах не тратится.
//  8. 520 по проверке: срочный договор кончается посреди отпуска по уходу — прогноз = факт (в месяц конца пособия нет);
//     подпись «отпуск по уходу» в строке работы и причине серых кнопок; США в небольшой организации — правдивое «есть,
//     но вам не положен»; Австралия (по договорённости, с оплатой) — подсказка называет оплату.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO520 = INDEX0.replace(/<script src="care520(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO520 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'jp', seed = 520, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__care520On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    // Взрослая героиня с работой; мама 90 лет с плохим здоровьем живёт рядом, уход «сам».
    window.__adult = (age = 40) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__mom = () => {
      let m = s.people.find(p => p.role === 'Мать' && p.alive);
      if (!m) m = __person('Мать', 70, 90, 'f');
      m.age = 90; m.alive = true; m.country = s.country; m.city18 = residenceCity(); m.bond = 70; if (m.inner) { m.inner.trust = 70; m.inner.affection = 70; }
      m.bio27 = m.bio27 || {}; m.bio27.health = 30;
      updateAging58(m);
      const a = m.aging58; a.care = { mode: 'self', helper: null, hours: Math.max(8, a.need), fee: 0, country: m.country, city: m.city18, status: 'active', until: s.clock.ticks + 600, lastPaid: -1 };
      return m;
    };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 2; P.cohabit = true; P.inner.trust = o.trust ?? 70; P.inner.strain = o.strain ?? 10; return P; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', noTry: !!z.noTry351 })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без care520*.js' : 'код: care520*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('care520-data.js'), j = order.indexOf('care520.js'), f16 = order.indexOf('fixes516.js'), f90 = order.indexOf('fixes27590-data.js'), h302 = order.indexOf('hours302.js');
      check(BASE || d > f16 && d > h302 && j === d + 1 && f90 > j, '0. care520-data.js и care520.js — после fixes516.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const w = order.indexOf('care520-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || w > 0 && w < g, '0. care520-win.js — до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['care520.js', 'care520-data.js', 'care520-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 382) && +(/name:'(\d+)'/.exec(D('launch414-data.js')) || [])[1] >= 520 && /\['520',/.test(D('ui453-data.js')), '0. кэш 317.382, build414 520, строка «Что нового»');
      const dd = D('director277-data.js');
      check(BASE || /pendingClass277\.care520='answer'/.test(dd) && /fn:'care520'/.test(dd) && /'Отпуск по уходу'/.test(dd) && V.dv(INDEX0, 382), '0. director277-data.js: окно 520 — ответ, записи care520, ответ об отпуске — обязательный; ?v= поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'care520-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'care520-data\.js'/.test(ta), '0. care520-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /care520:\s*(52\d|5[3-9]\d)/.test(D('tools/order_check.js')), '0. order_check: LATE.care520');
      const src = BASE ? '' : D('care520.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('care520-data.js')) && !/^(let|var)\s/m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /delete F\.care520/.test(src), '0. продолжение 274 снимает s.care520');
      check(BASE || /Цена ухода за родителями/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-520.txt')), '0. CLAUDE.md, CHANGES-520.txt');
      if (!BASE) {
        const known = (/const known = \[([^\]]+)\]/.exec(D('countries-registry.js')) || [])[1].match(/'([a-z]{2})'/g).map(x => x.slice(1, 3));
        const data = D('care520-data.js');
        const miss = known.filter(cc => !new RegExp('\\n ' + cc + ':\\{r:\'(law|req|none)\',m:[\\d.]+,pay:[\\d.]+[^\\n]*c:\'[ABC]\'').test(data));
        check(!miss.length, '0. таблица care520Country — строка на каждую страну реестра (право, месяцы, оплата, уверенность)', miss);
      } else check(false, '0. таблица care520Country');
    }

    // ---------- 1. Без флага — побайтово как без файлов ----------
    if (want(1)) {
      const run = async (index) => {
        const { pg, ctx, errors } = await page(browser, { seed: 5201, on: false, index, country: 'jp' });
        const r = await ev(pg, () => {
          window.gate276 = () => true;
          __adult(42); __mom(); __partner();
          for (let i = 0; i < 8; i++) __month();
          s.savedAt = null; return SNAP();
        });
        await ctx.close();
        return { r, errors };
      };
      const A = await run(INDEX0), B = await run(NO520);
      check(!BASE && typeof A.r === 'string' && A.r === B.r, '1. без window.__care520On s побайтово как без файлов 520', typeof A.r === 'string' && typeof B.r === 'string' ? [A.r.length, B.r.length] : [A.r, B.r]);
      check(!A.errors.length, '1. без ошибок страницы', A.errors);
    }

    // ---------- 2. Отпуск по уходу по закону: Япония ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5202, country: 'jp' });
      const r = await ev(pg, () => {
        const out = {}; __noAuto(); window.gate276 = () => true;
        __adult(42); const m = __mom(); s.job.company18 = undefined; company18(); s.job.company18.months = 30; s.job.company18.size = 'large';
        __month();
        out.who = careWho520().map(p => p.id); out.mom = m.id;
        const hw = __cap(() => hoursWin302(), /Рабочая неделя/);
        out.hwBtn = hw && hw.o.find(o => o.label === 'Отпуск по уходу за родными');
        const cap = __cap(() => careLeaveMenu520(), /Отпуск по уходу/);
        out.opts = cap && cap.o.map(o => o.label);
        out.hint = cap && (cap.o.find(o => /^Оформить · 3/.test(o.label)) || {}).hint;
        const sal = s.job.salary; out.want = Math.round(.67 * sal / 12);
        out.ok = ask520(3);
        out.ask = JSON.parse(JSON.stringify(s.hours302.ask));
        out.T = s.clock.ticks;
        out.line1 = (at27514(1, lines27514).inc || []).filter(x => x.id === 'care520').map(x => Math.round(x.v));
        out.mb = monthlyBudget().care520;
        s.cash = c().cost * 8;
        const F = forecast27514(5), fact = [], ben = [];
        out.notes = F.map(f => (f.notes || []).join(','));
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 5; k++) { __month(); fact.push(s.cash); ben.push(s.hours302?.leave?.care520?.paid || 0); } } finally { Math.random = rand; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.ben = ben;
        out.rec = (__log(/^Отпуск по уходу$/) || {}).text || null;
        out.end = (__log(/^Отпуск по уходу закончился$/) || {}).text || null;
        out.leave = s.hours302.leave;
        out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.who && r.who.includes(r.mom), '2. кому нужен уход — мама', r && r.who);
      check(!BASE && r && r.hwBtn, '2. в «Рабочей неделе» — кнопка «Отпуск по уходу за родными»', r && r.hwBtn);
      check(!BASE && r && r.opts && r.opts.includes('Оформить · 3 мес.') && r.opts.includes('Отпуск за свой счёт') && r.opts.includes('Меньше часов на работе'), '2. окно: «Оформить · 1–3 мес.», отпуск за свой счёт, меньше часов', r && r.opts);
      check(!BASE && r && r.ok === true && r.ask && r.ask.care520 && r.ask.p === 1 && r.ask.out === 'yes' && r.ask.n === 3 && r.ask.care520.amt === r.want, '2. просьба: по закону шанс 1, пособие 67% зарплаты', r && r.ask);
      check(!BASE && r && r.hint && r.hint.includes(String(r.want).slice(0, 2)), '2. подсказка кнопки называет пособие', r && r.hint);
      check(!BASE && r && r.line1 && r.line1[0] === r.want && r.mb === r.want, '2. строка «Пособие по уходу за родными» и monthlyBudget — одна сумма с месяца ответа', r && { line: r.line1, mb: r.mb, want: r.want });
      check(!BASE && r && r.F && r.F.every((x, i) => Math.abs(x - r.fact[i]) <= 2), '2. прогноз = факт на 5 месяцев (отпуск 3 месяца)', r && { F: r.F, fact: r.fact, ben: r.ben });
      check(!BASE && r && r.ben && Math.abs(r.ben[2] - 3 * r.want) <= 3, '2. пособие пришло за три месяца отпуска', r && { ben: r.ben, want: r.want });
      check(!BASE && r && r.notes && r.notes.some(n => /отпуск по уходу/.test(n)), '2. пометка прогноза «отпуск по уходу»', r && r.notes);
      check(!BASE && r && r.rec && /пособие/.test(r.rec) && r.end, '2. записи «Отпуск по уходу» и «Отпуск по уходу закончился»', r && [r.rec, r.end]);
      check(r && Array.isArray(r.bad) && !r.bad.length && !errors.length, '2. NaN нет, ошибок нет', [r && r.bad, errors]);
      await ctx.close();
    }

    // ---------- 3. США: небольшая организация; Китай ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5203, country: 'us' });
      const r = await ev(pg, () => {
        const out = {}; window.gate276 = () => true;
        __adult(42); __mom(); s.job.company18 = undefined; company18(); s.job.company18.months = 30; s.job.company18.size = 'small';
        __month();
        const R = right520(); out.R = { r: R.r, pay: R.pay, why: R.why };
        const cap = __cap(() => careLeaveMenu520(), /Отпуск по уходу/);
        out.opts = cap && cap.o.map(o => o.label + '|' + o.hint + '|' + o.noTry);
        out.p302 = odds302('leave', 0).p; out.sub = cap && cap.x;
        s.country = 'cn'; out.cn = right520().r;
        const cap2 = __cap(() => careLeaveMenu520(), /Отпуск по уходу/);
        out.cnOpts = cap2 && cap2.o.map(o => o.label);
        s.country = 'us';
        return out;
      });
      check(!BASE && r && r.R && r.R.r === 'req' && r.R.pay === 0 && /небольш/.test(r.R.why), '3. США, небольшая организация — права по закону нет, по договорённости', r && r.R);
      check(!BASE && r && r.opts && r.opts.some(x => /^Попросить · 3 мес\.\|шанс /.test(x) && /\|true$/.test(x)), '3. «Попросить · N мес.» с шансом, без пробы 351', r && r.opts);
      check(!BASE && r && r.opts && r.opts.some(x => x.includes(Math.round(r.p302 * 100) + '%')), '3. шанс на кнопке = шанс отпуска 302', r && [r.opts, r.p302]);
      check(!BASE && r && /есть, но вам он не положен/.test(r.sub || '') && /небольш/.test(r.sub || ''), '3. США, небольшая организация: «отпуск по закону есть, но вам он не положен» (а не «отпуска нет»)', r && r.sub);
      check(!BASE && r && r.cn === 'none' && r.cnOpts && !r.cnOpts.some(l => /^(Оформить|Попросить) · /.test(l)) && r.cnOpts.includes('Отпуск за свой счёт'), '3. Китай — особого отпуска нет: только отпуск за свой счёт и меньше часов', r && r.cnOpts);
      check(!errors.length, '3. ошибок нет', errors);
      await ctx.close();
    }

    // ---------- 4. Настроение ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5204, country: 'de' });
      const r = await ev(pg, () => {
        const out = {}; window.gate276 = () => true;
        __adult(45); const m = __mom();
        for (let i = 0; i < 3; i++) __month();
        m.aging58.care.hours = 12; out.h = elderSelfHours58();
        out.part = moodPart520();
        const R = moodParts351(); out.T = R.T; out.base = moodBase27545();
        out.row = (R.rows || []).find(x => x.k === 'care520'); out.sum = (R.rows || []).reduce((n, x) => n + x.v, 0);
        m.aging58.care.hours = 5; out.part5 = moodPart520();
        m.aging58.care = null; out.part0 = moodPart520();
        return out;
      });
      check(!BASE && r && r.h >= 10 && r.part === -2 && r.part5 === -1 && r.part0 === 0, '4. стресс ухода «сам»: от 10 ч −2, от 4 ч −1, без ухода 0', r);
      check(!BASE && r && r.row && r.row.label === 'Уход за родными' && Math.abs(r.sum - r.base) < 1e-6 && Math.abs(r.T - r.base) < 1e-6, '4. строка «Уход за родными», сумма = moodBase27545', r);
      check(!errors.length, '4. ошибок нет', errors);
      await ctx.close();
    }

    // ---------- 5. Партнёр и сцена ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5205, country: 'fr' });
      const r = await ev(pg, () => {
        const out = {}; window.gate276 = () => true;
        __adult(44); const m = __mom(); const P = __partner({ strain: 18 });
        const s0 = P.inner.strain, st = [];
        let q = null;
        for (let i = 0; i < 24; i++) { __month(true); st.push(P.inner.strain); q = q || s.pending.find(x => x.type === 'care520'); s.pending = s.pending.filter(x => x.type === 'care520'); if (q) break; }
        out.s0 = s0; out.st = st; out.ps = JSON.parse(JSON.stringify(s.care520.ps));
        out.why = (P.why27547 || []).filter(x => x[1] === 'care520').length;
        out.q = q && { n: q.n, m: q.m };
        out.order = order27547.includes('care520');
        if (q) {
          s.pending = [q];
          const done = __rand();
          const cap = __cap(() => resolvePending(), /Ты всё время там/);
          out.rand = done();
          out.cap = cap && { t: cap.t, o: cap.o.map(o => o.label + '|' + o.hint + '|' + o.noTry) };
          s.pending = [q]; resolvePending();
          const before = P.inner.strain;
          const b = [...document.querySelectorAll('#modal .options button')].find(x => /Поговорить/.test(x.textContent));
          if (b) b.click();
          out.after = P.inner.strain - before;
          out.rec = (__log(/^(Поговорили об уходе|Разговор об уходе) · /) || {}).title || null;
          if ($('#modal').open) closeModal();
        }
        return out;
      });
      check(!BASE && r && r.why > 0 && r.ps && r.ps.length >= 2 && r.ps.length * 2 <= 8, '5. напряжение партнёра растёт с причиной care520, не больше предела за год', r && { st: r.st, ps: r.ps, why: r.why });
      check(!BASE && r && r.order, '5. причина care520 — в order27547');
      check(!BASE && r && r.q && r.cap && /Ты всё время там/.test(r.cap.t) && r.cap.o.some(x => /^Поговорить: поделить дни\|.*договоритесь — \d+%\|true$/.test(x)) && r.cap.o.length === 4, '5. сцена «Ты всё время там»: четыре варианта, шанс на кнопке', r && r.cap);
      check(!BASE && r && r.rand === 0, '5. окно не тратит Math.random', r && r.rand);
      check(!BASE && r && r.rec && r.after !== 0, '5. итог разговора — запись и напряжение', r && [r.rec, r.after]);
      check(!errors.length, '5. ошибок нет', errors);
      await ctx.close();
    }

    // ---------- 6. Выгорание ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5206, country: 'de' });
      const r = await ev(pg, () => {
        const out = {}; window.gate276 = () => true;
        __adult(45); const m = __mom(); __month();
        m.aging58.care.hours = 12; s.workHours = 40;
        out.a = overNow2811();
        m.aging58.care.hours = 4; out.b = overNow2811();
        return out;
      });
      check(!BASE && r && r.a === true && r.b === false, '6. работа 40 ч и уход 12 ч — перегрузка для выгорания; уход 4 ч — нет', r);
      check(!errors.length, '6. ошибок нет', errors);
      await ctx.close();
    }

    // ---------- 7. Отрисовка не пишет ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5207, country: 'jp' });
      const r = await ev(pg, () => {
        window.gate276 = () => true;
        __adult(42); __mom(); __partner(); __month();
        const A = SNAP(); const done = __rand();
        render(); careLeaveMenu520(); if ($('#modal').open) closeModal(); hoursWin302(); if ($('#modal').open) closeModal(); moodParts351(); monthlyBudget(); forecast27514(6);
        const n = done();
        s.clock.choiceActive = undefined;
        return { same: SNAP() === A, n, bad: __bad() };
      });
      check(!BASE && r && r.same, '7. отрисовка, окна и прогноз не пишут в s', r);
      check(r && r.n === 0, '7. Math.random не тратится', r && r.n);
      check(r && Array.isArray(r.bad) && !r.bad.length && !errors.length, '7. NaN нет, ошибок нет', [r && r.bad, errors]);
      await ctx.close();
    }

    // ---------- 8. Срочный договор кончается посреди отпуска; подписи; Австралия ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5208, country: 'jp' });
      const r = await ev(pg, () => {
        const out = {}; __noAuto(); window.gate276 = () => true;
        __adult(42); __mom(); s.job.company18 = undefined; company18(); s.job.company18.months = 30; s.job.company18.size = 'large';
        __month();
        const T0 = s.clock.ticks;
        s.job.contract45 = { type: 'fixed', started: T0 - 24, until: T0 + 2, d305: T0 + 2 };
        out.ok = ask520(3);
        out.want = s.hours302.ask.care520.amt;
        s.cash = c().cost * 8;
        const F = forecast27514(5), fact = [], ben = [];
        const rand = Math.random; Math.random = __calm(rand);
        try {
          for (let k = 0; k < 5; k++) {
            __month(); fact.push(s.cash); ben.push(s.hours302?.leave?.care520?.paid ?? null);
            if (k === 0) { out.jh = typeof jobHours27516 === 'function' ? jobHours27516() : ''; out.why = why302('hours', 20); }
          }
        } finally { Math.random = rand; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.ben = ben; out.job = !!s.job;
        out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.ok === true && r.F && r.F.every((x, i) => Math.abs(x - r.fact[i]) <= 2) && r.ben[0] === r.want && (r.ben[1] == null || r.ben[1] === r.want), '8. срочный договор кончается на втором месяце трёхмесячного отпуска: прогноз = факт (пособие только за первый месяц)', r && { F: r.F, fact: r.fact, ben: r.ben, want: r.want });
      check(!BASE && r && r.job === false, '8. работа кончилась вместе с договором', r && r.job);
      check(!BASE && r && /^отпуск по уходу/.test(r.jh || '') && /^Вы в отпуске по уходу/.test(r.why || ''), '8. строка работы и причина серых кнопок — «отпуск по уходу», а не «за свой счёт»', r && [r.jh, r.why]);
      check(r && Array.isArray(r.bad) && !r.bad.length && !errors.length, '8. NaN нет, ошибок нет', [r && r.bad, errors]);
      await ctx.close();
      const A = await page(browser, { seed: 5209, country: 'au' });
      const q = await ev(A.pg, () => {
        const out = {}; window.gate276 = () => true;
        __adult(42); __mom(); s.job.company18 = undefined; company18(); s.job.company18.months = 30; s.job.company18.size = 'large';
        __month();
        const R = right520(); out.R = { r: R.r, pay: R.pay };
        const cap = __cap(() => careLeaveMenu520(), /Отпуск по уходу/);
        out.hint = cap && (cap.o.find(o => /^Попросить · /.test(o.label)) || {}).hint;
        return out;
      });
      check(!BASE && q && q.R && q.R.r === 'req' && q.R.pay > 0 && /пособие/.test(q.hint || '') && !/без зарплаты/.test(q.hint || ''), '8. Австралия: по договорённости с частью оплаты — подсказка называет пособие', q);
      check(!A.errors.length, '8. ошибок нет (au)', A.errors);
      await A.ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
