// Проверки сборки 529 «Страховки и риски богатства» (ins529-data.js, ins529.js).
//   node tools/verify529_ins.js            — с индексом цен 294
//   INF=off node tools/verify529_ins.js    — без индекса
//   BASE=1 — index.html без ins529*.js: проверки нового поведения падают.
// Детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение, офлайн-список, кэш, text_audit, классы записей, без Math.random и верхних let/var.
//  1. Под webdriver без window.__ins529On — s побайтово как без файлов 529 (24 месяца).
//  2. Все четыре страховки: прогноз на 8 месяцев = факт; взнос на карточке = списанию.
//  3. Выплаты: кража (и потолок по запасу), бедствие 331, иск 334 (франшиза, по запасу), перелом, травма 315, жизнь.
//  4. Не хватило на взнос — договоры закрываются; переезд в другую страну; продолжение 274.
//  5. Проверка 529: копия кражи бросает столько же Math.random и пишет то же, что прежняя функция; прогноз после
//     первого «не хватит» в середине прогноза; жизнь до 75 лет в прогнозе; «хватит ли» в окне — по всем договорам;
//     отказ пересчитывает решение; жизнь после диагноза; конец работы из-за травмы — только при договоре до травмы;
//     съёмщик — страховая платит за вещи и при «Обойтись»; превью наследства 275.82 — со страховкой жизни.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO529 = INDEX0.replace(/<script src="ins529(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO529 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 529, gender = 'f', on = true, index = INDEX, money = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__ins529On = 1; window.__invest378On = 1; } }, on);
  await ctx.addInitScript(m => { if (m) window.__money344On = 1; }, money);
  await ctx.addInitScript(e => { if (e.n) window.__NOBUY = 1; if (e.d) window.__DBG = 1; }, { n: process.env.NOBUY === '1', d: process.env.DBG === '1' });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}
