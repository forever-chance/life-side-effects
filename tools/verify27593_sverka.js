// Проверки сборки 275.93 «Сверка №15» (fixes27593-data.js, fixes27593.js и точечные правки 275.93).
//   node tools/verify27593_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27593_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27593*.js: проверки нового поведения падают (точечные правки старых файлов BASE не
//   выключает). ONLY=1,2 — только эти разделы.
// Разделы: 0 — подключение и тексты; 1 — окно бедствия; 2 — деньги; 3 — выгорание; 4 — договор после переезда;
// 5 — мысли 303; 6 — причина «курит»; 7 — бедствие без адреса; 8 — мелочи; 9 — тесты прежних сборок.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27593(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', gender = 'f', origin = null, mobile = true, keepSave = false } = {}) {
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await det.install(ctx, { seed: 27593 });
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
  await pg.evaluate(([country, gender, origin]) => {
    for (const [k, v] of [['startAge', '18'], ['country', country], ['gender', gender], ['familyOrigin17', origin]]) { if (v == null) continue; const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender, origin]);
  await det.beforeBirth(pg, { seed: 27593 });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(keepSave => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    if (!keepSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; } // продолжение 274 читает записанную жизнь
    window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s.pending = []; };
    window.__month = n => { for (let i = 0; i < (n || 1) && !s.dead; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} } } s.pending = []; if ($('#modal').open) closeModal(); };
    window.__adult = (age = 35) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 4; s.workHours = 40; s.illness = null;
      __close();
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } catch (e) { got = { error: String(e.message || e) }; } finally { show = old; } return got; };
    window.__rent = () => { if (s.housing?.mode !== 'rent') { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); } return s.housing?.mode; };
  }, keepSave);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27593*.js' : 'код: fixes27593*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение, тексты, тесты ----------
    if (on(0)) {
      const order = ORD.scripts(INDEX0);
      const m = order.indexOf('migr332.js'), d = order.indexOf('fixes27593-data.js'), j = order.indexOf('fixes27593.js'), q = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(d > m && j === d + 1 && q > j && k > q && ORD.tail(order, m, q) /* 333: между migr332 и fixes27590 — и news333*.js (order_check) */, '0. fixes27593-data.js, fixes27593.js — после migr332.js, перед fixes27590*.js, fixes27591.js и forks306.js', order.slice(m, k + 1));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(['fixes27593-data.js', 'fixes27593.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
      check(/life-offline-317\.(8[4-9]|9\d|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.84 или новее)');
      check(/LIVE_DATA = \{[^}]*'fixes27593-data\.js'/.test(D('tools/text_audit.py')), '0. fixes27593-data.js — в LIVE_DATA text_audit');
      const src = D('fixes27593.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(/275\.93/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-275.93.txt')), '0. CLAUDE.md и CHANGES-275.93.txt');
      for (const f of ['habits2811-data.js', 'country331-data.js', 'migr332-data.js', 'migr332.js'])
        check(new RegExp('<script src="' + f.replace(/\./g, '\\.') + '\\?v=(275\\.93(\\.\\d+)?|3[5-9]\\d|[4-9]\\d\\d)"') /* 358: или новее */.test(INDEX0), '0. ?v=275.93 у ' + f);
      const m2 = D('migr332-data.js'), c3 = D('country331-data.js');
      check(!/в игре|проверяет игра/.test(m2.replace(/^\/\/.*$/gm, '')) && /langNone/.test(m2) && /гражданство \{G\}, как у родителей/.test(m2), '8. тексты 332: без «игры», без «A0», порядок слов у Бразилии', '');
      const think = m2.match(/think:\{[\s\S]*?lang:/)[0];
      check(!/[а-яё]'\s*[,\]]/.test(think.replace(/\{N\}/g, 'X')), '8. мысли 332 — с точкой в конце', think.slice(0, 400));
      check(/risk:'Беды с жильём'/.test(c3), '8. «Как здесь принято»: «Беды с жильём», а не «Природа»');
      check(!/Сила привычки −1 · раз в 3 мес\./.test(D('habits2811-data.js')), '8. «Ставки»: подсказка без пересказа механики');
      check(/director277-data\.js\?v=317\.(8[4-9]|9\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js ?v=317.84 или новее');
      check(/recordRules277\.unshift\(\['answer',\{g:'Работа',t:\['Договор расторгнут'\]\}\]\)/.test(D('director277-data.js')) && /noticeClass277\.burn27593='ordinary'/.test(D('director277-data.js')), '0. director277-data: «Договор расторгнут» — ответ, пункт выгорания — обычный');
    }
    // ---------- 9. Тесты прежних сборок, которые падали на main ----------
    if (on(9)) {
      check(/Позвать к себе\(\?! в гости\$\)/.test(D('tools/verify27543_distance.js')) && /'Позвать к себе в гости'/.test(D('tools/verify27543_distance.js')), '9. verify27543_distance: «Позвать к себе в гости» (323) — своя кнопка, не очная встреча');
      check(/278\|275\\\\\.\(6\[7-9\]\|\[7-9\]\\\\d\)/.test(D('tools/verify288_districts.js')), '9. verify288_districts: ?v= 278.1 и 275.7x–275.9x');
      check(/\(303\|275\\\.\(6\[7-9\]\|\[7-9\]\\d\)\)/.test(D('tools/verify303_parents.js')), '9. verify303_parents: ?v= 275.7x–275.9x');
      check(/r\.lastStory154 = s\.clock\.ticks/.test(D('tools/verify330_biz.js')), '9. verify330_biz П14: история 154 не приводит третьего клиента в проверочный месяц');
    }

    // ---------- 1. Окно бедствия: главные кнопки видны ----------
    if (on(1)) {
      for (const mobile of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', mobile });
        const R = await ev(pg, () => {
          __adult(30); const out = {};
          const st = st331(), T = s.clock.ticks; st.t0 = T - 100;
          const find = (mode, sev) => { for (let t = T; t < T + 3000; t++) { const p = disPlan331(t); if (p && p.mode === mode && p.sev === sev) return p; } return null; };
          const vis = () => {
            const d = $('#modal'); if (!d.open) return { open: false };
            const btns = [...d.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !b.closest('details:not([open])'); });
            const main = [...d.querySelectorAll('.main273 button')].map(b => ({ t: b.textContent.trim(), v: b.getBoundingClientRect().height > 0 && !b.closest('details:not([open])'), d: !!b.disabled }));
            return { open: true, main, vis: btns.map(b => b.textContent.trim()).filter(Boolean), txt: d.textContent.replace(/\s+/g, ' ').slice(0, 900) };
          };
          const run = (P, key) => { P.n = (st.n || 0) + 1; st.n = P.n; P.until = s.clock.ticks + 3; st.dis = P; disMenu331(); out[key] = vis(); __close(); st.dis = null; };
          // своё жильё — лёгкое и тяжёлое
          s.cash = c().cost * 20;
          try { const prop = { id: 'pt93', price: c().cost * 30, country: s.country, city: residenceCity(), area: 'suburb', type: 'apartment', size: 60 }; s.properties = [...(s.properties || []), prop]; Object.assign(s.housing, { active: true, mode: 'own', propertyId: 'pt93' }); } catch (e) { out.err = String(e); }
          const o1 = find('own', 1), o2 = find('own', 2);
          if (o1) run(o1, 'own1'); if (o2) run(o2, 'own2');
          // съёмное, тяжёлое, без родных — временное жильё
          s.properties = (s.properties || []).filter(p => p.id !== 'pt93'); s.housing.propertyId = null; s.housing.mode = 'none'; __rent();
          const r2 = find('rent', 2);
          if (r2) { r2.rel = null; if (!r2.temp) r2.temp = Math.round(r2.months * rentM331()); out.rentLabel = disOpts331(r2)[0].label; run(r2, 'rent2'); }
          const r0 = find('rent', 0); if (r0) run(r0, 'rent0');
          // Тяжёлое, родных нет, денег мало: главные — рабочие варианты (не серые).
          const r3 = find('rent', 2); if (r3) { r3.rel = null; if (!r3.temp) r3.temp = Math.round(r3.months * rentM331()); const c0 = s.cash; s.cash = 10; run(r3, 'rentPoor'); s.cash = c0; }
          // Страховка «как есть» в месяц срока — только в прогнозе на полгода, не в «Финансах» месяца.
          s.properties = [...(s.properties || []), { id: 'pi93', price: c().cost * 30, country: s.country, city: residenceCity(), area: 'suburb', type: 'apartment', size: 60 }]; Object.assign(s.housing, { active: true, mode: 'own', propertyId: 'pi93' });
          const o3 = find('own', 1); if (o3) { if (!(o3.cover > 0)) { o3.ins = true; o3.ok = true; o3.cover = Math.round(o3.dmg * .9); } o3.n = 99; o3.until = s.clock.ticks + 1; st.dis = o3;
            out.ins = { fin: at27514(1, lines27514).inc.some(l => l.id === 'disIns27593'), fc: forecast27514(2)[0] && null, fcInc: (() => { let seen = false; const lb = lines27514; window.lines27514 = function (...a) { const L = lb.apply(this, a); if (L && L.inc && L.inc.some(l => l.id === 'disIns27593')) seen = true; return L; }; try { forecast27514(2); } finally { window.lines27514 = lb; } return seen; })() }; st.dis = null; }
          return out;
        });
        const tag = mobile ? ' (телефон)' : ' (широкий экран)';
        for (const k of ['own1', 'own2', 'rent2']) {
          const w = R && R[k];
          check(!!w && w.open && w.main.length >= 1 && w.main.length <= 2 && w.main.every(b => b.v), '1. P1 окно бедствия ' + k + ': 1–2 главные кнопки видны на первом экране' + tag, w || R);
        }
        check(!!R.rentPoor && R.rentPoor.main.length >= 1 && R.rentPoor.main.every(b => b.v && !b.d), '1. съёмщик, тяжёлое, родных нет, денег мало: главные — рабочие (не серые)' + tag, R.rentPoor);
        check(!!R.ins && R.ins.fin === false && R.ins.fcInc === true, '2. страховка «как есть» — в прогнозе, но не в «Финансах» месяца' + tag, R.ins);
        check(!!R.own1 && R.own1.main[0] && /^Отремонтировать сразу/.test(R.own1.main[0].t), '1. своё жильё: первая главная — «Отремонтировать сразу»' + tag, R.own1);
        check(!!R.rent2 && /^Вещи и временное жильё · /.test(R.rentLabel) && R.rent2.main.some(b => /^Вещи и временное жильё/.test(b.t)), '8. съёмщик с временным жильём: «Вещи и временное жильё · N»' + tag, [R.rentLabel, R.rent2 && R.rent2.main]);
        check(!!R.rent2 && /Без ответа — временное жильё в рассрочку/.test(R.rent2.txt), '8. срок окна говорит, что будет без ответа (временное жильё в рассрочку)' + tag, R.rent2 && R.rent2.txt);
        check(!!R.own2 && /Без ответа — ремонт в рассрочку/.test(R.own2.txt) && !!R.own1 && /Без ответа — всё останется как есть/.test(R.own1.txt), '8. своё жильё: «ремонт в рассрочку» у тяжёлого, «всё останется как есть» у лёгкого' + tag, [R.own2 && R.own2.txt.slice(0, 300), R.own1 && R.own1.txt.slice(0, 300)]);
        check(!errors.length, '1. без ошибок страницы' + tag, errors);
        await ctx.close();
      }
    }

    // ---------- 2. Деньги: прогноз = факт ----------
    if (on(2)) {
      const base2 = {};
      for (const sc of ['bet', 'out', 'late0', 'late', 'keep0', 'keep']) {
        const { pg, ctx, errors } = await page(browser, { country: 'de' });
        const R = await ev(pg, sc => {
          const R = { sc };
          if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
          __adult(24); s.job.salary = Math.round(c().wage * 1.4); s.workHours = 40; __rent(); s.cash = c().cost * 3;
          const st = st331(), T = s.clock.ticks; st.last = T; st.t0 = T - 100;
          if (sc === 'bet') { const z = st2811(); z.bet = { strength: 3, used: T, paid: null }; }
          if (sc === 'out') st.out = { from: T + 1, to: T + 3, home: homeKey331() };
          if (/^(late|keep)/.test(sc)) {
            let P = null;
            if (/^late/.test(sc)) { for (let t = T; t < T + 3000 && !P; t++) { const p = disPlan331(t); if (p && p.sev === 2 && p.mode === 'rent') P = p; } if (P && (P.rel != null || !P.temp)) { P.rel = null; P.temp = Math.round(P.months * rentM331()); } }
            else { const L = market41('buy', 'flat'), q = L && L.listings && L.listings[0]; if (q) { s.cash = q.purchase * 1.1; buyHouse41(q); const pr = s.properties[s.properties.length - 1]; moveHome('own', pr.city, pr.area, pr.id); __close(); s.cash = c().cost * 3; } for (let t = T; t < T + 3000 && !P; t++) { const p = disPlan331(t); if (p && p.sev === 1 && p.mode === 'own') P = p; } if (P && !(P.cover > 0)) { P.ins = true; P.ok = true; P.cover = Math.round(P.dmg * .9); P.cost = Math.max(0, P.dmg - P.cover); } }
            if (!P) return { sc, none: 1 };
            if (!/0$/.test(sc)) { st.n = 1; P.n = 1; P.until = T + 3; st.dis = P; if (P.months) st.out = { from: T + 1, to: T + P.months, home: P.home }; }
            R.P = { months: P.months, temp: P.temp, cost: P.cost, cover: P.cover };
          }
          s.pending = []; s.clock.running = false;
          const F = forecast27514(12);
          const fact = [], frees = [], deltas = []; const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 12; k++) { const b = monthlyBudget(), c0 = s.cash; s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } fact.push(s.cash); frees.push(Math.round(b.free)); deltas.push(Math.round(s.cash - c0)); } }
          finally { Math.random = rand; }
          R.diffs = F.map((f, i) => Math.round(f.cash - fact[i]));
          R.budget = frees.map((f, i) => f - deltas[i]);
          R.bet = s.habits2811 && s.habits2811.bet; R.nan = window.__nan27573 || null; R.mode = s.housing.mode;
          R.dis331 = (s.debts || []).filter(d => d.billKind32 === 'disaster331').length;
          return R;
        }, sc);
        if (R.none) { check(false, '2. ' + sc + ': не нашлось бедствия для проверки', R); await ctx.close(); continue; }
        // late и keep: своё жильё и съёмное в тесте собраны на скорую руку — сравниваем с тем же прогоном без бедствия.
        if (/0$/.test(sc)) { base2[sc] = R.diffs; await ctx.close(); continue; }
        const lab = { bet: 'регулярные ставки 281.1 (сила растёт каждый месяц оплаты)', out: '«жить нельзя» 331', late: 'срок окна бедствия: временное жильё в рассрочку (разница с прогоном без бедствия)', keep: 'срок окна бедствия: «как есть» со страховкой (разница с прогоном без бедствия)' }[sc];
        const dd = base2[sc + '0'] ? R.diffs.map((x, i) => x - base2[sc + '0'][i]) : R.diffs;
        check(Array.isArray(dd) && dd.every(x => Math.abs(x) <= 1), '2. прогноз = факт 12 мес. — ' + lab, { dd, R });
        if (sc === 'out') check(Array.isArray(R.budget) && R.budget.slice(0, 5).every(x => Math.abs(x) <= 2), '2. monthlyBudget = факт на границах «жить нельзя» 331', R.budget);
        if (sc === 'bet') check(R.bet && R.bet.strength === 6, '2. ставки: сила дошла до 6 (проверка шла по растущей силе)', R.bet);
        if (sc === 'late') check(R.dis331 === 1, '2. срок прошёл — рассрочка временного жилья заведена', R);
        check(!R.nan && !errors.length, '2. ' + sc + ': без нечисел и ошибок', [R.nan, errors]);
        await ctx.close();
      }
      // Продолжение 274: наследник по тому же адресу — «жить нельзя» остаётся.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', keepSave: true });
        const R = await ev(pg, () => {
          if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
          __adult(30); __rent(); s.cash = c().cost * 3;
          const P = person('Партнер', 29, 'm', s.country); P.role = 'Партнер'; P.cohabit = true; P.city18 = residenceCity(); s.people.push(P); familyState27();
          const st = st331(), T = s.clock.ticks; st.t0 = T - 100; st.out = { from: T + 1, to: T + 3, home: homeKey331() };
          const die = () => { s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render(); };
          die(); if (typeof continueCache274 !== 'undefined') continueCache274 = null;
          const ok = continueAs274(P.id); __close();
          return { ok, out: s.country331 && s.country331.out, key: homeKey331(), mode: s.housing && s.housing.mode, now: typeof outNow331 === 'function' && s.country331 ? outNow331(s.clock.ticks + 1) : null };
        });
        check(R && R.ok && R.out && R.out.to >= 0, '2. продолжение 274: «жить нельзя» переходит к наследнику (outNow331 сверит адрес)', R);
        check(R && (R.mode !== 'rent' || R.key !== R.out?.home || R.now === true), '2. наследник по тому же адресу — аренду за эти месяцы не берут', R);
        check(!errors.length, '2. продолжение: без ошибок', errors);
        await ctx.close();
      }
    }

    // ---------- 3. Выгорание ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f' });
      const R = await ev(pg, () => {
        __adult(35); const out = {};
        const z = st2811(); z.t = s.clock.ticks; // без «первого месяца»
        const step = (fx) => { const keep = {}; for (const [k, f] of Object.entries(fx || {})) { keep[k] = window[k]; window[k] = f; } try { s.workHours = 60; s.clock.fatigue = 88; const t = s.clock.ticks + 1; s.clock.ticks = t; burnMonth2811(z, t); } finally { for (const [k, f] of Object.entries(keep)) window[k] = f; } return z.burn.sc; };
        z.burn = { sc: 1, on: null };
        out.work = step();
        z.burn = { sc: 1, on: null }; out.decree = step({ parentalLeave54: () => ({ id: 'l' }) });
        z.burn = { sc: 1, on: null }; out.sick = step({ sickMonth284: () => ({ days: 30, paidDays: 30 }) });
        z.burn = { sc: 1, on: null }; out.leave = step({ leaveNow302: () => true });
        out.overDecree = (() => { const k = window.parentalLeave54; window.parentalLeave54 = () => ({ id: 'l' }); try { s.workHours = 60; return [overNow2811(), overShare2811()]; } finally { window.parentalLeave54 = k; } })();
        // Выгорание: пол настроения, мысль раз за эпизод, пункт через 12 мес. под нагрузкой.
        z.burn = { sc: 20, on: null }; step(); out.on = !!z.burn.on;
        const t0 = z.burn.on && z.burn.on.t0;
        s.mood = 0; s.pending = []; s.clock.running = false; s.workHours = 60; s.clock.fatigue = 88; __month(1); out.mood = s.mood;
        const st = thoughts2771(); const has = () => candidateList2771().some(c => c.src === 'burn2811');
        delete st.own['burn2811:' + t0]; out.cand0 = has(); st.own['burn2811:' + t0] = s.clock.ticks; out.cand1 = has();
        for (let i = 0; i < 14; i++) step();
        out.ask = z.burn.on && z.burn.on.ask93;
        const items = decisionItems24().filter(i => i.ref && i.ref.kind === 'burn27593');
        out.item = items.map(i => i.title);
        out.open = items[0] ? (__cap(() => openDecision24('burn27593', items[0].ref.id)) || {}).t : null; __close();
        return out;
      });
      check(R && R.work > 1 && R.decree <= 1 && R.sick <= 1 && R.leave <= 1, '3. выгорание копится на работе, но не в декрете, на больничном и в отпуске 302', R);
      check(R && Array.isArray(R.overDecree) && R.overDecree[0] === false && R.overDecree[1] === 0, '3. в декрете переработки нет (s.workHours не считаются)', R && R.overDecree);
      check(R && R.on && R.mood >= 15, '3. в выгорании настроение не ниже 15', R);
      check(R && R.cand0 === true && R.cand1 === false, '3. мысль «Я выгорел[а]» — один раз за эпизод', R);
      check(R && R.ask && R.item.length === 1 && R.open === 'Выгорание и помощь', '3. год выгорания под нагрузкой — пункт «Ожидают ответа», открывает «Выгорание и помощь»', R);
      check(!errors.length, '3. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 4. Творческий договор после переезда ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const R = await ev(pg, () => {
        __adult(30); const out = {};
        const mk = id => { const x = creative47(); const o = { id: 'o' + id, title: 'Спектакль ' + id, track: 'theatre', country: 'fr', hours: 10, duration: 6, fee: 1000 }; const a = { id: 'a' + id, offer: o, status: 'active', tick: s.clock.ticks }; x.applications.push(a); const t = task16('creativeWork47', o.title, 6, { track: 'theatre', title47: o.title, country47: 'fr', offer47: o, application47: a.id }, 10); t.state = 'running'; a.task = t.id; return { a, t }; };
        const x = path16(); x.residenceHistory = x.residenceHistory || [];
        // Давно в другой стране — договор расторгается в первом же месяце.
        x.residenceHistory.push({ country: 'fr', from: s.clock.ticks - 60 }, { country: s.country, from: s.clock.ticks - 40 });
        const A = mk(1); __month(1);
        out.old = { gone: !s.clock.tasks.includes(A.t), app: A.a.status, ended: A.a.ended93 != null, st: statusNames47[A.a.status], rec: s.log.filter(e => e.title === 'Договор расторгнут').length, text: (s.log.find(e => e.title === 'Договор расторгнут') || {}).text };
        // Только что переехали — ждёт три месяца.
        x.residenceHistory.push({ country: 'fr', from: s.clock.ticks - 1 }, { country: s.country, from: s.clock.ticks });
        const B = mk(2); const seen = [];
        for (let i = 0; i < 4; i++) { __month(1); seen.push(s.clock.tasks.includes(B.t)); }
        out.fresh = { seen, app: B.a.status };
        return out;
      });
      check(R && R.old && R.old.gone && R.old.app === 'cancelled' && R.old.ended && R.old.rec === 1 && R.old.st && !/undefined/.test(R.old.st), '4. договор, который давно стоит из-за переезда, — расторгнут в первом месяце, запись «Договор расторгнут», заявка «Отменено» с отметкой (откат не видит undefined)', R);
      check(R && R.fresh && R.fresh.seen[0] && R.fresh.seen[1] && !R.fresh.seen[3] && R.fresh.app === 'cancelled', '4. после переезда договор ждёт около трёх месяцев, потом расторгается', R);
      check(!errors.length, '4. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 5. Мысли 303 ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const R = await ev(pg, () => {
        if (typeof th303ok93 !== 'function') return { none: 1 };
        const out = {}; const c = k => ({ src: 'home303', key: 'home303:' + k });
        s.age = 45; out.th02at45 = th303ok93(c('th-02')); s.age = 36; out.th02at36 = th303ok93(c('th-02'));
        out.th03at36 = th303ok93(c('th-03')); s.age = 25; out.th03at25 = th303ok93(c('th-03'));
        const st = thoughts2771(), T = s.clock.ticks;
        for (let i = 0; i < 3; i++) { s.clock.ticks = T + i * 61; open2771(st, { src: 'home303', key: 'home303:th-04', text: 'x' }, s.clock.ticks); }
        s.clock.ticks = T + 400; out.after3 = th303ok93(c('th-04'));
        s.clock.ticks = T; open2771(st, { src: 'home303', key: 'home303:th-05', text: 'x' }, T); s.clock.ticks = T + 20; out.gap = th303ok93(c('th-05'));
        open2771(st, { src: 'home303', key: 'home303:th-01', text: 'x' }, s.clock.ticks); s.clock.ticks += 70; out.th01 = th303ok93(c('th-01'));
        s.parents303 = s.parents303 || {}; s.parents303.left = { t: s.clock.ticks - 5, pid: 'x' }; out.th01left = th303ok93(c('th-01'));
        s.clock.ticks = T; st.cur = null;
        return out;
      });
      check(R && !R.none && R.th02at45 === false && R.th02at36 === true, '5. «на пятом десятке» — только в 34–39 лет', R);
      check(R && R.th03at36 === false && R.th03at25 === true, '5. «я не маленький» — до 35', R);
      check(R && R.after3 === false && R.gap === false, '5. один текст — не больше 3 раз за жизнь и не чаще раза в 5 лет', R);
      check(R && R.th01 === false && R.th01left === true, '5. «накопил[а] на залог» — один раз на съезд', R);
      check(!errors.length, '5. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 6. Курящий партнёр — своя причина; 8. «Попросить бросить» ----------
    if (on(6) || on(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f' });
      const R = await ev(pg, () => {
        __adult(30); const out = {};
        const P = person('Партнер', 31, 'm', s.country); P.role = 'Партнер'; P.cohabit = true; P.city18 = residenceCity(); s.people.push(P); familyState27();
        const keep = npcHabit2811; window.npcHabit2811 = (p, k) => k === 'smoke' && p === P;
        try {
          rel2811(P, { strain: 3 }, 'home');
          out.why = (P.why27547 || []).map(r => r[1]);
          out.order = typeof order27547 !== 'undefined' && order27547.includes('smoke') && order27547.indexOf('smoke') < order27547.indexOf('home');
          out.main = mainWhy27547(P);
          out.reply = typeof replyWhy27547 === 'function' ? replyWhy27547('smoke', 'k') : '';
          // «Попросить бросить»: после разговора — серая с датой; мысль снимается.
          const z = st2811(); z.ask[P.id + ':smoke'] = s.clock.ticks;
          out.askWhy = askWhy2811(P, 'smoke');
          out.still = still2771({ src: 'smoke2811', key: 'smoke2811:' + P.id + ':smoke', pid: P.id, kind: 'smoke', text: 'x' });
        } finally { window.npcHabit2811 = keep; }
        return out;
      });
      if (on(6)) {
        check(R && R.why && R.why.includes('smoke') && !R.why.includes('home'), '6. напряжение от курящего партнёра — причина «smoke», не «home»', R);
        check(R && R.order && R.main === 'smoke' && /сигарет|курю/.test(R.reply), '6. в разговоре о расставании — реплика о сигаретах', R);
      }
      if (on(8)) {
        check(R && /^Снова поговорить можно с [а-яё]+ \d{4}$/.test(R.askWhy), '8. «Попросить бросить» после разговора — повтор с датой', R && R.askWhy);
        check(R && R.still === false, '8. мысль «попросить бросить» снимается, пока кнопка серая', R);
      }
      check(!errors.length, '6. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 7. Бедствие без адреса и у малыша ----------
    if (on(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const R = await ev(pg, () => {
        __adult(30); __rent(); const out = {};
        out.rent = homeKind331();
        try { loseAddress42('Тест.'); } catch (e) { out.err = String(e); } __close();
        out.mode = s.housing.mode; out.unstable = homeKind331();
        const st = st331(), T = s.clock.ticks; st.t0 = T - 100; st.last = -999;
        out.plan = (() => { const P = disPlan331(T + 1); return P ? P.mode : 'none'; })();
        s.age = 3; s.housing.mode = 'parents'; out.child = homeKind331();
        return out;
      });
      check(R && R.rent === 'rent' && R.mode === 'unstable42' && R.unstable === null && R.plan === null, '7. без адреса (unstable42) бедствия нет', R);
      check(R && R.child === null, '7. малышу до 6 лет — без бедствия', R);
      check(!errors.length, '7. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 8. Мелочи ----------
    if (on(8)) {
      // Давление родни: одна мысль на пару родителей; «когда внуки» — по возрасту женщины.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'in', gender: 'm' });
        const R = await ev(pg, () => {
          __adult(32); const out = {};
          const ps = (s.people || []).filter(p => ['Мать', 'Отец'].includes(p.role) && p.alive !== false);
          out.parents = ps.length;
          const cands = thoughtCands331().filter(c => c.src === 'press331');
          out.n = cands.length; out.w = cands.map(c => c.w); out.key = cands.map(c => c.key);
          const W = person('Партнер', 50, 'f', s.country); W.role = 'Партнер'; W.married = true; W.cohabit = true; s.people.push(W);
          s.age = 52; out.kids50 = ps[0] ? pressKind331(ps[0]) : 'no-parent';
          W.age = 30; s.age = 40; out.kids30 = ps[0] ? pressKind331(ps[0]) : 'no-parent';
          return out;
        });
        check(R && R.parents >= 1 && R.n <= 1 && R.w.every(w => w <= 1) && R.key.every(k => k === 'press331'), '8. «когда свадьба»: одна мысль на пару родителей, вес не выше прочих', R);
        check(R && R.kids50 === null && (R.kids30 === 'kids' || R.parents === 0), '8. «когда внуки»: жене 50 — не спрашивают, 30 — спрашивают', R);
        check(!errors.length, '8. давление родни: без ошибок', errors);
        await ctx.close();
      }
      // Привычка «Мдаа…» раз за эпизод; «Ужин без вас» — предел; предложения руководителя; натурализация; финал.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f' });
        const R = await ev(pg, () => {
          __adult(30); const out = {};
          const h = habits78(); h.smoke = { strength: 3, used: s.clock.ticks, years261: 2 };
          const st = thoughts2771(); st.habit = st.habit || {};
          __month(1); out.ep = s.fix27593 && s.fix27593.hep && s.fix27593.hep.smoke;
          delete st.habit.smoke; out.due0 = habitDue2771(); st.habit.smoke = s.clock.ticks; s.clock.ticks += 30; out.due1 = habitDue2771();
          h.smoke.mode = 'pause'; s.clock.ticks -= 30; __month(1); h.smoke.mode = undefined; delete h.smoke.mode; __month(1); s.clock.ticks += 30; out.due2 = habitDue2771(); s.clock.ticks -= 30;
          // «Ужин без вас»
          const P = person('Партнер', 31, 'm', s.country); P.role = 'Партнер'; P.cohabit = true; P.city18 = residenceCity(); s.people.push(P); familyState27();
          const z = st2811(); (s.fix27593 = s.fix27593 || {}).din = 5; z.ow = 10; z.os = -99; const n0 = s.log.filter(e => /^Ужин без вас/.test(e.title)).length;
          const kp = h2811; window.h2811 = () => 0; try { s.workHours = 60; overMonth2811(z, s.clock.ticks, new Set()); } finally { window.h2811 = kp; }
          out.dinner = s.log.filter(e => /^Ужин без вас/.test(e.title)).length - n0;
          // Натурализация: двойное гражданство.
          const me = { citizenships: ['ru', 'jp'] }; naturalize231(me, 'de', false); out.natDe = me.citizenships.slice().sort();
          const me2 = { citizenships: ['ru', 'jp'] }; naturalize231(me2, 'es', false); out.natEs = me2.citizenships.slice();
          const me3 = { citizenships: ['ru', 'fr'] }; naturalize231(me3, 'de', false); out.natKeep = me3.citizenships.slice().sort();
          s.citizenships = ['ru', 'jp']; const q = naturalizationQuote45(); out.q = { replace: q.replace, drop: q.drop93 && q.drop93.drop };
          const w = __cap(() => naturalizationMenu45(), /Гражданство/); __close(); out.natText = w && w.x;
          try { const rows = pathRows332(pathData332(s.country)); const r = rows.find(x => x.label === migr332T.dual); out.pathDual = r && [r.value, r.note]; } catch (e) { out.pathDual = String(e); }
          // Финал 309: курение и выгорание.
          const H = JSON.parse(JSON.stringify(s)); H.fix27593 = { sm: 12 * 34, bm: 12 * 7 }; H.habits78 = { smoke: { strength: 4 } }; H.dead = true;
          try { const F = finaleData309(H, H); out.facts = (F.all || []).map(x => x.k); out.titles = (F.titles || []).map(x => x.text); } catch (e) { out.finErr = String(e && e.stack || e).slice(0, 300); }
          return out;
        });
        check(R && R.ep != null && R.due0 === 'smoke' && R.due1 === null && R.due2 === 'smoke', '8. «Мдаа… это уже привычка» — раз за эпизод (новый эпизод — снова)', R);
        check(R && R.dinner === 0, '8. «Ужин без вас» — не больше 5 за жизнь', R);
        check(R && JSON.stringify(R.natDe) === JSON.stringify(['de', 'ru']) && JSON.stringify(R.natEs) === JSON.stringify(['es']) && JSON.stringify(R.natKeep) === JSON.stringify(['de', 'fr', 'ru']), '8. натурализация: прекращается только гражданство стран без двойного (новая страна без двойного — все)', R);
        check(R && Array.isArray(R.pathDual) && R.pathDual[0] === 'от одного придётся отказаться' && /от гражданства Японии придётся отказаться; гражданство России — сохранится/.test(R.pathDual[1]), '8. «Путь к гражданству»: от какого гражданства придётся отказаться, какое сохранится', R && R.pathDual);
        check(R && R.q && R.q.replace === false && JSON.stringify(R.q.drop) === '["jp"]' && /Гражданство Японии прекратится/.test(R.natText || ''), '8. окно гражданства говорит, какое гражданство прекратится', R && [R.q, (R.natText || '').slice(0, 400)]);
        check(R && R.facts && R.facts.includes('smoke93') && R.facts.includes('burn93') && R.titles.some(t => /с сигаретой|на износ/.test(t)), '8. финал 309: факт и титул о долгом курении и выгорании', R && [R.facts, R.titles, R.finErr]);
        check(!errors.length, '8. без ошибок', errors);
        await ctx.close();
      }
      // Предложения руководителя без ответа: настоящий careerOffer18 и месяцы (career18 переводит просроченные в 'expired').
      {
        const { pg, ctx, errors } = await page(browser, { country: 'tr' });
        const R = await ev(pg, () => {
          __adult(30); s.cash = c().cost * 5; window.layoffRisk231 = () => 0;
          const c0 = company18(); c0.performance = 80;
          const seen = new Set(), ev = [];
          for (let i = 0; i < 150 && !s.dead; i++) {
            __month(1); const cy = s.job && s.job.company18; if (!cy) continue;
            for (const o of cy.offers || []) if (!seen.has(o.id) && (o.kind === 'salary' || o.kind === 'promotion')) { seen.add(o.id); ev.push([cy.id, s.clock.ticks]); }
          }
          return { ev, st: ((s.job && s.job.company18 && s.job.company18.offers) || []).map(o => o.status) };
        });
        const gaps = [];let bad = null;
        for (let i = 1; i < (R.ev || []).length; i++) { if (R.ev[i][0] !== R.ev[i - 1][0]) continue; const run = R.ev.slice(0, i).filter(e => e[0] === R.ev[i][0]).length; const g = R.ev[i][1] - R.ev[i - 1][1]; gaps.push([run, g]); if (g < 12 * (1 + run) - 1) bad = [run, g]; }
        check(R && Array.isArray(R.ev) && R.ev.length >= 2 && R.ev.length <= 4 && !bad && gaps.length >= 1, '8. предложения руководителя без ответа (настоящие месяцы): каждое следующее — позже (12 × (1 + без ответа)), не больше трёх подряд', { ev: R.ev, gaps, bad, st: R.st });
        check(!errors.length, '8. предложения руководителя: без ошибок', errors);
        await ctx.close();
      }
      // «Близкие дома» 332: не тот, кто под стражей или в отъезде.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de' });
        const R = await ev(pg, () => {
          __adult(30);
          if (typeof homePeople332 !== 'function') return { none: 1 };
          const M = (s.people || []).find(p => p.role === 'Мать'); if (!M) return { noMom: 1 };
          const cc = s.country; const other = cc === 'de' ? 'fr' : 'de';
          const keepH = homeCountry332; window.homeCountry332 = () => other; M.country = other;
          const keepC = window.contactTick27527; window.contactTick27527 = () => -999;
          try {
            const a = homePeople332().some(p => p === M);
            const kb = window.busy278; window.busy278 = (p) => p === M ? 'в больнице' : '';
            const b = homePeople332().some(p => p === M); window.busy278 = kb;
            return { a, b };
          } finally { window.homeCountry332 = keepH; window.contactTick27527 = keepC; M.country = cc; }
        });
        check(R && (R.none || R.noMom || (R.a === true && R.b === false)), '8. «Близкие дома» 332: без тех, кто в больнице, в отъезде, под стражей (where278)', R);
        check(!errors.length, '8. близкие дома: без ошибок', errors);
        await ctx.close();
      }
    }
  } catch (e) { check(false, 'сбой теста', String(e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
