// Проверки сборки 342 «Зеркальность II» (mirror342-data.js, mirror342.js, mirror342-win.js).
//   node tools/verify342_mirror.js            — с индексом цен 294
//   INF=off node tools/verify342_mirror.js    — без индекса
//   BASE=1 — index.html без mirror342*.js: проверки нового поведения падают (так было до 342).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, документы.
//  1. Ребёнок отвечает на ваше решение о секции: «Спросить · Имя» — число на кнопке = исход (h2752), «Записать без спроса».
//  2. Ребёнок отвечает о школе: то же окно, запись «Смена школы» начинается с ответа.
//  3. Просьба о переводе: герой-ребёнок просит родителя (число = исход), ребёнок героя просит сам (окно ask342).
//  4. Интернат по решению родителя (board342): поехать / не поеду (число) / частная вместо интерната (число).
//  5. Партнёр уговаривает после «Не сейчас» (back342): уступить, стоять на своём (число), вернуться через год.
//  6. «Предложить ещё поговорить» — уговор persuade27586 'stay': числа на кнопке = исход.
//  7. Близкие помогают цели (деньги на «накопить», рекомендация на «работу»); цель «Чаще видеться · Имя».
//  8. Человек сам просится в гости (visit342): проверка guestWhy323, «Принять» — дело guest323.
//  9. Месяц и отрисовка не тратят Math.random, отрисовка не пишет; под webdriver без флага — ничего; NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="mirror342(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 342, gender = 'f', flag = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  if (flag) await ctx.addInitScript(() => { window.__mir342On = 1; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  /* 454: мигал (случайные числа и время зависели от нагрузки машины) — det27567 с зерном; SEED= — другое зерно */
  await require('./det27567.js').install(ctx, { seed: Number(process.env.SEED || seed) }); /* зерно страницы; дальше страница сама ставит seeded269(seed) */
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
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = 70; } return p; };
    window.__adult = (age = 36) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__kid = (age = 12) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 70, 38, 'f'), F = __person('Отец', 70, 40, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      s.background = 'high';
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    window.__child = (age = 10, g = 'f') => { const p = __person('Ребенок', 60, age, g); try { familySchoolState(); childState55(p); } catch (e) {} p.inner.trust = 60; p.inner.strain = 10; return p; };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 3; P.cohabit = false; P.inner.trust = o.trust ?? 75; P.inner.strain = o.strain ?? 10; P.inner.affection = 75; return P; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__strip = g => g && { t: g.t, x: g.x, o: g.o.map(z => ({ label: z.label, hint: z.hint, disabled: z.disabled })) };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Месяц 342 с готовым снимком: окна — по одному виду.
    window.__m342 = () => { if (typeof st342 !== 'function') return null; const st = st342(); if (st.init == null) { st.mt = null; month342(); } st.mt = null; st.last = -99; s.pending = []; if (s.director277?.g) s.director277.g.held = []; month342(); return s.pending.find(q => /342$/.test(q.type)) || null; };
    if (typeof gate276 === 'function') { window.__gate0 = gate276; gate276 = () => true; }
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без mirror342*.js' : 'код: mirror342*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const prev = order.includes('divorce341.js') ? order.lastIndexOf('divorce341.js') : order.indexOf('family340.js');
      const d = order.indexOf('mirror342-data.js'), j = order.indexOf('mirror342.js'), k = order.indexOf('forks306.js'), f90 = order.indexOf('fixes27590.js');
      check(!BASE && d === prev + 1 && j === d + 1 && j < f90 && ORD.tail(order, j, k), '0. mirror342-data.js и mirror342.js — сразу после family340/divorce341, перед fixes27590.js и forks306.js', order.slice(Math.max(0, prev - 1), j + 3));
      const w = order.indexOf('mirror342-win.js'), g = order.indexOf('gate277b.js');
      check(!BASE && w > order.indexOf('kin339-win.js') && w < g, '0. mirror342-win.js — после kin339-win.js, до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(!BASE && ['mirror342.js', 'mirror342-data.js', 'mirror342-win.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка без перевода строки');
      const cache = +((D('offline-worker.js').match(/life-offline-317\.(\d+)/) || [])[1] || 0), dv = +((INDEX0.match(/director277-data\.js\?v=317\.(\d+)/) || [])[1] || 0);
      check(!BASE && cache >= 101 && dv >= 101, '0. кэш и director277-data.js ?v — 317.101 или новее', [cache, dv]);
      const dd = D('director277-data.js');
      check(!BASE && /pendingClass277\.ask342='ordinary';pendingClass277\.board342='important';pendingClass277\.back342='answer'/.test(dd) && /freqTable277\.mirror342=\{tempo:true,quiet:true\}/.test(dd) && /personKey277=\/\^\([^\n]*?Новая секция\|/ /* 373: впереди — ключи 361 */.test(dd), '0. director277-data.js: окна, частота, записи по человеку');
      check(!BASE && /mirror342: 342/.test(D('tools/order_check.js')), '0. order_check.js: LATE.mirror342');
      const ta = D('tools/text_audit.py');
      check(!BASE && ['LIVE_DATA', 'MARKUP_FILES', 'ROLE_FILES'].every(n => new RegExp(n + " = \\{[^}]*'mirror342-data\\.js'").test(ta)), '0. mirror342-data.js — в LIVE_DATA, MARKUP_FILES и ROLE_FILES text_audit');
      const src = BASE ? '' : D('mirror342.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!BASE && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && /delete F\.mirror342/.test(src), '0. без Math.random и lookbehind; продолжение 274 снимает s.mirror342');
      check(!BASE && /mirror342/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-342.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/mirror/plan-342.md')), '0. CLAUDE.md, CHANGES-342.txt, plan-342.md');
      let audit = '';
      try { audit = require('child_process').execFileSync('python3', [path.join(ROOT, 'tools/text_audit.py')], { encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || ''); }
      check(!/mirror342-data\.js/.test(audit), '0. text_audit: в mirror342-data.js замечаний нет', audit.split('\n').filter(l => /mirror342/.test(l)));
    }

    // ---------- 1–2, 5–8. Взрослый герой ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, async () => {
        const out = {};
        const tick = () => new Promise(res => setTimeout(res, 40));
        if (typeof kidClub342 !== 'function') return { none: true };
        __adult(36);
        // --- 1. секция ---
        const k = __child(10, 'f'); k.child55.interests = ['kidsArt23', 'kidsBook23', 'kidsSport23', 'kidsBoard23'];
        const grp = ageGroups67.find(([a, b]) => k.age >= a && k.age <= b);
        const g = __cap(() => sectionGroup67(grp[0], grp[1], k.id), /^Секции · /);
        const sport = g?.o.find(o => o.label === clubsCatalog19.kidsSport23.name);
        const win = __cap(() => sport?.fn(), /^Секция · /);
        out.club = __strip(win);
        // Хочет сам — окна нет.
        const art = g?.o.find(o => o.label === clubsCatalog19.kidsArt23.name);
        out.wantWin = __cap(() => art?.fn(), /^Секция · /);
        out.wantJoined = enrolled342(k, 'kidsArt23');
        // Число на кнопке = исход: 8 месяцев подряд.
        out.trials = [];
        for (let i = 0; i < 8; i++) {
          k.child55.clubs = k.child55.clubs.filter(m => m.type === 'kidsArt23'); delete s.mirror342?.kid; s.clock.ticks++;
          k.child55.interests = ['kidsBook23', 'kidsArt23', 'kidsSport23', 'kidsBoard23'];
          const od = kidOdds342(k, 'club', { type: 'kidsSport23', alt: altClub342(k, 'kidsSport23') });
          const key = kidKey342(k, 'club', 'kidsSport23'), roll = h2752('342|kid|' + key + '|' + s.clock.ticks + '|0');
          const want = roll < od.yes ? 'yes' : roll < od.yes + od.deal ? 'deal' : 'no';
          const w = __cap(() => kidClub342(k.id, 'kidsSport23', () => { enrollChildClub61(k.id, 'kidsSport23'); }), /^Секция · /);
          const R = __rand(); w.o[0].fn(); const n = R();
          const got = enrolled342(k, 'kidsSport23') ? 'yes' : enrolled342(k, 'kidsBook23') ? 'deal' : 'no';
          out.trials.push({ want, got, n, od: [od.yes, od.deal, od.no], hint: w.o[0].hint });
        }
        // «Записать без спроса» — записан, напряжение выросло.
        k.child55.clubs = []; delete s.mirror342.kid; const st0 = k.inner.strain;
        const wf = __cap(() => kidClub342(k.id, 'kidsSport23', () => { enrollChildClub61(k.id, 'kidsSport23'); }), /^Секция · /);
        wf.o[1].fn(); out.force = { joined: enrolled342(k, 'kidsSport23'), dStrain: k.inner.strain - st0, rec: s.log[0]?.title };
        // Младше 7 — как раньше, без окна.
        const small = __child(6, 'm'); small.child55.interests = ['kidsArt23'];
        out.small = __cap(() => kidClub342(small.id, 'kidsSport23', () => {}), /^Секция · /);
        // П.4 проверки: неделя не сходится (настоящий gate276) — обида и запись только когда запись в секцию прошла.
        { const g0 = gate276; gate276 = window.__gate0; s.workHours = 80;
          const k9 = __child(9, 'm'); k9.child55.interests = ['kidsArt23', 'kidsBook23', 'kidsSport23', 'kidsBoard23'];
          const run9 = () => { enrollChildClub61(k9.id, 'kidsSport23'); };
          const btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test(b.textContent.trim()));
          /* 452: отрисовка до замера — ensureRelations выравнивает «внутреннее» нового ребёнка при первой отрисовке; без неё обида мерялась бы от несведённого числа */
          try { ensureRelations(); render(); } catch (e) {} if ($('#modal').open) closeModal();
          let st9 = k9.inner.strain, L9 = s.log.length;
          __cap(() => kidClub342(k9.id, 'kidsSport23', run9), /^Секция · /).o[1].fn(); await tick();
          const open1 = $('#modal').open && !!btn(/^Отказаться/); btn(/^Отказаться/)?.click(); if ($('#modal').open) closeModal();
          out.gate1 = { open1, enrolled: enrolled342(k9, 'kidsSport23'), dStrain: k9.inner.strain - st9, recs: s.log.length - L9 };
          st9 = k9.inner.strain;
          __cap(() => kidClub342(k9.id, 'kidsSport23', run9), /^Секция · /).o[1].fn(); await tick();
          btn(/^Взять/)?.click(); if ($('#modal').open) closeModal();
          out.gate2 = { enrolled: enrolled342(k9, 'kidsSport23'), dStrain: k9.inner.strain - st9, rec: s.log[0]?.title };
          gate276 = g0; s.workHours = 40; }
        // --- 2. школа ---
        k.school.type = 'public'; s.cash = c().cost * 6;
        const sm = __cap(() => schoolMenu(k.id), /^Школа · /);
        const priv = sm?.o.find(o => o.label === schools.private.name);
        const sw = __cap(() => priv?.fn(), /^Другая школа · /);
        out.school = __strip(sw);
        out.schoolTrials = [];
        for (let i = 0; i < 6; i++) {
          k.school.type = 'public'; delete s.mirror342.kid; s.clock.ticks++;
          const od = kidOdds342(k, 'school', { to: 'private' });
          const roll = h2752('342|kid|' + kidKey342(k, 'school', 'private') + '|' + s.clock.ticks + '|0');
          const w = __cap(() => kidSchool342(k.id, 'private', () => { k.school.type = 'private'; log('Смена школы', k.name + ': Частная школа.', 'Образование', true); }), /^Другая школа · /);
          w.o[0].fn();
          out.schoolTrials.push({ want: roll < od.yes, got: k.school.type === 'private', rec: s.log[0]?.title, text: s.log[0]?.text?.slice(0, 50) });
        }
        // --- 5. партнёр уговаривает ---
        const P = __partner();
        const z = initiatives68(); z.cooldowns = {}; z.offers = [];
        const q = { id: 'iniT1', person: P.id, kind: 'cohabit', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 };
        z.offers.push(q);
        out.cohWhy = initiativeWhy68(P, 'cohabit');
        respondInitiative68(q.id, false);
        const e = s.mirror342?.back?.[P.id + ':cohabit'];
        out.backSet = e && { at: e.at - s.clock.ticks, n: e.n };
        if (e) e.at = s.clock.ticks;
        const qb = __m342(); out.qb = qb && { type: qb.type, kind: qb.kind };
        if (qb) {
          const v = winBack342(qb); out.bopts = v && v.opts.map(o => ({ label: o.label, hint: o.hint }));
          // стоять на своём — число = исход
          const X = calmOdds342(P), calm = h2752('342|back|' + P.id + ':cohabit|' + qb.t) < X, st1 = P.inner.strain;
          v.shown(); v.opts[1].fn();
          out.firmNoDeal = winBack342({ ...qb, t: qb.t }).opts.length; // после первого окна (n=1) — без «через год»
          out.firm = { calm, dStrain: P.inner.strain - st1, rest: s.mirror342.back[P.id + ':cohabit'].rest - s.clock.ticks, rec: s.log[0]?.title };
          // уступить — как согласие: живёте вместе
          const e2 = s.mirror342.back[P.id + ':cohabit']; e2.rest = 0; e2.at = s.clock.ticks; e2.n = 0;
          const qb2 = __m342(); const v2 = qb2 && winBack342(qb2);
          if (v2) { v2.opts[0].fn(); out.yes = { cohabit: !!P.cohabit, occ: s.housing.occupant === P.id, rec: s.log.slice(0, 3).map(x => x.title) }; }
        }
        // --- 6. «Предложить ещё поговорить» ---
        out.talk = [];
        for (let i = 0; i < 14; i++) {
          const Q = __partner({ strain: 70, trust: 50 }); s.people = s.people.filter(p => p === Q || p.role !== 'Партнер');
          const zz = initiatives68(); zz.offers = []; zz.cooldowns = {};
          const qq = { id: 'iniB' + i, person: Q.id, kind: 'breakup', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 };
          zz.offers.push(qq);
          const w = __cap(() => initiativeMenu68(qq.id));
          const opt = w?.o.find(o => o.label === 'Предложить ещё поговорить');
          const res = talkRes342(Q, qq);
          opt?.fn();
          out.talk.push({ hint: opt?.hint, out: res?.out, role: Q.role, pause: Q.q27586?.stay?.how || null, rec: s.log[0]?.title });
          s.clock.ticks += 5;
        }
        { const Q = __partner({ strain: 70, trust: 50 }); s.people = s.people.filter(p => p === Q || p.role !== 'Партнер');
          const zz = initiatives68(); zz.offers = []; zz.cooldowns = {};
          const q1 = { id: 'iniA1', person: Q.id, kind: 'breakup', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 }; zz.offers.push(q1);
          const r1 = talkRes342(Q, q1); __cap(() => initiativeMenu68(q1.id)).o.find(o => o.label === 'Предложить ещё поговорить').fn();
          if (r1.out !== 'no') { const q2 = { id: 'iniA2', person: Q.id, kind: 'breakup', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 }; zz.offers.push(q2); zz.cooldowns = {};
            const r2 = talkRes342(Q, q2), h = __cap(() => initiativeMenu68(q2.id)).o.find(o => o.label === 'Предложить ещё поговорить').hint;
            out.again = { again: r2.again, hint: h, word: T27586.hint.again }; } }
        // --- 7. помощь с целью ---
        s.people = s.people.filter(p => !['Партнер', 'Бывший партнер'].includes(p.role));
        const M = __person('Мать', 80, 62, 'f'); M.privateCash = c().cost * 20; M.inner.trust = 80;
        s.cash = 0;
        const goal = setGoal296('save:m6', 'save', { what: 'm6', name: 'Запас на полгода', amt: c().cost * 3, cc: s.country, ik: 'p', p0: typeof idx294 === 'function' ? idx294(s.country, 'p') : 1, cash0: 0 });
        out.goal = !!goal;
        mirror342Cfg.help.chance = 1; mirror342Cfg.visit.chance = 0; mirror342Cfg.move.ask.chance = 0;
        const qh = __m342(); out.qh = qh && { type: qh.type, what: qh.what, n: qh.n === M.id };
        if (qh) {
          const v = winHelp342(qh); out.hopts = v && v.opts.map(o => o.label);
          const amt = giftOf342(M, goal), c0 = s.cash, m0 = M.privateCash;
          v.shown(); v.opts[0].fn();
          out.help = { amt, dCash: s.cash - c0, dMom: m0 - M.privateCash, rec: s.log[0]?.title, once: s.mirror342.help[goal.id] != null };
          const again = __m342(); out.helpAgain = again?.type || null;
          const g2 = setGoal296('save:m12', 'save', { what: 'm12', name: 'Запас на год', amt: c().cost * 6, cc: s.country, ik: 'p', p0: typeof idx294 === 'function' ? idx294(s.country, 'p') : 1, cash0: 0 });
          out.helpGap = (__m342()?.type || null); s.mirror342.helpT = s.clock.ticks - 7; out.helpAfter = (__m342()?.type || null);
          s.goals296.list = s.goals296.list.filter(x => x !== g2); s.pending = [];
        }
        // рекомендация на цель «работа»
        const Fr = __person('Друг', 80, 36, 'm'); Fr.inner.trust = 80; Fr.occupation = 'Инженер'; Fr.agency55 ??= {}; Fr.agency55.job = { title: 'Инженер' };
        s.goals296.list = []; delete s.referral;
        const gw = setGoal296('work', 'work', {}); out.gw = !!gw;
        mirror342Cfg.help.chance = 1;
        const qw = __m342(); out.qw = qw && { type: qw.type, what: qw.what };
        if (qw) { const v = winHelp342(qw); v.opts[0].fn(); out.ref = { ok: !!s.referral, id: s.referral?.id && (s.referral.id === qw.n), rec: s.log[0]?.title }; }
        mirror342Cfg.help.chance = 0;
        // цель «Чаще видеться»
        s.goals296.list = [];
        const gm = __cap(() => goalsMenu296(), new RegExp('^' + goalLines296.window + '$'));
        out.seeBtn = gm?.o.some(o => o.label === mirror342T.see.open);
        const far = __person('Друг', 70, 36, 'f'); far.city18 = cities[s.country].find(c => c !== residenceCity());
        const pick = __cap(() => seeMenu342(), /^Чаще видеться$/);
        out.seePick = pick?.o.some(o => o.label === far.name);
        setSee342(far.id);
        const sg = active296().find(x => x.key === 'see342:' + far.id);
        // поездка к человеку (travel52 с visit62) — встреча
        travel52().trips.push({ id: 'trip342', visit62: far.id, status: 'completed', country: far.country, city: far.city18 });
        travelEndMonth52(); out.seeTrip = sg?.ctx?.n; sg.ctx.n = 0;
        // живёте вместе (у родителей — мама хозяйка) — цель недоступна
        { const h0 = { ...s.housing }; Object.assign(s.housing, { mode: 'parents', occupant: M.id }); out.seeHome = why296('see342', { pid: M.id }); Object.assign(s.housing, h0); s.housing.mode = h0.mode; s.housing.occupant = h0.occupant; }
        out.seeGoal = sg && { name: name296(sg), goal: word296(sg.kind, sg.ctx, 'goal') };
        for (let i = 0; i < 4; i++) { const t = { id: 'tk' + i, kind: 'talk', targetId: far.id, state: 'active', progress: 9, duration: 1, hours: 1, label: 'Разговор' }; s.clock.tasks.push(t); finishTask(t); }
        out.seeN = sg?.ctx?.n;
        s.goals296.mt = null; goalsMonth296();
        out.seeDone = s.goals296.closed[0]?.key === 'see342:' + far.id && s.goals296.closed[0]?.status;
        far.inner.trust = 10; // дальше в гости просится другая подруга
        out.seeRec = s.log.find(x => /^Цель достигнута · Чаще видеться/.test(x.title))?.title || null;
        // --- 8. просится в гости ---
        mirror342Cfg.visit.chance = 1;
        const gst = __person('Друг', 99, 33, 'f'); gst.city18 = cities[s.country].find(c => c !== residenceCity()); gst.inner.trust = 80; gst.privateCash = c().cost * 5;
        try { delete s.mirror323?.guest; } catch (e) {}
        out.gWhy = guestWhy323(gst); out.gPay = payWhy323(gst, false);
        const qv = __m342(); out.qv = qv && { type: qv.type, me: qv.n === gst.id };
        if (qv) {
          const v = winVisit342(qv); out.vopts = v && v.opts.map(o => ({ label: o.label, hint: o.hint }));
          const c0 = s.cash; v.shown(); v.opts[0].fn();
          const t = s.clock.tasks.find(x => x.kind === 'guest323' && x.guest323 === gst.id);
          out.visit = { task: !!t, paid: Math.round(c0 - s.cash), hosp: hosp323(), rec: s.log[0]?.title };
        }
        // П.5 проверки: «Принять», а неделя не сходится — «Отказаться» в окне недели: запись «Гости подождут», без дела и денег.
        { mirror342Cfg.visit.chance = 1; s.clock.tasks = s.clock.tasks.filter(x => x.kind !== 'guest323'); s.mirror342.visit = {};
          const q5 = __m342(); const g0 = gate276; gate276 = window.__gate0; s.workHours = 80;
          if (q5) { const v = winVisit342(q5); const c0 = s.cash, L0 = s.log.length; v.opts[0].fn(); await tick();
            const b = [...document.querySelectorAll('#modal button')].find(x => /^Отказаться/.test(x.textContent.trim())); b?.click(); if ($('#modal').open) closeModal();
            out.visitBusy = { nrec: s.log.length - L0, task: s.clock.tasks.some(x => x.kind === 'guest323'), dCash: Math.round(c0 - s.cash), rec: s.log[0]?.title, text: s.log[0]?.text }; }
          gate276 = g0; s.workHours = 40; }
        // Полный путь через очередь и шлюз: окно открывается.
        mirror342Cfg.visit.chance = 1; s.clock.tasks = s.clock.tasks.filter(x => x.kind !== 'guest323'); s.mirror342.visit = {};
        const q2 = __m342();
        if (q2) { s.pending = [q2]; resolvePending(); out.full = $('#modal').open ? document.querySelector('#modal h2,#modal h3')?.textContent : null; if ($('#modal').open) closeModal(); s.pending = []; }
        // --- 9. месяц и отрисовка ---
        { const R = __rand(); s.mirror342.mt = null; month342(); out.monthRand = R(); s.pending = []; }
        render(); const sn = SNAP(); const R4 = __rand(); render(); out.readRand = R4(); out.read = SNAP() === sn;
        out.bad = __bad(); out.err = window.__err342 || null;
        return out;
      });
      if (r.error || r.none) { check(false, '1. взрослый герой: сценарий', r); }
      else {
        check(!!r.club && /^Секция · /.test(r.club.t) && /согласится — \d+% · попросит своё — \d+% · откажется — \d+%/.test(r.club.o[0].hint) && r.club.o[1].label === 'Записать без спроса', '1. окно «Секция · Имя»: «Спросить» с тремя числами и «Записать без спроса»', r.club);
        check(!r.wantWin && r.wantJoined, '1. ребёнок сам хочет эту секцию — без окна, записан', [r.wantWin, r.wantJoined]);
        check(r.trials.length === 8 && r.trials.every(x => x.want === x.got && x.n === 0) && new Set(r.trials.map(x => x.got)).size >= 2, '1. число на кнопке = исход (h2752), без Math.random', r.trials);
        check(r.force.joined && r.force.dStrain >= 3 && /^Записали без спроса · /.test(r.force.rec || ''), '1. «Записать без спроса» — записан, напряжение, запись', r.force);
        check(!r.small, '1. ребёнку до 7 лет — как раньше, без окна');
        check(r.gate1?.open1 && !r.gate1.enrolled && r.gate1.dStrain <= 0 && r.gate1.recs === 0, 'П4. «Без спроса», «Отказаться» в окне недели — ни записи в секцию, ни обиды, ни записи', r.gate1);
        check(r.gate2?.enrolled && r.gate2.dStrain >= 3 && /^Записали без спроса · /.test(r.gate2.rec || ''), 'П4. «Взять всё равно» в окне недели — записан, обида и запись после', r.gate2);
        check(!!r.school && /^Другая школа · /.test(r.school.t) && /согласится — \d+% · откажется — \d+%/.test(r.school.o[0].hint), '2. окно «Другая школа · Имя»', r.school);
        check(r.schoolTrials.every(x => x.want === x.got) && r.schoolTrials.filter(x => x.got).every(x => x.rec === 'Смена школы' && x.text.length > 10) && r.schoolTrials.filter(x => !x.got).every(x => /^Не хочет переходить · /.test(x.rec)), '2. школа: число = исход; «Смена школы» начинается с ответа ребёнка', r.schoolTrials);
        check(!r.cohWhy && r.backSet && r.backSet.at >= 3 && r.backSet.at <= 6, '5. после «Не сейчас» партнёр вернётся через 3–6 мес.', [r.cohWhy, r.backSet]);
        check(r.qb?.type === 'back342' && r.bopts?.length === 3 && /примет спокойно — \d+%/.test(r.bopts[1].hint), '5. окно back342: уступить, стоять на своём (число), через год', [r.qb, r.bopts]);
        check(r.firmNoDeal === 2, 'П1. второе окно уговоров — без «вернуться через год»: не больше двух окон на вид', r.firmNoDeal);
        check(r.firm && (r.firm.calm ? r.firm.dStrain <= 0 : r.firm.dStrain > 0) && r.firm.rest === 24 && /^Уговоры · /.test(r.firm.rec), '5. «Стоять на своём»: число = исход, два года тишины', r.firm);
        check(r.yes?.cohabit && r.yes.occ, '5. «Уступить» — то же, что согласиться: живёте вместе', r.yes);
        check(r.talk.length === 14 && r.talk.every(x => /останется — \d+% · пауза — \d+% · уйдёт — \d+%/.test(x.hint || '') && (x.out === 'no' ? x.role === 'Бывший партнер' : x.role === 'Партнер' && (x.out === 'comp' ? x.pause === 'pause' : true))) && new Set(r.talk.map(x => x.out)).size >= 2, '6. «Предложить ещё поговорить» — числа на кнопке = исход (останется / пауза / уйдёт)', r.talk);
        check(!r.again || (r.again.again ? r.again.hint.includes(r.again.word) : !r.again.hint.includes(r.again.word)), 'П7. повтор уговора раньше срока — подсказка «стоит доверия»', r.again);
        check(r.goal && r.qh?.type === 'help342' && r.qh.what === 'save' && r.qh.n, '7. цель «накопить»: мама предлагает помочь (окно help342)', [r.goal, r.qh]);
        check(r.help && r.help.amt > 0 && Math.round(r.help.dCash) === Math.round(r.help.amt) && Math.round(r.help.dMom) === Math.round(r.help.amt) && /^Помощь с целью · /.test(r.help.rec) && r.help.once && r.helpAgain !== 'help342', '7. «Принять» — деньги мамы на счёт, одно предложение на цель', [r.help, r.helpAgain]);
        check(r.helpGap !== 'help342' && r.helpAfter === 'help342', 'П7. help.gap: второе предложение помощи — не раньше чем через 6 мес.', [r.helpGap, r.helpAfter]);
        check(r.gw && r.qw?.what === 'work' && r.ref?.ok && r.ref.id, '7. цель «работа»: близкий передаёт резюме (s.referral)', [r.gw, r.qw, r.ref]);
        check(r.seeBtn && r.seePick && r.seeGoal && /^Чаще видеться · /.test(r.seeGoal.name) && /0 из 4/.test(r.seeGoal.goal), '7. цель «Чаще видеться · Имя»: кнопка в «Цели», выбор человека', [r.seeBtn, r.seePick, r.seeGoal]);
        check(r.seeTrip === 1, 'П6. поездка в гости к человеку (travel52) засчитывается в «Чаще видеться»', r.seeTrip);
        check(r.seeHome === 'Вы и так живёте вместе', 'П6. с тем, с кем живёте (у родителей), цель недоступна', r.seeHome);
        check(r.seeN === 4 && r.seeDone === 'done' && !!r.seeRec, '7. разговоры считаются, цель достигнута', [r.seeN, r.seeDone, r.seeRec]);
        check(!r.gWhy && !r.gPay && r.qv?.type === 'visit342' && r.qv.me, '8. подруга издалека просится в гости (проверка guestWhy323)', [r.gWhy, r.gPay, r.qv]);
        check(r.visit?.task && r.visit.paid === Math.round(r.visit.hosp) && /^В гости приедет · /.test(r.visit.rec), '8. «Принять» — дело guest323, угощение сразу', r.visit);
        check(r.visitBusy && !r.visitBusy.task && r.visitBusy.dCash === 0 && /^Гости подождут · /.test(r.visitBusy.rec || '') && /расписаны/.test(r.visitBusy.text || ''), 'П5. «Отказаться» в окне недели — «Гости подождут», без дела и денег', r.visitBusy);
        check(/хочет приехать в гости/.test(r.full || ''), '8. окно открывается через очередь и шлюз', r.full);
        check(r.monthRand === 0, '9. месяц 342 не тратит Math.random', r.monthRand);
        check(r.read && r.readRand === 0, '9. отрисовка не пишет и не тратит Math.random', [r.read, r.readRand]);
        check(!r.bad.length && !r.err, '9. NaN нет, ошибок 342 нет (взрослый)', [r.bad, r.err]);
      }
      check(!errors.length, '9. ошибок страницы нет (взрослый)', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3–4. Герой-ребёнок ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3421 });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof heroAsk342 !== 'function') return { none: true };
        const { M } = __kid(13);
        // --- 3. просьба героя о переводе ---
        s.school.type = 'public'; s.school.grades = 75;
        const sm = __cap(() => schoolMenu('self'), /^Школа · /);
        const priv = sm?.o.find(o => o.label === schools.private.name);
        out.priv = priv && { hint: priv.hint, disabled: priv.disabled };
        out.trials = [];
        for (let i = 0; i < 8; i++) {
          s.school.type = 'public'; delete s.mirror342?.hero; s.clock.ticks++;
          const P = heroParent342(), X = askOdds342(P, 'private'), want = h2752('342|hero|private|' + s.clock.ticks + '|0') < X;
          const g = __cap(() => schoolMenu('self'), /^Школа · /), o = g.o.find(z => z.label === schools.private.name);
          const R = __rand(); __cap(() => o.fn()); const n = R();
          out.trials.push({ want, got: s.school.type === 'private', n, rec: s.log[0]?.title });
        }
        // отказ — повтор не раньше чем через полгода
        s.school.type = 'public'; st342().hero = { private: { n: 1, until: s.clock.ticks + 6 } };
        const g2 = __cap(() => schoolMenu('self'), /^Школа · /);
        out.retry = g2?.o.find(o => o.label === schools.private.name);
        out.retry = out.retry && { disabled: out.retry.disabled, why: out.retry.why };
        // --- 4. интернат по решению родителя ---
        s.school.type = 'public'; s.school.grades = 40; s.mirror342.hero = {};
        const pt0 = parentType289; parentType289 = () => 'strict';
        mirror342Cfg.board.chance = 1; mirror342Cfg.move.ask.chance = 0; mirror342Cfg.visit.chance = 0; mirror342Cfg.help.chance = 0;
        const qb = __m342(); out.qb = qb && { type: qb.type, me: qb.n === M.id };
        if (qb) {
          const v = winBoard342(qb); out.bopts = v && v.opts.map(o => ({ label: o.label, hint: o.hint }));
          out.btrials = [];
          for (let i = 0; i < 6; i++) {
            s.school.type = 'public'; s.clock.ticks++;
            const z = { ...qb, t: s.clock.ticks }, vv = winBoard342(z); if (!vv) break;
            const give = give342(M), want = h2752('342|board|no|' + z.t) < give;
            vv.opts[1].fn(); out.btrials.push({ want, stay: s.school.type === 'public' });
            if (vv.opts[2]) {
              s.school.type = 'public'; s.clock.ticks++;
              const z2 = { ...qb, t: s.clock.ticks }, v2 = winBoard342(z2);
              const d = deal342(M), wd = h2752('342|board|deal|' + z2.t) < d;
              v2.opts[2].fn(); out.btrials.push({ deal: true, want: wd, priv: s.school.type === 'private', board: s.school.type === 'boarding' });
            }
          }
          s.school.type = 'public'; const v0 = winBoard342({ ...qb, t: ++s.clock.ticks }); v0.opts[0].fn(); out.go = { type: s.school.type, rec: s.log[0]?.title };
        }
        parentType289 = pt0;
        // из интерната — просьба вернуться: причина «home» поднимает согласие
        s.school.type = 'boarding'; s.background = 'high';
        out.homeOdds = [askOdds342(heroParent342(), 'public'), whyMove342(s, 'public')];
        // --- 9 ---
        { const R = __rand(); s.mirror342.mt = null; month342(); out.monthRand = R(); s.pending = []; }
        render(); const sn = SNAP(); const R4 = __rand(); render(); out.readRand = R4(); out.read = SNAP() === sn;
        out.bad = __bad(); out.err = window.__err342 || null;
        return out;
      });
      if (r.error || r.none) check(false, '3. герой-ребёнок: сценарий', r);
      else {
        check(r.priv && !r.priv.disabled && /^попросить · Мама согласится — \d+%$/.test(r.priv.hint), '3. «Школа · …» героя-ребёнка: просьба к родителю с числом', r.priv);
        check(r.trials.every(x => x.want === x.got && x.n === 0) && r.trials.filter(x => !x.got).every(x => x.rec === 'Перевода не будет') && r.trials.filter(x => x.got).every(x => x.rec === 'Смена школы'), '3. ответ родителя: число = исход, без Math.random', r.trials);
        check(r.retry?.disabled && /снова — с /i.test(r.retry.why || ''), '3. после отказа — снова не раньше полугода', r.retry);
        check(r.qb?.type === 'board342' && r.qb.me && r.bopts?.length === 3 && /уступит — около \d+%/.test(r.bopts[1].hint) && /согласится — около \d+%/.test(r.bopts[2].hint), '4. окно board342: поехать, не поеду (число), частная вместо интерната (число)', [r.qb, r.bopts]);
        check((r.btrials || []).length >= 4 && r.btrials.every(x => x.deal ? (x.want ? x.priv : x.board) : x.want === x.stay), '4. интернат: число на кнопке = исход', r.btrials);
        check(r.go?.type === 'boarding' && r.go.rec === 'Смена школы', '4. «Поехать» — интернат, запись', r.go);
        check(r.homeOdds[1] === 'home', '3. из интерната домой — причина «home»', r.homeOdds);
        check(r.monthRand === 0 && r.read && r.readRand === 0, '9. месяц и отрисовка не тратят Math.random, отрисовка не пишет (ребёнок)', [r.monthRand, r.read, r.readRand]);
        check(!r.bad.length && !r.err, '9. NaN нет (ребёнок)', [r.bad, r.err]);
      }
      check(!errors.length, '9. ошибок страницы нет (ребёнок)', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Ребёнок героя просит перевести; 9. webdriver без флага ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', seed: 3422 });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof winAsk342 !== 'function') return { none: true };
        __adult(42);
        const k = __child(12, 'm'); k.school.type = 'boarding'; s.cash = c().cost * 6;
        mirror342Cfg.move.ask.chance = 1; mirror342Cfg.visit.chance = 0; mirror342Cfg.help.chance = 0;
        st342(); s.mirror342.sch[k.id] = { type: 'boarding', t: s.clock.ticks - 7 };
        const q = __m342(); out.q = q && { type: q.type, to: q.to, why: q.why, me: q.n === k.id };
        if (q) {
          const v = winAsk342(q); out.opts = v && v.opts.map(o => ({ label: o.label, hint: o.hint, disabled: !!o.disabled })); out.text = v?.text;
          s.pending = [q]; openWin342(q); if ($('#modal').open) closeModal(); openWin342(q); if ($('#modal').open) closeModal();
          out.n1 = s.mirror342.ask[k.id]?.n; s.pending = [];
          const g0 = k.school.grades; v.opts[0].fn();
          out.go = { type: k.school.type, dg: Math.round(k.school.grades - g0), rec: s.log[0]?.title };
          const again = __m342(); out.again = again?.type || null;
        }
        // Без флага под webdriver — ничего.
        window.__mir342On = 0; s.mirror342.mt = null; s.mirror342.ask = {}; k.school.type = 'boarding'; s.mirror342.sch[k.id] = { type: 'boarding', t: s.clock.ticks - 9 };
        s.pending = []; month342(); out.off = s.pending.length;
        const g = __cap(() => schoolMenu(k.id), /^Школа · /), pub = g?.o.find(o => o.label === schools.public.name);
        out.offWin = __cap(() => pub?.fn(), /^Другая школа · /);
        out.offType = k.school.type;
        window.__mir342On = 1;
        out.bad = __bad(); out.err = window.__err342 || null;
        return out;
      });
      if (r.error || r.none) check(false, '3. ребёнок героя: сценарий', r);
      else {
        check(r.q?.type === 'ask342' && r.q.to === 'public' && r.q.why === 'home' && r.q.me, '3. ребёнок в интернате просит домой (окно ask342)', r.q);
        check(r.opts?.length === 3 && /^Перевести · /.test(r.opts[0].label) && r.opts[1].label === 'Поговорить со школой' && r.opts[2].label === 'Отказать' && /Заберите меня домой/.test(r.text || ''), '3. три ответа героя-родителя', [r.opts, r.text]);
        check(r.n1 === 1, 'П7. лимит — при первом показе: окно, открытое дважды, тратит одну попытку', r.n1);
        check(r.go?.type === 'public' && r.go.dg === -3 && r.go.rec === 'Смена школы' && r.again !== 'ask342', '3. «Перевести» — новая школа, оценки −3, одна просьба', [r.go, r.again]);
        check(r.off === 0 && !r.offWin && r.offType === 'public', '9. под webdriver без __mir342On — прежнее поведение', [r.off, r.offWin, r.offType]);
        check(!r.bad.length && !r.err, '9. NaN нет', [r.bad, r.err]);
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 10. Пять лет хода времени с новым: окна приходят, ошибок и NaN нет ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3423 });
      const r = await ev(pg, () => {
        if (typeof month342 !== 'function') return { none: true };
        __adult(40);
        const k = __child(11, 'm'); k.school.type = 'boarding';
        const P = __partner(); const M = __person('Мать', 80, 66, 'f'); M.privateCash = c().cost * 30;
        const far = __person('Друг', 90, 40, 'f'); far.city18 = cities[s.country].find(c => c !== residenceCity()); far.privateCash = c().cost * 5;
        setGoal296('save:m6', 'save', { what: 'm6', name: 'Запас на полгода', amt: c().cost * 3, cc: s.country, ik: 'p', p0: typeof idx294 === 'function' ? idx294(s.country, 'p') : 1, cash0: 0 });
        for (const k2 of ['help', 'visit']) mirror342Cfg[k2].chance = .5; mirror342Cfg.move.ask.chance = .5;
        const seen = {}, errs = [];
        for (let i = 0; i < 60 && !s.dead; i++) {
          try {
            if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.illness = null;
            advanceMonth();
            for (let j = 0; j < 4 && s.pending.length; j++) {
              const q = s.pending[0];
              if (/342$/.test(q.type)) { seen[q.type] = (seen[q.type] || 0) + 1; resolvePending(); if ($('#modal').open) { const b = [...document.querySelectorAll('#modal button')].filter(x => !x.disabled); if (b.length) b[i % b.length].click(); } }
              else s.pending.shift();
              if ($('#modal').open) closeModal();
            }
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
          } catch (e) { errs.push(String(e && e.message || e)); }
        }
        return { seen, errs: errs.slice(0, 3), bad: __bad(), err: window.__err342 || null, recs: s.log.filter(e => /^(Просьба о переводе|Помощь с целью|В гости приедет|Гости подождут) · /.test(e.title)).length };
      });
      if (r.error || r.none) check(false, '10. пять лет: сценарий', r);
      else {
        check(Object.keys(r.seen).length >= 2 && r.recs >= 1, '10. за пять лет окна 342 приходят и пишут записи', [r.seen, r.recs]);
        check(!r.errs.length && !r.bad.length && !r.err, '10. ошибок и NaN нет', [r.errs, r.bad, r.err]);
      }
      check(!errors.length, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
