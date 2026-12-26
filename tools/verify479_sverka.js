// Проверки сборки 479 «Сверка №31» (fixes479-data.js, fixes479.js; точечно — birthday361.js, fixes27590-q.js).
//   node tools/verify479_sverka.js            — с индексом цен 294
//   INF=off node tools/verify479_sverka.js    — без индекса
//   BASE=1 — index.html без файлов 479: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var, ES5 прокладки.
//  1. {q} в детском дне рождения подставляется (fill361).
//  2. «Разговор о привычке» (concern261) открывается из очереди со всеми системами; страховка 275.90 его не снимает.
//  3. Прогноз = факт в месяц ухода с работы по возрасту (67) и через январь у пособия 283.
//  4. Прогноз выходного пособия 411: конец ординатуры 305 внутри окна (salAt411).
//  5. Банкрот 334 — на 10 лет; рыбак — опасная работа; потолок творческих гонораров у иллюстратора.
//  6. Служба 333: лечение бесплатно (доля 284, очередь, лекарства 281).
//  7. Переводы 457 брату и сестре; менопауза партнёрши; наследники (родители по древу, племянники); ориентация до 335.
//  8. Прокладка отката 438 (прежняя сборка без fixes438): работа партнёра «не по профессии» не стирает профессию.
//  9. Без window.__fix479On — s побайтово как без файлов 479 (24 мес.); с ним — 24 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes479(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX438 = INDEX0.replace(/<script src="fixes438(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const ALL = ['__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On', '__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__adm345On', '__circ347On', '__vol348On', '__fu352On', '__chg351On', '__w353On', '__wed359On', '__bday361On', '__step363On', '__fon375On', '__auto386On', '__char382On', '__fix408On', '__fix413On', '__fix415On', '__fix416On', '__fix417On', '__fix419On', '__fix420On', '__fon381On', '__gift401On', '__invest378On', '__money411On', '__move377On', '__ofw410On', '__plans385On', '__plans412On', '__turn379On', '__view383On', '__fix421On', '__fix427On', '__fix428On', '__fix438On', '__fame443On', '__fame444On', '__views445On', '__care447On', '__kids452On', '__money455On', '__work457On', '__health458On', '__rel459On', '__know460On', '__fr461On', '__fix478On'];

