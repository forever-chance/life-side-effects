// Проверки сборки 340 «События семьи без игрока» (family340-data.js, family340.js).
//   node tools/verify340_family.js            — с индексом цен 294
//   INF=off node tools/verify340_family.js    — без индекса
//   BASE=1 — index.html без family340*.js: проверки нового поведения падают (так было до 340).
//   ONLY=0,2,5 — разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit, order_check), без Math.random и lookbehind, документы.
//  1. Под webdriver без window.__fam340On всё выключено: s.fam340 не заводится, отказ — прежний.
//  2. Прощание: смерть бабушки — событие мира; приглашение истекло — новость «Как прошло прощание · Имя» с гостями;
//     месяц Math.random игры не тратит.
//  3. Ребёнок до 15: прощание с бабушкой — едет со взрослым («Прощание · Имя», «… взяла вас с собой»), приглашения нет.
//  4. Причина отказа: болезнь — «Не смогли прийти», без обиды; без причины на прощании с мамой — обида у хозяина и
//     «запомнил(а)»; «далеко» — причина.
//  5. «Больше не звать»: по человеку и по виду; кнопки в окне приглашения, «Снова звать».
//  6. Юбилей: родне 60 — событие, приглашение с «юбилей — 60 лет»; ребёнку — «Юбилей · Имя».
//  7. Свадьба 270 без вас: в записи — гости; ребёнка взяли с собой.
//  8. Окно «События близких» и событие — не пишут; «Позвонить и поздравить», подарок — цена на кнопке = списание.
//  9. Старое сохранение — снимок; продолжение 274 снимает s.fam340; без NaN.
// 10–11. По проверке xhigh: неответ — без обиды; звонок один раз; причина в окне; обида только с записью; «Назад»;
//     подростки 15–17 — со взрослым; смерть родителя — сцена 300; провожатый; больной ребёнок; пропуск месяцев.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="family340(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 340, gender = 'f', on = true, age = '18', realSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__fam340On = 1; window.__kin339On = 1; } }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  if (process.env.DEBUG) pg.on('console', m => { if (m.type() === 'error') console.log('console.error:', m.text().slice(0, 600)); });
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age, realSave]) => {
    if (typeof plan287 === 'function') { const p287 = plan287; window.plan287 = function (b, task) { p287(b, task); if (b && b.multi287) b.multi287 = { ...b.multi287, n: 1, mz: [] }; }; }
    window.__born = (cc = country, sa = age, household = 'both') => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', sa); set('gender', gender); set('name', ''); set('familyHousehold131', household);
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
      if (!realSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    };
    __born();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__lab = p => (typeof kinLabel2757 === 'function' ? kinLabel2757(p) : p.role);
    window.__rel = p => { const r = kinRelation274(kinGraph274(s), 'player', p.id); return r ? { kind: r.kind, u: r.u, d: r.d, label: r.label } : null; };
    window.__partner = (g = 'm') => { const P = person('Партнер', s.age + 1, g, s.country); P.city18 = residenceCity(); P.country = s.country; P.birthCountry = s.country; s.people.push(P); try { enrichPerson(P); } catch (e) {} P.role = 'Партнер'; P.alive = true; P.cohabit = true; P.married = true; P.partnerSince = s.year; P.bond = 75; P.inner.trust = 70; P.inner.strain = 10; P.inner.affection = 75; return P; };
    window.__adult = (a = 34) => { const d = a - s.age; s.age = a; s.birthYear = s.year - a; for (const p of s.people) { p.age += d; if (p.birthYear != null) p.birthYear -= 0; } };
  }, [seed, country, gender, age, realSave]);
  return { pg, ctx, errors };
}


