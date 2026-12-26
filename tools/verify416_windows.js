// Проверки сборки 416 «Жильё на телефоне и праздник на службе» (fixes416.js, fixes416.css): герой не дома в месяц праздника
// (служба 333, стража, лечение, языковая программа, поездка) — без гостей и ужина дома; окно аренды на телефоне.
//   node tools/verify416_windows.js            — с индексом цен 294
//   INF=off node tools/verify416_windows.js    — без индекса
//   BASE=1 — index.html без fixes416*: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__fix416On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes416(-data)?\.js[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="fixes416\.css[^"]*">/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['wed359', 'bday361', 'fix416'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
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
  // Служба 333: идёт с тика t0 на m месяцев.
  window.__svc = (m = 18, back = 2) => {
    s.news333 = s.news333 && s.news333.v === 333 ? s.news333 : { v: 333 };
    s.news333.dr = { serve: { k: 'army', t0: s.clock.ticks - back, m, cc: s.country, pay: 0, part: 0, buy: 0, until: s.clock.ticks - back } };
  };
  window.__noSvc = () => { if (s.news333?.dr) s.news333.dr = {}; };
  window.__opts = () => __labels();
  window.__setup = () => { __adult({ age: 20 }); if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; s.birthMonth = (s.clock.month + 1) % 12; if (!s.wed359) __month(); s.birthMonth = (s.clock.month + 1) % 12; __close(); };
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes416' : 'код: fixes416') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('fixes416.js'), d = order.indexOf('fixes416-data.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && j < f && j > order.indexOf('launch414.js') && j > order.indexOf('fixes413.js') && ORD.tail(order, j, f), '0. fixes416*.js — после 413/414, перед fixes27590*.js', order.slice(j - 2, j + 3));
      check(BASE || /<link rel="stylesheet" href="fixes416\.css\?v=416">/.test(INDEX0) && INDEX0.indexOf('fixes416.css') > INDEX0.indexOf('oil39340.css'), '0. fixes416.css — после oil39340.css');
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['fixes416.js', 'fixes416-data.js', 'fixes416.css'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes416.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /heroAway416/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-416.txt')), '0. CLAUDE.md и CHANGES-416.txt');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361'], index });
        await ev(pg, EXTRA);
        const r = await ev(pg, () => { __setup(); __svc(); for (let i = 0; i < 14; i++) __month(); return SNAP().replace(/"savedAt":"[^"]*"/g, '"savedAt":0'); });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEX), B = await run(NOFILES);
      const firstDiff = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string') return JSON.stringify([a, b]).slice(0, 300); let i = 0; while (i < a.length && a[i] === b[i]) i++; return i + ': ' + a.slice(Math.max(0, i - 160), i + 80) + ' ≠ ' + b.slice(Math.max(0, i - 20), i + 80); };
      check(!A.errors.length && typeof A.r === 'string' && A.r === B.r, '1. без __fix416On — s побайтово как без файлов (служба, 14 мес.)', A.errors.join(' | ') || firstDiff(A.r, B.r));
    }

    const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361', 'fix416', 'char382'] });
    await ev(pg, EXTRA);

    // ---------- 2. heroAway416 ----------
    const ha = await ev(pg, () => {
      __setup(); const out = {};
      out.home = typeof heroAway416 === 'function' ? heroAway416(s.clock.ticks) : 'nofn';
      __svc(18, 2); out.svc = heroAway416(s.clock.ticks); out.svcLater = heroAway416(s.clock.ticks + 30); out.svcAt = heroAway416(s.clock.ticks + 3);
      __noSvc();
      s.ill281 = { plan: { st: 'treat', end: s.clock.ticks + 2 } }; out.hosp = heroAway416(s.clock.ticks + 1); s.ill281 = null;
      return out;
    });
    check(ha.home === null && ha.svc?.why === 'service' && ha.svc.text === 'на службе' && ha.svc.until > 0 && ha.svcAt?.why === 'service' && ha.svcLater === null && ha.hosp?.why === 'hospital', '2. heroAway416: дома null, служба — {why:service, text:«на службе», until}, после службы — дома, лечение — hospital', ha);

    // ---------- 3. Свой день рождения 359 на службе ----------
    const bd = await ev(pg, () => {
      const out = {};
      __svc(18, 2); s.cash = c().cost;
      out.item = !!decisionItems24().find(i => i?.ref?.kind === 'w359' && i.ref.id === 'bd');
      openDecision24('w359', 'bd'); out.opts = __opts(); out.text = __modal(); __close();
      out.pickParty = bdPick359('party', s.age + 1, [], 0);
      openDecision24('w359', 'bd'); const m = new Set(s.log); out.click = __click(/^Позвонить домой/); __close();
      out.how = s.wed359.bd?.how;
      const age = s.age + 1; s.age = age; bday359(age);
      out.rec = s.log.filter(e => !m.has(e)).map(e => e.title + ': ' + e.text);
      return out;
    });
    check(bd.item && Array.isArray(bd.opts) && !bd.opts.some(o => /^(Позвать гостей|Отметить с близкими)/.test(o)), '3. окно «Ваш день рождения» на службе — без «Позвать гостей» и ужина дома', bd);
    check(bd.opts?.some(o => /^Отметить в части/.test(o)) && bd.opts.some(o => /^Позвонить домой/.test(o)) && /на службе/.test(bd.text || ''), '3. на службе — «Отметить в части», «Позвонить домой», «на службе» в окне', bd);
    check(bd.pickParty === false && bd.how === 'call' && bd.rec?.some(r => /^Ваш день рождения · /.test(r) && /позвонили домой/.test(r)), '3. гостей выбрать нельзя; «Позвонить домой» — запись в день рождения', bd);

    // 3б. Подсказка 382 — только из того, что есть в окне.
    const hint = await ev(pg, () => {
      __svc(18, 2); s.age = 20; s.birthMonth = (s.clock.month + 1) % 12; if (s.wed359) { s.wed359.bd = null; s.wed359.bdy = null; }
      openDecision24('w359', 'bd');
      return new Promise(r => setTimeout(() => { const t = __modal(); const o = __opts(); __close(); const m = t.match(/выберете: «([^»]+)»/); r({ m: m && m[1], o }); }, 50));
    });
    check(!hint.m || hint.o.some(o => o.replace(/\s+/g, ' ').startsWith(hint.m.replace(/\s+/g, ' ').split(' · ')[0])) && !/Позвать гостей|Отметить с близкими/.test(hint.m), '3б. подсказка «скорее всего, выберете» — из вариантов окна', hint);

    // 3в. Дома — как было.
    const home = await ev(pg, () => {
      __noSvc(); s.age = 20; s.birthMonth = (s.clock.month + 1) % 12; if (s.wed359) { s.wed359.bd = null; s.wed359.bdy = null; } s.cash = c().cost;
      openDecision24('w359', 'bd'); const o = __opts(); __close(); return o;
    });
    check(Array.isArray(home) && home.some(o => /^Позвать гостей/.test(o)) && home.some(o => /^Отметить с близкими/.test(o)) && !home.some(o => /^Отметить в части|^Позвонить домой/.test(o)), '3в. дома — окно как было', home);

    // 3г. Праздник с гостями выбран раньше, а в день рождения — служба: «устроили позже».
    const late = await ev(pg, () => {
      __noSvc(); s.age = 20; s.birthMonth = (s.clock.month + 1) % 12; if (s.wed359) { s.wed359.bd = null; s.wed359.bdy = null; } s.cash = c().cost;
      const ok = bdPick359('family', 21, [], bdPrice359('family', 0));
      __svc(18, 0); const m = new Set(s.log); s.age = 21; bday359(21);
      return { ok, rec: s.log.filter(e => !m.has(e)).map(e => e.title + ': ' + e.text) };
    });
    check(late.ok && late.rec?.some(r => /позже, когда вернулись/.test(r)), '3г. праздник выбран до службы — запись «устроили позже»', late);

    // ---------- 4. Новоселье, годовщина партнёра, праздник ребёнка — то же правило ----------
    const other = await ev(pg, () => {
      const out = {}; __noSvc(); s.age = 26; s.cash = c().cost * 3;
      const z = s.wed359; z.hw = { key: homeKey359(), t: s.clock.ticks, until: s.clock.ticks + 3, st: 'open' };
      openDecision24('w359', 'hw'); out.hwHome = __opts(); __close();
      __svc(18, 2);
      openDecision24('w359', 'hw'); out.hwSvc = __opts(); __close();
      out.hwPick = hwPick359([], 0);
      // день рождения партнёра
      const P = __person('Партнер', 80, 26, 'f'); P.birthMonth = s.clock.month; P.inner.trust = 80;
      const key = (decisionItems24().find(i => i?.ref?.kind === 'w359' && /^pb\|/.test(i.ref.id)) || {}).ref?.id;
      out.pdKey = key;
      if (key) { openDecision24('w359', key); out.pdSvc = __opts(); __close(); __noSvc(); openDecision24('w359', key); out.pdHome = __opts(); __close(); __svc(18, 2); out.pdDinner = pdDo359(key, 'dinner', 0); }
      // ребёнок 7 лет, живёт с вами
      const k = __kid(7, 'f'); const e = { p: k, k: 7, key: 'k|' + k.id + '|' + s.year, y: s.year };
      out.kidSvc = kidOpts361(e).map(o => o.how);
      __noSvc(); out.kidHome = kidOpts361(e).map(o => o.how);
      return out;
    });
    check(other.hwHome?.some(o => /^Позвать на новоселье/.test(o)) && other.hwSvc && !other.hwSvc.some(o => /^Позвать на новоселье/.test(o)) && other.hwPick === false, '4. новоселье: дома — «Позвать на новоселье», на службе — нет', other);
    check(other.pdKey && other.pdHome?.some(o => /^Устроить праздник/.test(o)) && !other.pdSvc?.some(o => /^Устроить праздник|^Отметить вдвоём/.test(o)) && other.pdSvc?.some(o => /^Позвонить и поздравить/.test(o)) && other.pdDinner === false, '4. день рождения партнёра: на службе — «Позвонить и поздравить», без праздника', other);
    check(other.kidHome?.includes('home') && other.kidSvc && !other.kidSvc.some(h => ['home', 'out', 'trip', 'family'].includes(h)) && other.kidSvc.includes('call') && other.kidSvc.includes('parcel'), '4. праздник ребёнка: на службе — позвонить или отправить подарок', other);

    check(!errors.length, '5. без ошибок страницы', errors.join(' | '));
    await ctx.close();

    // ---------- 6. Окно аренды на 390 px: содержимое не уходит выше края бумаги и под «×» ----------
    for (const theme of ['day', 'night']) {
      const P = await page(browser, { flags: ['wed359'], w: 390, h: 844, theme });
      await ev(P.pg, EXTRA);
      const g = await ev(P.pg, () => new Promise(res => {
        __adult({ age: 24 }); s.cash = c().cost * 4; render(); rentalMenu();
        setTimeout(() => {
          const m = $('#modal'), bar = m.querySelector('.modal-closebar38');
          const sc = [m, ...m.querySelectorAll('*')].find(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 20) || m;
          const out = { offers: m.querySelectorAll('button.offer27525').length, sc: sc === m ? 'modal' : sc.className };
          const bad = [];
          for (const y of [300, 700, 1200, 2000]) {
            sc.scrollTop = y;
            const R = m.getBoundingClientRect(), B = bar ? bar.getBoundingClientRect() : { bottom: R.top };
            const top = Math.max(R.top, B.bottom);
            // Текст карточек, который виден в окне: его верх не выше нижнего края полосы «×» (и верха бумаги).
            for (const el of m.querySelectorAll('button.offer27525 .t316, button.offer27525 small, button.offer27525 .p316')) {
              const r = el.getBoundingClientRect(); if (r.bottom <= R.top || r.top >= R.bottom) continue;
              if (r.top < top - 1) {
                // Текст выше нижнего края полосы «×»: его должна закрывать полоса — непрозрачная (фон-бумага),
                // от верха окна и во всю ширину текста.
                // Первые 8 px — рваный край окна (clip-path): там ничего не видно и попадания нет.
                if (r.bottom <= R.top + 8) continue;
                const x = Math.min(R.right - 2, Math.max(R.left + 2, r.left + 4)), yy = Math.max(R.top + 8, r.top + 2);
                const hit = document.elementFromPoint(x, yy), cs = bar ? getComputedStyle(bar) : null;
                const covered = bar && hit && bar.contains(hit) && cs.backgroundImage !== 'none' && B.top <= R.top + 1 && B.left <= r.left + 1 && B.right >= Math.min(r.right, R.right) - 1;
                if (!covered) bad.push({ y, t: el.textContent.slice(0, 20), top: Math.round(r.top), edge: Math.round(top), bar: cs && cs.backgroundImage.slice(0, 20), bt: Math.round(B.top), mt: Math.round(R.top) });
              }
            }
          }
          out.bad = bad;
          const img = m.querySelector('button.offer27525 img.thumb27525'), btn = img && img.closest('button');
          if (img) { const a = img.getBoundingClientRect(), b = btn.getBoundingClientRect(); out.imgW = Math.round(a.width); out.btnW = Math.round(b.width); out.bg = getComputedStyle(img).backgroundColor; const bc = getComputedStyle(btn, '::before'); out.dots = bc.content === 'none' || bc.display === 'none' ? 'none' : bc.backgroundImage.slice(0, 40); }
          out.btnBg = btn ? getComputedStyle(btn).backgroundColor : '';
          res(out);
        }, 400);
      }));
      check(g.offers > 0 && Array.isArray(g.bad) && !g.bad.length, `6. аренда 390 px (${theme}): текст карточек не виден выше края и под «×» при прокрутке`, g);
      check(BASE || g.imgW >= g.btnW - 1 && /rgba\(0, 0, 0, 0\)|transparent/.test(g.bg) && !/radial/.test(g.dots || ''), `6. аренда 390 px (${theme}): картинка во всю ширину, без серой подложки и растра`, g);
      check(!P.errors.length, `6. без ошибок страницы (${theme})`, P.errors.join(' | '));
      await P.ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
