// Проверки сборки 323 «Зеркальность: симметрия глаголов» (mirror323-data.js, mirror323.js).
//   node tools/verify323_mirror.js            — с индексом цен 294
//   INF=off node tools/verify323_mirror.js    — без индекса
//   BASE=1 — index.html без mirror323*.js: проверки нового поведения падают (так было до 323).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, director ?v и правила записей, text_audit, без Math.random и lookbehind.
//  1. Съехаться: одна проверка у инициативы партнёра и у вашего «Обсудить съезд» (жильё, доверие, жилец); ответ партнёра —
//     шанс на кнопке = исход (h2752), Math.random не тратится; итог — как у инициативы (жилец вашего жилья).
//  2. Издалека: партнёр в другом городе сам предлагает и переезжает к вам (inviteMove за свой счёт); «Пригласить
//     переехать к себе» — согласие числом = исход; партнёр в другой стране — «Переехать к партнёру · Город».
//  3. «Позвать в гости · Имя»: причины, число = исход, угощение сразу и возвращается при отмене (prepaid27573), дело
//     через окно недели, приезд — запись «Гости · Имя», близость.
//  4. «Предложить год подготовки»: та же проверка, что у инициативы 'children' («больше детей не будет»), хочет — да,
//     не хочет — уговор 275.86 (число = исход).
//  5. Герой-ребёнок: «Попроситься к другу», «Попроситься в лагерь», секция через ответ родителя — число = исход.
//  6. Отрисовка и окна не пишут, случайные числа игры не тратятся, NaN нет.
//  7. Находки проверки 323 (Опус xhigh): причины детей явно, обходы проверки съезда, гости и сбор партнёра, мелочи.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="mirror323(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 323, gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await require('./det27567.js').install(ctx); // 275.90: зерно жизни не зависит от нагрузки машины (сверка №13)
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
    if (window.__now0) window.__now0();
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; } return p; };
    window.__adult = (age = 32) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__kid = (age = 10) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 70, 38, 'f'), F = __person('Отец', 70, 40, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      delete s.clubs19;
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    // Захват окна: заголовок, текст и варианты, которые дошли до show (со всеми подменами).
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 2; P.cohabit = false; P.inner.trust = o.trust ?? 70; P.inner.strain = o.strain ?? 10; return P; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без mirror323*.js' : 'код: mirror323*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const w = order.indexOf('where2781.js'), d = order.indexOf('mirror323-data.js'), j = order.indexOf('mirror323.js'), k = order.indexOf('forks306.js');
      check(BASE || d === w + 1 && j === d + 1 && k > j && ORD.tail(order, j, k), '0. mirror323-data.js и mirror323.js — сразу после where2781.js, последними перед forks306.js', order.slice(Math.max(0, w - 1), k + 2));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['mirror323.js', 'mirror323-data.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(6[2-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.62 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(6[2-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js ?v=317.62 или новее');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'mirror323-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'mirror323-data\.js'/.test(ta), '0. mirror323-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('mirror323.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /mirror323/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-323.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/mirror/inventory-323.md')), '0. CLAUDE.md, CHANGES-323.txt, инвентаризация');
      const dd = D('director277-data.js');
      check(BASE || /323: зеркальность/.test(dd) && /personKey277=\/\^\([^\n]*\|Переезжает к вам\|/.test(dd), '0. director277-data.js: записи 323 — ответ, ключ по человеку');
    }

    // ---------- 1–4. Взрослый герой ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(32);
        const P = __partner();
        // --- 1. одна проверка ---
        out.both0 = [can323('cohabit', P, 'player'), can323('cohabit', 'player', P), initiativeWhy68(P, 'cohabit')];
        P.inner.trust = 40;
        out.trust = [initiativeWhy68(P, 'cohabit'), can323('cohabit', 'player', P)];
        P.inner.trust = 70;
        const H = { ...s.housing }; s.housing.mode = 'parents';
        out.house = [initiativeWhy68(P, 'cohabit'), can323('cohabit', 'player', P)];
        Object.assign(s.housing, H);
        talk(P.id); { const b = [...document.querySelectorAll('#modal button')].find(b => /Обсудить планы и границы сейчас/.test(b.textContent)); if (b) b.click(); }
        { const b = [...document.querySelectorAll('#modal button')].find(b => (typeof optLabel273 === 'function' ? optLabel273(b) : b.childNodes[0]?.textContent?.trim()) === 'Предложить жить вместе');
          out.talkOpt = b ? { disabled: b.disabled, hint: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | ') } : null; }
        if ($('#modal').open) closeModal();
        out.fam = (__cap(() => familyHouseholdPerson270(P.id))?.o || []).find(o => o.label === 'Пригласить к себе') || null;
        out.house54 = __cap(() => householdMenu54());
        out.house54Opt = (out.house54?.o || []).find(o => o.label === 'Обсудить съезд') || null;
        // --- ответ = число на кнопке, Math.random не тратится ---
        const x = cohabitChance27310(P), v = h2752('323|coh|' + P.id + '|' + s.clock.ticks);
        const r0 = __rand(); const ok = requestHousehold54('cohabit', true); out.cohRand = r0();
        out.coh = { ok, want: v < x, x, v, cohabit: !!P.cohabit, occ: s.housing.occupant === P.id };
        // --- 2. партнёр в другом городе сам предлагает ---
        const Q = __partner({ g: 'f' }); P.alive = false; P.role = 'Бывший партнер'; P.cohabit = false; s.housing.occupant = null;
        const other = cities[s.country].find(c => c !== residenceCity());
        Q.city18 = other;
        out.farWhy = initiativeWhy68(Q, 'cohabit');
        const z = initiatives68(); z.offers = []; z.cooldowns = {};
        const q = offerInitiative68(Q, 'cohabit');
        out.farQ = !!q;
        out.farMenu = q ? __cap(() => initiativeMenu68(q.id)) : null;
        if (q) respondInitiative68(q.id, true);
        const t = s.clock.tasks.find(t => t.kind === 'inviteMove' && t.personId === Q.id);
        out.farTask = t ? { far: t.far323, hours: t.hours, dur: t.duration, city: t.city } : null;
        out.farRec = s.log[0]?.title;
        if (t) { t.progress = t.duration; finishTask(t); }
        out.farDone = { cohabit: !!Q.cohabit, city: Q.city18 === residenceCity(), occ: s.housing.occupant === Q.id, state: t?.state };
        // --- «Пригласить переехать к себе»: число = исход ---
        Q.cohabit = false; s.housing.occupant = null; Q.city18 = other; Q.inviteAfter = 0;
        const fx = cl => Math.max(.15, Math.min(.95, cl));
        const fo = fx(.3 + Q.inner.trust * .004 + (Q.want === 'travel' ? .15 : Q.want === 'roots' ? -.2 : 0));
        out.follow54 = __cap(() => householdMenu54());
        const fv = h2752('323|follow|' + Q.id + '|' + s.clock.ticks);
        const fok = inviteFollow61(Q.id, s.country, residenceCity());
        out.follow = { ok: !!fok, want: fv < fo, fo, fv };
        for (const tt of s.clock.tasks.filter(tt => tt.kind === 'inviteMove')) tt.state = 'cancelled';
        // --- партнёр в другой стране ---
        const cc2 = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.find(c => c !== s.country && cities[c]);
        Q.country = cc2; Q.city18 = cities[cc2][0]; Q.inner.trust = 70;
        out.abroad54 = __cap(() => householdMenu54());
        Q.country = s.country; Q.city18 = residenceCity();
        // --- 3. гости ---
        const F = __person('Друг', 70, 33, 'f'); F.city18 = other; F.privateCash = c().cost; F.inner.trust = 70;
        out.dist = __cap(() => meetingsMenu53(F.id));
        out.distOpt = (out.dist?.o || []).find(o => /^Позвать (к себе )?в гости/.test(o.label)) || null;
        out.gm = __cap(() => guestMenu323(F.id));
        const near = __person('Друг', 70, 33, 'm');
        out.nearWhy = can323('guest', 'player', near);
        // Ищем по тику приглашение, которое согласится, и одно, которое нет (число = исход).
        const go = [], gx = guestOdds323(F, false);
        const cash0 = s.cash, T0 = s.clock.ticks;
        let yes = null, no = null;
        for (let i = 0; i < 40 && (!yes || !no); i++) {
          s.clock.ticks = T0 + i; delete s.mirror323?.guest?.[F.id];
          const g = s.mirror323?.guest?.[F.id]?.n || 0, vv = h2752('323|guest|' + F.id + '|' + s.clock.ticks + '|' + g);
          if (vv < gx && !yes) yes = s.clock.ticks; else if (vv >= gx && !no) no = s.clock.ticks;
        }
        s.clock.ticks = no; const nRes = guestAsk323(F.id, false); out.gNo = { res: nRes, rec: s.log[0]?.title, why: can323('guest', 'player', F) };
        delete s.mirror323.guest[F.id];
        s.clock.ticks = yes; s.cash = cash0; const R1 = __rand(); const yRes = guestAsk323(F.id, false); out.gRand = R1();
        const gt = s.clock.tasks.find(t => t.kind === 'guest323');
        out.gYes = { res: yRes, task: !!gt, paid: Math.round(cash0 - s.cash), hosp: hosp323(), prepaid: !!gt?.paid27573, rec: s.log[0]?.title, busy: can323('guest', 'player', F) };
        out.gCommitted = committed278(F, s.clock.ticks, s.clock.ticks + 1);
        const aff0 = F.inner.affection;
        if (gt) { gt.progress = gt.duration; __room(); finishTask(gt); }
        out.gDone = { state: gt?.state, rec: s.log[0]?.title, text: s.log[0]?.text, aff: F.inner.affection - aff0 };
        s.clock.ticks = T0;
        // --- 4. год подготовки ---
        Q.childrenWish = 'yes'; Q.childConsent = false;
        // 275.90: желание партнёра — и в предпочтениях 277.2 (иначе оно выпадает по зерну жизни, тест мигал).
        try { prefsOwn2772(Q).kids = kidsOf27547(Q).length + 1; } catch (e) {}
        out.prepSure = __cap(() => prepMenu65());
        out.kidsSame = [can323('children', Q, 'player'), can323('children', 'player', Q)];
        Q.noKids27561 = { tick: s.clock.ticks, by: 'player', n: 0, ok: 'accepted' };
        out.noKids = [initiativeWhy68(Q, 'children'), can323('children', 'player', Q)];
        delete Q.noKids27561;
        Q.childrenWish = 'no';
        try { prefsOwn2772(Q).kids = 0; } catch (e) {}
        out.prepNo = __cap(() => prepMenu65());
        const pr = persuade27586(Q, 'kids323', { imp: mirror323Cfg.kids.imp + mirror323Cfg.kids.no, comp: mirror323Cfg.kids.comp });
        const R2 = __rand(); kidsAsk323(Q.id); out.kRand = R2();
        out.kids = { out: pr.out, prep: parentState65().prep?.status || null, wish: Q.childrenWish, mem: s.mirror323?.kids?.[Q.id] || null, rec: s.log[0]?.title };
        // --- 6. отрисовка и окна не пишут ---
        render(); const sn = SNAP(); const R3 = __rand();
        __cap(() => guestMenu323(F.id)); __cap(() => kidsHint323(Q)); can323('cohabit', 'player', Q); can323('guest', 'player', F);
        out.readRand = R3(); out.read = SNAP() === sn; out.readD = __diff(sn, SNAP());
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '1–4. сценарий взрослого героя', r.error);
      else {
        note('съехаться: ' + JSON.stringify(r.coh) + ' · «Обсудить съезд»: ' + JSON.stringify(r.house54Opt));
        check(r.both0.every(x => x === ''), '1. одна проверка: партнёр и вы — обе стороны можно', r.both0);
        check(r.trust[0] && r.trust[0] === r.trust[1] && /Доверие 40/.test(r.trust[0]), '1. мало доверия — одна причина у инициативы партнёра и у вас', r.trust);
        check(r.house[0] && r.house[0] === r.house[1] && /своё или съёмное/.test(r.house[0]), '1. нет своего жилья — одна причина у обеих сторон', r.house);
        check(r.talkOpt && !r.talkOpt.disabled && /согласие/.test(r.talkOpt.hint), '1. «Предложить жить вместе» — доступна с согласием', r.talkOpt);
        check(r.house54Opt && /согласие \d+%/.test(r.house54Opt.hint), '1. «Обсудить съезд» — согласие числом', r.house54Opt);
        check(r.fam && !r.fam.disabled && r.fam.hint === r.house54Opt?.hint, '1. «Пригласить к себе» из карточки партнёра — тот же разговор и то же число', [r.fam, r.house54Opt]);
        check(r.coh.ok === r.coh.want, '1. ответ партнёра = число на кнопке (h2752)', r.coh);
        check(r.cohRand === 0, '1. Math.random не тратится', r.cohRand);
        check(!r.coh.ok || r.coh.cohabit && r.coh.occ, '1. согласие — как у инициативы: живёте вместе, партнёр — жилец вашего жилья', r.coh);
        check(r.farWhy === '', '2. партнёр в другом городе может сам предложить съехаться', r.farWhy);
        check(r.farQ && r.farMenu && /хочет переехать к вам/.test(r.farMenu.x), '2. окно инициативы: «… хочет переехать к вам: Город»', r.farMenu);
        check(r.farTask && r.farTask.far === 1 && r.farTask.hours === 0 && r.farTask.dur === 3, '2. «Согласиться» — партнёр сам собирается три месяца (inviteMove без ваших часов)', r.farTask);
        check(/^Переезжает к вам · /.test(r.farRec || ''), '2. запись «Переезжает к вам · Имя»', r.farRec);
        check(r.farDone.cohabit && r.farDone.city && r.farDone.occ && r.farDone.state === 'completed', '2. переезд завершён: живёте вместе в вашем городе', r.farDone);
        check(r.follow.ok === r.follow.want, '2. «Пригласить переехать к себе»: согласие = число (h2752)', r.follow);
        const fo = (r.follow54?.o || []).find(o => o.label === 'Пригласить переехать к себе');
        check(fo && /согласие \d+%/.test(fo.hint), '2. в «Быт и договорённости» — согласие числом', fo);
        const ab = (r.abroad54?.o || []).find(o => /^Переехать к партнёру · /.test(o.label));
        check(!!ab && !ab.disabled, '2. партнёр в другой стране — «Переехать к партнёру · Город»', r.abroad54?.o);
        check(r.distOpt && !r.distOpt.disabled && /согласие \d+%/.test(r.distOpt.hint), '3. «Общение · Имя» — «Позвать к себе в гости» с согласием', r.distOpt);
        check(r.gm && r.gm.o.length >= 2 && /^Позвать и оплатить дорогу/.test(r.gm.o[1].label), '3. окно гостей: позвать или позвать и оплатить дорогу', r.gm?.o);
        check(/в вашем городе/.test(r.nearWhy), '3. человек в вашем городе — причина (позовите на встречу)', r.nearWhy);
        check(r.gNo.res === false && /^Не сможет приехать · /.test(r.gNo.rec || '') && /^Позвать снова можно с /.test(r.gNo.why), '3. отказ — запись и повтор через полгода (с датой)', r.gNo);
        check(r.gYes.task && r.gYes.paid === r.gYes.hosp && r.gYes.prepaid && /^В гости приедет · /.test(r.gYes.rec || ''), '3. согласие — дело «Гости», угощение списано сразу (вернётся при отмене)', r.gYes);
        check(r.gRand === 0, '3. приглашение не тратит Math.random', r.gRand);
        check(r.gCommitted === true, '3. журнал 278 уступает: гость в эти месяцы не уезжает', r.gCommitted);
        check(r.gDone.state === 'completed' && /^Гости · /.test(r.gDone.rec || '') && r.gDone.aff > 0, '3. приезд: запись «Гости · Имя», близость растёт', r.gDone);
        const ps = (r.prepSure?.o || []).find(o => o.label === 'Предложить год подготовки');
        check(ps && !ps.disabled && ps.hint === 'согласие — да', '4. партнёр хочет детей — согласие сразу', ps);
        check(r.kidsSame[0] === '' && r.kidsSame[1] === '', '4. одна проверка: обе стороны можно', r.kidsSame);
        check(r.noKids[0] && r.noKids[0] === r.noKids[1], '4. «больше детей не будет» — одна причина у инициативы и у вас', r.noKids);
        const pn = (r.prepNo?.o || []).find(o => o.label === 'Предложить год подготовки');
        check(pn && /^согласится \d+% · попросит подумать \d+% · откажет \d+%$/.test(pn.hint), '4. не хочет детей — уговор числами', pn);
        check(r.kids.out === 'yes' ? r.kids.prep === 'preparing' && r.kids.wish === 'yes' : !!r.kids.mem && /^Разговор о ребёнке · /.test(r.kids.rec || ''), '4. исход уговора = числа на кнопке', r.kids);
        check(r.kRand === 0, '4. уговор не тратит Math.random', r.kRand);
        check(r.read && r.readRand === 0, '6. отрисовка и окна не пишут и не тратят случайных чисел', [r.read, r.readRand, r.readD]);
        check(!r.bad.length, '6. NaN нет', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Герой-ребёнок ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3231 });
      const r = await ev(pg, () => {
        const out = {};
        const { M } = __kid(10);
        const fr = __person('Друг', 70, 10, 'm');
        out.menu = __cap(() => childhoodMenu67());
        // --- к другу ---
        const P0 = parents17().filter(childLocal55).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
        out.fm = __cap(() => friendMenu323());
        const sx = Math.min(.95, .4 + (P0.bond || 40) / 160), sv = h2752('323|friend|' + fr.id + '|' + s.clock.ticks);
        const R1 = __rand(); friendAsk323(fr.id); out.fRand = R1();
        const task = s.clock.tasks.find(t => t.kind === 'childEvent67');
        out.friend = { want: sv < sx, task: !!task, rec: s.log[0]?.title, again: friendWhy323(fr) };
        // --- секция ---
        const type = Object.entries(clubsCatalog19).find(([id, cfg]) => !cfg.language53 && clubAge23(id) && (cfg.minAge ?? 18) <= 10)?.[0];
        out.sec = __cap(() => sectionGroup67(6, 12));
        const P = main298(), cx = clubOdds323(type, P), cv = h2752('323|club|' + type + '|' + s.clock.ticks);
        const R2 = __rand(); clubAsk323(type); out.cRand = R2();
        if ($('#modal').open) closeModal();
        const m = (s.clubs19?.memberships || []).find(m => m.type === type && m.status === 'active');
        out.club = { want: cv < cx, joined: !!m, mem: s.mirror323?.club?.[type] || null, rec: s.log[0]?.title, type };
        // --- лагерь ---
        out.cm = __cap(() => campMenu323());
        const sh = campShifts323().find(x => !campWhy323(x));
        if (sh) {
          const ax = campOdds323(P), av = h2752('323|camp|' + sh.id + '|' + s.clock.ticks);
          const R3 = __rand(); campAsk323(sh.id); out.aRand = R3();
          out.camp = { want: av < ax, plan: !!(s.camps307?.hero?.plans || []).find(p => p.ask323 && p.sid === sh.id), rec: s.log[0]?.title };
        } else out.camp = { none: campShifts323().map(x => campWhy323(x)) };
        // отрисовка и окна не пишут
        render(); const sn = SNAP(); const R4 = __rand();
        __cap(() => childhoodMenu67()); __cap(() => friendMenu323()); __cap(() => campMenu323()); __cap(() => sectionGroup67(6, 12));
        out.readRand = R4(); out.read = SNAP() === sn;
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '5. сценарий героя-ребёнка', r.error);
      else {
        const labels = (r.menu?.o || []).map(o => o.label);
        check(labels.includes('Попроситься к другу') && labels.includes('Попроситься в лагерь'), '5. «Детство и семья»: «Попроситься к другу», «Попроситься в лагерь»', labels);
        const f0 = (r.fm?.o || [])[0];
        check(f0 && /^Попроситься к другу · /.test(f0.label) && /отпустит — \d+%/.test(f0.hint), '5. друг — «Попроситься к другу · Имя» с шансом', f0);
        check(r.friend.want === r.friend.task, '5. ответ родителя = число на кнопке (дело ночёвки или отказ)', r.friend);
        check(r.fRand === 0, '5. просьба к другу не тратит Math.random', r.fRand);
        check(/^Снова проситься можно с /.test(r.friend.again) || /Ночёвка уже в планах/.test(r.friend.again), '5. повторная просьба — не сразу', r.friend.again);
        const so = (r.sec?.o || []).find(o => /согласится — \d+%/.test(o.hint));
        check(!!so, '5. секции — «… согласится — N%» в подсказке', r.sec?.o);
        check(r.club.want === r.club.joined, '5. секция: ответ родителя = число (записались или нет)', r.club);
        check(r.club.joined || /^Просьба о секции · /.test(r.club.rec || ''), '5. отказ — запись «Просьба о секции · …»', r.club);
        // 275.90: «да» записывает прежним joinClub19 (он сам заводит состав клуба и тратит свои Math.random, как своя запись кнопкой).
        check(r.club.joined || r.cRand === 0, '5. отказ в просьбе о секции не тратит Math.random («да» — как своя запись, joinClub19)', r.cRand);
        check(r.camp.none ? false : r.camp.want === r.camp.plan && r.camp.rec === 'Просьба о лагере', '5. лагерь: ответ родителя = число, смена в планах семьи', r.camp);
        check(r.aRand === 0 || r.camp.none, '5. просьба о лагере не тратит Math.random', r.aRand);
        check(r.read && r.readRand === 0, '6. отрисовка и окна не пишут (ребёнок)', [r.read, r.readRand]);
        check(!r.bad.length, '6. NaN нет (ребёнок)', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет (ребёнок)', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 7. Находки проверки 323 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3237 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(32);
        const P = __partner({ g: 'm' });
        const other = cities[s.country].find(c => c !== residenceCity());
        // п.1: причины детей — явно, «не хочет» не стирает остальные.
        P.childrenWish = 'no'; P.childConsent = false; P.city18 = other; P.inner.strain = 75;
        out.k1 = kidsWhy323(P);
        P.city18 = residenceCity();
        out.k2 = kidsWhy323(P);
        P.inner.strain = 10;
        const a0 = s.age, g0 = s.gender; s.age = 56; s.gender = 'f'; out.k3 = kidsWhy323(P); s.age = a0; s.gender = g0;
        P.childrenWish = 'yes';
        const kid = __person('Ребенок', 70, 0, 'f'); kid.age = 0; try { familyState27(); } catch (e) {}
        kid.bio27 ??= {}; kid.bio27.parents = ['player', P.id]; kid.birth49 = { parents: ['player', P.id], tick: s.clock.ticks - 2 };
        out.k4 = kidsWhy323(P);
        kid.alive = false; kid.role = 'Умерший';
        out.k5 = kidsWhy323(P);
        // п.2: «Предложить переезд к себе» (inviteAbroadMenu) — партнёру та же проверка; жильё у родителей — серая.
        const cc2 = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.find(c => c !== s.country && cities[c]);
        P.country = cc2; P.city18 = cities[cc2][0]; P.inner.trust = 80; P.inner.affection = 80; P.inviteAfter = 0;
        const H = JSON.parse(JSON.stringify(s.housing));
        const M = __person('Мать', 70, 60, 'f');
        Object.assign(s.housing, { mode: 'parents', occupant: M.id, propertyId: null });
        const ab = __cap(() => inviteAbroadMenu());
        out.abroad = (ab?.o || []).find(o => o.label.startsWith(P.name + ' · ')) || null;
        // Старое приглашение engine05 (inviteMove без far323/follow61) к концу — жить вместе негде: переезд не состоялся.
        s.clock.tasks.push({ id: 'invite-' + P.id, kind: 'inviteMove', personId: P.id, country: s.country, duration: 3, progress: 3, hours: 2, state: 'running', label: 'Переезд: ' + P.name });
        const t5 = s.clock.tasks.at(-1); __room(); finishTask(t5);
        out.engine = { state: t5.state, occ: s.housing.occupant === M.id, cohabit: !!P.cohabit, rec: s.log[0]?.title };
        Object.assign(s.housing, H);
        // d.planned: доверие и напряжение проверяются (жильё — при приезде).
        P.country = s.country; P.city18 = other; P.inner.trust = 40;
        out.planned = followWhy61(P, { country: s.country, city: residenceCity(), planned: true });
        P.inner.trust = 80;
        // Вторая жена (275.88): «Пригласить к себе» — та же проверка.
        const W2 = __person('Партнер', 80, 30, 'f'); W2.married = true; W2.wife27588 = { n: 2 };
        P.married = true; P.wife27588 = { n: 1 };
        const occ0 = s.housing.occupant;
        out.wife = { here: familyInviteHere270(W2.id), same: s.housing.occupant === occ0, opt: ((__cap(() => familyHouseholdPerson270(W2.id))?.o) || []).find(o => /^Пригласить/.test(o.label)) || null };
        W2.alive = false; W2.role = 'Бывший партнер'; P.married = false; delete P.wife27588;
        // п.6: партнёр издалека без денег — не предлагает; с деньгами — сбор вернётся при отмене.
        P.privateCash = 0;
        out.farMoney = initiativeWhy68(P, 'cohabit');
        P.privateCash = c().cost * 3;
        const z = initiatives68(); z.offers = []; z.cooldowns = {};
        const q = offerInitiative68(P, 'cohabit'); const pc0 = P.privateCash;
        if (q) respondInitiative68(q.id, true);
        const ft = s.clock.tasks.find(t => t.kind === 'inviteMove' && t.far323 && t.state !== 'cancelled');
        out.fee = { q: !!q, took: Math.round(pc0 - P.privateCash), task: !!ft };
        if (ft) cancelTask(ft.id);
        out.fee.back = Math.round(P.privateCash - pc0);
        // п.6: гость — дорогу без вашей оплаты платит сам; герой переехал к родителям до приезда — не состоялось, деньги назад.
        const F = __person('Друг', 90, 33, 'f'); F.city18 = other; F.inner.trust = 90; F.privateCash = c().cost;
        const g0x = F.privateCash, cash0 = s.cash, T0 = s.clock.ticks;
        let yes = null; for (let i = 0; i < 60 && yes == null; i++) if (h2752('323|guest|' + F.id + '|' + (T0 + i) + '|0') < guestOdds323(F, false)) yes = T0 + i;
        s.clock.ticks = yes;
        // окно недели «Отказаться» — номер попытки не растёт
        const G0 = gate276; gate276 = () => false; guestAsk323(F.id, false); gate276 = G0;
        out.gateN = s.mirror323?.guest?.[F.id]?.n ?? 0;
        guestAsk323(F.id, false);
        const gt = s.clock.tasks.find(t => t.kind === 'guest323');
        out.gfare = { paidGuest: Math.round(g0x - F.privateCash), fare: Math.round(guestFare323(F)), heroPaid: Math.round(cash0 - s.cash), hosp: hosp323() };
        Object.assign(s.housing, { mode: 'parents', occupant: M.id });
        if (gt) { gt.progress = gt.duration; __room(); finishTask(gt); }
        out.gHome = { state: gt?.state, rec: s.log[0]?.title, heroBack: Math.round(s.cash - cash0), guestBack: Math.round(F.privateCash - g0x) };
        Object.assign(s.housing, H); s.clock.ticks = T0;
        // п.7: «Позвать и оплатить дорогу» серая — с причиной.
        const cashK = s.cash; s.cash = hosp323() + 1;
        delete s.mirror323.guest[F.id];
        out.payOpt = ((__cap(() => guestMenu323(F.id))?.o) || [])[1] || null;
        s.cash = cashK;
        // п.7: тексты из data, «в другой стране».
        P.country = cc2; P.city18 = cities[cc2][0]; P.cohabit = false;
        out.farAbroad = can323('cohabit', 'player', P);
        P.country = s.country; P.city18 = residenceCity();
        s.family54.retry[P.id + ':cohabit'] = s.clock.ticks + 2;
        out.retry = can323('cohabit', 'player', P);
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '7. сценарий находок (взрослый)', r.error);
      else {
        check(r.k1 === 'Вы живёте в разных городах', '7.1 не хочет детей и живёт в другом городе — причина «разные города» (не уговор)', r.k1);
        check(r.k2 === 'Между вами слишком много напряжения', '7.1 напряжение 75 — причина и при «не хочет»', r.k2);
        check(r.k3 === 'Поздно для ещё одного ребёнка', '7.1 героине 56 — «поздно»', r.k3);
        check(r.k4 === 'Младшему ещё нет года', '7.1 младшему нет года — серая, хоть и «хочет»', r.k4);
        check(r.k5 === '', '7.1 без причин — можно', r.k5);
        check(r.abroad && r.abroad.disabled && /своё или съёмное/.test(r.abroad.why), '7.2 «Предложить переезд к себе»: партнёр — та же проверка (у родителей — серая)', r.abroad);
        check(r.engine.state === 'cancelled' && r.engine.occ && !r.engine.cohabit && /^Переезд не состоялся · /.test(r.engine.rec || ''), '7.2 старое приглашение к концу: жить негде — переезд не состоялся, мама не вытеснена', r.engine);
        check(/Доверие 40/.test(r.planned), '7.2 при вашем запланированном переезде доверие всё равно проверяется', r.planned);
        check(r.wife.here === false && r.wife.same && r.wife.opt && r.wife.opt.disabled && /первой женой/.test(r.wife.opt.why), '7.2 вторая жена: «Пригласить к себе» — серая, общий дом только с первой', r.wife);
        check(/не может оплатить переезд/.test(r.farMoney), '7.6 партнёр издалека без денег — не предлагает', r.farMoney);
        check(r.fee.task && r.fee.took > 0 && r.fee.back === 0, '7.6 сбор партнёра: взят при согласии и возвращён при отмене', r.fee);
        check(r.gateN === 0, '7.7 «Отказаться» в окне недели — номер попытки не растёт (ответ не перебрасывается)', r.gateN);
        check(r.gfare.paidGuest === r.gfare.fare && r.gfare.heroPaid === r.gfare.hosp, '7.6 дорогу без вашей оплаты гость платит сам', r.gfare);
        check(r.gHome.state === 'cancelled' && /^Гости не приехали · /.test(r.gHome.rec || '') && r.gHome.heroBack === 0 && r.gHome.guestBack === 0, '7.6 вы у родителей к приезду — гости не состоялись, деньги вернулись обоим', r.gHome);
        check(r.payOpt && r.payOpt.disabled && /Не хватает денег/.test(r.payOpt.why), '7.7 «Позвать и оплатить дорогу» серая с причиной', r.payOpt);
        check(/другой стране/.test(r.farAbroad), '7.7 партнёр за границей — «в другой стране»', r.farAbroad);
        check(/^Снова заговорить о быте — с /.test(r.retry), '7.7 повтор разговора — текст из data', r.retry);
        check(!r.bad.length, '7. NaN нет', r.bad);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3238 });
      const r = await ev(pg, () => {
        const out = {};
        __kid(10);
        const fr = __person('Друг', 70, 10, 'm');
        // п.3: просьба к другу не глушит конкурсы и ночёвки 67.
        const z = childhood67(); z.offers = [];
        friendAsk323(fr.id);
        out.contest = !!offerChildEvent67('contest', 'player');
        out.asks = childhood67().offers.filter(q => q.ask323).length;
        // п.4: секция, в которую уже ходите, — без просьбы.
        const type = Object.entries(clubsCatalog19).find(([id, cfg]) => !cfg.language53 && clubAge23(id) && (cfg.minAge ?? 18) <= 10)?.[0];
        joinClub19(type); if ($('#modal').open) closeModal();
        const sec = __cap(() => sectionGroup67(6, 12));
        out.secOpt = (sec?.o || []).find(o => o.label === clubsCatalog19[type].name) || null;
        // п.5: после отказа в лагерь решение родителей 307 ждёт.
        st323().camp = s.clock.ticks + 6;
        let called = 0; const H0 = B323.heroDecide307; B323.heroDecide307 = () => { called++; };
        heroDecide307(st307(), s.clock.ticks); B323.heroDecide307 = H0;
        out.decide = called;
        st323().camp = 0;
        // п.7: в подсказках — роль родителя.
        out.fm = ((__cap(() => friendMenu323())?.o) || []).map(o => o.hint);
        out.cm = ((__cap(() => campMenu323())?.o) || []).map(o => o.hint);
        return out;
      });
      if (r.error) check(false, '7. сценарий находок (ребёнок)', r.error);
      else {
        check(r.contest && r.asks >= 1, '7.3 просьба к другу не сдвигает паузу конкурсов 67', r);
        check(r.secOpt && !/согласится/.test(r.secOpt.hint), '7.4 секция, в которую уже ходите, — без просьбы к родителю', r.secOpt);
        check(r.decide === 0, '7.5 после отказа в лагерь родители в тот же сезон сами не отправляют', r.decide);
        check(r.fm.concat(r.cm).some(h => /^(Мама|Папа) отпустит|(мама|папа) согласится/.test(h)) && !r.fm.concat(r.cm).some(h => /^[А-ЯЁ][а-яё]+ [А-ЯЁ][а-яё]+ (отпустит|согласится)/.test(h)), '7.7 в подсказках — роль родителя, а не имя', [r.fm, r.cm]);
      }
      check(!errors.length, '7. ошибок страницы нет (ребёнок)', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
