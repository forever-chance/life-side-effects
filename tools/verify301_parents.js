// Проверки сборки 301 «Деньги родителей: расходы на детей» (family301-data.js, family301.js). Без сервера:
//   node tools/verify301_parents.js      BASE=1 — index.html без family301*.js (проверки сборки падают)
//   INF=off — без индекса цен 294
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-301.txt, без lookbehind.
// 1. 25 стран: таблица, расход на детей по возрасту, месяц без NaN.
// 2. Месяц: родитель платит за детей дома (доход − расходы − дети, не ниже нуля); кто считается ребёнком дома.
// 3. Пол страны: пособие и доплата до социальной помощи 283 уменьшают расход.
// 4. Взрослая родня с детьми платит из своего кошелька (family27).
// 5. Прогноз = факт у героя, живущего с родителями (младший брат дома), на 12 месяцев; monthlyBudget.
// 6. Помощь на жизнь и на учёбу видят те же расходы (supportParents68, educationSupport17).
// 7. Достаток держится при смене работы родителя; работы, которые уже были, не меняются.
// 8. Старое сохранение: накопленное не обнуляется, расходы — с месяца после открытия.
// 9. Продолжение 274; случайные числа игры не тратятся; отрисовка не пишет в s.
// 10. Доля бедных детств по достатку: 4 года детства (6–9 лет) в br, in, za, nl по трём уровням достатка.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="family301(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 600) }; } };
const note = t => console.log('note ' + t);

