// Проверки сборки 284 «Здоровье и страховки» (health284-data.js, health284.js). Без сервера: node tools/verify284_health.js
// BASE=1 — index.html без этих файлов: проверки страховок и больничного падают, остальное (нет NaN, ошибок нет) проходит.
// По пункту на каждое решение постановки:
// 1. Таблица: 25 стран; одна функция покрытия cover284 — кто страхует и сколько стоит по стране и положению.
// 2. Двойного счёта нет: где взнос в зарплате (de, jp, kr, pl …) — строки «Медстраховка» нет; nl, us, fr — есть.
// 3. Лечение: счёт по цене страны минус покрытие — франшиза в Нидерландах (визит к своему врачу — без неё), в США со
//    страховкой — франшиза и 20%, без страховки — всё, не хватило денег — долг больнице с графиком на 12 месяцев.
// 4. Очереди: плановое лечение по страховке в Британии ждёт; платная клиника и частная страховка — без очереди.
// 5. ДМС и страховка работодателя: по работодателю, на вакансии — «ДМС», работа с ДМС — без очередей.
// 6. Больничный: этапы страны (Россия 80%, Япония — 3 дня без оплаты и 2/3), «Работать через силу», неделя 276,
//    больничный «не принят» — шанс в разговоре о карьере ниже; дольше, чем держат место, — работа кончается.
// 7. Поездка за границу: медстраховка в цене; по стране — без неё.
// 8. Строки «Финансов» = то, что списал месяц (полис, лечение, зарплата на больничном); monthlyBudget = факт.
// 9. Карточка «Здоровье и страховка» в «Финансах», телефон 360×740 — кнопки на первом экране.
// 10. Старое сохранение: идущая болезнь — без счёта и больничного; продолжение жизни — покрытие заново.
// 11. Прогноз = факт через больничный и счёт лечения; 24 месяца без NaN в 6 странах; случайные числа игры не тратятся.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('note ' + t);
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;

async function page(browser, { country = 'de', seed = +(process.env.SEED || 284), viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
    let d = 1764000000000; Date.now = () => d++;
  }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="health284(-data)?\.js[^"]*"><\/script>/g, ''));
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
    window.__save0 = save; window.__flush0 = typeof flushSave264 === 'function' ? flushSave264 : null;
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  await pg.evaluate(seed => { for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0; window.__seed = seed; }, seed);
  return { pg, ctx, errors };
}

