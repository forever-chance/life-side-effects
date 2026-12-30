// Проверки сборки 344 «Деньги: долги и богатство» (money344-data.js, money344.js).
//   node tools/verify344_money.js            — с индексом цен 294
//   INF=off node tools/verify344_money.js    — без индекса
//   BASE=1 — index.html без money344*.js: проверки нового поведения падают (так было до 344).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, документы.
//  1. Кредитная история — чистая функция по хранимым просрочкам: уровни, затухание, старое сохранение, снимок месяца.
//  2. Последствия: потребительский кредит (ставка, отказ), машина, ипотека (ставка = mortgageBuy43, отказ), аренда (залог).
//  3. Вы просите в долг: «согласится около N%» = исход (h2752), долг с графиком — debtDue40 = debts27514 = месяц.
//  4. Человек просит у вас: одна проверка с двух сторон; план возврата = «вернёт в срок около N%»; строка и monthlyBudget = месяц.
//  5. Деньги и настроение — по логарифму; налог за год в monthlyBudget в месяц перед днём рождения = прогноз.
//  6. Под webdriver без флага — ничего; месяц и отрисовка не тратят Math.random, отрисовка не пишет; NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="money344(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 344, gender = 'f', flag = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  if (flag) await ctx.addInitScript(() => { window.__money344On = 1; });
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
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = 70; } return p; };
    window.__adult = (age = 36) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__kid = (age = 12) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 70, 38, 'f'), F = __person('Отец', 70, 40, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      s.background = 'high';
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    window.__child = (age = 10, g = 'f') => { const p = __person('Ребенок', 60, age, g); try { familySchoolState(); childState55(p); } catch (e) {} p.inner.trust = 60; p.inner.strain = 10; return p; };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 3; P.cohabit = false; P.inner.trust = o.trust ?? 75; P.inner.strain = o.strain ?? 10; P.inner.affection = 75; return P; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__strip = g => g && { t: g.t, x: g.x, o: g.o.map(z => ({ label: z.label, hint: z.hint, disabled: z.disabled })) };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    if (typeof gate276 === 'function') { window.__gate0 = gate276; gate276 = () => true; }
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без money344*.js' : 'код: money344*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const prev = order.includes('practice343.js') ? order.lastIndexOf('practice343.js') : order.indexOf('mirror342.js');
      const d = order.indexOf('money344-data.js'), j = order.indexOf('money344.js'), k = order.indexOf('forks306.js'), f90 = order.indexOf('fixes27590.js');
      check(!BASE && d === prev + 1 && j === d + 1 && j < f90 && ORD.tail(order, j, k), '0. money344-data.js и money344.js — сразу после mirror342 (practice343), перед fixes27590.js и forks306.js', order.slice(Math.max(0, prev - 1), j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(!BASE && ['money344.js', 'money344-data.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту, одной строкой');
      const cache = +((D('offline-worker.js').match(/life-offline-317\.(\d+)/) || [])[1] || 0), dv = +((INDEX0.match(/director277-data\.js\?v=317\.(\d+)/) || [])[1] || 0);
      check(!BASE && cache >= 103 && dv >= 103, '0. кэш и director277-data.js ?v — 317.103 или новее', [cache, dv]);
      const dd = D('director277-data.js');
      check(!BASE && /noticeClass277\.loan344='ordinary'/.test(dd) && /freqTable277\.money344=\{tempo:true,quiet:true\}/.test(dd) && /\['answer',\{re:\/\^\(Заём\|Не одолжит/.test(dd) && /Кредитная история \(испорчена\|выправилась\|выправляется\)/.test(dd) && /Долг списан/.test(dd), '0. director277-data.js: пункт, частота, записи');
      check(!BASE && /money344: 344/.test(D('tools/order_check.js')), '0. order_check.js: LATE.money344');
      const ta = D('tools/text_audit.py');
      check(!BASE && ['LIVE_DATA', 'MARKUP_FILES'].every(n => new RegExp(n + " = \\{[^}]*'money344-data\\.js'").test(ta)), '0. money344-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('money344.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!BASE && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && /delete F\.money344/.test(src), '0. без Math.random и lookbehind; продолжение 274 снимает s.money344');
      check(!BASE && /money344/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-344.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/money/plan-344.md')), '0. CLAUDE.md, CHANGES-344.txt, plan-344.md');
      const tab = BASE ? {} : (() => { try { return new Function(D('money344-data.js') + ';return money344Country;')(); } catch (e) { return {}; } })();
      const ALL = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
      check(!BASE && ALL.every(cc => tab[cc] && (cc === 'pe' ? tab[cc].rent === 0.5 : [0, 1].includes(tab[cc].rent)) && tab[cc].prem > 0 && /^[ABC]$/.test(tab[cc].c) && tab[cc].src), '0. money344Country — все готовые страны с rent, prem, c, src');
      let audit = '';
      try { audit = require('child_process').execFileSync('python3', [path.join(ROOT, 'tools/text_audit.py')], { encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || ''); }
      check(!/money344-data\.js/.test(audit), '0. text_audit: в money344-data.js замечаний нет', audit.split('\n').filter(l => /money344/.test(l)));
    }

    // ---------- 1–5. Взрослый герой ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, async () => {
        if (typeof credit344 !== 'function') return { none: true };
        __adult(34);
        const out = {};
        month344(); // снимок
        const T = s.clock.ticks;
        // 1. Уровни.
        out.l0 = credit344('de').level;
        s.debts.push({ id: 'b-old', type: 'bank', country: 'de', balance: 0, principal: 1000, paid: 1000, rate: .07, payment: 90, term: 12, missed: 0, started: T - 20 });
        out.l1 = credit344('de').level;
        const st = st344();
        st.late.push({ t: T, k: 'bank', cc: 'de' });
        out.l2 = credit344('de').level;
        st.late.push({ t: T, k: 'bank', cc: 'de' }, { t: T - 1, k: 'bank', cc: 'de' });
        const c3 = credit344('de'); out.l3 = c3.level; out.heal = c3.heal; out.T = T;
        out.esl = credit344('es').level; // другая страна — своей истории нет
        // затухание: через 4 года
        s.clock.ticks = T + 48; out.l4 = credit344('de').level; s.clock.ticks = T;
        // счета: неоплаченный бытовой счёт — событие с датой
        s.debts.push({ id: 'bill-x', type: 'bill32', billKind32: 'basics', creditor32: 'Бытовые счета · de', country: 'de', balance: 0, principal: 50, paid: 50, rate: 0, payment: 0, missed: 1, started: T - 2, due: T - 2, history32: [{ tick: T - 2, due: 100, paid: 50, added: 50 }] });
        out.billEv = events344('de').filter(e => e.k === 'bill').length;
        // 1б. старое сохранение: пропуски по кредиту в d.missed — до снимка считаются датой за год, снимок пишет их в журнал
        st.late = []; s.debts = s.debts.filter(d => d.id !== 'bill-x');
        s.debts.push({ id: 'b-miss', type: 'bank', country: 'de', balance: 500, principal: 1000, paid: 500, rate: .07, payment: 90, term: 12, missed: 4, started: T - 30 });
        delete s.money344;
        const before = credit344('de');
        month344();
        const after = credit344('de');
        out.dbg = JSON.stringify(s.money344.late); out.old = { b: before.level, bp: before.pts, a: after.level, ap: after.pts, j: s.money344.late.filter(e => e.old).length };
        s.debts = s.debts.filter(d => d.id !== 'b-miss'); s.money344.late = [];
        return out;
      });
      if (r.error || r.none) check(false, '1. сценарий', r);
      else {
        check(r.l0 === 'none' && r.l1 === 'good', '1. нет кредитов — «пока нет», закрытый без просрочек — «хорошая»', [r.l0, r.l1]);
        check(r.l2 === 'some' && r.l3 === 'bad' && r.heal > r.T, '1. одна просрочка — «были просрочки», три свежих — «плохая», «выправится» — дата в будущем', [r.l2, r.l3, r.heal, r.T]);
        check(r.l4 !== 'bad' && r.esl === 'none', '1. через 4 года вес просрочек ушёл; в другой стране своей истории нет', [r.l4, r.esl]);
        check(r.billEv === 1, '1. неоплаченный счёт — просрочка с датой (history32 added)', r.billEv);
        if (r.old.ap !== r.old.bp) console.log(r.dbg); check(r.old.b === r.old.a && Math.abs(r.old.bp - r.old.ap) < 1e-6 && r.old.j === 4 && r.old.b !== 'good', '1. старое сохранение: пропуски d.missed учитываются и до снимка, снимок пишет их в журнал — уровень тот же', r.old);
      }
      // 2. Последствия
      const r2 = await ev(pg, async () => {
        const T = s.clock.ticks, st = st344(), out = {};
        s.debts = s.debts.filter(d => d.type !== 'bank'); st.late = [];
        s.job.salary = Math.round(c().wage * 3); s.cash = c().cost * 3;
        const menu = () => __cap(() => bankMenu());
        const m0 = menu(); out.r0 = m0 && m0.o[0].hint;
        st.late.push({ t: T, k: 'bank', cc: 'de' });
        out.lv1 = credit344('de').level;
        const m1 = menu(); out.r1 = m1 && m1.o[0].hint;
        out.add = bankAdd344('de');
        out.car0 = vehicleRate56();
        st.late.push({ t: T, k: 'bank', cc: 'de' }, { t: T, k: 'bank', cc: 'de' });
        out.lv2 = credit344('de').level;
        out.can = canBank(1000, .1, 12);
        const d0 = await (async () => { const m = __cap(() => bankDetails(1000, .1, 12)); return m && m.x; })();
        out.det = d0;
        // ипотека: ставка «были просрочки» и отказ «плохая»
        st.late = [{ t: T, k: 'bank', cc: 'de' }];
        const q = { id: 'L1', kind: 'flat', country: 'de', city: residenceCity(), area: s.housing.area, purchase: c().cost * 3, rent: c().cost / 12 * .3, status: 'available', expires: T + 5 };
        const base = mortgageRates43.de;
        try { housingState41().used = housingState41().used || []; } catch (e) {}
        const x1 = mortgageQuote43(q, .2, 20, false); out.mr = x1 && x1.rate; out.mbase = base; out.mAfter = mortgageRates43.de;
        st.late.push({ t: T, k: 'bank', cc: 'de' }, { t: T, k: 'bank', cc: 'de' });
        const x2 = mortgageQuote43(q, .2, 20, false); out.mbad = x2 && x2.reasons.some(z => /Кредитная история/.test(z));
        // аренда: в Германии — залог на месяц больше, в Испании — нет
        const qr = { id: 'R1', kind: 'flat', country: 'de', city: residenceCity(), area: s.housing.area, rent: 900, status: 'available', expires: T + 5 };
        const h1 = houseMoveQuote41(qr); out.dep = h1.deposit; out.cr = h1.credit344;
        __money344On = 0;
        const h0 = houseMoveQuote41(qr); out.dep0 = h0.deposit;
        window.__money344On = 1;
        st.late = [];
        return out;
      });
      if (r2.error) check(false, '2. сценарий', r2);
      else {
        const rate = h => +((String(h).match(/^(\d+)%/) || [])[1] || 0);
        check(r2.lv1 === 'some' && rate(r2.r1) - rate(r2.r0) === Math.round(r2.add * 100) && r2.add > 0, '2. «были просрочки» — ставка потребительского кредита выше на надбавку страны', [r2.r0, r2.r1, r2.add]);
        check(r2.car0 > 0 && r2.lv2 === 'bad' && r2.can === false && /банк откажет/.test(r2.det || ''), '2. «плохая» — canBank ложно, в окне условий — причина', [r2.lv2, r2.can, r2.det]);
        check(r2.mr > r2.mbase && r2.mAfter === r2.mbase, '2. ипотека: ставка выше на время расчёта, таблица ставок не меняется', [r2.mr, r2.mbase, r2.mAfter]);
        check(r2.mbad === true, '2. ипотека при плохой истории — причина отказа', r2.mbad);
        check(r2.cr > 0 && Math.abs(r2.dep - r2.dep0 - 900) < 1e-6, '2. аренда в Германии при плохой истории — залог на месяц больше (houseMoveQuote41 = списание)', [r2.dep, r2.dep0, r2.cr]);
      }
      // 3. Вы просите в долг
      const r3 = await ev(pg, async () => {
        const out = {}, T = s.clock.ticks;
        const F = __person('Друг', 70, 40, 'f'); F.inner.trust = 75; F.inner.affection = 70; F.inner.strain = 5; F.privateCash = c().cost * 2;
        const list = __cap(() => askList344(), /Попросить в долг/);
        out.list = list && list.o.find(o => o.label.endsWith(F.name));
        const m = __cap(() => askMenu344(F.id), /Попросить в долг · /);
        out.opts = m && m.o.map(o => ({ label: o.label, hint: o.hint, disabled: o.disabled }));
        const A = amounts344(), a = A[1], o = agree344(F, a.amt), n = st344().ask[F.id]?.n || 0;
        out.p = o.p; out.pred = h344('ask|' + F.id + '|' + T + '|' + n) < o.p;
        const cash0 = s.cash, w0 = F.privateCash;
        // Чтобы проверить и «да», и график — если не согласится, ищем другого с тем же шансом нельзя: смотрим только равенство.
        out.res = ask344(F.id, a.amt, a.n);
        out.dc = s.cash - cash0;
        const d = s.debts.find(d => d.sched344 && d.personId === F.id);
        out.hasDebt = !!d;
        if (d) {
          out.due1 = debtDue40(d);
          s.clock.ticks = T + 1; out.dueNext = debtDue40(d); s.clock.ticks = T;
          const q = debts27514(3).find(q => q.d === d); out.pays = q && q.pays;
          out.pay = d.sched344.pay;
          const bal0 = d.balance;
          __close(); s.clock.running = false;
          advanceMonth(); __close();
          out.paid = bal0 - d.balance;
        } else { out.pause = st344().ask[F.id]?.until; }
        out.rec = s.log.slice(0, 6).map(e => e.title).find(t => /^(Заём|Не одолжит) · /.test(t)) || null;
        return out;
      });
      if (r3.error) check(false, '3. сценарий', r3);
      else {
        check(r3.list && !r3.list.disabled && /согласится около \d+%/.test(r3.list.hint), '3. в списке — человек с «согласится около N%»', r3.list);
        check(r3.opts && r3.opts.filter(o => /^Попросить .+ на \d+ мес\.$/.test(o.label)).length === 3 && r3.opts.some(o => new RegExp('согласится около ' + Math.round(r3.p * 100) + '%').test(o.hint)), '3. три суммы, шанс на кнопке = agree344', r3.opts);
        check(r3.res === r3.pred, '3. исход = бросок h2752 против числа на кнопке', [r3.res, r3.pred, r3.p]);
        if (r3.res) {
          check(r3.hasDebt && r3.due1 === 0 && Math.abs(r3.dueNext - r3.pay) < 1e-6 && Math.abs(r3.pays[0] - r3.pay) < 1e-6 && Math.abs(r3.pays[1] - r3.pay) < 1e-6, '3. долг с графиком: debtDue40 и debts27514 — платёж каждый месяц', [r3.due1, r3.dueNext, r3.pays, r3.pay]);
          check(Math.abs(r3.paid - r3.pay) < 1e-6, '3. месяц списал ровно платёж графика', [r3.paid, r3.pay]);
        } else check(r3.pause > 0, '3. отказ — пауза для этого человека', r3.pause);
        check(!!r3.rec, '3. запись о займе или отказе', r3.rec);
      }
      // 4. Человек просит у вас
      const r4 = await ev(pg, async () => {
        const out = {}, T = s.clock.ticks;
        const P = __person('Друг', 70, 38, 'm'); P.inner.trust = 70; P.privateCash = 0;
        s.cash = c().cost * 2;
        // одна проверка с двух сторон
        P.inner.trust = 30; out.w1 = loanWhy344('player', P, 100); out.w2 = loanWhy344(P, 'player', 100); P.inner.trust = 70;
        out.w3 = loanWhy344(P, 'player', 100); out.w4 = loanWhy344('player', P, 100);
        out.cand = askCands344().some(p => p.id === P.id);
        const st = st344();
        const amt = askAmt344(P);
        st.req = { id: 'req344-test', pid: P.id, amt, n: 6, t: T, until: T + 2, st: 'open' };
        out.item = decisionItems24().some(i => i.ref?.kind === 'loan344');
        const m = __cap(() => lendMenu344('req344-test'));
        lendMenu344('req344-test'); out.dump = document.querySelector('#modal')?.innerText || ''; __close();
        out.opts = m && m.o.map(o => ({ label: o.label, hint: o.hint, disabled: o.disabled }));
        const PF = planFor344(P, 'req344-test', amt, 6);
        out.R = PF.show; out.pf = PF;
        lend344('req344-test', 'full');
        const l = st.lent.find(l => l.pid === P.id);
        out.plan = l && l.plan; out.allOnes = l && l.plan.slice(0, 6) === '111111'; out.pred = PF.show > 0 && h344('rp|req344-test') < PF.R; out.same = l && l.plan === PF.plan && l.R === PF.show;
        // строка «Возвращает долг» на месяц вперёд и monthlyBudget = то, что придёт
        const line = at27514(1, () => (lines27514().inc || []).find(x => x.id === 'lent344' && x.lid === l.id));
        out.line = line && line.v; out.mb = monthlyBudget().lent344;
        out.exp = l.hold; out.hold = l.hold; out.want = l.want;
        const cash0 = s.cash; const got0 = l.got;
        s.debts = s.debts.filter(d => !d.sched344);
        // лишнее в месяце убираем: проверяем только приход по плану
        lentMonth344.call(null); // тот же тик — ничего
        s.clock.ticks = T + 1; st.lm = -1; lentMonth344(); out.got = l.got - got0; out.dc = s.cash - cash0; s.clock.ticks = T;
        out.offset = !(lifestyleBase282.lines27514().inc || []).some(x => x.id === 'lent344');
        out.item2 = decisionItems24().some(i => i.ref?.kind === 'loan344');
        return out;
      });
      if (process.env.DUMP) console.log(r4.dump);
      if (r4.error) check(false, '4. сценарий', r4);
      else {
        check(r4.w1 === r4.w2 && /доверия/.test(r4.w1) && /нет такой суммы/.test(r4.w3) && r4.w4 === '', '4. одна проверка: доверие одинаково держит обе стороны, деньги — у того, кто даёт', [r4.w1, r4.w2, r4.w3, r4.w4]);
        check(r4.cand === true && r4.item === true && !r4.item2, '4. просит тот, кому не хватает, — пункт «Ожидают ответа», после ответа уходит', [r4.cand, r4.item, r4.item2]);
        check(r4.opts && r4.opts.length >= 4 && (r4.R > 0 ? new RegExp('вернёт в срок около ' + Math.round(r4.R * 100) + '%').test(r4.opts[0].hint) : /вряд ли/.test(r4.opts[0].hint)), '4. окно: одолжить, половину, подарить, отказать; «вернёт в срок около N%»', r4.opts);
        check(r4.allOnes === r4.pred && r4.same, '4. план возврата (готовность h2752 и модель кошелька) = «вернёт в срок» на кнопке', [r4.plan, r4.R, r4.pred, r4.same]);
        check(r4.offset && r4.hold > 0 && r4.hold <= r4.want + 1e-9, '4. платёж ближайшего месяца отложен из кошелька (min(план, кошелёк)); образ жизни 282 возврат не тратит', [r4.offset, r4.hold, r4.want]);
        check(Math.abs((r4.line || 0) - r4.exp) < 1e-6 && Math.abs((r4.mb || 0) - r4.exp) < 1e-6 && Math.abs(r4.dc - r4.exp) < 1e-6, '4. строка «Возвращает долг» = monthlyBudget = приход месяца', [r4.line, r4.mb, r4.dc, r4.exp]);
      }
      // 5. Настроение и налог
      const r5 = await ev(pg, async () => {
        const out = {}, need = needHero344();
        const v = []; for (const m of [0, 3, 12, 48]) { s.cash = need * 10 * 0 + (lines27514().out || []).filter(l => !/^lifestyle/.test(l.id)).reduce((n, l) => n + l.v, 0) * m; moodMemo344 = null; v.push(moodMoney344().parts.cush); }
        out.v = v;
        moodMemo344 = null; const mb = moodBase27545(); __money344On = 0; const mb0 = moodBase27545(); window.__money344On = 1; moodMemo344 = null;
        out.dm = mb - mb0; out.mv = moodMoney344().v;
        // налог: месяц перед днём рождения
        const m0 = s.clock.month; s.clock.month = (s.birthMonth + 11) % 12;
        const t = tax266(); const bz = t.business; t.business += c().wage * 2;
        const f = forecast27514(1)[0]; taxMemo344 = null; const b = monthlyBudget();
        out.tax = f.tax; out.btax = b.tax344;
        t.business = bz; s.clock.month = m0; taxMemo344 = null;
        out.bad = __bad();
        return out;
      });
      if (r5.error) check(false, '5. сценарий', r5);
      else {
        const d = r5.v.slice(1).map((x, i) => x - r5.v[i]);
        check(d.every(x => x > 0) && d[2] / 36 < d[0] / 3, '5. запас радует по логарифму: растёт, каждый месяц запаса весит меньше', r5.v);
        check(Math.abs(r5.dm - r5.mv) < 1e-6, '5. база настроения 275.45 = прежняя + деньги', [r5.dm, r5.mv]);
        check(r5.tax > 0 && Math.abs(r5.tax - r5.btax) < 1e-6, '5. налог за год — в monthlyBudget месяца перед днём рождения, как в прогнозе', [r5.tax, r5.btax]);
        check(!r5.bad.length, '5. NaN нет', r5.bad);
      }
      // 6. Месяц и отрисовка
      const r6 = await ev(pg, async () => {
        const out = {};
        let stop = __rand(); credit344('de'); moodMemo344 = null; moodMoney344(); lentDue344(); out.pure = stop();
        render(); const a = SNAP(); render(); creditMenu344(); out.dump = document.querySelector('#modal')?.innerText || ''; __close(); const b = SNAP(); out.same = a === b; if (a !== b) { const A = JSON.parse(a), B = JSON.parse(b); out.diff = Object.keys(B).filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k])); out.l = [JSON.stringify(A.log[0]).slice(0,200), JSON.stringify(B.log[0]).slice(0,200), JSON.stringify(A.ui05).slice(0,300), JSON.stringify(B.ui05).slice(0,300)]; }
        stop = __rand(); st344().mt = -1; month344(); out.month = stop();
        __money344On = 0; out.off = { lv: level344('de'), item: decisionItems24().some(i => i.ref?.kind === 'loan344'), mood: moodBase27545() };
        window.__money344On = 1; moodMemo344 = null; out.on = moodBase27545();
        return out;
      });
      if (r6.error) check(false, '6. сценарий', r6);
      else {
        check(r6.pure === 0 && r6.month === 0, '6. расчёты и месяц не тратят Math.random', [r6.pure, r6.month]);
        if (process.env.DUMP) console.log(r6.dump);
        check(r6.same, '6. отрисовка и окно не пишут', [r6.diff, r6.l]);
        check(r6.off.lv === 'none' && !r6.off.item, '6. под webdriver без флага — ничего', r6.off);
      }
      // 9. Прогноз = факт: возврат долга вам при пределе образа жизни 282 (проба 5 проверки).
      const r9 = await ev(pg, async () => {
        try { thought277.auto.base = 0; } catch (e) {}
        const out = {}, T = s.clock.ticks, st = st344();
        st.lent = []; st.req = null; st.lm = -1;
        const P = __person('Друг', 70, 33, 'm'); P.inner.trust = 70; P.privateCash = c().cost * 5;
        const amt = nice344(c().cost / 12 * 3);
        const l = { id: 'L9', pid: P.id, cc: s.country, amt, n: 3, pay: amt / 3, t0: T - 1, plan: '111', R: .9, st: 'open', late: 0, got: 0, hold: 0, holdT: -1 };
        st.lent.push(l); hold344(l, T + 1);
        const tryCash = x => { s.cash = x; const f = forecast27514(1)[0]; return { shift: f.shift282 || 0, A: f.lifestyle282 || 0 }; };
        let pick = null;
        for (let k = 0; k <= 40; k++) { const x = c().cost / 12 * k * .25; const f = tryCash(x); if (f.A > 0 && f.shift > 0 && f.shift < f.A) { pick = x; break; } }
        if (pick == null) pick = 0;
        s.cash = pick; out.pick = pick;
        const snap = JSON.stringify(s);
        const runOne = withLoan => {
          s = JSON.parse(snap); if (!withLoan) s.money344.lent = [];
          moodMemo344 = null; taxMemo344 = null;
          const f = forecast27514(1)[0], mb = monthlyBudget();
          Math.random = seeded269(777);
          if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
          advanceMonth();
          const L = s.money344.lent[0];
          return { fc: Math.round(f.cash), fact: Math.round(s.cash), lent: Math.round(mb.lent344 || 0), dbg: L && [L.got, L.holdT, L.hold, s.clock.ticks, s.money344.lm, L.st], ls: [s.lifestyle282?.paid, s.lifestyle282?.amt], A: f.lifestyle282, sh: f.shift282 };
        };
        out.withLoan = runOne(true); out.noLoan = runOne(false);
        return out;
      });
      if (process.env.DUMP) console.log(JSON.stringify(r9));
      if (r9.error) check(false, '9. сценарий', r9);
      else check(Math.abs(r9.withLoan.fc - r9.withLoan.fact) <= 1 && r9.withLoan.lent > 0 && Math.abs(r9.noLoan.fc - r9.noLoan.fact) <= 1, '9. прогноз = факт и с возвратом долга при пределе образа жизни 282', r9);
      check(!errors.length, '1–6. ошибок страницы нет', errors.slice(0, 3));
      // 7. Три года займов: просьбы приходят, платежи — только из кошельков (денег из ниоткуда нет), ошибок и NaN нет.
      const r7 = await ev(pg, async () => {
        money344Cfg.loan.ask.month = .5; money344Cfg.loan.ask.gap = 6; money344Cfg.loan.ask.again = 12;
        const F3 = []; for (let i = 0; i < 3; i++) { const p = __person('Друг', 70, 30 + i, i % 2 ? 'm' : 'f'); p.inner.trust = 75; p.privateCash = 0; if (i === 0 && p.agency55) p.agency55.job = null; F3.push(p); }
        s.cash = c().cost * 4;
        let tally = 0; const H = hold344; const L0 = st344().lent.map(l => [l, l.got, l.hold || 0]);
        hold344 = function (l, tick) { const p = person344(l.pid), w0 = p ? p.privateCash : 0; const out = H(l, tick); if (p) tally += (w0 - p.privateCash) * fx344(p.country, l.cc); return out; };
        const seen = { req: 0, lend: 0 }, errs = [];
        for (let i = 0; i < 36 && !s.dead; i++) {
          try {
            for (const p of F3) { p.inner.trust = Math.max(p.inner.trust, 60); if (!st344().lent.some(l => l.pid === p.id && l.st === 'open')) p.privateCash = Math.min(p.privateCash, needOf344(p) * .5 / fx344(p.country)); } s.cash = Math.max(s.cash, c().cost * 2);
            if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.illness = null;
            advanceMonth();
            const q = reqOpen344();
            if (q) { seen.req++; if (lend344(q.id, i % 2 ? 'full' : 'half')) seen.lend++; }
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
            s.pending = []; if ($('#modal').open) closeModal();
          } catch (e) { errs.push(String(e && e.message || e)); }
        }
        hold344 = H;
        const L = st344().lent, base = new Map(L0.map(([l, g, h]) => [l, g + h])), got = L.reduce((n, l) => n + l.got, 0), hold = L.reduce((n, l) => n + (l.hold || 0), 0) - L.reduce((n, l) => n + (base.get(l) || 0), 0);
        const lent = L.map(l => ({ st: l.st, plan: l.plan, got: Math.round(l.got), amt: Math.round(l.amt) }));
        return { seen, errs: errs.slice(0, 3), bad: __bad(), lent, tally, got, hold, recs: s.log.filter(e => /^(Дали в долг|Задерживает возврат|Долг вернули|Долг не вернули) · /.test(e.title)).length };
      });
      if (r7.error) check(false, '7. сценарий', r7);
      else {
        check(r7.seen.req >= 2 && r7.seen.lend >= 1 && r7.recs >= 2, '7. за три года просьбы приходят, записи пишутся', [r7.seen, r7.recs]);
        check(Math.abs(r7.tally - r7.got - r7.hold) < 1 && r7.lent.every(l => l.got <= l.amt + 1) && r7.lent.every(l => l.st !== 'done' || Math.abs(l.got - l.amt) <= 1), '7. всё, что пришло, взято из кошельков (отложено = получено + ждёт), денег из ниоткуда нет', [r7.tally, r7.got, r7.hold, r7.lent]);
        check(!r7.errs.length && !r7.bad.length, '7. ошибок и NaN нет', [r7.errs, r7.bad]);
      }
      // 8. Находки проверки 344: каждое — с флагом.
      const r8 = await ev(pg, async () => {
        const out = {}, T = s.clock.ticks, st = st344();
        st.late = []; s.debts = s.debts.filter(d => d.type !== 'bank' && !d.sched344);
        // а) налог года и возвраты — не для банка (quiet282)
        const m0 = s.clock.month; s.clock.month = (s.birthMonth + 11) % 12;
        const tx = tax266(), bz = tx.business; tx.business += c().wage * 2; taxMemo344 = null;
        out.taxOn = monthlyBudget().tax344 || 0;
        quiet282++; try { const b = monthlyBudget(); out.taxQuiet = b.tax344 || 0; out.lentQuiet = b.lent344 || 0; } finally { quiet282--; }
        tx.business = bz; s.clock.month = m0; taxMemo344 = null;
        // б) ипотека: надбавка один раз — карточка = оформление
        st.late.push({ t: T, k: 'bank', cc: 'de' });
        const q = { id: 'L8', kind: 'flat', country: 'de', city: residenceCity(), area: s.housing.area, purchase: c().cost * 1.2, rent: c().cost / 40, status: 'available', expires: T + 5 };
        s.job.salary = Math.round(c().wage * 6); s.cash = c().cost * 3;
        const one = mortgageQuote43(q), best = mortgageBest2759(q), two = mortgageQuote43(q, best ? best.down : .2, best ? best.years : 20, best ? best.live : true);
        out.mort = [one && one.rate, best ? best.x.rate : two && two.rate, two && two.rate, mortgageRates43.de];
        st.late = [];
        // в) родители: живёт отдельно — можно; живёте у неё — «деньги общие»
        const M = __person('Мать', 80, 62, 'f'); M.inner.trust = 85; M.privateCash = c().cost * 3;
        out.momApart = loanWhy344(M, 'player', 100);
        const h0 = { ...s.housing }; Object.assign(s.housing, { mode: 'parents', occupant: M.id, active: true });
        out.momHome = loanWhy344(M, 'player', 100); Object.assign(s.housing, h0); for (const k of Object.keys(s.housing)) if (!(k in h0)) delete s.housing[k];
        // г) рассрочка по решению — не просрочка
        const lv0 = credit344('de').level;
        s.debts.push({ id: 'b331', type: 'bill32', billKind32: 'disaster331', creditor32: 'Ремонт', country: 'de', balance: 500, principal: 500, paid: 0, rate: 0, payment: 0, missed: 0, started: T, due: T, history32: [{ tick: T, due: 500, paid: 0, added: 500 }], repayment35: { status: 'active', monthly: 50, remaining: 500, next: T + 1, history: [], missed: 0 } });
        out.r331 = [lv0, credit344('de').level, events344('de').length];
        s.debts = s.debts.filter(d => d.id !== 'b331');
        // д) старое сохранение: давно закрытый кредит — пропуски в его сроке
        const keep = s.money344; delete s.money344;
        s.debts.push({ id: 'b-ancient', type: 'bank', country: 'de', balance: 0, principal: 1000, paid: 1000, rate: .07, payment: 45, term: 24, missed: 4, started: T - 120 });
        out.ancient = credit344('de').level;
        s.debts = s.debts.filter(d => d.id !== 'b-ancient'); s.money344 = keep;
        // е) прежнее окно аренды (moveQuote40) — та же надбавка к залогу
        st.late = [{ t: T, k: 'bank', cc: 'de' }, { t: T, k: 'bank', cc: 'de' }, { t: T, k: 'bank', cc: 'de' }];
        const mq = moveQuote40('rent', s.housing.area || 'center'); out.mq = mq.credit344 || 0;
        // ж) запись «выправляется» при выходе из плохой
        st.lv = 'bad'; st.lv96 = 'bad'; delete st.lvC96; st.cc = s.country; st.mt = -1; st.rt = {}; st.late = [{ t: T, k: 'bank', cc: 'de' }];
        // 275.96: новый уровень держится три месяца подряд — тогда запись (гистерезис, сверка №17).
        for (let i = 0; i < 3; i++) { st.mt = -1; month344(); }
        out.better = s.log.slice(0, 4).some(e => e.title === 'Кредитная история выправляется');
        st.late = [];
        // з) подсказка долга по графику
        const F = __person('Друг', 70, 40, 'm'); F.inner.trust = 90; F.privateCash = c().cost * 5;
        s.debts.push({ id: 'd-s', type: 'friend', personId: F.id, country: s.country, balance: 600, principal: 600, paid: 0, rate: 0, missed: 0, due: T + 6, started: T, sched344: { n: 6, pay: 100, next: T + 1, t0: T } });
        const qd = debts27514(6).find(x => x.d.id === 'd-s'); out.hint = qd ? debtHint27514(qd) : '';
        s.debts = s.debts.filter(d => d.id !== 'd-s');
        return out;
      });
      if (r8.error) check(false, '8. сценарий', r8);
      else {
        check(r8.taxOn > 0 && !r8.taxQuiet && !r8.lentQuiet, '8а. налог года и возвраты долга в monthlyBudget — не для банка и «по карману» (quiet282)', [r8.taxOn, r8.taxQuiet, r8.lentQuiet]);
        check(r8.mort[0] != null && Math.abs(r8.mort[0] - r8.mort[1]) < 1e-9 && Math.abs(r8.mort[0] - r8.mort[2]) < 1e-9 && r8.mort[0] > r8.mort[3], '8б. ипотека: надбавка истории один раз — карточка = вариант = оформление', r8.mort);
        check(!/Живёте вместе/.test(r8.momApart) && /Живёте вместе/.test(r8.momHome), '8в. мама, которая живёт отдельно, может дать в долг; та, у которой живёте, — «деньги общие»', [r8.momApart, r8.momHome]);
        check(r8.r331[0] === r8.r331[1] && r8.r331[2] === 0, '8г. рассрочка по решению (ремонт 331) — не просрочка', r8.r331);
        check(r8.ancient !== 'bad' && r8.ancient !== 'some', '8д. давно закрытый кредит с пропусками — не свежая плохая история', r8.ancient);
        check(r8.mq > 0, '8е. прежнее окно аренды — залог больше при плохой истории', r8.mq);
        check(r8.better, '8ж. из плохой в «были просрочки» — запись «Кредитная история выправляется»', r8.better);
        check(/^по .+\/мес\./.test(r8.hint), '8з. подсказка долга с графиком — «по N/мес.»', r8.hint);
      }
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
