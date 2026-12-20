// Проверки сборки 324 «Зеркальность: одна сцена с двух сторон» (mirror324-data.js, mirror324.js, mirror324-win.js).
//   node tools/verify324_scenes.js            — с индексом цен 294
//   INF=off node tools/verify324_scenes.js    — без индекса
//   BASE=1 — index.html без mirror324*.js: проверки нового поведения падают (так было до 324).
//   DUMP=1 — тексты окон и мыслей.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение (порядок, офлайн-список, кэш, director), text_audit, без Math.random и lookbehind, документы.
//  1. Родитель записывает героя-ребёнка в секцию: окно kid324 (шлюз и прежний resolvePending), три ответа; «упереться» и
//     «договориться» — число на кнопке = исход (h2752); исполнение — joinClub19; запись начинается с того, кто решил.
//  2. Родитель просит бросить секцию (оценки): согласиться — вышли, уговорить — число = исход, пауза — на паузе.
//  3. Репетитор: задача 'academics' (2 мес., 4 ч/нед.), платят родители; к концу — +12 к успеваемости и слабый предмет;
//     «помочь с уроками» — дело help320 с родителем.
//  4. Частная школа: перейти — s.school.type, «остаться» — число = исход.
//  5. Подсказки о близких: подросток — о родителе (потерял работу, болеет), родитель — о ребёнке (12 лет, оценки);
//     кнопки — в прежние окна; повод ушёл — мысль снимается.
//  6. Пожилой герой: окно «Забота · Имя» (число = исход), зарисовка «По воскресеньям · Имя», мысль «давно не звонил».
//  7. Мечта близкого — мысль с кнопками; близкий о вашей цели — реплика к записи «Цель достигнута».
//  8. Семейство окон: busy298/300/303/311 видят окно 324, окно 324 не ставится при окне 289…311.
// 10. После проверки (находки Опус xhigh, по номерам).
//  9. Месяц, отрисовка и окна (кроме лимитов при показе) не пишут и не тратят Math.random; NaN нет; продолжение снимает s.mirror324.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', DUMP = process.env.DUMP === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="mirror324(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 324, gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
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

