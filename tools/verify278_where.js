// Проверки сборки 278 «Где сейчас люди» (where278-data.js, where278.js).
//   node tools/verify278_where.js            — с индексом цен 294
//   INF=off node tools/verify278_where.js    — без индекса
//   BASE=1 — index.html без where278*.js: проверки нового поведения падают, «было → стало» печатается.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, text_audit, таблица каникул на 25 стран; без Math.random и lookbehind.
//  1. P1 «Единая функция доступности»: where278 — дома / поездка с вами / передержка / свой отъезд / больница /
//     под стражей / лагерь / у бабушки / далеко / переехал / умер; функция только читает.
//  2. P1 «Свои поездки людей»: журнал s.where278 — только круг, вперёд, без Math.random, с возвращением; пока человек
//     в отъезде, его не зовут (social49, поводы, каталог, свидания), у серой кнопки встречи — причина.
//  3. P1 «Хозяин питомца на передержке никуда не уехал»: уехал — не зовёт на кофе, не устраивает праздник, не идёт в кино.
//  4. P1 «Вы на языковой программе — а дома зовут»: приглашений нет, свидания дома — серая с причиной, принятая встреча
//     не «сгорает» обидой; прощание и поводы родни — по-прежнему.
//  5. P2 «События глохнут, пока поездка в планах»: каталог и местные события молчат только в месяц поездки.
//  6. P2 «Графики попутчиков»: попутчик занят в свои даты — причина и «сможет с …»; при отъезде — поездка не идёт.
//  7. P2 «Мёртвые отметки»: присмотр за питомцем и хозяин визита смотрят where278.
//  8. Карточка человека: где сейчас — примечанием к «Сейчас».
//  9. Каникулы: отпуск родителей школьников — только в каникулы своей страны.
// 10. Отрисовка не пишет, NaN нет, продолжение 274 журнал не переносит.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="where278(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 278, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__adult = (o = {}) => {
      __grow(o.age || 32);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      if (s.character43) s.character43.ids = [];
    };
    window.__mk = (role, bond = 70, o = {}) => {
      const p = person(role, o.age ?? 33, o.g || 'f', s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p);
      try { enrichPerson(p); } catch (e) {}
      p.role = role; p.bond = bond; p.age = o.age ?? 33; p.alive = true; if (o.g) p.gender = o.g; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; }
      if (o.occ) p.occupation = o.occ;
      return p;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__W = (p, t) => typeof where278 === 'function' ? where278(p, t) : null;
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без where278*.js' : 'код: where278*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('where278-data.js'), j = order.indexOf('where278.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes27589.js') && j === d + 1 && k > j && ORD.tail(order, j, k), '0. where278-data.js и where278.js — после fixes27589*.js, последними перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      check(BASE || ORD.tail(order, order.indexOf('grad322.js'), k), '0. order_check: 278 вышла после 322 (LATE), тесты прежних сборок не падают');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || off.includes('where278.js') && off.includes('where278-data.js') && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(6\d|[7-9]\d|1\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.60 или новее)');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'where278-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'where278-data\.js'/.test(ta), '0. where278-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('where278.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /where278/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-278.txt')) && /verify278_where/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-278.txt, release-suite.sh');
      if (!BASE) {
        const data = D('where278-data.js');
        const cc = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
        const miss = cc.filter(c => !new RegExp('\\n ' + c + ': \\{ school: \\[[0-9, ]+\\], peak: \\[[0-9, ]+\\], c: \'[ABC]\' \\}').test(data));
        check(!miss.length, '0. каникулы и сезон отпусков — все 25 стран, с уверенностью', miss);
      } else check(false, '0. каникулы и сезон отпусков — все 25 стран (нет файла)');
    }

    // ---------- 1–4, 6–8, 10: взрослая героиня ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 32 });
        const T0 = s.clock.ticks;
        // 1. Все состояния where278.
        const A = __mk('Друг', 75), J = __mk('Друг', 70), Hm = __mk('Мать', 70, { age: 62 }), K = __mk('Ребенок', 80, { age: 10 }), G = __mk('Ребенок', 80, { age: 16 }), F = __mk('Друг', 70), X = __mk('Друг', 70), Dd = __mk('Друг', 70);
        K.bio27 = { ...(K.bio27 || {}), parents: ['player'] }; G.bio27 = { ...(G.bio27 || {}), parents: ['player'] };
        J.custody145 = { status: 'serving', ends: T0 + 9 };
        Hm.parentHealth143 = { status: 'active', kind: 'illness', name: 'Пневмония', careUnavailableUntil: T0 + 2, due: T0 + 2 };
        s.family54 = s.family54 || family54(); family54().camps.push({ id: 'camp-x', child: K.id, status: 'away', departure: T0, departed: T0, ends: T0 + 1 });
        G.teen289 = { away: { at: 'grandma', gid: Hm.id, long: true, t: T0, until: T0 + 6 } };
        F.country = 'fr'; F.city18 = cities.fr[0];
        Dd.alive = false;
        out.sns = SNAP();
        const rd = __rand();
        out.w = { home: __W(A)?.at, jail: __W(J), hosp: __W(Hm), camp: __W(K), g289: __W(G), far: __W(F), dead: __W(Dd)?.at };
        // Поездка с вами и своя поездка из журнала.
        const tr = { id: 'trip-x', country: 'pt', city: (cities.pt || ['Лиссабон'])[0], days: 7, comfort: 'standard', companion: X.id, home: s.country, homeCity: residenceCity(), status: 'approved', departure: T0 + 2, created: T0, fee: 0 };
        travel52().trips.push(tr);
        out.w.withHero = __W(X, T0 + 2);
        out.w.beforeHero = __W(X, T0 + 1)?.at;
        travel52().trips.splice(travel52().trips.indexOf(tr), 1);
        out.read = SNAP() === out.sns; out.readD = __diff(out.sns, SNAP());
        out.rand1 = rd();
        delete out.sns;
        // До и после: под стражей зовёт на прогулку (social49) — было «да».
        out.jailHost = socialHosts49().some(p => p.id === J.id);
        out.jailCat = catalogFriend245(J);
        // 2. Журнал за 3 года: круг из 10 друзей и родителей.
        for (const p of [J, Hm, K, G, F, X, Dd, A]) p.alive = false;
        const circle = [];
        for (let i = 0; i < 8; i++) circle.push(__mk('Друг', 60 + i * 3, { age: 28 + i * 4, g: i % 2 ? 'm' : 'f', occ: i % 3 ? 'Работает' : 'Пенсия' }));
        const far = __mk('Друг', 80); far.country = 'de'; far.city18 = cities.de[0];
        const weak = __mk('Знакомый', 30);
        const mom = __mk('Мать', 70, { age: 60 }), dad = __mk('Отец', 65, { age: 63, g: 'm' });
        out.ever = 0; out.months = 0; out.awayMonths = 0; out.inv = 0; out.invAway = 0; out.meetWhy = null; out.occHost = 0; out.catAway = 0; out.romAway = 0; out.retro = 0;
        const rdm = __rand();
        let randInMonth = 0;
        for (let m = 0; m < 36; m++) {
          const before = (s.where278?.list || []).map(e => JSON.stringify(e));
          __month();
          // ничего задним числом: новые записи — с будущего месяца
          for (const e of s.where278?.list || []) if (!before.includes(JSON.stringify(e)) && e.k !== 'mv' && e.a <= s.clock.ticks) out.retro++;
          for (const p of [...circle, mom, dad]) {
            out.months++;
            const w = __W(p);
            if (w && ['trip', 'hospital'].includes(w.at)) {
              out.awayMonths++;
              if (socialHosts49().some(x => x.id === p.id)) out.invAway++;
              if (occasionHosts54().some(x => x.id === p.id)) out.occHost++;
              if (catalogFriend245(p)) out.catAway++;
              if (typeof inviteOk27584 === 'function' && inviteOk27584(p)) out.romAway++;
              if (!out.meetWhy && w.at === 'trip') out.meetWhy = { why: meetingWhy53(p, 'cinema'), text: w.text };
            }
          }
          for (const q of social49().invitations) if (q.created === s.clock.ticks) { out.inv++; const h = living(q.host); if (h && __W(h, q.created) && ['trip', 'hospital'].includes(__W(h, q.created).at)) out.invAway++; }
        }
        out.randAll = rdm();
        const st = s.where278;
        out.journal = st ? { n: st.list.length, kinds: [...new Set(st.list.map(e => e.k))], ids: [...new Set(st.list.map(e => e.id))], far: st.list.some(e => e.id === far.id), weak: st.list.some(e => e.id === weak.id) } : null;
        // Журнал вперёд, не дальше горизонта; без Math.random.
        out.ahead = st ? Math.max(...st.list.map(e => e.a)) - s.clock.ticks : null;
        if (typeof month278 === 'function') { s.where278.t = -1; const r0 = __rand(); month278(); randInMonth = r0(); }
        out.randMonth = randInMonth;
        // Уже назначенная встреча — в эти месяцы своего отъезда нет.
        const Bq = circle[0];
        if (typeof month278 === 'function') {
          s.where278.list = s.where278.list.filter(e => e.id !== Bq.id); delete s.where278.done[Bq.id];
          const tk = task16('meeting53', 'Сходить в кино · ' + Bq.name, 1, { person53: Bq.id, meeting53: 'cinema', home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 3);
          // Человек, у которого отъезд выпал бы в эти месяцы: подбираем зерно, проверяя чистую функцию.
          s.where278.t = -1; month278();
          out.commit = { task: !!tk, overlap: s.where278.list.some(e => e.id === Bq.id && e.a <= s.clock.ticks + 1) };
          if (tk) archiveTask05(tk, 'cancelled');
        }
        // Найти человека в отъезде и проверить окна.
        let away = [...circle, mom, dad].find(p => __W(p)?.at === 'trip');
        if (!away && s.where278) { away = circle[3]; s.where278.list.push({ id: away.id, k: 'vac', a: s.clock.ticks, b: s.clock.ticks + 2, cc: 'pt', city: 'Лиссабон' }); }
        if (away) {
          out.awayWho = { text: __W(away).text, why: meetingWhy53(away, 'cinema'), social: socialHosts49().some(p => p.id === away.id), host: occasionHosts54().some(p => p.id === away.id), card: null };
          try { personDetail(away.id); out.awayWho.cardText = document.querySelector('#modal')?.innerText || ''; __close(); } catch (e2) { out.cardErr = String(e2); }
        }
        // 3. Передержка: хозяин уезжает.
        for (const p of [...circle, mom, dad, far, weak]) p.alive = false;
        const O = __mk('Друг', 80);
        s.pets = s.pets || []; s.pets.push({ id: 'pet-o278', kind: 'cat', name: 'Мурка', alive: true, months: 30, sex38: 'f', household183: { owner: O.id, keeper: O.id, payer: O.id } });
        const q = makeSittingOffer38(O, 'cat', 3);
        out.sit = { offer: !!q };
        if (q) {
          O.privateCash = c().cost * 5;
          out.sit.acc = acceptSitting38(q.id);
          __month();
          out.sit.st = q.status; out.sit.w = __W(O);
          out.sit.social = socialHosts49().some(p => p.id === O.id);
          out.sit.occ = occasionHosts54().some(p => p.id === O.id);
          out.sit.cat = catalogFriend245(O);
          out.sit.cinema = meetingWhy53(O, 'cinema');
          out.sit.rom = typeof inviteOk27584 === 'function' ? inviteOk27584(O) : null;
          // Попутчик: поездка через месяц — он ещё в отъезде; при отъезде — поездка не идёт.
          const d = { country: s.country, city: cities[s.country].find(x => x !== residenceCity()), days: 3, comfort: 'standard', companion: O.id, departure: s.clock.ticks + 1 };
          out.sit.travel = travelWhy52(d);
          const t2 = { id: 'trip-o', ...d, home: s.country, homeCity: residenceCity(), status: 'approved', departure: s.clock.ticks, created: s.clock.ticks, fee: 0, leaveNeed: 0 };
          const job0 = s.job; s.job = null;
          try { out.sit.dep = travelDepartureWhy52(t2); } finally { s.job = job0; }
          // Та же поездка уже записана (O — «с вами в поездке»): передержку раньше поездки всё равно видно.
          travel52().trips.push(t2); s.job = null;
          try { out.sit.depIn = travelDepartureWhy52(t2); } finally { s.job = job0; travel52().trips.splice(travel52().trips.indexOf(t2), 1); }
          // После возвращения — снова дома.
          out.sit.after = __W(O, q.end)?.at;
          // Присмотр за вашим питомцем на время поездки и хозяин визита.
          out.sit.helper = petHelpers57({ departure: s.clock.ticks + 1, country: s.country, city: d.city }).some(p => p.id === O.id);
          out.sit.visit = typeof visitHostWhy62 === 'function' ? visitHostWhy62({ visit62: O.id, country: s.country, city: residenceCity(), departure: s.clock.ticks + 1 }) : '';
        }
        // 11. Находки проверки: журнал уступает назначенному, встреча и приглашение в поездку смотрят вперёд,
        //     месяц в тексте внутри хода месяца, круги не заводят новых людей, родители — без больницы журнала.
        O.alive = false;
        {
          const T = s.clock.ticks, st = s.where278 || (s.where278 = { v: 1, t: T, list: [], done: {}, loc: {} });
          // A. Уезжает в следующем месяце: встреча — серая сразу (а не тихо отменяется потом).
          const A1 = __mk('Друг', 75); st.done[A1.id] = T + 6;
          st.list.push({ id: A1.id, k: 'vac', a: T + 1, b: T + 2, cc: 'pt', city: 'Лиссабон' });
          out.f1 = { why: meetingWhy53(A1, 'cinema') };
          // Встреча уже назначена — свой отъезд уступает: задача идёт, без тихой отмены.
          const A2 = __mk('Друг', 75); st.done[A2.id] = T + 6;
          const tk = task16('meeting53', 'Сходить в кино · ' + A2.name, 1, { person53: A2.id, meeting53: 'cinema', home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 2);
          st.list.push({ id: A2.id, k: 'vac', a: T + 1, b: T + 2, cc: 'pt', city: 'Лиссабон' });
          out.f1.at = __W(A2, T + 1)?.at; out.f1.valid = typeof meetingValid53 === 'function' && tk ? meetingValid53(tk) : null;
          if (tk) archiveTask05(tk, 'cancelled');
          // B. Позвать в поездку тот, кто сам уезжает в месяц отъезда, не зовёт.
          familyTravel53().lastOffer = -100; familyTravel53().invitations.forEach(x => { if (x.status === 'offered') x.status = 'expired'; });
          const Xh = __mk('Друг', 85); Xh.inner.trust = 90; Xh.privateCash = c().cost * 50; st.done[Xh.id] = T + 6;
          st.list.push({ id: Xh.id, k: 'vac', a: T + 1, b: T + 2, cc: 'pt', city: 'Лиссабон' });
          const qx = offerTravel53(Xh, 'gift'); out.f2 = !!qx;
          if (qx) qx.status = 'expired';
          // C. Месяц в тексте внутри хода месяца (тик новый, месяц прежний — как inMonth307).
          const Mh = __mk('Друг', 70); Mh.parentHealth143 = { status: 'active', careUnavailableUntil: T + 2, due: T + 2 };
          const B8 = (p, x) => typeof busy278 === 'function' ? busy278(p, x) : '', outside = B8(Mh);
          s.clock.ticks++; const m0 = typeof mark307 !== 'undefined' ? mark307 : undefined;
          try { mark307 = { t: s.clock.ticks, m: s.clock.month, y: s.year }; out.f3 = { inside: B8(Mh, T), outside }; } catch (e) { out.f3 = { err: String(e) }; }
          finally { try { mark307 = m0; } catch (e) {} s.clock.ticks--; }
          Mh.alive = false;
          for (const p of [A1, A2, Xh]) p.alive = false;
          // D. Круг коллег, где все в отъезде: новый человек не заводится.
          if (typeof circleScopes48 === 'function' && typeof circleInvite48 === 'function') {
            const sc = circleScopes48().find(x => x.active);
            if (sc) {
              const rec = circleRecord48(sc), Cg = __mk('Знакомый', 50);
              rec.roster = [Cg.id]; rec.lastInvite = -100; rec.lastNew = -100;
              circles48().invitations.forEach(x => { if (['offered', 'active'].includes(x.status)) x.status = 'expired'; });
              st.list.push({ id: Cg.id, k: 'vac', a: T, b: T + 2, cc: 'pt', city: 'Лиссабон' });
              const n0 = s.people.length, rd = __rand();
              const qc = circleInvite48(sc);
              out.f4 = { q: !!qc, born: s.people.length - n0, rand: rd() };
              Cg.alive = false;
            }
          }
          // E. Родители героя: в журнале нет больниц (у них своя parentHealth143).
          const Mo = __mk('Мать', 70, { age: 80 });
          out.f5 = typeof odds278 === 'function' ? odds278(Mo, T + 1, false).find(x => x[0] === 'hosp')[1] : null;
          Mo.alive = false;
        }
        // 4. Языковая программа.
        const friends = [__mk('Друг', 85), __mk('Друг', 80), __mk('Друг', 78)];
        const sis = __mk('Сестра', 70);
        s.job = null; if (path16().study) path16().study = null;
        social49().invitations = []; social49().lastOffer = -100;
        // Принятая до отъезда встреча (сгорит за время программы).
        const pre = socialInvite49(friends[0]);
        if (pre) socialRespond49(pre.id, true);
        const z = languageStays53();
        z.trips.push({ id: 'ls-278', country: 'fr', months: 6, home: s.country, homeCity: residenceCity(), language: 'fr', fee: 0, status: 'away', departed: s.clock.ticks, ends: s.clock.ticks + 6, created: s.clock.ticks, attended: 0 });
        out.lang = { inv: 0, rom: 0, sad: 0, hero: typeof heroAt278 === 'function' ? heroAt278() : null };
        const L0 = s.log[0];
        for (let i = 0; i < 6; i++) {
          __month();
          out.lang.inv += social49().invitations.filter(x => x.created === s.clock.ticks).length;
          if (i === 1) {
            // Обида «встреча не состоялась» за время программы: шанс выпал бы (Math.random = 0) — и всё равно без обиды.
            { const R = Math.random; Math.random = () => 0; try { friendDisappointed239({ host: friends[0].id }, true); } finally { Math.random = R; } out.lang.sadDirect = friends[0].lastDisappointment239 ?? null; }
            out.lang.date = meetingWhy53(friends[1], 'dateWalk'); out.lang.cinema = meetingWhy53(friends[1], 'cinema'); out.lang.rom = typeof inviteOk27584 === 'function' ? friends.filter(p => inviteOk27584(p)).length : null; out.lang.cat = catalogAvailable245();
            // Прощание и повод родни — по-прежнему; повод друга — нет.
            const occ = (host, kind) => { const z5 = events54(); z5.lastOffer = -100; z5.invitations.forEach(x => { if (x.status === 'offered') x.status = 'expired'; }); delete z5.hosts[host.id]; host.lifeEvents54 = {}; return !!offerOccasion54(host, kind); };
            out.lang.kinOcc = occ(sis, 'housewarming'); out.lang.friendOcc = occ(friends[2], 'housewarming');
            out.lang.kinOccBase = occasionHosts54().some(p => p.id === sis.id);
          }
        }
        const recs = []; for (const e of s.log) { if (e === L0) break; recs.push(e.title); }
        out.lang.sad = recs.filter(t => /расстроился/.test(t)).length;
        out.lang.pre = pre ? pre.status : null;
        z.trips[z.trips.length - 1].status = 'returned';
        // 5. Поездка в планах: каталог и местные события не молчат; в месяц поездки — молчат.
        const tr5 = { id: 'trip-5', country: s.country, city: cities[s.country].find(x => x !== residenceCity()), days: 3, comfort: 'standard', companion: null, home: s.country, homeCity: residenceCity(), status: 'approved', departure: s.clock.ticks + 3, created: s.clock.ticks, fee: 0 };
        travel52().trips.push(tr5);
        out.p5 = { planned: catalogAvailable245() };
        tr5.departure = s.clock.ticks;
        out.p5.now = catalogAvailable245();
        tr5.status = 'cancelled';
        // 10. Продолжение 274 журнал не переносит.
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'взрослая: страница', r.error);
      else {
        note('было → стало (P1-1): под стражей зовёт на прогулку — ' + r.jailHost + ', каталог с ним — ' + r.jailCat);
        check(!r.jailHost && !r.jailCat, '1. под стражей: не зовёт на прогулку (social49) и не попадает в каталог с другом', { h: r.jailHost, c: r.jailCat });
        const w = r.w;
        check(w.home === 'home' && w.jail?.at === 'jail' && w.jail.until > 0 && /под стражей/.test(w.jail.text) && w.hosp?.at === 'hospital' && /больнице, выпишут/.test(w.hosp.text)
          && w.camp?.at === 'camp' && /в лагере, вернётся/.test(w.camp.text) && w.g289?.at === 'away289' && /у бабушки/.test(w.g289.text) && w.far?.at === 'far' && /живёт во Франции|в другой стране/.test(w.far.text) /* 275.90: страна с предлогом */ && w.dead === 'dead',
          '1. where278: дома / под стражей / в больнице / в лагере / у бабушки / далеко / умер — с причиной и сроком', w);
        check(w.withHero?.at === 'trip' && w.withHero.withHero === 'trip-x' && /с вами в поездке/.test(w.withHero.text) && w.beforeHero === 'home', '1. поездка с вами — в месяц отъезда, до него — дома', { a: w.withHero, b: w.beforeHero });
        check(r.read && r.rand1 === 0, '1. where278 только читает: s не меняется, Math.random не тратится', { d: r.readD, n: r.rand1 });
        note(`журнал за 3 года: ${r.journal?.n ?? 0} записей (${(r.journal?.kinds || []).join(', ')}), людей в отъезде/больнице — ${r.awayMonths} из ${r.months} человеко-месяцев (${r.months ? Math.round(r.awayMonths / r.months * 100) : 0}%), приглашений social49 — ${r.inv}`);
        check(r.journal && r.journal.n >= 8 && r.journal.kinds.includes('vac') && r.awayMonths / r.months > .03 && r.awayMonths / r.months < .25, '2. свои отъезды людей круга: журнал ведётся, в отъезде 3–25% человеко-месяцев', { j: r.journal, a: r.awayMonths, m: r.months });
        check(r.journal && !r.journal.far && !r.journal.weak, '2. журнал — только круг: не далёкий друг и не малознакомый', r.journal);
        check(r.retro === 0 && r.ahead != null && r.ahead <= 6 && r.ahead >= 1, '2. отъезды планируются вперёд (до 6 мес.), задним числом — нет', { retro: r.retro, ahead: r.ahead });
        check(r.randMonth === 0, '2. журнал месяца случайных чисел игры не тратит', r.randMonth);
        check(r.invAway === 0 && r.occHost === 0 && r.catAway === 0 && r.romAway === 0, '2. кто в отъезде — не зовёт (social49, поводы, каталог, свидание)', { i: r.invAway, o: r.occHost, c: r.catAway, ro: r.romAway });
        check(r.meetWhy && r.meetWhy.why.some(x => x === r.meetWhy.text) && /вернётся в /.test(r.meetWhy.text), '2. встреча с тем, кто в отъезде, — серая с причиной («… в отпуске — Город, вернётся в …»)', r.meetWhy);
        check(r.commit && r.commit.task && !r.commit.overlap, '2. на месяц назначенной встречи свой отъезд не ставится', r.commit);
        check(r.awayWho && /Сейчас[\s\S]{0,200}вернётся в /.test(r.awayWho.cardText || ''), '8. карточка человека: где сейчас — у строки «Сейчас»', { w: r.awayWho, e: r.cardErr });
        const S = r.sit || {};
        note('было → стало (P1-3): хозяин передержки зовёт гулять — ' + S.social + ', хозяин праздника — ' + S.occ + ', кино — ' + JSON.stringify(S.cinema));
        check(S.offer && S.acc && S.w?.at === 'trip' && S.w.kind === 'sit' && /в отъезде — .+, вернётся в /.test(S.w.text), '3. хозяин передержки действительно уехал на срок передержки', S.w);
        check(!S.social && !S.occ && !S.cat && S.rom === false && (S.cinema || []).some(x => /в отъезде/.test(x)), '3. хозяин передержки не зовёт гулять, не устраивает праздник, не идёт в кино', S);
        check(S.after === 'home', '3. к концу передержки хозяин дома', S.after);
        check((S.travel || []).some(x => /в отъезде — .+; поехать сможет с /.test(x)) && /в отъезде/.test(S.dep || ''), '6. попутчик занят в свои даты: причина и «сможет с …»; при отъезде поездка не идёт', { t: S.travel, d: S.dep });
        check(/в отъезде/.test(S.depIn || ''), '3. попутчик на передержке: и в записанной поездке с вами его отъезд виден (передержка раньше «поездки с вами»)', S.depIn);
        const F1 = r.f1 || {};
        check((F1.why || []).some(x => /вернётся в /.test(x)), '11. уезжает в следующем месяце — встреча серая сразу, а не тихо отменяется', F1);
        check(F1.at === 'home' && F1.valid === true, '11. встреча уже назначена — свой отъезд из журнала уступает, задача не отменяется', F1);
        check(r.f2 === false, '11. сам уезжает в месяц отъезда — в поездку не зовёт (hostEligible53 на два месяца вперёд)', r.f2);
        check(r.f3 && r.f3.inside && r.f3.outside && r.f3.inside === r.f3.outside, '11. внутри хода месяца (тик новый, месяц прежний) месяц в тексте тот же', r.f3);
        check(!r.f4 || r.f4.born === 0 && r.f4.rand === 0, '11. круг коллег, где все в отъезде, — новый человек не заводится, Math.random не тратится', r.f4);
        check(r.f5 === 0, '11. родители героя — без больницы журнала', r.f5);
        check(S.helper === false && /в отъезде/.test(S.visit || ''), '7. присмотр за питомцем и хозяин визита смотрят where278 («мёртвые отметки»)', { h: S.helper, v: S.visit });
        const L = r.lang || {};
        note(`было → стало (P1-4): за 6 мес. языковой программы приглашений social49 — ${L.inv}, «Друг расстроился» — ${L.sad}, свидание дома — ${JSON.stringify(L.date)}`);
        check(L.hero?.at === 'lang' && /языковой программе — .+, вернётесь в /.test(L.hero.text), '4. героиня на языковой программе: heroAt278', L.hero);
        check(L.inv === 0 && L.rom === 0, '4. пока вы за границей, дома не зовут (social49, свидания)', L);
        check((L.date || []).some(x => /языковой программе/.test(x)) && (L.cinema || []).some(x => /языковой программе/.test(x)), '4. свидание и кино дома — серые с причиной', { d: L.date, c: L.cinema });
        check(L.sad === 0 && L.sadDirect == null, '4. принятая до отъезда встреча не «сгорает» обидой друга', { sad: L.sad, d: L.sadDirect, pre: L.pre });
        check(L.cat === false, '4. каталог дома молчит, пока вы на программе', L.cat);
        check(L.kinOcc && !L.friendOcc, '4. повод родни приходит и за границу, повод друга — нет', { k: L.kinOcc, f: L.friendOcc, b: L.kinOccBase });
        note('было → стало (P2): каталог, пока поездка в планах, — ' + r.p5?.planned);
        check(r.p5?.planned === true && r.p5.now === false, '5. каталог молчит только в месяц поездки, а не пока она в планах', r.p5);
        check(!r.bad.length, '10. NaN и бесконечности — нет', r.bad);
      }
      check(!errors.length, 'взрослая: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Каникулы; 10. отрисовка, 274, старое сохранение ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'au', gender: 'm', seed: 2781 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40 });
        // Родители школьников: отпуск только в каникулы (Австралия — декабрь и январь).
        const par = [];
        for (let i = 0; i < 10; i++) { const p = __mk('Друг', 70, { age: 38, occ: 'Работает' }); const k = __mk('Знакомый', 10, { age: 9 }); k.city18 = 'x'; k.bio27 = { ...(k.bio27 || {}), parents: [p.id] }; par.push(p); }
        delete s.where278;
        out.oldOk = __W(par[0])?.at;
        for (let m = 0; m < 24; m++) __month();
        const H = typeof where278Holidays !== 'undefined' ? where278Holidays.au.school : [];
        const vac = (s.where278?.list || []).filter(e => e.k === 'vac' && par.some(p => p.id === e.id));
        out.vac = vac.length; out.vacOff = vac.filter(e => !H.includes(travelDate86(e.a).month)).map(e => travelDate86(e.a).month);
        // Отрисовка не пишет.
        const sn = SNAP();
        try { render(); personDetail(par[0].id); } catch (e) { out.renderErr = String(e); }
        if ($('#modal').open) closeModal();
        out.renderW = __diff(sn, SNAP());
        // Продолжение 274: журнал не переходит.
        if (typeof transformLife274 === 'function') { const F = { where278: { v: 1, list: [] } }; try { transformLife274(F, s); } catch (e) {} out.f274 = 'where278' in F; }
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'каникулы: страница', r.error);
      else {
        check(r.oldOk === 'home', '10. старое сохранение без журнала: where278 работает, журнал заводит месяц', r.oldOk);
        check(r.vac >= 2 && !r.vacOff.length, '9. отпуск родителей школьников — только в школьные каникулы страны (Австралия: декабрь–январь)', { n: r.vac, off: r.vacOff });
        check(!r.renderW.length && !r.renderErr, '10. отрисовка и карточка человека ничего не пишут', { d: r.renderW, e: r.renderErr });
        check(r.f274 === false, '10. продолжение 274 журнал не переносит', r.f274);
        check(!r.bad.length, '10. NaN и бесконечности — нет', r.bad);
      }
      check(!errors.length, 'каникулы: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
