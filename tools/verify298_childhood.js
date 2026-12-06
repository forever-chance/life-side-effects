// Проверки сборки 298 «Детство, часть 2: бедность и большая семья» (childhood298.js, childhood298-data.js,
// childhood298-win.js; классы — director277-data.js). Без сервера:
//   node tools/verify298_childhood.js      BASE=1 — index.html без childhood298*.js (проверки сборки падают)
//   INF=off — без индекса цен 294
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-298.txt, LIVE_DATA, без lookbehind.
// 1. Ступень бедности по тому, что хранит игра (зарплаты родителей, пособие, пол страны 283, запас) — nl ru us in br.
// 2. Все окна героя-ребёнка и героя-родителя открываются, разметка заполнена, серые — с причиной.
// 3. Подработка: строка «Подработка · …» в lines27514 и monthlyBudget; прогноз на полгода = зачислению (с продолжением
//    «свои клиенты»); деньги героя.
// 4. Секция при «тяжело»: окно «Взнос до пятницы»; фонд при школе платит взнос родителю.
// 5. Большая семья: порог по стране (3 / 5).
// 6. След: «привычка беречь» — доля образа жизни 282 ниже.
// 7. Мысли 277.1; старое сохранение; продолжение 274; случайные числа игры не тратятся; отрисовка не пишет в s.
// 8. Прогон детства в пяти странах: частота окон и записей, без ошибок и NaN.
// 9. Телефон 360×740.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="childhood298(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 600) }; } };
const note = t => console.log('note ' + t);