// Внутри страницы: окно 324 — вид kind с шансом 1, остальные 0; месяц 324 с готовым снимком.
const PREP = () => {
  window.__only = kind => { const K = mirror324Cfg.kid; for (const k of ['club', 'quit', 'tutor', 'school']) { K[k].chance = k === kind ? 1 : 0; } mirror324Cfg.old.chance = kind === 'old' ? 1 : 0; };
  window.__m324 = () => { const st = st324(); if (st.init == null) { st.mt = null; month324(); } st.mt = null; st.kid.last = {}; st.kid.cnt = {}; st.old.last = -999; st.old.cnt = 0; s.pending = []; month324(); return s.pending.find(q => /324$/.test(q.type)) || null; };
  window.__opts = v => (v?.opts || []).map(o => ({ label: o.label, hint: o.hint || '', disabled: !!o.disabled }));
  window.__gate0 = gate276; gate276 = () => true;
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без mirror324*.js' : 'код: mirror324*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const m3 = order.indexOf('mirror323.js'), d = order.indexOf('mirror324-data.js'), j = order.indexOf('mirror324.js'), k = order.indexOf('forks306.js');
      check(BASE || d === m3 + 1 && j === d + 1 && k > j && ORD.tail(order, j, k), '0. mirror324-data.js и mirror324.js — сразу после mirror323.js, последними перед forks306.js', order.slice(Math.max(0, m3 - 1), k + 2));
      const w = order.indexOf('mirror324-win.js'), g = order.indexOf('gate277b.js'), w1 = order.indexOf('where2781-win.js');
      check(BASE || w === w1 + 1 && w < g, '0. mirror324-win.js — после where2781-win.js, до gate277b.js', order.slice(w1 - 1, g + 1));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['mirror324.js', 'mirror324-data.js', 'mirror324-win.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(6[3-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.63 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(6[3-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js ?v=317.63 или новее');
      const dd = D('director277-data.js');
      check(BASE || /kid324:'important',old324:'ordinary'/.test(dd) && /mirror324:\{tempo:true,quiet:true\}/.test(dd) && /hint324:24,old324:12,dream324:36/.test(dd), '0. director277-data.js: окна, частота, мысли 324');
      check(BASE || /personKey277=\/\^\([^\n]*\|Забота\|Без помощи\|Приезжать чаще\|По воскресеньям[|)][^\n]*\) · / /* 373: за ними — ключи следующих сборок */.test(dd), '0. director277-data.js: забота взрослого ребёнка — ключ по человеку');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'mirror324-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'mirror324-data\.js'/.test(ta) && /ROLE_FILES = \{[^}]*'mirror324-data\.js'/.test(ta), '0. mirror324-data.js — в LIVE_DATA, MARKUP_FILES и ROLE_FILES text_audit');
      const src = BASE ? '' : D('mirror324.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.mirror324/.test(src), '0. продолжение 274 снимает s.mirror324');
      check(BASE || /mirror324/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-324.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/mirror/scenes-324.md')) && fs.existsSync(path.join(ROOT, 'docs/plans/mirror/texts-324.md')), '0. CLAUDE.md, CHANGES-324.txt, scenes-324.md, texts-324.md');
    }

    // ---------- 1–4, 8. Герой-ребёнок: родитель решает ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = {};
        const { M, F } = __kid(10);
        s.school.grades = 70; s.background = 'mid';
        // --- 1. секция ---
        __only('club');
        const q = __m324(); out.q = q && { type: q.type, kind: q.kind, club: q.club, alt: q.alt, pid: q.personId };
        out.busy = [busy298(), busy300(), busy303(), busy311()];
        // Полный путь: окно через resolvePending (шлюз 277b перед ним), первая кнопка.
        if (q) {
          s.pending = [q];
          const R = __rand(); resolvePending(); out.title = $('#modal').open ? document.querySelector('#modal h2,#modal h3')?.textContent || 'open' : null;
          out.btns = [...document.querySelectorAll('#modal button')].map(b => (typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent).trim()).filter(Boolean).slice(0, 8);
          choose(0); out.goRand = R();
          if ($('#modal').open) closeModal();
          const m = (s.clubs19?.memberships || []).find(m => m.type === q.club && m.status === 'active');
          out.go = { joined: !!m, rec: s.log.find(e => /^Вы записались/.test(e.title))?.text?.slice(0, 60) || null, cnt: s.mirror324.kid.cnt.club };
        }
        // «Не пойду» и «Договориться» — число = исход, несколько месяцев подряд.
        out.no = []; out.deal = [];
        for (let i = 0; i < 10 && q; i++) {
          delete s.clubs19; s.clock.ticks++;
          const z = { ...q, t: s.clock.ticks }; delete z.shown324;
          const v = winKid324(z); if (!v) { out.no.push({ none: true }); continue; }
          if (i === 0) out.opts = __opts(v);
          const give = give324(M), want = h2752('324|kid|club|' + z.t + '|no') < give;
          const R = __rand(); v.opts[1].fn(); const n = R();
          const joined = (s.clubs19?.memberships || []).some(m => m.type === z.club && m.status === 'active');
          out.no.push({ want, joined, rec: s.log[0]?.title, n });
          if (z.alt && v.opts[2]) {
            delete s.clubs19; s.clock.ticks++;
            const z2 = { ...q, t: s.clock.ticks }; delete z2.shown324; const v2 = winKid324(z2);
            const d = deal324(M), wd = h2752('324|kid|club|' + z2.t + '|deal') < d;
            const R2 = __rand(); v2.opts[2].fn(); const n2 = R2();
            const alt = (s.clubs19?.memberships || []).some(m => m.type === z2.alt && m.status === 'active');
            const main = (s.clubs19?.memberships || []).some(m => m.type === z2.club && m.status === 'active');
            out.deal.push({ want: wd, alt, main, n: n2 });
          }
        }
        // --- 2. бросить секцию: оценки ---
        delete s.clubs19; joinClub19('kidsSport23'); s.school.grades = 30;
        __only('quit'); const q2 = __m324(); out.q2 = q2 && { kind: q2.kind, why: q2.why, club: q2.club };
        if (q2) {
          const v = winKid324(q2); out.qopts = __opts(v); out.qtext = v?.text;
          const mid = q2.mid, give = give324(M), want = h2752('324|kid|quit|' + q2.t + '|keep') < give;
          v.opts[1].fn();
          const m = s.clubs19.memberships.find(x => x.id === mid);
          out.keep = { want, status: m?.status, rec: s.log[0]?.title };
          if (m) m.status = 'active';
          s.clock.ticks++; const z = { ...q2, t: s.clock.ticks }; delete z.shown324; const v2 = winKid324(z); v2.opts[2].fn();
          out.pause = s.clubs19.memberships.find(x => x.id === mid)?.status;
          s.clubs19.memberships.find(x => x.id === mid).status = 'active';
          s.clock.ticks++; const z3 = { ...q2, t: s.clock.ticks }; delete z3.shown324; const v3 = winKid324(z3); v3.opts[0].fn();
          out.ok = { status: s.clubs19.memberships.find(x => x.id === mid)?.status, rec: s.log.find(e => /^Вы вышли из клуба/.test(e.title))?.text?.slice(0, 80) || null };
        }
        // --- 3. репетитор ---
        delete s.clubs19; s.school.grades = 40;
        __only('tutor'); const q3 = __m324(); out.q3 = q3 && { kind: q3.kind, subj: q3.subj };
        if (q3) {
          const v = winKid324(q3); out.topts = __opts(v); out.ttext = v?.text;
          const cash0 = M.privateCash + F.privateCash, fee = tutorFee324();
          v.opts[0].fn();
          const t = s.clock.tasks.find(x => x.kind === 'academics' && x.tutor324);
          out.tutor = { task: !!t, hours: t?.hours, dur: t?.duration, paid: Math.round(cash0 - (M.privateCash + F.privateCash)), fee: Math.round(fee), rec: s.log[0]?.title };
          if (t) {
            const g0 = s.school.grades, sub0 = subjects320(s).find(x => x.k === t.subj324)?.v;
            t.progress = t.duration; finishTask(t);
            out.tutorEnd = { dg: Math.round(s.school.grades - g0), dsub: Math.round((subjects320(s).find(x => x.k === t.subj324)?.v ?? 0) - sub0) };
            t.state = 'completed';
          }
          // «Сам подтяну» и «Пусть мама поможет» — число = исход.
          out.tno = []; out.tdeal = [];
          for (let i = 0; i < 6; i++) {
            s.clock.tasks = s.clock.tasks.filter(x => !['academics', 'help320'].includes(x.kind)); s.clock.ticks++; s.school.grades = 40;
            const z = { ...q3, t: s.clock.ticks }; delete z.shown324; const vv = winKid324(z); if (!vv) break;
            const want = h2752('324|kid|tutor|' + z.t + '|no') < give324(M); vv.opts[1].fn();
            out.tno.push({ want, task: s.clock.tasks.some(x => x.kind === 'academics' && x.tutor324) });
            s.clock.tasks = s.clock.tasks.filter(x => !['academics', 'help320'].includes(x.kind)); s.clock.ticks++;
            const z2 = { ...q3, t: s.clock.ticks }; delete z2.shown324; const v2 = winKid324(z2); if (!v2?.opts[2]) continue;
            const wd = h2752('324|kid|tutor|' + z2.t + '|deal') < deal324(M); v2.opts[2].fn();
            out.tdeal.push({ want: wd, help: s.clock.tasks.some(x => x.kind === 'help320' && x.helper320 === M.id), tutor: s.clock.tasks.some(x => x.kind === 'academics' && x.tutor324) });
          }
          s.clock.tasks = s.clock.tasks.filter(x => !['academics', 'help320'].includes(x.kind));
        }
        // --- 4. частная школа ---
        s.school.grades = 50; s.school.type = 'public'; s.background = 'high';
        __only('school'); const q4 = __m324(); out.q4 = q4 && { kind: q4.kind };
        if (q4) {
          const v = winKid324(q4); out.sopts = __opts(v); out.stext = v?.text;
          v.opts[0].fn(); out.school = { type: s.school.type, rec: s.log[0]?.title };
          out.sno = [];
          for (let i = 0; i < 6; i++) {
            s.school.type = 'public'; s.clock.tasks = s.clock.tasks.filter(x => x.kind !== 'academics'); s.clock.ticks++;
            const z = { ...q4, t: s.clock.ticks }; delete z.shown324; const vv = winKid324(z); if (!vv) break;
            const want = h2752('324|kid|school|' + z.t + '|no') < give324(M); vv.opts[1].fn();
            out.sno.push({ want, type: s.school.type });
          }
        }
        // --- 8. семейство окон: при окне 298 окно 324 не ставится ---
        s.school.type = 'public'; s.background = 'mid'; delete s.clubs19; s.school.grades = 70;
        __only('club'); const st = st324(); st.mt = null; st.kid.last = {}; st.kid.cnt = {}; s.pending = [{ type: 'pov298', t: s.clock.ticks }]; month324();
        out.blocked = s.pending.filter(q => q.type === 'kid324').length;
        s.pending = [];
        // --- 9. месяц, отрисовка и мысли не тратят Math.random; отрисовка не пишет ---
        __only('none');
        { const R = __rand(); st.mt = null; month324(); out.monthRand = R(); }
        render(); const sn = SNAP(); const R4 = __rand();
        render(); const sn1 = SNAP(); thoughtCands324(); const sn2 = SNAP(); /* candidateList2771 сам заводит s.thoughts2771 — его зовёт только месяц */
        out.readRand = R4(); out.read = SNAP() === sn; out.readDiff = [__diff(sn, sn1), __diff(sn1, sn2), __diff(sn2, SNAP())];
        out.bad = __bad();
        return out;
      }));
      if (r.error) check(false, '1–4. сценарий героя-ребёнка', r.error);
      else {
        if (DUMP) { note('секция: ' + JSON.stringify(r.opts)); note('бросить: ' + r.qtext + ' ' + JSON.stringify(r.qopts)); note('репетитор: ' + r.ttext + ' ' + JSON.stringify(r.topts)); note('школа: ' + r.stext + ' ' + JSON.stringify(r.sopts)); }
        const all = [r.opts, r.qopts, r.topts, r.sopts].flat().filter(Boolean).flatMap(o => [o.label, o.hint]).concat([r.qtext, r.ttext, r.stext]).join('\n');
        check(!/\{[A-Za-z]{1,2}\}|[{<\[][^{}<>\[\]\n]*\|/.test(all), '1–4. в окнах не осталось разметки и подстановок', all.match(/.{0,30}(\{[A-Za-z]{1,2}\}|[{<\[][^{}<>\[\]\n]*\|).{0,10}/)?.[0]);
        check(!!r.q && r.q.type === 'kid324' && r.q.kind === 'club' && !!r.q.club, '1. месяц ставит окно kid324 «Секция · …» (родитель записал сам)', r.q);
        check(r.busy && r.busy.every(Boolean), '8. busy298/300/303/311 видят окно 324', r.busy);
        check(r.title && /^Секция · /.test(r.title), '1. окно приходит через resolvePending (заголовок «Секция · …»)', [r.title, r.btns]);
        check(r.go?.joined && /^(Мама|Папа) записал/.test(r.go.rec || '') && r.go.cnt === 1, '1. «Пойти» — joinClub19, запись начинается с того, кто решил; лимит — при показе', r.go);
        const o = r.opts || [];
        check(o[0]?.label === 'Пойти' && o[1]?.label === 'Не пойду' && /уступит — около \d+%/.test(o[1]?.hint) && (!o[2] || /^Договориться · /.test(o[2].label) && /согласится — около \d+%/.test(o[2].hint)), '1. три ответа: пойти, упереться (число), договориться (число)', o);
        check(r.no.length && r.no.every(x => x.none || x.want === !x.joined), '1. «Не пойду» — число на кнопке = исход', r.no);
        check(r.no.some(x => x.want) && r.no.some(x => !x.want && !x.none) || r.no.length < 4, '1. в выборке оба исхода', r.no);
        check(r.no.every(x => x.none || x.want ? /^Не пошли · /.test(x.rec || '') : true), '1. уступил — запись «Не пошли · …»', r.no);
        check(r.deal.every(x => x.want ? x.alt && !x.main : x.main && !x.alt), '1. «Договориться» — число = исход (ваша секция или его)', r.deal);
        check(r.no.every(x => x.none || x.want ? x.n === 0 : true), '1. ответ без записи в секцию не тратит Math.random', r.no.map(x => x.n));
        check(!!r.q2 && r.q2.why === 'grades' && (r.qopts || []).map(x => x.label).join('|') === 'Согласиться|Уговорить оставить|Договориться о паузе' && /согласится — около \d+%/.test(r.qopts?.[1]?.hint), '2. «Секция под вопросом»: оценки; согласиться, уговорить (число), пауза', [r.q2, r.qopts]);
        check(r.keep && (r.keep.want ? r.keep.status === 'active' && /^Секция остаётся · /.test(r.keep.rec) : r.keep.status === 'left'), '2. «Уговорить оставить» — число = исход', r.keep);
        check(r.pause === 'paused' && r.ok?.status === 'left' && /^(Мама|Папа) попросил/.test(r.ok.rec || ''), '2. пауза — на паузе; согласиться — вышли, запись с тем, кто попросил', [r.pause, r.ok]);
        check(!!r.q3 && r.tutor?.task && r.tutor.hours === 4 && r.tutor.dur === 2 && r.tutor.paid === r.tutor.fee && /^Репетитор · /.test(r.tutor.rec || ''), '3. репетитор: задача 2 мес. × 4 ч/нед., родители заплатили ровно цену с кнопки', [r.q3, r.tutor]);
        check(r.tutorEnd && r.tutorEnd.dg >= 10 && r.tutorEnd.dsub > r.tutorEnd.dg, '3. к концу — +12 к успеваемости и слабый предмет сверху', r.tutorEnd);
        check((r.tno || []).length && r.tno.every(x => x.want === !x.task), '3. «Сам подтяну» — число = исход', r.tno);
        check((r.tdeal || []).every(x => x.want ? x.help && !x.tutor : x.tutor && !x.help), '3. «Пусть мама поможет» — число = исход (help320 с родителем или репетитор)', r.tdeal);
        check(!!r.q4 && r.school?.type === 'private' && r.school.rec === 'Частная школа', '4. «Другая школа»: перейти — частная, запись', [r.q4, r.school]);
        check((r.sno || []).length && r.sno.every(x => x.want ? x.type === 'public' : x.type === 'private'), '4. «Остаться в своей школе» — число = исход', r.sno);
        check(r.blocked === 0, '8. при окне 298 в очереди окно 324 не ставится', r.blocked);
        check(r.monthRand === 0, '9. месяц 324 не тратит Math.random', r.monthRand);
        check(r.read && r.readRand === 0, '9. отрисовка и мысли не пишут и не тратят Math.random', [r.read, r.readRand, r.readDiff]);
        check(!r.bad.length, '9. NaN нет (ребёнок)', r.bad);
      }
      check(!errors.length, '9. ошибок страницы нет (ребёнок)', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Подсказки: подросток о родителе ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = {};
        const { M, F } = __kid(15);
        __only('none'); __m324();
        out.init = s.mirror324.init != null;
        // мама потеряла работу
        M.bio27.job = null; M.occupation = 'Поиск работы';
        const st = st324(); st.mt = null; s.clock.ticks++; month324();
        out.jt = st.hint.jt[M.id]?.k || null;
        const c = thoughtCands324().filter(x => x.src === 'hint324').map(x => ({ key: x.key, made: x.make() }));
        const j = c.find(x => /^jobless:/.test(x.key.split(':').slice(1).join(':')));
        out.jText = j?.made.text; out.jActs = j ? acts324({ ...j.made, src: 'hint324' }).map(a => a.label) : null;
        out.inList = candidateList2771().some(x => x.src === 'hint324' && /jobless/.test(x.key));
        out.still1 = j ? still2771({ ...j.made, src: 'hint324', t: s.clock.ticks }) : null;
        M.bio27.job = { title: 'Работа', incomeRatio: 1 };
        out.still2 = j ? still2771({ ...j.made, src: 'hint324', t: s.clock.ticks }) : null;
        // папа болеет
        F.parentHealth143 = { kind: 'illness', name: 'Пневмония', status: 'active', due: s.clock.ticks + 3 };
        const ill = thoughtCands324().find(x => x.key === 'hint324:ill:' + F.id);
        out.ill = ill && ill.make().text;
        // старое сохранение: смена работы в первый месяц — без подсказки задним числом
        delete s.mirror324; M.bio27.job = null; __m324(); out.first = st324().hint.jt[M.id] || null;
        render(); const sn = SNAP(); const R = __rand(); thoughtCands324(); out.readRand = R(); out.read = SNAP() === sn;
        out.bad = __bad();
        return out;
      }));
      if (r.error) check(false, '5. подросток о родителе', r.error);
      else {
        if (DUMP) note('подсказка: ' + r.jText + ' · ' + JSON.stringify(r.jActs) + ' · ' + r.ill);
        check(r.init && r.jt === 'jobless', '5. месяц замечает: мама потеряла работу', r.jt);
        check(/^Мама /.test(r.jText || '') && (r.jActs || []).includes('Поговорить с мамой') && r.inList, '5. мысль-подсказка «Мама …» с кнопкой «Поговорить с мамой» — в пуле мыслей 277.1', [r.jText, r.jActs, r.inList]);
        check(r.still1 === true && r.still2 === false, '5. повод ушёл (нашла работу) — мысль снимается', [r.still1, r.still2]);
        check(/^Папа /.test(r.ill || ''), '5. папа болеет — подсказка о нём', r.ill);
        check(r.first === null, '5. первый месяц (старое сохранение) — только снимок, без подсказки задним числом', r.first);
        check(r.read && r.readRand === 0, '9. подсказки только читают', [r.read, r.readRand]);
        check(!r.bad.length, '9. NaN нет (подросток)', r.bad);
      }
      check(!errors.length, '9. ошибок страницы нет (подросток)', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5–7. Взрослый герой: ребёнок, старость, мечты, цель ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = {};
        __adult(40);
        const kid = __person('Ребенок', 70, 11, 'f');
        kid.school = { type: 'public', grades: 70, country: s.country };
        __only('none'); __m324();
        kid.age = 12; const st = st324(); st.mt = null; s.clock.ticks++; month324();
        out.t12 = st.hint.t12[kid.id] != null;
        let c = thoughtCands324().find(x => x.key === 'hint324:teen:' + kid.id);
        out.teen = c && { text: c.make().text, acts: acts324({ ...c.make(), src: 'hint324' }).map(a => a.label) };
        kid.school.grades = 35;
        c = thoughtCands324().find(x => x.key === 'hint324:grades:' + kid.id);
        out.grades = c && { text: c.make().text, acts: acts324({ ...c.make(), src: 'hint324' }).map(a => a.label) };
        // --- 7. мечта партнёра ---
        const P = __partner({ g: 'm' }); P.want = 'travel'; P.inner.trust = 70;
        for (const p of s.people) if (p !== P && p.inner && p.id !== 'player') p.inner.trust = Math.min(p.inner.trust, 40); // мечта — только партнёра
        c = thoughtCands324().find(x => x.key === 'dream324:any');
        out.dream = c && { text: c.make().text, acts: acts324({ ...c.make(), src: 'dream324' }).map(a => a.label) };
        P.want = 'roots'; out.dreamStill = c ? still2771({ ...c.make(), src: 'dream324', want: 'travel' }) : null;
        // --- 7. близкий о цели ---
        const g = setGoal296('travel', 'travel', {});
        out.goal = !!g;
        if (g) { close296(g, 'done'); out.goalRec = s.log[0]?.title + ' — ' + s.log[0]?.text; }
        // --- 6. пожилой герой ---
        const d = 76 - s.age; s.age = 76; s.birthYear = s.year - 76; for (const p of s.people) p.age += d;
        s.health = 40; s.illness = null;
        const son = __person('Ребенок', 70, 48, 'm');
        __only('old'); const q = __m324(); out.oq = q && { type: q.type, kind: q.kind, pid: q.personId === son.id || q.personId === kid.id };
        if (q) {
          const who = living(q.personId), v = winOld324(q); out.oopts = __opts(v); out.otext = v?.text; out.otitle = v?.title;
          const more = moreOdds324(who), want = h2752('324|more|' + who.id + '|' + q.t) < more;
          const R = __rand(); v.opts[2].fn(); out.oRand = R();
          out.more = { want, rec: s.log[0]?.title, text: s.log[0]?.text };
          out.moreYesText = mirror324T.old.moreYes.some(x => (s.log[0]?.text || '').startsWith(x.slice(0, 5).replace('{N}', '')));
        }
        // зарисовка «По воскресеньям»
        __only('none'); mirror324Cfg.call.chance = 1; st.old.call = {};
        for (const p of [son, kid]) { p.contactTick05 = s.clock.ticks; }
        if (s.director277) { s.director277.sk = []; s.director277.y = null; }
        st.mt = null; s.clock.ticks++; month324();
        out.call = s.log.find(e => /^По воскресеньям · /.test(e.title))?.title || null;
        // мысль «давно не звонил»
        for (const p of [son]) { p.contactTick05 = -999; p.social17 = null; p.personalLast27527 = null; p.return27527 = null; p.lastVisit = null; p.since27527 = -999; }
        c = thoughtCands324().find(x => x.key === 'old324:' + son.id);
        out.quiet = c && { text: c.make().text, acts: acts324({ ...c.make(), src: 'old324' }).map(a => a.label) };
        out.bad = __bad();
        return out;
      }));
      if (r.error) check(false, '5–7. взрослый герой', r.error);
      else {
        if (DUMP) { note('ребёнок: ' + JSON.stringify(r.teen) + ' ' + JSON.stringify(r.grades)); note('мечта: ' + JSON.stringify(r.dream)); note('цель: ' + r.goalRec); note('забота: ' + r.otitle + ' — ' + r.otext + ' ' + JSON.stringify(r.oopts)); note('ещё: ' + JSON.stringify(r.more) + ' ' + JSON.stringify(r.quiet)); }
        check(r.t12 && r.teen && (r.teen.acts || []).some(a => /^Поговорить · /.test(a)), '5. ребёнку 12 — подсказка с кнопкой «Поговорить · Имя»', r.teen);
        check(r.grades && (r.grades.acts || []).some(a => /^Школа · /.test(a)), '5. оценки упали — подсказка с кнопкой «Школа · Имя»', r.grades);
        check(r.dream && (r.dream.acts || []).some(a => /^Поговорить · /.test(a)) && r.dream.acts.includes('Поездка вместе'), '7. мечта партнёра (пожить в другой стране) — мысль с «Поговорить» и «Поездка вместе»', r.dream);
        check(r.dreamStill === false, '7. желание сменилось — мысль снимается', r.dreamStill);
        check(r.goal && / — .*«/.test(r.goalRec || '') || r.goal && /обнял/.test(r.goalRec || ''), '7. «Цель достигнута» — реплика близкого в конце записи', r.goalRec);
        const all = [JSON.stringify(r.teen), JSON.stringify(r.grades), JSON.stringify(r.dream), r.goalRec, r.otitle, r.otext, JSON.stringify(r.oopts), JSON.stringify(r.more), JSON.stringify(r.quiet), r.call].join('\n');
        check(!/\{[A-Za-z]{1,2}\}|[<\[][^{}<>\[\]\n]*\|/.test(all), '5–7. в текстах не осталось разметки и подстановок', all.match(/.{0,30}(\{[A-Za-z]{1,2}\}|[<\[][^{}<>\[\]\n]*\|).{0,10}/)?.[0]);
        check(!!r.oq && r.oq.type === 'old324' && /^Забота · /.test(r.otitle || '') && (r.oopts || []).length === 3 && /согласится — около \d+%/.test(r.oopts[2].hint), '6. окно «Забота · Имя»: три ответа, «чаще» — число', [r.oq, r.oopts]);
        check(r.more && /^Приезжать чаще · /.test(r.more.rec || '') && r.oRand === 0, '6. «Попросить приезжать чаще» — запись, Math.random не тратится', [r.more, r.oRand]);
        check(r.call && /^По воскресеньям · /.test(r.call), '6. зарисовка «По воскресеньям · Имя»', r.call);
        check(r.quiet && (r.quiet.acts || []).some(a => /^Связаться · /.test(a)), '6. мысль «давно не звонил» о сыне в вашем городе — «Связаться · Имя»', r.quiet);
        check(!r.bad.length, '9. NaN нет (взрослый)', r.bad);
      }
      check(!errors.length, '9. ошибок страницы нет (взрослый)', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10. После проверки ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = {};
        const { M, F } = __kid(12);
        s.school.grades = 40; s.background = 'mid'; s.clock.tasks = [];
        // 1. репетитор: отмена возвращает родителям
        __only('tutor'); const q = __m324();
        if (q) {
          const v = winKid324(q), c0 = M.privateCash + F.privateCash; v.opts[0].fn();
          const t = s.clock.tasks.find(x => x.kind === 'academics' && x.tutor324), c1 = M.privateCash + F.privateCash;
          out.paidTag = !!t?.paid27573;
          cancelTask(t.id); if ($('#modal').open) closeModal();
          out.refund = { paid: Math.round(c0 - c1), back: Math.round(M.privateCash + F.privateCash - c1) };
        }
        s.clock.tasks = [];
        // 12. репетитор и школа — только пока учитесь в школе
        { const H = heroSchool320; heroSchool320 = () => false; out.noSchool = [kidFit324('tutor', M), kidFit324('school', M)]; heroSchool320 = H; }
        // 2. частная школа — не при «туго» и хуже
        s.school.grades = 50; s.background = 'high'; s.school.type = 'public';
        { const P0 = pov298; out.school0 = !!kidFit324('school', M); pov298 = () => ({ step: 1 }); out.school1 = kidFit324('school', M); pov298 = P0; }
        // 4. деньги: секцию оплачивает фонд 298 или родители сказали «да» — не бросать ради денег
        s.background = 'mid'; s.school.grades = 70; s.clock.fatigue = 10; delete s.clubs19; joinClub19('kidsSport23');
        { const m = activeClubs324()[0], P0 = pov298; pov298 = () => ({ step: 2 });
          out.money0 = quitWhy324(m); (s.child298 ??= {}).clubAsk = { kidsSport23: { t: s.clock.ticks, out: 'yes' } }; out.money1 = quitWhy324(m);
          s.child298.clubAsk = {}; pov298 = P0; }
        delete s.clubs19;
        // 7. отказ 323 — родитель эту секцию не выбирает; 9. язык
        { const pool0 = clubPool324(), ty = pool0[0]; (s.mirror323 ??= { v: 1 }).club = { [ty]: { t: s.clock.ticks, until: s.clock.ticks + 5 } };
          out.no323 = { had: !!ty, still: clubPool324().includes(ty) }; s.mirror323.club = {};
          const L = clubLanguage19; clubLanguage19 = () => false; out.lang = clubPool324().length; clubLanguage19 = L; }
        // 8. секция — не при плохих оценках и не сразу после «бросить ради оценок»
        s.school.grades = 30; out.clubLow = kidFit324('club', M); s.school.grades = 70;
        st324().kid.qwhy = { why: 'grades', t: s.clock.ticks }; out.clubAfterQuit = kidFit324('club', M); delete st324().kid.qwhy;
        out.clubOk = !!kidFit324('club', M);
        // 13. окна 278.1 — тоже «занято»
        s.pending = [{ type: 'kid2781', t: s.clock.ticks }]; out.busy2781 = busy324(); s.pending = [];
        return out;
      }));
      if (r.error) check(false, '10. после проверки: ребёнок', r.error);
      else {
        check(r.paidTag && r.refund && r.refund.paid > 0 && Math.abs(r.refund.back - r.refund.paid) <= 1, '10.1 репетитор: оплата узнаётся (prepaid27573), отмена возвращает родителям', r.refund);
        check(r.noSchool && r.noSchool.every(x => x === null), '10.12 репетитор и частная школа — только пока учитесь в школе', r.noSchool);
        check(r.school0 && r.school1 === null, '10.2 частная школа — не при «туго» и хуже (ступень 298 от 1)', [r.school0, r.school1]);
        check(r.money0 === 'money' && r.money1 !== 'money', '10.4 бросить ради денег — не если взнос уже согласовали (фонд 298 или «да»)', [r.money0, r.money1]);
        check(r.no323 && r.no323.had && !r.no323.still && r.lang === 0, '10.7, 10.9 секция с отказом 323 и без языка — не предлагается', [r.no323, r.lang]);
        check(r.clubLow === null && r.clubAfterQuit === null && r.clubOk, '10.8 записывают не при плохих оценках и не сразу после «бросить ради оценок»', [r.clubLow, r.clubAfterQuit, r.clubOk]);
        check(r.busy2781 === true, '10.13 окно 278.1 в очереди — окно 324 не ставится', r.busy2781);
      }
      check(!errors.length, '10. ошибок страницы нет (ребёнок)', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = {};
        __adult(40);
        // 3, 10. мечты: один кандидат на всех, маме — роль
        const P = __partner({ g: 'm' }); P.want = 'travel';
        const mom = __person('Мать', 70, 65, 'f'); mom.want = 'roots'; mom.inner.trust = 70;
        for (const role of ['Брат', 'Сестра', 'Друг']) { const p = __person(role, 70, 38); p.want = 'career'; p.inner.trust = 70; }
        __only('none'); __m324();
        const d = thoughtCands324().filter(x => x.src === 'dream324');
        out.dream = { n: d.length, w: d[0]?.w };
        let momText = null;
        for (let i = 0; i < 40 && !momText; i++) { s.clock.ticks++; const c = thoughtCands324().find(x => x.src === 'dream324'); const m = c?.make(); if (m?.pid === mom.id) momText = { text: m.text, acts: acts324({ ...m, src: 'dream324' }).map(a => a.label) }; }
        out.mom = momText;
        // 14. ответ кнопкой сбрасывает удвоение пропусков
        { const c = thoughtCands324().find(x => x.src === 'dream324'), cur = { ...c.make(), src: 'dream324', key: c.key };
          const st = thoughts2771(); st.ign27536 = { [c.key]: 2 }; const a = acts2771(cur)[0]; a.fn(); if ($('#modal').open) closeModal();
          out.ign = st.ign27536[c.key] ?? null; }
        // 11. цель: партнёр далеко или под стражей — реплика не его
        P.cohabit = false; P.city18 = cities[s.country].find(x => x !== residenceCity());
        out.goalFar = goalWho324()?.p?.id === P.id;
        P.city18 = residenceCity(); out.goalNear = goalWho324()?.p?.id === P.id;
        // 5. старость: ребёнок за границей — без «заехал»
        const age = 76 - s.age; s.age = 76; s.birthYear = s.year - 76; for (const p of s.people) p.age += age;
        const son = __person('Ребенок', 80, 48, 'm'); son.country = 'fr'; son.city18 = countries.fr.city || cities.fr[0]; son.contactTick05 = s.clock.ticks;
        mirror324Cfg.call.chance = 1; const st = st324(); st.old.call = {};
        const texts = [];
        for (let i = 0; i < 6; i++) { st.old.call = {}; if (s.director277) { s.director277.sk = []; s.director277.y = null; } st.mt = null; s.clock.ticks++; son.contactTick05 = s.clock.ticks; month324(); const e = s.log.find(x => /^По воскресеньям · /.test(x.title)); if (e) { texts.push(e.text); e.title = 'x'; } }
        out.far = texts;
        // 6. человек в отъезде (where278) — ни окна, ни зарисовки, ни мысли
        son.country = s.country; son.city18 = residenceCity(); s.health = 40;
        const B = busy278; busy278 = () => 'в отпуске';
        __only('old'); out.oldBusy = __m324(); mirror324Cfg.call.chance = 1; st.old.call = {}; const n0 = s.log.length; st.mt = null; s.clock.ticks++; month324(); out.callBusy = s.log.slice(0, s.log.length - n0).some(x => /^По воскресеньям/.test(x.title));
        son.contactTick05 = -999; son.since27527 = -999; son.return27527 = -999; if (son.social17) son.social17.last = -999; /* 275.90: звонки выше — связь (touchContact27527) */ out.quietBusy = thoughtCands324().some(x => x.src === 'old324');
        busy278 = B; out.quietFree = thoughtCands324().some(x => x.src === 'old324');
        return out;
      }));
      if (r.error) check(false, '10. после проверки: взрослый', r.error);
      else {
        if (DUMP) note('мама: ' + JSON.stringify(r.mom) + ' · далеко: ' + JSON.stringify(r.far));
        check(r.dream.n === 1 && r.dream.w <= .5, '10.3 мечты — один общий кандидат с весом не больше 0,5 (за 10 лет ≈ 5% мыслей — прогон в CHANGES)', r.dream);
        check(r.mom && /^Мама /.test(r.mom.text) && r.mom.acts.includes('Поговорить с мамой'), '10.10 мечта мамы — «Мама …», «Поговорить с мамой»', r.mom);
        check(r.ign === null, '10.14 ответ кнопкой на мысль 324 сбрасывает удвоение пропусков (answered27536)', r.ign);
        check(r.goalFar === false && r.goalNear === true, '10.11 близкий о цели — не партнёр в другом городе', [r.goalFar, r.goalNear]);
        check(r.far.length > 0 && r.far.every(x => !/заехал/.test(x)), '10.5 ребёнок за границей — «По воскресеньям» без «заехал»', r.far);
        check(!r.oldBusy && !r.callBusy && !r.quietBusy && r.quietFree, '10.6 человек в отъезде (where278) — ни «Заботы», ни зарисовки, ни мысли', [r.oldBusy, r.callBusy, r.quietBusy, r.quietFree]);
      }
      check(!errors.length, '10. ошибок страницы нет (взрослый)', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
