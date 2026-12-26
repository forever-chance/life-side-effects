// Проверки сборки 561 «Хвосты: служба и клички»: на службе нет помощи родителей, подарка транспорта, краж и зимней
// мысли; после службы — как было; прогноз не меняется; клички ae, ph, ke, ar, kz — по 25–40 на вид и пол.
//   node tools/verify561_tails.js   (INF=off — без индекса; BASE=1 — без fixes561* и с прежними кличками: падает)
// Заготовка страницы — из verify417_service.js.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes561(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'ru', seed = 561, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['fix416', 'fix417', 'cult437', 'fix561'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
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

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes561' : 'код: fixes561') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение и клички ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('fixes561.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(order.indexOf('fixes561-data.js') === j - 1 && j > order.indexOf('pet556.js') && j < f && ORD.tail(order, j, f), '0. fixes561*.js — после pet556.js, перед fixes27590*.js');
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(['fixes561.js', 'fixes561-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json');
      check(require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 432), '0. кэш 317.432');
      const src = fs.readFileSync(path.join(ROOT, 'fixes561.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const t = fs.readFileSync(path.join(ROOT, 'names271-data.js'), 'utf8');
      let D = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
      if (BASE) D = JSON.parse((() => { const o = require('child_process').execSync('git show ' + (process.env.REF || 'c2c5a69f') + ':names271-data.js', { cwd: ROOT, maxBuffer: 1 << 26 }).toString(); return o.slice(o.indexOf('{'), o.lastIndexOf('}') + 1); })());
      const bad = [], size = [];
      for (const cc of ['ae', 'ph', 'ke', 'ar', 'kz']) for (const k of ['cat', 'dog', 'rabbit']) for (const g of ['m', 'f']) {
        const L = D.countries[cc].pets[k + ':' + g] || [];
        if (L.length < 25 || L.length > 40) size.push(cc + ':' + k + ':' + g + ' ' + L.length);
        for (const n of L) if (!/^[А-Яа-яЁё][А-Яа-яЁё \-']*$/.test(n) || /^(Негр|Блэки|Браун|Чинит|Морен|Морит|Чина$|Тано$|Флако|Пича$|Чёрн|Бел(ый|ая)$)/.test(n)) bad.push(cc + ':' + n);
        if (new Set(L.map(x => x.toLowerCase())).size !== L.length) bad.push(cc + ':' + k + ':' + g + ' повтор');
      }
      check(!size.length, '0. клички ae, ph, ke, ar, kz — по 25–40 на вид и пол', size);
      check(!bad.length, '0. клички кириллицей, без повторов и без кличек о внешности и происхождении', bad);
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { index, seed: 5611, flags: ['fix416', 'fix417', 'cult437'] });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __setup(); __people(); __svc(14, 0);
          offerVehicleGift56(null, true); createIncident56(); justiceNewTheft91('burglary');
          for (let i = 0; i < 18 && !s.dead; i++) { createIncident56(); __month(); }
          return SNAP().replace(/"savedAt":"[^"]*"/g, '');
        });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(typeof a.r === 'string' && a.r === b.r, '1. без флага: s побайтово как без fixes561', a.r?.error || b.r?.error || '');
      check(!a.errors.length, '1. ошибок страницы нет', a.errors.slice(0, 3));
    }

    // ---------- 2. На службе и после неё ----------
    {
      const { pg, ctx, errors } = await page(browser, { seed: 5612 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __grow(20); thought277.auto.base = 0; __close(); __people();
        s.job = null; s.cash = 0;
        for (const p of parents17()) { p.privateCash = c().cost * 10; if (p.inner) p.inner.trust = 90; if (p.job) p.job.salary = c().wage * 5; }
        const items = () => decisionItems24().map(i => i.ref.kind);
        const out = {};
        const thief = () => { const k = []; for (let i = 0; i < 400; i++) { const q = pickIncident112(['phone', 'wallet', 'bikeTheft', 'ankle']); k.push(q); } return k; };
        const state = () => ({
          living: !!livingOffer68(), item: items().includes('living68'),
          theft: thief(),
          think: (() => { const m = s.clock.month; let n = 0; for (let k = 0; k < 12; k++) { s.clock.month = k; n += thoughtCands437().length; } s.clock.month = m; return n; })()
        });
        out.before = state();
        __svc(18, 2);
        out.duty = onDuty417(s.clock.ticks);
        out.on = state();
        out.gift = offerVehicleGift56(null, true);
        out.gifts = transportState56().gifts.length;
        const stolen = s.log.length, money = s.cash;
        out.burg = ['burglary', 'bag', 'carItems'].map(k => justiceNewTheft91(k));
        out.moneySame = s.cash === money && s.log.length === stolen;
        out.inc = []; for (let i = 0; i < 60; i++) { incidents56().lastEvent = -99; incidents56().events = []; incidents56().injury = null; const q = createIncident56(); if (q) out.inc.push(q.kind); }
        out.trans = __win(() => transportMenu56());
        out.help = __win(() => livingMenu68());
        const fc = JSON.stringify(forecast27514());
        window.__fix561On = false; const fc0 = JSON.stringify(forecast27514()); window.__fix561On = true;
        out.fc = fc === fc0;
        for (let i = 0; i < 12; i++) { __month(); out.monthItem = out.monthItem || items().includes('living68') || items().includes('vehicle56'); }
        out.thefts = (s.incidents56?.events || []).filter(q => q.created > s.news333.dr.serve.t0 && ['phone', 'wallet', 'bikeTheft'].includes(q.kind) && q.created > 0 && q.status === 'offered').length;
        __noSvc(); s.job = null; s.cash = 0; s.students68 && (s.students68.offer = null);
        for (const p of parents17()) p.privateCash = c().cost * 10;
        out.after = state();
        out.bad = __bad().slice(0, 5);
        return out;
      });
      if (r.error) check(false, '2. прогон', r.error);
      else {
        check(r.duty, '2. герой на службе');
        check(r.before.living && r.before.item, '2. до службы предложение помощи есть', r.before);
        check(!r.on.living && !r.on.item, '2. на службе помощи родителей нет ни предложения, ни пункта', r.on);
        check(r.after.living, '2. после службы предложение снова есть', r.after);
        check(r.gift === null && r.gifts === 0, '2. подарок транспорта на службе не приходит', [r.gift, r.gifts]);
        check(r.burg.every(x => x === null) && r.moneySame, '2. краж из жилья, машины и сумки нет', r.burg);
        check(!r.on.theft.some(k => ['phone', 'wallet', 'bikeTheft'].includes(k)) && r.on.theft.includes('ankle') && r.before.theft.includes('phone'), '2. выбор происшествия: кражи на службе не выпадают');
        check(!r.inc.some(k => ['phone', 'wallet', 'bikeTheft'].includes(k)) && !r.thefts, '2. 60 происшествий и 12 месяцев службы — без краж', r.inc);
        check(r.before.think > 0 && r.on.think === 0, '2. зимней мысли на службе нет (до службы есть)', [r.before.think, r.on.think]);
        check(__gray0(r.trans, /Спросить про старый транспорт/) || !r.trans.o.some(o => /Спросить про старый/.test(o.l)), '2. «Спросить про старый транспорт» серое', r.trans.o);
        check(__gray0(r.help, /Договориться о ежемесячной помощи/), '2. «Договориться о помощи» серое с причиной', r.help.o);
        check(r.fc, '2. прогноз «Финансов» не меняется');
        check(!r.monthItem, '2. в месяцы службы пунктов помощи и подарка нет');
        check(!r.bad.length, '2. без NaN', r.bad);
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
