// Проверки сборки 538 «Прогноз = факт: поездка по приглашению и приговор» (fixes538-data.js, fixes538.js).
//   node tools/verify538_forecast.js            — с индексом цен 294
//   INF=off node tools/verify538_forecast.js    — без индекса
//   BASE=1 — index.html без файлов 538: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, «Что нового», order_check, text_audit, без Math.random и верхних let/var.
//  1. Без window.__fix538On — s побайтово как без файлов 538 (приглашение, поездка с партнёром, суд 513, прогноз каждый месяц).
//  2. Приглашение в поездку, на которое к сроку отвечает сам герой (382): «каждый за себя» — прогноз на полгода = факт,
//     пометка в месяц отъезда; «за счёт приглашающего» — тоже.
//  3. Своя поездка с партнёром без дохода: его кошелёк к отъезду тает (partnerIncome54 до поездки) — месяц поездку
//     отменяет, прогноз тоже; «попросить оплатить» — прогноз = факт.
//  4. 513: срок, дети уходят ко второму родителю — прогноз на 4 месяца = факт (алименты, быт без детей), пометка.
//  5. 513: окно обвинения у шлюза — суд позже; прогноз на 4 месяца = факт (и с детьми).
//  6. Прогноз и monthlyBudget не пишут в s (поездка по приглашению, суд с детьми).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes538(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
const ALL = (() => { const fl = new Set(); for (const m of INDEX0.match(/src="[^"?]+\.js/g) || []) { try { for (const x of D(m.slice(5)).match(/window\.__[a-zA-Z0-9]+On\b/g) || []) fl.add(x.slice(7)); } catch (e) {} } for (const x of ['__learn403On', '__ui453On', '__fix538On']) fl.delete(x); return [...fl]; })();
const TRIP = ['__fix420On', '__fix421On', '__money411On', '__char382On', '__fix532On', '__fix388On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const same = (r, tol = .002) => !!(r && Array.isArray(r.F) && Array.isArray(r.fact) && r.F.length && r.F.length === r.fact.length && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, Math.abs(r.fact[i]) * tol)));

async function page(browser, { country = 'es', seed = 538, gender = 'f', on = true, index = INDEX, flags = [], startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix538On = 1; window.__auto325Lvl = 'much'; }, [on, flags]);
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
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  // Зерно, «Родиться» и остановка часов — одним вызовом (как 478, 507, 508, 531).
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    try { thought277.auto.base = 0; } catch (e) {}
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = held => { const g = s.director277?.g; if (g) { g.mi = 0; g.calm = -1; if (!held) { g.w = 9; g.imp = []; g.held = []; } } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    // Месяц: окна закрываются (на них «ответили»); held — отложенные шлюза остаются (раздел 5).
    window.__month = held => { __close(); s.clock.running = false; s.illness = null; __room(held); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; for (const p of s.people) p.age += d; };
    // Взрослый с работой и съёмным жильём (как 27577).
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5)); s.job.tenure = 24;
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * (o.cashK ?? 6);
      s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 60; co.finance = 70; co.manager = 60; co.size = 'medium'; co.budget = 1e9;
      if (s.character43) s.character43.ids = [];
    };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__partner = () => { const P = __person('Партнер', 80, s.age, 'm'); P.cohabit = true; P.privateCash = c().cost * 6; if (P.inner) { P.inner.trust = 80; P.inner.strain = 5; } return P; };
    window.__fc = n => { const FC = forecast27514(n); return { F: FC.map(f => Math.round(f.cash)), notes: FC.map(f => (f.notes || []).join(' | ')) }; };
  });
  return { pg, ctx, errors };
}