async function page(browser, { seed = 301, country = 'br', gender = 'f', age = '18' } = {}) {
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
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__calm = rand => () => .1 + .89 * rand();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    // Герой age лет живёт с родителями: inc — доли зарплаты родителей (null — родителя нет), sibs — возрасты братьев и сестёр.
    window.__family = ({ cc = s.country, age = 10, inc = [.3, .3], sibs = [], cash = 0 } = {}) => {
      s.country = cc; s.birthCountry = cc; if (s.housing) { s.housing.country = cc; s.housing.city = cities[cc][0]; }
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0; s.workHours = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Партнер', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      delete s.family17; delete s.family27; delete s.family301; delete s.family54;
      const ps = [];
      if (inc[0] != null) ps.push(__person('Мать', 60, 38, 'f'));
      if (inc[1] != null) ps.push(__person('Отец', 60, 40, 'm'));
      const sb = sibs.map((a, i) => __person(i % 2 ? 'Сестра' : 'Брат', 55, a, i % 2 ? 'f' : 'm'));
      for (const p of [...ps, ...sb]) { p.country = cc; p.city18 = cities[cc][0]; }
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of sb) if (p.bio27) p.bio27.parents = ps.map(p => p.id);
      ps.forEach((p, i) => { const r = inc.filter(x => x != null)[i]; p.finance17 = { incomeRatio: r, expenseRatio: .45, obligations: 0, educationPriority: .65 }; if (p.bio27) { p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: r }; p.bio27.ambition = 0; } p.privateCash = cash; p.inner.trust = 70; });
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: ps[0]?.id || null, city: cities[cc][0], active: true, propertyId: null });
      if (s.age >= 18) { s.family17.household = null; }
      if (s.director277) s.director277.y = null;
      return { ps: ps.map(p => p.id), sibs: sb.map(p => p.id) };
    };
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/\.(nan|NaN)/.test(x)); };
    // Доход родителя за месяц — как familyMonthly17 (family27: работа из биографии).
    window.__credit = p => { const r = p.bio27 ? (p.bio27.job?.incomeRatio ?? p.bio27.pension ?? 0) : p.finance17.incomeRatio; return countries[p.country].wage * r / 12 - countries[p.country].cost * p.finance17.expenseRatio / 12 - (p.finance17.obligations || 0); };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без family301*.js' : 'код: family301*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('family301-data.js'), c = order.indexOf('family301.js'), b = order.indexOf('bootstrap61.js');
    check(d > order.indexOf('childhood298.js') && d > order.indexOf('childhood300.js') && d > order.indexOf('jobs299.js') && d > order.indexOf('offers297.js') && d > order.indexOf('fixes27563.js') && d > order.indexOf('inflation294.js') && c === d + 1 && require('./order_check').tail(order, c, b) /* 275.75: общая проверка порядка */, '0. family301-data.js и family301.js — после childhood298.js, childhood300.js и jobs299.js, последними перед bootstrap61.js', order.slice(d - 1, b + 1));
    check(/family301\.js\?v=301/.test(INDEX_RAW) && /family301-data\.js\?v=(301|3[5-9]\d)/.test(INDEX_RAW), '0. ?v=301');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['family301.js', 'family301-data.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
    check(/life-offline-3\d\d/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-301 (или новее)');
    const lb = ['family301.js', 'family301-data.js'].filter(f => fs.existsSync(path.join(ROOT, f)) && /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length, '0. без lookbehind', lb);
    const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
    check(/family301/.test(md), '0. CLAUDE.md: абзац о 301');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-301.txt')), '0. CHANGES-301.txt');
    const src = fs.existsSync(path.join(ROOT, 'family301.js')) ? fs.readFileSync(path.join(ROOT, 'family301.js'), 'utf8') : '';
    check(src && !/Math\.random|Date\.now|chance\(|pick\(/.test(src), '0. family301.js не зовёт случайные числа и часы');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'br' });
    const have = await ev(pg, () => typeof kidsBill301 === 'function');
    check(have === !BASE, '1. модуль загружен' + (BASE ? ' (BASE: нет)' : ''));

    // ---------- 1. 25 стран ----------
    const r1 = await ev(pg, () => {
      Math.random = __calm(seeded269(11));
      const out = { miss: [], bad: [], nan: [], rows: [] };
      for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) {
        if (typeof family301Country === 'undefined' || !family301Country[cc]) out.miss.push(cc);
        __family({ cc, age: 9, inc: [.3, .3], sibs: [2, 14], cash: countries[cc].cost });
        const ps = parents17(), bill = typeof kidsBill301 === 'function' ? kidsBill301() : null;
        const v = ps.map(p => bill?.pay[p.id]);
        if (!bill || !v.every(x => Number.isFinite(x) && x >= 0) || Math.abs(v[0] - v[1]) > 1e-6) out.bad.push([cc, v]);
        const H = bill?.homes?.[0];
        out.rows.push(cc + ' ' + (H ? (H.kid * 12 / countries[cc].cost).toFixed(2) + '/' + (H.net * 12 / countries[cc].cost).toFixed(2) : '-'));
        for (let i = 0; i < 2; i++) __month();
        const n = __nan(); if (n.length || !parents17().every(p => Number.isFinite(p.privateCash) && p.privateCash >= 0)) out.nan.push([cc, n.slice(0, 3)]);
      }
      return out;
    });
    ck(() => !r1.error && !r1.miss.length, '1. family301Country — все 25 стран', r1.miss || r1);
    ck(() => !r1.bad.length, '1. расход на троих детей (2, 9, 14 лет) у обоих родителей — поровну, конечный, не отрицательный', r1.bad);
    ck(() => !r1.nan.length, '1. 25 стран: два месяца без NaN, деньги родителей не отрицательные', r1.nan);
    if (r1.rows) note('расход на троих детей / после пособия и пола, доля cost в год: ' + r1.rows.join(' · '));

    // ---------- 2. Месяц: родитель платит за детей дома ----------
    const r2 = await ev(pg, () => {
      Math.random = __calm(seeded269(21));
      const out = {};
      const f = __family({ cc: 'br', age: 9, inc: [.3, .3], sibs: [4], cash: 0 });
      const ps = parents17(); ps.forEach(p => p.privateCash = countries.br.cost * 2);
      // Зачисление месяца (familyMonthly17 на следующем тике) — без прочих трат месяца (карманные, покупка жилья родне).
      const x = s.clock; x.ticks++; const bill = kidsBill301();
      // 308: кошелёк — wallet308 (траты сверх обязательного): ожидаемое — та же функция.
      const sp = p => typeof spend308 === 'function' ? spend308(p, p.privateCash, countries[p.country].wage * (p.bio27 ? (p.bio27.job?.incomeRatio ?? p.bio27.pension ?? 0) : p.finance17.incomeRatio) / 12, countries[p.country].cost * p.finance17.expenseRatio / 12 + (p.finance17.obligations || 0) + (bill.pay[p.id] || 0)) : 0;
      const exp = ps.map(p => p.privateCash + __credit(p) - (bill.pay[p.id] || 0) - sp(p));
      out.kids = bill.homes.map(h => h.kids.map(k => k.id + ':' + k.age).join(','));
      out.per = ps.map(p => bill.pay[p.id] * 12 / countries.br.cost);
      familyMonthly17();
      out.got = ps.map(p => p.privateCash); out.exp = exp;
      // Денег мало: не ниже нуля.
      ps.forEach(p => p.privateCash = 10); x.ticks++; familyMonthly17(); out.floor = ps.map(p => p.privateCash);
      // Кто ребёнок дома: герой 18+ — нет; брат 18 — нет; брат в другом городе — нет; свой ребёнок героя — нет.
      __family({ cc: 'br', age: 19, inc: [.5, .5], sibs: [18, 12] });
      const sib = s.people.find(p => p.role === 'Брат' && p.age === 18), sis = s.people.find(p => p.role === 'Сестра');
      let b2 = kidsBill301(); out.adult = b2.homes.map(h => h.kids.map(k => k.id === 'player' ? 'player' : living(k.id)?.age));
      sis.city18 = cities.br[1]; b2 = kidsBill301(); out.away = b2.homes.length;
      // Развод: за героя платит тот, с кем он живёт.
      __family({ cc: 'br', age: 10, inc: [.5, .5] });
      const [m, d] = parents17(); s.family17.separation132 = { caregiverId: m.id, otherParentId: d.id, support: false };
      const b3 = kidsBill301(); out.div = [b3.pay[m.id] > 0, !b3.pay[d.id]];
      // Ушли из дома (289) — родители за героя не платят.
      delete s.family17.separation132; s.child289 = { run: { done: false } };
      out.run = Object.keys(kidsBill301().pay).length; delete s.child289;
      // 300: опека бабушки, приёмная семья, детский дом — родители не платят; живёте у бабушки (жилец не родитель) — тоже;
      // родитель в заключении — не платит.
      out.care = ['relative', 'foster', 'residential'].map(kind => { s.family17.care136 = { kind }; return Object.keys(kidsBill301().pay).length; });
      delete s.family17.care136;
      const g = __person('Бабушка', 60, 70, 'f'); const occ = s.housing.occupant; s.housing.occupant = g.id;
      out.gran = Object.keys(kidsBill301().pay).length; s.housing.occupant = occ;
      // Опека родителя (care136 kind 'parent') — платит он; развод: жилец-родитель, а не опекун по договору.
      s.family17.care136 = { kind: 'parent', caregiverId: d.id }; out.careParent = Object.keys(kidsBill301().pay); delete s.family17.care136;
      s.family17.separation132 = { caregiverId: m.id, otherParentId: d.id, support: false }; const occ0 = s.housing.occupant; s.housing.occupant = d.id;
      out.occDiv = Object.keys(kidsBill301().pay); s.housing.occupant = occ0; delete s.family17.separation132;
      out.ids = [m.id, d.id];
      d.custody145 = { status: 'serving', ends: s.clock.ticks + 60 };
      const b4 = kidsBill301(); out.jail = [!!b4.pay[m.id], !b4.pay[d.id], typeof custodyActive145 === 'function' && custodyActive145(d)]; delete d.custody145;
      // «Деньги семьи»: строка «На детей дома уходит: …».
      familyFinance17(); out.ffText = $('#modal').innerText; if ($('#modal').open) closeModal();
      // Свой ребёнок героя — расход героя.
      __family({ cc: 'br', age: 30, inc: [.5, .5] });
      const k = __person('Ребенок', 70, 5, 'f'); familyState27(); k.bio27.parents = ['player'];
      out.own = Object.keys(kidsBill301().pay).length;
      return out;
    });
    ck(() => r2.got.every((g, i) => Math.abs(g - r2.exp[i]) < 1), '2. месяц: деньги родителя = было + доход − расходы − дети (br, герой 9, брат 4)', r2);
    ck(() => r2.floor.every(v => v >= 0 && Number.isFinite(v)), '2. денег не хватает — у родителя ноль, не минус', r2.floor);
    ck(() => r2.per.every(v => v > .15 && v < .5), '2. двое детей обходятся каждому родителю в 0,15–0,5 cost в год', r2.per);
    ck(() => r2.kids[0]?.split(',').length === 2, '2. дети дома — герой и брат', r2.kids);
    ck(() => JSON.stringify(r2.adult) === JSON.stringify([[12]]) && r2.away === 0, '2. герой 19 и брат 18 — не дети дома; сестра в другом городе — тоже', [r2.adult, r2.away]);
    ck(() => r2.div[0] && r2.div[1], '2. после развода за героя платит тот, с кем он живёт', r2.div);
    ck(() => r2.care.every(n => n === 0) && r2.gran === 0, '2. опека бабушки, приёмная семья, детский дом, жизнь у бабушки — родители за героя не платят (300)', [r2.care, r2.gran]);
    ck(() => JSON.stringify(r2.careParent) === JSON.stringify([r2.ids[1]]) && JSON.stringify(r2.occDiv) === JSON.stringify([r2.ids[1]]), '2. опека родителя (care136 parent) и развод, когда живёте у второго родителя, — платит тот, у кого живёте', [r2.careParent, r2.occDiv, r2.ids]);
    ck(() => r2.jail[0] && r2.jail[1] && r2.jail[2], '2. родитель в заключении (custody145) не платит — платит второй', r2.jail);
    ck(() => /На детей дома уходит: .+ — .+ — .+\/мес\./.test(r2.ffText || '') && !/мес\.\./.test(r2.ffText || ''), '2. «Деньги семьи»: строка «На детей дома уходит: Мама — Имя — N/мес.»', (r2.ffText || '').slice(0, 300));
    ck(() => r2.run === 0 && r2.own === 0, '2. ушёл из дома (289) — родители не платят; свой ребёнок героя — не расход родителей', [r2.run, r2.own]);

    // ---------- 3. Пол страны ----------
    const r3 = await ev(pg, () => {
      const out = {};
      for (const cc of ['nl', 'de', 'br', 'mx']) {
        __family({ cc, age: 9, inc: [0, 0], sibs: [5] });
        const H0 = kidsBill301().homes[0];
        __family({ cc, age: 9, inc: [.65, .65], sibs: [5] });
        const H1 = kidsBill301().homes[0];
        out[cc] = { poorNet: H0.net, poorHelp: H0.help, allow: H0.allow, kid: H0.kid, midNet: H1.net, midHelp: H1.help };
      }
      return out;
    });
    ck(() => ['nl', 'de'].every(cc => r3[cc].poorNet < r3[cc].midNet && r3[cc].poorHelp > r3[cc].allow), '3. nl, de: семье без дохода социальная помощь покрывает детей — расход меньше, чем у семьи со средним доходом', r3);
    ck(() => r3.mx.poorHelp === r3.mx.allow && Math.abs(r3.mx.midNet - (r3.mx.kid - r3.mx.allow)) < 1e-6 && r3.br.midHelp === r3.br.allow, '3. mx (помощи нет), br средний доход — только пособие на детей', r3);

    // ---------- 4. Взрослая родня с детьми ----------
    const r4 = await ev(pg, () => {
      Math.random = __calm(seeded269(41));
      __family({ cc: 'br', age: 30, inc: [.5, .5] });
      const sis = __person('Сестра', 60, 34, 'f'); familyState27();
      sis.bio27.job = { title: 'Работа', incomeRatio: 1, cls301: 1 }; sis.privateCash = countries.br.cost * 3;
      const kid = __person('Племянник', 40, 6, 'm'); familyState27(); kid.bio27.parents = [sis.id]; kid.city18 = sis.city18;
      /* 364: сестра с доверием 60 может сама помочь герою в трудный месяц (engine05 «Семья помогла», −1% расходов страны из её кошелька) — с 360 случайные числа выпадают так, что помогает; проверка — только о детях, помощь закрыта на этот месяц */
      try { engineState05(); s.eventLedger05['family.practicalAid:' + sis.id] = { tick: s.clock.ticks + 1, policy: 'state', signature: '' }; } catch (e) {}
      const x = s.clock; x.ticks++; const due = kidsBill301().pay[sis.id] || 0;
      const c0 = sis.privateCash;
      // 308: кошелёк родни — wallet308 (траты сверх обязательного, дети — после).
      const exp = typeof wallet308 === 'function' ? Math.max(0, wallet308(sis, c0, countries.br.wage / 12, countries.br.cost * .65 / 12, due) - due) : Math.max(0, c0 + (countries.br.wage * 1 - countries.br.cost * .65) / 12 - due);
      x.ticks--; __month();
      return { due, got: sis.privateCash, exp };
    });
    ck(() => r4.due > 0 && Math.abs(r4.got - r4.exp) < 1, '4. сестра героя с сыном 6 лет платит за него из своего кошелька (family27)', r4);

    // ---------- 6. Помощь на жизнь и на учёбу ----------
    const r6 = await ev(pg, () => {
      __family({ cc: 'br', age: 20, inc: [.65, .65], sibs: [8], cash: 0 });
      parents17().forEach(p => p.privateCash = countries.br.cost * 2);
      const a = supportParents68().reduce((n, q) => n + q.monthly, 0);
      const sib = s.people.find(p => p.role === 'Брат'); sib.age = 19;
      const b = supportParents68().reduce((n, q) => n + q.monthly, 0);
      sib.age = 8;
      const keep = parents17().map(p => p.finance17.obligations);
      const q = livingQuote68();
      return { withKid: a, noKid: b, kept: keep.every(v => v === 0), q: Number.isFinite(q.amount) };
    });
    ck(() => r6.withKid < r6.noKid && r6.kept && r6.q, '6. помощь родителей на жизнь меньше, пока дома младший брат; obligations в сохранении не меняется', r6);

    // ---------- 7. Достаток держится при смене работы ----------
    const r7 = await ev(pg, () => {
      const out = {};
      for (const bg of ['low', 'mid', 'high']) {
        s.background = bg;
        __family({ cc: 'br', age: 8, inc: [.3, .3] });
        __month();
        const [m] = parents17(); const old = m.bio27.job;
        m.bio27.job = { profession: 'x', title: 'Новая', incomeRatio: 1, months: 0 };
        __month();
        out[bg] = { legacy: old.incomeRatio, legacyMark: old.cls301, now: m.bio27.job.incomeRatio, mark: m.bio27.job.cls301, fin: m.finance17.incomeRatio };
      }
      s.background = 'mid';
      // Старое сохранение: работа без отметки в первый месяц не меняется.
      __family({ cc: 'br', age: 8, inc: [.3, .3] }); s.background = 'low';
      const [m] = parents17(); m.bio27.job = { profession: 'x', title: 'Старая', incomeRatio: 1, months: 0 };
      __month(); out.old = m.bio27.job.incomeRatio;
      s.background = 'mid';
      return out;
    });
    ck(() => r7.low.now === .5 && r7.mid.now === 1 && r7.high.now === 1.5 && r7.low.legacy === .3 && r7.low.legacyMark === 1, '7. новая работа родителя: зарплата × достаток (низкий ×0,5, средний ×1, высокий ×1,5); стартовая не меняется', r7);
    ck(() => r7.old === 1, '7. работа, которая была до первого месяца с 301 (старое сохранение), не меняется', r7);

    // ---------- 8. Старое сохранение ----------
    {
      const r8a = await ev(pg, () => {
        Math.random = __calm(seeded269(81));
        __family({ cc: 'br', age: 10, inc: [.3, .3], sibs: [6] });
        const big = countries.br.cost * 7;
        parents17().forEach(p => { p.privateCash = big; delete p.bio27.job.cls301; });
        delete s.family301;
        save(); if (typeof flushSave264 === 'function') flushSave264();
        return { big, ids: parents17().map(p => p.id) };
      });
      await pg.reload(); await pg.waitForFunction("typeof start==='function'");
      const r8 = await ev(pg, ([big, ids]) => {
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        const out = {};
        if (!s) return { nos: true };
        if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
        out.loaded = ids.map(id => living(id)?.privateCash);
        out.st = !!s.family301;
        if (typeof render === 'function') render();
        out.afterRender = ids.map(id => living(id)?.privateCash);
        const x = s.clock; x.ticks++; const bill = typeof kidsBill301 === 'function' ? kidsBill301() : { pay: {} }; x.ticks--;
        x.ticks++; /* 308: wallet308 — на тике месяца */
        const exp = ids.map(id => { const p = living(id); const r = p.bio27.job.incomeRatio, I = countries[p.country].wage * r / 12, N = countries[p.country].cost * .45 / 12 + (bill.pay[id] || 0); return typeof wallet308 === 'function' ? wallet308(p, p.privateCash, I, N) : Math.max(0, p.privateCash + I - N); });
        x.ticks--;
        x.ticks++; familyMonthly17();
        out.month = ids.map(id => living(id)?.privateCash); out.exp = exp; out.big = big;
        return out;
      }, [r8a.big, r8a.ids]);
      ck(() => !r8.nos && r8.loaded.every(v => Math.abs(v - r8a.big) < 1e-6) && r8.afterRender.every(v => Math.abs(v - r8a.big) < 1e-6) && !r8.st, '8. старое сохранение: при открытии и отрисовке запас родителей не тронут', r8);
      ck(() => r8.month.every((v, i) => Math.abs(v - r8.exp[i]) < 1) && r8.month.every(v => v < r8a.big + 1e9), '8. расходы на детей — с первого месяца после открытия', r8);
    }

    await ctx.close();
    check(!errors.length, '1–8. без ошибок страницы', errors.slice(0, 3));
  } catch (e) { check(false, 'исключение теста', String(e && e.stack || e)); }


  // ---------- 5. Прогноз = факт у героя, живущего с родителями (младшие брат и сестра дома) ----------
  for (const cc of ['br', 'de', 'ru', 'in']) {
    try {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: '18', gender: 'm', seed: 7061 });
      const r5 = await ev(pg, () => {
        Math.random = __calm(seeded269(51));
        const deal = parentLiving17(); if (!deal) return { nodeal: s.housing.mode };
        const p = living(deal.parentId);
        familyState27();
        for (const [a, g] of [[10, 'm'], [3, 'f']]) { const k = __person(g === 'm' ? 'Брат' : 'Сестра', 55, a, g); familyState27(); k.bio27.parents = parents17().map(q => q.id); }
        s.job = generateJob(); s.job.salary = Math.round(c().wage * .6); s.workHours = 30;
        for (const q of parents17()) { if (q.bio27) { q.bio27.job = { title: 'Работа', incomeRatio: .3, cls301: 1 }; q.bio27.ambition = 0; } estates58().purchases[q.id] = s.clock.ticks + 999; }
        __month();
        const due = c().cost * Math.max(0, .55 - deal.personalRatio) / 12;
        p.privateCash = due * 2.5; // запас на пару месяцев: родитель с детьми платит долю, пока хватает
        for (const q of parents17()) if (q !== p) q.privateCash = 0;
        const kids = typeof kidsBill301 === 'function' ? kidsBill301().pay[p.id] || 0 : 0;
        const b = monthlyBudget(); const F = forecast27514(12).map(f => f.cash), got = [], par = [];
        let fact = null;
        for (let i = 0; i < 12; i++) { const c0 = s.cash; __month(); got.push(s.cash); par.push(p.privateCash); if (i === 0) fact = s.cash - c0; }
        return { free: b.free, fact, F, got, par, kids, mode: s.housing.mode };
      });
      if (r5?.error || r5?.nodeal) check(false, '5 ' + cc + '. сценарий', r5);
      else {
        check(r5.kids > 0 && r5.mode === 'parents', '5 ' + cc + '. родитель платит за младших (' + Math.round(r5.kids) + '/мес.), герой живёт у родителей', r5);
        check(Math.abs(r5.free - r5.fact) < 1.5, '5 ' + cc + '. monthlyBudget у живущего с родителями = факт месяца', [r5.free, r5.fact]);
        const d = r5.F.map((f, i) => Math.abs(f - r5.got[i]));
        check(d.every(x => x < 2), '5 ' + cc + '. прогноз на 12 месяцев = факт (деньги родителя с детьми переходят из месяца в месяц)', { F: r5.F.map(Math.round), got: r5.got.map(Math.round), par: r5.par.map(Math.round) });
      }
      check(!errors.length, '5 ' + cc + '. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    } catch (e) { check(false, 'исключение теста (5 ' + cc + ')', String(e && e.stack || e)); }
  }

  try {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3019 });
    const r9 = await ev(pg, () => {
      const out = {};
      // Случайные числа: расчёт и обёртки не тратят их.
      __family({ cc: 'ru', age: 20, inc: [.5, .5], sibs: [9], cash: 1e6 });
      let n = 0; const keep = Math.random; Math.random = () => { n++; return .5; };
      try {
        if (typeof kidsBill301 === 'function') kidsBill301();
        const a = n; household27514(); supportParents68(); const b = n;
        out.calls = [a, b];
        if (typeof B301 === 'object') { n = 0; B301.household27514(); B301.supportParents68(); out.base = n; }
      } finally { Math.random = keep; }
      // Отрисовка ничего не пишет.
      __family({ cc: 'ru', age: 11, inc: [.3, .4], sibs: [7], cash: 5e4 });
      const look = () => { render(); try { familyFinance17(); } catch (e) {} if ($('#modal').open) closeModal(); try { forecast27514(6); monthlyBudget(); livingQuote68(); } catch (e) {} };
      look(); // первый показ заводит свои структуры и в прежней игре
      const snap = () => { const o = JSON.parse(JSON.stringify(s)); delete o.savedAt; return JSON.stringify(o); };
      const before = snap(); look();
      out.same = snap() === before;
      // Продолжение 274: умер герой 44 лет, продолжаем за его сына 12 лет — живёт с матерью; месяц без NaN, мать платит за него.
      __family({ cc: 'ru', age: 44, inc: [.5, .5] });
      s.job = generateJob(); s.job.salary = Math.round(c().wage); s.cash = c().cost;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      const P = __person('Партнер', 70, 42, 'f'); P.married = true; P.cohabit = true; P.privateCash = c().cost * 2;
      const kid = __person('Ребенок', 70, 12, 'm'); familyState27(); kid.bio27.parents = ['player', P.id]; kid.birth49 = { method: 'birth', parents: ['player', P.id] };
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      try { estateObserve58(); } catch (e) {}
      save(); if (typeof flushSave264 === 'function') flushSave264();
      continueCache274 = null;
      out.ok = continueAs274(kid.id);
      __close(); s.clock.running = false;
      out.age = s.age; out.mode = s.housing?.mode;
      const ps = parents17(); out.parents = ps.map(p => p.role);
      out.payers = typeof kidsBill301 === 'function' ? Object.keys(kidsBill301().pay).length : -1;
      out.st = !!s.family301;
      for (let i = 0; i < 3; i++) __month();
      out.nan = __nan().slice(0, 4);
      out.cash = ps.map(p => p.privateCash);
      out.marks = ps.map(p => p.bio27?.job ? p.bio27.job.cls301 : 'нет работы');
      return out;
    });
    ck(() => r9.calls[0] === 0 && r9.calls[1] === r9.base, '9. случайные числа: расчёт не тратит, обёртки — столько же, сколько прежние функции', r9);
    ck(() => r9.same, '9. отрисовка, «Деньги семьи», прогноз и monthlyBudget ничего не пишут в s', r9.same);
    ck(() => r9.ok && r9.age === 12 && r9.payers >= 1 && !r9.nan.length && r9.cash.every(Number.isFinite), '9. продолжение 274 за сына 12 лет: родитель платит за него, три месяца без NaN', r9);
    ck(() => r9.marks.every(m => m === 1 || m === 'нет работы'), '9. продолжение 274: работы родителей нового героя не получили множитель достатка', r9.marks);
    check(!errors.length, '9. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'исключение теста (9)', String(e && e.stack || e)); }


  // ---------- 11. Помощь родителей на жизнь (students68): monthlyBudget и прогноз = факт ----------
  for (const cc of ['br', 'ru']) {
    try {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: '18', gender: 'f', seed: 21 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(8));
        __family({ cc: s.country, age: 19, inc: [.3, .3], sibs: [9, 4, 12], cash: 0 });
        for (const q of parents17()) { estates58().purchases[q.id] = s.clock.ticks + 999; q.inner.trust = 70; }
        Object.assign(s.housing, { mode: 'rent', occupant: null, active: true }); s.family17.household = null;
        s.cash = c().cost * 2; parents17().forEach(p => p.privateCash = c().cost * 1.5);
        __month();
        const off = livingOffer68(); if (!(off && agreeLiving68())) return { nosupport: livingQuote68().amount };
        const b = monthlyBudget(), F = forecast27514(6), L = at27514(1, lines27514);
        const row = (L.inc || []).find(x => x.id === 'living68');
        const got = [], paid = []; let fact = null;
        for (let i = 0; i < 6; i++) { const c0 = s.cash, h0 = students68().support.history.length; __month(); if (i === 0) fact = s.cash - c0; got.push(s.cash); const h = students68().support.history; paid.push(h.length > h0 ? h[h.length - 1].paid : 0); }
        return { free: b.free, fact, fam: b.familyLiving68, row: row ? row.v : 0, F: F.map(f => f.cash), got, paid };
      });
      if (r?.error || r?.nosupport != null) check(false, '11 ' + cc + '. сценарий', r);
      else {
        check(r.row > 0 && Math.abs(r.row - r.paid[0]) < 1 && Math.abs(r.fam - r.paid[0]) < 1, '11 ' + cc + '. строка «Помощь родителей» и monthlyBudget = переводу родителей в следующем месяце', [r.row, r.fam, r.paid[0]]);
        check(Math.abs(r.free - r.fact) < 1.5, '11 ' + cc + '. monthlyBudget с помощью на жизнь = факт месяца', [r.free, r.fact]);
        const d = r.F.map((f, i) => Math.abs(f - r.got[i]));
        check(d.every(x => x < 2), '11 ' + cc + '. прогноз на 6 месяцев с помощью на жизнь = факт', { F: r.F.map(Math.round), got: r.got.map(Math.round), paid: r.paid.map(Math.round) });
      }
      check(!errors.length, '11 ' + cc + '. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    } catch (e) { check(false, 'исключение теста (11 ' + cc + ')', String(e && e.stack || e)); }
  }

  // ---------- 10. Доля бедных детств по достатку ----------
  {
    const r10 = {};
    for (const cc of ['br', 'in', 'za', 'nl']) {
      try {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 3010 });
        const r = await ev(pg, (cc) => {
          const out = {};
          const inc = { low: [.3, .3], mid: [.65, .65], high: [1.6, 1.6] };
          for (const bg of ['low', 'mid', 'high']) {
            let months = 0, hard = 0;
            for (let seed = 1; seed <= 3; seed++) {
              Math.random = __calm(seeded269(seed * 97 + cc.charCodeAt(0)));
              s.background = bg;
              __family({ cc, age: 6, inc: inc[bg], sibs: [3, 9], cash: 0 });
              for (let i = 0; i < 48 && !s.dead; i++) { __month(); const st = pov298().step; if (st >= 1) months++; if (st >= 2) hard++; }
            }
            out[cc + ':' + bg] = [months / 3, hard / 3];
          }
          return out;
        }, cc);
        if (r.error) check(false, '10 ' + cc + '. сценарий', r); else Object.assign(r10, r);
        check(!errors.length, '10 ' + cc + '. без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      } catch (e) { check(false, 'исключение теста (10 ' + cc + ')', String(e && e.stack || e)); }
    }
    note('месяцев бедности за 4 года (6–9 лет; туго+ / тяжело+): ' + Object.entries(r10).map(([k, v]) => k + ' ' + v.map(x => x.toFixed(0)).join('/')).join(' · '));
    ck(() => ['br', 'in', 'za'].every(cc => r10[cc + ':low'][0] >= 24), '10. низкий достаток в br, in, za — бедность не меньше половины из 4 лет', r10);
    ck(() => ['br', 'in', 'za', 'nl'].every(cc => r10[cc + ':mid'][1] <= 6 && r10[cc + ':high'][0] === 0), '10. средний — «тяжело» не дольше полугода, высокий — бедности нет', r10);
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
