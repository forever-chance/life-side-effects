// Проверки сборки 289 «Детство: подростковые риски и побег из дома» (childhood289.js, childhood289-data.js,
// childhood289-win.js; классы — director277-data.js). Без сервера:
//   node tools/verify289_childhood.js      BASE=1 — index.html без childhood289*.js (проверки того, что делает сборка, падают)
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-289.txt, LIVE_DATA, без lookbehind.
// 1. Проба → привычка быстрее, чем у взрослого (та же habits78); где достали — по закону; сцена и записи.
// 2. Закон страны по году: аборт, согласие родителей, усыновление.
// 3. Родители узнали: тип по чертам 277.2 и норме страны, напряжение, «Домашний арест».
// 4. Беременность героини: окно, «Что делать» (серая с причиной), оставить → обычное рождение, запись pg-20; пункт
//    «Ожидают ответа» и «×» по теме; реакция «выгнать» → побег; герой-парень.
// 5. Побег → бабушка → опека и жильё («Живёте у бабушки»), «Родителям сообщили», «Бабушка стала опекуном»; возвращение.
// 6. Сторона родителя: пришёл пьяным, не пришёл домой, «Уходи», беременность дочери.
// 7. Мысли 277.1; старое сохранение; продолжение 274; нет NaN; случайные числа игры не тратятся.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="childhood289(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };

async function page(browser, { seed = 289, country = 'es', gender = 'f', viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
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
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__months = n => { for (let i = 0; i < n && !s.dead; i++) __month(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__set = (p, ids) => { characterData43(p); p.character43.ids = ids.slice(); p.traitsOpen2772 = 1; };
    // Подросток 16 лет, живёт с мамой и папой (оба без черт), бабушка в том же городе, друг-ровесник.
    window.__teen = (age = 16) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 50;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Партнер', 'Друг'].includes(p.role));
      const m = __person('Мать', 60, 44, 'f'), f = __person('Отец', 60, 46, 'm'), g = __person('Бабушка', 60, 70, 'f'), fr = __person('Друг', 60, age, 'f');
      for (const p of [m, f, g, fr]) __set(p, []);
      __set(s, []); s.character43.ids = [];
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: m.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country }; s.school.grades = 70;
      delete s.child289; child289(); s.child289.since = s.clock.ticks - 3; if (s.familyLife) s.familyLife.birth = null;
      try { const h = habits78(); h.smoke = { strength: 0 }; h.drink = { strength: 0 }; } catch (e) {}
      if (s.director277) s.director277.y = null;
      return { m: m.id, f: f.id, g: g.id, fr: fr.id };
    };
    window.__labels = () => [...document.querySelectorAll('#modal .options button')].map(b => (b.childNodes[0]?.textContent || '').trim());
    window.__btn = l => [...document.querySelectorAll('#modal .options button')].find(b => (b.childNodes[0]?.textContent || '').trim() === l);
    window.__info = l => { const b = __btn(l); return b ? { d: b.disabled, h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | ') } : null; };
    window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
    window.__open = q => { __close(); s.pending = [q]; resolvePending(); return { title: $('#modal h2')?.textContent || '', labels: __labels(), text: $('#modal').innerText }; };
    window.__last = (n = 6) => s.log.slice(0, n).map(e => e.title + ' | ' + e.text);
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/Infinity|expires|exp\b/.test(x)).slice(0, 8); };
    window.__cls = t => recordClass277(t, 'Взросление', false, [], null);
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('childhood289-win.js'), d = order.indexOf('childhood289-data.js'), c = order.indexOf('childhood289.js');
    check(w > order.indexOf('traits2772-win.js') && w < order.indexOf('gate277b.js'), '0. childhood289-win.js — после traits2772-win.js, до gate277b.js');
    check(d > order.indexOf('fixes27544.js') && c === d + 1 && c < order.indexOf('bootstrap61.js') && d > order.indexOf('prefs2772.js') && d > order.indexOf('thoughts2771.js'), '0. childhood289-data.js и childhood289.js — после fixes27544.js и мыслей, перед bootstrap61.js');
    check(/childhood289\.js\?v=289/.test(INDEX_RAW) && /childhood289-data\.js\?v=289/.test(INDEX_RAW) && /childhood289-win\.js\?v=289/.test(INDEX_RAW) && /director277-data\.js\?v=(289|2[89]\d)/.test(INDEX_RAW), '0. ?v=289 у новых файлов и director277-data.js');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['childhood289.js', 'childhood289-data.js', 'childhood289-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    check(/life-offline-(289|2[89]\d|29\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-289 (или новее)');
    const lb = ['childhood289.js', 'childhood289-data.js', 'childhood289-win.js', 'director277-data.js'].filter(f => /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length, '0. без lookbehind', lb);
    check(/289/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /childhood289/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')), '0. CLAUDE.md: абзац о 289');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-289.txt')), '0. CHANGES-289.txt');
    check(/childhood289-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit.py: childhood289-data.js в LIVE_DATA');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
    const have = await ev(pg, () => typeof child289 === 'function');
    check(have === !BASE, '1. модуль загружен' + (BASE ? ' (BASE: нет)' : ''));
    if (BASE) {
      const b = await ev(pg, () => ({ cls: typeof pendingClass277 !== 'undefined' && pendingClass277.try289, win: typeof openWin289 }));
      check(b.cls === 'ordinary', '(BASE) классы в director277-data.js остаются', b);
      check(false, '(BASE) без childhood289*.js проверки сборки не проходят');
    } else try {
      // ---------- 1. Проба → привычка ----------
      const r1 = await ev(pg, () => {
        __teen(16);
        const out = {};
        // Подросток: три пробы с промежутком в полгода — привычка (сила 3).
        const t0 = s.clock.ticks; const h = habits78();
        for (let i = 0; i < 3; i++) { s.clock.ticks = t0 + i * 6; teenTry289('smoke'); }
        out.teen = h.smoke.strength;
        // Взрослый с той же частотой (useHabit78: повтор в пределах 4 мес.) — сила не растёт.
        h.drink = { strength: 0 }; const age = s.age; s.age = 30; s.cash = 1e6;
        for (let i = 0; i < 3; i++) { s.clock.ticks = t0 + 20 + i * 6; useHabit78('drink'); }
        out.adult = h.drink.strength; s.age = age; s.clock.ticks = t0;
        h.smoke = { strength: 0 }; h.drink = { strength: 0 };
        // Сцена «За гаражами».
        const fr = s.people.find(p => p.role === 'Друг');
        const w = __open({ type: 'try289', scene: 'try-01', kind: 'smoke', personId: fr.id, t: s.clock.ticks });
        out.win = w; out.clicked = __click('Попробовать'); out.log = __last(3); out.str = habits78().smoke.strength;
        out.pending = s.pending.length;
        return out;
      });
      ck(() => r1.teen === 3 && r1.adult === 1, '1. подросток: три пробы раз в полгода — привычка (3); взрослый с той же частотой — сила 1 (та же habits78)', r1);
      ck(() => r1.win.title === 'За гаражами' && JSON.stringify(r1.win.labels) === JSON.stringify(['Попробовать', 'Отказаться', 'Сделать вид']), '1. сцена «За гаражами»: три кнопки', r1.win);
      ck(() => r1.clicked && r1.str === 1 && /^(Затянулись|Кашель) \|/.test(r1.log[0] || r1.log[1] || '') && !/[{}<>\[\]]/.test(r1.log.join(' ')), '1. «Попробовать» — запись «Затянулись»/«Кашель» с «где достали», сила 1, без хвостов разметки', r1.log);
      const r1b = await ev(pg, () => {
        const out = {}, keep = s.year, cc = s.country;
        // Где достали: в Испании с 2005 табак — с 18 → подростку не по закону; во Франции до 2009 — с 16 → «даже не посмотрели».
        s.year = 2024; out.es = whereLine289('smoke', 'try-02', null);
        s.country = 'fr'; s.year = 2005; out.fr = whereLine289('smoke', 'try-02', null);
        s.country = cc; s.year = keep;
        out.cls = ['Первый глоток', 'Поймали', 'Отказались', 'Приглашение', 'Бабушка стала опекуном', 'Ночной разговор · Нина', 'Нина ушла из дома'].map(__cls);
        return out;
      });
      ck(() => r1b.fr === 'В магазине на вас даже не посмотрели. Странно: вам всегда казалось, что в этот момент должна играть музыка.' && r1b.es !== r1b.fr, '1. где достали — по закону страны и году (fr 2005 — можно с 16; es 2024 — нет)', r1b);
      check(JSON.stringify(r1b.cls) === JSON.stringify(['important', 'answer', 'ordinary', 'important', 'must', 'important', 'important']), '1. классы записей (director277-data.js, тег «Взросление»)', r1b.cls);

      // ---------- 2. Закон ----------
      const r2 = await ev(pg, () => {
        const w = (cc, year, o = {}) => abortWhy289({ cc, year, age: 16, weeks: 8, consent: false, ...o });
        return {
          es2012: w('es', 2012), es2016: w('es', 2016), es2016c: w('es', 2016, { consent: true }), es2024: w('es', 2024), es2024late: w('es', 2024, { weeks: 16 }),
          pl: w('pl', 2022, { consent: true }), kr: w('kr', 2022, { consent: true }), kr2019: w('kr', 2019, { consent: true }), us: w('us', 2023), usC: w('us', 2023, { consent: true }),
          eg: w('eg', 2020, { consent: true }), fr: w('fr', 2023), nl15: w('nl', 2020, { age: 15 }), nl16: w('nl', 2020), it: w('it', 2020), ru15: w('ru', 2020, { age: 15 }),
          law: lawLines289('de', 2020)
        };
      });
      const T = { p11: 'По закону страны нужно согласие родителей.', p10: 'Закон страны разрешает это только по медицинским показаниям — у вас такого основания нет.', p14: 'Срок, до которого закон это разрешает, уже прошёл.' };
      ck(() => r2.es2012 === null && r2.es2016 === T.p11 && r2.es2016c === null && r2.es2024 === null && r2.es2024late === T.p14, '2. Испания: 2010 — сама с 16, 2015–2022 — согласие родителей, с 2023 — снова сама; срок 14 недель', r2);
      ck(() => r2.pl === T.p10 && /^Закона, который прямо это разрешает/.test(r2.kr || '') && r2.kr2019 === T.p10 && /решает закон региона/.test(r2.us || '') && r2.usC === null && r2.eg === 'По закону страны это запрещено.', '2. Польша — показания; Корея с 2021 — закона нет; США — закон региона; Египет — запрещено', r2);
      ck(() => r2.fr === null && r2.nl15 === T.p11 && r2.nl16 === null && /суда/.test(r2.it || '') && r2.ru15 === null, '2. Франция — сама со взрослым; Нидерланды с 16; Италия — родители или суд; Россия с 15', r2);
      check(/до 12 недель/.test(r2.law) && /С 16 лет/.test(r2.law), '2. «Подробнее»: закон словами', r2.law);

      // ---------- 3. Родители узнали ----------
      const r3 = await ev(pg, () => {
        const ids = __teen(16), m = living(ids.m), out = {};
        __set(m, []); out.calm = parentType289(m);
        __set(m, ['trait-08']); out.strict = parentType289(m);
        __set(m, ['trait-21']); out.anxious = parentType289(m);
        __set(m, ['trait-42']); out.indiff = parentType289(m);
        __set(m, []); const cc = s.country; s.country = 'eg'; m.country = 'eg'; m.want = 'roots'; out.eg = parentType289(m); s.country = cc; m.country = cc;
        __set(m, ['trait-08']); m.tension289 = 10; delete m.tensionHi289;
        s.child289.tries.smoke = { n: 2, first: 0, last: s.clock.ticks };
        const w = __open({ type: 'found289', personId: m.id, how: 'smell', kind: 'smoke', t: s.clock.ticks });
        out.title = w.title; out.labels = w.labels; out.text = $('#modal p')?.textContent || w.text;
        out.clicked = __click('Промолчать'); out.log = __last(2); out.tension = m.tension289;
        return out;
      });
      ck(() => r3.calm === 'calm' && r3.strict === 'strict' && r3.anxious === 'anxious' && r3.indiff === 'indiff' && r3.eg === 'strict', '3. тип родителя по чертам 277.2, ценностям и норме страны', r3);
      ck(() => r3.title === 'Родители узнали' && r3.labels.length === 4 && /Что это за запах/.test(r3.text), '3. окно: как узнали + реакция, четыре ответа', r3);
      ck(() => r3.clicked && /^Домашний арест \|/.test(r3.log[0]) && r3.tension >= 30, '3. строгий родитель, «Промолчать» — «Домашний арест», напряжение растёт', [r3.log, r3.tension]);

      // ---------- 4. Беременность ----------
      const r4 = await ev(pg, () => {
        const ids = __teen(16), m = living(ids.m), out = {}; s.year = 2018; // Испания 2015–2022: согласие родителей
        const P = __person('Партнер', 70, 17, 'm'); P.teenPair54 = { started: s.clock.ticks, ages: [16, 17] }; P.cohabit = false;
        const st = s.child289; st.preg = { t: s.clock.ticks - 1, pid: P.id, boy: false, state: 'late', told: false, reaction: null, decided: null, dad: null };
        // Месяц: «Две полоски» (обязательное).
        pregProgress289(st, st.preg, s.clock.ticks);
        out.q = s.pending.map(q => q.type);
        out.cls = pendingClass277.preg289;
        const w = __open(s.pending[0]);
        out.win = { title: w.title, labels: w.labels };
        __click('Пока ничего не делать');
        out.rec = __last(1)[0];
        const item = decisionItems24().find(i => i.ref.kind === 'teen289');
        out.item = item ? item.title + ' · ' + item.note : null;
        out.topic = topic270(item?.ref || { kind: 'teen289', id: 'x' }, null);
        // «Что делать»: прервать — серая с причиной (согласие родителей), есть «Сказать родителям».
        openDecision24('teen289', item?.ref.id);
        out.what = { labels: __labels(), abort: __info('Прервать беременность'), adopt: __info('Оставить и отдать на усыновление после родов') };
        out.card = !!document.querySelector('#modal .top273');
        __click('Оставить ребёнка');
        out.after = { birth: s.familyLife.birth, rec: __last(1)[0], item: decisionItems24().some(i => i.ref.kind === 'teen289') };
        // Рождение — обычным путём.
        const due = s.familyLife.birth?.due ?? 0; let n = 0;
        while (s.clock.ticks < due + 1 && n++ < 14) __month();
        const kid = s.people.find(p => p.role === 'Ребенок' && p.age === 0);
        out.kid = kid ? { name: kid.name, parents: kid.birth49?.parents } : null;
        out.kidRec = kid ? (s.log.find(e => e.title === kid.name + ' дома')?.text || '') : '';
        out.done = st.preg.done;
        return out;
      });
      ck(() => r4.q.includes('preg289') && r4.cls === 'must' && r4.win.title === 'Две полоски' && r4.win.labels.length === 5, '4. «Две полоски» — обязательное окно, пять кнопок', r4);
      check(/^Две полоски \|/.test(r4.rec || '') && r4.item === 'Две полоски · Решить, что делать' && r4.topic === 'teen289:preg', '4. «Пока ничего не делать» — запись и пункт «Ожидают ответа» (тема teen289:preg)', r4);
      ck(() => r4.what.abort?.d && /согласие родителей/.test(r4.what.abort.h) && r4.what.adopt?.d && r4.what.labels.includes('Сказать родителям') && r4.card, '4. «Что делать»: прервать и усыновление — серые с причиной; «Сказать родителям»; карточка 273', r4.what);
      ck(() => r4.after.birth?.teen289 && /^Оставляем \|/.test(r4.after.rec) && !r4.after.item, '4. «Оставить ребёнка» — обычный путь рождения (s.familyLife.birth), запись «Оставляем», пункт ушёл', r4.after);
      ck(() => r4.kid && r4.kid.parents.includes('player') && /Вам 1[67] лет/.test(r4.kidRec) && r4.done, '4. ребёнок родился и живёт с героиней; запись «Имя дома» — текстом сборки', r4);

      const r4b = await ev(pg, () => {
        const ids = __teen(16), m = living(ids.m), out = {}; s.year = 2018;
        __set(m, ['trait-08', 'trait-37']); m.want = 'roots';
        const P = __person('Партнер', 70, 17, 'm'); P.teenPair54 = { started: s.clock.ticks, ages: [16, 17] };
        const st = s.child289; st.preg = { t: s.clock.ticks - 2, pid: P.id, boy: false, state: 'known', known: s.clock.ticks - 1, told: false, reaction: null, decided: null };
        // Перебираем зерно: реакция строгой мамы — давить или выгнать.
        let w = null;
        for (let k = 0; k < 40; k++) { st.preg.t = s.clock.ticks - 2 - k * 13; if (reactKind289('strict', 'pregReact|' + st.preg.t + '|' + m.id) === 'out') break; }
        st.preg.t = st.preg.t; w = __open({ type: 'pregReact289', personId: m.id, t: s.clock.ticks });
        out.text = $('#modal p')?.textContent || ''; out.labels = w.labels; out.react = st.preg.reaction; out.tension = m.tension289;
        out.clicked = __click('Уйти из дома');
        out.next = { title: $('#modal h2')?.textContent, labels: __labels(), q: s.pending[0]?.type };
        return out;
      });
      ck(() => r4b.react === 'out' && /ищи, где жить/.test(r4b.text) && r4b.tension >= 40 && !r4b.labels.includes('Принять помощь'), '4. строгая мама «выгоняет»: текст pg-25, напряжение +40, «Принять помощь» нет', r4b);
      ck(() => r4b.clicked && r4b.next.title === 'Дальше так нельзя' && r4b.next.labels.includes('Позвонить в службу помощи'), '4. «Уйти из дома» → окно побега, в нём служба помощи', r4b.next);

      const r4c = await ev(pg, () => {
        __close(); const ids = __teen(17); s.gender = 'm'; const out = {};
        const G = __person('Партнер', 70, 16, 'f'); G.teenPair54 = { started: s.clock.ticks, ages: [17, 16] };
        const st = s.child289; st.preg = { t: s.clock.ticks - 1, pid: G.id, boy: true, state: 'late' };
        pregProgress289(st, st.preg, s.clock.ticks);
        const w = __open(s.pending[0]); out.title = w.title; out.labels = w.labels;
        __click('Перестать отвечать'); out.log = __last(2); out.decided = st.preg.decided;
        s.gender = 'f';
        return out;
      });
      ck(() => r4c.title === 'Две полоски' && r4c.labels.includes('Перестать отвечать') && /^Вы не ответили \|/.test(r4c.log[1] || '') && /решила/.test(r4c.log[0]) && r4c.decided, '4. герой-парень: «Две полоски» от девушки, «Перестать отвечать» — запись и её решение', r4c);

      // ---------- 5. Побег → бабушка → опека ----------
      const r5 = await ev(pg, () => {
        __close(); const ids = __teen(16), m = living(ids.m), g = living(ids.g), out = {};
        __set(m, ['trait-19']); m.tension289 = 75; m.tensionHi289 = s.clock.ticks - 4;
        const keep = { ...child289Cfg.run }; child289Cfg.run.base = 9; child289Cfg.run.cap = 1; s.child289.runLast = null;
        out.pushed = runMonth289(s.child289, s.clock.ticks); Object.assign(child289Cfg.run, keep);
        const q = s.pending.find(x => x.type === 'run289'); out.q = q ? { why: q.why, thrown: q.thrown, cls: pendingClass277.run289 } : null;
        const w = __open({ ...q, thrown: false });
        out.labels = w.labels; out.text = $('#modal').innerText;
        out.go = __click('Попросить приютить бабушку или дедушку');
        out.night = { title: $('#modal h2')?.textContent, text: $('#modal').innerText, labels: __labels() };
        out.stay = __click('Остаться у бабушки до восемнадцати');
        out.home = { mode: s.housing.mode, occ: s.housing.occupant === g.id, care: s.family17?.care136?.kind, reason: s.family17?.care136?.reason, rec: __last(1)[0] };
        try { out.where = roleGenitive268(g); } catch (e) { out.where = String(e); }
        __months(1); out.m1 = s.log.slice(0, 8).map(e => e.title);
        __months(6); out.m7 = s.log.slice(0, 20).map(e => e.title); out.formal = s.child289.guard?.formal;
        out.nan = __nan();
        return out;
      });
      ck(() => r5.pushed && r5.q && r5.q.cls === 'answer', '5. долго высокое напряжение и конфликтный родитель — окно «Дальше так нельзя» (ответ)', r5.q);
      ck(() => r5.labels.length >= 6 && r5.labels.includes('Позвонить в службу помощи') && r5.labels.includes('Остаться и попробовать поговорить'), '5. куда: друг, бабушка, брат/сестра, партнёр, служба помощи; «поговорить» — когда уходите сами', r5.labels);
      ck(() => r5.go && r5.night.title === 'Что дальше' && /Бабушка открыла дверь/.test(r5.night.text), '5. первая ночь у бабушки — «Что дальше»', r5.night);
      ck(() => r5.stay && r5.home.mode === 'host' && r5.home.occ && r5.home.care === 'relative' && /^Живёте у бабушки \|/.test(r5.home.rec) && r5.where === 'бабушки', '5. «Остаться у бабушки до восемнадцати»: жильё у бабушки (host), опека relative, «Живёте у бабушки»', r5.home);
      ck(() => r5.m1.includes('Родителям сообщили') && r5.m7.includes('Бабушка стала опекуном') && r5.formal, '5. через месяц «Родителям сообщили», через полгода «Бабушка стала опекуном»', [r5.m1, r5.m7]);
      ck(() => !r5.nan.length, '5. NaN нет', r5.nan);
      const r5b = await ev(pg, () => {
        __close(); const ids = __teen(16), m = living(ids.m), out = {};
        m.tension289 = 70;
        __open({ type: 'run289', personId: m.id, why: 'conflict', thrown: true, t: s.clock.ticks });
        out.labels = __labels();
        __click('Остаться у подруги — ' + nm289(living(ids.fr)));
        out.next = __labels();
        __click('Вернуться и поговорить'); out.rec = __last(1)[0]; out.tension = m.tension289; out.done = s.child289.run.done; out.mode = s.housing.mode;
        return out;
      });
      ck(() => !!r5b.labels && !r5b.labels.includes('Остаться и попробовать поговорить') && r5b.next.includes('Вернуться и поговорить') && /^Вернулись и поговорили \|/.test(r5b.rec) && r5b.tension < 70 && r5b.done && r5b.mode === 'parents', '5. выгнали → у подруги → «Вернуться и поговорить»: запись, напряжение ниже, дома', r5b);

      // ---------- 6. Сторона родителя ----------
      const r6 = await ev(pg, () => {
        __close(); s.age = 42; s.birthYear = s.year - 42; s.cash = 1e5; const out = {};
        s.people = s.people.filter(p => !['Ребенок', 'Мать', 'Отец'].includes(p.role));
        const kid = __person('Ребенок', 60, 16, 'f'); __set(kid, []); kid.teen289 = { since: s.clock.ticks - 3 };
        const gm = __person('Мать', 60, 68, 'f');
        out.local = kids289().includes(kid);
        const w = __open({ type: 'kidDrunk289', personId: kid.id, t: s.clock.ticks, known: false, sick: false });
        out.drunk = { title: w.title, labels: w.labels, call: __info('Позвонить родителям друга'), doc: __info('Вызвать врача') };
        __click('Сделать вид, что не заметили'); out.drunkRec = __last(1)[0];
        kid.tension289 = 70;
        __open({ type: 'kidRun289', personId: kid.id, t: s.clock.ticks });
        out.runLabels = __labels();
        __click('Позвонить бабушке или дедушке'); out.runRec = __last(1)[0]; out.away = kid.teen289.away?.at;
        __months(2); out.after = s.log.slice(0, 6).map(e => e.title);
        // Беременность дочери: «Сказать, что так жить в этом доме нельзя» → «Уходи».
        kid.teen289.away = null; kid.teen289.preg = { t: s.clock.ticks, state: 'told' };
        const w2 = __open({ type: 'kidPreg289', personId: kid.id, t: s.clock.ticks });
        out.preg = { title: w2.title, labels: w2.labels };
        __click('Сказать, что так жить в этом доме нельзя');
        out.out = { title: $('#modal h2')?.textContent, labels: __labels(), rec: __last(1)[0] };
        __close();
        out.nan = __nan();
        return out;
      });
      ck(() => r6.local && r6.drunk.title === 'Ребёнок пришёл пьяным' && r6.drunk.labels.length === 6 && r6.drunk.call?.d && /Неизвестно, где дочь была/.test(r6.drunk.call.h) && r6.drunk.doc?.d, '6. «Ребёнок пришёл пьяным»: шесть кнопок, серые — с причиной', r6.drunk);
      check(/^Тишина · /.test(r6.drunkRec || ''), '6. «Сделать вид» — запись «Тишина · Имя»', r6.drunkRec);
      ck(() => r6.runLabels.length === 7 && / ушла из дома \|/.test(r6.runRec) && /Бабушка взяла трубку/.test(r6.runRec) && r6.away === 'grandma', '6. «не пришла домой» → позвонили бабушке: запись, ребёнок у бабушки', [r6.runLabels, r6.runRec]);
      ck(() => r6.after.some(t => / (вернулась|у бабушки)$/.test(t)), '6. через месяц — вернулась или осталась у бабушки', r6.after);
      ck(() => r6.preg.title === 'Разговор на кухне' && r6.preg.labels.length === 5 && r6.out.title === 'Вы сказали: «Уходи»' && / ждёт ребёнка \|/.test(r6.out.rec || ''), '6. беременность дочери → «Уходи» → окно родителя', r6);
      ck(() => !r6.nan.length, '6. NaN нет', r6.nan);

      // ---------- 7. Мысли, старое сохранение, продолжение, случайные числа ----------
      const r7 = await ev(pg, () => {
        __close(); const ids = __teen(16), m = living(ids.m), out = {};
        m.tension289 = 70; m.tensionHi289 = s.clock.ticks - 1;
        const c = thoughtCands289(); out.srcs = c.map(x => x.src + ':' + x.make().sub);
        const th = c.find(x => x.src === 'run289'); const made = th && { ...th.make(), src: 'run289', key: th.key };
        out.acts = made ? acts2771(made).map(a => a.label) : [];
        out.still = made ? still2771(made) : null;
        // Старое сохранение: без s.child289 — первый месяц только заводит состояние, событий нет.
        delete s.child289; s.pending = []; const n0 = s.log.length;
        m.tension289 = 90; m.tensionHi289 = s.clock.ticks - 10;
        month289(); out.old = { st: !!s.child289, since: s.child289?.since === s.clock.ticks, pending: s.pending.filter(q => /289$/.test(q.type)).length, log: s.log.length - n0 };
        return out;
      });
      ck(() => r7.srcs.includes('run289:th-11') && r7.acts.includes('Позвонить в службу помощи') && r7.acts.includes('Написать маме') && r7.still === true, '7. мысль «Как же хочется уйти отсюда» (277.1): служба помощи, «Написать маме»', r7);
      ck(() => r7.old.st && r7.old.since && r7.old.pending === 0 && r7.old.log === 0, '7. старое сохранение: состояние заводится, событий задним числом нет', r7.old);

      const r7b = await ev(pg, () => {
        __close(); __teen(16); const out = {};
        decisionItems24(); // прогрев: семья новых людей (familyState27) заводится один раз и без сборки
        const R = Math.random, keepRender = render; let n = 0; const where = {}, stacks = [];
        let part = 'month';
        Math.random = () => { n++; where[part] = (where[part] || 0) + 1; if (stacks.length < 3) stacks.push(part + ': ' + String(new Error().stack).split('\n').slice(2, 6).join(' < ')); return R(); };
        render = function () {}; // перерисовка экрана — не ход игры (её числа тратит и любой клик без сборки)
        try {
          for (let i = 0; i < 6; i++) { s.child289.mt = null; s.clock.ticks++; month289(); s.pending = []; }
          const fr = s.people.find(p => p.role === 'Друг');
          part = 'open'; __open({ type: 'try289', scene: 'try-01', kind: 'smoke', personId: fr.id, t: s.clock.ticks });
          part = 'click'; __click('Отказаться');
          part = 'open'; __open({ type: 'run289', personId: parents289()[0].id, why: 'conflict', thrown: false, t: s.clock.ticks });
          part = 'click'; __click('Остаться и попробовать поговорить');
          part = 'items'; thoughtCands289(); decisionItems24();
        } finally { Math.random = R; render = keepRender; }
        out.n = n; out.where = where; out.stacks = stacks; return out;
      });
      ck(() => r7b.n === 0, '7. месяц, окна, мысли и пункты не тратят случайные числа игры', r7b);

      // Продолжение 274: ребёнок у бабушки — и в новой жизни живёт у неё; напряжение с умершим переходит.
      const r7c = await ev(pg, () => {
        __close(); s.age = 44; s.birthYear = s.year - 44; s.cash = 1e5; const out = {};
        s.people = s.people.filter(p => !['Ребенок', 'Мать', 'Отец'].includes(p.role));
        const kid = __person('Ребенок', 60, 16, 'm'); kid.bio27 ??= {}; kid.birth49 = { method: 'birth', parents: ['player'] };
        const gm = __person('Мать', 60, 70, 'f');
        kid.tension289 = 72; kid.teen289 = { since: 0, away: { at: 'grandma', gid: gm.id, t: s.clock.ticks - 3, until: s.clock.ticks + 4, long: true } };
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        save(); if (typeof flushSave264 === 'function') flushSave264();
        continueCache274 = null;
        out.ok = continueAs274(kid.id);
        const D = s.people.find(p => p.died274 || /^life274-/.test(p.id));
        out.home = { mode: s.housing.mode, occ: s.housing.occupant === gm.id, care: s.family17?.care136?.kind };
        out.tension = D?.tension289; out.guard = !!s.child289?.guard;
        out.others = s.people.filter(p => p !== D && Number.isFinite(p.tension289)).length;
        return out;
      });
      ck(() => r7c.ok && r7c.home.mode === 'host' && r7c.home.occ && r7c.home.care === 'relative' && r7c.guard, '7. продолжение за сына, который жил у бабушки: в новой жизни — у бабушки, опека переходит', r7c);
      ck(() => r7c.tension === 72 && r7c.others === 0, '7. продолжение: напряжение выбранного с умершим переходит, у остальных снимается', r7c);
    } catch (e) { check(false, 'исключение в проверках', String(e && e.stack || e)); }
    check(!errors.length, 'без ошибок страницы', errors.slice(0, 3));
    await ctx.close();

    // ---------- 8. Телефон 360×740: карточка «Что делать» ----------
    if (!BASE) {
      const { pg: p2, ctx: c2, errors: e2 } = await page(browser, { country: 'de', viewport: { width: 360, height: 740 } });
      const r8 = await ev(p2, () => {
        __teen(16); s.year = 2020;
        s.child289.preg = { t: s.clock.ticks - 1, pid: null, boy: false, state: 'known', known: s.clock.ticks, told: false };
        __open({ type: 'pregWhat289', t: s.clock.ticks });
        const d = $('#modal'), main = d.querySelector('.main273');
        return { card: !!d.querySelector('.top273'), main: main ? [...main.querySelectorAll('button')].map(b => b.childNodes[0].textContent.trim()) : [], scroll: document.documentElement.scrollWidth <= 360, more: d.querySelector('.more273 .infos273')?.textContent || '' };
      });
      ck(() => r8.card && r8.main.includes('Оставить ребёнка') && r8.scroll && /до 12 недель/.test(r8.more), '8. телефон 360×740: «Что делать» — карточка 273, кнопки главными, закон в «Подробнее», без горизонтальной прокрутки', r8);
      check(!e2.length, '8. без ошибок страницы', e2.slice(0, 3));
      await c2.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
