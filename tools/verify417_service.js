// Проверки сборки 417 «Служба: что можно в армии» (fixes417.js): на обязательной службе 333 невозможное — серым с
// причиной «Вы на службе до …» или не приходит; встречи — написать и созвониться; самостоятельные шаги не делают
// невозможного; после службы — как было; прогноз = факт.
//   node tools/verify417_service.js            — с индексом цен 294
//   INF=off node tools/verify417_service.js    — без индекса
//   BASE=1 — index.html без fixes417*: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__fix417On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes417(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['wed359', 'bday361', 'fix416', 'fix417'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (theme) await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; window.__auto325Lvl = flags.includes('char382') ? 'some' : undefined; }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}
const EXTRA = () => {
  // Служба 333: идёт с тика t0 на m месяцев (довольствие pay — доля месячных расходов).
  window.__svc = (m = 18, back = 2, pay = 0) => {
    s.news333 = s.news333 && s.news333.v === 333 ? s.news333 : { v: 333 };
    s.news333.young = true;
    s.news333.dr = { serve: { k: 1, t0: s.clock.ticks - back, m, cc: s.country, pay, part: 0, buy: 0, until: s.clock.ticks - back } };
  };
  window.__noSvc = () => { if (s.news333?.dr) s.news333.dr = {}; };
  window.__setup = () => { __adult({ age: 20 }); if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; __close(); };
  // Окно и его варианты: подпись, серая ли, подсказка.
  window.__win = fn => { __close(); try { fn(); } catch (e) { return { err: String(e.message || e) }; } const h = document.querySelector('#modal h2')?.textContent || ''; const o = [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38') && !b.classList.contains('close')).map(b => ({ l: ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()).replace(/\s+/g, ' '), d: !!(b.disabled || b.getAttribute('aria-disabled') === 'true'), w: (b.querySelector('small')?.textContent || '') })); const t = __modal(); __close(); return { h, o, t }; };
  window.__gray = (W, re) => { const x = (W.o || []).filter(o => re.test(o.l)); return x.length > 0 && x.every(o => o.d); };
  window.__live = (W, re) => (W.o || []).some(o => re.test(o.l) && !o.d);
  window.__ids0 = () => window.__ids || {};
  window.__people = () => {
    const F = __person('Друг', 70, 20, 'm'); F.role = 'Друг';
    const P = __person('Партнер', 80, 20, 'f'); P.role = 'Партнер'; P.inner.trust = 80;
    const M = __person('Мать', 70, 47, 'f'); M.role = 'Мать';
    window.__ids = { F: F.id, P: P.id, M: M.id };
    return { F, P, M };
  };
};

const __gray0 = (W, re) => { const x = (W?.o || []).filter(o => re.test(o.l)); return x.length > 0 && x.every(o => o.d && /на службе до/.test(o.w)); };
const __live0 = (W, re) => (W?.o || []).some(o => re.test(o.l) && !o.d);

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes417' : 'код: fixes417') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('fixes417.js'), d = order.indexOf('fixes417-data.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && j > order.indexOf('fixes416.js') && j < f && ORD.tail(order, j, f), '0. fixes417*.js — после fixes416.js, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['fixes417.js', 'fixes417-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), la = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
      check(BASE || require('./lib/ver454').cache(wk, 255) && /name:'(?:4\d\d|[5-9]\d\d)'/.test(la) && /cache:'317\.(25[5-9]|2[6-9]\d|[3-9]\d\d)'/.test(la) && /launch414-data\.js\?v=(?:4\d\d|[5-9]\d\d)/.test(INDEX0), '0. кэш 317.255 или новее, build414 — 4xx');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes417.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8'), oc = fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8');
      check(BASE || /'fixes417-data\.js'/.test(ta) && /fixes417: 417/.test(oc), '0. text_audit LIVE_DATA и order_check LATE');
      check(BASE || /onDuty417/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-417.txt')), '0. CLAUDE.md и CHANGES-417.txt');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361', 'fix416'], index, seed: 417 });
        await ev(pg, EXTRA);
        const r = await ev(pg, () => { __setup(); __people(); joinClub19('book'); __close(); __svc(18, 2, .5); for (let i = 0; i < 14; i++) __month(); return SNAP().replace(/"savedAt":"[^"]*"/g, '"savedAt":0'); });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEX), B = await run(NOFILES);
      const firstDiff = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string') return JSON.stringify([a, b]).slice(0, 300); let i = 0; while (i < a.length && a[i] === b[i]) i++; return i + ': ' + a.slice(Math.max(0, i - 160), i + 80) + ' ≠ ' + b.slice(Math.max(0, i - 20), i + 80); };
      check(!A.errors.length && typeof A.r === 'string' && A.r === B.r, '1. без __fix417On — s побайтово как без файлов (служба, 14 мес.)', A.errors.join(' | ') || firstDiff(A.r, B.r));
    }

    const { pg, ctx, errors } = await page(browser, { seed: 4171 });
    await ev(pg, EXTRA);

    // ---------- 2. onDuty417 ----------
    const od = await ev(pg, () => {
      __setup(); const out = {};
      out.fn = typeof onDuty417 === 'function';
      out.home = out.fn && onDuty417(s.clock.ticks);
      __svc(18, 2); out.svc = onDuty417(s.clock.ticks); out.after = onDuty417(s.clock.ticks + 20);
      s.news333.dr.serve.part = 4; out.part = onDuty417(s.clock.ticks); s.news333.dr.serve.part = 0;
      __noSvc(); return out;
    });
    check(od.fn && od.home === false && od.svc === true && od.after === false && od.part === false, '2. onDuty417: дома — нет, на службе — да, после службы — нет, служба по субботам — нет', od);

    // ---------- 3. На службе: невозможное серым с причиной ----------
    const g = await ev(pg, () => {
      const out = {}; __noSvc(); const { F, P, M } = __people(); window.__ids = { F: F.id, P: P.id, M: M.id }; window.__ids0 = () => window.__ids;
      s.cash = c().cost * 6;
      out.homeHobby = __win(() => hobbyMenu());
      __svc(18, 2);
      const cat = actionCatalog24(), r = id => cat.find(a => a.id === id)?.reason || '';
      out.cat = ['romance', 'travel52', 'affair54', 'community54', 'relationship63', 'business54'].map(id => [id, r(id)]);
      out.hobby = __win(() => hobbyMenu());
      out.clubs = __win(() => actionCatalog24().find(a => a.id === 'clubs').fn());
      out.health = __win(() => actionCatalog24().find(a => a.id === 'health').fn());
      out.travel = __win(() => actionCatalog24().find(a => a.id === 'travel52').fn());
      out.housing = __win(() => housingMenu());
      out.pets = __win(() => petMenu());
      out.rel = __win(() => romanceMenu());
      out.parent = __win(() => { romanceMenu(); __click(/^Стать родителем/) || (typeof parenthoodMenu65 === 'function' && parenthoodMenu65()); });
      return out;
    });
    {
      const W = g, svcRe = /на службе до/;
      check(W.cat?.every(([id, w]) => svcRe.test(w)), '3. «Найти действие»: романтический поиск, поездки, связь, гей-бар, свидание, командировки — серые «Вы на службе до …»', W.cat);
      check(__live0(W.homeHobby, /^Разовое занятие/), '3. дома — «Разовое занятие» живое', W.homeHobby);
      check(__gray0(W.hobby, /^Разовое занятие/) && __live0(W.hobby, /^Клубы и регулярные/), '3. на службе — «Разовое занятие» серое с причиной, свои клубы открыть можно', W.hobby);
      check(W.clubs?.o?.some(o => o.d && svcRe.test(o.w)) && !W.clubs.o.some(o => !o.d && !/^(Назад|Закрыть)/.test(o.l) && !/ · /.test(o.l)), '3. клубы: записаться нельзя', W.clubs);
      check(__gray0(W.health, /^Сон и восстановление/), '3. «Сон и восстановление» — серый', W.health);
      check(__gray0(W.travel, /^(Отпуск дома|Поездка по стране|Отпуск за границей)/), '3. поездки и отпуск — серые', W.travel);
      check(__gray0(W.housing, /^(Снять комнату|Купить квартиру или дом)/), '3. снять и купить жильё — серые', W.housing);
      check(__gray0(W.pets, /^(Взять из приюта|Взять у прежних хозяев|Найти заводчика)/), '3. завести питомца — серое', W.pets);
      check(__gray0(W.rel, /^(Романтический поиск|Близость без отношений|Гей-бар)/), '3. «Личная жизнь»: поиск, связь, гей-бар — серые', W.rel);
    }

    // ---------- 4. Запасной замок функций и причины ----------
    const lock = await ev(pg, () => {
      const out = {}, { F, P } = { F: living(__ids.F), P: living(__ids.P) };
      __svc(18, 2); s.cash = c().cost * 12;
      const n0 = (s.clubs19?.memberships || []).length;
      out.club = joinClub19('book'); out.clubN = (s.clubs19?.memberships || []).length - n0; __close();
      const t0 = s.clock.tasks.length; assign('visit', F.id); assign('rest'); out.tasks = s.clock.tasks.length - t0;
      const p0 = (s.pets || []).length; try { requestPet38('cat'); } catch (e) { out.petErr = e.message; } out.pets = (s.pets || []).length - p0; __close();
      out.trip = travelWhy52({ country: s.country, city: residenceCity(), days: 3, comfort: 'standard', companion: null, party53: [], pay53: 'all' });
      out.lang = languageStayWhy53('de', 1);
      out.meet = meetingWhy53(F, 'cinema');
      out.coh = initiativeWhy68(P, 'cohabit'); out.kids = initiativeWhy68(P, 'children');
      out.gate = gate276({ label: 'Курс · проба', hours: 4, area: 'plans', go: () => { out.went = 1; } });
      return new Promise(r => setTimeout(() => { out.gateWin = __modal(); __close(); r(out); }, 30));
    });
    {
      const svcRe = /на службе до/i, has = x => Array.isArray(x) ? x.some(w => svcRe.test(w)) : svcRe.test(String(x || ''));
      check(lock.club === false && lock.clubN === 0 && lock.tasks === 0 && lock.pets === 0, '4. записаться в клуб, «Чаще видеться», «Восстановить силы», питомец из приюта — не начинаются', lock);
      check(has(lock.trip) && has(lock.lang) && has(lock.meet), '4. причина «Вы на службе до …» — у поездки, языковой программы, встречи', lock);
      check(has(lock.coh) && !!lock.kids, '4. партнёр не зовёт жить вместе и не заводит разговор о ребёнке', lock);
      check(lock.gate === false && !lock.went && /Вы на службе/.test(lock.gateWin || ''), '4. новое обязательство с часами — окно «Вы на службе», дело не берётся', lock);
    }

    // ---------- 5. Замена: написать и созвониться ----------
    const dist = await ev(pg, () => {
      const out = {}, F = living(__ids.F), M = living(__ids.M);
      __svc(18, 2);
      out.w = __win(() => meetingsMenu53(F.id));
      const c0 = typeof contactTick27527 === 'function' ? contactTick27527(F) : -1;
      out.write = write27543(F.id); __close(); out.c1 = F.write27543 === s.clock.ticks ? 1 : 0;
      out.call = call27543(M.id); out.talk = s.clock.tasks.some(t => t.kind === 'talk' && t.targetId === M.id && t.call27543);
      __noSvc(); out.home = __win(() => meetingsMenu53(F.id));
      return out;
    });
    check(/^Общение · /.test(dist.w?.h || '') && __live0(dist.w, /^Написать/) && __live0(dist.w, /^Созвониться/) && !(dist.w.o || []).some(o => /^Съездить в гости/.test(o.l) || /^Позвать к себе в гости/.test(o.l) && !/на службе до/.test(o.w)) && /в части|на службе/.test(dist.w.t), '5. «Встречи · Имя» на службе — «Общение»: написать, созвониться, без поездки в гости', dist.w);
    check(dist.write === true && dist.c1 > 0 && dist.call === true && dist.talk, '5. написать и созвониться работают', dist);
    check(/^Встречи · /.test(dist.home?.h || ''), '5. дома — прежние «Встречи · Имя»', dist.home?.h);

    // ---------- 6. События, которые приходят сами ----------
    const evs = await ev(pg, () => {
      const out = {}, F = living(__ids.F), M = living(__ids.M);
      __svc(18, 2);
      const z = events54(); z.lastOffer = -99; z.invitations = z.invitations.filter(q => q.status !== 'offered');
      out.bday = offerOccasion54(M, 'birthday');
      const D = __person('Друг', 70, 21, 'm'); D.role = 'Друг'; D.alive = false; D.died54 = { tick: s.clock.ticks };
      out.funFriend = createFuneral27523(D);
      out.biz = offerBusiness54();
      out.trip278 = tripNow278();
      const L = candidateList2771(); out.srcs = L.map(c => c.src);
      return out;
    });
    check(evs.bday === null && evs.funFriend === null && evs.biz === null, '6. на службе: праздник близких, прощание с другом, командировка — не приходят', evs);
    check(evs.trip278 === true && !(evs.srcs || []).some(x => ['travel', 'hobby', 'pet', 'district', 'lonely', 'career', 'business'].includes(x)), '6. местные события молчат, мыслей о поездках, питомце, жилье, знакомствах нет', evs);

    // ---------- 7. Год службы с самостоятельностью: герой не делает невозможного ----------
    const year = await ev(pg, () => {
      const out = {}; window.__auto325Lvl = 'much';
      window.__char382On = 1; window.__plans385On = 1; window.__auto386On = 1; window.__plans412On = 1; window.__auto325Def = 'much';
      s.auto325 = s.auto325 || {}; s.cash = c().cost * 24;
      __svc(16, 1, .5);
      joinClub19 && (s.clubs19 = s.clubs19 || null);
      const snap = () => ({ clubs: (s.clubs19?.memberships || []).filter(m => m.status === 'active').length, pets: (s.pets || []).length, trips: (s.travel52?.trips || []).length, city: residenceCity(), mode: s.housing?.mode, cohabit: !!living(__ids.P)?.cohabit, biz: (s.enterprises152 || s.businesses || []).length, vol: !!s.vol348?.cur, prac: !!s.practice343?.cur });
      const A = snap(); out.bad = [];
      for (let i = 0; i < 12; i++) {
        __month();
        const run = s.clock.tasks.filter(t => (typeof cfg417 !== 'undefined' ? cfg417.pause : ['meeting53','visit','rest','hobby']).includes(t.kind) && !['paused', 'completed', 'cancelled'].includes(t.state));
        if (run.length) out.bad.push(i + ': ' + run.map(t => t.kind).join(','));
        if (!onDuty417(s.clock.ticks)) out.bad.push(i + ': не на службе');
      }
      const B = snap(); out.A = A; out.B = B;
      out.nan = __bad();
      return out;
    });
    check(!year.error && year.bad?.length === 0, '7. 12 мес. службы: дела «вживую» не идут', year);
    check(year.B && year.B.pets === year.A.pets && year.B.trips === year.A.trips && year.B.city === year.A.city && year.B.cohabit === year.A.cohabit && year.B.biz === year.A.biz && !year.B.vol && !year.B.prac && year.B.clubs <= year.A.clubs, '7. самостоятельные шаги 325/382/385/386/412 — без питомца, поездки, переезда, своего дела, волонтёрства, практики, клубов', year);
    check(Array.isArray(year.nan) && !year.nan.length, '7. нет NaN', year.nan);

    // ---------- 8. После службы — как было ----------
    const after = await ev(pg, () => {
      const out = {}; for (let i = 0; i < 6 && onDuty417(s.clock.ticks); i++) __month();
      out.duty = onDuty417(s.clock.ticks) || onDuty417(s.clock.ticks + 1);
      out.reason = actionCatalog24().find(a => a.id === 'travel52')?.reason || '';
      out.hobby = __win(() => hobbyMenu());
      out.why = meetingWhy53(living(__ids.F), 'cinema');
      return out;
    });
    check(!after.duty && !/службе/.test(after.reason) && after.hobby?.o?.some(o => !o.d) && !(after.why || []).some(w => /службе/.test(w)), '8. после службы — действия снова доступны', after);

    // ---------- 9. Прогноз = факт: месяц перед службой, первый и последний месяц, повестка при назначенной свадьбе ----------
    {
      const fcRun = async (label, setup, n = 3) => {
        const { pg: p2, ctx: c2, errors: e2 } = await page(browser, { seed: 4179 });
        await ev(p2, EXTRA);
        const r = await ev(p2, ([setup, n]) => {
          __setup(); __people(); s.cash = c().cost * 8;
          joinClub19('book'); __close();
          const T = s.clock.ticks, out = {};
          // Дело с платой при начале (275.90): «вживую» — на службе встаёт на паузу.
          const task = (st, extra = {}) => { const x = { id: 'task-417' + st, kind: 'hobby', label: 'Фотография', duration: 2, progress: 0, hours: 2, state: st, startCostRatio: .01, ...extra }; s.clock.tasks.push(x); return x; };
          const plan = (t0, m, o = {}) => { s.news333 = s.news333 && s.news333.v === 333 ? s.news333 : { v: 333 }; s.news333.young = true; s.news333.dr = { n: 1, plan: { k: 1, t0, m, cc: s.country, pay: .5, part: 0, buy: 0, ask: T, until: T + 1, ...o } }; };
          (new Function('T', 'task', 'plan', '__svc', setup))(T, task, plan, __svc);
          if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
          const F = forecast27514(n).map(x => Math.round(x.cash)), fact = [], logs = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < n; k++) { const L0 = s.log.length; __month(); fact.push(Math.round(s.cash)); logs.push(s.log.slice(0, s.log.length - L0).map(e => e.title)); } } finally { Math.random = rand; }
          out.d = F.map((x, i) => x - fact[i]); out.logs = logs; out.wed = s.wed359?.eng ? { at: s.wed359.eng.at, st: s.wed359.eng.st, rec: s.wed359.eng.rec417 } : null;
          out.tasks = s.clock.tasks.filter(x => x.id && x.id.startsWith('task-417')).map(x => x.state + (x.svc417 ? ':svc' : ''));
          return out;
        }, [setup, n]);
        await c2.close();
        check(!r.error && !e2.length && r.d?.every(x => Math.abs(x) <= 2), '9. прогноз = факт — ' + label, { r, e2 });
        return r;
      };
      await fcRun('месяц перед службой (служба со второго месяца, дело с платой при начале)', "plan(T + 2, 4); task('planned');", 3);
      const first = await fcRun('первый месяц службы (дело встаёт на паузу, клуб не платится)', "plan(T + 1, 4); task('planned');", 3);
      check(first.tasks?.[0] === 'paused:svc' && first.logs?.[0]?.indexOf('Служба: планы на паузе') > first.logs?.[0]?.indexOf('Служба началась') && first.logs.flat().filter(x => x === 'Служба: планы на паузе').length === 1, '9. запись «Служба: планы на паузе» — одна, после «Служба началась»', first);
      const last = await fcRun('последний месяц службы и первый после (дело снова, плата при начале)', "__svc(4, 3, .5); task('paused', { svc417: 'planned' });", 2);
      check(last.tasks?.[0] !== 'paused:svc' && (last.logs?.[0] || []).includes('После службы'), '9. после службы — дело снова в расписании, запись «После службы»', last);
      const wed = await fcRun('повестка без ответа, свадьба назначена на месяц службы', "plan(T + 2, 6, { until: T + 1 }); const P = living(__ids0().P); P.married = false; s.wed359 = s.wed359 || {}; s.wed359.eng = null; engage359(P, 'hero'); const W = s.wed359.eng; W.at = T + 3; W.pay = 'month'; W.ok = true; if (typeof decide359 === 'function') decide359();", 5);
      check(wed.wed && wed.wed.st === 'eng' && wed.wed.rec > 0, '9. свадьба на месяц службы — не прошла, дата после службы (запись «Свадьба после службы»)', wed.wed);
    }

    // ---------- 10. Свадьба: дата с учётом службы, «Дата · …» на месяц службы серая, отсрочка — без переноса ----------
    const wed = await ev(pg, () => {
      const out = {}; __noSvc(); const P = living(__ids.P);
      if (typeof engage359 !== 'function') return { none: 1 };
      P.married = false; s.wed359 = s.wed359 || {}; s.wed359.eng = null;
      __svc(12, 0); engage359(P, 'hero'); const W = s.wed359.eng; W.at = s.clock.ticks + 3;
      const until = s.news333.dr.serve.t0 + 12;
      out.items = decisionItems24().filter(i => i?.ref?.kind === 'w359').map(i => i.note || '').join(' | ');
      out.win = __win(() => wedMenu359());
      out.dates = (out.win.o || []).filter(o => /^Дата/.test(o.l));
      out.atStored = W.at; out.eff = typeof wedAt417 === 'function' ? wedAt417(W) : null; out.until = until;
      __noSvc(); out.effHome = typeof wedAt417 === 'function' ? wedAt417(W) : null;
      return out;
    });
    check(wed.none || wed.eff === wed.until && wed.effHome === wed.atStored && wed.dates?.some(o => o.d && /на службе до/.test(o.w)), '10. дата свадьбы — после службы (чистая функция), «Дата · …» на месяц службы серая; без службы — прежняя дата', wed);

    // ---------- 11. Месяц перед службой и ход месяца ----------
    const pre = await ev(pg, () => {
      const out = {}, toasts = []; const tb = toast; window.toast = m => { toasts.push(String(m)); };
      try {
        __noSvc(); s.news333.dr = { n: 1, plan: { k: 1, t0: s.clock.ticks + 1, m: 6, cc: s.country, pay: 0, part: 0, buy: 0, ask: s.clock.ticks, until: s.clock.ticks } };
        out.dutyNow = onDuty417(s.clock.ticks); out.dutyNext = onDuty417(s.clock.ticks + 1);
        toasts.length = 0; out.move = __win(() => moveOptions68('family', 'x')); out.moveToast = toasts.slice();
        toasts.length = 0; try { rentHouse41({}); } catch (e) {} out.rentToast = toasts.slice();
        toasts.length = 0; out.club = joinClub19('photo'); out.clubToast = toasts.slice(); __close();
        __svc(12, 2);
        toasts.length = 0; time276.auto++; try { buyHouse41({}); } catch (e) {} finally { time276.auto--; } out.autoToast = toasts.slice();
        const x = { id: 'task-417p', kind: 'hobby', label: 'Фотография', duration: 2, progress: 0, hours: 2, state: 'paused', svc417: 'planned' }; s.clock.tasks.push(x);
        out.list = taskList05(); toasts.length = 0; pauseTask05('task-417p'); out.paused = x.state; out.pauseToast = toasts.slice();
        s.clock.tasks = s.clock.tasks.filter(t => t !== x);
        const F = living(__ids.F); out.place = __win(() => meetingsMenu53(F.id)).t;
        __noSvc(); s.news333.dr = { n: 1, plan: { k: 1, t0: s.clock.ticks + 1, m: 6, cc: s.country, pay: 0, part: 0, buy: 0, ask: s.clock.ticks, until: s.clock.ticks } };
        out.placeSoon = __win(() => meetingsMenu53(F.id)).t;
        __noSvc();
      } finally { window.toast = tb; }
      return out;
    });
    check(pre.dutyNow === false && pre.dutyNext === true && !pre.moveToast.some(m => /службе/.test(m)) && pre.move?.h !== 'Вы на службе' && !pre.rentToast.some(m => /службе/.test(m)), '11. месяц перед службой: переезд («Уехать из страны») и аренда — без замка', pre);
    check(pre.club === false && pre.clubToast.some(m => /служба до/.test(m)), '11. месяц перед службой: новое дело с часами (клуб) — нельзя, «С … — служба до …»', pre);
    check(!pre.autoToast.some(m => /службе/.test(m)), '11. ход месяца и очередь (time276.auto) — без замка и тоста', pre.autoToast);
    check(/<button class="small" disabled title="Вы на службе до [^"]+">Продолжить<\/button>/.test(pre.list || '') && pre.paused === 'paused', '11. «Продолжить» у дела на паузе службы — серая с причиной, дело не продолжается', { list: (pre.list || '').slice(0, 600), paused: pre.paused });
    check(/в части/.test(pre.place || '') && !/в части/.test(pre.placeSoon || '') && /Скоро вы уходите на службу/.test(pre.placeSoon || ''), '11. тексты: на службе — «в части», в месяц перед — без «в части»', pre);

    check(!errors.length, 'нет ошибок страницы', errors.join(' | '));
    await ctx.close();
  } catch (e) { check(false, 'исключение теста', String(e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