// Сценарии в странице (одной функцией — её же гоняет раздел 1 с флагом и без).
const SCEN = () => {
  // Приглашение в поездку от партнёра, решит сам герой (382, «заметно»).
  window.__inviteTrip = pay => {
    __adult({ age: 34, cashK: 6 });
    s.auto325 = { lvl: 'much' };
    __month(); __close(); s.cash = c().cost * 6;
    const P = __partner();
    familyTravel53().lastOffer = -100;
    const q = offerTravel53(P, pay);
    return { P, q };
  };
  // Суд 513 (как verify532 26–27): дети с вами, второй родитель отдельно; held — окно обвинения у шлюза без места.
  window.__court = o => {
    __grow(34);
    s.job = generateJob(); s.job.salary = Math.round(c().wage); s.job.tenure = 24; s.workHours = 40;
    try { activateHome(); s.cash = c().cost * 3; moveHome('rent', residenceCity(), 'center'); } catch (e) {}
    const kids = [];
    if (o.kids) {
      const E = person('Бывший партнер', 35, 'm', s.country); E.city18 = residenceCity(); E.country = s.country; s.people.push(E); try { enrichPerson(E); } catch (e) {} E.role = 'Бывший партнер'; E.age = 35; E.alive = true; E.privateCash = c().cost * 2;
      for (let i = 0; i < o.kids; i++) {
        const k = person('Ребенок', 6 + i * 3, i ? 'm' : 'f', s.country); k.city18 = residenceCity(); k.country = s.country;
        k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', E.id]; k.birth49 = { method: 'birth', parents: ['player', E.id] }; k.parentId = E.id;
        s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.age = 6 + i * 3; k.alive = true; kids.push(k.id);
      }
    }
    __close(); s.cash = c().cost * o.cash; __month();
    s.grey512 = s.grey512 || {}; s.grey512.kn = s.grey512.kn || {};
    caught513({ k: 'papers', got: c().cost * .5, cc: s.country, pid: null }, s.grey512);
    const q = cases513()[0]; if (!q) return null;
    q.g513.st = 'deal'; q.g513.deal = true; q.g513.sev = o.sev; q.g513.due = s.clock.ticks + 1;
    if (o.held) {
      q.g513.st = 'charged'; q.g513.deal = false;
      const g = s.director277.g; g.held = [{ q: { type: 'grey513', k: 'charge', c: q.id, t: s.clock.ticks }, c: 'answer', t: s.clock.ticks }]; g.w = 0; g.mt = s.clock.ticks; g.imp = [];
    }
    return { q, kids };
  };
};