const BIRTH = `
window.__kill = (p) => { events54().known[p.id] = true; p.alive = false; };
window.__mk = (role, age, gender, city) => { const p = person(role, age, gender, s.country); p.country = s.country; p.city18 = city || residenceCity(); p.birthCountry = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.alive = true; p.bond = 70; p.inner.affection = 70; p.inner.trust = 70; p.inner.strain = 10; return p; };
window.__occ = (id) => events54().invitations.find(q => q.id === id);
window.__btn = (re) => [...document.querySelectorAll('#modal button')].find(b => re.test(b.textContent));
window.__btns = () => [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim());
window.__ev = (k, who) => (s.fam340?.ev || []).find(e => e.k === k && (!who || e.who === who));
`;
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без family340*.js' : 'код: family340*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const open = async (o) => { const x = await page(browser, o); await x.pg.evaluate(BIRTH); return x; };
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const k = order.indexOf('kin339.js'), f95 = order.indexOf('fixes27595.js'), d = order.indexOf('family340-data.js'), j = order.indexOf('family340.js'), f90 = order.indexOf('fixes27590-data.js'), fk = order.indexOf('forks306.js');
      check(BASE || d > k && d > f95 && j === d + 1 && f90 > j && fk > j && ORD.tail(order, j, fk), '0. family340-data.js и family340.js — после kin339*.js и fixes27595*.js, перед fixes27590*.js и forks306.js', order.slice(k, fk + 1));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['family340.js', 'family340-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по алфавиту, одна строка без перевода строки');
      check(BASE || /life-offline-317\.(99|\d{3})/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.99 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /Как прошло прощание\|Как прошёл юбилей\|Не смогли прийти/.test(dd.match(/const personKey277=.*/)[0]) && /recordRules277\.unshift\(\['answer',\{re:\/\^\(Как прошло прощание/.test(dd) && /director277-data\.js\?v=317\.(99|\d{3})/.test(INDEX0), '0. director277-data.js: записи 340 — ответ, ключ по человеку; ?v= поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'family340-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'family340-data\.js'/.test(ta), '0. family340-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /family340:\s*340/.test(D('tools/order_check.js')), '0. order_check: LATE.family340');
      const src = BASE ? '' : D('family340.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src.replace(/Math\.random=function/g, '')) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('family340-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.fam340/.test(src), '0. продолжение 274 снимает s.fam340');
      check(BASE || /family340/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-340.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/family-events/plan-340.md')), '0. CLAUDE.md, CHANGES-340.txt, plan-340.md');
    }

    // ---------- 1. Выключено под webdriver без флага ----------
    if (want(1)) {
      const { pg, ctx } = await open({ on: false, seed: 3401 });
      const r = await ev(pg, () => { __adult(34); for (let i = 0; i < 3; i++) __month(); const g = s.people.find(p => p.role === 'Бабушка') || __mk('Бабушка', 80, 'f'); __kill(g); __month(); __month(); return { st: s.fam340 === undefined, on: typeof on340 === 'function' ? on340() : null }; });
      check(!BASE && r && r.st && r.on === false, '1. без window.__fam340On под webdriver: s.fam340 не заводится', r);
      await ctx.close();
    }

    // ---------- 2. Прощание — событие мира и новость ----------
    if (want(2)) {
      const { pg, ctx, errors } = await open({ seed: 3402, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(34); __month(); __month();
        const snap = s.fam340 && s.fam340.t0 != null && s.fam340.ev.length === 0;
        const g = __mk('Бабушка', 82, 'f'); const mom = s.people.find(p => p.role === 'Мать'); if (mom) { mom.country = s.country; mom.city18 = residenceCity(); mom.alive = true; mom.bond = 80; }
        __kill(g); __month();
        const e = __ev('funeral', g.id), q = e && e.inv ? __occ(e.inv) : null;
        const out = { snap, ev: e ? { inv: !!e.inv, h: e.h, tier: e.tier } : null, q: q ? q.status : null };
        // Месяц ещё раз — тот же разбор, Math.random игры не тратится.
        const S0 = SNAP();
        let calls = 0; const R = Math.random; Math.random = function () { calls++; return R(); };
        try { s.fam340.mt = -1; month340(); } finally { Math.random = R; }
        s = JSON.parse(S0);
        out.calls = calls;
        const L0 = s.log[0];
        __month();
        const e2 = __ev('funeral', g.id);
        out.hero = e2 && e2.hero; out.held = e2 && e2.h != null; out.g = e2 ? (e2.g || []).length : -1;
        const news = s.log.slice(0, 12).find(x => x.title === 'Как прошло прощание · ' + g.name);
        out.news = news ? news.text : null;
        out.bad = __bad(); out.err = window.__err340 || null;
        return out;
      });
      check(!BASE && r && r.snap, '2. первый месяц — снимок: событий нет', r);
      check(!BASE && r && r.ev && r.ev.tier === 'family', '2. смерть бабушки — событие «прощание» в журнале', r);
      check(!BASE && r && r.calls === 0, '2. разбор месяца Math.random игры не тратит', r && r.calls);
      check(!BASE && r && r.held && ['expired', 'no'].includes(r.hero) && r.news && /Прощание|Проститься/.test(r.news), '2. прощание прошло без вас — новость «Как прошло прощание · Имя» с гостями', r);
      check(!BASE && r && !r.bad.length && !r.err && !errors.length, '2. без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 3. Ребёнок до 15 — на прощание со взрослым ----------
    if (want(3)) {
      const { pg, ctx, errors } = await open({ seed: 3403, country: 'de', age: '0' });
      const r = await ev(pg, () => {
        __adult(10); __month(); __month();
        const g = __mk('Бабушка', 79, 'f');
        __kill(g); __month();
        const inv = events54().invitations.some(q => q.deceased === g.id);
        __month();
        const e = __ev('funeral', g.id);
        const rec = s.log.slice(0, 12).find(x => x.title === 'Прощание · ' + g.name);
        const esc = e && e.esc ? s.people.find(p => p.id === e.esc) : null;
        return { inv, hero: e && e.hero, rec: rec ? rec.text : null, esc: esc ? esc.name : null, err: window.__err340 || null, bad: __bad() };
      });
      check(!BASE && r && !r.inv && r.hero === 'child' && r.rec && r.esc && r.rec.includes(r.esc) && /с собой/.test(r.rec), '3. ребёнок 10 лет: без приглашения, «Прощание · Имя» — «… взяла вас с собой»', r);
      check(!BASE && r && !r.err && !r.bad.length && !errors.length, '3. без ошибок', { err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 4. Отказ по причине и без ----------
    if (want(4)) {
      const { pg, ctx, errors } = await open({ seed: 3404, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(34); __month(); __month();
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать') || __mk('Мать', 62, 'f');
        const dad = s.people.find(p => p.role === 'Отец') || __mk('Отец', 64, 'm');
        for (const p of [mom, dad]) { p.alive = true; p.country = s.country; p.city18 = residenceCity(); p.bond = 70; }
        s.cash = 1e6;
        // Без причины: прощание с мамой.
        const S1 = SNAP();
        __kill(mom); __month();
        let q = events54().invitations.find(x => x.deceased === mom.id && x.status === 'offered');
        out.q1 = q ? { local: q.local, host: q.host } : null;
        if (q) {
          const H = s.people.find(p => p.id === q.host), st0 = H.inner.strain;
          out.closest = fam340.closest(q); out.why = fam340.why(q);
          respondOccasion54(q.id, false);
          out.strain = H.inner.strain - st0; out.rec1 = s.log[0].title + ' — ' + s.log[0].text; out.sl = !!s.fam340.sl[H.id];
        }
        // Болезнь: то же прощание — «Не смогли прийти», без обиды.
        s = JSON.parse(S1); __kill(s.people.find(p => p.id === mom.id)); __month();
        q = events54().invitations.find(x => x.deceased === mom.id && x.status === 'offered');
        if (q) {
          s.illness = { name: 'Грипп', left: 2, severity: 1 };
          const H = s.people.find(p => p.id === q.host), st0 = H.inner.strain;
          out.why2 = fam340.why(q);
          respondOccasion54(q.id, false);
          out.strain2 = H.inner.strain - st0; out.rec2 = s.log[0].title + ' — ' + s.log[0].text;
          s.illness = null;
        }
        // Далеко: приглашение в другом городе — причина «далеко».
        out.far = fam340.why({ local: false, fee: 0, paid: true });
        out.err = window.__err340 || null; out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.q1 && r.q1.local && r.closest === true && r.why === '', '4. прощание с мамой — самый близкий повод, причины нет', r);
      check(!BASE && r && r.strain >= 6 && r.sl && /^Вы не пришли · /.test(r.rec1) && /запомнил/.test(r.rec1), '4. отказ без причины: обида у хозяина (напряжение +8) и «… запомнил(а)»', r && { s: r.strain, rec: r.rec1 });
      check(!BASE && r && r.why2 === 'ill' && r.strain2 === 0 && /^Не смогли прийти · /.test(r.rec2) && /болели/.test(r.rec2), '4. болезнь — «Не смогли прийти», без обиды', r && { w: r.why2, s: r.strain2, rec: r.rec2 });
      check(!BASE && r && r.far === 'far', '4. другой город — уважительная причина «далеко»', r && r.far);
      check(!BASE && r && !r.err && !r.bad.length && !errors.length, '4. без ошибок', { err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 5. «Больше не звать» ----------
    if (want(5)) {
      const { pg, ctx, errors } = await open({ seed: 3405, country: 'fr' });
      const r = await ev(pg, () => {
        __adult(30); __month(); __month();
        const out = {};
        const f = __mk('Друг', 31, 'f'), f2 = __mk('Друг', 33, 'm');
        const z = events54(); z.lastOffer = -100; for (const q of z.invitations) if (q.status === 'offered') q.status = 'expired';
        const q = offerOccasion54(f, 'birthday', true);
        out.q = !!q;
        if (!q) return out;
        occasionMenu54(q.id);
        out.btns = __btns();
        const b = __btn(/больше не звать · /);
        if (b) b.click();
        if ($('#modal').open) closeModal();
        out.status = q.status; out.noP = !!(s.fam340.no.p[f.id] != null);
        z.lastOffer = -100;
        out.again = !!offerOccasion54(f, 'birthday', true);
        let picked = 0; for (let i = 0; i < 20; i++) { z.lastOffer = -100; z.hosts = {}; for (const x of z.invitations) if (x.status === 'offered') x.status = 'expired'; const x = offerOccasion54(); if (x && x.host === f.id) picked++; }
        out.picked = picked;
        // По виду: дни рождения.
        s.fam340.no.k.birthday = s.clock.ticks;
        z.lastOffer = -100; for (const x of z.invitations) if (x.status === 'offered') x.status = 'expired';
        out.kind = !!offerOccasion54(f2, 'birthday', true);
        let bd = 0; for (let i = 0; i < 20; i++) { z.lastOffer = -100; z.hosts = {}; for (const x of z.invitations) if (x.status === 'offered') x.status = 'expired'; const x = offerOccasion54(f2, null, true); if (x && x.kind === 'birthday') bd++; }
        out.bd = bd; out.names = typeof occasionNames54.birthday === 'string';
        // «Снова звать».
        fam340.menu(); const nb = __btn(/^Кого не звать/); if (nb) nb.click();
        out.noBtns = __btns();
        const a = __btn(/Снова звать · /); if (a) a.click();
        out.back = s.fam340.no.p[f.id] == null;
        if ($('#modal').open) closeModal();
        out.err = window.__err340 || null;
        return out;
      });
      check(!BASE && r && r.q && r.btns && r.btns.some(b => /больше не звать · /.test(b)) && r.btns.some(b => /не звать на дни рождения/.test(b)) && r.btns.some(b => /поздравить по телефону/.test(b)), '5. в окне приглашения — «не пойти · поздравить», «больше не звать · Имя», «… на дни рождения»', r && r.btns);
      check(!BASE && r && r.status === 'declined' && r.noP && !r.again && r.picked === 0, '5. «больше не звать · Имя»: отказ, человек больше не зовёт (и случайным выбором тоже)', r);
      check(!BASE && r && !r.kind && r.bd === 0 && r.names, '5. «не звать на дни рождения»: никто не зовёт на день рождения, подписи видов на месте', r);
      check(!BASE && r && r.noBtns && r.noBtns.some(b => /Снова звать/.test(b)) && r.back, '5. «Кого не звать» → «Снова звать · Имя»', r && r.noBtns);
      check(!BASE && r && !r.err && !errors.length, '5. без ошибок', { err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 6. Юбилей ----------
    if (want(6)) {
      const { pg, ctx, errors } = await open({ seed: 3406, country: 'es' });
      const r = await ev(pg, () => {
        __adult(34); __month(); __month();
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать') || __mk('Мать', 59, 'f');
        mom.alive = true; mom.country = s.country; mom.city18 = residenceCity(); mom.age = 60; mom.bond = 70; mom.lifeEvents54 = {};
        // 275.96: юбилей того, с кем живёте, — без приглашения и без новости (раздел 10); здесь вы живёте отдельно, новость
        // о юбилее мамы — без шанса и промежутка 275.96 (cfg27596.jub).
        if (s.housing.occupant === mom.id || s.housing.mode === 'parents') { s.housing.mode = 'rent'; s.housing.occupant = null; }
        if (typeof cfg27596 !== 'undefined') { cfg27596.jub.p = 1; cfg27596.jub.gap = 0; }
        const z = events54(); for (const x of z.invitations) if (x.status === 'offered') x.status = 'expired';
        s.fam340.ha = s.age - 1;
        __month();
        const e = __ev('jub', mom.id), q = e && e.inv ? __occ(e.inv) : null;
        out.ev = !!e; out.q = q ? { jub: q.jub340, kind: q.kind } : null;
        if (q) { occasionMenu54(q.id); out.inviteText = document.querySelector('#modal')?.textContent || ''; out.note = (decisionItems24().find(i => i.ref && i.ref.id === q.id) || {}).note || null; closeModal(); }
        for (let i = 0; i < 4; i++) __month();
        const e2 = __ev('jub', mom.id);
        out.hero = e2 && e2.hero;
        out.news = (s.log.slice(0, 30).find(x => x.title === 'Как прошёл юбилей · ' + mom.name) || {}).text || null;

        out.err = window.__err340 || null; out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.ev && r.q && r.q.jub === 60 && r.q.kind === 'birthday' && /Юбилей — 60 лет/.test(r.inviteText || '') && /юбилей, 60 лет/.test(r.note || ''), '6. маме 60 — событие «юбилей», в окне приглашения «Юбилей — 60 лет», в «Ожидают ответа» — «юбилей, 60 лет»', r);
      check(!BASE && r && r.hero === 'expired' && r.news && /60 лет/.test(r.news), '6. юбилей без вас — новость «Как прошёл юбилей · Имя»', r);
      check(!BASE && r && !r.err && !r.bad.length && !errors.length, '6. без ошибок', { err: r && r.err, errors });
      const k = await open({ seed: 3416, country: 'it', age: '0' });
      const r2 = await ev(k.pg, () => {
        __adult(9); __month(); __month();
        const g = __mk('Бабушка', 70, 'f');
        s.fam340.ha = s.age - 1; __month(); __month();
        const e = __ev('jub', g.id);
        return { hero: e && e.hero, rec: (s.log.slice(0, 12).find(x => x.title === 'Юбилей · ' + g.name) || {}).text || null, err: window.__err340 || null };
      });
      check(!BASE && r2 && r2.hero === 'child' && r2.rec && /70 лет/.test(r2.rec) && /с собой/.test(r2.rec), '6. ребёнку 9 лет — «Юбилей · Имя», бабушка отметила 70 лет, взяли с собой', r2);
      check(!k.errors.length && !(r2 && r2.err), '6. ребёнок — без ошибок', { e: k.errors, err: r2 && r2.err });
      await k.ctx.close();
      await ctx.close();
    }

    // ---------- 7. Свадьба 270 ----------
    if (want(7)) {
      const { pg, ctx, errors } = await open({ seed: 3407, country: 'pl' });
      const r = await ev(pg, () => {
        __adult(30); __month(); __month();
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать') || __mk('Мать', 58, 'f');
        mom.alive = true; mom.country = s.country; mom.city18 = residenceCity();
        const bro = __mk('Брат', 28, 'm'); familyState27();
        if (mom.bio27 && bro.bio27) { bro.bio27.parents = [mom.id]; if (!mom.bio27.children.includes(bro.id)) mom.bio27.children.push(bro.id); }
        const part = __mk('Партнёр близкого', 27, 'f');
        marrySoc270(bro, part, null, null);
        const rec = s.log.slice(0, 6).find(x => x.title === 'Свадьба · ' + bro.name);
        const e = __ev('wedding', bro.id);
        out.rec = rec ? rec.text : null; out.hero = e && e.hero; out.g = e ? e.g.length : -1;
        out.err = window.__err340 || null;
        return out;
      });
      check(!BASE && r && r.hero === 'no' && r.rec && /Среди гостей — /.test(r.rec), '7. свадьба брата без вас — событие и «Среди гостей — …» в записи 270', r);
      check(!BASE && r && !r.err && !errors.length, '7. без ошибок', { err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 8. Окно и звонок ----------
    if (want(8)) {
      const { pg, ctx, errors } = await open({ seed: 3408, country: 'uk' });
      const r = await ev(pg, () => {
        __adult(34); __month(); __month();
        const out = {};
        const g = __mk('Бабушка', 85, 'f'); const aunt = __mk('Тетя', 55, 'f');
        __kill(g); __month(); __month();
        const e = __ev('funeral', g.id);
        out.e = !!e;
        if (!e) return out;
        e.host = aunt.id;
        const S0 = SNAP();
        fam340.menu(); out.menu = __btns(); closeModal();
        fam340.ev(e.id); out.evBtns = __btns(); out.evText = document.querySelector('#modal')?.textContent || '';
        closeModal();
        out.same = S0 === SNAP();
        const a0 = aunt.inner.affection;
        fam340.ev(e.id); const b = __btn(/поддержать · /); if (b) b.click();
        out.aff = aunt.inner.affection - a0; out.rec = s.log[0].title; out.gr = e.gr;
        if ($('#modal').open) closeModal();
        // Подарок к юбилею: цена на кнопке = списание.
        const ju = __mk('Дядя', 59, 'm'); ju.age = 60; s.fam340.ha = s.age - 1; s.cash = 1e6;
        const z = events54(); z.lastOffer = 0; z.invitations.push({ id: 'blk', status: 'offered', host: 'none', expires: s.clock.ticks + 9, kind: 'birthday', created: s.clock.ticks });
        __month();
        z.invitations = z.invitations.filter(x => x.id !== 'blk');
        __month();
        const ej = __ev('jub', ju.id);
        out.ej = ej ? ej.hero : null;
        if (ej) {
          fam340.ev(ej.id); const gb = __btn(/Отправить подарок · /);
          const hint = gb ? gb.closest('button').textContent : '';
          const c0 = s.cash; if (gb) gb.click();
          out.gift = { paid: c0 - s.cash, hint, price: Math.max(1, Math.round(c().cost * fam340Cfg.gift.share)) };
          if ($('#modal').open) closeModal();
        }
        out.err = window.__err340 || null; out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.e && r.menu && r.menu.some(b => /^Прощание · /.test(b)) && r.menu.some(b => /^Приглашения/.test(b)) && r.menu.some(b => /^Кого не звать/.test(b)), '8. «События близких»: события, «Приглашения», «Кого не звать»', r && r.menu);
      check(!BASE && r && r.same && /Кто пришёл|Когда/.test(r.evText || ''), '8. окна событий ничего не пишут', r && { same: r.same, t: (r.evText || '').slice(0, 200) });
      check(!BASE && r && r.aff >= 1 && /^Поддержали · /.test(r.rec) && r.gr === 'call', '8. «Позвонить, поддержать» — тепло и запись «Поддержали · Имя»', r && { a: r.aff, rec: r.rec });
      check(!BASE && r && r.gift && r.gift.paid === r.gift.price && r.gift.price > 0, '8. подарок: списано ровно то, что на кнопке', r && r.gift);
      check(!BASE && r && !r.err && !r.bad.length && !errors.length, '8. без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 9. Старое сохранение, продолжение 274 ----------
    if (want(9)) {
      const { pg, ctx, errors } = await open({ seed: 3409, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(40); for (let i = 0; i < 3; i++) __month();
        delete s.fam340;
        const g = __mk('Бабушка', 80, 'f'); __kill(g);
        __month();
        const out = { snap: s.fam340 && s.fam340.t0 === s.clock.ticks - 0 || !!(s.fam340 && s.fam340.t0 != null), ev: (s.fam340?.ev || []).length };
        const F = { fam340: { v: 1 } }, O = s;
        try { transformLife274(F, O); } catch (e) { out.terr = String(e).slice(0, 120); }
        out.del = F.fam340 === undefined;
        for (let i = 0; i < 14; i++) __month();
        out.bad = __bad(); out.err = window.__err340 || null;
        return out;
      });
      check(!BASE && r && r.snap && r.ev === 0, '9. старое сохранение: первый месяц — снимок, событий задним числом нет', r);
      check(!BASE && r && !r.bad.length && !r.err && !errors.length, '9. год с лишним после — без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 10. По проверке xhigh: неответ — без обиды; подростки; провожатый ----------
    if (want(10)) {
      const { pg, ctx, errors } = await open({ seed: 3410, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); __month(); __month();
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать') || __mk('Мать', 59, 'f');
        mom.alive = true; mom.country = s.country; mom.city18 = residenceCity(); mom.age = 60; mom.bond = 70; mom.lifeEvents54 = {};
        s.housing.mode = 'parents'; s.housing.occupant = mom.id;
        const z = events54(); for (const x of z.invitations) if (x.status === 'offered') x.status = 'expired';
        const lo = z.lastOffer;
        s.fam340.ha = s.age - 1; const st0 = mom.inner.strain; __month();
        const e = __ev('jub', mom.id);
        out.inv = !!(e && e.inv); out.lastOffer = z.lastOffer === lo;
        for (let i = 0; i < 4; i++) __month();
        out.strain = mom.inner.strain - st0; out.notCame = s.log.slice(0, 40).some(x => /^Вы не пришли · /.test(x.title));
        out.hero = __ev('jub', mom.id)?.hero;
        // P3-1: отказ от свадьбы сестры со звонком — «позвонили» один раз.
        const sis = __mk('Сестра', 27, 'f'); familyState27(); if (mom.bio27 && sis.bio27) { sis.bio27.parents = [mom.id]; mom.bio27.children.push(sis.id); }
        s.housing.mode = 'rent'; s.housing.occupant = null;
        for (const x of z.invitations) if (x.status === 'offered') x.status = 'expired'; z.lastOffer = -100;
        sis.npcMarried54 = false; sis.age = 27;
        const q = { id: 'occ-t10', host: sis.id, kind: 'wedding', country: s.country, city: residenceCity(), local: true, paid: true, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, fee: 0, title: 'Свадьба · ' + sis.name };
        z.invitations.push(q);
        out.closest = fam340.closest(q);
        occasionMenu54(q.id); out.text = document.querySelector('#modal')?.textContent || '';
        const b = __btn(/поздравить по телефону/); if (b) b.click(); if ($('#modal').open) closeModal();
        const rec = s.log.find(x => x.title === 'Вы не пришли · ' + sis.name);
        out.rec = rec ? rec.text : null; out.calls = rec ? (rec.text.match(/позвонили/g) || []).length : -1;
        // P3-2: в окне прошедшего приглашения строки причины нет; у ждущего — в настоящем времени.
        occasionMenu54(q.id); out.after = document.querySelector('#modal')?.textContent || ''; closeModal();
        const q2 = { ...q, id: 'occ-t10b', status: 'offered' }; z.invitations.push(q2);
        s.illness = { name: 'Грипп', left: 2, severity: 1 };
        occasionMenu54(q2.id); out.ill = document.querySelector('#modal')?.textContent || ''; closeModal(); s.illness = null;
        // P3-10: запись об отказе не дошла — обиды нет.
        const q3 = { ...q, id: 'occ-t10c', status: 'offered' }; z.invitations.push(q3);
        const L = log, s0 = sis.inner.strain; window.log = function () {};
        try { respondOccasion54(q3.id, false); } finally { window.log = L; }
        out.blocked = sis.inner.strain - s0;
        // P3-9: «Приглашения» — с «Назад»; счётчик «Кого не звать» без умерших.
        s.fam340.no.p['nobody-dead'] = 1;
        fam340.menu(); out.noHint = [...document.querySelectorAll('#modal button')].map(x => x.textContent).find(x => /Кого не звать/.test(x)) || '';
        const ib = __btn(/^Приглашения/); if (ib) ib.click(); out.invBtns = __btns(); if ($('#modal').open) closeModal();
        out.err = window.__err340 || null; out.bad = __bad();
        return out;
      });
      // 275.96 (сверка №17, D P2-1): юбилей мамы, с которой живёте, — приглашения «в гости» нет, вы и так дома.
      check(!BASE && r && !r.inv && r.lastOffer, '10. юбилей мамы, с которой живёте: приглашения нет (275.96), обычные поводы не откладываются (lastOffer прежний)', r);
      check(!BASE && r && r.hero === 'home96' && r.strain < 4 && !r.notCame, '10. юбилей мамы, с которой живёте, — «вы живёте вместе», без обиды и без «Вы не пришли»', r && { s: r.strain, n: r.notCame, h: r.hero });
      check(!BASE && r && r.closest && r.calls === 1 && /обиделась/.test(r.rec || ''), '10. отказ от свадьбы сестры со звонком: «позвонили» один раз, обида вдвое меньше', r && { c: r.calls, rec: r.rec });
      check(!BASE && r && !/если откажетесь/.test(r.after) && /Вы болеете — если откажетесь/.test(r.ill), '10. причина в окне — в настоящем времени и только у ждущего приглашения', r && { a: r.after.slice(0, 200), i: r.ill.slice(0, 300) });
      check(!BASE && r && r.blocked === 0, '10. запись «Вы не пришли» не дошла — обиды нет', r && r.blocked);
      check(!BASE && r && r.invBtns && r.invBtns.includes('Назад') && /Зовут все/.test(r.noHint), '10. «Приглашения» — с «Назад»; в счётчике «Кого не звать» нет умерших', r && { b: r.invBtns, h: r.noHint });
      check(!BASE && r && !r.err && !r.bad.length && !errors.length, '10. без ошибок', { err: r && r.err, errors });
      await ctx.close();
    }
    if (want(11)) {
      const { pg, ctx, errors } = await open({ seed: 3411, country: 'de', age: '0' });
      const r = await ev(pg, () => {
        __adult(16); __month(); __month();
        const out = {};
        const mom = s.people.find(p => p.role === 'Мать'), dad = s.people.find(p => p.role === 'Отец');
        for (const p of [mom, dad].filter(Boolean)) { p.alive = true; p.country = s.country; p.city18 = residenceCity(); }
        s.housing.mode = 'parents'; s.housing.occupant = (mom || dad).id;
        // Подросток 16 лет: прощание с бабушкой в своём городе — без приглашения, «взяли с собой».
        const g = __mk('Бабушка', 80, 'f');
        __kill(g); __month();
        out.inv = events54().invitations.some(q => q.deceased === g.id);
        const e0 = __ev('funeral', g.id); out.esc0 = !!(e0 && e0.esc0);
        // P3-6: провожатый закреплён — даже если сейчас его бы не нашлось.
        for (const p of [mom, dad].filter(Boolean)) p.city18 = 'nowhere'; const occ = s.housing.occupant; s.housing.occupant = null;
        __month();
        s.housing.occupant = occ; for (const p of [mom, dad].filter(Boolean)) p.city18 = residenceCity();
        const e = __ev('funeral', g.id); out.hero = e && e.hero;
        out.rec = (s.log.slice(0, 12).find(x => x.title === 'Прощание · ' + g.name) || {}).text || null;
        // Смерть мамы у 16-летнего: обиды отцу нет, записи 340 нет (прощание — сцена 300).
        if (mom && dad) {
          const st0 = dad.inner.strain;
          __kill(mom); __month();
          out.momInv = events54().invitations.some(q => q.deceased === mom.id);
          __month(); __month();
          out.momHero = __ev('funeral', mom.id)?.hero; out.dadStrain = dad.inner.strain - st0;
          out.momRec = s.log.slice(0, 20).some(x => x.title === 'Прощание · ' + mom.name && /с собой/.test(x.text));
          out.notCame = s.log.slice(0, 20).some(x => /^Вы не пришли · /.test(x.title));
        }
        // P3-3 и P3-7: юбиляр — не провожатый; больной ребёнок не едет.
        const g2 = __mk('Бабушка', 70, 'f'); s.housing.occupant = g2.id;
        s.fam340.ha = s.age - 1; __month();
        const ej = __ev('jub', g2.id); out.jEsc = ej ? ej.esc0 || null : 'none'; out.jEscNot = !ej || ej.esc0 !== g2.id;
        const g3 = __mk('Дедушка', 81, 'm'); __kill(g3); __month(); s.illness = { name: 'Грипп', left: 2, severity: 1 }; __month(); s.illness = null;
        out.illHero = __ev('funeral', g3.id)?.hero;
        // P3-8: пропуск месяцев — события закрываются без записей.
        const g4 = __mk('Тетя', 50, 'f'); g4.bond = 80; __kill(g4); __month();
        s.fam340.mt = s.clock.ticks - 6; const L0 = s.log[0]; __month();
        const e4 = __ev('funeral', g4.id); out.gapHeld = e4 && e4.h != null; out.gapRec = s.log[0] !== L0 && s.log.slice(0, 6).some(x => x.title.includes(g4.name));
        out.err = window.__err340 || null; out.bad = __bad();
        return out;
      });
      check(!BASE && r && !r.inv && r.esc0 && r.hero === 'child' && /с собой/.test(r.rec || ''), '11. подросток 16 лет, прощание в своём городе: без приглашения, «взяли с собой»; провожатый закреплён', r);
      check(!BASE && r && r.momInv === false && r.dadStrain === 0 && !r.notCame && !r.momRec, '11. смерть мамы у 16-летнего: ни приглашения, ни обиды, записи 340 нет (сцена 300)', r);
      check(!BASE && r && r.jEscNot, '11. юбилей бабушки, у которой живёте: провожатый — не она', r && r.jEsc);
      check(!BASE && r && r.illHero === 'no', '11. больного ребёнка на прощание не берут', r && r.illHero);
      check(!BASE && r && r.gapHeld && !r.gapRec, '11. пропуск месяцев: старое событие закрыто без записей', r && { h: r.gapHeld, rec: r.gapRec });
      check(!BASE && r && !r.err && !r.bad.length && !errors.length, '11. без ошибок', { err: r && r.err, errors });
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