async function page(browser, { country = 'ru', seed = 479, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix479On = 1; }, [on, flags]);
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
  await pg.evaluate(([country, gender]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(k => {
    s.pending = []; s.clock.running = false;
    if (!k) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), f78 = order.indexOf('fixes478.js'), d = order.indexOf('fixes479-data.js'), j = order.indexOf('fixes479.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d === f78 + 1 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes479-data.js и fixes479.js — сразу после fixes478.js, перед fixes27590*.js', order.slice(f78, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes479.js', 'fixes479-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 334), '0. кэш life-offline-317.334 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 479 && +b414[3] === cache, '0. build414 — сборка 479 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || require('./lib/ver454').dv(INDEX0, 334), '0. director277-data.js — ?v не меньше своего номера (541)');
    check(BASE || /\['479','Сверка №31',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 479');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes479-data\.js'/.test(D('tools/text_audit.py')), '0. fixes479-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes479:\s*479/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes479');
    const src = BASE ? '' : ['fixes479.js', 'fixes479-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка|до неё) 479 /.test(head) && /Сверка №31 с 479/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-479.txt')) && /verify479_sverka/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-479.txt, release-suite');
    let es5 = true, acorn = null; try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); } try { acorn.parse(D('fixes27590-q.js'), { ecmaVersion: 5 }); } catch (e) { es5 = String(e.message); }
    check(es5 === true, '0. fixes27590-q.js (прокладки 448–479) — ES5', es5);
    check(BASE || /__q479/.test(D('fixes27590-q.js')), '0. прокладка отката 438 в fixes27590-q.js');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 479' : 'код: файлы 479') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. {q} ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const T = T361.hero, v = { W: 'праздник с друзьями', pg: 'f', Q: 'Мама', q: 'мама' };
        return { ok: fill361(T.askOk1, null, v), no: fill361(T.askNo1, null, v) };
      });
      check(r.ok && !/\{q\}/.test(r.ok + r.no) && /мама согласилась/.test(r.ok) && /мама сказала/.test(r.no), '1. детский день рождения: «мама сказала», без {q}', r);
      check(errors.length === 0, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. «Разговор о привычке» с партнёром ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { flags: ['__move377On'] });
      const r = await ev(pg, async () => {
        __adult(38);
        for (const p of s.people) if (p.role === 'Партнер') p.role = 'Знакомый';
        const P = person('Партнер', 39, 'm'); P.alive = true; P.cohabit = false; P.inner = Object.assign(P.inner || {}, { trust: 70, affection: 70, strain: 10 }); s.people.push(P);
        window.__drop27590 = [];
        s.pending = [{ type: 'concern261', kind: 'drink', personId: P.id }];
        resolvePending(); await new Promise(z => setTimeout(z, 30));
        const btns = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim().slice(0, 50));
        const title = $('#modal h2')?.textContent || '';
        const last = [...document.querySelectorAll('#modal .options button:not([disabled])')].at(-1);
        if (last) last.click();
        await new Promise(z => setTimeout(z, 30));
        if ($('#modal').open) closeModal();
        await new Promise(z => setTimeout(z, 30));
        return { partner: currentPartner()?.id === P.id, title, btns, pend: s.pending.map(q => q.type), drop: window.__drop27590 || [] };
      });
      check(r.partner && /^Разговор · /.test(r.title || ''), '2. окно «Разговор о привычке» с партнёром открылось', r);
      check(r.btns && r.btns.length === 3 && !r.btns.some(b => /Переехать/.test(b)), '2. в нём только три ответа — без кнопки переезда 377', r.btns);
      check(r.pend && r.pend.length === 0 && r.drop.length === 0, '2. последняя кнопка закрывает разговор; страховка 275.90 ничего не снимает', r);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Прогноз = факт: уход с работы в 67 ----------
    if (want(3)) {
      for (const [cc, sd] of [['ru', 4791], ['ae', 4792], ['de', 4795]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: sd, flags: ALL.filter(f => f !== '__bday361On') });
        const r = await ev(pg, () => {
          for (let i = 0; i < 6; i++) { __month(); if (s.dead) break; }
          __adult(66); for (const q of s.people) q.age += 0;
          s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.workHours = 40;
          s.birthMonth = (s.clock.month + 3) % 12; s.cash = countries[s.country].cost * 5;
          window.createIncident56 = () => null; /* кража и прочие происшествия — случайные, прогноз их не знает */
          __month();
          const F = forecast27514(6), fact = [], lab = [];
          for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); lab.push(s.age + '/' + (!!s.job)); }
          return { d: F.map((f, i) => Math.round(fact[i] - f.cash)), lab, bad: __bad() };
        });
        check(r && r.d && r.d.every(x => Math.abs(x) <= 2) && r.lab.some(x => x === '67/false') && r.bad.length === 0, `3. ${cc}: прогноз = факт через уход с работы в 67 (со всеми системами)`, r);
        check(errors.length === 0, `3. ${cc}: без ошибок страницы`, errors);
        await ctx.close();
      }
      // Пособие 283 через январскую индексацию (потеря работы за 1 и 3 месяца до января).
      for (const [cc, sd, off] of [['ru', 4804, 1], ['fr', 4803, 3]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: sd, flags: ALL.filter(f => f !== '__bday361On') });
        const r = await ev(pg, off => {
          for (let i = 0; i < 6; i++) { __month(); if (s.dead) break; }
          __adult(40); s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.workHours = 40;
          for (let i = 0; i < 24; i++) __month(); s.cash = countries[s.country].cost * 5;
          let g = 0; while (((s.clock.month + off) % 12) !== 0 && g < 14) { __month(); g++; }
          if (!s.job) return { nojob: 1 };
          try { path16().experience.employment.push({ title: s.job.title, profession: s.job.professionId, end: s.clock.ticks, type: 'redundancy' }); } catch (e) {}
          s.flags.lastSalary = s.job.salary; s.job = null; s.workHours = null;
          const F = forecast27514(6), fact = [], ub = [];
          for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); ub.push(Math.round(ownBenefit283() || 0)); }
          return { d: F.map((f, i) => Math.round(fact[i] - f.cash)), ub };
        }, off);
        check(r && (r.nojob || r.d && r.d.every(x => Math.abs(x) <= 2)), `3. ${cc}: пособие 283 через январь — прогноз = факт`, r);
        check(errors.length === 0, `3. ${cc}: без ошибок страницы (пособие)`, errors);
        await ctx.close();
      }
    }
    // ---------- 4. Прогноз выходного пособия: конец ординатуры 305 внутри окна ----------
    // Как eosLine411: снимок работы j0 — до расчёта, зарплата к концу месяца — внутри at27514 (там s.job уже переведён).
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 4794, flags: ['__money411On', '__fix428On'] });
      const r = await ev(pg, () => {
        __adult(32);
        const T = s.clock.ticks, wp = { country: s.country, city: residenceCity() };
        const mk = tr => { s.job = { title: tr ? 'Врач-ординатор' : 'Врач', professionId: 'doctor16', salary: tr ? 12000000 : 24000000, workplace: wp, employer: 'Больница «Сеул»', t411: T - 60, k411: 'k479' }; if (tr) s.job.trainee305 = { until: T + 2, mul: 2, lic: 'before', cc: s.country, t0: 'Врач', word: 'ординатура' }; };
        mk(true); const j0 = { ...s.job }, v = at27514(6, () => salAt411(j0, T + 5)), before = at27514(2, () => salAt411(j0, T + 1));
        mk(false); const j1 = { ...s.job }, ref = at27514(6, () => salAt411(j1, T + 5));
        return { v, ref, before };
      });
      check(r && r.ref > 0 && Math.abs(r.v - r.ref) <= r.ref * .001 && r.before < r.ref * .6, '4. salAt411 внутри at27514 (как eosLine411): после конца ординатуры — зарплата самостоятельного', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Банкрот, рыбак, гонорары ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        __adult(40);
        const T = s.clock.ticks;
        s.fix27595 ??= {}; s.fix27595.bk = [{ n: 'Старый «Банкрот»', cc: s.country, city: residenceCity(), t: T - 125 }, { n: 'Свежий «Банкрот»', cc: s.country, city: residenceCity(), t: T - 10 }];
        __month();
        const bk = (s.fix27595.bk || []).map(b => b.n);
        const job0 = s.job; s.job = { title: 'Рыбак', professionId: 'fisher', salary: 1000 };
        const fish = dangerJob2581(), mul = mortality2581Mul.job; s.job = job0;
        const w = countries[s.country].wage, o = { track: 'finearts', fee: w * 50, duration: 2, hours: 20, country: s.country };
        feeCap92(o);
        const cap = 3 * w / 12 * 2 * 20 / 40;
        const o2 = { track: 'theatre', fee: w * 50, duration: 2, hours: 20, country: s.country }; feeCap92(o2);
        return { bk, fish, mul, fee: o.fee, cap, theatre: o2.fee };
      });
      check(r.bk && r.bk.length === 1 && r.bk[0] === 'Свежий «Банкрот»', '5. банкрот 334: старше 10 лет — снова нанимает, свежий — нет', r.bk);
      check(r.fish === r.mul && r.mul > 0, '5. рыбак — опасная работа 258.1', r);
      check(Math.abs(r.fee - Math.round(r.cap)) <= 1, '5. иллюстратор: гонорар не выше 3 средних зарплат в месяц за те же часы', r);
      check(Math.abs(r.theatre - Math.round(r.cap)) <= 1, '5. сцена — потолок 275.92 как был', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Служба: лечение бесплатно ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'us' });
      const r = await ev(pg, () => {
        __adult(20);
        const prof = { v: 2, d: 0, plan: true }, cov = { by: 'state', cc: s.country, private: false, copay: .2, deductible: { left: 0, year: 0 }, waits: 9 };
        const a0 = share284(1000, cov, prof).pay, w0 = queue284(cov, prof);
        const f = window.full333svc; window.full333svc = () => ({ m: 12, t0: 0, part: 0 });
        let a1, w1, m1;
        try { a1 = share284(1000, cov, prof).pay; w1 = queue284(cov, prof); m1 = maint281(s.clock.ticks + 1); } finally { window.full333svc = f; }
        return { pay0: a0, q0: w0, pay1: a1, q1: w1, m1 };
      });
      check(r && r.pay0 > 0 && r.q0 > 0 && r.pay1 === 0 && r.q1 === 0 && Array.isArray(r.m1) && r.m1.length === 0, '6. на службе: доля пациента 0, без очереди, лекарства 281 не начисляются', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. Переводы, менопауза, наследники, ориентация ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { gender: 'm' });
      const r = await ev(pg, () => {
        __adult(50);
        const out = {};
        const mk = (o) => { const p = person(o.role || 'Знакомый'); Object.assign(p, o); p.alive = true; if (!s.people.includes(p)) s.people.push(p); return p; };
        const sib = mk({ role: 'Сестра', gender: 'f', age: 45, country: 'de' });
        out.elig = elig457(sib); out.role = role457(sib);
        { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); const bc = s.birthCountry, cc0 = s.country;
          for (const p of s.people) if (p.role === 'Партнер') p.role = 'Знакомый';
          const m1 = mk({ role: 'Мать', gender: 'f', age: 72, country: 'ru' }), m2 = mk({ role: 'Отец', gender: 'm', age: 74, country: 'ru' }), sb = mk({ role: 'Брат', gender: 'm', age: 47, country: 'ru' });
          const W = mk({ role: 'Партнер', gender: 'f', age: 49, country: 'ru', married: true, cohabit: false });
          s.people.splice(s.people.indexOf(W), 1); s.people.push(W);
          s.birthCountry = 'ru'; s.country = 'de';
          const C = cands457(); out.wife = C.includes(W); out.cands = C.map(p => p.role);
          s.country = cc0; s.birthCountry = bc; for (const q of [m1, m2, sb, W]) s.people.splice(s.people.indexOf(q), 1); }
        const P = mk({ role: 'Партнер', gender: 'f', age: 52 });
        const M = meno479(P);
        out.meno = M; out.end = fertEnd27562({ id: P.id, age: P.age, p: P });
        out.cc = conceptionChance('natural', P);
        // Наследники: X без bio27.parents, родитель Y знает о нём (bio27.children); племянник вместо умершей сестры.
        const Y = mk({ role: 'Знакомый', gender: 'f', age: 75 }), X = mk({ role: 'Знакомый', gender: 'm', age: 50 });
        X.bio27 = Object.assign({ parents: [], children: [] }, X.bio27 || {}); X.bio27.parents = []; Y.bio27 = Object.assign({ parents: [], children: [] }, Y.bio27 || {}); Y.bio27.children = [X.id];
        out.h1 = heirs58(X.id).map(h => h.person === Y.id ? 'Y' : h.person);
        const A = mk({ role: 'Знакомый', gender: 'm', age: 50 }), B = mk({ role: 'Знакомый', gender: 'f', age: 48 }), N = mk({ role: 'Знакомый', gender: 'm', age: 20 }), G = mk({ role: 'Знакомый', gender: 'f', age: 80 });
        for (const q of [A, B, N, G]) q.bio27 = Object.assign({ parents: [], children: [] }, q.bio27 || {});
        A.bio27.parents = [G.id]; B.bio27.parents = [G.id]; N.bio27.parents = [B.id]; G.alive = false; B.alive = false; A.married = false;
        A.alive = false;
        out.h2 = heirs58(A.id).map(h => h.person === N.id ? 'N' : h.person);
        // Ориентация: гей, заведённый до 335, — пара по долям 335 (на время вызова — «гетеро» с долей 1 − 0,07).
        const seen = [];
        const gays = [];
        for (let i = 0; i < 30; i++) { const g = mk({ role: 'Знакомый', gender: 'm', age: 30, orientation: 'gay' }); gays.push(g); }
        const base = window.npcPartner55;
        let het = 0;
        for (const g of gays) { let o = null; const d = Object.getOwnPropertyDescriptor(g, 'orientation'); let val = g.orientation; Object.defineProperty(g, 'orientation', { configurable: true, enumerable: true, get() { seen.push(val); return val; }, set(v) { val = v; } }); try { adultSocial55(g); } catch (e) {} delete g.orientation; g.orientation = val; if (seen.includes('hetero')) het++; seen.length = 0; }
        out.het = het; out.kept = gays.every(g => g.orientation === 'gay');
        return out;
      });
      check(r.elig === '' && r.role === 'сестре', '7. переводы 457 — и сестре', r);
      check(r.wife && r.cands && r.cands[0] === 'Партнер', '7. переводы 457: жена — первой, братья и сёстры — на свободные места', r.cands);
      check(r.end === r.meno && r.meno >= 45 && r.meno <= 55 && (r.meno <= 52 ? r.cc === 0 : r.cc > 0), '7. партнёрша: конец фертильности — её менопауза (45–55)', r);
      check(Array.isArray(r.h1) && r.h1.length === 1 && r.h1[0] === 'Y', '7. наследник — родитель, который знает о человеке только по своим детям (bio27.children)', r.h1);
      check(Array.isArray(r.h2) && r.h2.includes('N') && !r.h2.includes('community'), '7. племянник наследует вместо умершей сестры', r.h2);
      check(r.het >= 20 && r.kept, '7. ориентация до 335: новая пара — по долям 335, записанная ориентация не меняется', r);
      check(errors.length === 0, '7. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 8. Прокладка отката 438 ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { index: INDEX438 });
      const r = await ev(pg, () => {
        __adult(35);
        const P = person('Знакомый'); P.alive = true; P.age = 36; P.agency55 = P.agency55 || {}; s.people.push(P);
        const T = s.clock.ticks, job = { title: 'Врач', profession: 'doctor16', incomeRatio: 1.2 };
        P.agency55.job = { title: 'Работа не по профессии', profession: null, incomeRatio: .6, side438: true };
        P.job27578 = { at: T - 1, full438: T + 3, job, side438: { title: 'Работа не по профессии', profession: null, incomeRatio: .6, side438: true }, sideOn438: true, slots: ['agency55'] };
        const out = { cfg: typeof cfg438 };
        __month(); out.m1 = !!P.job27578 && P.agency55.job?.side438 === true;
        for (let i = 0; i < 3; i++) __month();
        out.m4 = !P.job27578 && P.agency55.job?.profession === 'doctor16';
        return out;
      });
      check(r.cfg === 'undefined', '8. прежняя сборка без fixes438 (cfg438 нет)', r);
      check(BASE ? true : r.m1 && r.m4, '8. работа «не по профессии» не стирает профессию; в месяц full438 профессия возвращается', r);
      check(errors.length === 0, '8. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 9. Без флага — побайтово; с флагом — без NaN ----------
    if (want(9)) {
      const snaps = [];
      for (const [on, idx] of [[false, INDEX0], [false, INDEXB]]) {
        const { pg, ctx, errors } = await page(browser, { on, index: idx, seed: 4799 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) { __month(); if (s.dead) break; } return SNAP(); });
        snaps.push(r); check(errors.length === 0, '9. без ошибок страницы (' + (idx === INDEXB ? 'без файлов' : 'с файлами, без флага') + ')', errors);
        await ctx.close();
      }
      const same = snaps[0] === snaps[1];
      let diff = []; if (!same && typeof snaps[0] === 'string' && typeof snaps[1] === 'string') { const { pg, ctx } = await page(browser, {}); diff = await ev(pg, ([a, b]) => __diff(a, b), snaps); await ctx.close(); }
      check(same, '9. без window.__fix479On — s побайтово как без файлов 479 (24 мес.)', diff);
      for (const [cc, sd] of [['ru', 4791], ['de', 4792], ['ae', 4793]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: sd, flags: ALL });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) { __month(); if (s.dead) break; } return { bad: __bad(), age: s.age }; });
        check(r && r.bad && r.bad.length === 0, `9. ${cc}: со всеми системами 24 мес. без NaN`, r);
        check(errors.length === 0, `9. ${cc}: без ошибок страницы`, errors);
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
