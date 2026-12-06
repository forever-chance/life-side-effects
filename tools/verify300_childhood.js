// Проверки сборки 300 «Детство, часть 2б: опека, приёмная семья, смерть родителя, тюрьма родителя» (childhood300.js,
// childhood300-data.js, childhood300-win.js; классы — director277-data.js). Без сервера:
//   node tools/verify300_childhood.js      BASE=1 — index.html без childhood300*.js (проверки сборки падают)
//   INF=off — без индекса цен 294
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-300.txt, LIVE_DATA, без lookbehind.
// 1. Что игра уже делает — то и замечаем: смерть родителя, заключение (вид дела, «убийство» 8–15 лет), опека бабушки,
//    приёмная семья и усыновление, приёмный брат или сестра; у героя-родителя — вдовство, приёмный ребёнок, бывший
//    партнёр в заключении, ребёнок у бабушки (289).
// 2. Все окна открываются в пяти странах (nl ru us in br), разметка заполнена, серые — с причиной.
// 3. Последствия: «Остаться у бабушки» и «Попросить время», фамилия при усыновлении, запись об утрате ребёнку.
// 4. Мысли 277.1; классы записей; старое сохранение; продолжение 274 (смерть героя-родителя — утрата у ребёнка).
// 5. Прогноз = факт; случайные числа игры не тратятся; отрисовка не пишет в s.
// 6. Прогоны: частота окон; телефон 360×740.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="childhood300(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 900) }; } };
const note = t => console.log('note ' + t);