module.exports = { page, SCEN, ev, ALL, TRIP, INDEX0, INDEXB };
if (require.main === module) (async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), g = order.indexOf('goals534.js'), d = order.indexOf('fixes538-data.js'), j = order.indexOf('fixes538.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes538-data.js и fixes538.js — после goals534.js, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes538.js', 'fixes538-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 406), '0. кэш life-offline-317.406 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 538 && +b414[3] === cache, '0. build414 — сборка 538 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || new RegExp('director277-data\\.js\\?v=317\\.' + cache + '"').test(INDEX0), '0. director277-data.js — ?v по номеру кэша');
    check(BASE || /\['538','[^']+',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 538');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes538-data\.js'/.test(D('tools/text_audit.py')), '0. fixes538-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes538:\s*(53[8-9]|5[4-9][0-9])/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes538');
    if (!BASE) {
      const code = D('fixes538.js');
      check(!/Math\.random\(\)/.test(code), '0. fixes538.js не зовёт Math.random()');
      const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
      const ast = acorn.parse(code, { ecmaVersion: 2022 });
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. верхних let/var нет (проба 351)');
      check(/T538/.test(D('fixes538-data.js')) && /window\.__fix538On/.test(code), '0. тексты — T538, флаг — window.__fix538On');
    }
  }

  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { index, on: false, flags: [...TRIP, '__custody498On', '__grey513On'], seed: 538, country: 'es' });
        await ev(pg, SCEN);
        const r = await ev(pg, () => {
          const { q } = __inviteTrip('split');
          for (let k = 0; k < 7; k++) { forecast27514(6); monthlyBudget(); __month(); }
          const c = __court({ kids: 1, sev: 6, cash: 12, held: 1 });
          for (let k = 0; k < 4; k++) { forecast27514(6); monthlyBudget(); __month(true); }
          return { snap: SNAP(), q: !!q, c: !!c };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEXB), B = await run(INDEX0);
      check(A.r.snap && A.r.snap === B.r.snap, '1. без window.__fix538On — s побайтово как без файлов 538', A.r.snap && B.r.snap ? (A.r.error || B.r.error || __diffN(A.r.snap, B.r.snap)) : [A.r, B.r]);
      check(A.r.q && A.r.c, '1. сценарий: приглашение и суд заведены', A.r);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors].slice(0, 3));
    }

    // ---------- 2. Приглашение в поездку: герой решает сам ----------
    if (want(2)) {
      for (const [pay, seed] of [['split', 901], ['split', 902], ['gift', 903]]) {
        const { pg, ctx, errors } = await page(browser, { flags: TRIP, seed, country: 'es' });
        await ev(pg, SCEN);
        const r = await ev(pg, pay => {
          const { q } = __inviteTrip(pay);
          if (!q) return { noq: 1 };
          const items = decisionItems24().filter(i => i.ref?.kind === 'tripInvite53').length;
          const R = Math.random; Math.random = seeded269(7);
          const { F, notes } = __fc(6), fact = [], st = [];
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); st.push(q.status); } } finally { Math.random = R; }
          const tr = travel52().trips.find(t => t.invite53 === q.id);
          return { F, fact, notes, st, items, trip: tr && { st: tr.status, paid: !!tr.partyPaid53, ch: tr.quote53?.charges }, bad: __bad() };
        }, pay);
        check(r.items === 1 && r.trip && r.trip.paid, '2. ' + pay + ' ' + seed + ': герой сам принял приглашение, поездка оплачена при отъезде', r);
        check(same(r), '2. ' + pay + ' ' + seed + ': прогноз на полгода = факт', r);
        if (pay === 'split') check(r.notes && r.notes.some(n => /по приглашению/.test(n)), '2. ' + pay + ' ' + seed + ': пометка «поездка по приглашению» в месяц отъезда', r.notes);
        check(!errors.length && r.bad && !r.bad.length, '2. ' + pay + ' ' + seed + ': без ошибок и NaN', [errors.slice(0, 3), r.bad]);
        await ctx.close();
      }
    }

    // ---------- 3. Своя поездка с партнёром без дохода ----------
    if (want(3)) {
      for (const [pay, seed] of [['even', 901], ['even', 902], ['ask', 904]]) {
        const { pg, ctx, errors } = await page(browser, { flags: TRIP, seed, country: 'es' });
        await ev(pg, SCEN);
        const r = await ev(pg, pay => {
          __adult({ age: 34, cashK: 6 });
          const P = __partner(); P.occupation = 'Поиск работы'; P.privateCash = c().cost * 3; P.inner.trust = 90; P.inner.strain = 0;
          const city = cities[s.country].find(c => c !== residenceCity());
          const d = { country: s.country, city, days: 7, comfort: 'standard', party53: [P.id], pay53: pay === 'ask' ? 'ask27577:' + P.id : 'even27577' };
          const why = travelWhy52(d); if (why.length) return { why };
          bookTravel52(d); const tr = travel52().trips.at(-1); tr.departure = s.clock.ticks + 1; if (tr.status === 'requested') tr.status = 'approved';
          P.privateCash = tr.quote53.charges[P.id] / fxRate86(s.country, P.country) + 200;
          const R = Math.random; Math.random = seeded269(3);
          const { F } = __fc(4), fact = [];
          try { for (let k = 0; k < 4; k++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R; }
          return { F, fact, st: tr.status, reason: tr.reason || '', bad: __bad() };
        }, pay);
        check(same(r), '3. ' + pay + ' ' + seed + ': прогноз = факт (поездку месяц ' + (r.st === 'cancelled' ? 'отменил' : 'не отменил') + ')', r);
        if (pay === 'even') check(r.st === 'cancelled', '3. ' + pay + ' ' + seed + ': без дохода кошелёк партнёра до поездки тает — поездку отменили', r);
        check(!errors.length && r.bad && !r.bad.length, '3. ' + pay + ' ' + seed + ': без ошибок и NaN', [errors.slice(0, 3), r.bad]);
        await ctx.close();
      }
    }

    // ---------- 4–5. 513: дети и окно у шлюза ----------
    const court = async (o, label, extra) => {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, '__fix532On'], seed: o.seed, country: o.cc });
      await ev(pg, SCEN);
      const r = await ev(pg, o => {
        for (let i = 0; i < 3; i++) __month();
        const c = __court(o); if (!c) return { noq: 1 };
        const T0 = s.clock.ticks, vt = vt513_532(c.q, T0);
        // 4 месяца: дальше в этих жизнях приходят случайные решения 382 (помощница родителю и т. п.) — их прогноз не видит.
        const { F, notes } = __fc(4), fact = [], dec = [];
        for (let k = 0; k < 4; k++) { __month(!!o.held); fact.push(Math.round(s.cash)); if (!dec.length && !['probe', 'charged', 'deal'].includes(c.q.g513.st)) dec.push(s.clock.ticks); }
        const cs = s.div27581 ? Object.values(s.div27581.c || {}).map(x => ({ w: x.w, how: x.how })) : [];
        return { F, fact, notes, T0, vt, dec: dec[0], starts: c.q.sentence && c.q.sentence.starts, sent: c.q.sentence && c.q.sentence.kind, cs, bad: __bad() };
      }, o);
      check(same(r), label + ': прогноз на 4 месяца = факт', r);
      if (extra) extra(r);
      check(!errors.length && r.bad && !r.bad.length, label + ': без ошибок и NaN', [errors.slice(0, 3), r.bad]);
      await ctx.close();
    };
    if (want(4)) {
      await court({ seed: 5401, cc: 'de', sev: 6, cash: 12, kids: 1 }, '4. 513, один ребёнок (de)', r => {
        check(r.sent === 'custody' && r.cs.some(x => x.how === 'jail513'), '4. срок, ребёнок у второго родителя (дело how jail513)', r);
        check(r.notes && r.notes.some(n => /ко второму родителю/.test(n)), '4. пометка «дети — ко второму родителю»', r.notes);
      });
      await court({ seed: 5402, cc: 'ru', sev: 6, cash: 8, kids: 2 }, '4. 513, двое детей (ru)');
    }
    if (want(5)) {
      await court({ seed: 5403, cc: 'de', sev: 6, cash: 12, held: 1 }, '5. 513, окно обвинения у шлюза (de)', r => {
        check(r.vt > r.T0 + 1 && r.dec === r.vt, '5. суд позже срока — когда окно придёт и на него ответят (прогноз = месяц суда)', r);
        check(r.notes && r.notes.some(n => /после ответа на обвинение/.test(n)), '5. пометка «суд — после ответа на обвинение»', r.notes);
      });
      await court({ seed: 5404, cc: 'es', sev: 6, cash: 12, held: 1, kids: 1 }, '5. 513, окно у шлюза и ребёнок (es)');
    }

    // ---------- 6. Прогноз не пишет в s ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, '__fix532On'], seed: 5405, country: 'de' });
      await ev(pg, SCEN);
      const r = await ev(pg, () => {
        const out = {};
        const { q } = __inviteTrip('split'); out.q = !!q;
        for (let k = 0; k < 2; k++) __month();
        render(); let A = SNAP(); forecast27514(6); monthlyBudget(); render(); out.trip = A === SNAP() ? true : __diff(A, SNAP());
        const c = __court({ kids: 1, sev: 6, cash: 12, held: 1 }); out.c = !!c;
        render(); A = SNAP(); forecast27514(6); monthlyBudget(); render(); out.court = A === SNAP() ? true : __diff(A, SNAP());
        return out;
      });
      check(r.q && r.c, '6. сценарии заведены', r);
      check(r.trip === true, '6. прогноз с поездкой по приглашению не пишет в s', r.trip);
      check(r.court === true, '6. прогноз с судом и детьми не пишет в s', r.court);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log((BASE ? 'BASE: ' : '') + 'итого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
function __diffN(A0, B0) { const out = []; try { const a = JSON.parse(A0), b = JSON.parse(B0); const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); } catch (e) { out.push(String(e)); } return out; }
