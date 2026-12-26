// Проверки сборки 273.10 «Окна близких, детей и быта» (fixes27310-data.js, fixes27310.js).
//   node tools/verify27310_windows.js            — с индексом цен 294
//   INF=off node tools/verify27310_windows.js    — без индекса
//   BASE=1 — index.html без fixes27310*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: последними перед forks306.js; офлайн-список, кэш, text_audit, director277-data; без Math.random и lookbehind.
//  1. Жить вместе: «Предложить жить вместе» — причина (другой город, доверие, повтор с датой), у доступной — согласие
//     около N% по формуле requestHousehold54; «Обсудить съезд» — повтор с датой; «Обсудить совместную жизнь» — доверие.
//  2. Свидания подростка и встречи: «Встреча уже назначена» / «Следующая встреча — с …», отказ — «Позвать снова можно с …»,
//     согласие около N% совпадает с броском planMeeting53; «Предложить встречаться» — с причиной.
//  3. Гражданство: «подать можно с …», «Повторная подача — с …».
//  4. Творческая заявка: карточка, шанс = creativeCheck47, серая кнопка с причиной.
//  5. «Возраст и помощь»: причины и даты, согласие около N%, отказ не молчит.
//  6. Подарок транспорта 13-летнему: содержание до 18 оплачивают родители, а не «вы».
//  7. Секция ребёнка: «Бросить секцию» — запись, реакция (доверие по подсказке), архив; прежние кнопки работают.
//  8. Кружок героя-ребёнка: «Выйти из клуба» → «Бросить кружок?» → запись с реакцией взрослого.
//  9. Лагерь: «Смена» — карточка, «Отменить» — запись «Смена отменена», память p.camps307.cancel27310, реакция.
// 10. Языковая программа: отмена до отъезда — «Языковая программа отменена», программа не списывалась, взнос — нет.
// 11. Отрисовка ничего не пишет и не тратит случайные числа; кнопки окон — без ошибок.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27310(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27310, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await det.install(ctx);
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
  await det.beforeBirth(pg);
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__toasts = []; const t0 = window.toast; window.toast = function (m, ...r) { window.__toasts.push(String(m)); try { return t0.call(this, m, ...r); } catch (e) {} };
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, age = s.age, gender = 'f') => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = 60; p.age = age; p.alive = true; p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; p.inner.affection = 60; } return p; };
    window.__kid = (age = 9, gender = 'f') => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player']; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.gender = gender; k.inner.trust = 70; k.inner.strain = 5; childState55(k); return k;
    };
    window.__adult = (age = 34) => { __grow(age); s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 6; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 6; s.pending = []; s.clock.running = false; s.illness = null; };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal .options button, #modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__why = re => { const b = __btn(re); return b ? { disabled: b.disabled, why: b.querySelector('.why273')?.textContent || '', small: [...b.querySelectorAll('small')].map(x => x.textContent.replace(/\s*\n\s*/g, ' · ')).join(' | ') } : null; };
    window.__click = re => { const b = __btn(re); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.__card = () => !!document.querySelector('#modal .top273');
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27310*.js' : 'код: fixes27310*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27310-data.js'), j = order.indexOf('fixes27310.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes27574.js') && d > order.indexOf('fixes2738.js') && d > order.indexOf('fixes27570.js') && j === d + 1 && (k === j + 1 || require('./order_check').tail(order, j, k) /* 275.76, 275.75: общая проверка порядка */), '0. fixes27310-data.js и fixes27310.js — последними, сразу перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27310.js') && off.includes('fixes27310-data.js') && JSON.stringify(off) === raw && !/\n/.test(raw), '0. offline-assets.json: оба файла, одна строка');
      check(BASE || /life-offline-(317\.(2[2-9]|[3-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.22 или новее)');
      const audit = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27310-data\.js'/.test(audit) && /MARKUP_FILES = \{[^}]*'fixes27310-data\.js'/.test(audit), '0. fixes27310-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /Секция брошена\|Смена отменена/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. классы записей — строкой в director277-data.js');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27310.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27310/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /273\.10/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-273.txt'), 'utf8')) && /verify27310_windows/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-273.txt, release-suite.sh');
    }

    const { pg, ctx, errors } = await page(browser, { country: 'es' });

    // ---------- 1. Жить вместе ----------
    {
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const P = __person('Партнер', 30, 'm'); P.cohabit = false; P.inner.trust = 70; P.inner.strain = 10;
        P.city18 = cities[s.country].find(x => x !== residenceCity()) || 'Другой';
        const T = () => { talk(P.id); if (__btn(/^Обсудить планы и границы сейчас$/)) __click(/^Обсудить планы и границы сейчас$/); };
        T(); out.far = __why(/^Предложить жить вместе$/); __close();
        P.city18 = residenceCity(); P.inner.trust = 40;
        T(); out.trust = __why(/^Предложить жить вместе$/); __close();
        P.inner.trust = 70; family54().retry[P.id + ':cohabit'] = s.clock.ticks + 2;
        T(); out.retry = __why(/^Предложить жить вместе$/); __close();
        householdMenu54(); out.house = __why(/^Обсудить съезд$/); __close();
        family54().retry[P.id + ':cohabit'] = 0;
        T(); out.ok = __why(/^Предложить жить вместе$/); __close();
        out.want = Math.round(bounded(.45 + P.inner.trust / 180 - P.inner.strain / 200, .1, .95) * 100) + '%';
        const F = __person('Друг', 30, 'f'); F.inner.trust = 30;
        familyHouseholdPerson270(F.id); out.fam = __why(/^Пригласить к себе$/); __close();
        return out;
      });
      if (r.error) check(false, '1. сценарий', r);
      else {
        check(r.far?.disabled && /другом городе/.test(r.far.why), '1. партнёр в другом городе — «Предложить жить вместе» серая с причиной', r.far);
        check(r.trust?.disabled && /Доверие 40/.test(r.trust.why), '1. мало доверия — причина с числом', r.trust);
        check(r.retry?.disabled && /^Снова заговорить о быте — с /.test(r.retry.why), '1. повтор после отказа — дата', r.retry);
        check(r.house?.disabled && /^Снова заговорить о быте — с /.test(r.house.why), '1. «Обсудить съезд» в «Быт и договорённости» — тот же срок', r.house);
        check(r.ok && !r.ok.disabled && r.ok.small.includes('согласие около ' + r.want), '1. доступная — «согласие около N%» по формуле requestHousehold54', r);
        check(r.fam?.disabled && /пока не хочет жить вместе: доверие 30/.test(r.fam.why), '1. «Обсудить совместную жизнь» — причина у «Пригласить к себе»', r.fam);
      }
    }

    // ---------- 2. Встречи ----------
    {
      const r = await ev(pg, () => {
        const out = {}; __close();
        const F = __person('Друг', s.age, 'f'); F.bond = 54; F.inner.trust = 60;
        const kind = Object.keys(meetingKinds53).find(k => !meetingKinds53[k].romantic && !meetingKinds53[k].intimate && !meetingKinds53[k].couple && !meetingWhy53(F, k).length);
        out.kind = kind;
        meetingList255(F.id, false); const name = meetingKinds53[kind].name; out.hint = __why(new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')); __close();
        const pr = bounded(.3 + F.bond / 180, .3, .95); out.want = Math.round(pr * 100) + '%';
        const R = Math.random;
        Math.random = () => Math.min(.999, pr + .002); const t0 = __toasts.length; out.no = planMeeting53(F.id, kind); Math.random = R;
        out.log = __toasts.slice(t0).join(' | ');
        out.after = meetingWhy53(F, kind);
        F.meetingAfter53 = 0;
        Math.random = () => Math.max(0, pr - .002); out.yes = planMeeting53(F.id, kind); Math.random = R;
        out.booked = meetingWhy53(F, kind);
        return out;
      });
      if (r.error) check(false, '2. сценарий', r);
      else {
        check(r.hint && r.hint.small.includes('согласие около ' + r.want), '2. встреча с другом — «согласие около N%»', r);
        check(r.no === false && /Позвать снова можно с /.test(r.log), '2. отказ — «Позвать снова можно с …»', r);
        check(r.after.some(w => /^Следующая встреча — с /.test(w)), '2. после отказа — «Следующая встреча — с …»', r.after);
        check(r.yes !== false && r.booked.includes('Встреча уже назначена'), '2. бросок чуть ниже показанного шанса — согласие; назначено — «Встреча уже назначена»', r);
      }
    }

    // ---------- 3. Гражданство ----------
    {
      const r = await ev(pg, () => {
        const q = naturalizationQuote45(); documents45().nextNaturalization = s.clock.ticks + 5; const q2 = naturalizationQuote45(); documents45().nextNaturalization = 0;
        return { a: q.reasons, b: q2.reasons };
      });
      check(!r.error && r.a.some(w => /^До минимального срока ещё \d+ мес\. — подать можно с /.test(w)), '3. гражданство: «… — подать можно с …»', r);
      check(!r.error && r.b.some(w => /^Повторная подача — с /.test(w)), '3. гражданство: «Повторная подача — с …»', r);
    }

    // ---------- 4. Творческая заявка ----------
    {
      const r = await ev(pg, () => {
        const out = {}; __close();
        const list = creativeMarket47(); const hard = list.find(o => creativeCheck47(o).why.length), easy = list.find(o => !creativeCheck47(o).why.length);
        if (hard) { offerMenu47(hard.id); out.hardCard = __card(); out.hard = __why(/^(Подать заявку|Записаться на пробы) · 2 ч\/нед\.$/); out.hardWant = creativeCheck47(hard).why[0]; out.hardText = __modal(); __close(); }
        if (easy) { offerMenu47(easy.id); out.easy = __why(/^(Подать заявку|Записаться на пробы) · 2 ч\/нед\.$/); out.want = Math.round(creativeCheck47(easy).probability * 100) + '%'; out.easyText = __modal(); __close(); }
        return out;
      });
      if (r.error) check(false, '4. сценарий', r);
      else {
        check(r.hardCard && r.hard?.disabled && r.hard.why === r.hardWant && r.hardText.includes('Не хватает'), '4. требования не выполнены — карточка, «Не хватает», причина у серой кнопки', r);
        check(!r.easy || !r.easy.disabled && r.easy.small.includes('шанс около ' + r.want) && r.easyText.includes(r.want), '4. доступная заявка — шанс = creativeCheck47', r);
      }
    }

    // ---------- 5. Возраст и помощь ----------
    {
      const r = await ev(pg, () => {
        const out = {}; __close(); __adult(45);
        const M = __person('Мать', 80, 'f'); M.inner.trust = 60; M.inner.strain = 10;
        const a = updateAging58(M); a.need = 5; a.independence = 50; M.privateCash = 0;
        const B = __person('Брат', 48, 'm'); B.inner.trust = 60; B.inner.strain = 0; if (B.bio27) B.bio27.health = 90; familyState27();
        s.cash = 0;
        elderMenu58(M.id);
        out.pay = __why(/^Нанять помощника · /); out.self = __why(/^Обсудить помощника за счёт близкого$/); out.rel = __why(/^Договориться с родственником · /);
        const H0 = elderHelpers58(M)[0]; out.relWant = Math.round(bounded(.3 + (H0.inner?.trust || 50) * .006 - (H0.inner?.strain || 0) * .003, .2, .95) * 100) + '%';
        out.text = __modal();
        const R = Math.random; Math.random = () => .999; window.__calm27575Off = true; /* 275.75: согласие — по h2752; исход теста задаёт Math.random */
        const t0 = __toasts.length; out.clicked = __click(/^Договориться с родственником · /); Math.random = R; window.__calm27575Off = false;
        out.toast = __toasts.slice(t0).join(' | ');
        __close();
        elderMenu58(M.id); out.relAfter = __why(/^Договориться с родственником · /); __close();
        return out;
      });
      if (r.error) check(false, '5. сценарий', r);
      else {
        check(r.pay?.disabled && /^Не хватает денег: помощник стоит /.test(r.pay.why), '5. «Нанять помощника» без денег — причина с ценой', r.pay);
        check(r.self?.disabled && /своих денег на помощника не хватает/.test(r.self.why), '5. «Помощник за счёт близкого» — причина', r.self);
        check(r.rel && r.rel.small.includes('согласие около ' + r.relWant), '5. «Договориться с родственником» — согласие около N% по формуле setElderCare58', r);
        check(r.clicked && /пока не согласен\. Снова обсудить — с /.test(r.toast), '5. отказ родственника не молчит — тост с датой', r);
        check(r.relAfter?.disabled && /^Снова обсудить — с /.test(r.relAfter.why), '5. после отказа — серая с датой повтора', r.relAfter);
      }
    }

    // ---------- 6. Подарок транспорта 13-летнему ----------
    {
      const { pg: pg2, errors: e2 } = await page(browser, { country: 'nl', age: '0', seed: 27311 });
      const r = await ev(pg2, () => {
        __grow(13); const out = {};
        const P = parents17().filter(p => p.alive); for (const p of P) { p.inner.trust = 80; p.privateCash = countries[p.country].cost * 5; }
        const q = offerVehicleGift56(P[0], true);
        out.q = !!q;
        if (q) { vehicleGiftMenu56(q.id); out.text = document.querySelector('#modal')?.textContent || ''; __close(); }
        out.n = P.length;
        return out;
      });
      if (r.error) check(false, '6. сценарий', r);
      else {
        check(r.q && !/оплачиваете вы/.test(r.text) && /До 18 лет (содержание )?(оплачивает|оплачивают) /.test(r.text) && /с 18 — вы|потом — вы/.test(r.text), '6. подарок 13-летнему: содержание до 18 платят родители, потом — вы', r.text?.slice(0, 900));
      }
      check(!e2.length, '6. ошибок нет', e2.slice(0, 3));
    }

    // ---------- 7. Секция ребёнка ----------
    {
      const r = await ev(pg, () => {
        const out = {}; __close(); __adult(38); s.cash = c().cost * 6;
        const K = __kid(9, 'f'); const a = childState55(K); a.fatigue = 30;
        const type = Object.keys(clubsCatalog19).find(t => clubAgeForChild55(K, t) && clubsCatalog19[t].fee > 0);
        a.interests = [type, ...a.interests.filter(x => x !== type)];
        a.clubs.push({ id: 'cc1', type, country: K.country, city: K.city18, status: 'active', joined: s.clock.ticks - 10, lastPaid: -1, sessions: 14 });
        childOverview55(K.id);
        out.clubName = clubsCatalog19[type].name;
        out.inList = __labels().includes(out.clubName);
        __click(new RegExp('^' + out.clubName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
        out.win = __modal(); out.labels = __labels(); out.quit = __why(/^Бросить секцию$/); out.resume = __why(/^Возобновить$/);
        const trust0 = K.inner.trust, stop = __rand();
        out.clicked = __click(/^Бросить секцию$/);
        out.rand = stop();
        out.dTrust = Math.round(K.inner.trust - trust0);
        out.inClubs = a.clubs.some(m => m.id === 'cc1'); out.archived = (a.clubArchive67 || []).some(m => m.id === 'cc1' && m.status === 'left');
        out.rec = s.log.find(e => /^Секция брошена · /.test(e.title));
        out.recText = out.rec?.text || '';
        __close();
        // Пауза — прежняя кнопка
        a.clubs.push({ id: 'cc2', type, country: K.country, city: K.city18, status: 'active', joined: s.clock.ticks, lastPaid: -1, sessions: 1 });
        childOverview55(K.id); __click(new RegExp('^' + out.clubName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')); __click(/^Приостановить$/);
        out.paused = a.clubs.find(m => m.id === 'cc2')?.status; __close();
        return out;
      });
      if (r.error) check(false, '7. сценарий', r);
      else {
        check(r.inList && /Участие в секции/.test(r.win) && r.labels.includes('Бросить секцию'), '7. «Участие в секции» — есть «Бросить секцию»', r);
        check(r.quit && /расстроится.* · доверие −2/.test(r.quit.small), '7. любимая секция — подсказка «расстроится · доверие −2»', r.quit);
        check(r.resume?.disabled && r.resume.why === 'Секция и так идёт', '7. «Возобновить» у идущей — серая с причиной', r.resume);
        check(r.clicked && r.dTrust === -2 && !r.inClubs && r.archived, '7. бросили — доверие −2, секция в архиве', r);
        check(/Это же моё любимое/.test(r.recText) && /больше не ходит/.test(r.recText), '7. запись «Секция брошена · Имя» с реакцией', r.rec);
        check(r.rand === 0, '7. «Бросить секцию» случайных чисел игры не тратит', r.rand);
        check(r.paused === 'paused', '7. «Приостановить» — как раньше', r.paused);
      }
    }

    // ---------- 8. Кружок героя-ребёнка ----------
    {
      const { pg: pg3, errors: e3 } = await page(browser, { country: 'es', age: '0', seed: 27312 });
      const r = await ev(pg3, () => {
        __grow(12); const out = {};
        for (const p of parents17()) { p.privateCash = countries[p.country].cost * 5; }
        const type = Object.keys(clubsCatalog19).find(t => clubAge23(t) && clubsCatalog19[t].fee > 0);
        joinClub19(type); __close();
        const m = clubState19().memberships.find(x => x.type === type); m.joined = s.clock.ticks - 8;
        clubDetail19(m.id); out.labels = __labels();
        __click(/^Выйти из клуба$/); out.win = __modal(); out.labels2 = __labels();
        __click(/^Бросить кружок$/);
        out.status = m.status; out.rec = s.log[0]?.title + ' | ' + s.log[0]?.text;
        // свидания подростка
        __close(); __grow(16); s.orientation = 'hetero';
        const T = __person('Знакомый', 16, s.gender === 'f' ? 'm' : 'f'); T.orientation = 'hetero'; T.teen54 = { dates: 0, mutual: false };
        out.elig = teenEligible54(T);
        teenDateMenu54(T.id); out.pair = __why(/^Предложить встречаться$/); out.walk = __why(/^Позвать погулять$/); __close();
        out.planned = planTeenDate54(T.id, 'walk'); out.booked = teenWhy68(T, 'walk');
        s.clock.tasks = s.clock.tasks.filter(x => x.person54 !== T.id); out.next = teenWhy68(T, 'walk');
        return out;
      });
      if (r.error) check(false, '8. сценарий', r);
      else {
        check(/Бросить кружок\?/.test(r.win) && r.labels2.includes('Бросить кружок') && r.labels2.includes('Остаться') && /Пройденное и знакомства останутся/.test(r.win), '8. герой-ребёнок: «Выйти из клуба» → окно «Бросить кружок?»', r);
        check(r.status === 'left' && /^Вы вышли из клуба \| .*(«|только кивает)/.test(r.rec), '8. кружок брошен, в записи — реакция взрослого', r);
        check(r.elig && r.pair?.disabled && /Нужно завершить два свидания|Пока нет взаимной симпатии/.test(r.pair.why), '8. подросток: «Предложить встречаться» серая с причиной', r.pair);
        check(r.walk && !r.walk.disabled && /2 ч\/нед\. · без расходов/.test(r.walk.small), '8. подросток: у прогулки — часы и деньги', r.walk);
        check(r.planned && r.booked === 'Встреча уже назначена' && /^Следующая встреча — с /.test(r.next), '8. подросток: «Встреча уже назначена», потом «Следующая встреча — с …»', r);
      }
      check(!e3.length, '8. ошибок нет', e3.slice(0, 3));
    }

    // ---------- 9. Лагерь ----------
    {
      const r = await ev(pg, () => {
        const out = {}; __close(); s.cash = c().cost * 6;
        const K = __kid(10, 'm'); const a = childState55(K);
        const list = upcoming307(s.country).filter(sh => !why307(K.id, sh).length);
        const sh = list.find(x => fit307(K, x).wish === 'yes') || list[0];
        out.sh = !!sh; if (!sh) return out;
        a.interests = [...(camps307Kinds[sh.kind].interest || [])];
        out.wish = fit307(K, sh).wish;
        const camp = book307(K.id, sh, {}); out.camp = !!camp;
        campsMenu54();
        const L = K.name + ' · ' + countries[camp.country].name;
        __click(new RegExp('^' + L.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
        out.win = __modal(); out.card = __card(); out.cancel = __why(/^Отменить$/);
        const trust0 = K.inner.trust;
        __click(/^Отменить$/);
        out.status = camp.status; out.dTrust = Math.round(K.inner.trust - trust0);
        out.mem = K.camps307?.cancel27310 || null;
        out.rec = s.log.find(e => /^Смена отменена · /.test(e.title));
        __close();
        return out;
      });
      if (r.error) check(false, '9. сценарий', r);
      else if (!r.sh) check(false, '9. нет смены для записи', r);
      else {
        check(r.card && /Отъезд/i.test(r.win) /* 436: «Масло» — заглавными */ && /спишется при отъезде/.test(r.win) && r.cancel && !r.cancel.disabled, '9. «Смена» — карточка: отъезд, цена списывается при отъезде, «Отменить»', r);
        check(r.status === 'cancelled' && r.rec && /вы отменили смену/.test(r.rec.text), '9. отмена — запись «Смена отменена · Имя»', r.rec);
        check(r.mem && r.mem.n === 1 && r.mem.name, '9. память p.camps307.cancel27310', r.mem);
        check(r.wish !== 'yes' || r.dTrust === -2 && /расстроится · доверие −2/.test(r.cancel.small), '9. ребёнок ждал смену — доверие −2, как в подсказке', r);
      }
    }

    // ---------- 10. Языковая программа ----------
    {
      const r = await ev(pg, () => {
        const out = {}; __close(); __adult(30); s.job = null; s.cash = c().cost * 6; s.clock.tasks = [];
        /* 275.89: ребёнок из §9 младше 12 — с 275.77 программе нужен присмотр (няня), иначе страны не находится */
        if (typeof setKids27577 === 'function') setKids27577({ who: 'nanny' });
        const cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.find(x => x !== s.country && !languageStayWhy53(x, 1).length);
        out.cc = cc; if (!cc) return out;
        const c0 = s.cash; out.applied = applyLanguageStay53(cc, 1); out.fee = c0 - s.cash;
        const t = languageStays53().trips.at(-1); out.tfee = t.fee;
        languageStayMenu53(); __click(new RegExp('^' + countries[cc].name + ' · 1 мес\\.$'));
        out.win = __modal(); out.card = __card(); out.cancel = __why(/^Отменить заявку$/);
        const c1 = s.cash; __click(/^Отменить заявку$/);
        out.back = s.cash - c1; out.status = t.status;
        out.rec = s.log[0]?.title + ' | ' + s.log[0]?.text;
        __close();
        return out;
      });
      if (r.error || !r.cc) check(false, '10. сценарий', r);
      else {
        check(r.card && /взнос за заявку .* не вернётся · программа ещё не оплачена/.test(r.cancel?.small || ''), '10. окно программы — карточка, у «Отменить заявку» — что вернётся', r);
        check(r.status === 'cancelled' && /^Языковая программа отменена \| /.test(r.rec) && /не была оплачена/.test(r.rec) && !/Вы дома/.test(r.rec), '10. отмена до отъезда — правдивая запись', r.rec);
        check(r.back === 0 && r.fee > 0, '10. денег не двигали: взнос за заявку — уже уплачен, программа не списывалась', r);
      }
    }

    // ---------- 11. Отрисовка ----------
    {
      const r = await ev(pg, () => {
        __close(); const b = SNAP(), stop = __rand(); render(); render(); const n = stop(), a = SNAP();
        const diff = []; if (a !== b) { const A = JSON.parse(a), B = JSON.parse(b); const walk = (x, y, p) => { if (diff.length > 8 || JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else diff.push(p + ': ' + String(JSON.stringify(y)).slice(0, 80) + ' → ' + String(JSON.stringify(x)).slice(0, 80)); }; walk(A, B, 's'); }
        return { pure: a === b, n, diff };
      });
      check(!r.error && r.pure && r.n === 0, '11. отрисовка ничего не пишет и не тратит случайных чисел', r);
      check(!errors.length, '11. ошибок на странице нет', errors.slice(0, 5));
      const cls = await ev(pg, () => [recordClass277('Секция брошена · Нина', 'Дети', false, [], null), recordClass277('Смена отменена · Нина', 'Дети', false, [], null),
        recordClass277('Смена отменена · Нина', 'Лагерь', false, [], null), recordClass277('Языковая программа отменена', 'Учёба', false, [], null)]);
      check(!BASE && JSON.stringify(cls) === JSON.stringify(['answer', 'answer', 'ordinary', 'answer']), '11. классы записей: свои — ответ, «Смена отменена» 307 (тег «Лагерь») — как было', cls);
    }
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
