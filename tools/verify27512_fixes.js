// Проверки сборки 275.12 «Деньги и неделя по сверке №1» (fixes27512.js; точечно finance40.js и education.js).
// Без сервера:  node tools/verify27512_fixes.js   (BASE=1 — без fixes27512.js и без правок 275.12 в finance40.js и
// education.js: видно, что проверки ловят прежнее поведение). Сценарии — проверяющих сверки №1 (money/, saves/heir.js).
// • Пенсия: вышли на пенсию в России, переехали к ребёнку в Нидерланды — пенсия в евро (было 39 900 €/мес.); обратно
//   (Нидерланды → Россия) — в рублях; старое сохранение без страны пенсии — по стране, где жили в 67 лет.
// • Налог: 2 млн ₽ выплат из дела, переезд в Нидерланды — налог за год 30% от 23 447 € (было «Налог 600 000 €»).
// • Своё дело: закрыть, продать, вложить и закрыть — налог не берётся, пока возвращается вложенное; сверх вложенного
//   и обычные выплаты — облагаются.
// • Месяц: ребёнок в другом городе или стране не удешевляет месяц (было +6 500 ₽ в месяц).
// • Неделя: уход за ребёнком 2 лет в другом городе или за границей — 0 ч и без строки «Дети» (было 28 и 7 ч).
// • Старый курс: при перегрузке недели темп 0,25 в месяц (было 1, как без перегрузки).
// • Смерть владельца дела: дело продаётся по оценке (касса + оценка + своё помещение), деньги — в наследство; строка в
//   записи «Имущество после утраты», в «Итогах» (s.ending) и у наследника в «Продолжить за…».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('note ' + t);

// BASE: прежний текст тех мест, что 275.12 поправила в старых файлах.
const UNDO = {
  'finance40.js': [
    [/\/\* 275\.12:[^*]*\*\/const baseFood=c\(\)\.cost\*\(\.18\+child\.count\*\.12\)\/12, cityFood=/, 'const baseFood=c().cost*(.18+kids*.12)/12, cityFood='],
    [/\/\* 275\.12: платёж[^*]*\*\/typeof squeeze276==='function'&&typeof week276==='function'\?Math\.max\(\.25,1-\.75\*\(squeeze276\(week276\(\)\)\.f\.study\|\|0\)\):/, ''],
    [/ const child=childBudget150\(\);\n const baseFood=c\(\)\.cost\*\(\.18\+child\.count\*\.12\)\/12; \/\/ 275\.12:[^\n]*\n/, ' const baseFood=c().cost*(.18+kids*.12)/12;\n const child=childBudget150();\n']
  ],
  'education.js': [[/\/\* 275\.12:[^*]*\*\/typeof areaF276==='function'\?Math\.max\(\.25,1-\.75\*areaF276\('study'\)\):/, '']]
};