async function page(browser, { seed = 298, country = 'nl', gender = 'f', viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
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
    // Ребёнок age лет живёт с родителями: inc — доли зарплаты родителей (null — родителя нет), sibs — возрасты братьев и сестёр.
    window.__kid = ({ age = 10, inc = [.3, .3], sibs = [], friend = true, gran = true, cash = 0 } = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = cash;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const ps = [];
      if (inc[0] != null) ps.push(__person('Мать', 60, 38, 'f'));
      if (inc[1] != null) ps.push(__person('Отец', 60, 40, 'm'));
      const sb = sibs.map((a, i) => __person(i % 2 ? 'Сестра' : 'Брат', 55, a, i % 2 ? 'f' : 'm'));
      const fr = friend ? __person('Друг', 50, age, 'm') : null, g = gran ? __person('Бабушка', 60, 68, 'f') : null;
      for (const p of [...ps, ...sb, fr, g].filter(Boolean)) __set(p, []);
      __set(s, []); s.character43.ids = [];
      try { familyState27(); ensureFamily17(); } catch (e) {}
      ps.forEach((p, i) => { const r = inc.filter(x => x != null)[i]; p.finance17 ??= { incomeRatio: r, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = r; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: r }; p.privateCash = 0; });
      if (g) g.privateCash = c().cost;
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: ps[0]?.id || null, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country }; s.school.grades = 70;
      delete s.child298; delete s.clubs19; st298(); s.child298.since = s.clock.ticks - 3;
      if (s.director277) s.director277.y = null;
      return { ps: ps.map(p => p.id), sibs: sb.map(p => p.id), fr: fr?.id, g: g?.id };
    };
    // Взрослый герой с детьми в своём городе.
    window.__parent = ({ age = 36, kids = [8, 11, 14], job = false, cash = 0 } = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.cash = cash;
      if (!job) s.job = null;
      s.people = s.people.filter(p => !['Ребенок', 'Партнер'].includes(p.role));
      const ks = kids.map((a, i) => { const k = __person('Ребенок', 60, a, i % 2 ? 'f' : 'm'); k.bio27 ??= {}; k.birth49 = { method: 'birth', parents: ['player'] }; return k; });
      try { familyState27(); } catch (e) {}
      for (const k of ks) { k.bio27 ??= {}; k.bio27.parents = ['player']; }
      try { activateHome(); } catch (e) {}
      s.housing.mode = 'rent'; s.housing.active = true;
      delete s.child298; st298(); s.child298.since = s.clock.ticks - 3;
      if (s.director277) s.director277.y = null;
      return ks.map(k => k.id);
    };
    window.__labels = () => [...document.querySelectorAll('#modal .options button, #modal .main273 button')].map(b => (b.childNodes[0]?.textContent || '').trim()).filter((x, i, a) => a.indexOf(x) === i);
    window.__btn = l => [...document.querySelectorAll('#modal button')].find(b => (b.childNodes[0]?.textContent || '').trim() === l);
    window.__info = l => { const b = __btn(l); return b ? { d: b.disabled, h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | ') } : null; };
    window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
    window.__open = q => { __close(); s.pending = [q]; resolvePending(); return { title: $('#modal h2')?.textContent || '', labels: __labels(), text: $('#modal').innerText, open: $('#modal').open }; };
    window.__last = (n = 6) => s.log.slice(0, n).map(e => e.title + ' | ' + e.text);
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/\.(nan|NaN)/.test(x)); };
    window.__bad = t => /[{}\[\]<>]|undefined|null|NaN/.test(t);
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('childhood298-win.js'), d = order.indexOf('childhood298-data.js'), c = order.indexOf('childhood298.js'), b = order.indexOf('bootstrap61.js');
    check(w > order.indexOf('pets291-win.js') && w > order.indexOf('childhood289-win.js') && w < order.indexOf('gate277b.js'), '0. childhood298-win.js — после pets291-win.js, до gate277b.js');
    check(d > order.indexOf('offers297.js') && c === d + 1 && order.slice(c + 1, b).every(f => /^([a-z]+(29[89]|3\d\d)(-data)?|fixes275\d\d(-data)?)\.js$/.test(f) /* 275.64: и fixes27564.js */) && d > order.indexOf('thoughts2771.js') && d > order.indexOf('lifestyle282.js') && d > order.indexOf('inflation294.js'), '0. childhood298-data.js и childhood298.js — после offers297.js, последними перед bootstrap61.js', order.slice(d - 1, b + 1));
    check(/childhood298\.js\?v=298/.test(INDEX_RAW) && /childhood298-data\.js\?v=(298|275\.6[7-9])/.test(INDEX_RAW) && /childhood298-win\.js\?v=298/.test(INDEX_RAW) && /director277-data\.js\?v=(29[89]|3\d\d|275\.6[7-9])/.test(INDEX_RAW), '0. ?v=298 у файлов сборки и director277-data.js');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['childhood298.js', 'childhood298-data.js', 'childhood298-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    check(/life-offline-(29[89]|3\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-298 (или новее)');
    const lb = ['childhood298.js', 'childhood298-data.js', 'childhood298-win.js', 'director277-data.js'].filter(f => /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length, '0. без lookbehind', lb);
    const md = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
    check(/childhood298/.test(md) && /Текущая сборка — (29[89]|3\d\d)/.test(md), '0. CLAUDE.md: абзац о 298 и шапка');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-298.txt')), '0. CHANGES-298.txt');
    check(/childhood298-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit.py: childhood298-data.js в LIVE_DATA');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'f' });
    const have = await ev(pg, () => typeof st298 === 'function');
    check(have === !BASE, '1. модуль загружен' + (BASE ? ' (BASE: нет)' : ''));
    if (BASE) {
      const b = await ev(pg, () => ({ cls: typeof pendingClass277 !== 'undefined' && pendingClass277.pov298, f: typeof freqTable277 !== 'undefined' && !!freqTable277.child298 }));
      check(b.cls === 'ordinary' && b.f, '(BASE) классы и частота в director277-data.js остаются', b);
      check(false, '(BASE) без childhood298*.js проверки сборки не проходят');
    } else try {
      // ---------- 1. Ступень бедности ----------
      const r1 = await ev(pg, () => {
        const out = {}, keep = s.country;
        for (const cc of ['nl', 'ru', 'us', 'in', 'br']) {
          s.country = cc; s.housing.country = cc;
          const row = {};
          __kid({ age: 10, inc: [.3, .3], sibs: [6] }); for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); }
          row.low2 = pov298().step;
          __kid({ age: 10, inc: [.3, null], sibs: [6, 8] }); for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); }
          row.low1k3 = pov298().step;
          const P = parents17()[0]; P.privateCash = pov298().need * 13; row.buffer = pov298().step; P.privateCash = pov298().need * 37; row.deep = pov298().step; P.privateCash = 0;
          __kid({ age: 10, inc: [0, null], sibs: [] }); for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); } parents17()[0].privateCash = pov298().need * 61; row.rich = pov298().step;
          __kid({ age: 10, inc: [.65, .65], sibs: [6, 8] }); for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); }
          row.mid = pov298().step;
          __kid({ age: 10, inc: [0, null], sibs: [] }); for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); }
          row.none = pov298().step;
          out[cc] = row;
        }
        s.country = keep; s.housing.country = keep;
        return out;
      });
      note('1. ступени (две низкие зарплаты / одна низкая и трое детей / то же с запасом 13 мес. / две средние / без дохода): ' + JSON.stringify(r1));
      // 294.3: уровни стран разведены (Бразилия и Индия — 0,40 и 0,30 Германии): там две средние зарплаты при троих детях — бедность;
      // в nl, ru, us — нет, и чем беднее страна, тем ступень не ниже.
      ck(() => ['nl', 'ru', 'us'].every(cc => r1[cc].mid === 0) && r1.nl.mid <= r1.ru.mid && r1.ru.mid <= r1.br.mid && r1.br.mid <= r1.in.mid, '1. две средние зарплаты — не бедность в nl, ru, us; в br и in — не легче, чем в ru (294.3)', r1);
      ck(() => ['ru', 'in', 'br'].every(cc => r1[cc].low1k3 >= 2 && r1[cc].none === 3), '1. ru, in, br: одна низкая зарплата и трое детей — «тяжело» и ниже; без дохода — «очень тяжело»', r1);
      ck(() => r1.nl.none <= 1 && r1.nl.low1k3 <= 1 && r1.nl.low1k3 >= 1, '1. nl: пол страны (социальная помощь 283) — не ниже «туго»', r1.nl);
      ck(() => ['nl', 'ru', 'us', 'in', 'br'].every(cc => r1[cc].buffer <= r1[cc].low1k3 && (r1[cc].low1k3 !== 1 || r1[cc].buffer === 0) && r1[cc].deep < Math.max(1, r1[cc].low1k3) && r1[cc].rich === 0), '1. запас родителей проедается (к доходу — запас / 36): 13 месяцев — «туго» не чувствуется, 37 — ступень легче, без дохода и с запасом 61 месяц — не бедность', r1);

      // ---------- 2. Окна героя-ребёнка ----------
      const r2 = await ev(pg, () => {
        const out = { bad: [], seen: {}, err: [] };
        const one = (cc, setup, list, type = 'pov298') => {
          s.country = cc; s.housing.country = cc;
          for (const id of list) {
            const ids = setup(); for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); }
            const pid = { 'pv-02': ids.sibs[0], 'pv-04': ids.sibs[0], 'pv-04b': ids.sibs[0], 'pv-05': ids.sibs.find(x => living(x).age <= 10), 'pv-12': ids.fr, 'pv-14': ids.fr,
              'bg-01': ids.sibs[0], 'bg-02': ids.sibs[0], 'bg-03': ids.sibs.find(x => living(x).age >= 5 && living(x).age <= 15), 'bg-07': ids.sibs.find(x => living(x).age < s.age), 'bg-08': ids.sibs[0] }[id];
            const w = __open({ type: id.startsWith('bg') ? 'big298' : type, kind: id, personId: pid, t: s.clock.ticks });
            out.seen[cc + ':' + id] = w.title + ' · ' + w.labels.join(' / ');
            if (!w.open || !w.labels.length) out.bad.push(cc + ':' + id + ' не открылось');
            const hints = [...document.querySelectorAll('#modal button small')].map(x => x.textContent).join(' ');
            if (__bad(w.title + w.text + w.labels.join(' ') + hints)) out.bad.push(cc + ':' + id + ' разметка: ' + w.title + ' | ' + w.text.slice(0, 300) + ' | ' + hints);
            if (window.__err298) { out.err.push(window.__err298); window.__err298 = null; }
            __close();
          }
        };
        const keepAssist = {}; for (const k of Object.keys(pensionTable283)) { keepAssist[k] = pensionTable283[k].assist; pensionTable283[k].assist = 0; }
        const low = () => __kid({ age: 12, inc: [.05, null], sibs: [7, 9, 15] });
        one('nl', low, ['pv-01', 'pv-04', 'pv-04b', 'pv-05', 'pv-08', 'pv-09', 'pv-11', 'pv-12', 'pv-13', 'pv-14', 'pv-15', 'pv-18', 'pv-20', 'pv-21']);
        one('ru', low, ['pv-02', 'pv-03', 'pv-11', 'pv-15', 'pv-21']);
        one('in', low, ['pv-02', 'pv-11', 'pv-21']);
        one('us', low, ['pv-11', 'pv-15']);
        one('br', low, ['pv-02', 'pv-03', 'pv-11']);
        one('nl', low, ['bg-01', 'bg-02', 'bg-03', 'bg-04', 'bg-05', 'bg-06', 'bg-07', 'bg-08']);
        // Подсказки серых: поездка без бабушки и младше 12.
        s.country = 'nl'; s.housing.country = 'nl';
        __kid({ age: 10, inc: [.3, null], gran: false });
        const w = __open({ type: 'pov298', kind: 'pv-09', t: s.clock.ticks });
        out.gray = { gran: __info('Попросить у бабушки'), earn: __info('Попробовать заработать'), teacher: __info('Сказать правду учителю') };
        // Россия: учитель не поможет (нет школьных фондов).
        s.country = 'ru'; s.housing.country = 'ru'; __kid({ age: 13, inc: [0, null] }); for (const p of s.people) { p.country = 'ru'; p.city18 = residenceCity(); }
        __open({ type: 'pov298', kind: 'pv-09', t: s.clock.ticks }); out.grayRu = __info('Сказать правду учителю');
        __open({ type: 'pov298', kind: 'pv-21', t: s.clock.ticks }); out.parcel = $('#modal h2')?.textContent;
        __close(); s.country = 'nl'; s.housing.country = 'nl';
        for (const k of Object.keys(keepAssist)) pensionTable283[k].assist = keepAssist[k];
        return out;
      });
      note('2. ' + Object.entries(r2.seen || {}).slice(0, 6).map(([k, v]) => k + ' — ' + v).join('; '));
      ck(() => !r2.bad.length && !r2.err.length && Object.keys(r2.seen).length >= 33, '2. все окна героя-ребёнка (бедность — 5 стран, большая семья) открываются, разметка заполнена', { bad: r2.bad, err: r2.err, n: Object.keys(r2.seen || {}).length });
      ck(() => r2.gray.gran.d && /Бабушки рядом нет/.test(r2.gray.gran.h) && r2.gray.earn.d && /С 12 лет/.test(r2.gray.earn.h) && !r2.gray.teacher.d && r2.grayRu.d && /такого нет/.test(r2.grayRu.h), '2. «Поездка класса»: серые с причиной (бабушки нет, до 12 лет, в России школьного фонда нет)', r2.gray);
      ck(() => r2.parcel === 'Пакет у двери' && /Пустые бутылки/.test(r2.seen['nl:pv-01']) && /Макулатура/.test(r2.seen['ru:pv-02']), '2. страновые варианты: залог за тару в nl, макулатура в ru, «Пакет у двери» там, где нет продуктовых банков', r2.seen);

      // ---------- 3. Подработка: строка, прогноз = факт ----------
      const r3 = await ev(pg, () => {
        const out = {};
        s.country = 'nl'; s.housing.country = 'nl';
        __kid({ age: 12, inc: [.3, null], sibs: [8] });
        const w = __open({ type: 'pov298', kind: 'pv-04b', personId: s.people.find(p => p.role === 'Брат').id, t: s.clock.ticks });
        out.title = w.title;
        const cash0 = s.cash;
        out.clicked = __click('Взяться');
        out.first = __last(2);
        const g = s.child298.gig; g.ext = true; // свои клиенты (решено при начале)
        out.gig = { ...g };
        out.cashAfterClick = s.cash - cash0;
        const fc = [], line = [];
        for (let k = 1; k <= 13; k++) line.push(at27514(k, () => (lines27514().inc.find(l => l.id === 'gig298')?.v) || 0));
        out.label = (at27514(1, lines27514).inc.find(l => l.id === 'gig298') || {}).label;
        try { const f = forecast27514(6); out.fcRows = f.length; out.fcInc = f.map(r => r.inc); } catch (e) { out.fcErr = String(e); }
        out.budget = monthlyBudget().income;
        const paid = [];
        const keep = creditGig298;
        creditGig298 = function () { const c0 = s.cash; keep(); paid.push(s.cash - c0); };
        const rec = [], keepLog = log, keepSk = sketchOpen277; sketchOpen277 = () => true;
        log = function (t, ...r) { if (['Свои клиенты', 'Первые деньги'].includes(t)) rec.push(t + ':' + (s.clock.ticks - g.t0)); return keepLog.call(this, t, ...r); };
        for (let k = 1; k <= 13; k++) { const before = paid.length; __month(); if (paid.length === before) paid.push(0); }
        creditGig298 = keep; log = keepLog; sketchOpen277 = keepSk;
        out.line = line.map(v => Math.round(v * 100) / 100); out.paid = paid.map(v => Math.round(v * 100) / 100);
        out.rec = rec;
        out.nan = __nan();
        return out;
      });
      note('3. строка подработки по месяцам: ' + JSON.stringify(r3.line) + ' · зачислено: ' + JSON.stringify(r3.paid));
      ck(() => r3.title === 'Выгульщица' && r3.clicked && r3.gig.kind === 'dog' && !r3.first.some(x => /^Первые деньги \|/.test(x)), '3. «Выгульщица»: «Взяться» — подработка начата (деньги и «Первые деньги» — со следующего месяца)', r3);
      ck(() => r3.line.length === 13 && r3.line.every((v, i) => Math.abs(v - r3.paid[i]) < .01) && r3.line.slice(0, 3).every(v => v > 0) && r3.line[3] > r3.line[0] * 2 && r3.line[11] > 0 && r3.line[12] === 0 && JSON.stringify(r3.rec) === JSON.stringify(['Первые деньги:1', 'Свои клиенты:4']), '3. прогноз = факт: строка «Подработка» на 13 месяцев вперёд совпадает с зачислением (пёс соседки 3 мес., потом «Свои клиенты» 9 мес.)', r3);
      ck(() => Math.abs(r3.budget - r3.line[0]) < .01 && /^Подработка · /.test(r3.label || '') && !r3.nan.length, '3. monthlyBudget видит подработку; подпись строки; без NaN', r3);

      // ---------- 4. Секция при «тяжело» ----------
      const r4 = await ev(pg, () => {
        const out = {};
        s.country = 'nl'; s.housing.country = 'nl';
        __kid({ age: 10, inc: [.12, null], sibs: [7, 8] });
        const assist = pensionTable283.nl.assist; pensionTable283.nl.assist = 0; // без пола страны — «тяжело» и в nl
        out.step = pov298().step;
        child298Cfg.schoolHelp = 1;
        joinClub19(sport298);
        out.title = $('#modal h2')?.textContent; out.labels = __labels();
        out.clicked = __click('Спросить учителя, нет ли помощи');
        if ($('#modal').open) { out.extra = $('#modal h2')?.textContent; for (const l of ['Записаться', 'Продолжить', 'Подтвердить']) if (__click(l)) break; }
        if ($('#modal').open) closeModal();
        out.member = clubMember298(sport298); out.fund = !!s.child298.fund[sport298];
        const m = s.clubs19.memberships.find(x => x.type === sport298);
        const P = minorExpenseAdults137()[0], before = P.privateCash; s.clock.ticks++; fundClubs298(); s.clock.ticks--; out.fundPaid = P.privateCash - before; P.privateCash = before;
        out.fee = clubFee19(m);
        __month();
        out.charged = m.lastPaid === s.clock.ticks; out.free = !!m.free298; out.status = m.status;
        out.log = __last(4);
        child298Cfg.schoolHelp = .6;
        // Тот же кружок второй раз в году — обычная запись, без окна.
        __close(); m.status = 'left'; out.again = (joinClub19(sport298), $('#modal').open ? $('#modal h2')?.textContent : 'closed');
        pensionTable283.nl.assist = assist;
        __close();
        return out;
      });
      ck(() => r4.step >= 2 && r4.title === 'Взнос до пятницы' && r4.labels.length === 3 && r4.member && r4.fund && Math.abs(r4.fundPaid - r4.fee) < .01 && r4.charged && r4.free && r4.status === 'active' && r4.again !== 'Взнос до пятницы' && r4.log.some(x => /^Школа помогла \|/.test(x)), '4. «тяжело»: «Записаться» в секцию — окно «Взнос до пятницы»; «Спросить учителя» — секция, фонд платит взнос родителю', r4);

      // ---------- 5. Большая семья: порог по стране ----------
      const r5 = await ev(pg, () => {
        const out = {};
        for (const [cc, sibs] of [['nl', [7, 9]], ['br', [7, 9]], ['br', [5, 7, 9, 13]], ['jp', [8, 14]]]) {
          s.country = cc; s.housing.country = cc;
          __kid({ age: 11, inc: [.65, .65], sibs }); for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); }
          const c = kc298(); out[cc + (sibs.length + 1)] = { big: c.big, role: !c.older.length ? 'eldest' : !c.younger.length ? 'youngest' : 'middle', scenes: bigScenes298(c, s.child298, s.clock.ticks).map(x => x[0]) };
        }
        s.country = 'nl'; s.housing.country = 'nl';
        return out;
      });
      ck(() => r5.nl3.big && !r5.br3.big && r5.br5.big && r5.jp3.big && r5.nl3.role === 'eldest' && r5.br5.role === 'middle' && r5.jp3.role === 'middle' && r5.nl3.scenes.length >= 5 && !r5.nl3.scenes.includes('bg-06') && r5.jp3.scenes.includes('bg-06'), '5. большая семья: nl и jp — от трёх детей, br — от пяти; роль в очереди рождения', r5);

      // ---------- 6. Сторона героя-родителя ----------
      const r6 = await ev(pg, () => {
        const out = { bad: [], seen: {}, err: [] };
        s.country = 'us'; s.housing.country = 'us';
        const ks = __parent({ age: 36, kids: [7, 11, 14], job: false, cash: 50 });
        out.step = povp298().step; out.c = !!pc298(); out.big = pc298()?.big;
        s.debts.push({ id: 'bill298', type: 'bill32', billKind32: 'utility', creditor32: 'Электросеть', country: s.country, balance: c().cost * .02, principal: c().cost * .02, paid: 0, rate: 0, missed: 1, started: s.clock.ticks - 2 });
        out.bill = !!overdueBill298();
        const pid = { 'pvp-02': ks[0], 'pvp-03': ks[1], 'pvp-04': ks[1], 'pvp-05': ks[2], 'bgp-01': ks[0], 'bgp-02': ks[2], 'bgp-03': ks[0], 'bgp-05': ks[2] };
        s.job = { title: 'Работа', salary: c().wage * .15, tenure: 0, professionId: null };
        for (const id of ['pvp-01', 'pvp-02', 'pvp-03', 'pvp-04', 'pvp-05', 'pvp-06', 'bgp-01', 'bgp-02', 'bgp-03', 'bgp-04', 'bgp-05']) {
          const type = ['pvp-01', 'pvp-06'].includes(id) ? 'money298' : id.startsWith('bgp') ? 'bigp298' : 'povp298';
          const w = __open({ type, kind: id, personId: pid[id], t: s.clock.ticks });
          out.seen[id] = w.title + ' · ' + w.labels.join(' / ');
          const hints = [...document.querySelectorAll('#modal button small')].map(x => x.textContent).join(' ');
          if (!w.open || !w.labels.length) out.bad.push(id + ' не открылось');
          if (__bad(w.title + w.text + w.labels.join(' ') + hints)) out.bad.push(id + ': ' + w.title + ' | ' + w.text.slice(0, 200) + ' | ' + hints);
          if (window.__err298) { out.err.push(window.__err298); window.__err298 = null; }
        }
        __open({ type: 'money298', kind: 'pvp-01', t: s.clock.ticks });
        out.pvp01 = { work: __info('Взять подработку'), help: __info('Обратиться за помощью'), step: povp298().step };
        const cash0 = s.cash; __click('Обратиться за помощью'); out.help = s.cash - cash0; out.helpLog = __last(1)[0];
        __open({ type: 'money298', kind: 'pvp-01', t: s.clock.ticks }); out.helpAgain = __info('Обратиться за помощью');
        __open({ type: 'bigp298', kind: 'bgp-04', t: s.clock.ticks }); out.bgp04 = __labels();
        __close(); s.job = null;
        s.debts = s.debts.filter(d => d.id !== 'bill298');
        return out;
      });
      note('6. ' + JSON.stringify(r6.seen).slice(0, 500));
      ck(() => r6.c && r6.step >= 2 && r6.big && r6.bill && !r6.bad.length && !r6.err.length, '6. герой-родитель в us с маленькой зарплатой, трое детей: «тяжело», все окна стороны родителя открываются', r6);
      ck(() => !r6.pvp01.work.d && r6.help > 0 && /^Помощь семье \|/.test(r6.helpLog) && r6.helpAgain.d, '6. «До зарплаты» (работающему): «Взять подработку» — дополнительный проект, «Обратиться за помощью» — разово деньги и запись, второй раз за год — серая', r6.pvp01);
      ck(() => r6.bgp04.length === 4 && /^(Старшему|Старшей): (ему|ей) нужнее$/.test(r6.bgp04[0]) && r6.bgp04[3] === 'Оставить до зарплаты', '6. «Кому в этот раз»: подписи по полу детей', r6.bgp04);

      // ---------- 7. След: привычка беречь ----------
      const r7 = await ev(pg, () => {
        const out = {};
        s.country = 'nl'; s.housing.country = 'nl'; s.age = 30; s.job = { title: 'Работа', salary: c().wage * 1.2, tenure: 2, professionId: null };
        s.child298 = { v: 1, since: 0, seen: {}, tr: { 1: 60, 2: 24, 3: 0 }, pm: {}, fund: {}, st: {} };
        out.thrift = thrift298(); out.share = lifestyleAgeShare282(30);
        const a = typeof next282 === 'function' ? next282() : null;
        s.child298.tr = { 1: 0, 2: 0, 3: 0 };
        const b = typeof next282 === 'function' ? next282() : null;
        out.with = a?.amount; out.without = b?.amount;
        s.child298.tr = { 1: 60, 2: 24, 3: 0 };
        out.note = typeof note282 === 'function' && a ? note282(a) : '';
        s.job = null;
        return out;
      });
      ck(() => Math.abs(r7.thrift - .82) < 1e-9 && Math.abs(r7.share - .82) < 1e-9 && r7.with > 0 && Math.abs(r7.with / r7.without - .82) < .02 && /привычка беречь/.test(r7.note), '7. след: 5 лет «туго» и 2 года «тяжело» в детстве — доля образа жизни ×0,82, пометка в строке', r7);

      // ---------- 8. Мысли, старое сохранение, продолжение ----------
      const r8 = await ev(pg, () => {
        const out = {};
        s.country = 'nl'; s.housing.country = 'nl';
        __kid({ age: 15, inc: [.3, null], sibs: [8, 11] });
        s.child298.noClub = s.clock.ticks - 2;
        const cands = candidateList2771().filter(c => /298$/.test(c.src));
        out.srcs = cands.map(c => c.key);
        const c1 = cands.find(c => c.key === 'pov298:mt-01');
        if (c1) { const m = { ...c1.make(), src: c1.src, key: c1.key }; out.text = m.text; out.acts = acts2771(m).map(a => a.label); out.still = still2771(m); }
        const c5 = cands.find(c => c.key === 'big298:mt-04');
        if (c5) { const m = { ...c5.make(), src: c5.src, key: c5.key }; out.text4 = m.text; }
        // Старое сохранение: состояния нет — заводится в первом месяце, событий задним числом нет.
        delete s.child298; const n0 = s.log.length;
        month298(); out.old = { st: !!s.child298, since: s.child298?.since === s.clock.ticks, pending: s.pending.filter(q => /298$/.test(q.type)).length, log: s.log.length - n0 };
        return out;
      });
      ck(() => r8.srcs.includes('pov298:mt-01') && r8.srcs.includes('big298:mt-04') && r8.text === 'Все ходят на футбол. А я говорю, что мне неинтересно.' && r8.acts.includes('Поговорить об этом') && r8.still === true && /одной/.test(r8.text4), '8. мысли 277.1: «Все ходят на футбол…», «Хоть бы раз остаться в комнате одной»', r8);
      ck(() => r8.old.st && r8.old.since && r8.old.pending === 0 && r8.old.log === 0, '8. старое сохранение: состояние заводится, событий задним числом нет', r8.old);

      const r8b = await ev(pg, () => {
        __close(); s.country = 'nl'; s.housing.country = 'nl';
        const ks = __parent({ age: 44, kids: [12], cash: 1e5 }); const out = {};
        const kid = living(ks[0]);
        const other = __person('Ребенок', 60, 15, 'f'); other.birth49 = { method: 'birth', parents: ['player'] };
        s.child298.pm = { 1: 300, 2: 300, 3: 300 }; s.child298.pmk = { [kid.id]: { 1: 30, 2: 40, 3: 10 }, [other.id]: { 1: 0, 2: 0, 3: 100 } };
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        save(); if (typeof flushSave264 === 'function') flushSave264();
        continueCache274 = null;
        out.ok = continueAs274(kid.id);
        out.tr = s.child298?.tr; out.gig = s.child298?.gig; out.age = s.age;
        return out;
      });
      ck(() => r8b.ok && r8b.tr && r8b.tr[3] === 10 && r8b.tr[2] === 40 && r8b.tr[1] === 22 && r8b.gig === null, '8. продолжение 274 за ребёнка 12 лет: след детства — его месяцы бедности дома (pmk по id, не общий счётчик семьи; не больше 72 с 6 лет)', r8b);

      // ---------- 12. По проверке 298 ----------
      const r12 = await ev(pg, () => {
        const out = {}, H = h298, keepAsk = child298Cfg.ask, keepHelp = child298Cfg.schoolHelp;
        s.country = 'nl'; s.housing.country = 'nl';
        const assist = pensionTable283.nl.assist; pensionTable283.nl.assist = 0;
        try {
          // 1. Отказ, «Не в этот раз» и крестик — повторная запись в том же году без родителей и без нового окна.
          __kid({ age: 10, inc: [.12, null], sibs: [7, 8] });
          joinClub19(sport298); out.w1 = $('#modal h2')?.textContent; __click('Сказать, что передумали'); __close();
          joinClub19(sport298); out.again = { open: $('#modal').open, member: clubMember298(sport298) }; __close();
          __kid({ age: 10, inc: [.12, null], sibs: [7, 8] });
          joinClub19(sport298); __close(); // закрыли без ответа
          joinClub19(sport298); out.cross = { open: $('#modal').open, member: clubMember298(sport298) }; __close();
          __kid({ age: 10, inc: [.12, null], sibs: [7, 8] });
          child298Cfg.ask = { 1: 1, 2: 1, 3: 1 };
          joinClub19(sport298); __click('Попросить ещё раз'); if ($('#modal').open) __close();
          out.yes = clubMember298(sport298);
          child298Cfg.ask = keepAsk;
          // 9. Фонд — к записи; возвращение в тот же кружок — фонд платит; запись не состоялась — фонда нет.
          __kid({ age: 10, inc: [.12, null], sibs: [7, 8] });
          child298Cfg.schoolHelp = 1;
          joinClub19(sport298); __click('Спросить учителя, нет ли помощи'); __close();
          const m = s.clubs19.memberships.find(x => x.type === sport298); out.fundMid = s.child298.fund[sport298]?.mid === m?.id;
          m.status = 'left'; joinClub19(sport298); __close();
          const P = minorExpenseAdults137()[0], b0 = P.privateCash; s.clock.ticks++; const paid = fundClubs298(); s.clock.ticks--; out.rejoin = { active: m.status === 'active', funded: paid.length === 1 }; P.privateCash = b0;
          __kid({ age: 10, inc: [.12, null], sibs: [7, 8] });
          const keepJ = B298.joinClub19; B298.joinClub19 = function () {}; // запись отложилась и не состоялась
          joinClub19(sport298); __click('Спросить учителя, нет ли помощи'); __close();
          B298.joinClub19 = keepJ;
          out.noJoin = { log: __last(1)[0], fund: JSON.stringify(s.child298.fund[sport298] || null) };
          s.child298.mt = null; s.clock.ticks += 2; month298(); s.clock.ticks -= 2;
          out.noJoin.after = !!s.child298.fund[sport298];
          child298Cfg.schoolHelp = keepHelp;
          // 3. Общежитие и уход из дома 289 — не дома.
          __kid({ age: 16, inc: [.12, null] });
          s.housing.mode = 'rent'; out.dorm = !!kc298(); s.housing.mode = 'parents';
          s.child289 = { run: { done: false, active: true } }; out.run = !!kc298(); s.child289.run.done = true; out.back = !!kc298(); delete s.child289;
          // 10a, 10c. С работой с 16 лет — одна «Подработка»; при идущей подработке мысли «Записаться» нет.
          __kid({ age: 16, inc: [.12, null] });
          startGig298('leaflets'); s.child298.gig.t0 -= 1; out.gigNoJob = at27514(1, () => lines27514().inc.map(l => l.id));
          const th = thoughtCands298().find(x => x.key === 'pov298:mt-02');
          out.mt02 = th ? acts298({ ...th.make(), src: th.src, key: th.key }).length : 'нет мысли';
          s.job = { title: 'Курьер', salary: c().wage * .3, tenure: 0 };
          out.gigJob = { ids: at27514(1, () => lines27514().inc.map(l => l.id)), opts: gigOptions298().length };
          s.job = null;
          // 10b. Подсказка срока у пса соседки — как решит startGig298.
          const t0 = s.clock.ticks; out.dogHint = gigMonths298('dog'); startGig298('dog'); out.dogExt = s.child298.gig.ext;
          // 5. «Финансы» ребёнка: подработка своей строкой, не «пособие».
          __close(); financeMenu(); out.fin = $('#modal').innerText; __close();
          // 10d. «Уроки в шуме» при трёх детях — «трое».
          __kid({ age: 10, inc: [.65, .65], sibs: [7, 12] });
          out.bg04 = __open({ type: 'big298', kind: 'bg-04', t: s.clock.ticks }).text; __close();
          // 8. Запись не попала в «Историю» — метка не ставится.
          __kid({ age: 10, inc: [.12, null], sibs: [7, 8] });
          const keepLog = log; log = function () {};
          try { firstMoney298(); s.child298.refuse = 3; s.child298.mt = null; s.clock.ticks++; month298(); s.clock.ticks--; } finally { log = keepLog; }
          out.marks = { first: s.child298.first ?? null, r19: s.child298.r19 ?? null };
          firstMoney298(); out.marks.firstAfter = s.child298.first != null;
        } finally { pensionTable283.nl.assist = assist; child298Cfg.ask = keepAsk; child298Cfg.schoolHelp = keepHelp; }
        // 2, 4. Сторона родителя: школа помогла — деньги только при состоявшейся записи; устаревшие окна не приходят.
        s.country = 'us'; s.housing.country = 'us';
        const ks = __parent({ age: 36, kids: [8, 11, 14], job: false, cash: 50 });
        const step = povp298().step;
        window.h298 = h298; h298 = () => 0;
        const keepE = enrollChildClub61; enrollChildClub61 = function () { return false; };
        try {
          __open({ type: 'povp298', kind: 'pvp-02', personId: ks[0], t: s.clock.ticks });
          const c0 = s.cash; __click('Попросить школу о помощи'); out.schoolNo = s.cash - c0;
        } finally { enrollChildClub61 = keepE; }
        try {
          __open({ type: 'povp298', kind: 'pvp-02', personId: ks[1], t: s.clock.ticks });
          const c0 = s.cash; __click('Попросить школу о помощи'); out.schoolYes = s.cash - c0;
        } finally { h298 = H; }
        out.pvp06 = __open({ type: 'money298', kind: 'pvp-06', t: s.clock.ticks }).open;
        out.pvp01 = __open({ type: 'money298', kind: 'pvp-01', t: s.clock.ticks }).open; // работы нет — «До зарплаты» не приходит
        const keepP = povp298; povp298 = () => ({ step: 0 });
        try { out.pvp03 = __open({ type: 'povp298', kind: 'pvp-03', personId: ks[1], t: s.clock.ticks }).open; out.stepRich = povp298().step; } finally { povp298 = keepP; }
        out.step = step;
        __close();
        return out;
      });
      ck(() => r12.w1 === 'Взнос до пятницы' && !r12.again.open && !r12.again.member && !r12.cross.open && !r12.cross.member && r12.yes, '12.1 «Взнос до пятницы»: после отказа и после крестика повторная запись в том же году — без окна и без взноса родителей; «Попросить ещё раз» с успехом — секция', r12);
      ck(() => r12.schoolNo === 0 && r12.schoolYes > 0, '12.2 pvp-02 «Попросить школу о помощи»: деньги — только при состоявшейся записи', { no: r12.schoolNo, yes: r12.schoolYes });
      ck(() => !r12.dorm && !r12.run && r12.back, '12.3 общежитие и уход из дома 289 — не «живёт с родителями»', r12);
      ck(() => r12.step >= 2 && r12.pvp06 === false && r12.stepRich === 0 && r12.pvp01 === false && r12.pvp03 === false, '12.4 окна, устаревшие к показу (нет счёта, ступень упала), не приходят', { step: r12.step, pvp06: r12.pvp06, rich: r12.stepRich, pvp01: r12.pvp01, pvp03: r12.pvp03 });
      ck(() => /Подработка/.test(r12.fin) && /выгул собак/.test(r12.fin) && !/пособие/.test(r12.fin), '12.5 «Финансы» ребёнка: подработка своей строкой, не «пособие»', r12.fin.slice(0, 500));
      ck(() => r12.fundMid && r12.rejoin.active && r12.rejoin.funded && r12.noJoin.fund !== 'null' && !/^Школа помогла/.test(r12.noJoin.log) && r12.noJoin.after === false, '12.9 фонд — к записи; возвращение в тот же кружок — фонд платит; запись не состоялась — без «Школа помогла», фонд уходит', r12);
      ck(() => JSON.stringify(r12.gigNoJob) === '["gig298"]' && JSON.stringify(r12.gigJob.ids) === '["own"]' && r12.gigJob.opts === 0 && r12.mt02 === 0, '12.10 с работой с 16 лет — одна строка «Подработка»; при идущей подработке «Записаться» не предлагается', r12);
      ck(() => (r12.dogExt ? /свои клиенты/.test(r12.dogHint) : r12.dogHint === '3 мес.') && /сидят трое\./.test(r12.bg04), '12.10 срок у пса соседки — честно; «Уроки в шуме» при трёх детях — «трое»', { h: r12.dogHint, ext: r12.dogExt, bg: r12.bg04.slice(0, 80) });
      ck(() => r12.marks.first === null && r12.marks.r19 === null && r12.marks.firstAfter, '12.8 метки записей — только если запись попала в «Историю»', r12.marks);
    } catch (e) { check(false, 'исключение в проверках', String(e && e.stack || e)); }
    check(!errors.length, 'без ошибок страницы', errors.slice(0, 3));
    await ctx.close();

    if (!BASE) {
      // ---------- 9. Случайные числа и отрисовка ----------
      const { pg: p9, ctx: c9, errors: e9 } = await page(browser, { country: 'ru', gender: 'm' });
      const r9 = await ev(p9, () => {
        __kid({ age: 12, inc: [.2, null], sibs: [6, 9, 15] }); for (const p of s.people) { p.country = 'ru'; p.city18 = residenceCity(); }
        decisionItems24();
        const R = Math.random, keepRender = render; let n = 0; const where = {}, stacks = [];
        let part = 'month';
        Math.random = () => { n++; where[part] = (where[part] || 0) + 1; if (stacks.length < 3) stacks.push(part + ': ' + String(new Error().stack).split('\n').slice(2, 6).join(' < ')); return R(); };
        render = function () {};
        const out = {};
        try {
          for (let i = 0; i < 8; i++) { s.child298.mt = null; s.clock.ticks++; month298(); s.pending = []; }
          part = 'open'; __open({ type: 'pov298', kind: 'pv-02', personId: s.people.find(p => p.role === 'Брат').id, t: s.clock.ticks });
          part = 'click'; __click('Возить ещё');
          part = 'open'; __open({ type: 'big298', kind: 'bg-07', personId: s.people.find(p => p.role === 'Брат').id, t: s.clock.ticks });
          part = 'click'; __click('Позвонить маме');
          part = 'items'; thoughtCands298(); lines27514(); monthlyBudget();
        } finally { Math.random = R; render = keepRender; }
        out.n = n; out.where = where; out.stacks = stacks;
        // Отрисовка не пишет в s.
        __close(); s.child298.noClub = s.clock.ticks - 1;
        render(); const a = JSON.stringify(s); render(); render(); const b = JSON.stringify(s);
        out.same = a === b;
        if (!out.same) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { out.diff = a.slice(Math.max(0, i - 120), i + 60) + ' ||| ' + b.slice(Math.max(0, i - 120), i + 60); break; } }
        return out;
      });
      ck(() => r9.n === 0, '9. месяц, окна, клики, мысли и строки не тратят случайные числа игры', r9);
      ck(() => r9.same, '9. отрисовка не пишет в s', r9.diff);
      check(!e9.length, '9. без ошибок страницы', e9.slice(0, 3));
      await c9.close();

      // ---------- 10. Прогон детства в пяти странах ----------
      const stats = {};
      for (const [cc, gender] of [['nl', 'f'], ['ru', 'm'], ['us', 'f'], ['in', 'm'], ['br', 'f']]) {
        const { pg: p, ctx: cx, errors: er } = await page(browser, { country: cc, gender, seed: 2980 + cc.charCodeAt(0) });
        const r = await ev(p, cc => {
          __kid({ age: 7, inc: [.25, .2], sibs: [4, 9, 11] }); for (const q of s.people) { q.country = cc; q.city18 = residenceCity(); }
          const seen = {}; const keep = openWin298;
          openWin298 = function (q) { seen[q.kind] = (seen[q.kind] || 0) + 1; return keep(q); };
          const n0 = s.log.length, months = 60;
          const shown0 = s.child298.st.win || 0, steps = [];
          for (let i = 0; i < months && !s.dead; i++) { __month(); if (i % 12 === 0) steps.push(pov298().step); }
          openWin298 = keep;
          const mine = new Set(Object.values(records298).map(r => r[0]).concat(['Первые деньги', 'Не в этот раз', 'Школа помогла', 'Поездка класса', 'Поездка без вас', 'Помощь семье']));
          const recs = s.log.slice(0, s.log.length - n0).filter(e => mine.has(e.title) || /^(Вы — |Один торт на )/.test(e.title)).map(e => e.title);
          return { shown: (s.child298.st.win || 0) - shown0, asked: Object.values(seen).reduce((a, b) => a + b, 0), kinds: Object.keys(seen).length, recs: recs.length, recTitles: [...new Set(recs)].slice(0, 8), steps, cash: Math.round(s.cash), tr: s.child298.tr, gigs: s.child298.st.gig || 0, nan: __nan(), err: window.__err298 || null, age: s.age };
        }, cc);
        stats[cc] = r;
        note('10. ' + cc + ': 5 лет детства — окон показано ' + r.shown + ' (из ' + r.asked + ' к показу, видов ' + r.kinds + '), записей 298: ' + r.recs + ' ' + JSON.stringify(r.recTitles) + ', ступени по годам ' + JSON.stringify(r.steps) + ', подработок ' + r.gigs + ', след ' + JSON.stringify(r.tr));
        check(!r.error && !r.err && !(r.nan || []).length && !er.length, '10. ' + cc + ': 5 лет детства без ошибок и NaN', r.error || r.err || r.nan || er.slice(0, 2));
        await cx.close();
      }
      ck(() => Object.values(stats).every(r => r.shown <= 5 * 4) && Object.values(stats).some(r => r.shown >= 3), '10. частота: не больше 4 окон 298 в год, и они приходят', Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v.shown])));

      // ---------- 11. Телефон 360×740 ----------
      const { pg: p2, ctx: c2, errors: e2 } = await page(browser, { country: 'nl', viewport: { width: 360, height: 740 } });
      const r11 = await ev(p2, () => {
        __kid({ age: 13, inc: [.3, null], sibs: [8] });
        __open({ type: 'pov298', kind: 'pv-09', t: s.clock.ticks });
        const d = $('#modal'), btns = [...d.querySelectorAll('button')].filter(b => /Сказать|Попросить|Попробовать/.test(b.textContent));
        const last = btns[btns.length - 1]?.getBoundingClientRect();
        return { n: btns.length, scroll: document.documentElement.scrollWidth <= 360 && d.scrollWidth <= 360, inView: !!last && last.bottom <= 740 + 1 && last.right <= 360, card: !!d.querySelector('.top273,.main273') };
      });
      ck(() => r11.n === 4 && r11.scroll && r11.inView, '11. телефон 360×740: «Поездка класса» — четыре кнопки на первом экране, без горизонтальной прокрутки', r11);
      check(!e2.length, '11. без ошибок страницы', e2.slice(0, 3));
      await c2.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
