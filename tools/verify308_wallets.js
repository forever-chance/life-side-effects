// Проверки сборки 308 «Кошельки людей» (wallets308-data.js, wallets308.js и точечные правки «308» в family17.js,
// family27.js, autonomy55.js, family54.js, aging58.js, fixes27530.js, fixes27563.js, fixes27567.js).
//   node tools/verify308_wallets.js          — с индексом цен 294
//   INF=off node tools/verify308_wallets.js  — без индекса
//   BASE=1 — index.html без wallets308*.js: проверки нового поведения падают, прежняя формула работает (typeof).
//   DUMP=1 — числа.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="wallets308(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && (!ok || process.env.DUMP) ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 308, country = 'de', age = '18', gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('background', 'mid');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__calm = rand => () => .1 + .89 * rand();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__person = (role, age, cash) => { const p = person(role, age, 'f', s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.age = age; p.alive = true; p.bond = 60; if (cash != null) p.privateCash = cash; return p; };
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без wallets308*.js' : 'код: wallets308*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 1. Таблица стран и формула ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl' });
      const r = await ev(pg, () => {
        if (typeof wallet308 !== 'function') return { none: 1 };
        const out = { missing: [], bad: [], sim: {}, rand: 0, more: [], old: {}, T: typeof inflation2943 !== 'undefined' ? Object.fromEntries(Object.entries(inflation2943.rows).map(([k, v]) => [k, v.T])) : {} };
        for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) {
          const x = wallets308Country[cc];
          if (!x) { out.missing.push(cc); continue; }
          if (!(x.save >= 0 && x.save <= .3 && x.pillow >= 1 && x.pillow <= 36 && x.shock >= 0 && x.shock <= .2 && /^[ВСН]$/.test(x.c))) out.bad.push(cc);
        }
        // 45 лет (22–67) кошелька взрослого: середина (0,8 средней зарплаты), бедный (доход = нуждам), богатый (2 средних).
        const r0 = Math.random; let calls = 0; Math.random = () => { calls++; return r0(); };
        const T = s.clock.ticks;
        try {
          for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) {
            const C = countries[cc], p = { id: 'w308-' + cc, country: cc, age: 22 }, N = C.cost * .65 / 12, M = C.cost / 12;
            const run = (I, f) => { let c = 0, max = 0; for (let k = 0; k < 45 * 12; k++) { s.clock.ticks = T + k; c = f(c, I); max = Math.max(max, c); } return { end: c / M, max: max / M }; };
            const neu = (c, I) => wallet308(p, c, I, N);
            out.sim[cc] = { mid: run(C.wage * .8 / 12, neu), poor: run(N * .98, neu), rich: run(C.wage * 2 / 12, neu) };
            out.old[cc] = run(C.wage * .8 / 12, (c, I) => Math.max(0, c + I - N)).end;
            // Остаток не меньше того, что спишут сразу после (дети, доля партнёра), если прежняя формула это давала.
            for (const [cash, I, need, more] of [[0, N * 2, N, N * .5], [M * 30, N * 3, N, N], [M * 2, N * 1.2, N, N * .1], [0, N * .5, N, 0]]) {
              const base = Math.max(0, cash + I - need), v = wallet308(p, cash, I, need, more);
              if (!(v <= base + 1e-6 && (base < more || v >= more - 1e-6))) out.more.push([cc, cash, I, need, more, base, v]);
            }
          }
        } finally { s.clock.ticks = T; Math.random = r0; }
        out.rand = calls;
        return out;
      });
      if (r?.error || r?.none) check(false, '1. wallet308 есть', r);
      else {
        check(!r.missing.length && !r.bad.length, '1. таблица wallets308Country — все 25 стран, числа в пределах, уверенность В/С/Н', { missing: r.missing, bad: r.bad });
        const mids = Object.entries(r.sim).map(([cc, x]) => [cc, +x.mid.end.toFixed(1)]);
        /* 380: без индекса (INF=off) у новых стран (ke, ar) нет поправки корзины 294.3 (nu) — расходы выше зарплат, копить нечего:
           граница — только у исходных 25 (с индексом — у всех) */
        const L380 = require('./lib/countries'), off380 = process.env.INF === 'off';
        check(mids.every(([cc, v]) => (off380 && L380.isNew && L380.isNew(cc)) || v >= 1 && v <= 60), '1. средний взрослый к 67 годам: 1…60 месяцев расходов (а не сотни)' + (off380 ? ' — без индекса: исходные 25 стран' : ''), mids);
        // 294.3: в бедных странах (уровень ниже 0,6 Германии) и прежняя формула много не копит — сравнение только для остальных.
        check(Object.entries(r.old).filter(([cc]) => !(r.T?.[cc] < .6)).every(([, v]) => v > 150), '1. прежняя формула давала сотни месяцев (страны от 0,6 Германии)', Object.fromEntries(Object.entries(r.old).map(([k, v]) => [k, Math.round(v)])));
        check(Object.values(r.sim).every(x => x.poor.max < .5), '1. доход не выше нужд — не копит', Object.fromEntries(Object.entries(r.sim).map(([k, x]) => [k, +x.poor.max.toFixed(2)])));
        check(Object.values(r.sim).every(x => x.rich.end > x.mid.end && x.rich.end < 400), '1. богатый копит больше среднего, но не бесконечно', Object.fromEntries(Object.entries(r.sim).map(([k, x]) => [k, Math.round(x.rich.end)])));
        check(!r.more.length, '1. остаток не ниже того, что спишут сразу после (дети 301, доля партнёра), и не выше прежнего', r.more.slice(0, 3));
        check(r.rand === 0, '1. случайные числа игры не тратятся', r.rand);
      }
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Прогноз = факт: взрослый герой у родителей (деньги родителя из месяца в месяц) ----------
    for (const cc of ['de', 'br', 'us']) {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: '18', gender: 'm', seed: 3081 });
      const r = await ev(pg, (cc) => {
        Math.random = __calm(seeded269(6));
        const deal = parentLiving17(); if (!deal) return { nodeal: s.housing.mode };
        const p = living(deal.parentId);
        s.job = generateJob(); s.job.salary = Math.round(c().wage * .5); s.workHours = 30;
        __month();
        // Удар каждый год: за 12 месяцев прогнозов он точно попадёт в окно.
        if (typeof wallets308Country !== 'undefined') wallets308Country[cc].shock = 1;
        const res = [];
        for (const cash0 of [0, countries[p.country].cost * .03, countries[p.country].cost * 4]) {
          if (p.bio27?.job) p.bio27.job.incomeRatio = .7; p.finance17.incomeRatio = .7;
          p.privateCash = cash0;
          for (let w = 0; w < 2; w++) {
            const b = monthlyBudget(), c0 = s.cash, pc0 = p.privateCash;
            const F = forecast27514(6).map(f => f.cash), got = [], pc = [];
            for (let i = 0; i < 6; i++) { __month(); got.push(s.cash); pc.push(p.privateCash); }
            res.push({ cash0, w, free: b.free, fact: got[0] - c0, F, got, pc0, pc });
          }
        }
        return { res };
      }, cc);
      if (r?.error || r?.nodeal) check(false, '2 ' + cc + '. сценарий', r);
      else {
        for (const x of r.res) {
          const d = x.F.map((f, i) => Math.abs(f - x.got[i]));
          check(d.every(v => v < 1.5), `2 ${cc}. у родителя ${Math.round(x.cash0)} (окно ${x.w + 1}): прогноз на 6 месяцев = факт`, { F: x.F.map(Math.round), got: x.got.map(Math.round) });
          check(Math.abs(x.free - x.fact) < 1.5, `2 ${cc}. у родителя ${Math.round(x.cash0)} (окно ${x.w + 1}): monthlyBudget = факт месяца`, [Math.round(x.free), Math.round(x.fact)]);
        }
        const big = r.res.filter(x => x.cash0 > 0 && x.w === 1).map(x => [Math.round(x.pc0), Math.round(x.pc.at(-1))]);
        if (!BASE) check(big.length && big.at(-1)[1] < big.at(-1)[0], '2 ' + cc + '. большой запас родителя тает (крупные траты сверх подушки)', big);
      }
      check(!errors.length, '2 ' + cc + '. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Месяц: родня, друг, партнёр; свадьба и рождение у родни; отрисовка не пишет ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '18', seed: 3083 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(9));
        const M = c().cost / 12;
        for (let i = 0; i < 12; i++) __month();
        // Друг с работой: 5 лет месяцев — прежде копил бы ~0,6 расходов в год.
        const fr = __person('Друг', 35, 0); adultState55(fr).job = { title: 'Инженер', incomeRatio: .8, profession: null };
        familyState27();
        const kin = s.people.find(p => p.alive && p.bio27 && p.age >= 18 && !parents17().includes(p));
        const out = { fr: [], kin: [] };
        if (kin) { kin.bio27.job = { profession: 'x', title: 'X', incomeRatio: .9 }; kin.privateCash = 0; }
        for (let i = 0; i < 60; i++) { __month(); if (i % 12 === 11) { out.fr.push(+(fr.privateCash / M).toFixed(1)); if (kin) out.kin.push(+(kin.privateCash / M).toFixed(1)); } }
        out.frOld = 60 * (c().wage * .8 - c().cost * .65) / 12 / M;
        // Свадьба: новый союз родни.
        let wed = null;
        if (typeof month308 === 'function') {
          const a = __person('Брат', 30, c().cost * 2), b2 = __person('Друг', 30, c().cost * 2); familyState27();
          const bio = () => ({ parents: [], children: [], history: [], education: [], study: null, job: null, skill: 35, ambition: .5, educationWish: .3, childrenWish: .5, last: s.clock.ticks, born: s.clock.ticks - 360, health: 90 });
          a.bio27 ??= bio(); b2.bio27 ??= bio();
          const u = { id: 'u308', a: a.id, b: b2.id, status: 'together', since: s.clock.ticks, nextChild: s.clock.ticks + 999 };
          s.family27.unions.push(u); const ca = a.privateCash; s.wallets308.last = -1; month308();
          wed = { before: ca, after: a.privateCash, marked: !!u.w308 }; const again = a.privateCash; s.wallets308.last = -1; month308(); wed.again = a.privateCash === again;
          // Рождение у родни.
          u.due = s.clock.ticks; u.status = 'together'; const cb = b2.privateCash; const kid = birthKin27(u, false);
          wed.birth = { ok: !!kid, before: cb, after: b2.privateCash };
        }
        // Отрисовка и окна денег ничего не пишут.
        const j0 = JSON.stringify(s.people.map(p => [p.id, p.privateCash, p.w308m || null])) + JSON.stringify(s.wallets308 || null);
        render(); try { financeMenu(); } catch (e) {} __close(); render();
        const j1 = JSON.stringify(s.people.map(p => [p.id, p.privateCash, p.w308m || null])) + JSON.stringify(s.wallets308 || null);
        return { ...out, wed, same: j0 === j1, hasKin: !!kin, st: s.wallets308 || null };
      });
      if (r?.error) check(false, '3. сценарий', r);
      else {
        check(r.st && r.st.v === 308 && r.st.fresh, '3. новая жизнь — s.wallets308 без миграции', r.st);
        check(r.fr.at(-1) < r.frOld * .5 && r.fr.at(-1) > 0, '3. друг с работой за 5 лет копит заметно меньше прежнего', { fr: r.fr, old: Math.round(r.frOld) });
        if (r.hasKin) check(r.kin.at(-1) < r.frOld * .6, '3. родня с работой — тоже', r.kin);
        check(r.wed && r.wed.after < r.wed.before && r.wed.marked && r.wed.again, '3. свадьба родни — разовая трата, один раз', r.wed);
        check(r.wed && r.wed.birth.ok && r.wed.birth.after < r.wed.birth.before, '3. рождение ребёнка у родни — разовая трата', r.wed?.birth);
        check(r.same, '3. отрисовка и «Финансы» кошельки не пишут');
      }
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Старое сохранение: раздутые кошельки тают плавно, наследство учтено ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', seed: 3084 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(4));
        for (const p of s.people) p.age += 30;
        s.age += 30; s.birthYear -= 30;
        const M = c().cost / 12;
        const a = __person('Друг', 55, M * 300), b = __person('Друг', 55, M * 300), lo = __person('Знакомый', 40, M * 2);
        adultState55(a).job = { title: 'X', incomeRatio: .8 }; adultState55(b).job = { title: 'X', incomeRatio: .8 }; adultState55(lo).job = { title: 'X', incomeRatio: .8 };
        // b получил наследство (estates58): 150 месяцев — это его деньги.
        const z = estates58(); z.cases.push({ id: 'e308', person: 'gone308', country: s.country, payments: [{ person: b.id, cash: M * 150, share: 1, tick: s.clock.ticks - 5 }], heirs: [{ person: b.id, share: 1, status: 'accepted', cash: M * 150 }], claims: [], debts: [], liquidations: [], created: s.clock.ticks - 9, ready: s.clock.ticks - 6, expires: s.clock.ticks + 6, closed: s.clock.ticks - 5, status: 'settled' });
        delete s.wallets308; for (const p of s.people) delete p.w308m;
        if (typeof migrate308 !== 'function') return { none: 1 };
        migrate308();
        const flags = { a: a.w308m || null, b: b.w308m || null, lo: lo.w308m || null };
        const ta = [], tb = [], drops = [];
        for (let i = 0; i < 48; i++) { const pa = a.privateCash; __month(); drops.push((pa - a.privateCash) / pa); if (i % 6 === 5) { ta.push(Math.round(a.privateCash / M)); tb.push(Math.round(b.privateCash / M)); } }
        // Повторная миграция ничего не делает.
        const mig = s.wallets308.mig; migrate308();
        return { flags, ta, tb, maxDrop: Math.max(...drops), mig, mig2: s.wallets308.mig, T: flags.a?.T / M, Tb: flags.b?.T / M };
      });
      if (r?.error || r?.none) check(false, '4. сценарий', r);
      else {
        check(r.flags.a && r.flags.b && !r.flags.lo, '4. миграция отмечает раздутые кошельки, скромный — нет', r.flags);
        check(r.Tb > 140 && r.T < 60, '4. правдоподобная сумма: оценка по работе, у наследника — плюс наследство', { T: r.T, Tb: r.Tb });
        check(r.maxDrop < .1, '4. тает плавно: не больше 10% за месяц', r.maxDrop);
        check(r.ta.at(-1) < 300 * .4 && r.ta.at(-1) >= r.T * .9, '4. за 4 года большая часть излишка ушла, не ниже оценки', { ta: r.ta, T: r.T });
        check(r.tb[0] >= r.Tb * .9 && r.tb[1] >= r.Tb * .8, '4. наследство не тает вместе с излишком миграции (дальше — обычные крупные траты сверх подушки)', { tb: r.tb, Tb: r.Tb });
        check(r.mig === r.mig2, '4. миграция — один раз', [r.mig, r.mig2]);
      }
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Друг просит в долг: у кого есть «подушка» (больше loanHas сумм займа), тот не просит ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '18', seed: 3085 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(5));
        for (const p of s.people) p.age += 12; s.age += 12; s.birthYear -= 12;
        s.people = s.people.filter(p => !['Друг', 'Знакомство', 'Знакомый'].includes(p.role));
        const amount = c().cost * .06;
        const f1 = __person('Друг', 30, amount * 2), f2 = __person('Друг', 30, amount * 10);
        const st = (s.stories ??= { completed: [], active: null, nextAt: 0, lastBeat: -99 });
        st.active = null; st.completed = [];
        startLifeStory('loan', f1); const who1 = s.stories.active?.personId || null; s.stories.active = null; s.pending = [];
        startLifeStory('loan', f2); const who2 = s.stories.active?.personId || null;
        return { who1, who2, f1: f1.id, f2: f2.id };
      });
      if (r?.error) check(false, '5. сценарий', r);
      else {
        check(r.who1 === r.f1, '5. у друга две суммы займа — просит сам (раньше хватало одной суммы, чтобы не просить)', r);
        check(r.who2 !== r.f2, '5. у друга десять сумм — не просит (просит другой или «Круг»)', r);
      }
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Своё жильё родни: первый взнос и ипотека ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', seed: 3086 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(6));
        familyState27();
        const k = __person('Брат', 34, 0); familyState27();
        if (!k.bio27) return { nobio: 1 };
        k.bio27.job = { profession: 'x', title: 'X', incomeRatio: 1.2 }; k.city18 = residenceCity();
        const rr = housePool41(s.country, 'flat', 'suburb')[0], price = calm282(() => makeHouse41(rr, k.city18, 'suburb', 'low', 'flat', 'buy')).purchase * 1.03;
        k.privateCash = price * .3 + c().cost * .4;
        const r0 = Math.random; let calls = 0; Math.random = () => { calls++; return r0(); };
        const cash0 = k.privateCash; let ok; try { ok = npcPropertyBuy58(k); } finally { Math.random = r0; }
        const d = (k.debts58 || [])[0] || null, own = estates58().assets.some(a => a.type === 'property' && (a.owners[k.id] || 0) > 0);
        const b0 = d?.balance, c1 = k.privateCash, debts = estateDebts58(k.id, k.country).reduce((n, x) => n + x.amount, 0);
        const cs = [];
        for (let i = 0; i < 12; i++) { __month(); cs.push(Math.round(k.privateCash)); }
        return { ok, own, d: d && { pay: Math.round(d.pay308), bal: d.balance }, b0, cash0: Math.round(cash0), c1: Math.round(c1), price: Math.round(price), debts: Math.round(debts), b12: d?.balance, cs, calls, rand: calls };
      });
      if (r?.error || r?.nobio) check(false, '6. сценарий', r);
      else {
        check(r.ok && r.own && r.d && r.d.pay > 0, '6. денег на квартиру целиком нет — первый взнос и ипотека', r);
        check(Math.abs((r.cash0 - r.c1) - r.b0 / 4) < r.b0 * .02, '6. с кошелька ушёл только первый взнос (20% цены)', r);
        check(Math.abs(r.debts - r.b0) < 2, '6. долг виден наследству (estateDebts58)', r);
        check(r.b12 < r.b0, '6. остаток долга уменьшается по графику', [r.b0, r.b12]);
      }
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Ипотека после переезда, недоплата, продолжение за заёмщика ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '30', seed: 3087 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(7));
        familyState27();
        const mk = (cc, cashK) => {
          const k = __person('Брат', 34, 0); familyState27(); k.country = cc; k.city18 = cities[cc][0];
          k.bio27.job = { profession: 'x', title: 'X', incomeRatio: 1.2 }; k.bio27.parents = parents17().map(p => p.id);
          const rr = housePool41(cc, 'flat', 'suburb')[0], price = calm282(() => makeHouse41(rr, k.city18, 'suburb', 'low', 'flat', 'buy')).purchase * 1.03;
          k.privateCash = price * .3 + countries[cc].cost * cashK; return { k, ok: buyLoan308(k) };
        };
        const out = {};
        // 7а. Переезд ru → de: платёж — по курсу.
        { const { k, ok } = mk('ru', .6); const d = k.debts58[0], t = s.clock.ticks;
          const fx = fxRate86('ru', 'de'); k.privateCash *= fx; k.country = 'de'; k.city18 = residenceCity();
          const M = countries.de.cost / 12, c0 = k.privateCash / M, cs = [];
          for (let i = 0; i < 6; i++) { __month(); cs.push(+(k.privateCash / M).toFixed(1)); }
          out.move = { ok, pay: loanPay308(k, s.clock.ticks), want: d.pay308 * fxRate86('ru', 'de'), c0: +c0.toFixed(1), cs };
          k.alive = false; }
        // 7б. Недоплата: денег и дохода нет — остаток долга не уменьшается.
        { const { k, ok } = mk('de', .6); const d = k.debts58[0];
          k.bio27.job = null; k.bio27.pension = 0; k.privateCash = 0; const b0 = d.balance;
          for (let i = 0; i < 3; i++) __month();
          out.short = { ok, b0, b3: d.balance, short: d.short308 || 0 };
          k.alive = false; }
        // 7в. Продолжение за заёмщика: долг — ипотека героя, прогноз = факт.
        { const { k, ok } = mk('de', .6); k.city18 = residenceCity(); const bal = k.debts58[0].balance;
          s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
          estateObserve58(); render(); if ($('#modal').open) closeModal();
          const okc = continueAs274(k.id); for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
          s.pending = []; s.clock.running = false;
          const d = (s.debts || []).find(x => x.from308), b0 = d ? d.balance : null;
          const F = forecast27514(3).map(f => f.cash), got = [];
          for (let i = 0; i < 3; i++) { __month(); got.push(s.cash); }
          out.cont = { ok, okc, bal, hero: d ? { bal: b0, pay: d.payment, m: !!d.mortgage43, prop: !!s.properties.find(p => p.id === d.mortgage43.propertyId) } : null, F: F.map(Math.round), got: got.map(Math.round), after: d ? d.balance : null };
        }
        return out;
      });
      if (r?.error) check(false, '7. сценарий', r);
      else {
        check(r.move.ok && Math.abs(r.move.pay - r.move.want) < 1 && r.move.cs.at(-1) > 0, '7а. после переезда платёж ипотеки — по курсу, кошелёк не обнуляется', r.move);
        check(r.short.ok && r.short.b3 >= r.short.b0 && r.short.short > 0, '7б. остаток долга уменьшается только на уплаченное', r.short);
        check(r.cont.ok && r.cont.okc && r.cont.hero && r.cont.hero.m && Math.abs(r.cont.hero.bal - r.cont.bal) < 2 && r.cont.hero.prop, '7в. продолжение за заёмщика: его ипотека — ипотека героя (s.debts, mortgage43, на его квартиру)', r.cont);
        check(r.cont.F.every((f, i) => Math.abs(f - r.cont.got[i]) < 1.5) && r.cont.after < r.cont.hero?.bal, '7в. после продолжения прогноз = факт, ипотека выплачивается', r.cont);
      }
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8. Продолжение жизни, умершей до 308: миграция, старые союзы без «свадьбы» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '40', seed: 3088 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(8));
        const M = c().cost / 12;
        familyState27();
        const sib = __person('Брат', 38, M * 10); familyState27(); sib.bio27.parents = parents17().map(p => p.id);
        const w = __person('Знакомая', 36, M * 10);
        w.bio27 ??= { parents: [], children: [], history: [], education: [], study: null, job: { title: 'Y', incomeRatio: 1 }, skill: 35, ambition: .5, educationWish: .3, childrenWish: .5, last: s.clock.ticks, born: s.clock.ticks - 400, health: 90 };
        s.family27.unions.push({ id: 'u308c', a: sib.id, b: w.id, status: 'together', since: s.clock.ticks - 100, nextChild: s.clock.ticks + 999 });
        const sis = __person('Сестра', 35, M * 10); familyState27(); sis.bio27.parents = parents17().map(p => p.id);
        __month();
        delete s.wallets308; for (const u of s.family27.unions) delete u.w308;
        for (const p of s.people) { delete p.w308m; if (p.alive && p.age >= 18) p.privateCash = M * 300; }
        s.dead = true; s.ending = 'x'; log('Последняя запись', 'x', 'Конец', true);
        estateObserve58(); if ($('#modal').open) closeModal();
        const okc = continueAs274(sis.id); for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
        const sb = s.people.find(p => p.id === sib.id), wb = s.people.find(p => p.id === w.id);
        const c0 = [sb?.privateCash, wb?.privateCash];
        __month();
        return { okc, st: s.wallets308, flagged: s.people.filter(p => p.w308m).length, marks: s.family27.unions.every(u => u.w308), c0, c1: [sb?.privateCash, wb?.privateCash], M };
      });
      if (r?.error) check(false, '8. сценарий', r);
      else {
        check(r.okc && r.st && r.st.mig > 0 && r.flagged > 0, '8. продолжение жизни до 308 — та же миграция раздутых кошельков', { st: r.st, flagged: r.flagged });
        check(r.marks && r.c1.every((v, i) => r.c0[i] - v < r.M * 300 * .1), '8. старые союзы отмечены — «свадьбы» в первом месяце нет', r);
      }
      check(!errors.length, '8. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтог: ${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