async function page(browser, { seed = 300, country = 'nl', gender = 'f', viewport = { width: 1280, height: 900 } } = {}) {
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
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); events54().known[p.id] = true; } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__set = (p, ids) => { characterData43(p); p.character43.ids = ids.slice(); p.traitsOpen2772 = 1; };
    // Состояние 300 — как после первого месяца (без мягкого входа), всё, что было до, уже отмечено.
    window.__st = () => { delete s.child300; const st = st300(); init300(st); st.mt = null; return st; };
    // Ребёнок age лет живёт с родителями.
    window.__kid = ({ age = 10, mom = true, dad = true, sibs = [], friend = true, gran = true, inc = .5 } = {}) => {
      __close(); const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок', 'Приёмный опекун', 'Бывший партнер'].includes(p.role));
      const ps = [];
      if (mom) ps.push(__person('Мать', 60, 38, 'f'));
      if (dad) ps.push(__person('Отец', 60, 40, 'm'));
      const sb = sibs.map((a, i) => __person(i % 2 ? 'Сестра' : 'Брат', 55, a, i % 2 ? 'f' : 'm'));
      const fr = friend ? __person('Друг', 50, age, 'm') : null, g = gran ? __person('Бабушка', 60, 68, 'f') : null;
      for (const p of [...ps, ...sb, fr, g].filter(Boolean)) __set(p, []);
      __set(s, []); s.character43.ids = [];
      if (s.family17) { for (const k of ['care136', 'careHistory139', 'temporaryCare144', 'childhood131', 'separation132']) delete s.family17[k]; }
      delete s.family27;
      try { familyState27(); ensureFamily17(); } catch (e) {}
      ps.forEach(p => { p.finance17 ??= { incomeRatio: inc, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = inc; p.privateCash = c().cost; });
      if (g) { g.privateCash = c().cost; g.finance17 = { incomeRatio: .3, expenseRatio: .45, obligations: 0, educationPriority: .5 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: ps[0]?.id || null, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country }; s.school.grades = 70;
      delete s.child298; if (typeof st298 === 'function') { st298(); s.child298.since = s.clock.ticks - 3; }
      delete s.siblings274;
      if (s.director277) s.director277.y = null;
      __st();
      return { mom: ps.find(p => p.role === 'Мать')?.id, dad: ps.find(p => p.role === 'Отец')?.id, sibs: sb.map(p => p.id), fr: fr?.id, g: g?.id };
    };
    // Взрослый герой с детьми в своём городе.
    window.__parent = ({ age = 36, kids = [8, 11, 14], job = true, cash = 1e5 } = {}) => {
      __close(); const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.cash = cash;
      if (!job) s.job = null;
      s.people = s.people.filter(p => !['Ребенок', 'Партнер', 'Бывший партнер'].includes(p.role));
      const ks = kids.map((a, i) => { const k = __person('Ребенок', 60, a, i % 2 ? 'f' : 'm'); delete k.bio27; k.birth49 = { method: 'birth', parents: ['player'] }; return k; });
      try { familyState27(); } catch (e) {}
      for (const k of ks) { k.bio27 ??= {}; k.bio27.parents = ['player']; }
      try { activateHome(); } catch (e) {}
      s.housing.mode = 'rent'; s.housing.active = true;
      if (s.director277) s.director277.y = null;
      __st();
      return ks.map(k => k.id);
    };
    window.__m300 = () => { s.clock.ticks++; s.child300.mt = null; month300(); };
    window.__labels = () => [...document.querySelectorAll('#modal .options button, #modal .main273 button')].map(b => (b.childNodes[0]?.textContent || '').trim()).filter((x, i, a) => a.indexOf(x) === i);
    window.__btn = l => [...document.querySelectorAll('#modal button')].find(b => (b.childNodes[0]?.textContent || '').trim() === l);
    window.__info = l => { const b = __btn(l); return b ? { d: b.disabled, h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | ') } : null; };
    window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
    window.__open = q => { __close(); s.pending = [q]; resolvePending(); return { title: $('#modal h2')?.textContent || '', labels: __labels(), text: $('#modal').innerText, open: $('#modal').open }; };
    // Окно: открылось, разметка заполнена, у серых — причина.
    window.__win = (q, out) => {
      const w = __open({ t: s.clock.ticks, ...q }), key = s.country + ':' + q.kind;
      out.seen[key] = w.title + ' · ' + w.labels.join(' / ');
      if (!w.open || w.labels.length < 2) out.bad.push(key + ' не открылось: ' + JSON.stringify(w).slice(0, 200));
      const btns = [...document.querySelectorAll('#modal .options button, #modal .main273 button')];
      const hints = btns.map(b => [...b.querySelectorAll('small')].map(x => x.textContent).join(' ')).join(' ');
      if (__bad(w.title + w.text + w.labels.join(' ') + hints)) out.bad.push(key + ' разметка: ' + w.title + ' | ' + w.text.slice(0, 300) + ' | ' + hints);
      for (const b of btns) if (b.disabled && ![...b.querySelectorAll('small')].some(x => x.textContent.trim())) out.bad.push(key + ' серая без причины: ' + b.textContent);
      if (window.__err300) { out.err.push(window.__err300); window.__err300 = null; }
      return w;
    };
    window.__last = (n = 6) => s.log.slice(0, n).map(e => e.title + ' | ' + e.text);
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/\.(nan|NaN)/.test(x)); };
    window.__bad = t => /[{}\[\]<>]|undefined|null|NaN/.test(t);
    window.__country = cc => { s.country = cc; s.housing.country = cc; for (const p of s.people) { p.country = cc; p.city18 = residenceCity(); } };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('childhood300-win.js'), d = order.indexOf('childhood300-data.js'), c = order.indexOf('childhood300.js'), b = order.indexOf('bootstrap61.js');
    check(w > order.indexOf('childhood298-win.js') && w > order.indexOf('pets291-win.js') && w < order.indexOf('gate277b.js'), '0. childhood300-win.js — после childhood298-win.js, до gate277b.js');
    check(d > order.indexOf('childhood298.js') && c === d + 1 && order.slice(c + 1, b).every(f => /^(fixes2757[0134](-data)?|fixes2738|mortality2581|fixes2943|fixes2739|fixes27310|fixes2737|fixes27576|fixes27577|fixes27578|[a-z]+(29[89]|3\d\d)|fixes2756[4-9])(-data)?\.js$/ /* 258.1: и fixes27574, fixes2738, mortality2581 */.test(f)) && d > order.indexOf('inflation294.js') && d > order.indexOf('thoughts2771.js'), '0. childhood300-data.js и childhood300.js — после childhood298.js, последними перед bootstrap61.js', order.slice(d - 2, b + 1));
    check(/childhood300\.js\?v=300/.test(INDEX_RAW) && /childhood300-data\.js\?v=300/.test(INDEX_RAW) && /childhood300-win\.js\?v=300/.test(INDEX_RAW) && /director277-data\.js\?v=(30\d|3\d\d|275\.6[7-9])/.test(INDEX_RAW), '0. ?v=300 у файлов сборки и director277-data.js');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['childhood300.js', 'childhood300-data.js', 'childhood300-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    check(/life-offline-(299|30\d|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-300 (или новее)');
    const lb = ['childhood300.js', 'childhood300-data.js', 'childhood300-win.js', 'director277-data.js'].filter(f => /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length, '0. без lookbehind', lb);
    const md = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
    check(/childhood300/.test(md) && /(Текущая сборка —|до неё) 300/.test(md) /* 299 вышла после 300 */, '0. CLAUDE.md: абзац о 300 и шапка');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-300.txt')), '0. CHANGES-300.txt');
    check(/childhood300-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit.py: childhood300-data.js в LIVE_DATA');
    const src = fs.readFileSync(path.join(ROOT, 'childhood300.js'), 'utf8');
    check(!/Math\.random\(\)/.test(src.replace(/Math\.random=function\(\)/g, '')), '0. в childhood300.js нет своих Math.random() (только подмена в calm300)');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'f' });
    const have = await ev(pg, () => typeof st300 === 'function');
    check(have === !BASE, '1. модуль загружен' + (BASE ? ' (BASE: нет)' : ''));
    if (BASE) {
      const b = await ev(pg, () => ({ cls: typeof pendingClass277 !== 'undefined' && pendingClass277.ls300 }));
      check(b.cls === 'answer', '(BASE) классы в director277-data.js остаются', b);
      check(false, '(BASE) без childhood300*.js проверки сборки не проходят');
    } else try {
      // ---------- 1. Что замечаем ----------
      const r1 = await ev(pg, () => {
        const out = {};
        // Смерть мамы у ребёнка 9 лет: запись об утрате — текстом ls-11, дальше — сцены по порядку.
        let ids = __kid({ age: 9 }); const M = living(ids.mom), F = living(ids.dad);
        M.alive = false;
        log('Умерла ' + M.name, 'Мать, 38 лет. Причина смерти: инфаркт.', 'Утрата', true);
        out.deathRec = s.log[0].title + ' | ' + s.log[0].text;
        placeChild140(F, M.id, 'parent', 'loss');
        const kinds = [];
        for (let i = 0; i < 14; i++) { __m300(); const q = s.pending.find(q => /300$/.test(q.type)); if (q) { kinds.push(q.kind); __open(q); const b = [...document.querySelectorAll('#modal .main273 button, #modal .options button')].find(b => !b.disabled); b?.click(); __close(); } }
        out.lsKinds = kinds;
        out.lost = s.child300.lost[M.id];
        // Заключение мамы: вид дела, запись «Маму забрали», сцены, освобождение.
        ids = __kid({ age: 11 }); const M2 = living(ids.mom);
        M2.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks + 1, ends: s.clock.ticks + 1 + 14 };
        const n0 = s.log.length; const jk = [];
        for (let i = 0; i < 18; i++) { __m300(); if (i === 15) M2.custody145.ends = s.clock.ticks; const q = s.pending.find(q => /300$/.test(q.type)); if (q) { jk.push(q.kind); __open(q); [...document.querySelectorAll('#modal .main273 button, #modal .options button')].find(b => !b.disabled)?.click(); __close(); } }
        out.jlKinds = jk; out.jail = s.child300.jail[M2.id];
        out.jlRecs = s.log.slice(0, s.log.length - n0).map(e => e.title + ' | ' + e.text).filter(x => /забрали|привыкли|Не т/.test(x));
        // Убийство: тяжёлое дело, срок 8–15 лет — решается при назначении срока.
        const keep = child300Cfg.jail.murderShare; child300Cfg.jail.murderShare = 1;
        const m = npcCustodyMonths146(true); child300Cfg.jail.murderShare = keep;
        const M3 = s.people.find(p => p.role === 'Отец'); M3.custody145 = { status: 'serving', serious: true, life: false, hearing: s.clock.ticks + 1, ends: s.clock.ticks + 1 + m };
        s.child300.mq = [{ t: s.clock.ticks + 1, m }];
        __m300(); out.murder = { m, why: s.child300.jail[M3.id]?.why };
        // Бабушка: смерть мамы, папы нет — опека бабушки.
        ids = __kid({ age: 10, dad: false }); const G = living(ids.g), M4 = living(ids.mom); M4.alive = false;
        s.child300.lost[M4.id] = { old: 1 }; placeChild140(G, M4.id, 'relative', 'loss');
        __m300(); out.gp = { care: s.child300.care?.arc, q: s.pending.map(q => q.kind) };
        // Приёмная семья.
        ids = __kid({ age: 12, dad: false, gran: false }); const M5 = living(ids.mom); M5.alive = false;
        const P = __person('Приёмный опекун', 60, 45, 'f'); s.child300.lost[M5.id] = { old: 1 }; placeChild140(P, M5.id, 'foster', 'loss');
        __m300(); out.fs = { care: s.child300.care?.arc, q: s.pending.map(q => q.kind) };
        // Приёмный брат: план 274, решение за несколько месяцев, приходит приёмным.
        ids = __kid({ age: 9 });
        const z = siblingState274 ? siblingState274() : null;
        s.siblings274 = { version: 1, plan: [{ tick: s.clock.ticks + 4, kind: 'full', twins: true, status: 'planned' }], born: [] };
        const kr = child300Cfg.adopt.rate; child300Cfg.adopt.rate = 1;
        __m300(); child300Cfg.adopt.rate = kr;
        out.sibDecide = { adopt: s.siblings274.plan[0].adopt300, twins: s.siblings274.plan[0].twins, q: s.pending.map(q => q.kind) };
        __close(); for (let i = 0; i < 3; i++) { __m300(); __close(); }
        s.clock.ticks++; siblingMonth274(); s.child300.mt = null; month300();
        const sib = living(s.child300.sib?.pid);
        out.sib = sib ? { age: sib.age, adopted: sib.adopted49, method: sib.birth49?.method, role: sib.role, rec: s.log.slice(0, 3).map(e => e.title + ' | ' + e.text), q: s.pending.map(q => q.kind) } : null;
        return out;
      });
      note('1. утрата: ' + JSON.stringify(r1.lsKinds) + '; тюрьма: ' + JSON.stringify(r1.jlKinds));
      ck(() => /^Умерла /.test(r1.deathRec) && /Мамы больше нет\. Дома стало тише/.test(r1.deathRec) && !/Причина/.test(r1.deathRec), '1. запись об утрате у ребёнка — текстом ls-11 («Мамы больше нет…»), заголовок прежний', r1.deathRec);
      ck(() => r1.lsKinds[0] === 'ls-01' && ['ls-03', 'ls-04', 'ls-05', 'ls-07', 'ls-08'].every(k => r1.lsKinds.includes(k)) && r1.lsKinds.length === new Set(r1.lsKinds).size, '1. смерть мамы у ребёнка 9 лет: «Вам сказали», прощание, первая неделя, куртка, кухня ночью, через полгода — по одному разу', r1);
      ck(() => r1.jlKinds[0] === 'jl-01' && ['jl-03', 'jl-04', 'jl-10'].every(k => r1.jlKinds.includes(k)) && r1.jail.rel != null && r1.jlRecs.some(x => /^Маму забрали \| Маму забрали\..* Вам сказали, за что: за /.test(x)), '1. заключение мамы (11 лет): «Утро», «Что сказать», «Суд», «Мама вернулась»; запись «Маму забрали» с видом дела (с 10 лет)', r1);
      ck(() => r1.murder.m >= 96 && r1.murder.m <= 180 && r1.murder.why === 'murder', '1. «убийство» — тяжёлое дело со сроком 8–15 лет', r1.murder);
      ck(() => r1.gp.care === 'gp' && r1.gp.q.includes('gp-01'), '1. опека бабушки после смерти мамы — «Вас перевозят»', r1.gp);
      ck(() => r1.fs.care === 'fs' && r1.fs.q.includes('fs-10'), '1. приёмная семья — «Первый вечер в чужом доме»', r1.fs);
      ck(() => r1.sibDecide.adopt && r1.sibDecide.twins === false && r1.sibDecide.q.includes('fs-01') && r1.sib && r1.sib.adopted && r1.sib.method === 'adoption' && r1.sib.age >= 1 && r1.sib.age <= 8 && r1.sib.rec.some(x => /^Новый человек дома \| В доме появился новый человек: /.test(x)) && r1.sib.q.includes('fs-02'), '1. приёмный брат или сестра: «Они хотят взять ребёнка», потом приходит приёмным (2–7 лет), запись «Новый человек дома», «Стоит в прихожей»', r1);

      // ---------- 2. Все окна в пяти странах ----------
      const r2 = await ev(pg, () => {
        const out = { bad: [], seen: {}, err: [], gray: {} };
        for (const cc of ['nl', 'ru', 'us', 'in', 'br']) {
          // Смерть родителя.
          let ids = __kid({ age: 10 }); __country(cc);
          const M = living(ids.mom), F = living(ids.dad), N = __person('Знакомый', 40, 39, 'f');
          M.alive = false; s.child300.lost[M.id] = { t0: s.clock.ticks, age: 10, home: true };
          for (const k of ['ls-01', 'ls-03', 'ls-04', 'ls-05', 'ls-06', 'ls-07', 'ls-08', 'ls-09', 'ls-10']) __win({ type: 'ls300', kind: k, ref300: M.id, personId: F.id, q300: N.id }, out);
          s.age = 14; __win({ type: 'ls300', kind: 'ls-02', ref300: M.id, personId: F.id }, out);
          if (cc === 'in') { __win({ type: 'ls300', kind: 'ls-08', ref300: M.id, personId: F.id }, out); out.gray.psy = __info('Пойти к школьному психологу'); }
          // Тюрьма родителя.
          ids = __kid({ age: 13 }); __country(cc);
          const P = living(ids.dad);
          P.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 30 };
          s.child300.jail[P.id] = { t0: s.clock.ticks, key: 'x', age: 13, why: 'theft', total: 30 };
          s.housing.occupant = ids.mom;
          for (const k of ['jl-02', 'jl-03', 'jl-04', 'jl-05', 'jl-06', 'jl-07', 'jl-08', 'jl-09']) __win({ type: 'jl300', kind: k, ref300: P.id, personId: P.id }, out);
          if (cc === 'us') { __win({ type: 'jl300', kind: 'jl-05', ref300: P.id, personId: P.id }, out); out.gray.glass = __info('Сидеть молча и держать за руку'); }
          s.age = 8; __win({ type: 'jl300', kind: 'jl-01', ref300: P.id, personId: P.id }, out);
          if (cc === 'nl') { __win({ type: 'jl300', kind: 'jl-03', ref300: P.id, personId: P.id }, out); out.why8 = $('#modal').innerText; s.age = 11; __win({ type: 'jl300', kind: 'jl-03', ref300: P.id, personId: P.id }, out); out.why11 = $('#modal').innerText; }
          s.age = 15; P.custody145.ends = s.clock.ticks - 1; P.custody145.status = 'released';
          __win({ type: 'jl300', kind: 'jl-10', ref300: P.id, personId: P.id }, out);
          // Опека бабушки.
          ids = __kid({ age: 11 }); __country(cc);
          const G = living(ids.g), M2 = living(ids.mom), D2 = living(ids.dad);
          D2.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 30 };
          placeChild140(G, M2.id, 'relative', 'custody'); M2.alive = false;
          G.parentHealth143 = { kind: 'illness', name: 'Тяжёлая пневмония', status: 'active', due: s.clock.ticks + 3 };
          s.child300.care = { key: 'x', arc: 'gp', gid: G.id, t0: s.clock.ticks, reason: 'custody' };
          for (const k of ['gp-01', 'gp-02', 'gp-03', 'gp-04', 'gp-06', 'gp-07', 'gp-08']) __win({ type: 'gp300', kind: k, ref300: G.id, personId: G.id }, out);
          __win({ type: 'gp300', kind: 'gp-05', ref300: G.id, personId: G.id, q300: D2.id }, out);
          if (cc === 'nl') { __win({ type: 'gp300', kind: 'gp-04', ref300: G.id, personId: G.id }, out); out.gray.gp4 = { earn: __info('Подработать'), call: __info('Позвонить папе и попросить') }; }
          D2.custody145.status = 'released'; D2.custody145.ends = s.clock.ticks - 1;
          placeChild140(D2, G.id, 'parent', 'custodyReturn'); s.child300.ret = { t0: s.clock.ticks, pid: D2.id, gid: G.id, reason: 'custodyReturn' };
          __win({ type: 'gp300', kind: 'gp-09', ref300: G.id, personId: G.id, q300: D2.id }, out);
          // Приёмная семья и усыновление.
          ids = __kid({ age: 9, dad: false, gran: false }); __country(cc);
          const F2 = __person('Приёмный опекун', 60, 45, 'f'), M3 = living(ids.mom); M3.alive = false;
          placeChild140(F2, M3.id, 'foster', 'loss'); s.child300.care = { key: 'x', arc: 'fs', gid: F2.id, t0: s.clock.ticks, kind: 'foster' };
          __win({ type: 'fs300', kind: 'fs-10', ref300: F2.id, personId: F2.id }, out);
          __win({ type: 'fs300', kind: 'fs-12', ref300: F2.id, personId: F2.id }, out);
          placeChild140(F2, F2.id, 'adopted', 'adoption'); s.child300.care.adopt = s.clock.ticks;
          __win({ type: 'fs300', kind: 'fs-11', ref300: F2.id, personId: F2.id }, out);
          // Приёмный брат или сестра.
          ids = __kid({ age: 11 }); __country(cc);
          s.child300.sib = { t0: s.clock.ticks, plan: s.clock.ticks + 3, pid: null };
          __win({ type: 'sib300', kind: 'fs-01', ref300: ids.mom, personId: ids.mom }, out);
          const S = __person('Брат', 40, 7, 'm'); S.adopted49 = true; s.child300.sib.pid = S.id; s.child300.sib.arr = s.clock.ticks;
          for (const k of ['fs-02', 'fs-03', 'fs-04', 'fs-05', 'fs-06']) __win({ type: 'sib300', kind: k, ref300: S.id, personId: S.id }, out);
          // Герой-родитель: вдовство.
          let ks = __parent({ age: 40, kids: [8, 12, 15] }); __country(cc);
          const X = __person('Партнер', 70, 41, 'm'); for (const id of ks) living(id).birth49.parents.push(X.id); X.alive = false;
          for (const [k, kid] of [['lsp-01', 1], ['lsp-02', 0], ['lsp-03', 0], ['lsp-04', 2], ['lsp-05', 1]]) __win({ type: 'lsp300', kind: k, ref300: X.id, personId: ks[kid] }, out);
          if (cc === 'nl') { for (const p of s.people) if (['Мать', 'Отец', 'Брат', 'Сестра', 'Бабушка', 'Дедушка'].includes(p.role)) p.bond = 10; __win({ type: 'lsp300', kind: 'lsp-01', ref300: X.id, personId: ks[1] }, out); out.gray.kin = __info('Сказать вместе с родными'); }
          // Бывший партнёр в заключении.
          ks = __parent({ age: 40, kids: [7, 11, 14] }); __country(cc);
          const E = __person('Бывший партнер', 30, 42, 'f'); for (const id of ks) living(id).birth49.parents.push(E.id);
          E.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 20, v300: 1 };
          s.child300.ex[E.id] = { t0: s.clock.ticks, total: 20, why: 'fraud' };
          for (const [k, kid] of [['jlp-01', 0], ['jlp-02', 1], ['jlp-03', 1], ['jlp-04', 2]]) __win({ type: 'jlp300', kind: k, ref300: E.id, personId: ks[kid] }, out);
          // Приёмный ребёнок.
          ks = __parent({ age: 38, kids: [5, 10] }); __country(cc);
          const A = living(ks[0]); A.adopted49 = true; A.birth49.method = 'adoption';
          s.child300.ak[A.id] = { t0: s.clock.ticks, a0: 2 };
          for (const k of ['fsp-01', 'fsp-02', 'fsp-03', 'fsp-05', 'fsp-06']) __win({ type: 'fsp300', kind: k, ref300: A.id, personId: A.id }, out);
          __win({ type: 'fsp300', kind: 'fsp-04', ref300: A.id, personId: ks[1], q300: A.id }, out);
          // Ребёнок у бабушки (289).
          ks = __parent({ age: 45, kids: [16] }); __country(cc);
          const K = living(ks[0]); K.teen289 = { away: { at: 'grandma', gid: null, t: s.clock.ticks, until: s.clock.ticks + 20, long: true } };
          __win({ type: 'gpp300', kind: 'gpp-02', ref300: K.id, personId: K.id, g300: 'f' }, out);
        }
        __close();
        return out;
      });
      note('2. ' + Object.entries(r2.seen || {}).slice(0, 8).map(([k, v]) => k + ' — ' + v).join('; '));
      ck(() => !r2.bad.length && !r2.err.length && Object.keys(r2.seen).length >= 5 * 50, '2. все окна (5 стран × 50+) открываются, разметка заполнена, серые — с причиной', { bad: r2.bad.slice(0, 8), err: r2.err.slice(0, 3), n: Object.keys(r2.seen || {}).length });
      ck(() => r2.gray.psy?.d && /нет психолога/.test(r2.gray.psy.h) && r2.gray.glass?.d && /стекло/.test(r2.gray.glass.h) && r2.gray.gp4?.call?.d && /папа сейчас не может помочь/i.test(r2.gray.gp4.call.h) && r2.gray.gp4?.earn?.d && /С 12 лет/.test(r2.gray.gp4.earn.h) && r2.gray.kin?.d && /Рядом никого/.test(r2.gray.kin.h), '2. страны и причины серых: психолога нет (in), через стекло (us), папа под стражей, до 12 лет, родных рядом нет', r2.gray);
      ck(() => !/за /.test(r2.why8.split('Что сказать')[1] || r2.why8) && /«Это за кражу»/.test(r2.why11), '2. «Что сказать»: до 10 лет — без причины, с 10 — «Это за кражу»', { a: r2.why8?.slice(0, 300), b: r2.why11?.slice(0, 300) });

      // ---------- 3. Последствия ----------
      const r3 = await ev(pg, () => {
        const out = {};
        __country('nl');
        // «Остаться у бабушки» после возвращения папы.
        let ids = __kid({ age: 12, mom: false }); const G = living(ids.g), D = living(ids.dad);
        D.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 10 };
        placeChild140(G, D.id, 'relative', 'custody'); __m300(); __close();
        D.custody145.status = 'released'; placeChild140(D, G.id, 'parent', 'custodyReturn');
        __m300(); const q = s.pending.find(q => q.kind === 'gp-09');
        out.q = !!q;
        if (q) { __open(q); out.click = __click('Остаться у бабушки'); }
        out.stay = { occ: s.housing.occupant === G.id, mode: s.housing.mode, rec: s.log[0]?.title + ' | ' + s.log[0]?.text, long: s.family17.care136.longTerm149 };
        // «Попросить время»: домой через три месяца.
        ids = __kid({ age: 12, mom: false }); const G2 = living(ids.g), D2 = living(ids.dad);
        D2.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 10 };
        placeChild140(G2, D2.id, 'relative', 'custody'); __m300(); __close();
        D2.custody145.status = 'released'; placeChild140(D2, G2.id, 'parent', 'custodyReturn');
        __m300(); const q2 = s.pending.find(q => q.kind === 'gp-09');
        if (q2) { __open(q2); out.click2 = __click('Попросить время'); }
        out.wait = s.housing.occupant === G2.id;
        for (let i = 0; i < 3; i++) { __m300(); __close(); }
        out.home = { occ: s.housing.occupant === D2.id, mode: s.housing.mode, recs: s.log.slice(0, 4).map(e => e.title) };
        // Фамилия при усыновлении.
        ids = __kid({ age: 9, dad: false, gran: false }); const F = __person('Приёмный опекун', 60, 45, 'f'); F.surname = F.surname || 'Янсен';
        const M = living(ids.mom); M.alive = false; s.child300.lost[M.id] = { old: 1 }; placeChild140(F, M.id, 'foster', 'loss'); __m300(); __close();
        placeChild140(F, F.id, 'adopted', 'adoption'); __m300();
        const q3 = s.pending.find(q => q.kind === 'fs-11');
        out.fs11 = !!q3; const before = s.surname;
        if (q3) { const w = __open(q3); out.fs11label = w.labels; out.fsClick = __click(w.labels[0]); }
        out.surname = { before, after: s.surname, rec: s.log[0]?.title };
        return out;
      });
      ck(() => r3.q && r3.click && r3.stay.occ && r3.stay.mode === 'host' && /^Вы остались \| Вы остались у бабушки\. Папа уехал один/.test(r3.stay.rec) && r3.stay.long, '3. «Остаться у бабушки»: живёте у бабушки (долгосрочная опека), запись «Вы остались»', r3);
      ck(() => r3.click2 && r3.wait && r3.home.occ && r3.home.mode === 'parents' && r3.home.recs.includes('Вы вернулись'), '3. «Попросить время»: ещё три месяца у бабушки, потом домой («Вы вернулись»)', r3);
      ck(() => r3.fs11 && r3.fsClick && r3.surname.after !== r3.surname.before && /^Вас (усыновили|удочерили)$/.test(r3.surname.rec), '3. усыновление: «Какая фамилия» — взять фамилию опекуна, запись «Вас удочерили»', r3);

      // ---------- 3б. По проверке 300 ----------
      const r3b = await ev(pg, () => {
        const out = {};
        __country('ru');
        // Старое сохранение с прежним багом: ребёнок «снимает жильё» после смерти мамы — переезжает к папе, одна «Смена опекуна».
        let ids = __kid({ age: 9 }); let M = living(ids.mom), D = living(ids.dad);
        M.alive = false; M.died54 = { tick: s.clock.ticks };
        Object.assign(s.housing, { mode: 'rent', occupant: null, active: true }); delete s.housing.listing41;
        delete s.child300; const n0 = s.log.length;
        for (let i = 0; i < 3; i++) { s.clock.ticks++; if (s.child300) s.child300.mt = null; month300(); }
        out.mig = { mode: s.housing.mode, occ: living(s.housing.occupant)?.role, care: s.family17?.care136?.kind, changes: s.log.slice(0, s.log.length - n0).filter(e => e.title === 'Смена опекуна').length,
          lost: s.child300.lost[M.id], q: s.pending.filter(q => /300$/.test(q.type)).length, flag: s.child300.mig300 };
        // Детский дом: без «Вам сказали», куртки, кухни ночью, дня рождения, «Первой зимы», «Вы справляетесь», «Вы в приёмной семье».
        ids = __kid({ age: 9, gran: false }); M = living(ids.mom); D = living(ids.dad);
        const V = __person('Воспитатель детского дома', 40, 45, 'f'); M.alive = false; D.alive = false;
        placeChild140(V, M.id, 'residential', 'loss'); s.child300.lost[M.id] = { t0: s.clock.ticks, age: 9, home: true };
        const kinds = [], n1 = s.log.length;
        for (let i = 0; i < 14; i++) { __m300(); const q = s.pending.find(q => /300$/.test(q.type)); if (q) { kinds.push(q.kind); __open(q); [...document.querySelectorAll('#modal .main273 button, #modal .options button')].find(b => !b.disabled)?.click(); __close(); } }
        out.res = { kinds, recs: s.log.slice(0, s.log.length - n1).map(e => e.title) };
        // Развод: папа — «второй родитель» (separation132), умер или арестован — не «жили вместе».
        ids = __kid({ age: 10 }); M = living(ids.mom); D = living(ids.dad);
        s.family17.separation132 = { caregiverId: M.id, otherParentId: D.id, contact: true, support: true };
        D.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks + 1, ends: s.clock.ticks + 1 + 10 };
        const n2 = s.log.length; const jk = [];
        for (let i = 0; i < 3; i++) { __m300(); const q = s.pending.find(q => /300$/.test(q.type)); if (q) { jk.push(q.kind); __close(); } }
        out.div = { home: s.child300.jail[D.id]?.home, kinds: jk, rec: s.log.slice(0, s.log.length - n2).map(e => e.title + ' | ' + e.text).find(x => /забрали/.test(x)) };
        // Вид дела по сроку; срок месяцами, если не целые годы.
        const P = { id: 'x1' }, t = s.clock.ticks, cr = m => crime300(P, { serious: m > 24, ends: t + m }, t);
        out.crime = { short: [2, 3, 4, 5, 6].map(cr), long: [30, 60, 90].map(cr) };
        out.term = [term300(4), term300(30), term300(36), term300(null)];
        return out;
      });
      ck(() => r3b.mig.mode === 'parents' && r3b.mig.occ === 'Отец' && r3b.mig.changes === 1 && r3b.mig.lost?.old && r3b.mig.q === 0 && r3b.mig.flag, '3б. старое сохранение с прежним багом: ребёнок «в аренде» переезжает к папе, одна «Смена опекуна», без сцен задним числом', r3b.mig);
      ck(() => !r3b.res.kinds.some(k => ['ls-01', 'ls-05', 'ls-07', 'ls-09', 'fs-12'].includes(k)) && !r3b.res.recs.some(t => ['Первая зима', 'Вы справляетесь', 'Вы в приёмной семье'].includes(t)) && r3b.res.kinds.includes('fs-10'), '3б. детский дом: без «Вам сказали», куртки, кухни, дня рождения, «Слова «приёмный»», «Первой зимы», «Вы справляетесь», «Вы в приёмной семье»', r3b.res);
      ck(() => r3b.div.home === false && !r3b.div.kinds.some(k => ['jl-01', 'jl-02'].includes(k)) && /Вы узнали не сразу/.test(r3b.div.rec || '') && !/тапочки/.test(r3b.div.rec || ''), '3б. папа после развода (separation132) арестован: ареста при вас нет, запись без «тапочек у двери»', r3b.div);
      ck(() => r3b.crime.short.every(x => ['theft', 'hooligan', 'fraud'].includes(x)) && r3b.crime.long.every(x => ['robbery', 'drugs', 'fraud'].includes(x)) && r3b.term[0] === '4 месяца' && r3b.term[1] === '30 месяцев' && r3b.term[2] === '3 года' && r3b.term[3] === 'пожизненный срок', '3б. вид дела по сроку (до полугода — кража, хулиганство, мошенничество; дольше двух лет — тяжёлое); срок месяцами, если не целые годы', r3b);

      // ---------- 4. Мысли, классы, старое сохранение, продолжение ----------
      const r4 = await ev(pg, () => {
        const out = {};
        __country('nl');
        let ids = __kid({ age: 15 }); const M = living(ids.mom), F = living(ids.dad);
        M.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 30 };
        __m300(); __close(); for (let i = 0; i < 2; i++) { __m300(); __close(); }
        const cands = candidateList2771().filter(c => /300$/.test(c.src));
        out.keys = cands.map(c => c.key);
        const c12 = cands.find(c => /mt-12/.test(c.key));
        if (c12) { const m = { ...c12.make(), src: c12.src, key: c12.key }; out.text = m.text; out.acts = acts2771(m).map(a => a.label); out.still = still2771(m); }
        // Классы записей.
        const cls = t => { try { return recordClass277(t, 'Семья', false); } catch (e) { return 'err:' + e.message; } };
        out.cls = { must: cls('Маму забрали'), imp: cls('Вы остались'), ord: cls('Вы привыкли'), gpp: cls('Аня у бабушки'), wait: cls('Ещё немного у бабушки') };
        // Старое сохранение: умерший родитель и срок уже были — без сцен задним числом.
        ids = __kid({ age: 10 }); const M2 = living(ids.mom); M2.alive = false;
        const D2 = living(ids.dad); D2.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks - 5, ends: s.clock.ticks + 30 };
        placeChild140(living(ids.g), M2.id, 'relative', 'loss');
        delete s.child300; const n0 = s.log.length;
        s.clock.ticks++; month300(); s.clock.ticks++; month300(); s.clock.ticks++; month300();
        out.old = { st: !!s.child300?.init, care: s.child300.care?.old, pending: s.pending.filter(q => /300$/.test(q.type)).length, log: s.log.length - n0, lost: s.child300.lost[M2.id], jail: s.child300.jail[D2.id] };
        return out;
      });
      ck(() => r4.keys.some(k => /mt-12/.test(k)) && r4.text === 'Сколько ещё? Я считаю, а папа не говорит.' && r4.acts[0] === 'Спросить папу' && r4.still, '4. мысль 277.1 «Сколько ещё? Я считаю, а папа не говорит» — кнопка «Спросить папу»', r4);
      ck(() => r4.cls.must === 'must' && r4.cls.imp === 'important' && r4.cls.ord === 'ordinary' && r4.cls.gpp === 'important' && r4.cls.wait === 'ordinary', '4. классы записей: «Маму забрали» — обязательное, «Вы остались» — важное, «Вы привыкли» — обычное', r4.cls);
      ck(() => r4.old.st && r4.old.pending === 0 && r4.old.log === 0 && r4.old.lost?.old && r4.old.jail?.old && r4.old.care, '4. старое сохранение: смерть, срок и опека бабушки, что уже были, — без сцен и записей задним числом', r4.old);

      const r4b = await ev(pg, () => {
        __close(); __country('nl');
        const ks = __parent({ age: 44, kids: [12], cash: 1e5 }); const out = {};
        const kid = living(ks[0]);
        const P = __person('Партнер', 70, 43, s.gender === 'f' ? 'm' : 'f'); P.cohabit = true; kid.birth49.parents.push(P.id); kid.parentId = P.id; try { familyState27(); kid.bio27.parents = ['player', P.id]; } catch (e) {}
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        save(); if (typeof flushSave264 === 'function') flushSave264();
        continueCache274 = null;
        out.ok = continueAs274(kid.id);
        out.carry = s.child300?.carry;
        const dead = s.people.find(p => p.id === out.carry);
        out.deadRole = dead?.role; out.alive = dead?.alive;
        for (let i = 0; i < 3; i++) { s.clock.ticks++; if (s.child300) s.child300.mt = null; month300(); if (s.pending.some(q => /300$/.test(q.type))) break; }
        out.lost = out.carry ? s.child300.lost[out.carry] : null;
        out.q = s.pending.filter(q => /300$/.test(q.type)).map(q => q.kind);
        out.age = s.age;
        return out;
      });
      ck(() => r4b.ok && r4b.carry && /Мать|Отец/.test(r4b.deadRole) && r4b.alive === false && r4b.lost && !r4b.lost.old && r4b.q[0] === 'ls-01', '4. продолжение 274 за ребёнка 12 лет: смерть прежнего героя — свежая утрата («Вам сказали»)', r4b);

      // ---------- 5. Прогноз = факт, случайные числа, отрисовка ----------
      const r5 = await ev(pg, () => {
        __close(); __country('nl');
        const ks = __parent({ age: 40, kids: [7, 11], cash: 3e4 });
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        const X = __person('Партнер', 70, 41, 'm'); for (const id of ks) living(id).birth49.parents.push(X.id); X.alive = false;
        const E = __person('Бывший партнер', 30, 42, 'f'); living(ks[1]).birth49.parents.push(E.id);
        E.custody145 = { status: 'serving', serious: false, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 20, v300: 1 };
        living(ks[0]).adopted49 = true;
        __st(); s.child300.wid = {}; s.child300.ak = {}; s.child300.ex = { [E.id]: { t0: s.clock.ticks, total: 20, why: 'fraud' } };
        s.pending = []; s.clock.running = false;
        const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
        let F; try { F = forecast27514(4); monthlyBudget(); } finally { Math.random = orig; }
        const fact = [], rand = Math.random; Math.random = () => .1 + .89 * rand();
        try { for (let k = 0; k < 4; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        return { diffs: F.map((f, i) => Math.round(f.cash - fact[i])), rnd: n, wid: Object.keys(s.child300.wid).length, ak: Object.keys(s.child300.ak).length, nan: __nan(), err: window.__err300 || null };
      });
      ck(() => r5.diffs.every(d => Math.abs(d) <= 2) && r5.rnd === 0 && r5.wid >= 1 && r5.ak >= 1 && !r5.nan.length && !r5.err, '5. вдовство, приёмный ребёнок, бывший партнёр в заключении — прогноз на 4 месяца = факт (' + (r5.diffs || []).join(', ') + '), NaN нет', r5);

      const { pg: p9, ctx: c9, errors: e9 } = await page(browser, { country: 'ru', gender: 'm' });
      const r9 = await ev(p9, () => {
        const ids = __kid({ age: 12, sibs: [6] }); const M = living(ids.mom), D = living(ids.dad);
        const R = Math.random, keepRender = render; let n = 0; const where = {}, stacks = [];
        let part = 'month';
        Math.random = () => { n++; where[part] = (where[part] || 0) + 1; if (stacks.length < 3) stacks.push(part + ': ' + String(new Error().stack).split('\n').slice(2, 6).join(' < ')); return R(); };
        render = function () {};
        const out = {};
        try {
          M.alive = false;
          log('Умерла ' + M.name, 'Мать, 38 лет.', 'Утрата', true);
          D.custody145 = { status: 'serving', serious: true, life: false, hearing: s.clock.ticks + 1, ends: s.clock.ticks + 40 };
          s.siblings274 = { version: 1, plan: [{ tick: s.clock.ticks + 3, kind: 'full', twins: false, status: 'planned' }], born: [] };
          for (let i = 0; i < 10; i++) { s.clock.ticks++; s.child300.mt = null; month300(); const q = s.pending.find(q => /300$/.test(q.type)); if (q) { part = 'open'; __open(q); part = 'click'; [...document.querySelectorAll('#modal .main273 button, #modal .options button')].find(b => !b.disabled)?.click(); part = 'month'; } s.pending = []; }
          part = 'items'; candidateList2771(); lines27514(); monthlyBudget(); npcCustodyMonths146(true);
        } finally { Math.random = R; render = keepRender; }
        out.n = n - (where.items || 0); out.where = where; out.stacks = stacks;
        __close();
        // После месяцев без отрисовки «Важное» (changes68) досчитывает снимок жилья за две отрисовки — это было и до 300.
        render(); render(); render(); const a = JSON.stringify(s); render(); render(); const b = JSON.stringify(s);
        out.same = a === b;
        if (!out.same) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { out.diff = a.slice(Math.max(0, i - 120), i + 60) + ' ||| ' + b.slice(Math.max(0, i - 120), i + 60); break; } }
        return out;
      });
      ck(() => r9.n === 0, '5. месяц, окна, клики и мысли 300 не тратят случайные числа игры (npcCustodyMonths146 тратит свои прежние)', r9);
      ck(() => r9.same, '5. отрисовка не пишет в s', r9.diff);
      check(!e9.length, '5. без ошибок страницы', e9.slice(0, 3));
      await c9.close();

      // ---------- 6. Прогоны: частота окон ----------
      const stats = {};
      for (const [cc, gender, scen] of [['nl', 'f', 'death'], ['ru', 'm', 'jail'], ['us', 'f', 'gran'], ['in', 'm', 'death'], ['br', 'f', 'jail']]) {
        const { pg: p, ctx: cx, errors: er } = await page(browser, { country: cc, gender, seed: 3000 + cc.charCodeAt(0) });
        const r = await ev(p, ([cc, scen]) => {
          const ids = __kid({ age: 8, sibs: [5, 12] }); __country(cc);
          const M = living(ids.mom), D = living(ids.dad), G = living(ids.g);
          const seen = {}; const keep = openWin300;
          openWin300 = function (q) { seen[q.kind] = (seen[q.kind] || 0) + 1; return keep(q); };
          if (scen === 'death') { M.alive = false; s.people.forEach(p => { p.memories ??= []; }); }
          if (scen === 'jail') { D.custody145 = { status: 'serving', serious: true, life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 30 }; }
          if (scen === 'gran') { M.alive = false; D.alive = false; }
          const n0 = s.log.length, months = 48, byYear = [0, 0, 0, 0];
          const shownN = () => Object.values(s.child300?.cnt || {}).reduce((a, b) => a + b, 0);
          for (let i = 0; i < months && !s.dead; i++) {
            const before = shownN();
            __close(); s.clock.running = false; s.illness = null; advanceMonth();
            const q = s.pending.find(q => /300$/.test(q.type));
            if (q) { s.pending = [q]; resolvePending(); [...document.querySelectorAll('#modal .main273 button, #modal .options button')].find(b => !b.disabled)?.click(); }
            s.pending = []; if ($('#modal').open) closeModal();
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
            byYear[Math.floor(i / 12)] += shownN() - before;
          }
          openWin300 = keep;
          const recs = s.log.slice(0, s.log.length - n0).filter(e => ['Семья', 'Детство'].includes(e.tag)).map(e => e.title);
          return { shown: shownN(), kinds: Object.keys(seen), byYear, recs: [...new Set(recs)].slice(0, 12), care: s.family17?.care136?.kind, nan: __nan(), err: window.__err300 || null, age: s.age };
        }, [cc, scen]);
        stats[cc] = r;
        note('6. ' + cc + ' (' + scen + '): 4 года — окон ' + r.shown + ' по годам ' + JSON.stringify(r.byYear) + ', виды ' + JSON.stringify(r.kinds) + ', опека ' + r.care + ', записи ' + JSON.stringify(r.recs));
        check(!r.error && !r.err && !(r.nan || []).length && !er.length, '6. ' + cc + ': 4 года без ошибок и NaN', r.error || r.err || r.nan || er.slice(0, 2));
        await cx.close();
      }
      ck(() => Object.values(stats).every(r => r.byYear.every(n => n <= 9) && r.byYear.slice(1).every(n => n <= 5)) && Object.values(stats).every(r => r.shown >= 3), '6. частота: в первый год после события не больше 9 окон 300, дальше — не больше 5 в год, и они приходят', Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v.byYear])));

      // ---------- 7. Телефон 360×740 ----------
      const { pg: p2, ctx: c2, errors: e2 } = await page(browser, { country: 'nl', viewport: { width: 360, height: 740 } });
      const r7 = await ev(p2, () => {
        const ids = __kid({ age: 9 }); const M = living(ids.mom), F = living(ids.dad); M.alive = false;
        s.child300.lost[M.id] = { t0: s.clock.ticks, age: 9, home: true };
        __open({ type: 'ls300', kind: 'ls-01', ref300: M.id, personId: F.id, t: s.clock.ticks });
        const d = $('#modal'), btns = [...d.querySelectorAll('.main273 button, .options button')];
        const last = btns[btns.length - 1]?.getBoundingClientRect();
        return { n: btns.length, scroll: document.documentElement.scrollWidth <= 360 && d.scrollWidth <= 360, inView: !!last && last.bottom <= 740 + 1 && last.right <= 360 };
      });
      ck(() => r7.n === 4 && r7.scroll && r7.inView, '7. телефон 360×740: «Вам сказали» — четыре кнопки на первом экране, без горизонтальной прокрутки', r7);
      check(!e2.length, '7. без ошибок страницы', e2.slice(0, 3));
      await c2.close();
      check(!errors.length, 'без ошибок страницы (основная)', errors.slice(0, 3));
    } catch (e) { check(false, 'исключение теста', String(e && e.stack || e)); }
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
