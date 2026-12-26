// Проверки сборки 564 «Пожизненное и продолжение за заключённого» (life564-data.js, life564.js).
//   node tools/verify564_life.js            — с индексом цен 294
//   INF=off node tools/verify564_life.js    — без индекса
//   BASE=1 — index.html без файлов 564: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, таблица стран.
//  1. Без window.__life564On — s побайтово как без файлов 564 (пожизненный в списке — серый, продолжения нет).
//  2. Продолжение 274 за пожизненно осуждённого: строка доступна, новая жизнь в главе срока 560, срок без конца
//     (courtCustody94, heroAway416 без «вернётся», «Срок: пожизненный»), жильё на воле — оставлено, быт казённый,
//     годы идут — сцены 560 приходят снова (новый сосед), без УДО; смерть по 409 не отключена.
//  3. Пересмотр (Германия, 15 лет): окно «Пересмотр срока», «отпустят — N%» = исход; отпустили — срок кончается
//     в следующем месяце и «Первые месяцы на свободе»; отказ — снова через re лет.
//  4. Страна без досрочного (США): пересмотра нет, подсказка списка — «закон страны не даёт».
//  5. Итоги 309: факт «… в заключении», титул «… за стеной», без «одного города».
//  По проверке: 6. прогноз = факт после продолжения, срок словами (нет «2240», тысяч месяцев, NaN, undefined);
//  7. пенсионер в колонии — пенсия 283 идёт, пособий нет, быт казённый, прогноз = факт; 8. пересмотр «отпустили» —
//  прогноз = факт через месяц выхода; 9. повторы сцен за 20 лет — 3–9, между ними от 28 мес.; 10. смерть до первого
//  месяца срока — итоги без «оставалось …». DUMP=1 — значения разделов 6–10.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="life564(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { on = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__prison560On = 1; if (on) window.__life564On = 1; window.__news333Def = 'rand'; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed: 564 });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = __btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.__first = () => { const b = [...document.querySelectorAll('#modal .options button')].find(b => !b.disabled); if (b) b.click(); return !!b; };
    window.__close = () => { while ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
    };
    window.__pend = () => (s.pending || []).find(q => q.type === 'prison560') || null;
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Умерший герой 52 лет; сын 28 лет отбывает пожизненный срок (served месяцев позади).
    window.__dead = (country, served = 24, kidAge = 28) => {
      if (window.__detBirth) __detBirth();
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', '18'); set('gender', 'm'); set('name', '');
      start();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; if (window.__detAfter) __detAfter();
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      const shift = 34; s.age += shift; s.year += shift; s.birthYear = s.year - s.age; s.clock.ticks += shift * 12;
      for (const p of s.people) { p.age += shift; if (p.age > 75) p.alive = false; }
      const city = cities[country][0]; Object.assign(s.housing, { country, city });
      const kid = person('Ребенок', kidAge, 'm', country); kid.city18 = city; kid.role = 'Ребенок'; kid.birthYear = s.year - kidAge; s.people.push(kid); familyState27();
      kid.bio27.parents = ['player']; kid.bio27.born = s.clock.ticks - kidAge * 12; kid.bond = 70; kid.orientation = 'hetero';
      kid.custody145 = { status: 'serving', life: true, serious: true, hearing: s.clock.ticks - served, ends: null };
      s.cash = countries[country].cost * 3;
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264();
      return kid.id;
    };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money = (n = 4) => { const F = forecast27514(n); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round) }; };
    // Слова о сроке: нет «вернётся в 2240», тысяч месяцев, NaN и undefined.
    window.__words = () => { try { render(); } catch (e) {} const txt = [document.body.innerText, ...(s.log || []).map(e => e.title + ' ' + e.text), JSON.stringify(heroAt278?.() || {}), JSON.stringify(heroAway416?.() || {})].join('\n'); const bad = []; for (const re of [/\b2[2-4]\d\d\b/, /NaN/, /undefined/, /Осталось месяцев/, /\b(1[0-9]{3}|[2-9][0-9]{3}) мес/, /\b(1[5-9][0-9]|2[0-9][0-9]) (лет|года)\b/]) { const m = re.exec(txt); if (m) bad.push(re + ' → …' + txt.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, ' ')); } return bad; };
    window.__cont = id => { const ok = continueAs274(id); __close(); s.clock.running = false; for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } return ok; };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), p = order.indexOf('prison560.js'), d = order.indexOf('life564-data.js'), j = order.indexOf('life564.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > p && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. life564-data.js и life564.js — после prison560.js, перед fixes27590*.js', order.slice(p, f90 + 1));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['life564.js', 'life564-data.js'].every(x => off.includes(x)) && !/\n$/.test(D('offline-assets.json')) && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets.json: два файла, одна строка, по алфавиту');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 436), '0. кэш life-offline-317.436 или новее');
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && (+b414[1] >= 564 || (n => { const top = (require('fs').readFileSync(require('path').join(__dirname, '..', 'docs/CLAUDE-full.md'), 'utf8').match(/Текущая сборка — (\d+)[^;]*?выходит после (\d+)/) || []); return top[1] === n && +top[2] >= 564; })(b414[1])) /* 562: сборка с меньшим номером, вышедшая после — по верхней строке CLAUDE.md */ && /\['564','Пожизненное/.test(D('ui453-data.js')), '0. build414 — сборка 564 и новее, строка в whatsNew453', b414 && b414[0]);
    check(BASE || /\['answer',\{fn:'life564'\}\]/.test(D('director277-data.js')) && ver.dv(INDEX0, 436), '0. director277-data.js: записи life564, ?v=317.436 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'life564-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'life564-data\.js'/.test(TA), '0. life564-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || +((/life564:\s*(\d+)/.exec(D('tools/order_check.js')) || [])[1] || 0) >= 564, '0. order_check: LATE.life564');
    const src = BASE ? '' : ['life564.js', 'life564-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    if (!BASE) {
      const vm = require('vm'), C = {}; vm.createContext(C); vm.runInContext(D('life564-data.js') + ';this.cfg564=cfg564;', C);
      const ALL = require('./lib/countries.js').ALL, miss = ALL.filter(cc => !C.cfg564.rcc[cc]);
      check(!miss.length && ALL.every(cc => /^[ABC]$/.test(C.cfg564.rcc[cc].c) && C.cfg564.rcc[cc].src), '0. пересмотр пожизненного — строка у каждой страны реестра', miss);
    }
    check(BASE || /Пожизненное и продолжение за заключённого с 564/.test(D('docs/CLAUDE-full.md')) && /(Текущая сборка — |до неё )564/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-564.txt')), '0. CLAUDE.md, CHANGES-564.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 564' : 'код: файлы 564') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = () => {
        const id = __dead('ru');
        const c = continueCandidatesFresh274().find(x => x.id === id);
        const ok = continueAs274(id);
        return JSON.stringify({ dis: c && c.disabled, ok }) + '\n' + SNAP();
      };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x.split('\n')[1], y.split('\n')[1]), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__life564On — s побайтово как без файлов 564', dif);
      check(typeof a === 'string' && /"dis":"Пожизненный срок/.test(a) && /"ok":false/.test(a), '1. без флага пожизненный в списке — серый, продолжения нет', typeof a === 'string' ? a.split('\n')[0] : a);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('ru', 24);
        const c = continueCandidatesFresh274().find(x => x.id === id);
        out.cand = c && { dis: c.disabled, care: c.care };
        s.housing.mode = s.housing.mode; // как есть
        out.ok = __cont(id);
        if (!out.ok) return out;
        const q = (s.justice91?.cases94 || []).find(x => x.key === 'prior274');
        out.q = q && { life: q.sentence.life564, served0: q.sentence.served0, long: q.sentence.ends - q.sentence.starts };
        out.home0 = s.housing.mode; out.first = (s.log.find(e => e.title === 'История семьи продолжается') || {}).text || '';
        s.housing.mode = 'rent';
        out.seen = [];
        for (let i = 0; i < 14; i++) {
          __month();
          if (i === 0) { out.custody = courtCustody94(); out.away = heroAway416(); out.svc = svcHome95(s.clock.ticks); out.home = s.housing.mode; out.intro = s.log.slice(0, 6).map(e => e.title); }
          const w = __pend(); if (!w) continue;
          resolvePending(); out.seen.push(w.k); out.labels = out.labels || {}; out.labels[w.k] = __labels();
          if (w.k === 'work') __click(/^Мастерская/); else if (w.k === 'mate') __click(/^Держаться вместе/); else if (w.k === 'study') __click(/^Курс · /);
          else if (w.k === 'visit') __click(/^Попросить никого|^Ждать|^Написать/); else if (w.k === 'behave') __click(/^Отойти/); else __first();
          while ($('#modal').open) closeModal();
        }
        out.z = s.prison560 && { seen: s.prison560.seen, mate: s.prison560.mate };
        const mate1 = s.prison560?.mate;
        // Годы идут: через 30–48 месяцев одна из сцен приходит снова.
        const again = [];
        for (let i = 0; i < 110; i++) { __month(); const w = __pend(); if (!w) continue; resolvePending(); again.push(w.k); if (w.k === 'mate') __click(/^Держаться вместе/); else if (w.k === 'work') __click(/^Кухня/); else __first(); while ($('#modal').open) closeModal(); }
        out.again = again; out.r = s.life564 && s.life564.r; out.mate2 = s.prison560?.mate; out.mate1 = mate1;
        out.stillJail = courtCustody94(); out.age = s.age;
        const menu = []; const keep = show; show = (t, x) => { menu.push(String(x)); show = keep; };
        try { courtMenu94(q.id); } finally { show = keep; }
        out.court = menu[0];
        out.death = typeof mortality2581Base === 'object' && typeof mortality2581Base.deathChance258 === 'function';
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.cand && r.cand.dis === '' && /Отбывает пожизненный срок: новая жизнь начнётся в колонии/.test(r.cand.care), '2. строка списка доступна, подсказка — новая жизнь в колонии', r.cand || r);
      check(r.ok && r.q && r.q.life === 1 && r.q.served0 === 24 && r.q.long >= 2400, '2. продолжение: дело «до начала истории» — пожизненный срок, отсиженное помнится', [r.ok, r.q]);
      check(r.custody === true && r.away && r.away.why === 'jail' && r.away.until === null, '2. срок идёт: courtCustody94, heroAway416 без «вернётся»', [r.custody, r.away]);
      check(r.home0 === 'unstable42' && !/снимаете жильё|пока живёте у/.test(r.first) && /Жилья на воле больше нет/.test(r.first) && /Сейчас в заключении, срок пожизненный/.test(r.first) && !/начнётся в колонии/.test(r.first), '2. по проверке: жильё на воле — сразу при продолжении; первая запись — не из будущего', [r.home0, r.first]);
      check(r.svc === true && r.home === 'unstable42' && r.intro && r.intro.includes('Пожизненный срок'), '2. первый месяц: запись «Пожизненный срок», жильё оставлено, быт казённый', [r.svc, r.home, r.intro]);
      check(r.seen && r.seen.slice(0, 6).join(',') === 'dist,work,mate,study,visit,behave' && !r.seen.includes('udo') && !r.seen.includes('settle'), '2. глава 560 по порядку, без УДО и колонии-поселения', r.seen);
      check(r.again && r.again.length >= 2 && r.r >= 2 && !r.again.includes('udo'), '2. годы идут: сцены приходят снова', [r.again, r.r]);
      check(r.mate2 && r.mate1 && r.mate2 !== r.mate1 || !(r.again || []).includes('mate'), '2. повторный сосед — новый человек', [r.mate1, r.mate2]);
      check(r.stillJail && /Срок: пожизненный/.test(String(r.court)) && !/Осталось месяцев/.test(String(r.court)), '2. через 10 лет — всё ещё срок; карточка дела — «Срок: пожизненный»', [r.stillJail, r.court]);
      check(r.death, '2. смерть 409 / 258.1 — как у всех (функции на месте)');
      check(r.bad && !r.bad.length, '2. без NaN', r.bad);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('de', 15 * 12 - 3);
        out.ok = __cont(id);
        if (!out.ok) return out;
        out.next = s.life564 && s.life564.next;
        const ks = [];
        let rv = null;
        for (let i = 0; i < 12 && !rv; i++) {
          __month(); const w = __pend(); if (!w) continue;
          resolvePending(); ks.push(w.k);
          if (w.k === 'review') {
            const z = s.life564, C = lifeCase564(), p = reviewP564(C), ch = chance560('review|' + C.id + '|' + (z.n || 0), p);
            rv = { want: ch.ok, text: document.querySelector('#modal')?.textContent || '', labels: __labels() };
            __click(/^Подать прошение/);
            rv.T = s.clock.ticks; rv.free = !!C.sentence.free564; rv.ends = C.sentence.ends; rv.next = z.next;
          } else __first();
          while ($('#modal').open) closeModal();
        }
        out.ks = ks; out.rv = rv;
        if (rv && rv.free) {
          const seen = [];
          for (let i = 0; i < 5; i++) { __month(); const w = __pend(); if (w) { seen.push(w.k); resolvePending(); __first(); while ($('#modal').open) closeModal(); } }
          out.after = { seen, jail: courtCustody94() };
        }
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.ok && r.rv, '3. Германия, 15 лет: окно «Пересмотр срока» приходит', r);
      check(r.rv && /отпустят — \d+%/.test(r.rv.text) && r.rv.labels.some(x => /^Не подавать/.test(x)), '3. «отпустят — N%» и «Не подавать в этот раз»', r.rv);
      check(r.rv && r.rv.free === r.rv.want && (r.rv.free ? r.rv.ends === r.rv.T + 1 : r.rv.next === r.rv.T + 24), '3. число = исход: отпустили — срок кончается в следующем месяце, отказ — снова через 2 года', r.rv);
      check(!r.rv || !r.rv.free || r.after && !r.after.jail && r.after.seen.includes('free'), '3. отпустили — свобода и «Первые месяцы на свободе»', r.after);
      check(r.bad && !r.bad.length, '3. без NaN', r.bad);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('us', 30 * 12);
        out.care = continueCandidatesFresh274().find(x => x.id === id)?.care;
        out.ok = __cont(id);
        out.next = s.life564?.next;
        const ks = [];
        for (let i = 0; i < 24; i++) { __month(); const w = __pend(); if (w) { ks.push(w.k); resolvePending(); __first(); while ($('#modal').open) closeModal(); } }
        out.ks = ks; out.jail = courtCustody94();
        return out;
      });
      check(!r.error && r.ok && /закон страны не даёт/.test(r.care || ''), '4. США: подсказка — досрочного закон не даёт', r);
      check(r.ks && !r.ks.includes('review') && r.jail, '4. пересмотра нет, срок идёт', r.ks);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('ru', 120);
        out.ok = __cont(id);
        for (let i = 0; i < 8; i++) { __month(); const w = __pend(); if (w) { resolvePending(); __first(); while ($('#modal').open) closeModal(); } }
        s.dead = true; s.ending = 'Жизнь закончилась.';
        const F = finaleData309(s, s);
        out.facts = (F?.all || []).map(f => f.k + ': ' + f.text);
        out.titles = (F?.titles || []).map(t => t.text);
        return out;
      });
      check(!r.error && r.ok && r.facts && r.facts.some(t => /^life564: .*в заключении, по пожизненному сроку/.test(t)), '5. факт итогов: годы в заключении по пожизненному сроку', r.facts);
      check(r.facts && !r.facts.some(t => /^(prison560|oneCity|cities|jobs|tenure):/.test(t)), '5. без «до свободы оставалось …», «одного города» и работодателей', r.facts);
      check(r.titles && r.titles.some(t => /за стеной$/.test(t)), '5. титул «… за стеной»', r.titles);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('ru', 30);
        out.ok = __cont(id);
        if (!out.ok) return out;
        out.money = __money(4);
        for (let i = 0; i < 30; i++) { __month(); const w = __pend(); if (w) { resolvePending(); __first(); while ($('#modal').open) closeModal(); } }
        out.words = __words();
        out.court = (() => { const q = lifeCase564(); const menu = []; const keep = show; show = (t, x) => { menu.push(String(x)); show = keep; }; try { courtList94(); } catch (e) {} finally { show = keep; } return menu[0] || ''; })();
        out.where = heroAt278().text;
        out.bad = __bad();
        return out;
      });
      if (process.env.DUMP) console.log('DUMP 6', JSON.stringify(r).slice(0, 2500));
      check(!r.error && r.ok && r.money && JSON.stringify(r.money.F) === JSON.stringify(r.money.fact), '6. прогноз = факт после продолжения (жильё оставлено сразу)', r.money || r);
      check(r.words && !r.words.length, '6. срок словами: нет «2240», тысяч месяцев, NaN, undefined — ни в «Истории», ни на экране', r.words);
      check(r.where && !/вернётся|до \d/.test(r.where), '6. где герой — без «вернётся»', r.where);
      check(r.bad && !r.bad.length, '6. без NaN', r.bad);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('ru', 300, 64);
        out.ok = __cont(id);
        if (!out.ok) return out;
        out.age0 = s.age;
        for (let i = 0; i < 40; i++) { __month(); const w = __pend(); if (w) { resolvePending(); __first(); while ($('#modal').open) closeModal(); } }
        out.age = s.age; out.jail = courtCustody94();
        out.ret = !!s.pension283?.ret; const b = typeof ben283 === 'function' ? ben283() : null; out.pen = b ? Math.round(b.pension || 0) : null; out.assist = b ? (b.assist || 0) + (b.ub || 0) : null;
        out.svc = svcHome95(s.clock.ticks);
        out.money = __money(3);
        out.bad = __bad();
        return out;
      });
      if (process.env.DUMP) console.log('DUMP 7', JSON.stringify(r).slice(0, 2500));
      check(!r.error && r.ok && r.jail && r.ret && r.pen > 0 && r.assist === 0, '7. пенсионер в колонии: пенсия 283 назначена и идёт, пособий и помощи нет', r);
      check(r.svc === true, '7. быт казённый и у пенсионера', r.svc);
      check(r.money && JSON.stringify(r.money.F) === JSON.stringify(r.money.fact), '7. прогноз = факт с пенсией в колонии', r.money);
      check(r.bad && !r.bad.length, '7. без NaN', r.bad);
      check(errors.length === 0, '7. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('de', 15 * 12 - 2);
        out.ok = __cont(id);
        if (!out.ok) return out;
        cfg564.review.lo = .99; cfg564.review.hi = .99;
        let rv = null;
        for (let i = 0; i < 12 && !rv; i++) {
          __month(); const w = __pend(); if (!w) continue;
          resolvePending();
          if (w.k === 'review') { rv = { hint: document.querySelector('#modal')?.textContent || '' }; __click(/^Подать прошение/); rv.T = s.clock.ticks; rv.free = !!lifeCase564() === false; }
          else __first();
          while ($('#modal').open) closeModal();
        }
        out.rv = rv;
        if (!rv) return out;
        out.money = __money(4);
        out.jail = courtCustody94(); out.home = s.housing.mode; out.svc = svcHome95(s.clock.ticks);
        out.words = __words();
        out.bad = __bad();
        return out;
      });
      if (process.env.DUMP) console.log('DUMP 8', JSON.stringify(r).slice(0, 2500));
      check(!r.error && r.ok && r.rv && /отпустят — 99%/.test(r.rv.hint) && r.rv.free, '8. пересмотр «отпустят — 99%» — отпустили', r.rv || r);
      check(r.money && JSON.stringify(r.money.F) === JSON.stringify(r.money.fact), '8. прогноз = факт через месяц выхода', r.money);
      check(r.jail === false && r.svc === false && r.home === 'unstable42', '8. на свободе: срока нет, быт свой, жильё искать', [r.jail, r.svc, r.home]);
      check(r.words && !r.words.length, '8. после выхода — без «2240» и тысяч месяцев', r.words);
      check(r.bad && !r.bad.length, '8. без NaN', r.bad);
      check(errors.length === 0, '8. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('us', 40);
        out.ok = __cont(id);
        if (!out.ok) return out;
        const ticks = [], seenAll = [];
        for (let i = 0; i < 240 && !s.dead; i++) { __month(); const w = __pend(); if (!w) continue; ticks.push([s.clock.ticks, w.k]); resolvePending(); __first(); while ($('#modal').open) closeModal(); }
        out.ticks = ticks; out.r = s.life564?.r; out.dead = s.dead;
        // Сразу после смерти до первого месяца — итоги без «оставалось …».
        return out;
      });
      const after = (r.ticks || []).slice(6), gaps = after.slice(1).map((x, i) => x[0] - after[i][0]);
      if (process.env.DUMP) console.log('DUMP 9', JSON.stringify(r).slice(0, 2500));
      check(!r.error && r.ok && after.length >= 3 && after.length <= 9, '9. 20 лет: повторных сцен 3–9 (раз в 30–48 месяцев)', r.ticks);
      check(gaps.every(g => g >= 28), '9. между повторами не меньше 28 месяцев', gaps);
      check(errors.length === 0, '9. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        const id = __dead('ru', 60);
        out.ok = __cont(id);
        s.dead = true; s.ending = 'Жизнь закончилась.';
        const F = finaleData309(s, s);
        out.facts = (F?.all || []).map(f => f.k + ': ' + f.text);
        return out;
      });
      if (process.env.DUMP) console.log('DUMP 10', JSON.stringify(r).slice(0, 2500));
      check(!r.error && r.ok && r.facts.some(t => /^life564: /.test(t)) && !r.facts.some(t => /^prison560:|оставалось/.test(t)), '10. смерть до первого месяца срока — итоги без «оставалось …»', r.facts);
      check(errors.length === 0, '10. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
