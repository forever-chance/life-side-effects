// Проверки сборки 331 «Профиль страны и нормы» (country331-data.js, country331.js, country331-win.js).
//   node tools/verify331_country.js            — с индексом цен 294
//   INF=off node tools/verify331_country.js    — без индекса
//   BASE=1 — index.html без country331*.js: проверки нового поведения падают (так было до 331).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение (порядок, офлайн-список, кэш, director), text_audit, без Math.random и lookbehind, документы.
//  1. Профиль: 25 стран, norm331 по году (шаги), прежние таблицы (316, 303, 311, 289) без дублей, norm2772 из профиля.
//  2. Бедствия: окно через очередь (поле q.n), числа на кнопке = списание, рассрочка — счёт с графиком, «как есть» —
//     цена жилья ниже; съёмщик — вещи; тяжёлое без родных — «пожить у родных» серая; срок — «как есть»; ребёнок — запись.
//  3. Нормы: давление «когда свадьба / дети» (in — есть, nl — нет), развод — напряжение родителей по стране, отпуск (de).
//  4. Работа: входящие 297 × hop, повышение — неполная ставка там, где сидят допоздна.
//  5. Карточка «Как здесь принято»; месяц, окна и отрисовка не тратят Math.random; NaN нет.
//  7. 331.1: Испания — доля срочных по году (fixed305), Таиланд — каникулы март–май, 308 — Франция и Китай.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="country331(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', seed = 331, gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth(); 
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; } return p; };
    window.__adult = (age = 32) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__kid = (age = 10) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 70, 38, 'f'), F = __person('Отец', 70, 40, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      delete s.clubs19;
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    // Захват окна: заголовок, текст и варианты, которые дошли до show (со всеми подменами).
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 2; P.cohabit = false; P.inner.trust = o.trust ?? 70; P.inner.strain = o.strain ?? 10; return P; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


const CCS = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без country331*.js' : 'код: country331*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const f = order.indexOf('fixes27592.js'), d = order.indexOf('country331-data.js'), j = order.indexOf('country331.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f && j === d + 1 && k > j && ORD.tail(order, j, k) && ORD.tail(order, f, d), '0. country331-data.js и country331.js — после fixes27592.js (и habits2811*.js), перед fixes27590*.js и forks306.js', order.slice(f - 1, k + 1));
      const w = order.indexOf('country331-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || w > 0 && w < g, '0. country331-win.js — до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['country331.js', 'country331-data.js', 'country331-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(7[8-9]|[8-9]\d|1\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.78 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /pendingClass277\.dis331='answer'/.test(dd) && /noticeClass277\.dis331='ordinary'/.test(dd) && /thought277\.own\.press331=12/.test(dd) && /director277-data\.js\?v=317\.(7[8-9]|[8-9]\d|1\d\d)/.test(INDEX0), '0. director277-data.js: окно, пункт, мысли 331; ?v= поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'country331-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'country331-data\.js'/.test(ta), '0. country331-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('country331.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.country331/.test(src), '0. продолжение 274 снимает s.country331');
      check(BASE || /country331/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-331.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/countries/texts-331.md')) && fs.existsSync(path.join(ROOT, 'docs/plans/countries/check-331.md')), '0. CLAUDE.md, CHANGES-331.txt, texts-331.md, check-331.md');
    }

    // ---------- 1. Профиль ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, (CCS) => {
        const out = {};
        if (typeof norm331 !== 'function') return { none: true };
        out.all = CCS.filter(cc => !(country331[cc] && ['c','src','work','fam','ax','risk','ins','cat','draft','who','how'].every(k => k in country331[cc])));
        out.keys = CCS.filter(cc => !['work.h','work.ot','work.vac','work.hop','fam.kids','fam.press','fam.div','risk.fire','risk.flood','draft'].every(k => Number.isFinite(norm331(cc, k, 2030))));
        out.kr = [norm331('kr','work.h',1995), norm331('kr','work.h',2030)];
        out.ru = [norm331('ru','draft',1995), norm331('ru','draft',2020)];
        out.mx = [norm331('mx','work.vac',2010), norm331('mx','work.vac',2024)];
        out.wed = JSON.stringify(norm331('jp','fam.wed')) === JSON.stringify(romance316Country.jp.wed);
        out.leave = JSON.stringify(norm331('es','fam.leave')) === JSON.stringify([parents303Country.es.m, parents303Country.es.f]);
        out.multi = norm331('in','fam.multi') === elder311Country.in.multi;
        out.axes = CCS.every(cc => normAxes2772.every(a => { const v = norm2772(cc, a, 2030); return Number.isFinite(v) && v >= -1 && v <= 1; }));
        out.fam = [norm2772('in','family',2030), norm2772('nl','family',2030)];
        out.conf = CCS.filter(cc => !['A','B','C'].includes(country331[cc].c));
        return out;
      }, CCS);
      if (r.error || r.none) check(false, '1. профиль', r.error || 'нет norm331');
      else {
        check(r.all.length === 0 && r.keys.length === 0, '1. профиль на все 25 стран, ключи читаются', [r.all, r.keys]);
        check(r.conf.length === 0, '1. уверенность A/B/C у каждой страны', r.conf);
        check(r.kr[0] > r.kr[1] && r.ru[0] === 24 && r.ru[1] === 12 && r.mx[0] === 6 && r.mx[1] === 12, '1. norm331 — шаги по году (неделя Кореи, служба в России, отпуск в Мексике)', [r.kr, r.ru, r.mx]);
        check(r.wed && r.leave && r.multi, '1. брак, уход от родителей, многопоколенный дом — из прежних таблиц 316, 303, 311');
        check(r.axes && r.fam[0] > .5 && r.fam[1] < -.5, '1. norm2772 — из профиля (−1…1; Индия семья ≫ Нидерланды)', r.fam);
      }
      check(!errors.length, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Бедствия ----------
    for (const mode of ['own', 'rent']) {
      const { pg, ctx, errors } = await page(browser, { country: 'jp' });
      const r = await ev(pg, (mode) => {
        const out = {};
        if (typeof month331 !== 'function') return { none: true };
        __adult(35);
        if (mode === 'own') {
          const p = { id: 'p331', type: 'apartment', price: 300000, country: s.country, city: residenceCity(), rented: false };
          s.properties = [p]; Object.assign(s.housing, { mode: 'own', propertyId: 'p331', active: true });
        }
        out.kind = homeKind331();
        const st = st331(); st.t0 = s.clock.ticks - 100; st.last = -999; st.mt = null;
        country331Cfg.dis.rate = 1e7; country331Cfg.dis.sev.p = [0, 1, 0];
        const R = __rand(); s.pending = []; month331(); out.monthRand = R();
        out.q = s.pending.find(q => q.type === 'dis331') || null;
        out.plan = st.dis && { kind: st.dis.kind, sev: st.dis.sev, dmg: st.dis.dmg, cost: st.dis.cost, temp: st.dis.temp };
        out.rec = s.log[0]?.title;
        out.items = decisionItems24().some(i => i.ref?.kind === 'dis331');
        // окно через очередь
        const R1 = __rand(); resolvePending(); out.open = $('#modal').open; out.winRand = R1();
        out.btns = [...document.querySelectorAll('#modal button')].map(b => (typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent).trim()).filter(Boolean).slice(0, 8);
        if ($('#modal').open) closeModal();
        const P = st.dis, opts = disOpts331(P); out.opts = opts.map(o => ({ label: o.label, disabled: !!o.disabled }));
        s.cash = 1e7; const c0 = s.cash, d0 = (s.debts || []).length;
        const R2 = __rand(); disOpts331(P)[0].fn(); out.payRand = R2();
        out.paid = Math.round(c0 - s.cash); out.need = P.cost + P.temp; out.closed = !st.dis && !s.pending.some(q => q.type === 'dis331');
        out.recPick = s.log[0]?.title;
        // рассрочка / как есть
        st.mt = null; st.last = -999; s.clock.ticks++; month331(); const P2 = st.dis;
        if (P2) {
          if (mode === 'own') { const pr0 = s.properties[0].price; disOpts331(P2)[1].fn(); const d = s.debts.slice(d0).find(d => d.billKind32 === 'disaster331'); out.bill = d && { bal: d.balance, mon: Math.round(d.repayment35.monthly), need: P2.cost + P2.temp };
            st.mt = null; st.last = -999; s.clock.ticks++; month331(); const P3 = st.dis; if (P3) { disOpts331(P3)[2].fn(); out.keep = s.properties[0].price < pr0; } }
          else { const m0 = s.mood; disOpts331(P2)[1].fn(); out.make = s.log[0]?.title; }
        }
        // тяжёлое без родных: «пожить у родных» серая (съёмщик), «как есть» серая (своё)
        country331Cfg.dis.sev.p = [0, 0, 1]; s.people = s.people.filter(p => !(typeof kinTree27590 === 'function' ? kinTree27590(p) : relative2757(p)));
        st.mt = null; st.last = -999; s.clock.ticks++; month331(); const P4 = st.dis;
        out.severe = P4 && { months: P4.months, temp: P4.temp, opts: disOpts331(P4).map(o => ({ label: o.label, disabled: !!o.disabled })) };
        // срок вышел — «как есть»
        if (P4) { s.clock.ticks = P4.until; st.mt = null; st.last = s.clock.ticks; month331(); out.expired = !st.dis && (mode === 'own' ? /рассрочку/.test(s.log[0]?.title || '') : /Обходитесь/.test(s.log[0]?.title || '') && /временном жилье/.test(s.log[0]?.text || '')); out.expT = s.log[0]?.title + ' / ' + s.log[0]?.text; }
        out.bad = __bad();
        return out;
      }, mode);
      if (r.error || r.none) check(false, '2. бедствие (' + mode + ')', r.error || 'нет month331');
      else {
        check(r.kind === mode && r.q && r.q.n != null && r.q.id == null, '2. ' + mode + ': бедствие ставит окно dis331 (поле n, не id)', r);
        check(r.items && /Пожар дома|Дом затопило|Землетрясение|Ураган|Лесной пожар/.test(r.rec || ''), '2. ' + mode + ': запись о бедствии и пункт «Ожидают ответа»', r.rec);
        check(r.open && r.btns.length >= 2, '2. ' + mode + ': окно открывается через resolvePending', r.btns);
        check(r.paid === r.need && r.closed && r.recPick, '2. ' + mode + ': число на кнопке = списание, окно и пункт закрыты', [r.paid, r.need, r.recPick]);
        check(r.monthRand === 0 && r.winRand === 0 && r.payRand === 0, '2. ' + mode + ': месяц, окно и ответ не тратят Math.random', [r.monthRand, r.winRand, r.payRand]);
        if (mode === 'own') {
          check(r.bill && r.bill.bal === Math.round(r.bill.need) && r.bill.mon === Math.round(r.bill.need / 12), '2. own: рассрочка — счёт bill32 с графиком на 12 мес.', r.bill);
          check(r.keep === true, '2. own: «Оставить как есть» — жильё дешевле', r.keep);
          check(r.severe && r.severe.months >= 2 && r.severe.temp > 0 && r.severe.opts[2].disabled, '2. own: тяжёлое без родных — временное жильё в сумме, «как есть» серая', r.severe);
        } else {
          check(/Обходитесь/.test(r.make || ''), '2. rent: «Обойтись» — запись', r.make);
          check(r.severe && r.severe.opts[1].disabled && /Переехать/.test(r.severe.opts[2].label), '2. rent: тяжёлое без родных — «Пожить у родных» серая, «Переехать насовсем» есть', r.severe);
        }
        check(r.expired, '2. ' + mode + (mode === 'own' ? ': тяжёлое без ответа до срока — ремонт в рассрочку (не серая «как есть»)' : ': тяжёлое без ответа, родных нет — обойтись, временное жильё в рассрочку (не «у родных»)'), r.expT);
        check(!r.bad.length, '2. ' + mode + ': NaN нет', r.bad);
      }
      check(!errors.length, '2. ошибок страницы нет (' + mode + ')', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'jp' });
      const r = await ev(pg, () => {
        if (typeof month331 !== 'function') return { none: true };
        __kid(12); const st = st331(); st.t0 = -100; st.last = -999; st.mt = null; country331Cfg.dis.rate = 1e7;
        s.pending = []; const n0 = s.log.length; month331();
        return { q: s.pending.some(q => q.type === 'dis331'), rec: s.log.length > n0 ? s.log[0].text : null, hist: st.hist.length };
      });
      if (r.error || r.none) check(false, '2. ребёнок', r.error || 'нет');
      else check(!r.q && /хозяева|коснулось/.test(r.rec || '') && r.hist === 1, '2. у родителей (ребёнок) — только запись, без окна', r);
      check(!errors.length, '2. ошибок страницы нет (ребёнок)', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        if (typeof disChance331 !== 'function') return { none: true };
        const st = st331(); st.t0 = 0; st.last = -999;
        const out = {};
        const y = cc => { s.country = cc; let p = 0; for (const k of kinds331) p += rates331(cc)[k]; return p * 12 * 1000; };
        out.de = y('de'); out.jp = y('jp'); out.in = y('in');
        s.country = 'de';
        st.last = s.clock.ticks - 10; out.gap = disChance331(s.clock.ticks);
        return out;
      });
      if (r.error || r.none) check(false, '2. частота', r.error || 'нет');
      else check(r.de > 1 && r.de < 5 && r.jp > r.de && r.in > r.de && r.gap === 0, '2. частота: ‰ в год — Германия ' + (r.de || 0).toFixed(1) + ', Япония ' + (r.jp || 0).toFixed(1) + ', Индия ' + (r.in || 0).toFixed(1) + '; не чаще раза в 5 лет', r);
      check(!errors.length, '2. ошибок страницы нет (частота)', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3–5. Нормы ----------
    for (const cc of ['in', 'nl']) {
      const { pg, ctx, errors } = await page(browser, { country: cc, gender: 'f' });
      const r = await ev(pg, () => {
        if (typeof thoughtCands331 !== 'function') return { none: true };
        const out = {};
        __adult(31);
        s.people = s.people.filter(p => !['Мать', 'Отец'].includes(p.role));
        const M = __person('Мать', 60, 58, 'f'); M.inner.strain = 10;
        const P = __partner({ g: 'm' }); P.married = false; P.role = 'Друг';
        try { render(); } catch (e) {}
        const R = __rand();
        const c = thoughtCands331();
        out.press = c.filter(x => x.src === 'press331').map(x => ({ w: x.w, ...x.make() }));
        out.acts = out.press[0] ? acts331({ ...out.press[0], src: 'press331' }).map(a => a.label) : [];
        // в браке без детей — «когда внуки»
        P.role = 'Партнер'; P.married = true; P.cohabit = true;
        out.kids = thoughtCands331().filter(x => x.src === 'press331').map(x => x.make().sub);
        // развод
        out.rand = R();
        const s0 = M.inner.strain; endPair27579(P, 'test'); out.divStrain = M.inner.strain - s0; out.div = !!s.country331?.div;
        const R3 = __rand(); out.divTh = thoughtCands331().some(x => x.src === 'div331'); out.rand += R3();
        // отпуск
        s.job.tenure = 2; out.vac = vacKind331();
        // работа: повышение и входящие
        s.workHours = 20; out.promoPart = promoMul331(); s.workHours = 40; out.promoFull = promoMul331();
        let seen = null; const b0 = offers297.base; offers297._b = b0; Object.defineProperty(offers297, 'base', { configurable: true, get() { return this._b; }, set(v) { if (seen == null) seen = v; this._b = v; } });
        path16().lastInbound = s.clock.ticks; /* без броска: только множитель */
        try { inboundOffer(); } finally { delete offers297.base; offers297.base = b0; delete offers297._b; }
        out.inb = seen != null ? seen / b0 : 1; out.hop = norm331(s.country, 'work.hop'); out.base0 = offers297.base === b0;
        // карточка
        try { render(); } catch (e) {} const A = SNAP(), R2 = __rand(); const got = __cap(() => countryMenu331()); out.card = got && { t: got.t, n: (got.x || '').split('\n').length }; out.cardRand = R2(); out.cardDiff = __diff(A, SNAP());
        out.cat = actionCatalog24().some(a => a.id === 'country331');
        out.bad = __bad();
        return out;
      });
      if (r.error || r.none) check(false, '3. нормы (' + cc + ')', r.error || 'нет');
      else {
        if (cc === 'in') {
          check(r.press.length === 1 && r.press[0].sub === 'marry' && /^Мама /.test(r.press[0].text) && r.acts.length >= 1, '3. Индия, 31 год, без брака: мысль «когда свадьба» от мамы с кнопкой «Поговорить»', [r.press, r.acts]);
          check(r.kids.includes('kids'), '3. в браке без детей — «когда внуки»', r.kids);
          check(r.divStrain >= 4 && r.div && r.divTh, '3. развод в Индии — родители тяжело принимают (напряжение, мысль)', [r.divStrain, r.div, r.divTh]);
          check(r.inb === r.hop, '3. входящие 297 — шанс × hop страны', r.inb);
        } else {
          check(r.press.length === 0, '3. Нидерланды, 31 год, без брака: давления нет (норма брака 32,5 + 2)', r.press);
          check(r.divStrain < 4, '3. развод в Нидерландах — почти без напряжения', r.divStrain);
          check(!r.divTh, '3. Нидерланды: мысли о разводе нет', r.divTh);
          check(r.vac === 'vac', '3. Нидерланды: два года без отпуска — мысль «отпуск сгорает»', r.vac);
          check(r.promoPart < 1 && r.promoPart > .95 && r.promoFull === 1, '3. повышение: неполная ставка в Нидерландах — почти без потерь', [r.promoPart, r.promoFull]);
        }
        check(r.base0, '3. offers297.base после вызова прежний');
        check(r.rand === 0, '3. мысли и развод не тратят Math.random', r.rand);
        check(r.card && r.card.n > 10 && r.cardRand === 0 && !r.cardDiff.length && r.cat, '5. карточка «Как здесь принято» (в «Найти действие») не пишет и не тратит Math.random', [r.card, r.cardDiff]);
        check(!r.bad.length, '5. NaN нет', r.bad);
      }
      check(!errors.length, '3. ошибок страницы нет (' + cc + ')', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'jp' });
      const r = await ev(pg, () => { if (typeof promoMul331 !== 'function') return { none: true }; __adult(30); s.workHours = 20; const a = promoMul331(); s.workHours = 50; return { a, b: promoMul331() }; });
      if (r.error || r.none) check(false, '4. повышение jp', r.error || 'нет');
      else check(r.a < .85 && r.b > 1.05, '4. Япония: неполная ставка — шанс повышения ниже, сверх нормы — выше', r);
      check(!errors.length, '4. ошибок страницы нет (jp)', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. После проверки (Опус xhigh) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'th' });
      const r = await ev(pg, () => {
        if (typeof areaMul331 !== 'function') return { none: true };
        const out = {};
        // P2-1: район 288
        out.ha = (() => { __adult(30); const a = homeArea331(); return a && typeof a === 'object' ? a.kind : null; })();
        out.mul = [areaMul331('flood', { kind: 'district', type: 'wf' }), areaMul331('wild', { kind: 'village', type: 'village' }), areaMul331('fire', { kind: 'district', type: 'hist' }), areaMul331('wild', { kind: 'district', type: 'sleep' }), areaMul331('wild', { kind: 'district', type: 'gsub' })];
        const sum = a => { const R = rates331('th', a); let p = 0; for (const k of kinds331) p += R[k]; return p * 12000; };
        out.thWf = sum({ kind: 'district', type: 'wf' }); out.thSleep = sum({ kind: 'district', type: 'sleep' });
        out.real = homeArea331() ? rates331('th').flood > 0 : false;
        // P2-2: съёмщик, тяжёлое, родных нет — аренда за месяцы «жить нельзя» не берётся (homeCost, прогноз)
        s.people = s.people.filter(p => !(typeof kinTree27590 === 'function' ? kinTree27590(p) : relative2757(p)));
        const st = st331(); st.t0 = s.clock.ticks - 100; st.last = -999; st.mt = null; st.dis = null;
        country331Cfg.dis.rate = 1e7; country331Cfg.dis.sev.p = [0, 0, 1];
        s.pending = []; const hc0 = homeCost(); month331(); const P = st.dis;
        out.P = P && { months: P.months, rel: P.rel, temp: P.temp, text: disText331(P) };
        out.rent = P && [hc0 > 0, at27514(1, () => homeCost()), at27514(P.months, () => homeCost()), at27514(P.months + 1, () => homeCost()) > 0];
        out.twice = P ? (disText331(P).match(/Жить там сейчас нельзя/g) || []).length : -1;
        // окно: «Решить позже», «Купить вещи заново» без «есть рассрочка», «Пожить у родных» серая
        const q = s.pending.find(x => x.type === 'dis331'); s.pending = [q];
        const got = __cap(() => resolvePending());
        out.later = !!got && got.o.some(o => o.label === 'Решить позже');
        out.buyWhy = P ? disOpts331(P)[0] : null; out.buyWhy = out.buyWhy && { why: out.buyWhy.why || '', d: out.buyWhy.disabled };
        s.cash = 0; out.buyWhy0 = P ? disOpts331(P)[0].why || '' : '';
        // «Переехать насовсем» — запись после переезда, до того пункт висит
        if (P) {
          s.pending = []; disOpts331(P)[2].fn(); if ($('#modal').open) closeModal();
          out.waitItem = !!st.dis && decisionItems24().some(i => i.ref?.kind === 'dis331'); out.noRecYet = !/Переезд после бедствия/.test(s.log[0]?.title || '');
          s.housing.listing41 = { ...(s.housing.listing41 || {}), id: 'moved331' }; moved331();
          out.movedRec = !st.dis && s.log[0]?.title === 'Переезд после бедствия';
        }
        out.cls = pendingClass277.dis331;
        out.bad = __bad();
        return out;
      });
      if (r.error || r.none) check(false, '6. после проверки', r.error || 'нет');
      else {
        check(r.mul[0] === 2.5 && r.mul[1] === 3 && r.mul[2] === 1.2 && r.mul[3] === 0 && r.mul[4] === 1 && r.ha, '6. P2-1 район 288 влияет: набережная — затопление ×2,5, деревня — лесной пожар ×3, исторический центр — пожар ×1,2; в городском районе лесного пожара нет', [r.mul, r.ha]);
        check(r.thWf > 10 && r.thWf < 14 && r.thSleep < r.thWf && r.real, '6. P2-1 Таиланд: набережная ≈' + (r.thWf || 0).toFixed(1) + '‰ в год, спальный район ≈' + (r.thSleep || 0).toFixed(1) + '‰', [r.thWf, r.thSleep]);
        check(r.P && r.P.rel == null && r.P.temp > 0 && r.rent && r.rent[0] && r.rent[1] === 0 && r.rent[2] === 0 && r.rent[3], '6. P2-2 съёмщик: аренда за месяцы «жить нельзя» не берётся — homeCost и прогноз (at27514) — 0, потом снова', [r.P, r.rent]);
        check(r.twice === 1, '6. P3-4 «Жить там сейчас нельзя» в тексте окна — один раз', r.P?.text);
        check(r.later && r.cls === 'answer', '6. P3-1 окно — класс «ответ», есть «Решить позже»', [r.later, r.cls]);
        check(r.buyWhy0 === 'Не хватает денег', '6. P3-3 съёмщику «Купить вещи заново» серая без «есть рассрочка»', r.buyWhy0);
        check(r.waitItem && r.noRecYet && r.movedRec, '6. P2-2 «Переехать насовсем»: пункт висит, запись — когда правда переехали', [r.waitItem, r.noRecYet, r.movedRec]);
        check(!r.bad.length, '6. NaN нет', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        if (typeof month331 !== 'function') return { none: true };
        const out = {};
        __adult(35);
        const p = { id: 'p331', type: 'apartment', price: 300000, country: s.country, city: residenceCity(), rented: false };
        s.properties = [p]; Object.assign(s.housing, { mode: 'own', propertyId: 'p331', active: true });
        const st = st331(); st.t0 = s.clock.ticks - 100; st.last = -999; st.mt = null;
        country331Cfg.dis.rate = 1e7; country331Cfg.dis.sev.p = [0, 1, 0];
        // P3-11: застрахованный «как есть» — выплата на счёт, цена ниже по ущербу
        country331.ru.ins = [1, 1]; country331.ru.cat = [1, 1];
        month331(); const P = st.dis; const c0 = s.cash, pr0 = p.price;
        if (P) { disOpts331(P)[2].fn(); out.keep = { cover: P.cover, got: Math.round(s.cash - c0), fall: Math.round((1 - p.price / pr0) * 1000) / 1000, frac: P.frac, rec: s.log[0]?.text }; }
        // P3-13: доля 274 — ущерб по доле
        p.share274 = .5; st.mt = null; st.last = -999; s.clock.ticks++; month331(); const P2 = st.dis;
        out.share = P2 && { dmg: P2.dmg, full: Math.round(propertyValue(p) * P2.frac) };
        if (P2) disOpts331(P2)[1].fn();
        // P3-12: служба — кого и шаг по году
        out.how = [step331(country331.ru.how, 2020), step331(country331.ru.how, 2025)];
        const got = __cap(() => countryMenu331('ru')); out.draftRow = (got?.x || '').split('\n').find(l => /^Служба/.test(l));
        // P3-5: ребёнку у родителей — «Чинить будут родители»
        out.kidText = disText331({ t: 1, kind: 'fire', sev: 0, mode: 'other', hm: 'parents' });
        // P3-8: «Отпуск дома» засчитывается
        s.job.tenure = 2; s.country = 'de'; const v0 = vacKind331();
        (s.travel52 ??= { trips: [] }).trips = s.travel52.trips || []; s.travel52.trips.push({ stayHome86: true, status: 'completed', closed: s.clock.ticks - 1 });
        out.vac = [v0, vacKind331()]; s.country = 'ru';
        // P3-7: подпись про «сидеть допоздна» — только где переработки норма
        s.workHours = 15; s.country = 'nl'; let e = careerChance18('promotion'); out.f = e?.factors || ''; s.country = 'ru';
        out.bad = __bad();
        return out;
      });
      if (r.error || r.none) check(false, '6. после проверки (ru)', r.error || 'нет');
      else {
        check(r.keep && r.keep.cover > 0 && r.keep.got === r.keep.cover && Math.abs(r.keep.fall - r.keep.frac) < .002 && /Страховка выплатила/.test(r.keep.rec || ''), '6. P3-11 застрахованный «как есть»: выплата на счёт, цена ниже по ущербу', r.keep);
        check(r.share && Math.abs(r.share.dmg - r.share.full / 2) <= 1, '6. P3-13 доля 274 — ущерб по доле', r.share);
        check(/18–27/.test(r.how[0]) && /18–30/.test(r.how[1]) && /мужчины/.test(r.draftRow || ''), '6. P3-12 служба: кого призывают, Россия — 18–27 до 2024, потом 18–30', [r.how, r.draftRow]);
        check(/родители/.test(r.kidText) && !/хозяева/.test(r.kidText), '6. P3-5 у родителей — «Чинить будут родители»', r.kidText);
        check(r.vac[0] === 'vac' && r.vac[1] === null, '6. P3-8 «Отпуск дома» снимает мысль об отпуске', r.vac);
        check(!/допоздна/.test(r.f), '6. P3-7 Нидерланды: неполная ставка без «сидеть допоздна»', r.f);
        check(!r.bad.length, '6. NaN нет (ru)', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет (ru)', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const src = BASE ? '' : D('country331.js');
      check(BASE || /merge27571\(list,add\)/.test(src), '6. P3-9 пункт бедствия — в общий порядок по сроку (merge27571)');
      check(BASE || !/нормы 277\.2[^.\n]*меняют/.test(D('CHANGES-331.txt')) && /следующ/.test(D('CHANGES-331.txt')), '6. P3-10 CHANGES не обещает, что norm2772 уже меняет жизнь');
    }

    // ---------- 7. 331.1 «Таблицы стран: правки по сверке» ----------
    {
      const idx = D('index.html');
      check(['jobs305-data.js', 'jobs305.js', 'camps307-data.js', 'wallets308-data.js', 'where278-data.js'].every(f => new RegExp(f.replace(/\./g, '\\.') + '\\?v=(331\\.1|27\\d{3}|3[3-9]\\d(\\.\\d+)?)"').test(idx)) /* 275.97: позже файлы правились — ?v новее */, '7. ?v=331.1 у правленых файлов');
      check(/life-offline-317\.(8[2-9]|9\d|1\d\d)/.test(D('offline-worker.js')), '7. кэш поднят (life-offline-317.82 или новее)');
      check(fs.existsSync(path.join(ROOT, 'CHANGES-331.1.txt')) && /331\.1/.test(D('CLAUDE.md')) && /331\.1/.test(D('docs/plans/countries/check-331.md')), '7. CHANGES-331.1.txt, CLAUDE.md и check-331.md');
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        if (typeof fixed305 !== 'function') return { none: true };
        const out = {};
        out.es = [fixed305('es', 2021), fixed305('es', 2022), fixed305('es', 2040)];
        out.same = Object.keys(jobs305).filter(cc => cc !== 'es' && [2021, 2022, 2050].some(y => fixed305(cc, y) !== jobs305[cc].fixed[0]));
        // доля новых договоров по году; уже заключённый договор не меняется
        const vac = n => ({ id: 'v3311-' + n, country: 'es', profession: null });
        const share = y => { s.year = y; let f = 0; for (let i = 0; i < 2000; i++) { const v = vac(y + '-' + i); vacancyContract45(v); if (v.contract45?.type === 'fixed') f++; } return f / 2000; };
        const y0 = s.year; out.sh = [share(2021), share(2030)];
        const keep = { id: 'v3311-keep', country: 'es', profession: null, contract45: { type: 'fixed', months: 12 } };
        s.year = 2030; vacancyContract45(keep); out.keep = keep.contract45.type === 'fixed' && keep.contract45.months === 12; s.year = y0;
        // Таиланд: летние смены — март–май; where278 — те же каникулы
        out.th = [2, 3, 4].map(m => season307('th', m)?.key); out.thFeb = season307('th', 1); out.thSchool = where278Holidays.th.school.join(',');
        out.de = [6, 7].map(m => season307('de', m)?.key);
        // 308: Франция и Китай; средний взрослый (r = 2) откладывает ровно норму
        out.w = { fr: wallets308Country.fr.save, cn: wallets308Country.cn.save, de: wallets308Country.de.save, frMid: saveShare308({ country: 'fr' }, 2), cnMid: saveShare308({ country: 'cn' }, 2), cnRich: saveShare308({ country: 'cn' }, 9) };
        out.bad = __bad();
        return out;
      });
      if (r.error || r.none) check(false, '7. 331.1', r.error || 'нет fixed305');
      else {
        check(r.es[0] === .6 && r.es[1] === .3 && r.es[2] === .3 && !r.same.length, '7. jobs305: Испания 0,6 до 2022, 0,3 с 2022; другие страны без изменений', [r.es, r.same]);
        check(r.sh[0] > .52 && r.sh[1] < .45 && r.sh[1] > .25 && r.keep, '7. доля срочных у вакансий Испании ' + Math.round(r.sh[0] * 100) + '% → ' + Math.round(r.sh[1] * 100) + '%; заключённый договор не меняется', r);
        check(r.th.every(k => k === 'summer') && !r.thFeb && r.thSchool === '2,3,4' && r.de.every(k => k === 'summer'), '7. Таиланд: летние смены — март–май (и каникулы 278), Германия как была', [r.th, r.thFeb, r.thSchool, r.de]);
        check(r.w.fr === .11 && r.w.cn === .27 && r.w.de === .1 && Math.abs(r.w.frMid - .11) < 1e-9 && Math.abs(r.w.cnMid - .27) < 1e-9 && r.w.cnRich === .45, '7. 308: Франция 0,11, Китай 0,27 (чистая норма), у богатых — не больше 45%', r.w);
        check(!r.bad.length, '7. NaN нет', r.bad);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