const fcOk = r => r && r.F && r.F.length === r.fact.length && r.F.every((f, i) => Math.abs(f.cash - r.fact[i]) <= 2);
const fcShow = r => r && r.F ? r.F.map((f, i) => f.label + ' прогноз ' + Math.round(f.cash) + ' факт ' + Math.round(r.fact[i]) + ' · ' + f.notes.join('; ')) : r;

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без ins529*.js' : 'код: ins529*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('ins529-data.js'), j = order.indexOf('ins529.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes487.js') && j === d + 1 && f90 > j && k > j, '0. ins529-data.js и ins529.js — после файлов сборок, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['ins529.js', 'ins529-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 398) && /name:'(?:529|5[3-9]\d|[6-9]\d\d)'/.test(D('launch414-data.js')), '0. имя кэша (317.398 или новее) и build414');
      check(BASE || /LIVE_DATA = \{[^}]*'ins529-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'ins529-data\.js'/.test(D('tools/text_audit.py')), '0. ins529-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('ins529.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      const rnd = (src.match(/Math\.random\s*\(/g) || []).length;
      check(BASE || src && rnd === 1 && /roll:Math\.random\(\),nextTheft93/.test(src) && !/\(\?<[!=]/.test(src), '0. один Math.random — тот же бросок копии кражи, что у прежней функции; без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351)');
      check(BASE || /delete F\.ins529/.test(src), '0. продолжение 274 снимает s.ins529');
      check(BASE || /recordRules277\.unshift\(\['must',\{fn:'ins529m'\}\],\['answer',\{fn:'ins529'\}\]\)/.test(src), '0. классы записей (ins529 — ответ, жизнь — обязательная)');
      check(BASE || /ins529/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-529.txt')) && /'529'/.test(D('ui453-data.js')), '0. CLAUDE.md, CHANGES-529.txt, «Что нового»');
      { // Копия justiceNewTheft91 (ins529.js, между «copy{» и «}copy») без вставок /*529{*/…/*}529*/ — побайтово прежняя
        // функция из justice91.js без пробелов: правка прежней функции без правки копии — FAIL.
        const strip = t => t.replace(/\s+/g, '');
        const orig = (D('justice91.js').match(/function justiceNewTheft91\(kind\) \{([^]*?)\n\}\n/) || [])[1] || '';
        const mine = BASE ? '' : ((D('ins529.js').match(/\/\/ copy\{([^]*?)\/\/ \}copy/) || [])[1] || '').replace(/\/\*529\{\*\/[^]*?\/\*\}529\*\//g, '');
        check(BASE || !!orig && !!mine && strip(orig) === strip(mine), '0. копия кражи — та же justiceNewTheft91 из justice91.js (без вставок 529)', { orig: strip(orig).slice(0, 200), mine: strip(mine).slice(0, 200) });
        const wraps = fs.readdirSync(ROOT).filter(f => /\.js$/.test(f) && f !== 'ins529.js' && f !== 'justice91.js' && /justiceNewTheft91\s*=/.test(D(f)));
        check(wraps.length === 0, '0. justiceNewTheft91 больше никто не переопределяет (копия 529 их не обошла бы)', wraps);
      }
      { // display269: «в вашем жилье» (предложный падеж) на экране без ё, «раздельное жильё», «Жильё и дорога» — с ё.
        const vm = require('vm'), ctx = { window: {}, document: {} }; vm.createContext(ctx);
        vm.runInContext(D('display269.js') + ';this.f=yoText269;', ctx);
        const pairs = [['землетрясение в вашем жилье.', 'землетрясение в вашем жилье.'], ['Разговор о жилье', 'Разговор о жилье'], ['при новом жилье:', 'при новом жилье:'],
          ['Обсудить раздельное жилье', 'Обсудить раздельное жильё'], ['Жилье и дорога', 'Жильё и дорога'], ['деньги на жилье', 'деньги на жильё'], ['Свое жилье, Партнер', 'Своё жильё, Партнёр']];
        const bad = pairs.filter(([a, b]) => ctx.f(a) !== b).map(([a, b]) => a + ' → ' + ctx.f(a) + ' (нужно ' + b + ')');
        check(BASE || !bad.length, '0. display269: «в/о/при … жилье» — без ё, остальное «жильё» — с ё', bad);
      }
      const data = D('ins529-data.js'), reg = require('./lib/countries.js').KNOWN;
      check(BASE || reg.every(cc => new RegExp('\\b' + cc + ':\\{k:[0-9.]+,c:\'[ABC]\'\\}').test(data)), '0. цены страховок — на все страны реестра (' + reg.length + ')');
    }

    if (want(1)) {
      const run = async (index) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 5291, country: 'de' });
        const r = await ev(pg, () => { delete s.savedAt; __adult(35, { cashK: 6 }); for (let i = 0; i < 24; i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.ins529 }; });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO529);
      let dd = '';
      if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
      check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__ins529On: 24 месяца — s побайтово как без файлов 529', dd || a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    if (want(2)) {
      for (const [cc, seed] of [['ru', 5292], ['de', 5293]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed });
        const r = await ev(pg, () => {
          if (typeof insMenu529 !== 'function') return { none: true };
          const out = {};
          __adult(40, { cashK: 14 });
          insMenu529(); out.btn = __labels(); out.modal = __modal(); __close();
          out.show = { home: premShow529('home'), liab: premShow529('liab'), acc: premShow529('acc') };
          out.buy = window.__NOBUY ? [] : ['home', 'liab', 'acc'].map(k => buy529(k));
          if (!window.__NOBUY) out.buy.push(buy529('life', lifeSum529(5)));
          out.show.life = premShow529('life');
          const c0 = s.cash; const L = at27514(1, lines27514); out.lines = L.out.filter(l => /^ins529:/.test(l.id)).map(l => [l.id, Math.round(l.v)]);
          out.mb = monthlyBudget().ins529;
          const st = __rand();
          if (window.__DBG) { const F = forecast27514(8); out.fcl = F.map(f => ({ c: Math.round(f.cash), l: (f.lines || f.rows || []).length })); out.dbg = []; const T0 = s.clock.ticks; out.pred = []; for (let k = 1; k <= 8; k++) { const L = at27514(k, lines27514); out.pred.push(L.out.map(l => l.id + ':' + Math.round(l.v)).join(',') + ' | ' + L.inc.map(l => l.id + ':' + Math.round(l.v)).join(',')); } }
          out.fc = __fcFact(8);
          out.rand = st();
          out.prem = s.ins529?.prem?.[s.country] || 0;
          out.on = cfg529.kinds.filter(k => s.ins529?.p?.[k]?.st === 'on');
          out.recs = s.log.slice(0, 80).map(e => e.title);
          out.bad = __bad();
          return out;
        });
        if (!r || r.error || r.none) { check(false, '2. страховки · ' + cc, r); await ctx.close(); continue; }
        if (r.pred) console.log(JSON.stringify({ pred: r.pred, logs: r.fc.logs }, null, 1));
        check(r.buy.every(Boolean) && r.on.length === 4, '2. ' + cc + ': оформлены все четыре страховки', r);
        check(r.btn.some(b => /^Застраховать: жильё и вещи · /.test(b)) && r.btn.some(b => /^Страховка жизни: 10 лет расходов/.test(b)) && /Франшиза|франшиза/.test(r.modal), '2. ' + cc + ': окно «Страховки» — кнопки и франшиза', r.btn);
        const sum = Object.values(r.show).reduce((a, b) => a + b, 0);
        check(r.lines.length === 4 && r.lines.every(([id, v]) => Math.abs(v - Math.round(r.show[id.split(':')[1]])) <= 1) && Math.abs(r.mb - sum) < 2, '2. ' + cc + ': взнос на карточке = строка «Финансов» = monthlyBudget', { lines: r.lines, show: r.show, mb: r.mb });
        check(fcOk(r.fc), '2. ' + cc + ': прогноз на 8 месяцев = факт со всеми страховками', fcShow(r.fc));
        check(r.prem > sum * 7, '2. ' + cc + ': взносы списаны за 8 месяцев (' + Math.round(r.prem) + ')', r.prem);
        check(r.recs.filter(t => /^Страховка · /.test(t)).length === 4, '2. ' + cc + ': четыре записи «Страховка · …»', r.recs.slice(0, 20));
        check(!r.bad.length, '2. ' + cc + ': NaN нет', r.bad);
        check(!errors.length, '2. ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5294 });
      const r = await ev(pg, () => {
        if (typeof insMenu529 !== 'function') return { none: true };
        const out = {}, E = c().cost / 12;
        __adult(40, { cashK: 10 });
        // Кража без страховки и со страховкой.
        const theft = () => { for (const q of (s.justice91?.reports || [])) q.nextTheft93 = -1; if (s.incidents56?.events) s.incidents56.events = []; const c0 = s.cash; const q = justiceNewTheft91('burglary'); return { q: q && { loss: q.loss, ins: q.ins529 }, d: s.cash - c0, text: s.log[0].text }; };
        out.t0 = theft();
        buy529('home'); buy529('liab'); buy529('acc'); buy529('life', lifeSum529(10));
        s.clock.ticks++; // договоры действуют со следующего месяца
        out.ded = ded529('home');
        out.t1 = theft();
        // Богатый: потолок кражи выше.
        s.cash = E * 400; out.t2 = theft(); out.k = richK529();
        s.cash = E * 10;
        // Бедствие 331.
        const P = disPlan331(s.clock.ticks); out.dis = P && { dmg: P.dmg, cover: P.cover, ins: P.ins529, mode: P.mode, cost: P.cost };
        // Иск 334.
        const z = st334(); z.win = null; z.arc = null;
        ownBlow334(z, s.clock.ticks, 'lawsuit'); const W = z.win; out.suit = W && { A: W.A, deal: W.deal, lose: W.lose, ins: W.ins529, fee: W.fee };
        if (W) { const c0 = s.cash; apply334(W, 'deal'); out.suitPaid = c0 - s.cash; out.suitRec = s.log.slice(0, 4).map(e => e.title + ': ' + e.text); }
        // Иск у богатого — крупнее.
        z.win = null; s.cash = E * 400; ownBlow334(z, s.clock.ticks, 'lawsuit'); out.suitRich = z.win && z.win.ins529 && z.win.ins529.deal; z.win = null; s.pending = []; s.cash = E * 10;
        // Перелом.
        s.illness = { name: 'Перелом', severity: 'тяжёлая', left: 5, recovery23: 3, treated: true }; s.lastIllnessTick = s.clock.ticks;
        let c0 = s.cash; accMonth529(); out.frac = s.cash - c0; out.fracWant = Math.round(accSum529() * cfg529.acc.frac);
        c0 = s.cash; accMonth529(); out.frac2 = s.cash - c0;
        // Запись о конце работы без плана 315 (так пишет только begin315 — выплата по травме проверяется в 5г).
        path16().experience.employment.push({ type: 'redundancy', reason: 'injury315', end: s.clock.ticks, title: 'x' });
        c0 = s.cash; accMonth529(); out.dis315 = s.cash - c0; out.disWant = Math.round(accSum529());
        s.illness = null;
        // Жизнь.
        s.dead = true; s.estates58 = s.estates58 || null; c0 = s.cash; let est = null;
        try { finalizePlayerEstate58(); est = (estates58().cases || []).find(q => q.person === 'player'); } catch (e) { out.err = String(e); }
        out.life = s.ins529.p.life.out; out.lifeSum = s.ins529.p.life.sum; out.estCash = est ? Math.max(est.cash || 0, est.distributable || 0) : null; out.est = est && { cash: est.cash, d: est.distributable, st: est.status }; out.c0 = c0;
        out.recs = s.log.slice(0, 30).map(e => e.title);
        return out;
      });
      if (!r || r.error || r.none) check(false, '3. выплаты', r);
      else {
        check(r.t0.q && !r.t0.q.ins && Math.abs(r.t0.d + r.t0.q.loss) < 1, '3. кража без страховки — потеря целиком', r.t0);
        check(r.t1.q && r.t1.q.ins > 0 && Math.abs(r.t1.q.ins - Math.round(r.t1.q.loss - r.ded)) <= 1 && Math.abs(r.t1.d - (r.t1.q.ins - r.t1.q.loss)) < 1 && /Страховая вернёт/.test(r.t1.text), '3. кража со страховкой — страховая вернула потерю сверх франшизы той же записью', r.t1);
        check(r.k > 1 && r.t2.q && r.t2.q.loss > r.t1.q.loss * 1.5, '3. у богатого кража дороже (потолок по запасу)', { t1: r.t1, t2: r.t2, k: r.k });
        check(r.dis && r.dis.mode && r.dis.cover >= Math.round(r.dis.dmg - r.ded) && (r.dis.ins == null || r.dis.ins === Math.round(r.dis.dmg - r.ded) && r.dis.cover === r.dis.ins) && r.dis.cost === r.dis.dmg - r.dis.cover, '3. бедствие 331: покрытие не меньше ущерба без франшизы (страховка страны, если она больше, — она)', r.dis);
        check(r.suit && r.suit.ins && r.suit.deal <= r.suit.ins.ded && r.suit.fee === 0 && Math.abs(r.suitPaid - r.suit.deal) < 1 && r.suitRec.some(t => /^Страховая выплата · иск/.test(t)), '3. иск 334: на вас только франшиза, страховая оплатила остальное', { suit: r.suit, paid: r.suitPaid, rec: r.suitRec });
        check(r.suitRich > r.suit.ins.deal * 1.5, '3. у богатого иск крупнее', { rich: r.suitRich, base: r.suit.ins.deal });
        check(r.frac === r.fracWant && r.frac > 0 && r.frac2 === 0, '3. перелом — выплата один раз', r);
        check(r.dis315 === 0, '3. запись «конец работы» injury315 без плана 315 (не травма, старое сохранение) — без выплаты (выплата — 5г)', { dis315: r.dis315, want: r.disWant });
        check(r.life === r.lifeSum && r.life > 0 && r.estCash >= r.c0 + r.life - 1, '3. жизнь — выплата в деньги наследства', { life: r.life, est: r.est, c0: r.c0, err: r.err });
        check(r.recs.includes('Страховка жизни'), '3. запись «Страховка жизни»', r.recs.slice(0, 10));
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5295 });
      const r = await ev(pg, () => {
        if (typeof insMenu529 !== 'function') return { none: true };
        const out = {};
        __adult(35, { cashK: 6 });
        buy529('liab'); buy529('acc');
        out.okBefore = s.ins529.ok;
        s.cash = 0; decide529(); // денег нет: решение «не хватит», договоры закрываются следующим месяцем
        out.ok = s.ins529.ok;
        out.due = at27514(1, dueSum529);
        __month(); out.st = cfg529.kinds.map(k => s.ins529.p[k]?.st || null);
        out.recs = s.log.slice(0, 20).map(e => e.title);
        // Переезд в другую страну — договоры заканчиваются.
        s.cash = c().cost * 6; buy529('liab'); s.country = 'de'; decide529(); out.abroad = s.ins529.p.liab.st; out.rec2 = s.log[0].title;
        // Окно до 18 — серые.
        s.age = 16; out.young = buyWhy529('liab');
        return out;
      });
      if (!r || r.error || r.none) check(false, '4. не хватило на взнос', r);
      else {
        check(r.okBefore === true && r.ok === false && r.due === 0 && r.st[1] === 'off' && r.st[2] === 'off' && r.recs.includes('Страховки прекращены'), '4. не хватило на взнос — договоры закрыты записью', r);
        check(r.abroad === 'off' && r.rec2 === 'Страховки закончились', '4. переезд в другую страну — договоры закончились', r);
        check(r.young === 'С 18 лет', '4. до 18 — «С 18 лет»', r.young);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(5)) {
      // 5а. Копия кражи: тот же расход случайных чисел и та же запись, что прежняя функция (без страховки, не богат).
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5296 });
        const r = await ev(pg, () => {
          if (typeof insMenu529 !== 'function') return { none: true };
          __adult(35, { cashK: 1.5 }); // запас 18 месяцев — не «богат» (потолок кражи прежний)
          const prep = () => { for (const q of (s.justice91?.reports || [])) q.nextTheft93 = -1; if (s.incidents56?.events) s.incidents56.events = []; };
          prep(); const snap = JSON.stringify(s), out = {};
          for (const [k, on] of [['mine', 1], ['base', 0]]) {
            s = JSON.parse(snap); window.__ins529On = on; s.log = s.log || [];
            const R = Math.random, seq = [.31, .62, .93, .17, .48]; let n = 0; Math.random = () => seq[n++ % seq.length];
            const c0 = s.cash; let q = null; try { q = justiceNewTheft91('burglary'); } finally { Math.random = R; }
            out[k] = { n, q: q && JSON.stringify(q), d: Math.round((s.cash - c0) * 100), rec: s.log[0] && s.log[0].title + ': ' + s.log[0].text };
          }
          window.__ins529On = 1;
          return out;
        });
        if (!r || r.error || r.none) check(false, '5а. копия кражи', r);
        else check(r.mine.n === r.base.n && r.mine.n === 3 && r.mine.q === r.base.q && r.mine.d === r.base.d && r.mine.rec === r.base.rec, '5а. копия кражи: Math.random ' + r.mine.n + ' = ' + r.base.n + ', запись и деньги — как у прежней функции', r);
        check(!errors.length, '5а. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 5б. «Не хватит» в середине прогноза: месяц закрывает договоры — дальше в том же прогнозе взносов нет.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5297 });
        const r = await ev(pg, () => {
          if (typeof insMenu529 !== 'function') return { none: true };
          const out = {};
          __adult(40, { cashK: 8, job: false });
          buy529('liab'); buy529('acc');
          s.clock.ticks++; // договоры действуют
          // Модуль: k=1 — решение z.ok, k=2 — остатка нет, k=3 — остаток большой, но договоры уже закрыты.
          s.ins529.ok = true;
          out.u1 = Math.round(at27514(1, dueSum529));
          out.u1cash = Math.round(at27514(1, dueSum529, 0)); // ближайший месяц — решение z.ok, даже с переданным остатком (money411)
          out.u2 = Math.round(at27514(2, dueSum529, 0));
          out.u3 = Math.round(at27514(3, dueSum529, 1e12));
          at27514(1, dueSum529); out.u3fresh = Math.round(at27514(3, dueSum529, 1e12)); // новый прогноз — память сброшена
          s.ins529.ok = false; out.f1 = Math.round(at27514(1, dueSum529)); out.f3 = Math.round(at27514(3, dueSum529, 1e12));
          s.ins529.ok = true; at27514(1, dueSum529);
          // Прогноз = факт, когда в первый месяц денег хватает, а ко второму — нет (запас на 5 месяцев расходов, без работы).
          const res0 = cfg529.reserve; cfg529.reserve = 5;
          const thr = at27514(1, () => { let n = 0; for (const k of cfg529.kinds) if (active529(k, s.clock.ticks)) n += prem529(k); return n + reserve529(); });
          s.cash = thr + c().cost / 12 * .3; decide529(); out.ok0 = s.ins529.ok;
          out.fc = __fcFact(4);
          cfg529.reserve = res0;
          out.st = ['liab', 'acc'].map(k => s.ins529.p[k].st);
          out.recs = s.log.slice(0, 40).map(e => e.title);
          // Жизнь до 75 лет: день рождения внутри прогноза — после него взноса нет и в прогнозе, и в жизни.
          s.cash = c().cost * 20; s.age = 74; for (const k of ['liab', 'acc']) s.ins529.p[k].st = 'off';
          s.ins529.p.life = { st: 'on', t0: s.clock.ticks - 1, cc: s.country, sum: lifeSum529(5), paid: null };
          s.birthMonth = (s.clock.month + 2) % 12; decide529();
          const dc = window.deathChance258; window.deathChance258 = () => 0;
          out.fcLife = __fcFact(4);
          window.deathChance258 = dc;
          out.lifeSt = s.ins529.p.life.st; out.lifeWhy = s.ins529.p.life.why; out.age = s.age;
          return out;
        });
        if (!r || r.error || r.none) check(false, '5б. прогноз после «не хватит»', r);
        else {
          check(r.u1 > 0 && r.u1cash === r.u1 && r.u2 === 0 && r.u3 === 0 && r.u3fresh > 0 && r.f1 === 0 && r.f3 === 0, '5б. после первого «не хватит» в прогнозе взносов больше нет (и после «не хватит» ближайшего месяца)', r);
          check(r.ok0 === true && fcOk(r.fc), '5б. прогноз = факт: взнос в первый месяц, дальше договоры закрыты', fcShow(r.fc));
          check(r.st.every(x => x === 'off') && r.recs.includes('Страховки прекращены'), '5б. договоры закрыты записью', { st: r.st, recs: r.recs.slice(0, 12) });
          check(fcOk(r.fcLife) && r.lifeSt === 'off' && r.lifeWhy === 'age' && r.age === 75, '5б. жизнь до 75 лет: прогноз = факт через день рождения, договор закончился', { fc: fcShow(r.fcLife), st: r.lifeSt, why: r.lifeWhy, age: r.age });
        }
        check(!errors.length, '5б. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 5в. Окно и решения: «хватит ли» по всем договорам, отказ пересчитывает, жизнь после диагноза, превью наследства.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5298 });
        const r = await ev(pg, () => {
          if (typeof insMenu529 !== 'function') return { none: true };
          const out = {};
          __adult(40, { cashK: 10 });
          buy529('liab'); buy529('acc');
          const others = premShow529('liab') + premShow529('acc');
          s.cash = premShow529('home') + reserve529() + others / 2; out.whyAll = buyWhy529('home');
          s.cash = premShow529('home') + reserve529() + others + 1; out.whyOk = buyWhy529('home');
          s.cash = premShow529('liab') + reserve529() + 1; decide529(); out.okBoth = s.ins529.ok;
          stop529('acc'); out.okAfterStop = s.ins529.ok;
          s.cash = c().cost * 10;
          s.ill281 = { v: 1, plan: { st: 'treat' }, hist: [], chronic: [], n: 0 }; out.whyIll = buyWhy529('life', lifeSum529(5));
          s.ill281.plan = null; out.whyIll2 = buyWhy529('life', lifeSum529(5));
          // Отрисовка и окна не пишут в s.
          { render(); try { financeMenu(); __close(); } catch (e) {} insMenu529(); __close();
            const A = SNAP(); render(); try { financeMenu(); __close(); } catch (e) {} insMenu529(); __close(); render(); out.pure = SNAP() === A; if (!out.pure) out.pureDiff = __diff(A, SNAP()); }
          if (typeof estateNow27582 === 'function') {
            const e0 = estateNow27582(); buy529('life', lifeSum529(5)); s.clock.ticks++;
            const e1 = estateNow27582(); out.est = { e0: e0 && e0.T, e1: e1 && e1.T, sum: s.ins529.p.life.sum, keys: e0 && Object.keys(e0) };
          }
          return out;
        });
        if (!r || r.error || r.none) check(false, '5в. окно и решения', r);
        else {
          check(r.whyAll === 'Сейчас на счёте нет даже на первый взнос и запас' && r.whyOk === '', '5в. «Застраховать» — по всем взносам вместе (иначе новый договор закрыл бы и прежние)', r);
          check(r.okBoth === false && r.okAfterStop === true, '5в. отказ от страховки пересчитывает «хватит ли»', r);
          check(r.whyIll === 'После серьёзного диагноза страховку жизни не оформят' && r.whyIll2 === '', '5в. жизнь после серьёзного диагноза не оформить', r);
          check(r.pure === true, '5в. отрисовка, «Финансы» и окно «Страховки» не пишут в s', r.pureDiff);
          check(!r.est || (Number.isFinite(r.est.e0) && Math.abs(r.est.e1 - r.est.e0 - r.est.sum) <= 1), '5в. превью наследства 275.82 — со страховкой жизни', r.est);
        }
        check(!errors.length, '5в. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 5г. Конец работы из-за травмы 315 — только травма (не возраст) и договор до травмы; съёмщик — вещи и при «Обойтись».
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5299 });
        const r = await ev(pg, () => {
          if (typeof insMenu529 !== 'function') return { none: true };
          const out = {};
          __adult(40, { cashK: 10 });
          buy529('acc'); buy529('home'); s.clock.ticks += 2;
          const job0 = JSON.stringify(s.job), T = s.clock.ticks;
          const run = (inj, kind, before) => {
            s.job = JSON.parse(job0); s.workHours = 40; Z529.d315 = null;
            const st = st315(), t0 = before ? s.ins529.p.acc.t0 - 1 : T - 1;
            st.hist = inj ? [{ t: t0, sev: 3, name: 'Перелом' }] : []; st.plan = { kind, due: T, jk: jk315(), k: 'heavy', t0, ok: false, chr: false, part: 'leg', sev: 3 };
            const c0 = s.cash; begin315(); accMonth529(); const d = Math.round(s.cash - c0);
            delete s.ins529.seen['d|' + T];
            return { d, job: !!s.job, want: Math.round(accSum529()) };
          };
          out.inj = run(true, 'leave', false);
          out.age = run(false, 'stay', false);
          out.before = run(true, 'leave', true);
          out.fail = run(true, 'return', false);
          // Съёмщик: бедствие со страховкой вещей, «Обойтись».
          s.job = JSON.parse(job0);
          const st3 = st331(); st3.dis = null;
          let P = null; for (let t = s.clock.ticks; t < s.clock.ticks + 400 && !(P && P.ins529 > 0); t++) P = disPlan331(t); // тяжёлое — страховка вещей больше страховки страны
          out.mode = P && P.mode; out.ins = P && P.ins529;
          if (P && P.mode === 'rent' && P.ins529 > 0) {
            P.n = 99; P.until = s.clock.ticks + 3; st3.dis = P;
            out.hints = disOpts331(P).map(o => o.label + ' — ' + (o.hint || ''));
            const d = disDue93(); out.due = d && d.cover;
            const c0 = s.cash; apply331(P, 'make'); out.make = Math.round(s.cash - c0); out.closed = !st3.dis;
          }
          return out;
        });
        if (!r || r.error || r.none) check(false, '5г. травма и съёмщик', r);
        else {
          check(r.inj.d === r.inj.want && r.inj.d > 0 && !r.inj.job, '5г. травма закончила работу (договор до травмы) — вся сумма', r.inj);
          check(r.fail.d === r.fail.want && !r.fail.job, '5г. не вышло вернуться после травмы — вся сумма', r.fail);
          check(r.age.d === 0 && !r.age.job, '5г. конец работы по возрасту (не травма) — без выплаты', r.age);
          check(r.before.d === 0 && !r.before.job, '5г. травма до договора — без выплаты', r.before);
          check(r.mode === 'rent' && r.ins > 0 && r.make === r.ins && r.closed && r.due === r.ins && r.hints.some(h => /^Обойтись[^—]*— Страховая выплатит/.test(h)), '5г. съёмщик: «Обойтись» — страховая платит за вещи (и прогноз срока окна это знает)', r);
        }
        check(!errors.length, '5г. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
