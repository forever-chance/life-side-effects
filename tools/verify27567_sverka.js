// Проверки сборки 275.67 «Сверка №7» (fixes27567.js и точечные правки «275.67» в family270.js, save264.js, parents303.js,
// jobs299.js, game.js).
//   node tools/verify27567_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27567_sverka.js  — без индекса
//   DUMP=1 — числа продолжения (A2, A3).
//   BASE=1 — index.html без fixes27567.js: проверки того, что делает файл, падают (точечные правки остаются).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27567\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 27567, country = 'nl', age = '18', gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; window.__now0 = v => { d = v; }; });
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
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); __now0(1764000000000 + seed * 1000);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__calm = rand => () => .1 + .89 * rand();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__R = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
    // Месяц без окон; итоги года — отдельно (налог).
    window.__monthSplit = () => {
      __close(); s.clock.running = false; s.illness = null; __room();
      const c0 = s.cash; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      const c1 = s.cash; let y = false;
      if (s.clock.yearDue && !s.dead) { y = true; try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
      return { m: c1 - c0, y: s.cash - c1, yr: y };
    };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    // Герой age лет у родителей: inc — доли зарплаты родителей, sibs — возрасты братьев/сестёр.
    window.__family = ({ cc = s.country, age = 10, inc = [.3, .3], sibs = [], cash = 0, pcash = 0 } = {}) => {
      s.country = cc; s.birthCountry = cc; if (s.housing) { s.housing.country = cc; s.housing.city = cities[cc][0]; }
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = cash; s.workHours = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Партнер', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      delete s.family17; delete s.family27; delete s.family301; delete s.family54;
      const ps = [];
      if (inc[0] != null) ps.push(__person('Мать', 60, Math.max(38, age + 24), 'f'));
      if (inc[1] != null) ps.push(__person('Отец', 60, Math.max(40, age + 26), 'm'));
      const sb = sibs.map((a, i) => __person(i % 2 ? 'Сестра' : 'Брат', 55, a, i % 2 ? 'f' : 'm'));
      for (const p of [...ps, ...sb]) { p.country = cc; p.city18 = cities[cc][0]; }
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of sb) if (p.bio27) p.bio27.parents = ps.map(p => p.id);
      ps.forEach((p, i) => { const r = inc.filter(x => x != null)[i]; p.finance17 = { incomeRatio: r, expenseRatio: .45, obligations: 0, educationPriority: .65 }; if (p.bio27) { p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: r, cls301: 1 }; p.bio27.ambition = 0; } p.privateCash = pcash; p.inner.trust = 70; });
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: ps[0]?.id || null, city: cities[cc][0], active: true, propertyId: null });
      for (const q of ps) estates58().purchases[q.id] = s.clock.ticks + 999;
      if (s.director277) s.director277.y = null;
      return { ps: ps.map(p => p.id), sibs: sb.map(p => p.id) };
    };
    window.__job = (k = .8, hours) => { s.job = generateJob(); s.job.salary = Math.round(c().wage * k); if (hours) { s.workHours = hours; s.job.hours28 = hours; } try { if (typeof seen27524 === 'function') seen27524(s.job); } catch (e) {} return s.job.title; };
    // Прогноз на N месяцев против факта (окна не разыгрываются); месяц дня рождения — налог в итогах года.
    window.__runN = (N = 8) => {
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
      let F; try { F = forecast27514(N); } finally { Math.random = orig; }
      const rows = []; const rand = Math.random; Math.random = __calm(rand);
      try {
        for (let k = 0; k < N; k++) {
          let b = null; try { b = monthlyBudget(); } catch (e) { b = { err: e.message }; }
          const a0 = s.age, r = __monthSplit();
          // Месяц дня рождения: налог за год monthlyBudget не считает (он в прогнозе — строкой «налог за год»).
          rows.push({ k: k + 1, cash: __R(s.cash), dfc: __R((F[k]?.cash ?? NaN) - s.cash), dmb: r.yr || s.age !== a0 ? 0 : __R((b?.free ?? NaN) - r.m) });
        }
      } finally { Math.random = rand; }
      return { rows, rnd: n };
    };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const badRows = r => (r.rows || []).filter(x => !(Math.abs(x.dfc) <= 2) || !(Math.abs(x.dmb) <= 1.5));