function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); };
  window.__adv = (n) => {
    for (let i = 0; i < n && !s.dead; i++) {
      let guard = 0;
      while ((s.pending.length || s.clock.yearDue || $('#modal').open) && guard++ < 40) {
        if ($('#modal').open) { closeModal(); continue; }
        if (s.pending.length) { const q = s.pending[0]; try { resolvePending(); } catch (e) {} if ($('#modal').open) closeModal(); if (s.pending[0] === q) s.pending.shift(); continue; }
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
      }
      if (!s.dead) advanceMonth();
    }
    __close();
  };
  window.__kid = (age, country, city) => { const k = person('Ребенок', age, 'f', country); k.role = 'Ребенок'; k.country = country; k.city18 = city; k.birthYear = s.year - age; s.people.push(k); familyState27(); if (k.bio27) k.bio27.parents = ['player']; return k; };
}
async function page(browser, { country = 'ru', seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27512\.js[^"]*"><\/script>/g, ''));
    if (BASE && UNDO[rel]) { let t = body.toString('utf8'); for (const [a, b] of UNDO[rel]) t = t.replace(a, b); body = Buffer.from(t); }
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('windows273.js');
    const f9 = order.indexOf('fixes2759.js');
    check(order.slice(f9 + 1, w).includes('fixes27512.js') && f9 > 0 && order.slice(f9 + 1, w).every(f => /^fixes275\d+(-[a-z]+)*\.js$/ /* 275b: и таблицы fixes27522-data, -circle-data */.test(f)), 'подключение: fixes27512.js — после fixes2759.js (и fixes27510.js), сразу перед windows273.js', order.slice(w - 4, w + 1));
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes27512.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()), 'офлайн: fixes27512.js в offline-assets.json, список по порядку');
    /* 277a: имя кэша бывает с буквой шага */ check(/life-offline-(3\d\d|27[5-9]|2[89]\d)[.\da-z]*'/ /* 282: и 28x */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), "офлайн: кэш поднят (life-offline-275.x и новее)");
    const src = fs.readFileSync(path.join(ROOT, 'fixes27512.js'), 'utf8').replace(/\/\/[^\n]*/g, '');
    check(!/s\.pending\s*=|s\.pending\.(push|unshift|splice)|Math\.random/.test(src), 'fixes27512.js не трогает очередь окон и случайные числа игры');
  }

  // ---------- 1. Пенсия после переезда ----------
  for (const [from, to] of [['ru', 'nl'], ['nl', 'ru']]) {
    const { pg, ctx, errors } = await page(browser, { country: from, seed: 7 });
    const r = await pg.evaluate(([from, to]) => {
      s.age = 66; s.birthYear = s.year - 66; for (const p of s.people) p.age += 48;
      s.job = { title: 'Инженер', salary: countries[from].wage * 1.2, tenure: 30 };
      s.birthMonth = (s.clock.month + 1) % 12;
      /* 283: пенсия — по стажу (pensions283.js): 40 лет при 1,2 средней в стране from; работа кончается в возраст страны (nl — 67 лет и 3 мес.) */
      const P283 = typeof st283 === 'function'; if (P283) { const st = st283(); st.rec = { [from]: { m: 480, p: 480, x: 480 * 1.2 } }; st.est = false; }
      __adv(2); for (let i = 0; i < 12 && s.job; i++) __adv(1);
      const retired = { age: s.age, job: !!s.job, last: s.flags.lastSalary, country: s.flags.lastSalaryCountry, inc: monthlyBudget().income };
      const kid = person('Ребенок', 40, 'f', to); kid.role = 'Ребенок'; kid.country = to; kid.city18 = cities[to][0]; s.people.push(kid); try { enrichPerson(kid); } catch (e) {} kid.inner = kid.inner || {}; kid.inner.trust = 80;
      s.cash = countries[from].cost * 3; path16().permits.push({ country: to, basis: 'Семейное разрешение', work: true, study: true, expires: null });
      const ok = relocateWithFamily(to, kid.id, c().cost * .12); __close(); s.pending = [];
      const b = monthlyBudget();
      const moved = { ok, country: s.country, inc: b.income, cost: c().cost / 12, bank: typeof mortgageIncome2759 === 'function' ? mortgageIncome2759().parts.find(p => p.key === 'pension')?.amount : null };
      const cash0 = s.cash; __adv(12);
      let want283 = null;
      if (P283) { const t = pensionTable283[from], m = pensionTable283[to].min, nrr = t.nrr, R = s.pension283.rec[from]; // x = 1,2 ≥ 1 — полная замена nrr; стаж — с месяцами до конца работы
        const own = nrr * (R.x / R.p) * countries[from].wage / 12 * Math.min(1, R.m / (t.full * 12)) * fxRate86(from, to);
        const floor = m.by === 'all' && !m.mt ? m.v * countries[to].wage / 12 : 0; want283 = Math.max(own, floor); }
      return { retired, moved, yearDelta: s.cash - cash0, wageTo: countries[to].wage / 12, fx: fxRate86(from, to), want283 };
    }, [from, to]);
    const want = r.want283 ?? r.retired.last * r.fx * .38 / 12;
    note(`${from}→${to}: пенсия до переезда ${Math.round(r.retired.inc)}, после ${Math.round(r.moved.inc)} (ожидается ${Math.round(want)}), за год ${Math.round(r.yearDelta)}`);
    check(r.retired.age === 67 && !r.retired.job && r.retired.last > 0, `${from}→${to}: вышли на пенсию в 67 (283: в Нидерландах — в 67 лет и 3 мес.)`, r.retired);
    check(BASE || r.retired.country === from, `${from}→${to}: страна пенсии запомнена (${from})`, r.retired);
    check(r.moved.ok && r.moved.country === to, `${from}→${to}: переезд к ребёнку состоялся`, r.moved);
    check(Math.abs(r.moved.inc - want) < 1, `${from}→${to}: пенсия в валюте новой страны (${Math.round(want)} в месяц)`, r.moved);
    check(r.moved.bank == null || Math.abs(r.moved.bank - want) < 1, `${from}→${to}: банк видит ту же пенсию`, r.moved);
    check(Math.abs(r.yearDelta) < r.wageTo * 12 * 3, `${from}→${to}: за год на пенсии деньги меняются в пределах трёх годовых зарплат страны`, r);
    check(!errors.length, `${from}→${to}: без ошибок`, errors);
    await ctx.close();
  }
  // Старое сохранение без страны пенсии: вышли на пенсию, через 5 месяцев (вам всё ещё 67) переехали.
  for (const [from, to] of [['ru', 'nl'], ['us', 'uk']]) {
    const { pg, ctx, errors } = await page(browser, { country: from, seed: 7 });
    const r = await pg.evaluate(([from, to]) => {
      s.age = 66; s.birthYear = s.year - 66; for (const p of s.people) p.age += 48;
      s.job = { title: 'Инженер', salary: Math.round(countries[from].wage * 1.2), tenure: 30 };
      s.birthMonth = (s.clock.month + 1) % 12;
      __adv(7);
      const L0 = s.flags.lastSalary, age0 = s.age;
      const kid = person('Ребенок', 40, 'f', to); kid.role = 'Ребенок'; kid.country = to; kid.city18 = cities[to][0]; s.people.push(kid); try { enrichPerson(kid); } catch (e) {} kid.inner = kid.inner || {}; kid.inner.trust = 80;
      s.cash = countries[s.country].cost * 3; path16().permits.push({ country: to, basis: 'Семейное разрешение', work: true, study: true, expires: null });
      relocateWithFamily(to, kid.id, c().cost * .12); __close(); s.pending = [];
      delete s.flags.lastSalaryCountry; s.flags.lastSalary = L0;
      __adv(4);
      return { age0, ageNow: s.age, country: s.country, last: s.flags.lastSalary, want: L0 * fxRate86(from, s.country) };
    }, [from, to]);
    check(r.age0 === 67 && r.country === to && Math.abs(r.last - r.want) < 1, `старое сохранение: пенсия из ${from}, переезд в ${to} через 5 месяцев после 67 — пересчитана из ${from}`, r);
    check(!errors.length, `старое сохранение ${from}→${to}: без ошибок`, errors);
    await ctx.close();
  }
  // Старое сохранение: страны пенсии нет.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 7 });
    const r = await pg.evaluate(() => {
      const out = {};
      s.age = 70; s.birthYear = s.year - 70; s.job = null;
      const x = path16(); x.residenceHistory = [{ country: 'ru', from: 0, source: 'Старое сохранение' }, { country: 'nl', from: s.clock.ticks, basis: 'test' }];
      s.country = 'nl'; s.flags.lastSalary = 1260000; delete s.flags.lastSalaryCountry;
      /* 283: прежняя пенсия старого сохранения — не меньше её (ret.legacy в pensions283.js, создаётся при открытии) */
      const inc = () => { if (typeof legacy283 !== 'function') return monthlyBudget().income; delete s.pension283; st283(); return legacy283(s.pension283); };
      out.history = inc();
      x.residenceHistory = [{ country: 'nl', from: 0, source: 'Старое сохранение' }];
      s.flags.lastSalary = 1260000; delete s.flags.lastSalaryCountry;
      out.implausible = inc();
      s.flags.lastSalary = 30000; delete s.flags.lastSalaryCountry;
      out.local = inc();
      out.fx = fxRate86('ru', 'nl');
      return out;
    });
    const ru = 1260000 * r.fx * .38 / 12;
    note(`старое сохранение: по истории ${Math.round(r.history)}, без истории ${Math.round(r.implausible)}, местная ${Math.round(r.local)}`);
    check(Math.abs(r.history - ru) < 1, 'старое сохранение: пенсия из России, живёт в Нидерландах — пересчитана по стране, где жил в 67 лет', r);
    check(Math.abs(r.local - 30000 * .38 / 12) < 1, 'старое сохранение: правдоподобная сумма в нынешней стране не меняется', r);
    check(!errors.length, 'старое сохранение пенсии: без ошибок', errors);
    await ctx.close();
  }

  // ---------- 2. Налог за год после переезда ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 7 });
    const r = await pg.evaluate(() => {
      s.age = 40; s.birthYear = s.year - 40; for (const p of s.people) p.age += 22;
      s.birthMonth = (s.clock.month + 2) % 12;
      s.cash = 3e6;
      tax266().business = 2e6;
      const kid = person('Ребенок', 15, 'f', 'nl'); kid.role = 'Ребенок'; kid.country = 'nl'; kid.city18 = cities.nl[0]; s.people.push(kid); try { enrichPerson(kid); } catch (e) {} kid.inner = kid.inner || {}; kid.inner.trust = 80;
      const parent = s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role)) || kid; parent.country = 'nl'; parent.city18 = cities.nl[0]; parent.inner.trust = 90;
      path16().permits.push({ country: 'nl', basis: 'Семейное разрешение', work: true, study: true, expires: null });
      relocateWithFamily('nl', parent.id, c().cost * .12); __close(); s.pending = [];
      const before = { country: s.country, cash: s.cash };
      __adv(3);
      const e = s.log.find(e => e.title === 'Итоги прожитого года' || e.title === 'Налоги');
      const out = { before, cash: s.cash, arrears: tax266().arrears, text: e ? e.text.replace(/\s+/g, ' ').slice(-220) : '', fx: fxRate86('ru', 'nl') };
      // Старое сохранение: недоимка «600 000 €» после недавнего переезда из России — налог прежней страны в новой валюте.
      const h = path16().residenceHistory, last = h.at(-1);
      s.tax266 = { business: 0, creative: 0, rent: 0, arrears: 600000 }; out.legacyRecent = { last: last.country, arrears: tax266().arrears };
      const from0 = last.from; last.from = s.clock.ticks - 30;
      s.tax266 = { business: 0, creative: 0, rent: 0, arrears: 600000 }; out.legacyOld = tax266().arrears;
      s.tax266 = { business: 0, creative: 0, rent: 0, arrears: 5000 }; last.from = from0; out.legacySmall = tax266().arrears;
      return out;
    });
    const due = Math.round(2e6 * r.fx * .3);
    note(`налог: ${r.text}`);
    check(r.before.country === 'nl', 'налог: переехали в Нидерланды', r.before);
    check(r.arrears === 0 && new RegExp('Налог 30%[^:]*: ' + due.toLocaleString('ru-RU').replace(/\s/g, '\\s') + '\\s€').test(r.text), `налог: за год в евро — 30% от ${Math.round(2e6 * r.fx)} € = ${due} €, без недоимки`, r);
    check(r.legacyRecent.last === 'nl' && Math.abs(r.legacyRecent.arrears - 600000 * r.fx) < 1, `налог, старое сохранение: недоимка «600 000 €» сразу после переезда из России пересчитана в ${Math.round(600000 * r.fx)} €`, r.legacyRecent);
    check(r.legacyOld === 600000 && r.legacySmall === 5000, 'налог, старое сохранение: давний переезд или правдоподобная недоимка — без изменений', r);
    check(!errors.length, 'налог после переезда: без ошибок', errors);
    await ctx.close();
  }

  // ---------- 3. Своё дело: возврат вложенного ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 9 });
    const r = await pg.evaluate(() => {
      const out = [];
      s.age = 30; s.birthYear = s.year - 30; s.skill = 50; s.illness = null; s.pending = [];
      for (const how of ['close', 'sell', 'deposit-close', 'profit-close', 'draw']) {
        s.enterprise152 = null; s.otherEnterprises168 = []; s.cash = 400000; s.tax266 = { business: 0, creative: 0, rent: 0, arrears: 0 };
        const type = Object.keys(enterpriseTypes152)[0];
        const spec = Object.keys(enterpriseSpecialties153[type]).filter(k => k !== 'school196')[0];
        const cash0 = s.cash;
        const ok = startEnterprise152(type, 'Тест ' + how, spec);
        s.pending = []; __close();
        const b = s.enterprise152;
        if (how === 'deposit-close') bzDeposit272(b.id, 20000);
        const inv = cash0 - s.cash;
        if (how === 'profit-close' || how === 'draw') b.cash += inv * 2;
        const before = s.cash;
        let res;
        if (how === 'sell') res = bzSell272(b.id); else if (how === 'draw') res = drawEnterprise152(b.id); else res = closeEnterprise152(b.id);
        s.pending = []; __close();
        out.push({ how, ok, res, invested: Math.round(inv), returned: Math.round(s.cash - before), taxBase: Math.round(tax266().business), status: b.status });
      }
      return out;
    });
    for (const x of r) note('дело ' + JSON.stringify(x));
    const by = Object.fromEntries(r.map(x => [x.how, x]));
    check(r.every(x => x.ok && x.res), 'своё дело: открылось, закрылось, продалось, выплата прошла', r);
    for (const how of ['close', 'sell', 'deposit-close']) check(by[how].returned > 0 && by[how].returned <= by[how].invested && by[how].taxBase === 0, `своё дело (${how}): вернулось ${by[how].returned} из вложенных ${by[how].invested} — налог не начислен`, by[how]);
    check(Math.abs(by['profit-close'].taxBase - (by['profit-close'].returned - by['profit-close'].invested)) <= 1, 'своё дело: при закрытии облагается только то, что сверх вложенного', by['profit-close']);
    check(by.draw.returned > 0 && Math.abs(by.draw.taxBase - by.draw.returned) <= 1, 'своё дело: обычная выплата из дела облагается целиком, как раньше', by.draw);
    check(!errors.length, 'своё дело: без ошибок', errors);
    await ctx.close();
  }

  // ---------- 4. Месяц: ребёнок не с вами ----------
  for (const country of ['ru', 'de']) {
    const { pg, ctx, errors } = await page(browser, { country, seed: 21 });
    const r = await pg.evaluate(() => {
      const out = {};
      s.age = 32; s.birthYear = s.year - 32;
      s.job = { title: 'Инженер', salary: c().wage, tenure: 3 };
      moveHome('rent', residenceCity(), 'suburb');
      s.pending = []; __close();
      const snap = JSON.stringify(s);
      const here = residenceCity(), other = cities[s.country].find(c => c !== here);
      for (const where of ['none', 'here', 'otherCity', 'abroad']) {
        s = JSON.parse(snap); s.pending = [];
        if (where !== 'none') {
          const k = __kid(8, s.country, where === 'otherCity' ? other : here);
          if (where === 'abroad') { k.country = s.country === 'de' ? 'nl' : 'de'; k.city18 = cities[k.country][0]; }
          k.school = { type: 'public', grades: 65, badTerms: 0, country: k.country };
        }
        const b = monthlyBudget(); const c0 = s.cash; s.clock.ticks++; monthlyFinance();
        out[where] = { free: Math.round(b.free), cost: Math.round(b.cost), month: Math.round(s.cash - c0) };
      }
      return out;
    });
    note(`${country} месяц: ` + JSON.stringify(r));
    check(r.here.month < r.none.month, `${country}: ребёнок дома — месяц дороже, чем без детей`, r);
    check(Math.abs(r.otherCity.month - r.none.month) <= 1 && Math.abs(r.otherCity.cost - r.none.cost) <= 1, `${country}: ребёнок в другом городе не удешевляет месяц (как без детей)`, r);
    check(Math.abs(r.abroad.month - r.none.month) <= 1, `${country}: ребёнок за границей не удешевляет месяц`, r);
    check(!errors.length, `${country} месяц: без ошибок`, errors);
    await ctx.close();
  }

  // ---------- 5. Неделя: уход за детьми ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 21 });
    const r = await pg.evaluate(() => {
      s.age = 32; s.birthYear = s.year - 32;
      const w = () => { const L = week276(); return { kids: L.lines.filter(l => l.key === 'children').map(l => l.hours), care: schedule23().care, free: Math.round(L.free) }; };
      const out = { none: w() };
      const here = residenceCity(), other = cities.ru.find(c => c !== here);
      const k = __kid(2, 'ru', other);
      out.otherCity = w();
      k.country = 'de'; k.city18 = cities.de[0]; out.abroad = w();
      k.country = 'ru'; k.city18 = here; out.here = w();
      k.age = 5; k.city18 = other; out.other5 = w();
      return out;
    });
    note('неделя: ' + JSON.stringify(r));
    check(r.here.care === 28 && r.here.kids.length === 1, 'неделя: ребёнок 2 лет дома — уход 28 ч и строка «Дети · уход»', r.here);
    for (const k of ['otherCity', 'abroad', 'other5']) check(r[k].care === 0 && !r[k].kids.length && r[k].free === r.none.free, `неделя: ребёнок не с вами (${k}) — ухода нет, строки «Дети» нет, свободно как без детей`, r[k]);
    check(!errors.length, 'неделя: без ошибок', errors);
    await ctx.close();
  }

  // ---------- 6. Старый курс при перегрузке ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 41 });
    const r = await pg.evaluate(() => {
      const out = [];
      s.age = 30; s.birthYear = s.year - 30; s.cash = 1e6;
      const d = careers.find(d => d.months && d.months >= 6);
      for (const load of ['light', 'overloaded']) {
        s.studyTrack = null; s.job = null; s.workHours = 40;
        if (load === 'overloaded') { s.job = { title: 'Инженер', salary: c().wage, tenure: 3 }; s.workHours = 60; __kid(1, s.country, residenceCity()); }
        startEducation(d.id, s.country, 'self'); s.pending = []; __close();
        const t = s.studyTrack; if (!t) { out.push({ load, fail: true }); continue; }
        const L = week276(), sq = squeeze276(L);
        const p0 = t.progress, months = [];
        for (let i = 0; i < 3; i++) {
          const a = s.studyTrack.progress; __adv(1);
          const paid = (finance40().period?.rows || []).filter(r => r.kind === 'education').reduce((n, r) => n + (r.paid || 0), 0);
          months.push({ d: +(s.studyTrack.progress - a).toFixed(3), f: +areaF276('study').toFixed(3), fee: +t.fee.toFixed(2), paid: +paid.toFixed(2) });
        }
        out.push({ load, free: Math.round(L.free), fStudy: +(sq.f.study || 0).toFixed(2), progress3m: s.studyTrack ? +(s.studyTrack.progress - p0).toFixed(2) : 'done', months });
      }
      return out;
    });
    note('курс: ' + JSON.stringify(r));
    const [light, over] = r;
    check(light.progress3m === 3, 'старый курс без перегрузки: 3 месяца за 3 месяца', light);
    check(over.fStudy > .5 && over.months.every(m => Math.abs(m.d - Math.max(.25, 1 - .75 * m.f)) < .01) && over.progress3m < 2, 'старый курс при перегрузке: темп каждый месяц 1 − 0,75 × доля недостающих часов учёбы (как studyPace276)', over);
    check([light, over].every(x => x.months.every(m => m.paid > 0 && Math.abs(m.paid / m.d - m.fee) <= m.fee * .02)), 'старый курс: месяц курса стоит цену месяца — и при перегрузке (платёж по тому же темпу, что ход)', r.map(x => x.months));
    check(!errors.length, 'старый курс: без ошибок', errors);
    await ctx.close();
  }

  // ---------- 7. Своё дело при смерти ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 11 });
    const r = await pg.evaluate(() => {
      s.age = 40; s.birthYear = s.year - 40; s.cash = 5e6; s.health = 90; s.illness = null;
      const kid = __kid(10, s.country, residenceCity());
      const ok = startEnterprise152('services', 'Салон', 'hair'); s.pending = []; __close();
      const b = s.enterprise152;
      b.cash += 30000; b.ownPremises266 = true;
      const price = bzSalePrice272(b), premises = premisesPrice266(b), bcash = b.cash, cash = s.cash;
      s.birthMonth = (s.clock.month + 1) % 12;
      const m = mortality258; mortality258 = () => true; let g = 0; while (!s.dead && g++ < 14) __adv(1); mortality258 = m;
      if (typeof continueEstate274 === 'function') continueEstate274(true);
      const q = estates58().cases.find(q => q.person === 'player');
      const e = s.log.find(e => e.title === 'Имущество после утраты');
      const heir = q && q.heirs.find(h => h.person !== 'player' && h.person !== 'community');
      return { ok, dead: s.dead, price, premises, bcash, cash, status: b.status, rec: b.estate27512 || null, owned: ownedEnterprises168().length, q: q && { openingCash: q.openingCash, business: q.business27512 }, entry: e ? e.text : '', ending: s.ending || '', note: heir && typeof inheritanceNote274 === 'function' ? inheritanceNote274(q, heir.person) : '' };
    });
    note('смерть владельца: ' + JSON.stringify({ ...r, ending: r.ending.slice(-200), entry: r.entry.slice(-200) }));
    const value = r.rec ? r.rec.cash + r.rec.price + r.rec.premises : NaN;
    check(r.ok && r.dead, 'смерть владельца: дело открыто, персонаж умер', r);
    check(r.status === 'closed' && r.owned === 0, 'смерть владельца: дело больше не числится за умершим', r);
    check(!!r.q && r.q.business?.length === 1 && Math.abs(r.q.business[0].amount - value) <= 1, `смерть владельца: касса ${Math.round(r.rec?.cash)} + оценка ${r.rec?.price} + своё помещение ${r.rec?.premises} — в наследство`, r.q);
    check(!!r.q && r.q.openingCash >= value - 1, 'смерть владельца: деньги за дело вошли в наследственную массу', r.q);
    check(/Своё дело «Салон» продано по оценке — .+ вошли в наследство\./.test(r.entry), 'смерть владельца: строка в записи «Имущество после утраты»', r.entry.slice(-300));
    check(/Своё дело «Салон» продано по оценке — [^.]+ вошли в наследство\. История этой жизни завершена\.$/.test(r.ending), 'смерть владельца: строка в «Итогах» (s.ending) — перед «История этой жизни завершена.»', r.ending.slice(-300));
    check(/в том числе от продажи своего дела «Салон»/.test(r.note), 'смерть владельца: наследник видит продажу дела в строке о наследстве', r.note);
    check(!errors.length, 'смерть владельца: без ошибок', errors);
    await ctx.close();
  }

  // Смерть владельца дела с личным минусом: в наследство — только то, что осталось после долга.
  for (const debt of ['part', 'all']) {
    const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 11 });
    const r = await pg.evaluate(debt => {
      s.age = 40; s.birthYear = s.year - 40; s.cash = 5e6; s.health = 90; s.illness = null;
      __kid(10, s.country, residenceCity());
      startEnterprise152('services', 'Салон', 'hair'); s.pending = []; __close();
      const b = s.enterprise152; b.cash += 30000;
      s.birthMonth = (s.clock.month + 1) % 12;
      const m = mortality258; mortality258 = () => true; s.cash = debt === 'part' ? -10000 : -1e6;
      let g = 0; while (!s.dead && g++ < 14) __adv(1); mortality258 = m;
      if (typeof continueEstate274 === 'function') continueEstate274(true);
      const q = estates58().cases.find(q => q.person === 'player');
      const heir = q && q.heirs.find(h => h.person !== 'player' && h.person !== 'community');
      return { rec: b.estate27512, opening: q.openingCash, line: (s.log.find(e => e.title === 'Имущество после утраты')?.text || '').replace(/^.*Оформление займёт три месяца\. /, ''), note: heir ? inheritanceNote274(q, heir.person) : '' };
    }, debt);
    note(`смерть владельца с долгом (${debt}): ` + JSON.stringify(r));
    if (debt === 'part') check(!!r.rec && r.rec.sale > r.rec.amount && r.rec.amount > 0 && Math.abs(r.opening - r.rec.amount) <= 1 && r.line.replace(/\D/g, '').includes(String(Math.round(r.rec.amount))), 'смерть владельца, личный минус: в строке — сколько на самом деле вошло в наследство', r);
    else check(!!r.rec && r.rec.sale > 0 && r.rec.amount === 0 && /продано по оценке — деньги ушли на долги\./.test(r.line) && !/от продажи/.test(r.note), 'смерть владельца, долг больше дела: «деньги ушли на долги», у наследника без «от продажи»', r);
    check(!errors.length, `смерть владельца с долгом (${debt}): без ошибок`, errors);
    await ctx.close();
  }

  // ---------- 8. «Переехать сюда» в своё жильё: партнёр ----------
  for (const kase of ['together', 'apart', 'otherCity']) {
    const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27512 });
    const r = await pg.evaluate(kase => {
      s.age = 34; s.job = s.job || generateJob(); s.creditBlockedUntil = 0; s.cash = 5e6;
      moveHome('rent', residenceCity(), 'suburb'); s.pending = []; __close();
      const p = person('Партнер', s.age, s.gender === 'm' ? 'f' : 'm', s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity(); p.careerVariety = true; p.privateCash = 1e7; p.inner ??= { trust: 80, strain: 5 }; p.inner.trust = 80; s.people.push(p); family54().agreements[p.id] = householdDefault54(p); s.housing.occupant = p.id;
      if (kase === 'apart') { p.cohabit = false; p.separateHome61 = true; s.housing.occupant = null; delete family54().agreements[p.id]; }
      __adv(1);
      const city = kase === 'otherCity' ? cities[s.country].find(c => c !== residenceCity()) : residenceCity();
      const m = market41('buy', 'flat', city), q = m.listings.find(q => !housingState41().used.includes(q.id));
      buyHouse41(q); s.pending = []; __close();
      const prop = s.properties.at(-1);
      propertyMenu(prop.id);
      const text = (document.querySelector('#modal')?.textContent || '').replace(/\s+/g, ' ');
      const btn = [...document.querySelectorAll('#modal .options button')].find(b => /^Переехать сюда/.test(b.textContent.trim()));
      if (btn) btn.click();
      for (let i = 0; i < 4 && $('#modal').open; i++) { const ok = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => /Переехать|Подтвердить|Согласиться/.test(b.textContent)); if (!ok) break; ok.click(); }
      __close(); s.pending = [];
      return { name: p.name, kase, text: text.slice(-400), btn: !!btn, home: s.housing.propertyId === prop.id, mode: s.housing.mode, occupant: s.housing.occupant === p.id, cohabit: !!p.cohabit, sameCity: p.city18 === residenceCity(), deal: !!householdDeal54(), apart: s.log.some(e => e.title === 'Живёте раздельно') };
    }, kase);
    note('переехать сюда: ' + JSON.stringify(r));
    if (kase === 'together') {
      check(r.text.includes('Переезжаете вдвоём: ' + r.name + '.') && !r.text.includes('остаётся по прежнему адресу'), '«Переехать сюда» в своём городе: в окне «Переезжаете вдвоём: имя», без «остаётся»', r.text);
      check(r.btn && r.home && r.mode === 'own' && r.occupant && r.cohabit && r.sameCity && r.deal && !r.apart, '«Переехать сюда» в своём городе: партнёр переехал с вами, живёте вместе, общие расходы остались', r);
    } else if (kase === 'apart') {
      check(!r.text.includes('Переезжаете вдвоём') && r.btn && r.home && !r.occupant && !r.cohabit, '«Переехать сюда», живёте порознь: переезжаете один, как раньше', r);
    } else {
      check(r.text.includes(r.name + ' остаётся по прежнему адресу') && r.btn && r.home && !r.occupant, '«Переехать сюда» в другом городе: партнёр остаётся, и окно так и говорит', r);
    }
    check(!errors.length, `«Переехать сюда» (${kase}): без ошибок`, errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