function helpers() {
  window.__has = () => typeof cover284 === 'function' && typeof healthTable284 === 'object';
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__calm = rand => () => .5 + .49 * rand();
  // Переезд в страну cc без переезда-события: страна, город, жильё.
  window.__country = cc => { s.country = cc; s.city = countries[cc].city; s.citizenships = [...new Set([...(s.citizenships || []), cc])]; activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); };
  // Взрослый: работа (зарплата salary × средняя), аренда, без болезни; состояние 284 — заново.
  // Работа и жильё — со своим зерном; после — прежний Math.random (в сценариях — «спокойный», без случайных событий).
  window.__adult = (o = {}) => { const keep = Math.random; Math.random = seeded269(window.__seed || 284); try { __adult0(o); } finally { Math.random = keep; } };
  window.__adult0 = (o = {}) => {
    o = Object.assign({ salary: 1.1, age: 35, gender: 'm', job: true, cashK: 3 }, o);
    if (o.cc && o.cc !== s.country) __country(o.cc); else { activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); } // своё съёмное жильё: у родных доля зависит от их денег, прогноз её не ведёт
    s.gender = o.gender; s.age = o.age; s.birthYear = s.year - s.age; s.birthMonth = (s.clock.month + 6) % 12;
    s.job = o.job ? generateJob() : null; if (s.job) { s.job.salary = Math.round(c().wage * o.salary); s.workHours = 40; if (o.employer) s.job.employer = typeof o.employer === 'function' ? o.employer() : o.employer; }
    s.cash = c().cost * o.cashK; s.pending = []; s.clock.running = false; s.illness = null; if (s.incidents56) s.incidents56.injury = null;
    s.debts = s.debts.filter(d => !/284/.test(d.billKind32 || ''));
    if (window.__has()) { delete s.health284; st284(); }
  };
  // Работодатель с нужной льготой (ДМС, страховка в США, право на больничный) — по названию.
  window.__employer = (cc, want, prof) => { for (let i = 0; i < 400; i++) { const e = 'Организация ' + i, j = { employer: e, professionId: prof || s.job?.professionId || s.job?.careerId || '', workplace: { country: cc } }; if (want(j, cc)) return e; } return null; };
  window.__month = () => { __close(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  // Болезнь началась в этом месяце (как autonomousMonth): больничный, скорая.
  window.__ill = (name, sev, left, rec) => { s.illness = { name, severity: sev, left, recovery23: rec, treated: false }; s.lastIllnessTick = s.clock.ticks; if (typeof illStart284 === 'function') illStart284(s.illness); else { startSick284(name, sev, left); if (s.age >= 12) emergency284(s.illness); } };
  window.__next = fn => { const x = s.clock; x.ticks++; try { return fn(); } finally { x.ticks--; } };
  window.__plan = () => { const P = plan27514(); return { left: P.left, inc: Object.fromEntries(P.L.inc.map(l => [l.id, l.v])), out: Object.fromEntries(P.L.out.map(l => [l.id, l.v])), notes: Object.fromEntries([...P.L.inc, ...P.L.out].map(l => [l.id, l.note])) }; };
  // Деньги месяца по источнику (стек вызова): медицина (charge284), зарплата (settleHousehold40).
  window.__trace = () => {
    let v = s.cash; const log = []; window.__log = log;
    Object.defineProperty(s, 'cash', { get() { return v; }, set(x) { const d = x - v; if (Math.abs(d) > 0.004) log.push({ d, st: new Error().stack.split('\n').slice(2, 14).join(' | ') }); v = x; }, enumerable: true, configurable: true });
  };
  window.__by = () => { const by = {}; for (const x of __log) { const k = /charge284/.test(x.st) ? 'health' : 'other'; by[k] = (by[k] || 0) + x.d; } return by; };
  window.__logs = n => s.log.slice(0, n || 12).map(e => e.title + ' | ' + e.text);
  window.__labels = () => [...document.querySelectorAll('#modal .options button')].map(b => [optLabel273(b), b.disabled, (b.querySelector('small')?.textContent || '').trim()]);
}

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];

  // ---------- 1–2. Таблица, покрытие по странам, двойной счёт ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const out = {}, S = cc => S284(cc);
      out.n = Object.keys(healthTable284).filter(k => (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)).includes(k)).length;
      out.full = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.every(cc => { const t = healthTable284[cc]; return t && Number.isFinite(t.ins.premium) && Number.isFinite(t.care.visit) && Array.isArray(t.sick.stages) && Number.isFinite(t.travel.perDay) && t.conf; });
      const row = (cc, o) => { __adult(Object.assign({ cc }, o)); const v = cover284(), P = __plan(); return { by: v.by, plan: v.plan, monthly: v.monthly, ded: v.deductible.year, inSalary: v.inSalary, line: P.out.health284 || 0, S: S(cc), waits: v.waits }; };
      out.de = row('de'); out.jp = row('jp'); out.kr = row('kr'); out.pl = row('pl'); out.uk = row('uk');
      out.nl = row('nl'); out.nlIdle = row('nl', { job: false, cashK: .05 });
      out.fr = row('fr'); out.frIdle = row('fr', { job: false, cashK: 3 });
      out.ruIdle = row('ru', { job: false }); out.inIdle = row('in', { job: false });
      out.usEmp = row('us', { employer: () => __employer('us', (j, cc) => perk284(j, cc, 40).us) });
      out.usNo = row('us', { employer: () => __employer('us', (j, cc) => !perk284(j, cc, 40).us), cashK: 2 });
      out.usPoor = row('us', { job: false, cashK: .02 });
      out.usOld = row('us', { job: false, age: 70, cashK: 3 });
      return out;
    });
    if (!r) check(false, 'health284.js подключён (cover284, healthTable284)');
    else {
      check(r.n === require('./lib/countries').ALL.length /* 360: и kz */ && r.full, 'таблица — все 25 стран, у каждой страховка, цены лечения, больничный, поездки', r.n);
      check(['de', 'jp', 'kr', 'pl'].every(k => (r[k].by === 'state' || r[k].plan === 'dms') && r[k].monthly === 0 && r[k].inSalary && r[k].line === 0) && (r.uk.by === 'state' || r.uk.plan === 'dms') && r.uk.line === 0,
        'двойного счёта нет: в Германии, Японии, Корее, Польше взнос уже в зарплате — строки «Медстраховка» нет; Британия — бесплатно', { de: r.de, jp: r.jp, uk: r.uk });
      check(r.nl.by === 'self' && near(r.nl.monthly, .0532 * r.nl.S, .5) && near(r.nl.line, r.nl.monthly, .5) && near(r.nl.ded, .01365 * 12 * r.nl.S, .5) && r.nlIdle.monthly === 0 && r.nlIdle.line === 0,
        'Нидерланды: полис ≈ ' + Math.round(r.nl.monthly) + ' €/мес. строкой, франшиза ≈ ' + Math.round(r.nl.ded) + ' € в год; без работы, дохода и денег — полис оплачивает доплата государства', { nl: r.nl, idle: r.nlIdle });
      check(near(r.fr.monthly, .0326 * r.fr.S / 2, .5) && near(r.frIdle.monthly, .0326 * r.frIdle.S, .5), 'Франция: mutuelle — половину платит работодатель, без работы — вся', { fr: r.fr, idle: r.frIdle });
      check(r.ruIdle.by === 'state' && r.inIdle.by === 'none', 'без работы: в России страхует государство, в Индии страховки нет', { ru: r.ruIdle, in: r.inIdle });
      check(r.usEmp.by === 'employer' && near(r.usEmp.monthly, .0293 * r.usEmp.S, .5) && r.usNo.by === 'none' && r.usPoor.plan === 'medicaid' && r.usOld.plan === 'medicare',
        'США: от работодателя — взнос ≈ ' + Math.round(r.usEmp.monthly) + ' $; работодатель не страхует — страховки нет; без денег — Medicaid; с 65 — Medicare', { emp: r.usEmp, no: r.usNo, poor: r.usPoor, old: r.usOld });
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 3. Лечение: франшиза, доплата, долг больнице ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'nl' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random, out = {};
      try {
        Math.random = __calm(rand);
        // Нидерланды: пневмония — скорая, счёт = франшиза; простуда у своего врача — бесплатно; вторая болезнь — без франшизы.
        __adult({ cc: 'nl' }); s.clock.month = 2;
        const P = price284(careOf284('Пневмония')), ded = cover284().deductible.year;
        __ill('Пневмония', 'тяжёлая', 4, 2);
        const b = s.health284.bills[0];
        out.nl = { P, ded, bill: b?.amt, due: b?.due, ticks: s.clock.ticks, treated: s.illness.treated, left: s.illness.left, log: __logs(4).find(x => /^Скорая помощь/.test(x)) || '' };
        out.nl.line = __plan().out.care284 || 0; out.nl.prem = __plan().out.health284 || 0;
        __trace(); __month(); out.nl.paid = -(__by().health || 0); out.nl.lineAfter = __plan().out.care284 || 0;
        out.nl.cold = share284(price284(careOf284('Респираторная инфекция')), cover284(), careOf284('Респираторная инфекция')).pay;
        out.nl.again = share284(price284(careOf284('Перелом')), cover284(), careOf284('Перелом')).pay;
        // США со страховкой работодателя: франшиза и 20%.
        __adult({ cc: 'us', employer: () => __employer('us', (j, cc) => perk284(j, cc, 40).us) }); s.clock.month = 2;
        const cu = cover284(), Pu = price284(careOf284('Пневмония'));
        __ill('Пневмония', 'тяжёлая', 4, 2);
        out.usIns = { P: Pu, bill: s.health284.bills[0]?.amt, want: Math.min(cu.deductible.year + (Pu - cu.deductible.year) * .2, cu.oop) };
        // США без страховки, денег мало: долг больнице с графиком на 12 месяцев.
        __adult({ cc: 'us', employer: () => __employer('us', (j, cc) => !perk284(j, cc, 40).us), cashK: .04, salary: 1 }); s.clock.month = 2;
        const cn = cover284();
        __ill('Пневмония', 'тяжёлая', 4, 2);
        const bill = s.health284.bills[0]?.amt;
        __month();
        const d = s.debts.find(d => d.billKind32 === 'medical284');
        const q = debts27514(6).find(q => q.d === d);
        out.usNone = { by: cn.by, bill, P: price284(careOf284('Пневмония')), debt: d && Math.round(d.balance), plan: d?.repayment35?.status, monthly: d?.repayment35?.monthly, pays: q?.pays?.map(Math.round), name: q?.name, log: __logs(10).find(x => /^Долг за лечение/.test(x)) || '' };
        __month(); __month(); out.usNone.after = d && Math.round(d.balance); // пневмония — больничный 2 мес. (в США почти без оплаты): платить начинают после него
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'лечение: нет health284.js');
    else {
      check(near(r.nl.bill, r.nl.ded, .5) && r.nl.due === r.nl.ticks + 1 && r.nl.treated && r.nl.left === 2 && /Скорая помощь \| Пневмония\. Вас отвезли в больницу\. Счёт — .* \(франшиза\)/.test(r.nl.log),
        'Нидерланды: пневмония — скорая сама, счёт = франшиза ' + Math.round(r.nl.bill) + ' € из ' + Math.round(r.nl.P) + ' €, в расходы ближайшего месяца', r.nl);
      check(near(r.nl.line, r.nl.bill, .5) && near(r.nl.paid, r.nl.bill + r.nl.prem, 1) && r.nl.lineAfter === 0, 'строка «Лечение» — в месяц счёта, потом её нет', r.nl);
      check(r.nl.cold === 0 && r.nl.again === 0, 'визит к своему врачу — мимо франшизы; франшиза за год выбрана — дальше бесплатно', r.nl);
      check(near(r.usIns.bill, r.usIns.want, .5), 'США со страховкой: франшиза и 20% остального — ' + Math.round(r.usIns.bill) + ' $ из ' + Math.round(r.usIns.P) + ' $', r.usIns);
      check(r.usNone.by === 'none' && near(r.usNone.bill, r.usNone.P, .5) && r.usNone.debt > 0 && r.usNone.plan === 'active' && near(r.usNone.monthly, r.usNone.debt / 12, 2) && r.usNone.pays?.[0] > 0 && /^Долг за лечение \| Пневмония: счёт — /.test(r.usNone.log) && r.usNone.after < r.usNone.debt,
        'США без страховки: счёт целиком (' + Math.round(r.usNone.P) + ' $), не хватило — долг больнице ' + r.usNone.debt + ' $ с графиком на 12 месяцев, платежи — в «Долгах»', r.usNone);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 4–5. Очереди, частная страховка, ДМС, вакансия ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'uk' });
    const r = await pg.evaluate(async () => {
      if (!__has()) return null;
      const out = {}, wait = () => new Promise(r => setTimeout(r, 30));
      const noDms = () => __employer('uk', (j, cc) => !perk284(j, cc, 40).dms);
      __adult({ cc: 'uk', employer: noDms });
      __ill('Боль в спине', 'средняя', 4, 2); __close(); healthMenu(); await wait();
      out.win = __labels(); out.top = $('#modal .top273')?.textContent || '';
      const b = [...$('#modal').querySelectorAll('.options button')].find(x => optLabel273(x) === 'Обратиться к врачу · по страховке'); if (b) { b.click(); await wait(); }
      out.left = s.illness.left; out.bills = s.health284.bills.length; __close();
      // Частная страховка: без очереди.
      __adult({ cc: 'uk', employer: noDms }); setOwn284('private'); const cv = cover284(); out.priv = { by: cv.by, monthly: cv.monthly, waits: cv.waits, want: .0327 * S284('uk'), line: __plan().out.health284 || 0 };
      __ill('Боль в спине', 'средняя', 4, 2); __close(); healthMenu(); await wait(); out.privWin = __labels(); __close();
      // Россия: ДМС от работодателя — по работодателю; на вакансии — «ДМС»; с такой работой — без очередей.
      __adult({ cc: 'ru' });
      { const x = path16(); x.view.country = 'ru'; if ('format' in x.view) x.view.format = 'city'; x.marketKey = null; makeVacancies16(); }
      const v = path16().vacancies.find(v => v.country === 'ru') || path16().vacancies[0];
      const e = __employer('ru', (j, cc) => perk284(j, cc, 40).dms, v.profession), e2 = __employer('ru', (j, cc) => !perk284(j, cc, 40).dms, v.profession);
      const v1 = { ...v, country: 'ru', employer: e }, v2 = { ...v, country: 'ru', employer: e2 };
      out.vac = { meta1: vacancyMeta270(v1), meta2: vacancyMeta270(v2) };
      v.country = 'ru'; v.employer = e; __close(); jobDetails16(v.id); await wait(); out.vac.card = $('#modal').textContent.includes('ДМС — лечение без очередей и доплат'); __close();
      s.job.employer = e; s.job.professionId = v.profession; const cd = cover284(); out.dms = { by: cd.by, private: cd.private, waits: cd.waits, plan: cd.plan };
      // Доля работодателей с ДМС в России (у работающих чаще, чем 15% у всех).
      let n = 0; for (let i = 0; i < 400; i++) if (perk284({ employer: 'Org' + i, professionId: 'p' }, 'ru', 40).dms) n++; out.share = n / 400;
      let u = 0; for (let i = 0; i < 400; i++) if (perk284({ employer: 'Org' + i, professionId: 'p' }, 'us', 40).us) u++; out.usShare = u / 400;
      return out;
    });
    if (!r) check(false, 'очереди: нет health284.js');
    else {
      const lab = r.win.map(x => x[0]);
      check(lab.includes('Обратиться к врачу · по страховке') && r.win.find(x => x[0] === 'Обратиться к врачу · по страховке')?.[2].includes('очередь около 15 нед.') && lab.some(l => /^Платная клиника · /.test(l)) && lab.includes('Переждать дома'),
        'Британия: боль в спине — «по страховке» с очередью около 15 недель, «Платная клиника · цена», «Переждать дома»', r.win);
      const home = r.win.find(x => x[0] === 'Переждать дома'), insW = r.win.find(x => x[0] === 'Обратиться к врачу · по страховке');
      check(r.left === 2 + 2 && r.bills === 0 && /восстановление 4 мес\./.test(home?.[2] || '') && /восстановление 4 мес\./.test(insW?.[2] || ''),
        'по страховке в Британии — бесплатно, очередь держит болезнь дольше, но не дольше, чем «Переждать дома» (2 + 2 мес.), подсказка — так же', r);
      check(r.priv.by === 'private' && r.priv.waits === 0 && near(r.priv.monthly, r.priv.want, .5) && near(r.priv.line, r.priv.monthly, .5) && !r.privWin.some(x => /^Платная клиника/.test(x[0])) && !/очередь/.test(r.privWin.map(x => x[2]).join(' ')),
        'частная страховка: строка ≈ ' + Math.round(r.priv.monthly) + ' £/мес., лечение без очереди', r.priv);
      check(/ДМС$/.test(r.vac.meta1) && !/ДМС/.test(r.vac.meta2) && r.vac.card && r.dms.by === 'employer' && r.dms.private && r.dms.waits === 0,
        'ДМС от работодателя: в списке вакансий — «ДМС», в карточке — строка о медстраховке, с такой работой лечение без очередей', r.vac);
      check(r.share > .1 && r.share < .5 && r.usShare > .7 && r.usShare < .97, 'доля работодателей: ДМС в России ≈ ' + Math.round(r.share * 100) + '%, страховка на полной ставке в США ≈ ' + Math.round(r.usShare * 100) + '%', r);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 6. Больничный ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await pg.evaluate(async () => {
      if (!__has()) return null;
      const rand = Math.random, out = {}, wait = () => new Promise(r => setTimeout(r, 30));
      try {
        Math.random = __calm(rand);
        // Россия: пневмония — тяжёлая, больничный на весь срок лечения после скорой (2 мес.), 80% все дни (право есть).
        __adult({ cc: 'ru', employer: () => __employer('ru', (j, cc) => sickRight284(j, cc)) });
        const sal = s.job.salary / 12;
        __ill('Пневмония', 'тяжёлая', 4, 2);
        const L = __plan(); __trace(); __month();
        const inc = __log.filter(x => /settleHousehold40/.test(x.st) && x.d > 0).reduce((n, x) => n + x.d, 0);
        out.ru = { sal, own: L.inc.own, note: L.notes.own, want: sal * .8, credited: inc, days: s.health284.sick?.days, next: __plan().inc.own };
        __month(); out.ru.third = __plan().inc.own;
        // Неделя 276: часы работы на больничном освобождаются.
        __adult({ cc: 'ru', employer: () => __employer('ru', (j, cc) => sickRight284(j, cc)) });
        const w0 = schedule23().work; __ill('Ветряная оспа', 'средняя', 2, 1); const w1 = schedule23().work;
        out.week = { w0, w1, want: w0 * (1 - 10 / 30), label: lineLabelWork276(schedule23()) };
        // Япония: 3 дня без оплаты, дальше 2/3; простуда — выбор «Работать через силу»; больничный «не принят».
        __adult({ cc: 'jp', employer: () => __employer('jp', (j, cc) => sickRight284(j, cc)) });
        const salj = s.job.salary / 12, co = company18(); co.months = 24;
        const ch0 = careerChance18('salary').probability;
        __ill('Респираторная инфекция', 'лёгкая', 2, 1);
        const ch1 = careerChance18('salary').probability;
        out.jp = { own: __plan().inc.own, want: salj * (1 - (5 - 2 * (2 / 3 + 0.000333)) / 30), want2: salj * (1 - (5 - 2 * .667) / 30), strain: s.health284.sick.strain, ch0, ch1 };
        __close(); healthMenu(); await wait(); out.jp.win = __labels(); out.jp.top = $('#modal .top273')?.textContent || '';
        const h0 = s.health, l0 = s.illness.left;
        const b = [...$('#modal').querySelectorAll('button')].find(x => optLabel273(x) === 'Работать через силу'); if (b) { b.click(); await wait(); }
        out.jp.thru = { own: __plan().inc.own, sal: salj, left: s.illness.left, l0, dh: s.health - h0, mode: s.health284.sick.mode, ch: careerChance18('salary').probability };
        __close();
        // Корея: оплачиваемого больничного нет.
        __adult({ cc: 'kr' }); const salk = s.job.salary / 12; __ill('Ветряная оспа', 'средняя', 2, 1); out.kr = { own: __plan().inc.own, want: salk * (1 - 10 / 30) };
        // США: перелом — скорая, больничный на срок лечения (3 мес. = 90 дней), место держат 12 недель (FMLA): работа
        // кончается в начале третьего месяца больничного; прогноз это видит, пособие 283 — как при сокращении.
        __adult({ cc: 'us', cashK: 4 }); __ill('Перелом', 'тяжёлая', 5, 3);
        const k0 = s.health284.sick, T0 = s.clock.ticks, F = forecast27514(6);
        const fr = F.map(f => f.notes.filter(n => /место не держат|больнич/.test(n)).join(','));
        const jobs = [];
        for (let k = 0; k < 5; k++) { __month(); jobs.push(!!s.job); }
        const e = path16().experience.employment.at(-1);
        out.lost = { days: k0?.days, first: k0?.first, T0, jobs, fr, job: !!s.job, type: e?.type, reason: e?.reason, end: e?.end, log: __logs(30).find(x => /^Работа закончилась \| Больничный/.test(x)) || '', claim: s.pension283?.claim ? { reason: s.pension283.claim.reason, no: s.pension283.claim.no } : null };
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'больничный: нет health284.js');
    else {
      check(r.ru.days === 60 && near(r.ru.own, r.ru.want, .5) && near(r.ru.credited, r.ru.own, 1) && /больничный 30 дней · оплата 80%/.test(r.ru.note || '') && !/без оплаты/.test(r.ru.note || '') && near(r.ru.next, r.ru.want, .5) && near(r.ru.third, r.ru.sal, .5),
        'Россия: пневмония — больничный на срок лечения (60 дней) по 80%: за месяц ' + Math.round(r.ru.own) + ' из ' + Math.round(r.ru.sal) + ' ₽, пометка «оплата 80%», а не «без оплаты»; через 2 мес. — полная зарплата', r.ru);
      check(near(r.week.w1, r.week.want, .05) && /больничный 10 дней/.test(r.week.label), 'неделя 276: на больничном часы работы освобождаются (' + r.week.w0 + ' → ' + Math.round(r.week.w1) + ' ч)', r.week);
      check(near(r.jp.own, r.jp.want2, 1) && r.jp.strain === 'culture' && r.jp.ch1 < r.jp.ch0 * .95,
        'Япония: первые 3 дня без оплаты, дальше 2/3; больничный «не принят» — шанс в разговоре о карьере ×0,9', r.jp);
      const lab = r.jp.win.map(x => x[0]);
      check(lab.includes('Работать через силу') && /за месяц — /.test(r.jp.top) && r.jp.thru.mode === 'through' && near(r.jp.thru.own, r.jp.thru.sal, .5) && r.jp.thru.left === r.jp.thru.l0 + 1 && r.jp.thru.dh === -2 && r.jp.thru.ch > r.jp.ch1 + .02,
        'простуда: «Работать через силу» — зарплата целиком, болезнь на месяц дольше, здоровье −2, руководитель доволен', { win: r.jp.win, thru: r.jp.thru });
      check(near(r.kr.own, r.kr.want, .5), 'Корея: оплачиваемого больничного нет — 10 дней ветрянки без зарплаты', r.kr);
      check(r.lost.days === 90 && !r.lost.job && r.lost.type === 'redundancy' && r.lost.reason === 'illness284' && r.lost.end === r.lost.first + 2 && r.lost.log && r.lost.claim && r.lost.claim.reason === 'fired' && r.lost.claim.no !== 'quit',
        'США: перелом — больничный 90 дней, место держат 12 недель: работа кончается в начале третьего месяца, как сокращение (пособие 283 положено)', r.lost);
      check(r.lost.fr[r.lost.end - r.lost.T0 - 1] === 'конец работы: место не держат' && r.lost.fr.filter(x => /место не держат/.test(x)).length === 1, 'прогноз: в месяц конца работы — «конец работы: место не держат»', r.lost.fr);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 7. Поездка за границу ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      __adult({ cc: 'ru', cashK: 5 });
      const comfort = Object.keys(travelComfort52)[1] || Object.keys(travelComfort52)[0];
      const mk = cc => { const city = (typeof travelPlaces102 === 'function' ? travelPlaces102(cc) : cities[cc]).find(x => !(cc === s.country && x === residenceCity())); return { country: cc, city, days: travelDays52(cc)[1] || travelDays52(cc)[0], comfort }; };
      const de = mk('de'), ru = mk('ru');
      const qd = quoteJourney57(journeyDraft57(de)), qr = quoteJourney57(journeyDraft57(ru));
      tripMore273; const more = tripMore273({ detail: [] }, 'trip', journeyDraft57(de), null);
      return { ins: qd.ins284, days: de.days, want: Math.round(healthTable284.ru.travel.perDay * S284('ru') * de.days), dom: qr.ins284 || null, quote: travelQuote52(de), more: (more || []).find(m => m.title === 'Медстраховка')?.text || '' };
    });
    if (!r) check(false, 'поездка: нет health284.js');
    else check(r.ins && r.ins.one === r.want && r.dom === null && /Для шенгенской визы она обязательна/.test(r.more), 'поездка в Германию: медстраховка ' + r.want + ' ₽ за ' + r.days + ' дн. — в цене, для шенгенской визы обязательна; по России — без неё', r);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 8 и 11. Строки = списанное, monthlyBudget, прогноз = факт ----------
  const caseFact = async (name, cc, prep) => {
    const { pg, ctx, errors } = await page(browser, { country: cc });
    const r = await pg.evaluate(prep => {
      if (!__has()) return null;
      const rand = Math.random, out = {};
      try {
        Math.random = __calm(rand);
        const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0;
        eval('(' + prep + ')')();
        const F = forecast27514(6), rows = [], facts = [];
        __trace();
        for (let k = 0; k < 6; k++) {
          const P = __plan(), b = monthlyBudget(), c0 = s.cash; __log.length = 0; __month();
          const health = -__log.filter(x => /charge284/.test(x.st)).reduce((n, x) => n + x.d, 0);
          const inc = __log.filter(x => /settleHousehold40/.test(x.st) && x.d > 0).reduce((n, x) => n + x.d, 0);
          /* 294: налог с процентов по вкладу — за год, в день рождения (как налог 266): в «Остаётся» месяца его нет, прогноз его считает */
          const tax294 = -__log.filter(x => /payExpense23/.test(x.st) && /inflation294\.js/.test(x.st) && x.d < 0).reduce((n, x) => n + x.d, 0);
          rows.push({ k, delta: s.cash - c0 + tax294, tax294, left: P.left, free: b.free, health, line: (P.out.health284 || 0) + (P.out.care284 || 0) - (P.inc.sick284 || 0), own: P.inc.own || 0, inc, ownNote: P.notes.own || '' });
          facts.push(s.cash);
        }
        if (ab0 != null) thought277.auto.base = ab0;
        out.F = F.map(f => ({ cash: f.cash, notes: f.notes })); out.facts = facts; out.rows = rows;
      } finally { Math.random = rand; }
      return out;
    }, prep.toString());
    errorsAll.push(...errors); await ctx.close();
    if (!r) { check(false, name + ': нет health284.js'); return; }
    const diffs = r.F.map((f, i) => Math.round(f.cash - r.facts[i]));
    const bad = r.rows.filter(x => !near(x.health, x.line, 1));
    check(!bad.length, name + ': строки «Медстраховка» и «Лечение» = то, что списал месяц', r.rows.map(x => [Math.round(x.line), Math.round(x.health)]));
    check(r.rows.every(x => near(x.left, x.delta, 2) && near(x.free, x.delta, 2)), name + ': «Остаётся» и monthlyBudget = факт', r.rows.map(x => [Math.round(x.left), Math.round(x.free), Math.round(x.delta)]));
    check(diffs.every(d => Math.abs(d) <= 2), name + ': прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.F.map((f, i) => Math.round(f.cash) + '/' + Math.round(r.facts[i]) + ' ' + f.notes.join(';')));
    note(name + ': ' + r.rows.map(x => 'лечение ' + Math.round(x.line) + ', зарплата ' + Math.round(x.own) + (x.ownNote ? ' (' + x.ownNote + ')' : '')).slice(0, 3).join(' | ') + ' · прогноз: ' + r.F.map(f => f.notes.filter(n => /больнич|лечени/.test(n)).join(',')).join(' / '));
  };
  await caseFact('Нидерланды, пневмония', 'nl', () => { __adult({ cc: 'nl', cashK: 3 }); s.clock.month = 2; __ill('Пневмония', 'тяжёлая', 4, 2); });
  await caseFact('США, страховка работодателя, перелом', 'us', () => { __adult({ cc: 'us', cashK: 3, employer: () => __employer('us', (j, cc) => perk284(j, cc, 40).us && sickRight284(j, cc)) }); s.clock.month = 2; __ill('Перелом', 'тяжёлая', 5, 3); });
  await caseFact('Россия, пневмония — больничный 2 мес.', 'ru', () => { __adult({ cc: 'ru', cashK: 3, employer: () => __employer('ru', (j, cc) => sickRight284(j, cc) && !perk284(j, cc, 40).dms) }); __ill('Пневмония', 'тяжёлая', 4, 2); });

  // ---------- 9. «Финансы» → «Здоровье и страховка», телефон ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'us', viewport: { width: 360, height: 740 } });
    const r = await pg.evaluate(async () => {
      if (!__has()) return null;
      const wait = () => new Promise(r => setTimeout(r, 40)), out = {};
      __adult({ cc: 'us', employer: () => __employer('us', (j, cc) => !perk284(j, cc, 40).us), cashK: 2 });
      __close(); financeMenu(); await wait();
      const m = $('#modal'), btn = [...m.querySelectorAll('button')].find(b => optLabel273(b) === 'Здоровье и страховка');
      out.found = !!btn; out.hint = btn?.textContent || ''; out.more = [...m.querySelectorAll('details')].map(x => x.textContent).find(t => /Медстраховка/.test(t)) || '';
      if (btn) { btn.click(); await wait(); }
      out.title = m.querySelector('.title273')?.textContent || m.querySelector('h2')?.textContent;
      out.top = m.querySelector('.top273')?.textContent || '';
      const main = [...m.querySelectorAll('.main273 button')];
      out.main = main.map(b => [optLabel273(b), Math.round(b.getBoundingClientRect().bottom)]);
      out.h = innerHeight; out.hscroll = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1;
      const buy = main.find(b => /^Купить страховку · /.test(optLabel273(b))); if (buy) { buy.click(); await wait(); }
      out.after = cover284().plan; out.line = __plan().out.health284 || 0;
      // Окно болезни на телефоне: главные кнопки — на первом экране.
      __close(); __ill('Мигрень', 'средняя', 4, 2); healthMenu(); await wait();
      out.ill = [...m.querySelectorAll('.main273 button')].map(b => [optLabel273(b), Math.round(b.getBoundingClientRect().bottom)]);
      __close();
      // Германия: взнос в зарплате — пояснение в «Подробнее», строки нет.
      __adult({ cc: 'de' }); financeMenu(); await wait();
      out.de = [...$('#modal').querySelectorAll('details')].map(x => x.textContent).find(t => /из взносов с зарплаты/.test(t)) || ''; out.deLine = __plan().out.health284 || 0;
      return out;
    });
    if (!r) check(false, 'экран: нет health284.js');
    else {
      check(r.found && /страховки нет/.test(r.hint), '«Финансы»: кнопка «Здоровье и страховка» — кто страхует', r);
      check(r.title === 'Здоровье и страховка' && /Страховка/.test(r.top) && /Стоит/.test(r.top) && r.main.some(([l, b]) => /^Купить страховку · /.test(l) && b <= r.h) && !r.hscroll,
        'окно на телефоне 360×740: кто страхует, сколько стоит; «Купить страховку» — на первом экране, без горизонтальной прокрутки', r);
      check(r.after === 'market' && r.line > 0, 'купили свою страховку — строка «Медстраховка · своя» в расходах', r);
      check(r.ill.length >= 2 && r.ill.every(([, b]) => b <= r.h), 'окно болезни на телефоне: кнопки лечения на первом экране', r.ill);
      check(/Медстраховка — из взносов с зарплаты/.test(r.de) && r.deLine === 0, 'Германия: «Медстраховка — из взносов с зарплаты» — только в «Подробнее», строки нет', r.de.slice(0, 300));
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 10. Старое сохранение, продолжение жизни ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'nl' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random, out = {};
      try {
        Math.random = __calm(rand);
        __adult({ cc: 'nl' });
        // Сохранение до 284: поля нет, болезнь идёт два месяца.
        delete s.health284; s.illness = { name: 'Пневмония', severity: 'тяжёлая', left: 3, recovery23: 2, treated: false }; s.lastIllnessTick = s.clock.ticks - 2;
        const sal = s.job.salary / 12, P = __plan(); __trace(); __month();
        out.old = { bills: s.health284.bills.length, sick: s.health284.sick, prem: -__log.filter(x => /charge284/.test(x.st)).reduce((n, x) => n + x.d, 0), line: P.out.health284 || 0, own: P.inc.own, sal };
      } finally { Math.random = rand; }
      // Продолжение жизни: своя страховка и счета прежнего героя не переходят.
      window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
      s.health284.own = 'private'; s.health284.bills.push({ id: 'x', made: s.clock.ticks, due: s.clock.ticks + 1, amt: 500, cc: s.country, what: 'Перелом', paid: false });
      const sp = person('Партнер', s.age, 'f', s.country); sp.city18 = residenceCity(); sp.married = true; sp.role = 'Партнер'; sp.cohabit = true; sp.birthYear = s.year - s.age; s.people.push(sp); enrichPerson(sp); familyState27();
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); render();
      const ok = continueAs274(sp.id);
      window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      out.cont = { ok, own: s.health284?.own ?? null, bills: s.health284?.bills?.length ?? null, by: cover284().by, fine: Number.isFinite(cover284().monthly) };
      return out;
    });
    if (!r) check(false, 'старое сохранение: нет health284.js');
    else {
      check(r.old.bills === 0 && !r.old.sick && near(r.old.own, r.old.sal, .5) && near(r.old.prem, r.old.line, .5) && r.old.prem > 0,
        'старое сохранение: идущая болезнь — без счёта и больничного; полис — с ближайшего месяца, строкой', r.old);
      check(r.cont.ok && r.cont.own === null && r.cont.bills === 0 && r.cont.fine, 'продолжение жизни: своя страховка и счета прежнего героя не переходят, покрытие — заново', r.cont);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 12. По проверке: COBRA, франшиза при переезде, счёт при переезде, nl без дохода, кнопки, штрафы ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'us' });
    const r = await pg.evaluate(async () => {
      if (!__has()) return null;
      const rand = Math.random, out = {}, wait = () => new Promise(r => setTimeout(r, 30));
      const ins = () => __employer('us', (j, cc) => perk284(j, cc, 40).us);
      const insJob = () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.1); s.workHours = 40; s.job.employer = ins(); };
      const btn = re => [...$('#modal').querySelectorAll('button')].find(b => re.test(optLabel273(b)));
      try {
        Math.random = __calm(rand);
        // COBRA: сразу после «Уволиться» — 18 мес.; ровно 18 месяцев; новая работа со страховкой снимает COBRA; вторая
        // потеря — та же запись и тот же выбор, сама не включается.
        __adult({ cc: 'us', cashK: 8, employer: ins }); __month();
        s.job = null; s.workHours = null; __close(); healthCoverMenu284(); await wait();
        out.hint = (__labels().find(x => /^Продлить страховку работодателя/.test(x[0])) || [])[2] || '';
        const b = btn(/^Продлить страховку работодателя/); if (b) { b.click(); await wait(); } __close();
        let n = 0; for (let k = 0; k < 22; k++) { __month(); if (cover284().plan === 'cobra') n++; s.cash = Math.max(s.cash, c().cost * 4); }
        out.cobraMonths = n;
        __adult({ cc: 'us', cashK: 8, employer: ins }); __month(); s.job = null; s.workHours = null; setOwn284('cobra'); __month(); __month();
        insJob(); __month(); out.mid = { own: s.health284.own, by: cover284().by };
        __month(); __month(); const l0 = s.log.filter(e => e.title === 'Страховка от работодателя закончилась').length;
        s.job = null; s.workHours = null; __month();
        out.second = { own: s.health284.own, by: cover284().by, logs: s.log.filter(e => e.title === 'Страховка от работодателя закончилась').length - l0 };
        __close(); healthCoverMenu284(); await wait(); out.second.offer = __labels().some(x => /^Продлить страховку работодателя/.test(x[0])); __close();
        // Франшиза и потолок — в деньгах своей страны: после Японии в США — с нуля.
        __adult({ cc: 'jp' }); __ill('Пневмония', 'тяжёлая', 4, 2); __month();
        __country('us'); insJob(); s.cash = c().cost * 3;
        const Q = quote284(careOf284('Пневмония')), cu = cover284();
        out.fx = { pay: Q.ins.pay, want: Math.min(cu.deductible.year + (Q.P - cu.deductible.year) * .2, cu.oop), left: cu.deductible.left, year: cu.deductible.year };
        // Счёт за лечение не пропадает при переезде до месяца — по курсу.
        addBill284(1000, 'Мигрень', 0); const fx = fxRate86('us', 'de');
        __country('de'); s.job = null; __trace(); __month();
        out.move = { paid: s.health284.bills.filter(b => b.what === 'Мигрень').every(b => b.paid), charged: -(__by().health || 0), want: 1000 * fx };
        { const v = s.cash; delete s.cash; s.cash = v; }
        // Нидерланды, 18 лет, без дохода и денег: полис почти целиком оплачивает государство — в долг не уходит.
        __adult({ cc: 'nl', age: 18, job: false, cashK: .02 });
        const c0 = cover284(); for (let k = 0; k < 3; k++) __month();
        out.nl18 = { monthly: c0.monthly, subsidy: c0.subsidy, status: c0.status, debts: s.debts.filter(d => d.billKind32 === 'insurance284').length, logs: s.log.filter(e => e.title === 'Полис не оплачен').length };
        // Тяжёлый период 277.1: долг 284 на копейки не в счёт.
        __adult({ cc: 'nl', job: false, cashK: 3 }); s.debts = s.debts.filter(d => d.type !== 'bill32'); // долги прежних сценариев (аренда в 18 лет) — не в счёт
        s.debts.push({ id: 'x284', type: 'bill32', billKind32: 'insurance284', creditor32: 'Медстраховка · полис', country: 'nl', balance: 31, principal: 31, rate: 0, payment: 0, paid: 0, missed: 1, started: s.clock.ticks, due: s.clock.ticks, history32: [] });
        if (typeof track2771 === 'function' && s.thoughts2771) { const st = s.thoughts2771; st.bills = null; track2771(st, s.clock.ticks); out.small = st.bills; st.bills = null; } else out.small = 'нет 277.1';
        s.debts = s.debts.filter(d => d.id !== 'x284');
        // США, страховка от работодателя, денег нет: «по страховке» не серая — счёт в долг больнице, как без страховки.
        __adult({ cc: 'us', employer: ins, cashK: 0 }); s.cash = 0; __ill('Мигрень', 'средняя', 5, 2); __close(); healthMenu(); await wait();
        out.usDebt = __labels().find(x => x[0] === 'Обратиться к врачу · по страховке') || null; __close();
        // «Через силу» ↔ «больничный» туда-обратно: здоровье −2 и результаты −2 — один раз.
        __adult({ cc: 'jp', employer: () => __employer('jp', (j, cc) => sickRight284(j, cc)) });
        const co = company18(); co.months = 24; co.performance = 60; s.health = 80;
        __ill('Респираторная инфекция', 'лёгкая', 2, 1); const p1 = co.performance;
        const a = s.illness, k = s.health284.sick;
        through284(k, a); leave284(k, a); through284(k, a); leave284(k, a);
        out.toggle = { p0: 60, p1, p2: co.performance, h: s.health, left: a.left, mode: k.mode };
        // Травма: цена «Доступной помощи» — на кнопке.
        __adult({ cc: 'us', employer: () => __employer('us', (j, cc) => !perk284(j, cc, 40).us), cashK: 3 });
        const z = incidents56(); z.lastEvent = -99; z.events.forEach(q => { if (q.status === 'offered') q.status = 'answered'; }); z.injury = null;
        const q = createIncident56('ankle');
        if (q) { __close(); incidentMenu56(q.id); await wait(); out.inj = [...$('#modal').querySelectorAll('.options button')].map(b => optLabel273(b)); __close(); }
        // ДМС — без размера организации: вакансия и работа одно и то же.
        let bad = 0; for (let i = 0; i < 300; i++) { const e = 'Организация ' + i, v = perk284({ employer: e, professionId: 'it' }, 'ru', 40).dms; for (const size of ['small', 'medium', 'large']) if (perk284({ employer: e, professionId: 'it', company18: { size } }, 'ru', 40).dms !== v) bad++; }
        out.dmsBad = bad;
        // Франшиза Китая и Норвегии — из таблицы.
        const noDms = cc => () => __employer(cc, (j, c2) => !perk284(j, c2, 40).dms);
        __adult({ cc: 'cn', employer: noDms('cn') }); out.cn = cover284().deductible.year; __adult({ cc: 'no', employer: noDms('no') }); out.no = cover284().deductible.year;
        out.dedWant = { cn: healthTable284.cn.ins.deductible * W284('cn'), no: healthTable284.no.ins.deductible * W284('no') };
        // «Время на лечение»: франшиза — только после оплаты (stayPaid284).
        __adult({ cc: 'us', employer: ins, cashK: 3 }); const d0 = cover284().deductible.left; const bill = stayBill284(); const d1 = cover284().deductible.left; stayPaid284(bill); const d2 = cover284().deductible.left;
        out.stay = { bill, d0, d1, d2 };
        // Старое окно врача в обход 284: «Текущий эпизод» в «Хронических состояниях» — окно 284; кнопка «Хронические
        // состояния и профилактика» работает (social86 не снимает onclick).
        __adult({ cc: 'uk', employer: () => __employer('uk', (j, cc) => !perk284(j, cc, 40).dms) });
        s.illness = { name: 'Боль в спине', severity: 'средняя', left: 4, recovery23: 2, treated: false }; s.lastIllnessTick = s.clock.ticks;
        __close(); healthMenu(); await wait();
        const ch = [...$('#modal').querySelectorAll('button')].find(b => /Хронические состояния и профилактика/.test(b.textContent));
        if (ch) { ch.click(); await wait(); }
        out.chron = $('#modal').textContent.includes('Здоровье и долгосрочная помощь');
        const ep = [...$('#modal').querySelectorAll('button')].find(b => /^Текущий эпизод/.test(optLabel273(b)));
        if (ep) { ep.click(); await wait(); }
        out.episode = __labels().map(x => x[0]);
        __close();
        // Родитель оплачивает лечение — сумма по страховке (quote284).
        out.parentFee = String(familyRequest17).includes('quote284');
        // Неделя на больничном: часы работы в «Моей работе» (jobHours27516) и в неделе 276 — одни и те же.
        __adult({ cc: 'ru', employer: () => __employer('ru', (j, cc) => sickRight284(j, cc)) }); __ill('Ветряная оспа', 'средняя', 2, 1);
        const wk = week276().lines.find(l => l.key === 'work'), jh = jobHours27516();
        out.hours = { week: Math.round(wk?.hours || 0), jh, sum: Math.round(+((jh.match(/^(\d+)/) || [])[1] || 0) + +((jh.match(/дорога (\d+)/) || [])[1] || 0)) };
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'по проверке: нет health284.js');
    else {
      check(/программа COBRA: ещё 18 мес\./.test(r.hint) && r.cobraMonths === 18, 'COBRA: сразу после «Уволиться» — «ещё 18 мес.», действует ровно 18 месяцев', { hint: r.hint, n: r.cobraMonths });
      check(r.mid.own === null && r.mid.by === 'employer' && r.second.own === null && r.second.by !== 'self' && r.second.logs === 1 && r.second.offer,
        'COBRA: новая работа со страховкой её снимает; вторая потеря работы — та же запись и выбор, сама не включается', { mid: r.mid, second: r.second });
      check(near(r.fx.pay, r.fx.want, 1) && near(r.fx.left, r.fx.year, .5), 'франшиза и потолок — в деньгах своей страны: после Японии в США — с нуля', r.fx);
      check(r.move.paid && near(r.move.charged, r.move.want, 1), 'счёт за лечение не пропадает при переезде до месяца — по курсу', r.move);
      check(r.nl18.monthly === 0 && r.nl18.subsidy && r.nl18.debts === 0 && r.nl18.logs === 0, 'Нидерланды, 18 лет без дохода: полис оплачивает доплата государства — без долга и «Полис не оплачен»', r.nl18);
      check(r.small === null, 'долг 284 на копейки (31 €) тяжёлого периода 277.1 не делает', r.small);
      check(r.usDebt && !r.usDebt[1] && /долг больнице/.test(r.usDebt[2]), 'США: «по страховке» без денег не серая — счёт в долг больнице с графиком', r.usDebt);
      check(r.toggle.p2 === r.toggle.p1 && r.toggle.p1 >= 58 && r.toggle.h === 78 && r.toggle.mode === 'leave', '«через силу» ↔ «больничный»: здоровье −2 и результаты −2 — один раз на больничный', r.toggle);
      check(r.inj && r.inj.some(l => /^Доступная помощь и более долгое восстановление · .*\$/.test(l)), 'травма: цена «Доступной помощи» — на кнопке', r.inj);
      check(r.dmsBad === 0, 'ДМС: вакансия и работа с тем же работодателем — одно и то же при любом размере организации', r.dmsBad);
      check(near(r.cn, r.dedWant.cn, .5) && near(r.no, r.dedWant.no, .5) && r.cn > 0 && r.no > 0, 'франшиза Китая и Норвегии — из таблицы', r);
      check(r.stay.bill > 0 && near(r.stay.d1, r.stay.d0, .01) && r.stay.d2 < r.stay.d0, '«Время на лечение»: франшиза уходит только после оплаты', r.stay);
      check(r.chron && r.episode.includes('Обратиться к врачу · по страховке'), '«Хронические состояния» открываются из окна болезни; «Текущий эпизод» — окно 284, а не старое в обход страховки', r);
      check(r.parentFee, 'родитель оплачивает лечение — сумма по страховке (quote284)', r.parentFee);
      check(r.hours.week === r.hours.sum && r.hours.week > 0, 'больничный: часы работы в «Моей работе» и в неделе 276 — одни и те же (' + r.hours.jh + ')', r.hours);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 11. 24 месяца без NaN в 6 странах, случайные числа ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'us' });
    const r = await pg.evaluate(() => {
      const out = { nan: [], rnd: null, years: {} };
      const has = __has();
      for (const cc of ['us', 'nl', 'ru', 'de', 'uk', 'in']) {
        __adult({ cc, cashK: 1 });
        let bad = null;
        for (let m = 0; m < 24; m++) {
          if (m === 2 && has) __ill('Пневмония', 'тяжёлая', 4, 2);
          if (m === 9 && has) { __ill('Боль в спине', 'средняя', 4, 2); healthMenu(); const b = [...$('#modal').querySelectorAll('.options button')].find(x => !x.disabled); if (b) b.click(); __close(); }
          if (m === 14) { s.job = null; s.workHours = null; }
          __month();
          const v = has ? [s.cash, cover284().monthly, ...Object.values(__plan().out), ...Object.values(__plan().inc)] : [s.cash];
          if (!v.every(Number.isFinite)) { bad = m; break; }
        }
        if (bad != null) out.nan.push(cc + ':' + bad);
        if (has) out.years[cc] = s.health284.tally;
      }
      if (has) {
        // Расчёты 284 случайных чисел не тратят.
        __adult({ cc: 'nl' }); __ill('Мигрень', 'средняя', 4, 2);
        let n = 0; const rand = Math.random; Math.random = function () { n++; return rand(); };
        try { for (let i = 0; i < 3; i++) { cover284(); month284(); __plan(); monthlyBudget(); forecast27514(6); sickMonth284(); quote284(careOf284('Мигрень')); } } finally { Math.random = rand; }
        out.rnd = n;
      }
      return out;
    });
    check(!r.nan.length, '24 месяца в шести странах (болезни, лечение, потеря работы) — без NaN', r.nan);
    if (!BASE) check(r.rnd === 0, 'расчёты 284 случайных чисел игры не тратят (' + r.rnd + ')');
    note('за два года (страховка / лечение / недополучено на больничном): ' + Object.entries(r.years).map(([k, v]) => k + ' ' + Object.values(v || {}).map(y => [y.prem, y.care, y.sick].map(Math.round).join('/')).join(' ')).join(' · '));
    errorsAll.push(...errors); await ctx.close();
  }

  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} fail`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
