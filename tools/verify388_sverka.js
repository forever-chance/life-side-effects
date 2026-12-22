// Проверки сборки 388 «Сверка №24» (fixes388-data.js, fixes388.js и точечные правки 382, 292, 378, 341, 294, 275.63,
// friends247, данных ОАЭ).
//   node tools/verify388_sverka.js            — с индексом цен 294
//   INF=off node tools/verify388_sverka.js    — без индекса
//   BASE=1 — index.html без fixes388*.js и правленые файлы игры из origin/main: проверки сборки падают.
// ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн, кэш 317.159, ?v=, CLAUDE.md, CHANGES-388.txt, text_audit, без lookbehind и верхних let/var.
//  1. 382: решения героя — не «прямые» для режиссёра (time277 > 0); запись «Вы решили сами» не в годовом пределе и без
//     «Решение закрыто…»; неоплаченный счёт и кража — обязательные записи.
//  2. 382: принятое место без выхода — 'expired' после срока 275.75 (поиск 299 снова идёт), «одной новой работы» и
//     «место на учёбе уже есть» — только по живым; срок выхода — at+11.
//  3. 382: «Конкурирующий оффер» каталога (E0020) герой сам не решает.  4. «Итоги года» не цитируют «Вы решили сами».
//  5. 382: день рождения своего ребёнка — праздник по деньгам («немного» — скромный, нет денег — «Не отмечать»).
//  6. 382: одна запись на цепочку работы.  7. Без «Решение закрыто…».  8. Подпись без хвоста цены.
//  9. 382: причины к месту (метка по направлению, прибавку домосед не отклоняет, «одной новой работы» — правда).
// 10. 382: просьба ребёнка о секции в обеспеченной семье на «немного» — «да» скромным вариантом; отложить — раз.
// 11. 382: брак на «немного» — помолвка 359 сразу росписью вдвоём, запись о помолвке правдивая.
// 12. «Самостоятельность»: «. Развилки без ответа…», без повтора «В этом году сами решили».
// 13. ОАЭ: «местная семья» — эмиратская; «случайная» — около четверти эмиратцы, остальные — дети приезжих (имя по
//     происхождению, гражданство их страны, язык — английский/арабский); «меньшинство» и «давно получили» скрыты;
//     «родители из разных стран» — эмиратское гражданство, второе — регистрацией; имена детей приезжих — по происхождению.
// 14. ОАЭ: пенсия — только гражданам.  15. «Налог 0%» не пишется.  16. Транслитерация ae: Мухаммад, Аль-, Зайед.
// 18. Билет гастролёра 292 — проверка той же суммой, что спишут.  21. friends247 — пункт держит время списком stop27563.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// BASE: без fixes388*.js, правленые файлы игры — из origin/main.
const CHANGED = ['char382.js', 'char382-data.js', 'director277-data.js', 'concerts292.js', 'invest378.js', 'inflation294.js', 'fixes27563.js', 'divorce341.js', 'divorce341-data.js', 'friends247.js', 'names271-data.js', 'expansion95.js', 'fixes387-data.js', 'districts288-data.js'];
const OLD = {};
if (BASE) for (const f of CHANGED) { try { OLD[f] = cp.execSync('git show origin/main:' + f, { cwd: ROOT, maxBuffer: 64e6 }); } catch (e) {} }
const INDEX = BASE ? INDEX0.replace(/<script src="fixes388(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const FL = ['__fam340On', '__money344On', '__circ347On', '__vol348On', '__bday361On', '__wed359On', '__mir342On', '__kin339On', '__elder338On', '__step363On', '__move377On', '__char382On', '__fix388On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 388, gender = 'f', lvl = 'some', age = '18', origin = 'local' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([lvl, fl]) => { window.__auto325Def = 'some'; if (lvl) window.__auto325Lvl = lvl; for (const k of fl) window[k] = 1; }, [lvl, FL]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (BASE && OLD[rel]) return r.fulfill({ status: 200, body: OLD[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age, origin]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', origin);
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { for (let i = 0; i < 4 && $('#modal').open; i++) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__P = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = s.country; P.city18 = residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = !!o.cohabit;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает'; P.orientation = 'hetero'; s.orientation = 'hetero';
      return P;
    };
    window.__opt = (i, label, hint = '') => ({ i, label, hint, dis: false });
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, gender, age, origin]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes388*.js, файлы из origin/main' : 'код: 388') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes388-data.js'), j = order.indexOf('fixes388.js'), nk = order.indexOf('nk390.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > nk && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. fixes388-data.js и fixes388.js — после nk390.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['fixes388.js', 'fixes388-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(159|1[6-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')) && /director277-data\.js\?v=317\.(159|1[6-9]\d|[2-9]\d\d)/.test(INDEX0), '0. кэш 317.159, director277-data.js ?v=317.159');
      const stale = ['char382.js', 'char382-data.js', 'concerts292.js', 'invest378.js', 'inflation294.js', 'fixes27563.js', 'divorce341.js', 'friends247.js', 'names271-data.js', 'fixes387-data.js', 'districts288-data.js'].filter(f => !new RegExp('src="' + f.replace('.', '\\.') + '\\?v=(388|39\\d|[4-9]\\d\\d)(\\.\\d+)?"').test(INDEX0)) /* 400: или новее — файлы правят и следующие сборки */;
      check(BASE || !stale.length, '0. ?v=388 у правленых файлов', stale);
      check(BASE || /LIVE_DATA = \{[^}]*'fixes388-data\.js'/.test(D('tools/text_audit.py')), '0. fixes388-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : D('fixes388.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes388-data.js')) && !/\(\?<[!=]/.test(D('char382.js')), '0. без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /388 «Сверка №24»/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-388.txt')) && /verify388_sverka/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md (388 наверху), CHANGES-388.txt, release-suite');
      // 30 (п. 10). names271-data.js — ровно то, что собирает tools/names271_build.py (источники, а не правка руками).
      if (!BASE) {
        const nf = path.join(ROOT, 'names271-data.js'), was = fs.readFileSync(nf);
        let same = false; try { cp.execSync('python3 tools/names271_build.py', { cwd: ROOT, stdio: 'ignore' }); same = Buffer.compare(fs.readFileSync(nf), was) === 0; } catch (e) { same = false; } finally { fs.writeFileSync(nf, was); }
        check(same, '30. names271-data.js совпадает с пересборкой names271_build.py');
      }
      let ta = ''; try { ta = cp.execSync('python3 tools/text_audit.py', { cwd: ROOT, encoding: 'utf8' }); } catch (e) { ta = String(e.stdout || e); }
      check(BASE || !/fixes388/.test(ta), '0. text_audit: fixes388 без замечаний', ta.split('\n').filter(l => /fixes388/.test(l)).join(' | '));
    }

    // ---------- 382 ----------
    if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 22, 23, 24, 27, 28, 29].some(want)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3881 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(32, { cashK: 30 });
        window.__char382On = 0;
        // 1а. Решение героя идёт с time277 > 0 (не «клик»): ловим decide382.
        try {
          const P = __P({ trust: 92, strain: 3 });
          const d0 = decide382; let seen = null; decide382 = function (...a) { seen = time277; return d0.apply(this, a); };
          let q = null; try { q = offerInitiative68(P, 'cohabit'); } catch (e) {}
          if (q) {
            const rec = decisionRecord24({ kind: 'initiative68', id: q.id }); if (rec) rec.expires = s.clock.ticks + 1;
            window.__char382On = 1; __month(); window.__char382On = 0;
          }
          decide382 = d0;
          out.t277 = seen; out.q = !!q;
        } catch (e) { out.e1 = String(e); }
        // 1б. Запись «Вы решили сами» — прямая, без места в годовом пределе и без ссылки на пункт.
        try {
          const y = year277(); y.n = 5; const n0 = y.n;
          write382('Вы решили сами · Тест', 'Текст.', 'Решение');
          out.wTitle = s.log[0].title; out.wN = y.n === n0; out.wDec = !!s.log[0].decision24;
          out.wBtn = eventButtons23({ title: 'Вы решили сами · Тест', decision24: { kind: 'job', id: 'нет-такого' } });
        } catch (e) { out.e1b = String(e); }
        out.must = ['Часть обязательного счёта не оплачена', 'Украли телефон', 'Кража из жилья'].map(t => recordClass277(t, 'Деньги', false, [], null));
        // 2. Принятое место без выхода.
        try {
          const x = path16(), t = s.clock.ticks;
          const v = { ...(x.vacancies?.[0] || {}), id: 'v388', title: 'Тестовая', country: s.country, city: residenceCity(), salary: c().wage, format: 'office' };
          x.jobApplications.push({ id: 'ja388', status: 'accepted', expires: t - 13, vacancy: v });
          x.applications.push({ id: 'sa388', status: 'accepted', expires: t - 13, program: (x.applications[0]?.program) || null });
          out.dueLife = due382({ ref: { kind: 'job', id: 'ja388' }, q: x.jobApplications.at(-1) }, K382.jobStart) - (t - 13);
          out.actBefore = decisionActive24({ kind: 'job', id: 'ja388' });
          out.bgBlockBefore = x.jobApplications.some(a => ['offered', 'accepted'].includes(a.status));
          __month();
          out.jaSt = x.jobApplications.find(a => a.id === 'ja388')?.status; out.saSt = x.applications.find(a => a.id === 'sa388')?.status;
          out.lapseLbl = status16[out.jaSt]; out.lapseRec = s.log.find(e => /^Место не дождалось/.test(e.title))?.title || '';
          out.bgBlockAfter = x.jobApplications.some(a => ['offered', 'accepted'].includes(a.status));
          // «Одной новой работы» — только по живой принятой.
          x.jobApplications.push({ id: 'ja388b', status: 'accepted', expires: s.clock.ticks + 3, vacancy: v });
          const K = K382.jobOffer, it = { ref: { kind: 'job', id: 'jo388' }, q: { id: 'jo388', status: 'offered', vacancy: v } };
          const cs0 = canStart382; canStart382 = () => true;
          out.takenLive = factors382(K, it).some(f => f.w === 'x.taken');
          x.jobApplications.find(a => a.id === 'ja388b').expires = s.clock.ticks - 14;
          out.takenDead = factors382(K, it).some(f => f.w === 'x.taken');
          s.char382 = s.char382 || { v: 382, h: [] }; s.char382.jt = s.clock.ticks; const keepJob = s.job; s.job = null;
          out.takenJt = factors382(K, it).some(f => f.w === 'x.taken'); s.job = keepJob; delete s.char382.jt; canStart382 = cs0;
        } catch (e) { out.e2 = String(e.stack || e).slice(0, 300); }
        // 3. E0020.
        out.k0020 = kindOf382({ ref: { kind: 'catalog245', id: 'c1' }, q: { event: 'E0020', status: 'offered' } });
        out.k0021 = !!kindOf382({ ref: { kind: 'catalog245', id: 'c2' }, q: { event: 'E0091', status: 'offered' } });
        // 4. «Итоги года».
        const i4 = yearPhrases277.findIndex(([re]) => re.test('Вы решили сами · Мама: нужна помощь в быту'));
        try { out.yp = i4 >= 0 ? String(yearPhrases277[i4][1]({ 0: '' }, {})) : 'нет'; } catch (e) { out.yp = 'ошибка правила'; }
        // 5. День рождения ребёнка: «немного», деньги есть — праздник, денег нет — «Не отмечать».
        try {
          const kid = person('Ребенок', 6, 'f', s.country); kid.role = 'Ребенок'; s.people.push(kid);
          const E = c().cost / 12, m = v => money(v);
          const opts = [__opt(0, 'Праздник дома · ' + m(E * .2)), __opt(1, 'Тихо, в семье · ' + m(E * .05)), __opt(2, 'Только подарок · ' + m(E * .08)), __opt(3, 'Не отмечать')];
          const it = { ref: { kind: 'b361', id: 'k|' + kid.id + '|2040' }, q: { person: kid.id } };
          s.cash = E * 30; out.bdRich = pick382(K382.birthday, it, opts)?.label;
          s.cash = E * .5; out.bdPoor = pick382(K382.birthday, it, opts)?.label;
          s.cash = c().cost * 30;
        } catch (e) { out.e5 = String(e); }
        // 6. Одна запись на цепочку работы.
        try {
          const L0 = s.log.length, st = st382();
          const q = { id: 'jo388c', status: 'offered', vacancy: { title: 'Повар' } };
          record382(K382.interview, { ref: { kind: 'job', id: 'jo388c' }, q, title: 'Повар' }, { p: { label: 'Пройти собеседование · 2 ч', grp: 'yes', why: 'yes' }, title: 'Повар' });
          record382(K382.jobOffer, { ref: { kind: 'job', id: 'jo388c' }, q, title: 'Повар' }, { p: { label: 'Принять оффер', grp: 'yes', why: 'c.idle' }, title: 'Повар' });
          const mid = s.log.length - L0;
          record382(K382.jobStart, { ref: { kind: 'job', id: 'jo388c' }, q: { ...q, status: 'accepted' }, title: 'Повар' }, { p: { label: 'Выйти на работу', grp: 'yes', why: 'yes' }, title: 'Повар' });
          flushChain382();
          out.chain = { mid, n: s.log.length - L0, text: s.log[0].text, chainLeft: !!st.chain };
          // оффер «да» без выхода в этом ходе — запись об оффере в конце хода
          record382(K382.jobOffer, { ref: { kind: 'job', id: 'jo388d' }, q: { id: 'jo388d', vacancy: { title: 'Курьер' } }, title: 'Курьер' }, { p: { label: 'Принять оффер', grp: 'yes', why: 'c.idle' }, title: 'Курьер' });
          const L1 = s.log.length; flushChain382(); out.flush = s.log.length - L1 === 1 && /Курьер/.test(s.log[0].title);
        } catch (e) { out.e6 = String(e.stack || e).slice(0, 300); }
        // 22 (п. 1). Тихая развилка: записи варианта — как итог решения (ownContext277 'decide382'); трата без записи — запись.
        try {
          out.own = ownContext277.includes('decide382');
          let inCtx = null; own382(K382.catalog, () => { inCtx = ctx277.includes('decide382') && recordClass277('Проверка 388', 'Тест', false, ctx277.slice(), null); });
          out.ownCls = inCtx; out.ownOut = ctx277.includes('decide382');
          const it = { ref: { kind: 'catalog245', id: 'q388' }, q: { event: 'E0091' }, title: 'Друг зовёт в совместный проект' };
          const L0 = s.log.length;
          record382(K382.catalog, it, { p: { label: 'Помочь', grp: 'yes', why: 'yes' }, title: it.title, tr: { logged: false, spent: 0, hours: 4 } });
          out.q1 = s.log.length - L0; out.q1t = s.log[0].text;
          const L1 = s.log.length;
          record382(K382.incident, { ref: { kind: 'incident56', id: 'i388' }, q: {}, title: 'Ушиб' }, { p: { label: 'Организовать осмотр · 1 200 ₽', grp: 'yes', why: 'yes' }, title: 'Ушиб', tr: { logged: false, spent: 1200, hours: 0 } });
          out.q2 = s.log.length - L1; out.q2t = s.log[0].text;
          const L2 = s.log.length;
          record382(K382.catalog, it, { p: { label: 'Помочь', grp: 'yes', why: 'yes' }, title: it.title, tr: { logged: true, spent: 500, hours: 2 } });
          record382(K382.catalog, it, { p: { label: 'Отказаться', grp: 'no', why: 'no' }, title: it.title, tr: { logged: false, spent: 0, hours: 0 } });
          out.q3 = s.log.length - L2;
          const z = snap382(); s.cash -= 300; task16('custom', 'Проба', 2, {}, 3); const d = delta382(z); s.clock.tasks.pop(); s.cash += 300;
          out.delta = d;
        } catch (e) { out.e22 = String(e.stack || e).slice(0, 300); }
        // 23 (п. 3). Строки подсказки — через перенос: «январь 2044» и «100 000 ₽» не склеиваются.
        try {
          const cur = c().currency;
          out.c1 = cost382('Праздник', 'январь 2044\n100 000 ' + cur).one; out.c2 = cost382('Праздник · 12 500 ' + cur, '').one;
          show('Проба 388', '', [{ label: 'Вариант', hint: 'январь 2044', fn: () => {} }]);
          const b = document.querySelector('#modal button[onclick^="choose("]');
          if (b) { b.querySelectorAll('small').forEach(n => n.remove()); const a = document.createElement('small'); a.textContent = 'январь 2044'; const c2 = document.createElement('small'); c2.textContent = '100 000 ' + cur; b.append(a, c2); }
          const o = domOpts382()[0]; out.hint = o?.hint; out.c3 = o ? cost382(o.label, o.hint).one : null; __close();
        } catch (e) { out.e23 = String(e.stack || e).slice(0, 300); }
        // 24 (п. 4). Скромный выбор — только праздник своего ребёнка.
        try { out.mod = [modestOn382(K382.birthday, { ref: { kind: 'b361', id: 'k|p1|2040' } }), modestOn382(K382.birthday, { ref: { kind: 'w359', id: 'pb|2040' } }), modestOn382(K382.birthday, { ref: { kind: 'b361', id: 'c|p2|2040' } })]; } catch (e) { out.e24 = String(e); }
        // 27 (п. 6). «Вы решили сами» — не в годовом списке записей.
        try { const y = year277(); const l0 = y.list.length; write382('Вы решили сами · Список', 'Текст.', 'Решение'); out.ylist = y.list.length === l0; } catch (e) { out.e27 = String(e); }
        // 28 (п. 8). Учёба за границей без 345: пока оформляется разрешение — место держат.
        try {
          const x = path16(), t = s.clock.ticks;
          x.applications.push({ id: 'sa388g', status: 'accepted', expires: t - 13, program: null });
          x.permitApplications.push({ id: 'pp388', kind: 'study', source: 'sa388g', status: 'submitted', country: s.country });
          out.goingKeep = going388(x, x.applications.at(-1));
          expireAccepted388(); out.goingSt = x.applications.find(a => a.id === 'sa388g').status;
          x.permitApplications.find(a => a.id === 'pp388').status = 'rejected';
          expireAccepted388(); out.goingSt2 = x.applications.find(a => a.id === 'sa388g').status;
        } catch (e) { out.e28 = String(e.stack || e).slice(0, 300); }
        // 29 (п. 9). Ход прервало окно между «да» на оффер и выходом — запись одна.
        try {
          const L0 = s.log.length, st = st382();
          const q = { id: 'jo388e', vacancy: { title: 'Пекарь' } };
          record382(K382.jobOffer, { ref: { kind: 'job', id: 'jo388e' }, q, title: 'Пекарь' }, { p: { label: 'Принять оффер', grp: 'yes', why: 'c.idle' }, title: 'Пекарь' });
          s.pending = [{ type: 'проба388' }]; window.__char382On = 1; try { step382(); } finally { window.__char382On = 0; } out.cutKeep = !!st.chain && s.log.length === L0; s.pending = [];
          record382(K382.jobStart, { ref: { kind: 'job', id: 'jo388e' }, q: { ...q, status: 'accepted' }, title: 'Пекарь' }, { p: { label: 'Выйти на работу', grp: 'yes', why: 'yes' }, title: 'Пекарь' });
          flushChain382();
          out.cutN = s.log.length - L0; out.cutT = s.log[0].text;
          // «да» на собеседование, а запись об отказе после него не прошла — запись «Вы решили сами» с итогом
          const x = path16(), L1 = s.log.length;
          x.jobApplications.push({ id: 'ji388', status: 'interviewing', vacancy: { title: 'Сварщик' } });
          record382(K382.interview, { ref: { kind: 'job', id: 'ji388' }, q: { id: 'ji388', vacancy: { title: 'Сварщик' } }, title: 'Сварщик' }, { p: { label: 'Пройти собеседование', grp: 'yes', why: 'yes' }, title: 'Сварщик' });
          ivMonth382(); out.iv0 = s.log.length - L1;
          x.jobApplications.find(a => a.id === 'ji388').status = 'rejected'; ivMonth382();
          out.iv1 = s.log.length - L1; out.ivT = s.log[0].text;
        } catch (e) { out.e29 = String(e.stack || e).slice(0, 300); }
        // 8. Подпись без хвоста.
        try { out.clean = [clean382('Нанять помощника · 98 €/мес.'), clean382('Остаться на связи · Нина'), clean382('Помогать самой · 6 ч/нед.')]; } catch (e) { out.clean = null; }
        try {
          const L0 = s.log.length; const P = __P();
          const q = { id: 'el388', person: P.id };
          record382(K382.elder, { ref: { kind: 'elder58', id: 'el388' }, q, title: 'Мама: нужна помощь в быту' }, { p: { label: 'Нанять помощника · 98 €/мес.', grp: 'yes', why: 't.care' }, title: 'Мама: нужна помощь в быту' });
          out.elderText = s.log.length > L0 ? s.log[0].text : '';
        } catch (e) { out.e8 = String(e); }
        // 9. Причины: метка по направлению, прибавку домосед не отклоняет.
        try {
          const P = __P(); const it = { ref: { kind: 'social49', id: 'x' }, q: { person: P.id } };
          P.bond = 45; const f45 = factors382(K382.social, it).filter(f => f.tag === 'social');
          P.bond = 55; const f55 = factors382(K382.social, it).filter(f => f.tag === 'social');
          out.dir = { b45: f45.map(f => [f.mul > 1, f.w]), b55: f55.map(f => [f.mul > 1, f.w]) };
          s.character43 = { ids: ['trait-45', 'trait-12', 'trait-02'] }; s.values2772 = ['stability'];
          const itS = { ref: { kind: 'career', id: 'c388' }, q: { id: 'c388', kind: 'salary', salary: (s.job?.salary || 1000) * 1.05 } };
          out.salary = pick382(K382.career, itS, [__opt(0, 'Принять'), __opt(1, 'Отклонить')])?.label;
          const itP = { ref: { kind: 'career', id: 'c389' }, q: { id: 'c389', kind: 'promotion', salary: (s.job?.salary || 1000) * 1.05 } };
          out.promoHome = pick382(K382.career, itP, [__opt(0, 'Принять'), __opt(1, 'Отклонить')])?.label;
          s.character43.ids = [];
        } catch (e) { out.e9 = String(e); }
        // 10. Просьба ребёнка о секции: «немного», деньги есть — «да»; нет — «отложить»; отложить — один раз.
        try {
          const kid = person('Ребенок', 9, 'm', s.country); kid.role = 'Ребенок'; s.people.push(kid);
          const E = c().cost / 12, m = v => money(v);
          const opts = [__opt(0, 'Разрешить и организовать · ' + m(E * .04) + '/мес.'), __opt(1, 'Обсудить и отложить решение'), __opt(2, 'Отказать')];
          const it = { ref: { kind: 'child55', id: 'r388' }, q: { id: 'r388', kind: 'club', person: kid.id } };
          s.cash = E * 40; out.clubRich = pick382(K382.kid, it, opts)?.label;
          s.cash = E * 1.5; const p1 = pick382(K382.kid, it, opts); out.clubPoor = p1?.label;
          // отложить уже было — второй раз ту же просьбу герой не откладывает
          record382(K382.kid, it, { p: { ...opts[1], grp: 'later', why: 'later' }, title: 'Просится на секцию' });
          out.lt = later382(it);
          out.clubPoor2 = pick382(K382.kid, it, opts)?.label;
          s.cash = c().cost * 30;
        } catch (e) { out.e10 = String(e.stack || e).slice(0, 300); }
        // 11. Брак: формат 359 до записи.
        try {
          const P = __P({ trust: 95 }); P.cohabit = true;
          D382.sign = true; let ok = false;
          try { ok = engage359(P, 'hero'); } finally { D382.sign = false; }
          const W = rd359()?.eng, e = s.log.find(x => /Помолвка/.test(x.title));
          out.sign = { ok, fmt: W?.fmt, g: W?.guests?.length, text: e?.text || '', signed: signWed382(P) };
        } catch (e) { out.e11 = String(e.stack || e).slice(0, 300); }
        // 12. «Самостоятельность».
        try {
          s.char382 = s.char382 || { v: 382, h: [] }; s.char382.y = { a: s.age, n: 2 };
          s.auto325 = s.auto325 || {}; s.auto325.y = { a: s.age, h: 1, i: 0, m: 0, r: 0 };
          window.__char382On = 1; __close(); autoMenu325(); window.__char382On = 0; out.auto = document.querySelector('#modal')?.innerText || ''; __close();
        } catch (e) { out.e12 = String(e); }
        out.bad = __bad();
        return out;
      });
      const e = Object.keys(r).filter(k => /^e\d/.test(k)).map(k => k + ': ' + r[k]);
      if (r.error || e.length) console.log('   ошибка:', r.error || e.join(' | '));
      if (want(1)) {
        check(r.q && r.t277 > 0, '1. решение героя идёт с time277 > 0 — записи варианта не «прямые» для режиссёра', { t277: r.t277, q: r.q });
        check(r.wTitle === 'Вы решили сами · Тест' && r.wN === true, '1. «Вы решили сами» пишется и не занимает место в годовом пределе (y.n)', r);
        check(!r.wDec && r.wBtn === '', '1. у записи нет ссылки на пункт и строки «Решение закрыто…»', { dec: r.wDec, btn: r.wBtn });
        check(Array.isArray(r.must) && r.must.every(x => x === 'must'), '1. неоплаченный счёт и кражи — обязательные записи', r.must);
      }
      if (want(2)) {
        check(r.dueLife === 11, '2. срок выхода на принятое место — at+11 (последний ход, пока 275.75 его показывает)', r.dueLife);
        check(r.jaSt === 'lapsed388' && r.saSt === 'lapsed388' && r.bgBlockBefore && !r.bgBlockAfter, '2. принятое место без выхода после срока — снято, фоновый поиск 299 снова идёт', r);
        check(r.lapseLbl === 'Место не дождалось начала' && /^Место не дождалось · Тестовая$/.test(r.lapseRec || ''), '2. своя подпись «Место не дождалось начала» (не «Срок ответа истёк») и запись об этом', { lbl: r.lapseLbl, rec: r.lapseRec });
        check(r.takenLive === true && r.takenDead === false && r.takenJt === false, '2. «одной новой работы достаточно» — только при живой принятой работе или вышли на работу', r);
      }
      if (want(3)) check(r.k0020 === null && r.k0021 === true, '3. «Конкурирующий оффер» E0020 герой сам не решает, другие события каталога — решает', r);
      if (want(4)) check(r.yp === '', '4. «Итоги года» не цитируют «Вы решили сами»', r.yp);
      if (want(5)) check(r.bdRich && !/^Не отмечать/.test(r.bdRich) && /^Не отмечать/.test(r.bdPoor || ''), '5. день рождения ребёнка на «немного»: деньги есть — праздник (' + r.bdRich + '), нет — «Не отмечать»', r);
      if (want(6)) check(r.chain && r.chain.mid === 0 && r.chain.n === 1 && /сразу вышли на работу/.test(r.chain.text) && !r.chain.chainLeft && r.flush, '6. одна запись на цепочку «собеседование → оффер → выход»; оффер без выхода — запись в конце хода', r.chain);
      if (want(8)) check(JSON.stringify(r.clean) === JSON.stringify(['Нанять помощника', 'Остаться на связи · Нина', 'Помогать самой']) && /«Нанять помощника»/.test(r.elderText) && !/€/.test(r.elderText), '8. подпись в кавычках — без хвоста цены и часов', { clean: r.clean, t: r.elderText });
      if (want(9)) {
        const okDir = r.dir && r.dir.b45.every(([up, w]) => up ? w === 'x.close' : w === 'x.far') && r.dir.b55.every(([up, w]) => up ? w === 'x.close' : w === 'x.far');
        check(okDir, '9. метка «близкий / почти не знакомы» — по направлению множителя', r.dir);
        check(r.salary === 'Принять', '9. осторожный домосед прибавку не отклоняет', { salary: r.salary, promo: r.promoHome });
      }
      if (want(10)) check(/^Разрешить/.test(r.clubRich || '') && /^(Обсудить|Отказать)/.test(r.clubPoor || '') && r.lt === 1 && r.clubPoor2 && !/^Обсудить/.test(r.clubPoor2), '10. секция ребёнка на «немного»: обеспеченная семья — «да»; без денег — отложить один раз, потом решение', r);
      if (want(11)) check(r.sign && r.sign.ok && r.sign.fmt === 'sign' && r.sign.g === 0 && /роспись/i.test(r.sign.text) && r.sign.signed, '11. брак на «немного» — помолвка сразу росписью вдвоём, запись о помолвке правдивая', r.sign);
      if (want(22)) {
        check(r.own && r.ownCls === 'answer' && r.ownOut === false, '22. тихая развилка: записи варианта — итог решения (ownContext277 «decide382», класс «ответ»)', { own: r.own, cls: r.ownCls });
        check(r.q1 === 1 && /4 ч в неделю/.test(r.q1t || '') && r.q2 === 1 && /обошлось в 1/.test(r.q2t || '') && r.q3 === 0, '22. трата или часы без записи — короткая запись «Вы решили сами»; с записью или без трат — без неё', { q1: r.q1, q1t: r.q1t, q2: r.q2, q2t: r.q2t, q3: r.q3 });
        check(r.delta && r.delta.spent === 300 && r.delta.hours === 3 && r.delta.logged === false, '22. снимок: деньги и часы нового дела видны', r.delta);
      }
      if (want(23)) check(r.c1 === 100000 && r.c2 === 12500 && /январь 2044\n100/.test(r.hint || '') && r.c3 === 100000, '23. подсказка: строки через перенос — «январь 2044» и «100 000» не одно число', { c1: r.c1, c2: r.c2, c3: r.c3, hint: r.hint });
      if (want(24)) check(JSON.stringify(r.mod) === '[true,false,false]', '24. скромный выбор — только праздник своего ребёнка (b361 «k|»)', r.mod);
      if (want(27)) check(r.ylist === true, '27. «Вы решили сами» — не в списке записей года', r.ylist);
      if (want(28)) check(r.goingKeep === true && r.goingSt === 'accepted' && r.goingSt2 === 'lapsed388', '28. учёба за границей без 345: пока идёт оформление — место держат', r);
      if (want(29)) {
        check(r.cutKeep && r.cutN === 1 && /сразу вышли на работу/.test(r.cutT || ''), '29. окно между «да» на оффер и выходом — запись одна', { keep: r.cutKeep, n: r.cutN, t: r.cutT });
        check(r.iv0 === 0 && r.iv1 === 1 && /отказали/.test(r.ivT || ''), '29. «да» на собеседование, отказ после него не записан — запись с итогом', { iv0: r.iv0, iv1: r.iv1, t: r.ivT });
      }
      if (want(12)) check(/Сами за этот год: вечера с увлечением — 1, развилки — 2\./.test(r.auto) && !/В этом году сами решили/.test(r.auto) && /новые знакомые\. Развилки без ответа решаете сами/.test(r.auto), '12. «Самостоятельность»: «. Развилки без ответа…», число решений — в строке «Сами за этот год»', String(r.auto || '').slice(0, 900));
      check(!r.bad?.length, '1–12. NaN нет', r.bad);
      check(errors.length === 0, '1–12. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 13. ОАЭ: кем рождается герой ----------
    if (want(13) || want(17) || want(26)) {
      const rows = [];
      for (const [origin, seeds] of [['local', [1, 2, 3, 4]], ['random', Array.from({ length: 40 }, (_, i) => 100 + i)], ['mixed', [5, 6]], ['migrant', [7, 8]]]) {
        for (const seed of seeds) {
          const { pg, ctx, errors } = await page(browser, { country: 'ae', seed, age: '0', origin });
          const r = await ev(pg, () => {
            const aePool = new Set([...(names271?.data?.countries?.ae?.f || []), ...(names271?.data?.countries?.ae?.m || [])]);
            const par = parents17().map(p => ({ o: p.origins, c: p.citizenships, b: p.birthCountry }));
            const gi = s.gender === 'm' ? 1 : 0, gk = s.gender === 'm' ? 'm' : 'f';
            const famName = parents17().some(p => (p.origins || []).some(o => (names271.origins?.[o]?.[gk] || []).includes(s.name)) || (countries[p.birthCountry]?.names?.[gi] || []).includes(s.name));
            // Ребёнок в ОАЭ у приезжих двух происхождений — имя не эмиратское.
            const kid = { origins: ['филиппинское', 'индийское'], gender: 'm', country: 'ae', age: 1 };
            let kidName = ''; try { assignFamilyName166(kid, 'ae', null); kidName = kid.givenName166 || String(kid.name || '').split(' ')[0]; } catch (e) { kidName = 'ошибка ' + e; }
            intro(); document.getElementById('country').value = 'ae'; document.getElementById('country').dispatchEvent(new Event('change'));
            const sel = document.getElementById('familyOrigin17'); const hidden = [...sel.options].filter(o => o.hidden || o.disabled).map(o => o.value);
            const hint = document.getElementById('familyOriginHint332')?.textContent || '';
            return { given: s.name, emiratiName: aePool.has(s.name) && !famName, cit: s.citizenships, claims: s.identity17?.citizenshipClaims166, or: s.origins, mode: s.identity17?.familyMode, nat: path16().native, par, kidName, kidAe: aePool.has(kidName), hidden, hint };
          });
          rows.push({ origin, seed, ...r, errors });
          await ctx.close();
        }
      }
      const by = o => rows.filter(x => x.origin === o);
      const em = x => (x.or || []).includes('эмиратское');
      check(by('local').every(x => (x.par || []).every(p => (p.o || []).includes('эмиратское') && (p.c || []).includes('ae')) && JSON.stringify(x.cit) === '["ae"]'), '13. «местная семья граждан» в ОАЭ — только эмиратская', by('local').map(x => x.par));
      const rnd = by('random'), share = rnd.filter(em).length / rnd.length;
      check(share >= .1 && share <= .45, '13. «случайная» — эмиратская примерно в каждой четвёртой жизни (' + Math.round(share * 100) + '%)', share);
      const exp = rnd.filter(x => !em(x));
      check(exp.length && exp.every(x => x.mode === 'migrant' && !(x.cit || []).includes('ae') && (x.par || []).every(p => (p.c || []).length && !(p.c || []).includes('ae') && p.c.includes(p.b))), '13. дети приезжих: гражданство страны родителей, не ОАЭ', exp.slice(0, 3).map(x => ({ cit: x.cit, par: x.par })));
      check(exp.every(x => !x.emiratiName), '13. имя ребёнка приезжих — по происхождению семьи, не эмиратское', exp.filter(x => x.emiratiName).map(x => x.given + ' ' + x.or));
      check(rows.every(x => !x.kidAe && x.kidName), '13. ребёнок в ОАЭ у семьи нескольких неэмиратских происхождений — имя не эмиратское («Ахмед Паскуаль»)', rows.slice(0, 3).map(x => x.kidName));
      check(rows.every(x => JSON.stringify(x.hidden) === JSON.stringify(['minority', 'settled'])) && rows.every(x => /четв[её]ртой/.test(x.hint)), '13. экран: «меньшинство» и «давно получили» для ОАЭ скрыты, подпись режима — про ОАЭ', { hidden: rows[0]?.hidden, hint: rows[0]?.hint });
      check(by('mixed').every(x => JSON.stringify(x.cit) === '["ae"]' && Object.entries(x.claims || {}).every(([k, v]) => k === 'ae' || v.basis === 'registration')), '17. родители из разных стран — эмиратское гражданство, второе только регистрацией (двух ОАЭ не допускают)', by('mixed').map(x => x.claims));
      check(exp.every(x => (x.par || [])[0]?.b === 'eg' ? (x.nat || []).includes('ar') : JSON.stringify(x.nat) === '["en"]') && by('migrant').every(x => JSON.stringify(x.nat) === '["en"]'), '17. язык детей приезжих — английский (семья из Египта — арабский)', exp.map(x => x.nat + '/' + (x.par || [])[0]?.b).slice(0, 8));
      // 26 (п. 5). «Родители из разных стран», а родитель один — он эмиратец, гражданство эмиратское.
      const one = [];
      for (const [hh, seed] of [['unknown', 5104], ['one', 5105], ['unknown', 5108]]) {
        const { pg, ctx } = await page(browser, { country: 'ae', seed, age: '0', origin: 'mixed' });
        const r1 = await ev(pg, ([hh, seed]) => {
          s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
          set('country', 'ae'); set('startAge', '0'); set('gender', 'f'); set('name', ''); set('familyOrigin17', 'mixed'); set('familyHousehold131', hh);
          if (window.__detBirth) __detBirth(seed); start(); if (window.__detAfter) __detAfter();
          const par = s.people.filter(p => ['Мать', 'Отец'].includes(p.role));
          return { n: par.length, cit: s.citizenships, par: par.map(p => ({ o: p.origins, c: p.citizenships })) };
        }, [hh, seed]);
        one.push(r1); await ctx.close();
      }
      check(one.every(x => x.n !== 1 || (JSON.stringify(x.cit) === '["ae"]' && x.par.every(p => (p.c || []).includes('ae') && (p.o || []).includes('эмиратское')))) && one.some(x => x.n === 1), '26. «родители из разных стран», а родитель один — эмиратец, гражданство эмиратское', one);
      check(rows.every(x => !(x.errors || []).length && !x.error), '13. ошибок страницы нет', rows.filter(x => (x.errors || []).length || x.error).slice(0, 2).map(x => (x.errors || [])[0] || x.error));
    }

    // ---------- 14–16, 18, 21 ----------
    if ([14, 15, 16, 18, 21, 25].some(want)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ae', seed: 3884, origin: 'random' });
      const r = await ev(pg, () => {
        const out = {};
        try {
          const st = st283(); st.rec = st.rec || {}; st.rec.ae = { m: 360, p: 360, x: 360 * 1.1 };
          s.citizenships = ['in']; out.penExpat = pensionCalc283();
          s.citizenships = ['ae']; out.penCit = pensionCalc283();
          s.citizenships = ['in'];
          out.penExpatAe = out.penExpat.parts.find(p => p.cc === 'ae')?.amount; out.penCitAe = out.penCit.parts.find(p => p.cc === 'ae')?.amount;
          const L0 = s.log.length; log('Пенсии нет', 'Стажа не хватает.', 'Пенсия', true); out.noPen = s.log.length > L0 ? s.log[0].text : '';
          // 25 (п. 2). Окно «Пенсия и пособия», подсказка и «Финансы» — то же, что запись.
          s.country = 'ae'; s.age = 50;
          out.aeNow = pensionNowText283(pensionCalc283({ early: false })); out.aeHint = pensionHint283();
          __close(); pensionMenu283(); out.aeWin = document.querySelector('#modal')?.innerText || ''; __close();
          const fb = financeBuild2734({}); out.aeFin = (fb?.more || []).find(m => m.title === 'Пенсия')?.text || '';
          const st2 = st283(); const keepRet = st2.ret; st2.ret = { t: s.clock.ticks - 1, y294: s.year, cc: 'ae', ageM: 65 * 12 };
          try { __close(); pensionMenu283(); out.aeWinRet = document.querySelector('#modal')?.innerText || ''; __close(); } catch (e) { out.aeWinRet = 'ошибка ' + e; }
          st2.ret = keepRet;
        } catch (e) { out.e14 = String(e.stack || e).slice(0, 300); }
        try {
          out.rate = typeof taxRate266 === 'function' ? taxRate266() : null;
          out.tx = typeof tx378 === 'function' ? tx378('вывод; налог с прибыли 10 AED') : 'нет';
          out.prices = typeof pricesText294 === 'function' ? pricesText294() : '';
        } catch (e) { out.e15 = String(e); }
        try {
          const pool = names271.data.countries.ae;
          out.names = { m: pool.m.includes('Мухаммад') && !pool.m.includes('Мохаммед') && pool.m.includes('Зайед') && !pool.m.includes('Заед'), exp: countries.ae.names?.[1]?.includes?.('Мухаммад') ?? null };
          const bk = catalog245.books.filter(b => /^B13(29|3[0-3])$/.test(b.id)).map(b => b.author);
          out.books = bk;
          out.dist = (typeof cityAreas288 === 'function' ? cityAreas288('Абу-Даби') : []).map(a => a.name);
        } catch (e) { out.e16 = String(e); }
        try {
          // 21. friends247: пункт «Пора решить насчёт выставки» держит время списком stop27563.
          s.clock.running = true; s.clock.stop27563 = []; catalogState245().frequency = 'frequent';
          const fr = person('Друг', s.age, 'm', s.country); fr.role = 'Друг'; s.people.push(fr);
          const rec = { id: 'cat388', event: 'E0098', status: 'scheduled', due: s.clock.ticks, person: fr.id, revisit: true, hours: 2 };
          catalogState245().events.push(rec); s.clock.fatigue = 10;
          const cv = catalogValid245; catalogValid245 = q => q === rec ? true : cv(q);
          try { catalogResolve245(rec); } finally { catalogValid245 = cv; }
          out.f247 = { st: rec.status, stops: JSON.stringify(s.clock.stop27563 || null), run: s.clock.running };
        } catch (e) { out.e21 = String(e.stack || e).slice(0, 300); }
        return out;
      });
      const e = Object.keys(r).filter(k => /^e\d/.test(k)).map(k => k + ': ' + r[k]);
      if (r.error || e.length) console.log('   ошибка:', r.error || e.join(' | '));
      if (want(14)) {
        check(r.penCitAe > 0 && !(r.penExpatAe > 0) && !(r.penExpat?.amount > 0), '14. пенсия ОАЭ — только гражданам: иностранцу стаж в ОАЭ пенсии не даёт', { cit: r.penCitAe, exp: r.penExpatAe, amount: r.penExpat?.amount });
        check(/только гражданам/.test(r.noPen || '') && !/выходное пособие/.test(r.noPen || ''), '14. «Пенсии нет» у иностранца в ОАЭ — честная причина, без обещания выходного пособия', r.noPen);
        check(/только гражданам/.test(r.aeNow || '') && /только гражданам/.test(r.aeHint || '') && /только гражданам/.test(r.aeWin || '') && !/нужно \d+ лет стажа/.test(r.aeWin || '') && /только гражданам/.test(r.aeFin || ''), '25. окно «Пенсия и пособия», подсказка и «Финансы» у иностранца в ОАЭ — та же причина, что в записи', { now: r.aeNow, hint: r.aeHint, win: (r.aeWin || '').slice(0, 400), fin: r.aeFin });
        check(/только гражданам/.test(r.aeWinRet || '') && !/стажа не хватает/.test(r.aeWinRet || ''), '25. после выхода на пенсию — «Пенсии нет: в ОАЭ её платят только гражданам»', (r.aeWinRet || '').slice(0, 500));
      }
      if (want(15)) check(r.rate === 0 && r.tx === 'вывод' && (!/Проценты по вкладу/.test(r.prices) /* INF=off — вклада нет */ || /налога на них нет/.test(r.prices)) && !/налог с них — 0%/.test(r.prices), '15. где налога нет (ОАЭ) — фраз «налог 0%» нет', { rate: r.rate, tx: r.tx, p: (r.prices || '').slice(0, 300) });
      if (want(16)) {
        check(r.names?.m && r.names.exp !== false, '16. имена ОАЭ: «Мухаммад», «Зайед»', r.names);
        check(r.books?.length && r.books.every(a => !/Мохаммед|Мухаммед|Аль [А-Я]/.test(a)) && r.books.some(a => /Мухаммад бин Рашид Аль-Мактум/.test(a)), '16. книги ОАЭ: «Мухаммад», «Аль-» с дефисом', r.books);
        check(r.dist?.includes('Мухаммад-бин-Зайед-Сити'), '16. район Абу-Даби — «Мухаммад-бин-Зайед-Сити»', r.dist);
      }
      if (want(18)) check(/canPay23\(con \? price292\(con\) : c\(\)\.cost \* ratio\)/.test(BASE ? (OLD['concerts292.js'] || '').toString() : D('concerts292.js')), '18. концерт одному: проверка денег — той же суммой, что спишут (price292)');
      if (want(21)) check(r.f247 && r.f247.st === 'offered' && /catalog245/.test(r.f247.stops) && r.f247.run === false, '21. friends247: пункт о выставке держит время списком stop27563, а не голым running=false', r.f247);
      check(errors.length === 0, '14–21. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