(async () => {
  console.log((BASE ? 'BASE: без fixes27567.js' : 'код: fixes27567.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- Исходники: точечные правки ----------
    {
      const f270 = fs.readFileSync(path.join(ROOT, 'family270.js'), 'utf8'), s264 = fs.readFileSync(path.join(ROOT, 'save264.js'), 'utf8');
      check(/h\?\.mode==='host'&&s\.family17\?\.household\?\.parentId===p\.id&&cities\[p\.country\]/.test(f270), 'A1. personCity62: сначала «родитель из family17», потом поиск хозяина');
      check(/addEventListener\('pagehide',\(\)=>flushSave264\(\)\)/.test(s264) && /addEventListener\('beforeunload',\(\)=>flushSave264\(\)\)/.test(s264), 'A5. уход со страницы — через глобальный flushSave264');
      const html = INDEX_RAW, i66 = html.indexOf('fixes27566.js'), i67 = html.indexOf('fixes27567.js'), ib = html.indexOf('bootstrap61.js');
      check(i66 > 0 && i67 > i66 && ib > i67, 'порядок: fixes27566.js → fixes27567.js → bootstrap61.js');
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(off.includes('fixes27567.js') && /life-offline-(304\.[1-9]\d*|30[5-9]|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'офлайн: файл в offline-assets.json, кэш life-offline-304.1 и новее' /* 275.68: 304.N */);
    }

    // ---------- A1, A5, A6, A7, A8, B8, B9 — одна страница ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '18', gender: 'f', seed: 7101 });
      const r = await ev(pg, () => {
        const out = {};
        // A1: герой у друга (host), родитель из family17 — поиск хозяина (living) только для него.
        {
          s.age = 30; const H = __person('Друг', 60, 30, 'm'); for (let i = 0; i < 60; i++) __person('Знакомый', 30, 30 + i % 20);
          const M = __person('Мать', 60, 58, 'f');
          Object.assign(s.housing, { mode: 'host', occupant: H.id, active: true });
          ensureFamily17(); s.family17.household = { parentId: M.id, share: 0, agreedAt: 0, free: true, personalRatio: .18 };
          let n = 0; const L = living; living = function (...a) { n++; return L.apply(this, a); };
          try { personCity62(s.people[3]); personCity62(s.people[4]); personCity62(M); } finally { living = L; }
          out.a1 = n;
          s.housing.mode = 'rent'; s.housing.occupant = null; s.family17.household = null;
        }
        // A5: событие pagehide зовёт нынешний глобальный flushSave264.
        { const keep = flushSave264; let n = 0; flushSave264 = () => { n++; }; try { window.dispatchEvent(new Event('pagehide')); window.dispatchEvent(new Event('beforeunload')); } finally { flushSave264 = keep; } out.a5 = n; }
        // A6: зарисовка pt-02 — один раз на партнёра.
        {
          const mate = __person('Партнер', 70, 30, 'm'); mate.cohabit = true; __person('Мать', 60, 58, 'f');
          const keep = [h303, sketchOk303, rec303]; let n = 0;
          h303 = () => 0; sketchOk303 = () => true; rec303 = id => { if (id === 'pt-02') n++; return true; };
          try { const st = st303(); const t0 = s.clock.ticks; for (let i = 0; i < 4; i++) tieMonth303(st, t0 + i * 70, true); } catch (e) { out.a6e = String(e); } finally { [h303, sketchOk303, rec303] = keep; }
          out.a6 = n;
          s.people = s.people.filter(p => p !== mate);
        }
        // A7: серия отказов не копится при работе и на максимуме выгорания.
        {
          s.job = generateJob(); const st = search299(); st.streak = 0; st.burn = 0;
          for (let i = 0; i < 5; i++) reject299({ id: 'x' + i, vacancy: {} }, false);
          out.a7job = st.streak;
          s.job = null; st.burn = jobs299Cfg.burn.max; st.streak = 0;
          for (let i = 0; i < 5; i++) reject299({ id: 'y' + i, vacancy: {} }, false);
          out.a7max = st.streak;
          st.burn = 0; st.streak = 0;
        }
        // B8: окна 298/300 не ставятся, пока ждёт окно 303.
        { s.pending = [{ type: 'tie303', sub: 'pt-01' }]; out.b8 = [busy298(), busy300()]; s.pending = []; out.b8clear = [busy298(), busy300()]; }
        // B9: отпуск за свой счёт — «Сейчас вы получаете» по обычной зарплате с пометкой.
        {
          s.age = 30; s.job = generateJob(); s.job.salary = Math.round(c().wage); s.workHours = 40; company18(); st302();
          s.hours302.leave = { co: co302(s.job), from: s.clock.ticks, n: 2 };
          out.b9 = { text: curText297(), now: curMonth297(), sal: s.job.salary / 12, pay: own27514() };
          let shown = null; const sh = show; show = (t, x) => { shown = x; };
          try {
            makeVacancies16(); const v = { ...(path16().vacancies || [])[0] }; v.salary = Math.round(s.job.salary * .5); v.country = s.country;
            const a = { id: 'inbound-t', status: 'offered', expires: s.clock.ticks + 3, vacancy: { ...v, inbound297: { kind: 'same' } } };
            path16().jobApplications.push(a);
            const keepE = jobEligibility16; jobEligibility16 = () => ({ why: [] });
            try { acceptJob16('inbound-t'); } finally { jobEligibility16 = keepE; }
          } catch (e) { shown = 'ERR ' + e.message; } finally { show = sh; }
          out.b9show = shown;
          s.hours302.leave = null; s.job = null;
        }
        return out;
      });
      if (r?.error) check(false, 'A/B. сценарий', r);
      else {
        check(r.a1 <= 2, 'A1. personCity62 у героя «у близкого»: living только для родителя из family17', r.a1);
        check(r.a5 === 2, 'A5. pagehide и beforeunload зовут нынешний flushSave264', r.a5);
        check(r.a6 === 1 && !r.a6e, 'A6. «Смеётесь так, будто извиняетесь» — один раз на партнёра (4 повода за 20 лет)', r);
        check(r.a7job === 0 && r.a7max === 0, 'A7. серия отказов 299 — только без работы и не на максимуме выгорания', r);
        check(!BASE ? r.b8.every(Boolean) && !r.b8clear.some(Boolean) : r.b8.every(Boolean), 'B8. busy298 и busy300 видят окно 303 в очереди', r);
        check(/\(в отпуске за свой счёт\)$/.test(r.b9.text) && Math.abs(r.b9.now - r.b9.sal) < 1 && r.b9.pay === 0, 'B9. в отпуске «Сейчас вы получаете» — обычная зарплата с пометкой (а в «Финансах» — 0)', r.b9);
        check(typeof r.b9show === 'string' && /на руки \(в отпуске за свой счёт\), здесь/.test(r.b9show), 'B9. окно «Принять предложение дешевле?» — с пометкой об отпуске', r.b9show);
      }
      check(!errors.length, 'A/B. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- A8. Отрисовка не пишет в s ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', age: '18', gender: 'm', seed: 7102 });
      const r = await ev(pg, () => {
        __family({ age: 10, inc: [.4, .3], sibs: [7] });
        for (const q of parents17()) q.privateCash = c().cost;
        const draw = () => { render(); for (const tab of ['life', 'people', 'work', 'home', 'money', 'history']) { try { setTab(tab); } catch (e) {} } };
        // Договорённость о жилье у ребёнка: месяц её не спрашивал — заводил первый показ экрана. Теперь — конец месяца.
        s.family17.household = null; __monthSplit();
        const h1 = JSON.stringify(s.family17.household ?? null); draw(); const h2 = JSON.stringify(s.family17.household ?? null);
        // Окна «Финансы» и «Жильё» у ребёнка — тоже без записи.
        const hw = {};
        for (const [k, fn] of [['fin', () => financeMenu()], ['home', () => housingMenu()]]) { try { fn(); } catch (e) { hw[k + 'Err'] = String(e.message || e); } hw[k] = JSON.stringify(s.family17.household ?? null); if ($('#modal').open) closeModal(); }
        // Вкусы: отрисовка их не заводит (чистая выборка), месяц — заводит те же.
        delete s.tastes27522; draw(); const list = tastes27522q(), t0 = s.tastes27522 ?? null; __monthSplit();
        const month = { t: Array.isArray(s.tastes27522) && JSON.stringify(s.tastes27522) === JSON.stringify(list) };
        // Взрослый у родителей: договорённость заводит месяц.
        __family({ age: 22, inc: [.4, .3], sibs: [] }); for (const q of parents17()) q.privateCash = c().cost; s.family17.household = null; __monthSplit();
        const h3 = JSON.stringify(s.family17.household ?? null); draw(); const h4 = JSON.stringify(s.family17.household ?? null);
        return { t0, list: list.length, h1, h2, h3, h4, month, hw };
      });
      if (process.env.DUMP) console.log('     A8: ' + JSON.stringify(r).slice(0, 600));
      if (r?.error) check(false, 'A8. сценарий', r);
      else {
        check(r.t0 === null && r.list > 0, 'A8. отрисовка и вкладки не заводят s.tastes27522', r);
        check(r.h1 === 'null' && r.h2 === 'null', 'A8. у ребёнка у родителей отрисовка договорённость о жилье не заводит', r);
        check(r.hw.fin === 'null' && r.hw.home === 'null' && !r.hw.finErr && !r.hw.homeErr, 'A8. у ребёнка окна «Финансы» и «Жильё» договорённость не заводят', r.hw);
        check(r.h3 !== 'null' && r.h3 === r.h4, 'A8. у взрослого у родителей договорённость заводит месяц, отрисовка её не трогает', r);
        check(r.month.t, 'A8. месяц заводит вкусы — те же, что показывались', r.month);
      }
      check(!errors.length, 'A8. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- A2, A3, A4. Продолжение за взрослого сына с работой, учёбой и миллионами ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '18', gender: 'f', seed: 7103 });
      const r = await ev(pg, () => {
        s.age = 58; s.birthYear = s.year - 58; for (const p of s.people) p.age += 40;
        s.job = generateJob(); s.cash = c().cost * 2;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close();
        const son = person('Ребенок', 24, 'm', s.country); son.city18 = residenceCity(); son.country = s.country; s.people.push(son); enrichPerson(son); son.role = 'Ребенок'; son.age = 24; son.birthYear = s.year - 24; son.bond = 70;
        son.birth49 = { method: 'birth', parents: ['player'] };
        familyState27();
        const pj = professions16.find(j => !j.license && j.id !== 'teacher' && j.salary >= .8) || professions16.find(j => !j.license);
        son.bio27.job = { profession: pj.id, title: pj.title, incomeRatio: 1, months: 24 }; son.occupation = pj.title;
        const pr = programs16.find(q => q.country === s.country && q.level === 'bachelor' && !q.retired2791 && q.months >= 24);
        son.bio27.study = { program: pr.id, progress: 3 };
        son.privateCash = c().cost * 80;
        const had = son.privateCash;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        estateObserve58(); render();
        let ok = false; try { ok = continueAs274(son.id); } catch (e) { return { e: String(e.stack || e).slice(0, 500) }; }
        for (let i = 0; i < 3 && $('#modal').open; i++) closeModal();
        const t = path16().study, first = s.log.find(e => e.title === 'История семьи продолжается');
        let free = null; try { free = week276().free; } catch (e) {}
        const d = development22(), home = [s.country, residenceCity(), s.housing.mode].join('|');
        const before = d.homeChange22 || null; try { familyOccasions22(); } catch (e) {}
        return { ok, had, cash: s.cash, cost: c().cost, heir: s.heir27567 || null, sav: s.savings27545 || null, job: !!s.job, study: !!t, part: !!t?.partTime276, free, text: first?.text || '', home22: d.home22, home, change: d.homeChange22 || null, before };
      });
      if (process.env.DUMP) console.log('     A2: ' + JSON.stringify({ had: Math.round(r.had || 0), cash: Math.round(r.cash || 0), heir: r.heir, sav: r.sav, free: r.free, part: r.part }));
      if (r?.error || r?.e) check(false, 'A2–A4. сценарий', r);
      else {
        check(r.ok, 'A2–A4. продолжение за сына', r);
        const inh = r.sav?.inh || 0;
        check(r.cash < r.had / 4 && r.heir && r.cash <= r.heir.cap + inh + 1 && r.heir.cap <= r.cost * 10.01, 'A2. у наследника не все деньги кошелька: не больше 2× оценки сбережений + наследство', { cash: Math.round(r.cash), had: Math.round(r.had), heir: r.heir, inh });
        check(r.job && r.study && (r.part || r.free >= 0) && (r.free == null || r.free >= -40), 'A3. работа и учёба: неделя сходится — учёба заочно', { job: r.job, study: r.study, part: r.part, free: r.free });
        check(!r.part || /учитесь заочно/.test(r.text), 'A3. в первой записи — про заочную учёбу', r.text);
        check(r.home22 === r.home && !r.change, 'A4. development22: «дом» — нынешний, ложного «переезда» нет', r);
      }
      check(!errors.length, 'A2–A4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- A2. Просьба друга в долг — только у того, у кого нет этих денег ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'm', seed: 7104 });
      const r = await ev(pg, () => {
        s.age = 30; s.stories = { active: null, completed: [], nextAt: 0, lastBeat: -99 };
        const rich = __person('Друг', 60, 30, 'm'); rich.privateCash = c().cost * 3;
        const poor = __person('Друг', 60, 31, 'f'); poor.privateCash = 0;
        startLifeStory('loan', rich);
        const who = s.stories.active?.personId || null;
        s.stories.active = null; poor.privateCash = c().cost * 2;
        startLifeStory('loan', rich);
        const none = s.stories.active ? s.stories.active.type : null;
        // Просить некому: «Круг» не ждёт займа — narrativeMonth берёт сюжеты по порядку loan, circle.
        s.stories = { active: null, completed: [], nextAt: 0, lastBeat: -99 }; s.pending = [];
        narrativeMonth(); const first = s.stories.active?.type || null;
        if (s.stories.active) finishStory(s.stories.active, rich, 'Проверка 275.67.');
        s.clock.ticks += 12; s.stories.lastBeat = -99; s.stories.nextAt = 0; s.pending = [];
        const log0 = s.log[0];
        narrativeMonth(); const wait = { loan: !!s.stories.completed.find(e => e.type === 'loan'), next: s.stories.nextAt - s.clock.ticks };
        s.clock.ticks += 61; s.stories.nextAt = 0; narrativeMonth();
        const loan = s.stories.completed.find(e => e.type === 'loan') || null, active = s.stories.active?.type || null;
        s.stories.nextAt = 0; s.clock.ticks += 12; narrativeMonth();
        return { who: who === poor.id ? 'poor' : who === rich.id ? 'rich' : who, none, first, wait, loan, active, after: s.stories.active?.type || null, log: s.log[0] === log0 };
      });
      if (r?.error) check(false, 'A2. просьба в долг: сценарий', r);
      else {
        check(r.who === 'poor', 'A2. в долг просит друг без денег', r);
        check(r.none === 'circle' && r.first === 'circle', 'A2. просить в долг некому — приходит «Круг», а не ничего', r);
        check(!r.wait.loan && r.wait.next === 6, 'A2. после «Круга» заём ждёт друга без денег (раз в полгода)', r.wait);
        check(r.loan && r.loan.ending === 'skip27567' && !r.active && !r.after && r.log, 'A2. через 5 лет заём закрывается пропущенным без записи, сюжеты не встают', r);
      }
      check(!errors.length, 'A2. просьба в долг: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- B1–B4. Прогноз = факт ----------
    const money = [
      ['B1', 'ru', 'учёба родителя (bio27.study) в прогнозе его денег', () => {
        const f = __family({ age: 22, inc: [.35, .3], sibs: [10, 15] }); __job(.7, 40);
        const P = living(parentLiving17().parentId); s.family17.household.share = .15;
        for (const q of parents17()) q.privateCash = c().cost * .4 / fxRate86(q.country);
        s.cash = c().cost * 1.2; __monthSplit();
        const pr = programs16.find(q => q.country === s.country && q.fee > 0 && !q.retired2791); P.bio27.study = { program: pr.id, progress: 0 }; P.privateCash = c().cost * .25 / fxRate86(P.country);
      }],
      ['B2', 'nl', 'хозяйка-бабушка (не родитель): её кошелёк family27 до доли за жильё', () => {
        __family({ age: 22, inc: [.35, .3], sibs: [10, 15] }); __job(.7, 40); parentLiving17();
        for (const q of parents17()) q.privateCash = c().cost * .4 / fxRate86(q.country);
        s.cash = c().cost * 1.2; __monthSplit();
        const G = __person('Бабушка', 60, 70, 'f'); G.country = s.country; G.city18 = residenceCity(); familyState27();
        G.privateCash = c().cost * .2; if (G.bio27) { G.bio27.job = null; G.bio27.pension = .25; }
        s.housing.occupant = G.id; s.family17.household = null; parentLiving17().share = .15;
        __monthSplit();
      }],
      ['B3', 'us', 'ответ «да» на 20 ч/нед. (302): страховка работодателя и зарплата месяца k', () => {
        __family({ age: 22, inc: [.35, .3], sibs: [] }); __job(.7, 40);
        for (const q of parents17()) q.privateCash = c().cost * .4 / fxRate86(q.country);
        s.cash = c().cost * 1.2; __monthSplit();
        company18(); if (s.hours302) { s.hours302.last = null; s.hours302.ask = null; }
        ask302('hours', 20); if (s.hours302?.ask) s.hours302.ask.out = 'yes';
      }],
      ['B4', 'br', '«Экономить максимально» у живущего с родителями без работы', () => {
        __family({ age: 22, inc: [.35, .3], sibs: [10, 15] });
        for (const q of parents17()) q.privateCash = homeCost() * 3 / fxRate86(q.country);
        s.cash = c().cost * 1.2; __monthSplit();
        for (const q of parents17()) q.privateCash = c().cost * .05 / fxRate86(q.country);
        setStrategy40('frugal'); __close();
      }]
    ];
    for (const [id, cc, label, setup] of money) {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: '22', gender: 'm', seed: 303 });
      const r = await ev(pg, ([src]) => {
        Math.random = __calm(seeded269(77));
        s.birthMonth = (s.clock.month + 9) % 12;
        eval('(' + src + ')')();
        s.pending = [];
        const b3 = typeof chain302 === 'function' && s.hours302?.ask ? { due: s.hours302.ask.due } : null;
        return { ...__runN(8), b3 };
      }, [setup.toString()]);
      if (r?.error) check(false, id + '. сценарий', r);
      else {
        const bad = badRows(r);
        check(!bad.length && !r.rnd, id + ' ' + cc + '. ' + label + ': прогноз на 8 мес. = факт, monthlyBudget = месяц', bad.slice(0, 4));
      }
      check(!errors.length, id + '. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- B5. Время не встаёт без пункта ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '18', gender: 'f', seed: 41 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(3));
        __family({ age: 16, inc: [.3, .3], sibs: [] });
        s.birthMonth = (s.clock.month + 1) % 12;
        const p = __person('Знакомый', 60, 17, 'm'); p.country = s.country; p.city18 = residenceCity();
        // 373: с 275.87 инициатива 'date' — только при влечении (want87): героиня с ориентацией по зерну ('ace') её не получала.
        s.orientation = 'hetero'; p.orientation = 'hetero'; p.inner = p.inner || {}; p.inner.desire = 80;
        __close();
        // Пункт-остановка приходит в ходе месяца (время шло) и гаснет в том же месяце (день рождения), уведомлений нет.
        const keepN = notice61; notice61 = (type, title, note, data = {}) => ({ id: null, type, title, note, ...data });
        let out, q = null, stopped = false;
        try {
          __room(); s.clock.running = true;
          const mf = monthlyFinance;
          monthlyFinance = function (...a) { monthlyFinance = mf; q = offerInitiative68(p, 'date'); stopped = !s.clock.running && (s.clock.stop27563 || []).length > 0; return mf.apply(this, a); };
          try { advanceMonth(); } finally { monthlyFinance = mf; }
          // Другой источник остановки (поломка, болезнь ребёнка, уведомление) в том же месяце проверяет «время шло» —
          // holds27563 снимает погасший пункт; окно месяца (если есть) закрывается как обычно.
          holds27563(); s.pending = [];
          for (let g = 0; g < 4 && $('#modal').open; g++) closeModal();
          out = { q: !!q, stopped, active: q ? decisionActive24({ kind: 'initiative68', id: q.id }) : null, running: s.clock.running, stop: JSON.stringify(s.clock.stop27563 || null), modal: $('#modal').open, pending: s.pending.map(x => x.type), yearDue: s.clock.yearDue, age: s.age };
        } finally { notice61 = keepN; }
        // Уведомление, пришедшее, пока ход держит погасший пункт, — держит ход.
        __close(); s.clock.running = false; s.clock.stop27563 = [{ kind: 'initiative68', id: 'initiative68-gone' }];
        const n = notice61('milestone166', 'Проверка 275.67', 'Текст', { personId: null });
        out.n = { id: n?.id || null, stop: JSON.stringify(s.clock.stop27563 || null), running: s.clock.running };
        // После проверки: другой открытый пункт, который сам останавливает время, держит ход и без списка stop27563;
        // ответили на него — ход возвращается.
        delete s.clock.stop27563; s.clock.gone27567 = 1; s.clock.running = false;
        resumeGone27567(); out.other = { running: s.clock.running, gone: !!s.clock.gone27567, open: openStops27567() };
        n.status = 'closed'; for (const q of life61().notices) if (q.status === 'offered') q.status = 'closed';
        resumeGone27567(); out.other.after = { running: s.clock.running, gone: !!s.clock.gone27567, open: openStops27567() };
        // Отметка не переживает загрузку.
        s.clock.running = false; s.clock.gone27567 = 1; flushSave264(); loadCharacter(s.saveId); __close();
        out.load = { gone: s.clock.gone27567 ?? null };
        return out;
      });
      if (process.env.DUMP) console.log('     B5: ' + JSON.stringify(r).slice(0, 600));
      if (r?.error) check(false, 'B5. сценарий', r);
      else {
        check(r.q && r.stopped, 'B5. сценарий: приглашение остановило идущее время', r);
        check(r.active === false && !r.pending.length && !r.modal && r.running, 'B5. пункт погас в месяце без окна — время снова идёт', r);
        check(r.n.id && /life61/.test(r.n.stop) && !r.n.running, 'B5. уведомление, пришедшее, пока ход держит погасший пункт, — в списке остановок', r.n);
        check(r.other && r.other.open && !r.other.running && r.other.after.running && !r.other.after.open, 'B5. открытый пункт, останавливающий время, держит ход; ответили — ход вернулся', r.other);
        check(r.load && r.load.gone === null, 'B5. отметка gone27567 снимается при открытии жизни', r.load);
      }
      check(!errors.length, 'B5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- B6. Карманные деньги в «Финансах» и monthlyBudget ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '18', gender: 'f', seed: 991 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(5));
        __family({ age: 14, inc: [.3, .3], sibs: [9] });
        for (const q of parents17()) q.privateCash = c().cost * .5;
        __monthSplit(); __close();
        const L = at27514(1, lines27514), line = (L.inc || []).find(l => l.label === 'Карманные деньги');
        const b = monthlyBudget(); const c0 = s.cash; __monthSplit();
        return { line: line ? line.v : null, free: b.free, fact: s.cash - c0 };
      });
      if (r?.error) check(false, 'B6. сценарий', r);
      else {
        check(r.line > 0 && Math.abs(r.line - r.fact) < .5, 'B6. строка «Карманные деньги» = зачисление месяца', r);
        check(Math.abs(r.free - r.fact) < .5, 'B6. monthlyBudget подростка = факт месяца', r);
      }
      check(!errors.length, 'B6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // B6 (после проверки): деньги родителей иссякают — карманные по их деньгам после месяца, прогноз ведёт их из месяца
    // в месяц (раньше: прогноз +65 €/мес., факт 0).
    for (const [cc, seed, inc] of [['de', 995, [.2, null]], ['fr', 998, [.15, .1]]]) {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: '18', gender: 'f', seed });
      const r = await ev(pg, (inc) => {
        Math.random = __calm(seeded269(5));
        __family({ age: 14, inc, sibs: [9] });
        for (const q of parents17()) q.privateCash = c().cost * .3;
        __monthSplit(); __close();
        const T = s.clock.ticks, x = s.clock; let drop = 0;
        x.ticks = T + 1; try { for (const p of parents17()) drop += (p.privateCash - pocketAfter67(p, p.privateCash, T + 1)) * fxRate86(p.country); } finally { x.ticks = T; }
        const cap = c().cost * .003;
        for (const q of parents17()) q.privateCash = 0;
        const p0 = parents17()[0]; p0.privateCash = (drop * 3.5 + cap * 2) / fxRate86(p0.country);
        const run = [];
        for (let k = 0; k < 6; k++) {
          const L = at27514(1, lines27514), line = (L.inc || []).find(l => l.label === 'Карманные деньги');
          let got = 0; const pe = payExpense23; payExpense23 = function (a, p) { if (/Карманн/.test(p)) got += a; return pe.apply(this, arguments); };
          try { __monthSplit(); } finally { payExpense23 = pe; }
          run.push([line ? __R(line.v) : 0, __R(got)]);
        }
        return { drop: __R(drop), cap: __R(cap), run };
      }, inc);
      if (process.env.DUMP) console.log('     B6b: ' + cc + ' ' + JSON.stringify(r).slice(0, 600));
      if (r?.error) check(false, 'B6b. сценарий', r);
      else {
        const bad = r.run.filter(([l, f]) => Math.abs(l - f) > .5), paid = r.run.filter(([, f]) => f > 0).length;
        const fall = r.run.some(([, f], i) => i && f < r.run[i - 1][1] - .5);
        check(!bad.length && paid > 0 && (cc !== 'de' || fall), 'B6 ' + cc + '. деньги родителей иссякают: строка «Карманные деньги» = зачисление каждый месяц' + (cc === 'de' ? ' (платили — и стало меньше)' : ''), r);
      }
      check(!errors.length, 'B6b. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f', seed: 995 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(5));
        __family({ age: 14, inc: [.2, null], sibs: [9] });
        for (const q of parents17()) q.privateCash = c().cost * .3;
        __monthSplit(); __close();
        const T = s.clock.ticks, x = s.clock; let drop = 0;
        x.ticks = T + 1; try { for (const p of parents17()) drop += (p.privateCash - pocketAfter67(p, p.privateCash, T + 1)) * fxRate86(p.country); } finally { x.ticks = T; }
        const cap = c().cost * .003; const p0 = parents17()[0]; p0.privateCash = (drop * 3.5 + cap * 2) / fxRate86(p0.country);
        return __runN(8);
      });
      if (r?.error) check(false, 'B6c. сценарий', r);
      else check(!badRows(r).length && !r.rnd, 'B6 de. деньги родителей иссякают: прогноз на 8 мес. = факт, monthlyBudget = месяц', badRows(r).slice(0, 4));
      check(!errors.length, 'B6c. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- C. Находки третьего проверяющего: тексты, серые кнопки, экран ----------
    {
      const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
      check(!/Object\.values\(r\.byField\)\.flat\(\)/.test(src('jobs299.js')), 'C1. «похожая вакансия» 299 — только организации той же сферы, без «любой сферы»');
      check(/дольше, зато \[самому\|самой\]/.test(src('parents303-data.js')), 'C4. hp-07 «дольше, зато [самому|самой]»');
      const d298 = src('childhood298-data.js').split('\n');
      check([88, 91, 104, 106, 160].every(n => !/\{R\}/.test(d298[n - 1] || '')), 'C5. 298: {R} посреди фразы → {r}');
      check(!/' мес\.'/.test(src('jobs299.js').split('function marketText299')[1]?.slice(0, 400) || ''), 'C6. «работу обычно ищут N месяцев» — без «мес..»');
      const t65 = src('fixes27565-data.js');
      check(!/(ожидается|встречается|принимается|выдерживается|вводится|взвешивается|просчитывается)/.test(t65) && !/как у большинства/.test(t65), 'C7. сочетания черт 275.65 — без пассива и «как у большинства»');
      check(/'Вас зовут на работу'/.test(src('offers297.js')) && !/Лимит вашего статуса|Текущий статус не разрешает/.test(src('hours302.js')) && !/'[^'\n]*в завал/.test(src('hours302-data.js')) && /О чём договориться/.test(src('agreements21.js')) && !/доступ к игре не блокируются/.test(src('incidents56.js')) && !/среднее для гибрида|×\s*базовой ставки|Нет бонуса за диплом/.test(src('trajectory-ui16.js') + src('readability20.js')), 'C7. тексты: «Вас зовут на работу», часы 302, «завал на работе», «О чём», без «доступ к игре», «×1.4 базовой ставки», «(среднее для гибрида)»');
      const ta = src('tools/text_audit.py');
      check(['ASK_NAME', 'ROLE_MID', 'HERO_GENDER', 'DOTS', 'MARK_OK', 'OFFICE'].every(k => ta.includes(k)), 'C11. text_audit: имя после «Позвонить…», {R} посреди фразы, род без разметки, «..», парность разметки, канцелярит');
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '0', gender: 'f', seed: 7110 });
      const r = await ev(pg, () => {
        const out = {};
        // C2: первая запись новой жизни (веха, прочитана) — без «Решение закрыто…».
        const e = s.log.find(x => x.decision24); if (e) { const q = decisionRecord24(e.decision24); if (q) q.status = 'read'; }
        out.c2 = e ? eventButtons23(e) : 'нет записи';
        // C3: «Финансы» ребёнка 14 лет с подработкой.
        __family({ age: 14, inc: [.3, .3], sibs: [] }); for (const q of parents17()) q.privateCash = c().cost * .5; __monthSplit();
        st298(); const k = gigOptions298().find(k => k !== 'dog'); startGig298(k, 1); __monthSplit(); __close();
        financeMenu(); const m = $('#modal');
        out.c3 = { text: m.innerText, buttons: [...m.querySelectorAll('button')].map(b => b.textContent.trim()) }; __close();
        // C7: «Почему N%» — слагаемые дают итог.
        s.age = 30; s.job = generateJob(); s.job.salary = Math.round(c().wage); s.workHours = 40; company18(); st302();
        const sums = [];
        for (const h of [20, 24, 30, 32, 36]) {
          const o = odds302('hours', h); const t = whyText302(o);
          const base = +(/: (\d+)%\./.exec(t) || [])[1], parts = [...t.matchAll(/\(([+−])(\d+)\)/g)].map(x => (x[1] === '+' ? 1 : -1) * +x[2]), total = +(/Итого (\d+)%/.exec(t) || [])[1];
          sums.push({ h, t, ok: Math.round(o.p * 100) === total && (base + parts.reduce((a, b) => a + b, 0) === total || o.notes.length > 0 || /шанс не (бывает|опускается)/.test(t)) });
        }
        out.c7 = sums;
        // C7: карточка «Попросить 20 ч/нед.» — месяц ответа и шанс по одному разу.
        askMenu302(20); const am = $('#modal'); out.c7card = { text: am.innerText, n: (am.innerText.match(/шанс/gi) || []).length }; __close();
        // C8: серые кнопки — с причиной.
        const ev56 = { id: 'inc-t67', kind: 'phone', title: 'Телефон пропал', text: 'Телефона нет.', fee: c().cost * 50, country: s.country, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 2 };
        incidents56().events.push(ev56); s.cash = 0;
        let shown = null; const sh = show; show = (t, x, o) => { shown = o; };
        try { incidentMenu56('inc-t67'); } finally { show = sh; }
        out.c8phone = (shown || []).filter(o => /^Заменить телефон/.test(o.label)).map(o => ({ d: !!o.disabled, why: o.why || '' }));
        incidents56().events = incidents56().events.filter(q => q !== ev56);
        shown = null; show = (t, x, o) => { shown = o; };
        const L61 = liveNotice61, S61 = safeRepayment61; liveNotice61 = () => true; safeRepayment61 = () => 0;
        try { const q = { id: 'life61-t67', type: 'bills', status: 'offered', created: s.clock.ticks, expires: null, title: 'Т', note: 'Т' }; life61().notices.push(q); repayMenu61(q.id); life61().notices = life61().notices.filter(x => x !== q); } catch (e) { shown = 'ERR ' + e.message; } finally { show = sh; liveNotice61 = L61; safeRepayment61 = S61; }
        out.c8bills = Array.isArray(shown) ? shown.filter(o => /в счёт долга/.test(o.label)).map(o => ({ hidden: !!o.hidden, d: !!o.disabled })) : shown;
        s.illness = null;
        show('Тест', '', [{ label: 'Попросить оплатить лечение', disabled: true, fn: () => {} }]);
        out.c8med = [...$('#modal').querySelectorAll('button')].map(b => b.textContent.trim()).find(x => /Попросить оплатить лечение/.test(x)) || ''; __close();
        return out;
      });
      if (r?.error) check(false, 'C. сценарий', r);
      else {
        check(r.c2 === '', 'C2. прочитанная веха в первой записи — без «Решение закрыто или срок ответа истёк.»', r.c2);
        check(!/Кредиты и прежние|Автоплатежи|Дополнительные лимиты/.test(r.c3.buttons.join('|')), 'C3. «Финансы» ребёнка — без кредитов, автоплатежей и лимитов', r.c3.buttons);
        check(!/пособие/.test(r.c3.text.split('Уходит')[0]) && (r.c3.text.match(/выгул|бутылки|макулатур|снег|газон|листовки/gi) || []).length <= 2, 'C3. «Приходит» у ребёнка — не «пособие», подработка не повторяется', r.c3.text.slice(0, 400));
        check(r.c7.every(x => x.ok), 'C7. «Почему N%»: округлённые слагаемые дают итог', r.c7.filter(x => !x.ok));
        check(r.c7card.n <= 3, 'C7. карточка «Попросить 20 ч/нед.»: шанс не повторяется в тексте и на кнопке', r.c7card);
        check(r.c8phone.length && r.c8phone.every(x => x.d && x.why), 'C8. «Заменить телефон · N» серая — с причиной', r.c8phone);
        check(Array.isArray(r.c8bills) && r.c8bills.length && r.c8bills.every(x => !x.d || x.hidden), 'C8. «Направить 0 ₽ в счёт долга» не показывается', r.c8bills);
        check(/Сейчас лечить нечего/.test(r.c8med), 'C8. «Попросить оплатить лечение» серая — с причиной', r.c8med);
      }
      check(!errors.length, 'C. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- B7. Деньги к 18 — из денег родителей ----------
    {
      const res = {};
      for (const [key, pcK, inc, cc] of [['rich', 3, [.6, .6], 'de'], ['broke', 0, [.6, .6], 'de'], ['poor', .6, [.03, null], 'in']]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, age: '18', gender: 'm', seed: 1818 });
        res[key] = await ev(pg, ([pcK, inc]) => {
          __family({ age: 17, inc, sibs: [] }); s.background = 'mid';
          for (const q of parents17()) q.privateCash = c().cost * pcK;
          s.cash = 0; const par0 = parents17().reduce((n, q) => n + q.privateCash, 0);
          s.pending = []; transact('year', rollYear); __close();
          const par1 = parents17().reduce((n, q) => n + q.privateCash, 0);
          const rec = s.log.find(e => e.title === 'Совершеннолетие');
          return { age: s.age, cash: Math.round(s.cash), par: Math.round(par0 - par1), want: Math.round(c().cost * .6), text: rec?.text || '', step: s.gift18_27567?.step ?? null };
        }, [pcK, inc]);
        if (errors.length) res[key].errors = errors.slice(0, 3);
        await ctx.close();
      }
      const { rich, broke, poor } = res;
      if (rich?.error || broke?.error || poor?.error) check(false, 'B7. сценарий', res);
      else {
        check(rich.age === 18 && Math.abs(rich.cash - rich.want) <= 1 && Math.abs(rich.par - rich.cash) <= 1, 'B7. деньги к 18 уходят со счёта родителей', rich);
        check(broke.cash === 0 && /нечего отложить/.test(broke.text), 'B7. у родителей ничего сверх своих нужд — ничего, «начинаете с нуля»', broke);
        check(poor.step >= 2 && poor.cash <= poor.want * .3 + 1, 'B7. бедная семья (ступень 298 «очень тяжело») — меньше трети или ничего', poor);
      }
      check(!rich.errors && !broke.errors && !poor.errors, 'B7. без ошибок страницы', [rich.errors, broke.errors, poor.errors]);
    }
    // B7 (после проверки): текст «Совершеннолетия» — по тому, кто давал: детский дом, бабушка-опекун.
    {
      const res = {};
      for (const [key, care, gK] of [['home', 'residential', 0], ['gran', 'relative', 3], ['granBroke', 'relative', 0]]) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'm', seed: 1819 });
        res[key] = await ev(pg, ([care, gK]) => {
          __family({ age: 17, inc: [.6, .6], sibs: [] }); s.background = 'mid';
          for (const q of parents17()) q.privateCash = c().cost * 3;
          const G = __person('Бабушка', 60, 70, 'f'); G.country = s.country; G.privateCash = c().cost * gK;
          s.family17.care136 = care === 'residential' ? { kind: 'residential' } : { kind: 'relative', caregiverId: G.id };
          s.cash = 0; s.pending = []; transact('year', rollYear); __close();
          const rec = s.log.find(e => e.title === 'Совершеннолетие');
          return { age: s.age, cash: Math.round(s.cash), text: rec?.text || '', who: s.gift18_27567?.who || null, gc: Math.round(G.privateCash) };
        }, [care, gK]);
        if (errors.length) res[key].errors = errors.slice(0, 3);
        await ctx.close();
      }
      const { home, gran, granBroke } = res;
      if (process.env.DUMP) console.log('     B7b: ' + JSON.stringify(res).slice(0, 900));
      if (home?.error || gran?.error || granBroke?.error) check(false, 'B7b. сценарий', res);
      else {
        check(home.age === 18 && home.cash === 0 && !/[Рр]одител/.test(home.text) && /некому/.test(home.text), 'B7. детский дом — «отложить было некому», без «родителей»', home);
        check(gran.cash > 0 && /Бабушка помогла/.test(gran.text) && !/Родител/.test(gran.text), 'B7. бабушка-опекун дала деньги — «Бабушка помогла…»', gran);
        check(granBroke.cash === 0 && /У бабушки сейчас нет свободных денег/.test(granBroke.text), 'B7. у бабушки-опекуна нет денег — «У бабушки…»', granBroke);
      }
      check(!home.errors && !gran.errors && !granBroke.errors, 'B7b. без ошибок страницы', [home.errors, gran.errors, granBroke.errors]);
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
