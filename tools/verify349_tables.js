// Проверки сборки 349 «Таблицы стран II» (ставки кредитов 25 стран, въезд в 8 поздних стран, шаблоны поздних, правки по сверке).
// node tools/verify349_tables.js — с индексом; INF=off — без индекса; BASE=1 — index.html и правленые файлы из REF (по умолчанию origin/main) — должно упасть.
// 0. Данные: loan349 на 25 стран, у первых 14 — прежние числа; entry349 — 8 стран въезда; велосипеды, декрет, заметки, происхождения, правки по сверке,
//    ?v, кэш, offline-assets; паспорт стран --check.
// 1. Кредиты: окно «Выбрать кредит» и машина — ставка страны и года; ставка записывается в долг и не меняется ни месяцем, ни годом;
//    Турция — шаги по годам и дальше за инфляцией 294 (INF=off — последний шаг).
// 2. Въезд: матрица 25×25 меняется только в 8 столбцах (au tr za th in id eg ma); виза по прилёте — свой вид (срок 0, один въезд, своя строка);
//    запланированная поездка в Таиланд с паспортом ЕС больше не ждёт визу, выданная прежняя виза по-прежнему годится.
// 3. Велосипеды, заметки студентов, декрет учителя, происхождения — на странице.
// 4–5. По проверке xhigh: виза по прилёте от 3 мес. (поездка, сдвинутая на месяц, состоялась), кнопка «Визы и документы», окно документов словами,
//    ставка с одним знаком после запятой, Турция и Египет — не ниже инфляции года и без скачка 2025 → 2026.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'origin/main', INF = process.env.INF || '';
const CHANGED = ['index.html', 'visas86.js', 'windows273.js', 'individual.js', 'vehicles56.js', 'money344.js', 'vehicle-catalog56.js', 'pedagogy319-data.js',
  'prof321-data.js', 'fixes27581-data.js', 'romance316-data.js', 'grad322-data.js', 'trips272.js', 'fixes2737.js'];
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'); } catch (e) { return null; } };
const rd = f => BASE && CHANGED.includes(f) ? git(f) : (fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null);
const INDEX = rd('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1200) }));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const loanRateY = r => r.carY;
const pct349s = r => String(Math.round(r * 1000) / 10).replace('.', ',');
const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
const LATE = CC.slice(14), TARGETS = ['au', 'tr', 'za', 'th', 'in', 'id', 'eg', 'ma'];
const OLD_CONS = { nl: .09, rs: .14, ru: .18, us: .16, br: .2, jp: .08, fr: .08, es: .1, de: .07, uk: .11, ca: .1, kr: .09, cn: .1, mx: .19 };
const OLD_CAR = { nl: .09, rs: .14, ru: .18, us: .12, br: .2, jp: .07, fr: .08, es: .1, de: .07, uk: .1, ca: .09, kr: .09, cn: .09, mx: .18 };

function data() {
  const vm = require('vm'), c = vm.createContext({});
  const src = rd('fixes349-data.js');
  if (!src || BASE) return null;
  vm.runInContext(src + ';this.L=loan349;this.E=entry349;this.R=rights349;this.O=origins349;this.T=T349;', c);
  for (const [f, tail] of [['pedagogy319-data.js', 'this.D=decree319;'], ['fixes27581-data.js', 'this.A=alim27581;'], ['romance316-data.js', 'this.W=romance316Country;'],
    ['grad322-data.js', 'this.G=graduate322;this.GN=graduate322None;'], ['prof321-data.js', 'this.S=service321;']])
    vm.runInContext(rd(f) + ';' + tail, c);
  return c;
}

async function page(browser, { country = 'tr', seed = 349, bg = 'mid', age = '25' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, INF);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : (BASE && CHANGED.includes(rel) ? (git(rel) ?? '') : fs.readFileSync(f));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([country, age, bg]) => {
    try { localStorage.clear(); } catch (e) {}
    const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
    set('country', country); set('startAge', age); set('gender', 'f'); set('background', bg); set('familyOrigin17', 'local');
  }, [country, age, bg]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: index.html и правленые файлы из ' + REF : 'код: 349') + (INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Данные ----------
  const c = data();
  if (!c) check(false, '0. fixes349-data.js есть и читается');
  else {
    check(CC.every(cc => c.L[cc] && /^[ABC]$/.test(c.L[cc].c) && c.L[cc].src) && Object.keys(c.L).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */, '0. loan349: 25 стран, у каждой уверенность и откуда');
    check(CC.slice(0, 14).every(cc => c.L[cc].cons === OLD_CONS[cc] && c.L[cc].car === OLD_CAR[cc]), '0. loan349: у первых 14 — прежние числа игры (кредит и машина)');
    const num = v => Array.isArray(v) ? v.every(([y, x]) => y >= 1990 && x > .03 && x < 1.2 /* 376: ar — номинальные ставки при инфляции 134–220% (2023: .95) */) : v > .03 && v < .4;
    check(LATE.every(cc => num(c.L[cc].cons) && num(c.L[cc].car)), '0. loan349: у поздних — свои ставки (не 12% на всех)', LATE.map(cc => cc + ':' + JSON.stringify(c.L[cc].cons)));
    check(['tr', 'eg'].every(cc => Array.isArray(c.L[cc].cons) && Array.isArray(c.L[cc].car) && c.L[cc].follow), '0. loan349: Турция и Египет — шаги по годам и дальше за инфляцией');
    check(TARGETS.every(t => c.E[t] && Array.isArray(c.E[t].rules) && /^(visa|evisa|voa|eta|free)$/.test(c.E[t].def) && c.E[t].src && c.E[t].c) && Object.keys(c.E).length === 8, '0. entry349: 8 стран въезда, правила, вид по умолчанию, откуда');
    check(Object.values(c.E).some(t => t.rules.some(r => r[0] === 'voa') || t.def === 'voa') && Object.values(c.E).some(t => t.rules.some(r => r[0] === 'evisa') || t.def === 'evisa'), '0. entry349: виза по прилёте и электронная виза различаются');
    check(LATE.every(cc => c.R[cc] && !/в игре|игров|модел/i.test(c.R[cc])) && Object.values(c.R).every(t => !/в игре|игров|модел/i.test(t)), '0. заметки о подработке студентов: свои у поздних, без «в игре» и «игрового»');
    check(LATE.every(cc => c.O[cc] && c.O[cc].length === 3 && new Set(c.O[cc]).size === 3), '0. происхождения поздних: основное и два других, без повторов');
    check(['th', 'id', 'eg', 'ma'].every(cc => c.D[cc] && c.D[cc][2] !== 'Н') && c.D.eg[0] === 4, '0. decree319: th id eg ma — свои строки (уверенность С), Египет — 4 месяца', { th: c.D.th, eg: c.D.eg });
    check(c.A.kr.m === .8 && c.A.de.m === .8 && c.A.de.c === 'B' && eq(c.A.de.k, [.13, .24, .33]) && eq(c.A.no.k, [.11, .2, .25]), '0. алименты: kr.m .8, de.m .8 (B), k прежние; Норвегия 275.94 цела');
    check(eq(c.W.ca.wed, [32, 30.5]) && eq(c.W.au.wed, [31.5, 30]) && eq(c.W.de.wed, [35, 32.8]), '0. возраст первого брака: ca [32; 30,5], au [31,5; 30]; правки 275.94 целы', { ca: c.W.ca.wed, au: c.W.au.wed });
    check(c.G.uk.c === 'A' && c.G.pl.c === 'A' && c.GN.ru[0] === 'B' && c.G.uk.fee === .08 && c.G.au.fee === .027, '0. виза выпускника: уверенность uk, pl — A, ru — B; сборы не тронуты');
    check(c.S.eg.profs.doctor[3] === 'Н' && c.S.eg.profs.doctor[0] === 24, '0. служба: Египет — уверенность Н, срок прежний');
  }
  const idx = INDEX || '';
  check(/fixes349-data\.js\?v=(349|3[5-9]\d)[^]*fixes349\.js\?v=349[^]*fixes27590-data\.js/.test(idx) && /prof346\.js[^]*fixes349-data\.js/.test(idx), '0. index.html: fixes349 после prof346, перед fixes27590');
  check(['trips272.js', 'fixes2737.js', 'visas86.js', 'windows273.js', 'individual.js', 'vehicles56.js', 'money344.js', 'vehicle-catalog56.js', 'pedagogy319-data.js', 'prof321-data.js', 'fixes27581-data.js', 'romance316-data.js', 'grad322-data.js']
    .every(f => new RegExp(f.replace(/\./g, '\\.') + '\\?v=(349|27[5-9]\\d\\d|3[5-9]\\d|[4-9]\\d\\d)"' /* 275.97: позже — ?v сборки сверки; 357: и сборок 35x */).test(idx)), '0. index.html: ?v=349 у правленых файлов');
  const oa = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
  check(!BASE && /"fixes349-data\.js"/.test(oa) && /"fixes349\.js"/.test(oa) && !/\n$/.test(oa) && /life-offline-317\.(109|1[1-9]\d|[2-9]\d\d)'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. offline-assets.json одной строкой, кэш 317.109');
  if (!BASE) {
    let ok = true, out = '';
    try { out = cp.execSync('node tools/country_passport.js --check --strict', { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }).toString(); } catch (e) { ok = false; out = String(e.stdout || e.message).split('\n').filter(l => /ДЫРА (it|au|tr|za|th|no|in|id|eg|ma|pl) /.test(l)).slice(0, 12).join('; '); }
    const late = out.split('\n').filter(l => /ДЫРА (it|au|tr|za|th|no|in|id|eg|ma|pl) /.test(l));
    check(ok || !late.length, '0. паспорт стран --check --strict: у поздних дыр нет', late.slice(0, 10).join('; ') || out.slice(0, 400));
  }

  const browser = await chromium.launch();
  try {
    // ---------- 1. Кредиты ----------
    const { pg, ctx, errors } = await page(browser, { country: 'tr' });
    const r = await ev(pg, () => {
      const out = { year: s.year };
      const grab = fn => { const old = show; let got = null; show = function (t, text, opts) { got = { t, text, opts: (opts || []).map(o => ({ label: o.label, hint: o.hint, disabled: !!o.disabled })) }; }; try { fn(); } finally { show = old; } return got; };
      out.has = typeof loanRate349 === 'function';
      if (!out.has) return out;
      out.cons = loanRate349('tr', 'cons'); out.car = loanRate349('tr', 'car'); out.carY = loanRate349('tr', 'car', s.year); out.consY = loanRate349('tr', 'cons', s.year);
      const m = grab(() => bankMenu());
      out.bankHint = m && m.opts[0] && m.opts[0].hint;
      out.vr = vehicleRate56();
      out.steps = { y2021: loanRate349('tr', 'cons', 2021), y2024: loanRate349('tr', 'cons', 2024), y2025: loanRate349('tr', 'cons', 2025), y2026: loanRate349('tr', 'cons', 2026),
        y2045: loanRate349('tr', 'cons', 2045), y2070: loanRate349('tr', 'cons', 2070), car2045: loanRate349('tr', 'car', 2045), eg2045: loanRate349('eg', 'cons', 2045) };
      out.early = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx'].map(cc => [loanRate349(cc, 'cons', 2040), loanRate349(cc, 'car', 2040)]);
      out.bankRates = Object.keys(bankRates344).length;
      // Кредит: ставка в долге — та, что на кнопке; идущий кредит месяцем и годом не меняется.
      s.cash = 1e7; s.job = s.job || null;
      const amount = Math.round(c().cost * .1), rate = out.cons;
      s.debts.push({ id: 'debt-349a', type: 'bank', country: s.country, balance: amount, principal: amount, rate, payment: installment(amount, rate, 12), term: 12, paid: 0, missed: 0, started: s.clock.ticks });
      s.debts.push({ id: 'debt-349old', type: 'bank', country: s.country, balance: amount, principal: amount, rate: .12, payment: installment(amount, .12, 24), term: 24, paid: 0, missed: 0, started: s.clock.ticks - 6 });
      const p0 = s.debts.find(d => d.id === 'debt-349old').payment;
      out.errs = [];
      for (let i = 0; i < 14; i++) { try { advanceMonth(); } catch (e) { out.errs.push(String(e.message)); } s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; }
      const a = s.debts.find(d => d.id === 'debt-349a'), o = s.debts.find(d => d.id === 'debt-349old');
      out.kept = { a: a ? a.rate : 'paid', o: o ? o.rate : 'paid', op: o ? o.payment === p0 : 'paid', year: s.year };
      return out;
    });
    if (r.error) check(false, '1. сценарий кредитов', r.error);
    else if (!r.has) check(false, '1. loanRate349 есть на странице');
    else {
      check(r.bankHint && r.bankHint.startsWith(pct349s(r.cons) + '%') && r.cons === r.consY && r.cons !== .12, '1. «Выбрать кредит» в Турции — ставка страны и года (не прежние 12%)', { hint: r.bankHint, cons: r.cons, year: r.year });
      check(Math.abs(r.vr - r.car) < 1e-9 && r.car === loanRateY(r) && r.car !== .12, '1. машина в кредит — ставка автокредита Турции', { vr: r.vr, car: r.car });
      check(r.steps.y2021 === .2 && r.steps.y2024 === .62 && r.steps.y2025 === .55, '1. Турция: шаги по годам 2021–2025', r.steps);
      if (INF === 'off') check(r.steps.y2045 === .55 && r.steps.y2070 === .55, '1. INF=off: после 2025 — последний шаг (цены не растут — ставка не идёт за инфляцией)', r.steps);
      else check(r.steps.y2045 < .3 && r.steps.y2045 > .05 && r.steps.y2070 <= r.steps.y2045 + .02 && r.steps.car2045 < r.steps.y2045 && r.steps.eg2045 < .25 && r.steps.y2026 <= r.steps.y2025 && r.steps.y2026 > r.steps.y2045,
        '1. с индексом: после 2025 ставка идёт за инфляцией 294 и к 2045 падает с 55% до обычной', r.steps);
      check(r.early.every((x, i) => x[0] === Object.values(OLD_CONS)[i] && x[1] === Object.values(OLD_CAR)[i]), '1. первые 14 стран: ставки прежние в любой год');
      check(r.bankRates >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */, '1. bankRates344 — 25 стран (геттеры на loan349)', r.bankRates);
      check(r.kept.a === r.cons && r.kept.o === .12 && r.kept.op === true && !r.errs.length, '1. ставка записана в долг: 14 месяцев (с переходом года) — прежняя у нового и старого кредита', { kept: r.kept, errs: r.errs });
    }

    // ---------- 2. Въезд ----------
    const v = await ev(pg, () => {
      const out = {};
      const CC = countriesOf() /* 357: реестр игры — готовые страны */;
      const T = ['au', 'tr', 'za', 'th', 'in', 'id', 'eg', 'ma'];
      const base = typeof B349 === 'object' && B349.visaRule86 ? B349.visaRule86 : visaRule86;
      const date = { year: 2030, month: 5 };
      out.diffOut = []; out.kinds = {}; out.late = {};
      for (const p of CC) for (const t of CC) {
        const a = base(p, t, 'public', date), b = visaRule86(p, t, 'public', date);
        const nw = c => !(countryRegistry356.sets.early14.has(c) || countryRegistry356.sets.late11.has(c)); /* 365: новые страны — из реестра */
        if (!T.includes(t) && !nw(t) && !nw(p) /* 360: въезд в kz и паспорт kz — правила 357 (country357.js); 365: любая новая страна */ && a !== b) out.diffOut.push(p + '→' + t);
        if (T.includes(t)) { out.kinds[b] = (out.kinds[b] || 0) + 1; out.late[p + '>' + t] = b; }
      }
      out.allVisa = T.filter(t => CC.filter(p => p !== t).every(p => visaRule86(p, t, 'public', date) === 'visa'));
      // Требование для героини с паспортом Германии, живущей в Турции.
      s.citizenships = ['de']; s.country = 'tr';
      const dep = s.clock.ticks + 3;
      const qID = visaRequirement86('player', { country: 'id', departure86: dep });
      out.id = qID && { kind: qID.kind, lead: qID.lead, fee: qID.fee };
      out.whyID = visaWhy86({ country: 'id', departure86: dep });
      out.th = visaNeeds86({ country: 'th', departure86: dep }).length;
      out.valid = visaValidity86({ country: 'id', kind: 'voa', zone: 'id' });
      out.hint = typeof docsHint273 === 'function' ? docsHint273('Вы: voa, 0 мес.') : '';
      // Прежняя выданная виза в Турцию (паспорт Индии) по-прежнему годится.
      s.citizenships = ['in']; s.country = 'de';
      out.inTr0 = visaNeeds86({ country: 'tr', departure86: dep }).map(q => q.kind);
      visaState86().documents.push({ person: 'player', name: s.name, zone: 'tr', country: 'tr', passport: 'in', kind: 'visa', id: 'old349', ready: s.clock.ticks, expires: s.clock.ticks + 12, single: false, used: false });
      out.inTr1 = visaNeeds86({ country: 'tr', departure86: dep }).length;
      return out;
    });
    if (v.error) check(false, '2. сценарий въезда', v.error);
    else {
      check(!v.diffOut.length, '2. матрица 25×25: вне 8 стран въезда ничего не изменилось', v.diffOut.slice(0, 10));
      check(!BASE && !v.allVisa.length && v.kinds.free > 40 && v.kinds.voa > 10 && v.kinds.evisa > 10 && v.kinds.eta >= 10, '2. 8 стран въезда: больше не «виза всем» — без визы, ETA, электронная виза, виза по прилёте', { allVisa: v.allVisa, kinds: v.kinds });
      const L = v.late;
      check(L['de>th'] === 'free' && L['us>in'] === 'evisa' && L['jp>in'] === 'voa' && L['us>eg'] === 'voa' && L['de>id'] === 'voa' && L['ru>au'] === 'visa' && L['us>au'] === 'eta' && L['cn>in'] === 'visa' && L['fr>ma'] === 'free',
        '2. главные пары: ЕС→Таиланд без визы, США→Индия e-Visa, Япония→Индия и ЕС→Бали по прилёте, Россия→Австралия виза, США→Австралия ETA', L);
      check(v.id && v.id.kind === 'voa' && v.id.lead === 0 && v.id.fee === 30 && v.valid >= 3, '2. виза по прилёте на Бали: оформление 0 мес., сбор 30, действует от 3 мес. (сдвиг поездки её не отменяет)', { id: v.id, valid: v.valid });
      check(v.whyID.length === 1 && /виза по прилёте/.test(v.whyID[0]) && !/undefined/.test(v.whyID[0]), '2. причина: «виза по прилёте — оформляется на границе»', v.whyID);
      check(/виза по прилёте/.test(v.hint) && !/voa/.test(v.hint), '2. подсказка кнопки документов — словами, без «voa»', v.hint);
      check(v.th === 0, '2. поездка в Таиланд с паспортом Германии: документы не нужны (прежде — виза)', v.th);
      check(eq(v.inTr0, ['visa']) && v.inTr1 === 0, '2. паспорт Индии в Турцию — виза; выданная прежде виза годится', { before: v.inTr0, after: v.inTr1 });
    }

    // ---------- 4. Проверка xhigh: поездка со сдвигом, кнопка причины, окно документов, ставка с запятой, пол инфляции ----------
    const w = await ev(pg, () => {
      const out = { errs: [] };
      s.citizenships = ['de']; s.country = 'de'; s.cash = 1e7; s.job = null;
      if (typeof residenceCity === 'function') { try { s.housing.city = s.housing.city || countries.de.city; } catch (e) {} }
      const city = typeof travelGateways113 === 'object' && travelGateways113.id ? travelGateways113.id[0] : cities.id[0];
      const dep = s.clock.ticks + 3, d = { country: 'id', city, days: 7, comfort: 'standard', departure86: dep };
      // причина в «Чтобы поехать, не хватает» — с кнопкой «Визы и документы»
      try { const why = visaWhy86(d)[0]; const f = tripFix272(why, { kind: 'draft', d }); out.fix = f ? f.label : 'нет кнопки: ' + why; } catch (e) { out.fix = 'ошибка ' + e.message; }
      // окно «Туристические документы»: слова вместо кодов, вступление по данным
      try { applyVisas86(d); } catch (e) { out.errs.push('apply ' + e.message); }
      if ($('#modal').open) closeModal();
      const old = show; let menu = null; show = function (t, text) { menu = String(text); }; try { visaMenu86(d); } finally { show = old; }
      out.menu = menu;
      out.doc = visaState86().documents.filter(q => q.country === 'id').map(q => ({ kind: q.kind, ready: q.ready - dep, expires: q.expires - dep, single: q.single }));
      // ставка с одним знаком после запятой
      out.pct = [pct349(.085), pct349(.12), pct349(.175), pct349(.1)];
      s.country = 'au';
      const grab = fn => { const o = show; let got = null; show = function (t, text, opts) { got = { text: String(text), opts: (opts || []).map(o => o.hint) }; }; try { fn(); } finally { show = o; } return got; };
      { const keep = loan349.au.cons; loan349.au.cons = .085; try { out.auBank = grab(() => bankMenu()).opts[0]; } finally { loan349.au.cons = keep; } }
      s.debts.push({ id: 'debt-349p', type: 'bank', country: 'au', balance: 100, principal: 100, rate: .085, payment: installment(100, .085, 12), term: 12, paid: 0, missed: 0, started: s.clock.ticks });

      // пол инфляции: Турция и Египет — не ниже инфляции года, переход 2025 → 2026 плавный
      out.floor = [];
      const S = { tr: ser294(state294(), 'tr'), eg: ser294(state294(), 'eg') };
      for (const cc of ['tr', 'eg']) for (let y = 2026; y <= 2080; y++) for (const k of ['cons', 'car']) {
        const r = loanRate349(cc, k, y), pi = S[cc] ? S[cc].pi[yi294(y)] / 100 : -1;
        if (state294() && !off294() && r + 1e-9 < pi) out.floor.push(cc + k + y + ': ' + r + ' < ' + pi.toFixed(3));
      }
      out.jump = ['tr', 'eg'].map(cc => [loanRate349(cc, 'cons', 2025), loanRate349(cc, 'cons', 2026), loanRate349(cc, 'car', 2025), loanRate349(cc, 'car', 2026)]);
      return out;
    });
    if (w.error) check(false, '4. сценарий проверки xhigh', w.error);
    else {
      check(w.doc.length && w.doc.every(q => q.kind === 'voa' && q.single && q.expires - q.ready >= 3), '4. виза по прилёте: один въезд, срок от 3 мес.', w.doc);
      check(/Визы и документы/.test(String(w.fix)), '4. «Чтобы поехать, не хватает»: у визы по прилёте — кнопка «Визы и документы»', w.fix);
      check(/виза по прилёте · готовность/.test(w.menu) && !/: voa · /.test(w.menu) && /Сюда: [^\n]*виза по прилёте — на границе/.test(w.menu) && !/Электронные разрешения: 1 месяц, обычные визы: 2, США: 3/.test(w.menu), '4. окно документов: «виза по прилёте» словами, вступление о сроках по данным', String(w.menu).slice(0, 600));
      check(eq(w.pct, ['8,5', '12', '17,5', '10']) && /^8,5% · платеж/.test(String(w.auBank)), '4. ставка — с одним знаком после запятой: кнопка кредита («8,5%»)', { pct: w.pct, bank: w.auBank });
      const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
      check(!BASE && (src('individual.js').match(/pct349\(/g) || []).length === 2 && /pct349\(rate\)[^`]*% годовых/.test(src('vehicles56.js')) && /pct349\(rate\)/.test(src('fixes2737.js')) && /pct349\(rate\)/.test(src('money344.js')), '4. ставка с запятой — во всех местах показа (кредит обеих веток, список долгов, машина, карточка 273.7)');
      if (INF !== 'off') check(!w.floor.length, '4. Турция и Египет: кредит не ниже инфляции года (2026–2080)', w.floor.slice(0, 8));
      check(w.jump.every(([c5, c6, a5, a6]) => INF === 'off' ? c6 === c5 && a6 === a5 : c6 < c5 && c5 - c6 <= .15 && a5 - a6 <= .15), '4. переход 2025 → 2026 плавный (не больше 15 п. п.)', w.jump);
    }

    // ---------- 5. Поездка на Бали: сдвиг на месяц после «Оформить документы» ее не отменяет (проверка xhigh, P2-1) ----------
    {
      const P5 = await page(browser, { country: 'de', seed: 3495, bg: 'high', age: '18' });
      const z = await ev(P5.pg, () => {
        const out = { errs: [] };
        s.cash = 1e7; s.job = null;
        const city = typeof travelGateways113 === 'object' && travelGateways113.id ? travelGateways113.id[0] : cities.id[0];
        const dep = s.clock.ticks + 3, d = { country: 'id', city, days: 7, comfort: 'standard', departure86: dep };
        out.needs = visaNeeds86(d).map(q => q.kind);
        try { applyVisas86(d); } catch (e) { out.errs.push('apply ' + e.message); }
        if ($('#modal').open) closeModal();
        out.whyBook = travelWhy52(d);
        try { bookTravel52(d); } catch (e) { out.errs.push('book ' + e.message); }
        if ($('#modal').open) closeModal();
        const t = travel52().trips.find(t => t.country === 'id');
        out.booked = !!t;
        if (!t) return out;
        if (t.journey57) t.journey57.accepted = true;
        for (let i = 0; i < 6; i++) {
          if (i === 2) t.departure += 1;
          try { advanceMonth(); } catch (e) { out.errs.push('m' + i + ' ' + String(e.message).slice(0, 160)); }
          s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false;
        }
        out.status = t.status;
        return out;
      });
      if (z.error) check(false, '5. сценарий поездки', z.error);
      else check(eq(z.needs, ['voa']) && z.booked && z.status === 'completed' && !z.errs.length, '5. поездка на Бали (паспорт Германии) со сдвигом на месяц после «Оформить документы» состоялась, не отменена', z);
      check(!P5.errors.length, '5. ошибок страницы нет', P5.errors);
      await P5.ctx.close();
    }

    // ---------- 3. Шаблоны поздних на странице ----------
    const t = await ev(pg, () => {
      const out = {};
      const late = ['it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
      out.bikes = late.map(cc => vehicleCatalog56.filter(m => m.kind === 'bike' && m.weights[cc]).map(m => m.id.replace('bike56-', '')).sort().join(','));
      out.notes = late.map(cc => countryRights31[cc].note);
      out.hours = late.map(cc => countryRights31[cc].hours);
      out.decree = ['th', 'id', 'eg', 'ma'].map(cc => decreeRule319(cc));
      out.orig = late.map(cc => origins17[cc]);
      out.demo = late.every(cc => origins17[cc].every(o => demography165[cc].base[o] != null || Object.values(demography165[cc].cities).some(x => x[o] != null)));
      return out;
    });
    if (t.error) check(false, '3. сценарий шаблонов', t.error);
    else {
      check(new Set(t.bikes).size >= 8 && t.bikes.every(b => b.split(',').length >= 3), '3. велосипеды поздних стран — свои наборы, а не одна тройка', t.bikes);
      check(new Set(t.notes).size === 11 && t.notes.every(n => !/в игре|игров/.test(n)), '3. заметки о подработке студентов — свои, без «в игре»', t.notes);
      check(eq(t.hours, [20, 24, 16, 20, 0, 20, 0, 0, 0, 0, 24]), '3. часы подработки студентов прежние (только заметки)', t.hours);
      check(t.decree[2][0] === 4 && t.decree.every(d => d[2] === 'С'), '3. декрет учителя: th id eg ma — свои строки', t.decree);
      check(t.orig.every(o => o.length === 3 && new Set(o).size === 3) && t.demo, '3. происхождения поздних — три разных, все из demography165 (не новые)', t.orig);
    }
    check(!errors.length, '3. ошибок страницы нет', errors);
    await ctx.close();
  } finally { await browser.close(); }
  console.log((fail ? 'FAIL' : 'OK') + ' · ' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
