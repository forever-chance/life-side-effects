// Проверки сборки 327 «Кино: полный метр и своё кино» (cinema327-data.js, cinema327.js; строки в конце director277-data.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify327_cinema.js
//   BASE=1 — без cinema327-data.js и cinema327.js (видно, что проверки ловят старое поведение: полный метр — как короткий).
//   INF=off — без индекса цен 294 (как в release-suite).
// Что проверяется:
// • подключение (после autonomy325, перед forks306), офлайн-кэш, text_audit, классы записей и пункта;
// • данные: этапы и часы на все роли и уровни, тексты без undefined;
// • приглашение в полный метр: по профессии, запись «Приглашение в полный метр · «…»» (ответ), пункт «Ожидают ответа»,
//   этапы, бюджет, группа, гонорар; согласие — аванс сразу (на счёт и в базу налога 266), часы этапа в задаче;
//   этапы меняют часы и пишут «Съёмки начались/закончены»; конец — остаток прежним гонораром, итого = гонорар;
// • приглашение 191 после работы, если это полный метр, — те же этапы;
// • пробы: число на кнопке = исход (h2752), утвердили — договор, нет — отказ;
// • своё кино: сценарий полного метра → питч (числа на кнопке, исход по сохранённому броску) → опцион (деньги сразу,
//   пункт «Ожидают ответа») → запуск (за права), «Попросить режиссуру» (число = исход), без вас — «Фильм вышел»;
//   правки поднимают качество; «Права вернулись»;
// • кинофестиваль: число на кнопке = исход, показ — пункт publicity61;
// • вид работы для портфолио: пять видов, клип и сценарий полного метра — свои сроки и часы;
// • старое предложение уровня 3 без v327 — как раньше; случайные числа игры не тратятся; отрисовка не пишет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1', INF = process.env.INF === 'off';
const TAGS = /<script src="cinema327(-data)?\.js[^"]*"><\/script>/g;
const det = require('./det27567.js');
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 600) }));

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (INF) await ctx.addInitScript(() => { window.__inf294Off = true; });
  await det.install(ctx); /* 275.92: зерно жизни — не от часов */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: BASE && rel === 'index.html' ? fs.readFileSync(f, 'utf8').replace(TAGS, '') : rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(e.message));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, errors, ctx };
}
async function life(pg, country, gender) {
  await pg.evaluate(([c, g]) => {
    if (!document.querySelector('#country')) intro();
    const e = document.getElementById('country'); e.value = c; e.dispatchEvent(new Event('change', { bubbles: true }));
    const gs = document.getElementById('gender'); if (gs) { gs.value = g; gs.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender]);
  await det.beforeBirth(pg);
  await pg.click('text=Родиться'); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} if ($('#modal').open) closeModal(); s.pending = []; });
}
async function helpers(pg) {
  await pg.evaluate(() => {
    window.T = {
      close() { if ($('#modal').open) closeModal(); s.pending = []; },
      adult(job = null) {
        s.age = Math.max(s.age, 32); s.cash = Math.max(s.cash, 5e6); s.clock.running = false; s.clock.fatigue = 0; s.illness = null;
        s.job = job ? { professionId: job, title: job, salary: 1000, hours28: 40 } : null; s.workHours = job ? 40 : 0;
        const sp = specialtyState46(); for (const k of Object.keys(formats47)) sp.skills[k] = 80;
        creative47().applications.length = 0; creative47().works.length = 0;
        s.clock.tasks = s.clock.tasks.filter(t => !['creativeWork47', 'creativeReview47', 'probe327', 'pitch327', 'rew327', 'fest327', 'showcase198', 'festShow327'].includes(t.kind) && t.label !== 'Заполнить неделю');
        if (s.cinema327) s.cinema327.next = 0;
      },
      modal() { return { title: $('#modal h2')?.textContent || '', all: $('#modal').innerText.replace(/\s+/g, ' '), html: $('#modal').textContent.replace(/\s+/g, ' '), buttons: [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()) }; },
      month(n = 1) { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; autonomousMonth(); s.pending = []; if ($('#modal').open) closeModal(); } },
      finish(t) { t.progress = t.duration; t.state = 'active'; s.clock.tasks = s.clock.tasks.filter(x => x !== t); finishTask(t); },
      task(kind, pred = () => true) { return s.clock.tasks.find(t => t.kind === kind && pred(t)); },
      logs(re) { return s.log.filter(e => re.test(e.title)); },
      rnd(fn) { const r0 = Math.random; let n = 0; Math.random = () => { n++; return r0(); }; let out; try { out = fn(); } finally { Math.random = r0; } return { n, out }; },
      // Приглашение в этом месяце наверняка: шанс на время вызова — 1.
      invite() { const J = cinema327Cfg.invite, keep = [J.job, J.actor, J.repBase]; J.job = J.actor = J.repBase = 1;
        /* 275.92: кризис отрасли и агент 328 режут шанс — на время вызова без них (иначе тест мигал) */
        const C8 = typeof stage328Cfg === 'object' ? stage328Cfg.crisis : null, r8 = C8 ? C8.rate : null, ag = s.stage328?.ag; if (C8) C8.rate = 0; if (s.stage328) delete s.stage328.ag;
        try { st327().next = 0; inviteMonth327(); } finally { [J.job, J.actor, J.repBase] = keep; if (C8) C8.rate = r8; if (ag && s.stage328) s.stage328.ag = ag; } return creative47().applications.find(a => a.offer?.v327 && a.status === 'offered'); },
      script(q = 75, id = 'w327s') { const w = { id: id16(id), title: 'Окно на север', track: 'cinema', quality: q, tick: s.clock.ticks, kind: 'sample', country: s.country, specialty184: 'screenplay', story189: { id: null, title: 'Окно на север', synopsis: 'Двое встречаются в пустом городе.', genre: 'Драма', format: 'full' }, kind327: 'script' }; creative47().works.push(w); return w; },
      film(q = 80) { const w = { id: id16('w327f'), title: 'Тихий берег · Режиссура', track: 'cinema', quality: q, tick: s.clock.ticks, kind: 'paid', country: s.country, specialty184: 'direction', level184: 3, v327: { lv: 3, role: 'direction' } }; creative47().works.push(w); return w; },
      snap() { const c = s.clock.choiceActive; s.clock.choiceActive = false; try { return JSON.stringify(s); } finally { s.clock.choiceActive = c; } }
    };
  });
}

(async () => {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!BASE) {
    const ORD = require('./order_check'), order = ORD.scripts(idx), i = order.indexOf('cinema327.js');
    check('0. подключение: data перед кодом, после autonomy325, последними перед forks306', order.indexOf('cinema327-data.js') === i - 1 && order.indexOf('autonomy325.js') < i && ORD.tail(order, i, order.indexOf('forks306.js')), ORD.bad(order, i, order.indexOf('forks306.js')));
    const wi = order.indexOf('cinema327-win.js');
    check('0. окно очереди: cinema327-win.js до gate277b.js', wi > 0 && wi < order.indexOf('gate277b.js'), wi);
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check('0. офлайн: файлы в offline-assets.json (по алфавиту), кэш поднят', JSON.stringify(assets) === JSON.stringify([...assets].sort()) && assets.includes('cinema327-win.js') && assets.includes('cinema327.js') && assets.includes('cinema327-data.js') && /life-offline-317\.(6[7-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')));
    check('0. text_audit видит данные (LIVE_DATA, разметка)', (fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8').match(/'cinema327-data\.js'/g) || []).length >= 2);
  }
  const browser = await chromium.launch();
  for (const [cc, g] of [['ru', 'f'], ['us', 'm']]) {
    console.log(`--- ${cc} (${g === 'f' ? 'героиня' : 'герой'})`);
    const { pg, errors, ctx } = await open(browser);
    await life(pg, cc, g); await helpers(pg);

    if (BASE) {
      const r = await ev(pg, () => {
        T.adult('filmdirector'); const w = T.film(80); w.v327 = undefined; w.level184 = 2; w.specialty184 = 'direction';
        for (let i = 0; i < 3; i++) creative47().works.push({ ...w, id: id16('x') });
        creative47().nextCinema191 = 0; const r0 = Math.random; Math.random = () => .001;
        try { cinemaInvitation191(w); } finally { Math.random = r0; }
        const a = creative47().applications.at(-1); return { lv: a?.offer.level184, st: !!a?.offer.v327, d: a?.offer.duration, kinds: typeof kindsMenu327 };
      });
      check('BASE: без файлов полный метр 191 — без этапов (старое поведение)', !r.error && r.lv >= 3 && !r.st && r.kinds === 'undefined', r);
      await ctx.close(); continue;
    }

    // 1. Данные.
    const r1 = await ev(pg, () => {
      const bad = [];
      for (const role of Object.keys(cinema327Cfg.fee)) for (const lv of [3, 4, 5, 6]) { const st = stages327(lv, role); if (st.length !== 3 || st.some(x => !(x.m > 0) || !(x.h >= 0))) bad.push(role + lv); }
      const all = JSON.stringify(cinema327T);
      if (/undefined|NaN|\.\.(?!\.)/.test(all)) bad.push('мусор в текстах');
      for (const k of Object.keys(cinema327Cfg.kinds)) if (!cinema327T.kind[k] || !cinema327T.kindHint[k]) bad.push('вид ' + k);
      for (const p of Object.values(cinema327Cfg.prof)) if (!cinema327Cfg.hours[p]) bad.push('профессия ' + p);
      return { bad, cls: noticeClass277.cinema327, rec: ['Приглашение в полный метр · «А»', 'Питч · «А»', 'Опцион продан · «А»', 'Фильм вышел · «А»', 'Кинофестиваль · «А»', 'Съёмки начались · «А»'].map(t => recordClass277(t, 'Творчество', false)) };
    });
    check('1. данные: этапы на все роли и уровни, тексты без мусора', !r1.error && !r1.bad.length, r1);
    check('1. классы: записи — ответ, пункт — обычный', !r1.error && r1.rec.every(c => c === 'answer') && r1.cls === 'ordinary', r1);

    // 2. Приглашение по профессии и полный метр.
    const r2 = await ev(pg, () => {
      T.adult('filmdirector'); const cash0 = s.cash, tax0 = tax266().creative, logs0 = s.log.length;
      const R = T.rnd(() => T.invite()); const a = R.out; if (!a) return { none: true };
      const o = a.offer, V = o.v327, item = decisionItems24().find(i => i.ref?.kind === 'creative47' && i.ref.id === a.id);
      offerMenu47(a.id, true); const m = T.modal(); T.close();
      const snap = T.snap(); offerMenu47(a.id, true); T.close(); const pure = snap === T.snap();
      const before = s.cash; const ok = acceptCreative47(a.id); const t = s.clock.tasks.find(t => t.id === a.task);
      return { rnd: R.n, role: o.specialty184, lv: V.lv, d: o.duration, sum: V.st.reduce((n, x) => n + x.m, 0), fee: o.fee, item: !!item, rec: T.logs(/^Приглашение в полный метр · «/).length,
        card: /аванс .* сразу/.test(m.all) && /на съёмках до \d+ ч\/нед\./.test(m.all) && /Подготовка — \d+ мес\./.test(m.html) && /Бюджет фильма/.test(m.html), pure, ok, adv: a.adv327, paid: s.cash - before, tax: tax266().creative - tax0,
        th: t?.hours, h0: V.st[0].h, tfee: t?.offer47?.fee, td: t?.duration };
    });
    check('2. приглашение режиссёру: этапы, срок = сумма этапов, запись, пункт', !r2.error && !r2.none && r2.role === 'direction' && r2.lv >= 3 && r2.d === r2.sum && r2.d >= 9 && r2.rec === 1 && r2.item, r2);
    check('2. карточка: «Полный метр», этапы, бюджет, аванс; повторный показ ничего не пишет', !r2.error && r2.card && r2.pure, r2);
    check('2. согласие: аванс 30% сразу (на счёт и в базу налога), часы задачи — подготовка, остаток — после монтажа', !r2.error && r2.ok && r2.adv === Math.round(r2.fee * .3) && Math.abs(r2.paid - r2.adv) < 1 && Math.abs(r2.tax - r2.adv) < 1 && r2.th === r2.h0 && r2.tfee === r2.fee - r2.adv && r2.td === r2.d, r2);
    check('2. приглашение не тратит случайные числа игры', !r2.error && r2.rnd === 0, r2);

    // 3. Этапы и конец.
    const r3 = await ev(pg, () => {
      const t = T.task('creativeWork47', t => t.v327); if (!t) return { none: true };
      const st = t.v327.st, a = creative47().applications.find(a => a.id === t.application47), out = {};
      s.job = null; s.workHours = 0; t.progress = st[0].m; const R1 = T.rnd(() => { stagesMonth327(); ownMonth327(); inviteMonth327(); }); T.month(); out.shootH = t.hours === st[1].h; out.shootRec = T.logs(/^Съёмки начались · «/).length;
      t.progress = st[0].m + st[1].m; T.month(); out.postH = t.hours === st[2].h; out.postRec = T.logs(/^Съёмки закончены · «/).length;
      const tax0 = tax266().creative, cash0 = s.cash; T.finish(t);
      const w = creative47().works.find(w => w.id === t.id);
      return { ...out, rnd: R1.n, status: a.status, paid: a.paid, fee: a.offer.fee, got: s.cash - cash0, tax: tax266().creative - tax0, adv: a.adv327, wv: w?.v327 };
    });
    check('3. этапы: съёмки и монтаж меняют часы, по записи на переход', !r3.error && !r3.none && r3.shootH && r3.shootRec === 1 && r3.postH && r3.postRec === 1, r3);
    check('3. конец: остаток прежним гонораром (и в базу налога), итого «выплачено» = гонорар, работа — полный метр', !r3.error && r3.status === 'completed' && Math.abs(r3.got - (r3.fee - r3.adv)) < 1 && Math.abs(r3.tax - (r3.fee - r3.adv)) < 1 && r3.paid === r3.fee && r3.wv?.lv >= 3, r3);
    check('3. месяц этапов не тратит случайные числа игры', !r3.error && r3.rnd === 0, r3);

    // 4. Приглашение 191 после работы — полный метр.
    const r4 = await ev(pg, () => {
      T.adult(); const w = { id: id16('w191'), title: 'Работа', track: 'cinema', quality: 90, tick: s.clock.ticks, kind: 'paid', country: s.country, specialty184: 'direction', level184: 2 };
      for (let i = 0; i < 3; i++) creative47().works.push({ ...w, id: id16('w191') }); creative47().works.push(w);
      creative47().nextCinema191 = 0; const r0 = Math.random; Math.random = () => .001;
      try { cinemaInvitation191(w); } finally { Math.random = r0; }
      const a = creative47().applications.at(-1); return { lv: a?.offer.level184, v: !!a?.offer.v327, d: a?.offer.duration, sum: a?.offer.v327?.st.reduce((n, x) => n + x.m, 0) };
    });
    check('4. приглашение 191 уровня 3+ — с этапами полного метра', !r4.error && r4.lv >= 3 && r4.v && r4.d === r4.sum, r4);

    // 5. Пробы.
    const r5 = await ev(pg, () => {
      T.adult('stageactor'); const a = T.invite(); if (!a) return { none: true };
      const probe = a.offer.v327.probe, p = probeOdds327(a.offer);
      offerMenu47(a.id, true); const m = T.modal(); T.close();
      const btn = m.buttons.find(b => /^Пойти на пробы · утвердят/.test(b));
      acceptCreative47(a.id); const t = T.task('probe327'); if (!t) return { probe, btn, noTask: true };
      const same = Math.abs(t.pr327.p - p) < 1e-9 && btn && btn.includes(Math.round(p * 100) + '%');
      const roll = t.pr327.roll, want = roll < p; T.finish(t);
      return { probe, btn, same, want, status: a.status, rec: T.logs(/^Пробы · «/).length, task: !!T.task('creativeWork47', x => x.application47 === a.id) };
    });
    check('5. актёру без громкого имени — пробы, число на кнопке = сохранённый шанс', !r5.error && !r5.none && r5.probe && r5.same, r5);
    check('5. исход проб — по сохранённому броску: утвердили — договор, нет — отказ', !r5.error && !r5.none && (r5.want ? r5.status === 'active' && r5.task : r5.status === 'rejected') && r5.rec === 1, r5);

    // 6. Своё кино: питч, опцион, запуск, режиссура, фильм без вас.
    const r6 = await ev(pg, () => {
      T.adult(); const w = T.script(80); const out = {};
      workDetail60(w.id); const m = T.modal(); T.close();
      const odds = pitchOdds327(w, false), lab = m.buttons.find(b => /^Предложить сценарий студиям · опцион/.test(b));
      out.btn = !!lab && lab.includes('опцион ' + Math.round(odds.opt * 100) + '%') && lab.includes('отказ ' + Math.round(odds.no * 100) + '%');
      out.market = m.buttons.some(b => /^Питч-сессия на кинорынке · взнос/.test(b));
      const snap = T.snap(); workDetail60(w.id); T.close(); out.pure = snap === T.snap();
      const R = T.rnd(() => pitch327(w.id, false)); out.rnd = R.n;
      const t = T.task('pitch327'); out.same = !!t && Math.abs(t.pr327.opt - odds.opt) < 1e-9;
      const roll = t.pr327.roll, want = roll < t.pr327.opt ? 'optOffer' : roll < t.pr327.opt + t.pr327.rew ? 'rewOffer' : 'idle';
      T.finish(t); out.outcome = w.own327.st === want; out.pitchRec = T.logs(/^Питч · «/).length;
      // Опцион: принудительно.
      w.own327.st = 'optOffer'; w.own327.until = s.clock.ticks + 3; w.own327.studio = '«Студия»'; w.own327.opt = optTerms327(w);
      out.item = decisionItems24().some(i => i.ref?.kind === 'cinema327' && i.ref.id === w.id);
      const cash0 = s.cash, tax0 = tax266().creative, P = w.own327.opt;
      sellOpt327(w.id); out.opt = Math.abs(s.cash - cash0 - P.fee) < 1 && Math.abs(tax266().creative - tax0 - P.fee) < 1 && w.own327.st === 'option' && w.own327.goOk === (P.goRoll < P.go);
      out.itemGone = !decisionItems24().some(i => i.ref?.kind === 'cinema327');
      w.own327.goOk = true; w.own327.prodAt = s.clock.ticks + 1;
      const cash1 = s.cash; s.clock.ticks++; const R2 = T.rnd(() => { stagesMonth327(); ownMonth327(); }); out.rnd2 = R2.n;
      out.launch = w.own327.st === 'prod' && Math.abs(s.cash - cash1 - P.rights) < 1 && T.logs(/^Запуск в производство · «/).length === 1;
      const a = creative47().applications.find(a => a.id === w.own327.app); out.app = a?.status === 'offered' && a.offer.v327?.own === w.id;
      offerMenu47(a.id, true); const m2 = T.modal(); T.close();
      const dp = dirOdds327(), dlab = m2.buttons.find(b => /^Попросить режиссуру · согласятся/.test(b));
      out.dirBtn = !!dlab && dlab.includes(Math.round(dp * 100) + '%');
      const want2 = h2752('327|dir|' + a.id) < dp; T.close(); askDir327(a.id); T.close();
      out.dir = (a.dir327 === 'yes') === want2 && (want2 ? a.offer.specialty184 === 'direction' : a.offer.specialty184 === 'screenplay');
      a.status = 'declined'; T.month(); out.nohero = w.own327.st === 'nohero' && T.logs(/^Фильм снимут без вас · «/).length === 1;
      w.own327.rel = s.clock.ticks + 1; T.month(); out.made = w.own327.st === 'made' && T.logs(/^Фильм вышел · «/).length === 1;
      return out;
    });
    check('6. сценарий полного метра: питч — числа на кнопке, питч-сессия, карточка не пишет', !r6.error && r6.btn && r6.market && r6.pure && r6.same, r6);
    check('6. исход питча — по сохранённому броску, запись', !r6.error && r6.outcome && r6.pitchRec === 1, r6);
    check('6. опцион: пункт «Ожидают ответа», деньги сразу (и в базу налога), решение о запуске — броском', !r6.error && r6.item && r6.opt && r6.itemGone, r6);
    check('6. запуск: за права в месяц запуска, предложение войти в группу', !r6.error && r6.launch && r6.app, r6);
    check('6. «Попросить режиссуру»: число на кнопке = исход', !r6.error && r6.dirBtn && r6.dir, r6);
    check('6. без вас: «Фильм снимут без вас», потом «Фильм вышел»', !r6.error && r6.nohero && r6.made, r6);
    check('6. питч и месяц своего кино не тратят случайные числа игры', !r6.error && r6.rnd === 0 && r6.rnd2 === 0, r6);

    // 7. Правки и «Права вернулись».
    const r7 = await ev(pg, () => {
      T.adult(); const w = T.script(70); const out = {};
      w.own327 = { st: 'rewOffer', until: s.clock.ticks + 3, studio: '«Студия»', n: 1, rew: 0 };
      rewrite327(w.id); const t = T.task('rew327'); out.task = !!t && t.duration === cinema327Cfg.rewrite.months;
      const q0 = w.quality; T.finish(t); out.q = w.quality > q0 && w.own327.rew === 1 && w.own327.st === 'idle';
      out.better = pitchOdds327(w, false).opt > (() => { const o = w.own327.rew; w.own327.rew = 0; const v = pitchOdds327(w, false).opt; w.own327.rew = o; return v; })();
      w.own327 = { st: 'option', until: s.clock.ticks + 1, goOk: false, studio: '«Студия»', n: 1 }; T.month();
      out.back = w.own327.st === 'idle' && T.logs(/^Права вернулись · «/).length >= 1;
      return out;
    });
    check('7. правки: задача, качество выше, шанс опциона выше; опцион без запуска — «Права вернулись»', !r7.error && r7.task && r7.q && r7.better && r7.back, r7);

    // 8. Кинофестиваль.
    const r8 = await ev(pg, () => {
      T.adult(); const w = T.film(80); workDetail60(w.id); const m = T.modal(); T.close();
      const F = festOdds327(w), lab = m.buttons.find(b => /^Отправить на кинофестиваль · отбор/.test(b)), old = m.buttons.some(b => /^Подать на отбор · /.test(b));
      const n0 = (s.life61?.notices || []).length; fest327(w.id); const t = T.task('fest327'); if (!t) return { lab, none: true };
      const r = t.roll327, want = r < F.win ? 'winner' : r < F.sel ? 'selected' : 'rejected'; const run = s.clock.running = true; T.finish(t);
      return { lab: !!lab && lab.includes(Math.round(F.sel * 100) + '%'), old, st: w.showcase198?.status, want, rec: T.logs(/^Кинофестиваль · «/).length,
        pub: decisionItems24().some(i => i.ref?.kind === 'cinema327' && i.ref.id === 'show|' + w.id), n61: (s.life61?.notices || []).length - n0, running: s.clock.running };
    });
    check('8. фестиваль: число на кнопке, прежний отбор 198 у полного метра скрыт', !r8.error && r8.lab && !r8.old, r8);
    check('8. исход — по броску, запись; в программе — свой пункт «Фестивальный показ», без notice61 и остановки времени', !r8.error && r8.st === r8.want && r8.rec === 1 && (r8.want === 'rejected' ? !r8.pub : r8.pub) && r8.n61 === 0 && r8.running === true, r8);

    // 9. Виды работ для портфолио.
    const r9 = await ev(pg, () => {
      T.adult(); kindsMenu327(); const m = T.modal(); T.close();
      window.__hours302Now = true;
      startKind327('clip', 'direction'); T.close(); const c = T.task('creativeWork47', t => t.kind327 === 'clip');
      sampleWork47('cinema', 'direction', { id: null, title: 'Большой фильм', synopsis: 'x', genre: 'Драма', format: 'full' }); T.close();
      const sc = T.task('creativeWork47', t => t.kind327 === 'script');
      creativeTrackMenu47('cinema'); const m2 = T.modal(); T.close();
      return { n: m.buttons.filter(b => Object.values(cinema327T.kind).some(k => b.startsWith(k))).length, clip: c && c.duration === 1 && c.hours === 6,
        script: sc && sc.duration === 6 && sc.hours === 5 && sc.specialty184 === 'screenplay', track: m2.buttons.some(b => /Создать работу для портфолио/.test(b)) };
    });
    check('9. вид работы: пять видов, клип — 1 мес. по 6 ч, полный метр — сценарий 6 мес. по 5 ч', !r9.error && r9.n === 5 && r9.clip && r9.script && r9.track, r9);

    // 10. Старое предложение уровня 3 без этапов — как было.
    const r10 = await ev(pg, () => {
      T.adult(); const o = { id: id16('old'), track: 'cinema', title: 'Старый · малобюджетный полный метр', country: s.country, kind: 'invitation', specialty184: 'direction', level184: 3, hours: 7, duration: 4, fee: 1000, language: 0, skill: 0, samples: 0, quality: 0, created: s.clock.ticks, expires: s.clock.ticks + 3 };
      const a = { id: id16('creativeApp47'), offer: o, status: 'offered', tick: s.clock.ticks, until: s.clock.ticks + 3 }; creative47().applications.push(a);
      const cash0 = s.cash; acceptCreative47(a.id); const t = s.clock.tasks.find(t => t.id === a.task);
      return { v: !!t?.v327, d: t?.duration, h: t?.hours, paid: s.cash - cash0 };
    });
    check('10. старое предложение без этапов — как было (срок, часы, без аванса)', !r10.error && !r10.v && r10.d === 4 && r10.h === 7 && r10.paid === 0, r10);


    // ===== После проверки =====
    // П1. Уход до съёмок — аванс возвращается (строка в «Что изменится»); со съёмок — остаётся.
    const p1 = await ev(pg, () => {
      T.adult('filmdirector'); const a = T.invite(); acceptCreative47(a.id); const t = s.clock.tasks.find(t => t.id === a.task);
      t.progress = 1; const rows = cancelRows27576(t).rows, row = rows.find(r => r.label === 'Аванс'), back = refund327(t);
      const cash0 = s.cash, tax0 = tax266().creative; cancelTask(t.id);
      const out = { back, adv: a.adv327, row: row?.value, got: cash0 - s.cash, tax: (tax0 - tax266().creative) + (tax266().back327 || 0) /* 275.92: вычет — поле back327 */, rec: T.logs(/^Аванс возвращён · «/).length };
      T.adult('filmdirector'); const b = T.invite(); acceptCreative47(b.id); const u = s.clock.tasks.find(t => t.id === b.task);
      s.job = null; u.progress = u.v327.st[0].m; stagesMonth327(); const c1 = s.cash; const rows2 = cancelRows27576(u).rows; cancelTask(u.id);
      out.shootKeep = s.cash === c1 && /остаётся у вас/.test(rows2.find(r => r.label === 'Аванс')?.value || '');
      return out;
    });
    check('П1. уход до съёмок: аванс за вычетом доли сделанного — студии (и из базы налога), строка «Аванс» в «Что изменится»', !p1.error && p1.back === Math.round(p1.adv * (1 - 1 / 9)) && Math.abs(p1.got - p1.back) < 1 && Math.abs(p1.tax - p1.back) < 1 && /вернёте/.test(p1.row || '') && p1.rec === 1, p1);
    check('П1. со съёмок — аванс остаётся у вас', !p1.error && p1.shootKeep, p1);
    // П2. Два полных метра и работа — право работать по средним часам; приглашение 191 при своём полном метре не приходит.
    const p2 = await ev(pg, () => {
      T.adult('filmdirector'); s.workHours = 40;
      const mk = () => { const a = T.invite(); a.offer.v327.probe = false; acceptCreative47(a.id); s.cinema327.next = 0; return s.clock.tasks.find(t => t.id === a.task); };
      window.__hours302Now = true; const t1 = mk(); s.clock.tasks.filter(t => t.kind === 'creativeWork47' && t.v327).forEach(t => { t.state = 'running'; });
      // второй — в обход «одного за раз», напрямую
      const o = { ...t1.offer47, id: id16('x327') }; const a2 = { id: id16('creativeApp47'), offer: o, status: 'offered', tick: s.clock.ticks, until: s.clock.ticks + 3 }; creative47().applications.push(a2);
      forceRun276(() => acceptCreative47(a2.id)); const t2 = s.clock.tasks.find(t => t.id === a2.task);
      t1.hours = 36; t2.hours = 36; const w1 = creativeRights47(t1.offer47, t1.id), w2 = creativeRights47(t2.offer47, t2.id), h = [t1.hours, t2.hours];
      const w = { id: id16('w191'), title: 'Работа', track: 'cinema', quality: 90, tick: s.clock.ticks, kind: 'paid', country: s.country, specialty184: 'direction', level184: 2 };
      for (let i = 0; i < 4; i++) creative47().works.push({ ...w, id: id16('w191') });
      creative47().nextCinema191 = 0; const n = creative47().applications.length, l0 = T.logs(/^Приглашение в новый проект/).length; const r0 = Math.random; Math.random = () => .001;
      try { cinemaInvitation191(w); } finally { Math.random = r0; }
      return { w1, w2, h, t2: !!t2, add: creative47().applications.length - n, rec: T.logs(/^Приглашение в новый проект/).length - l0 };
    });
    check('П2. два полных метра и работа: право работать — по средним часам, не блокирует; часы этапа не трогаются', !p2.error && p2.t2 && !p2.w1.length && !p2.w2.length && p2.h[0] === 36 && p2.h[1] === 36, p2);
    check('П2. свой полный метр идёт — приглашение 191 в полный метр не приходит (и без записи)', !p2.error && p2.add === 0 && p2.rec === 0, p2);
    // П3. На съёмках неделя не сходится — пауза, пункт, окно; «Начать» через «Неделю»; не ответили — «Съёмки без вас».
    const p3 = await ev(pg, () => {
      T.adult('filmdirector'); s.workHours = 40; s.clock.fatigue = 0; const a = T.invite(); acceptCreative47(a.id); const t = s.clock.tasks.find(t => t.id === a.task);
      t.state = 'running'; const fill = task16('rest', 'Заполнить неделю', 6, {}, 30); t.progress = t.v327.st[0].m; s.pending = []; const r0 = T.logs(/^Съёмки начались/).length; stagesMonth327();
      const out = { wait: !!t.v327.wait, paused: t.state === 'paused', item: decisionItems24().some(i => i.ref?.id === 'stage|' + t.id), q: s.pending.some(q => q.type === 'cinema327' && q.k === 'stage'), noRec: T.logs(/^Съёмки начались/).length === r0 };
      forceRun276(() => startStage327(t.id)); out.go = t.state !== 'paused' && !t.v327.wait && t.hours === t.v327.st[1].h && T.logs(/^Съёмки начались/).length === r0 + 1;
      // вторая — без ответа
      s.clock.tasks = s.clock.tasks.filter(x => x !== t); T.adult('filmdirector'); s.workHours = 40; task16('rest', 'Заполнить неделю', 6, {}, 30);
      const b = T.invite(); forceRun276(() => acceptCreative47(b.id)); const u = s.clock.tasks.find(x => x.id === b.task); u.state = 'running'; u.progress = u.v327.st[0].m; stagesMonth327();
      const c0 = s.cash; s.clock.ticks += cinema327Cfg.stageWait; stagesMonth327();
      out.lost = !s.clock.tasks.includes(u) && T.logs(/^Съёмки без вас · «/).length === 1 && c0 - s.cash === b.advBack327 && b.advBack327 > 0;
      s.clock.tasks = s.clock.tasks.filter(x => x !== fill && x.label !== 'Заполнить неделю');
      return out;
    });
    check('П3. неделя на съёмках не сходится: пауза, пункт и окно в очереди, без записи «Съёмки начались»', !p3.error && p3.wait && p3.paused && p3.item && p3.q && p3.noRec, p3);
    check('П3. «Начать» — часы съёмок и запись; без ответа — «Съёмки без вас» и аванс студии', !p3.error && p3.go && p3.lost, p3);
    // П5–П7. Окно через шлюз, запись договора, названия уровней, заказчик — киностудия.
    const p5 = await ev(pg, () => {
      T.adult('filmdirector'); s.pending = []; const a = T.invite(); const q = s.pending.find(q => q.type === 'cinema327' && q.k === 'inv' && q.ref327 === a.id);
      const dup = decisionItems24().some(i => i.ref?.kind === 'pending' && i.q?.type === 'cinema327');
      s.pending = [q]; openWin327(q); const m = T.modal(); T.close();
      offerMenu47(a.id, true); const card = T.modal(); T.close();
      acceptCreative47(a.id); const e = T.logs(/^Творческий договор принят$/)[0];
      return { q: !!q, cls: pendingClass277.cinema327, dup, win: /полный метр/i.test(m.title) && m.buttons.includes('Ответить позже'), rec: e?.text, client: /Киностудия «/.test(card.html), lv4: lvName327(4), title: a.offer.title };
    });
    check('П5. приглашение — окно в очереди (ответ, шлюз), в списке одной строкой, «Ответить позже»', !p5.error && p5.q && p5.cls === 'answer' && !p5.dup && p5.win, p5);
    check('П6. «Творческий договор принят» — аванс выплачен, часы по этапам', !p5.error && /Аванс .* выплачен/.test(p5.rec || '') && /Подготовка — \d+ мес\., \d+ ч\/нед\./.test(p5.rec || '') && !/после завершения|\.\./.test(p5.rec || ''), p5);
    check('П7, П10. уровни — «… полный метр» (не «Сериал или студийный фильм»), заказчик — киностудия', !p5.error && p5.lv4 === 'Студийный полный метр' && /полный метр$/.test(p5.title) && p5.client, p5);
    const p7 = await ev(pg, () => {
      T.adult(); const w = { id: id16('w191'), title: 'Работа', track: 'cinema', quality: 90, tick: s.clock.ticks, kind: 'paid', country: s.country, specialty184: 'direction', level184: 2 };
      for (let i = 0; i < 4; i++) creative47().works.push({ ...w, id: id16('w191') }); creative47().works.push(w);
      creative47().nextCinema191 = 0; const r0 = Math.random; Math.random = () => .001; try { cinemaInvitation191(w); } finally { Math.random = r0; }
      const a = creative47().applications.at(-1); return { title: a?.offer.title, rec: T.logs(/^Приглашение в новый проект/)[0]?.text, scales: [...cinemaScales191] };
    });
    check('П7. приглашение 191 уровня 4 — «Студийный полный метр» в названии и записи, таблица 191 не испорчена', !p7.error && /Студийный полный метр/.test(p7.title || '') && !/сериал/i.test(p7.rec || '') && p7.scales[4] === 'Сериал или студийный фильм', p7);
    // П8. Сюжет — не из будущих премьер; id не пишется, если приглашения нет.
    const p8 = await ev(pg, () => {
      T.adult('filmdirector'); films269(); const plan = futureOrder269(), L = filmStories269.length, ahead = Math.min(L, futureSlot269(filmNow269() + 60)), fut = new Set();
      for (let n = 0; n < ahead; n++) fut.add(filmStories269[plan.order[n % L]][0]);
      let bad = 0; for (let k = 0; k < 40; k++) { const st = storyFull327('t' + k); if (fut.has(st.id)) bad++; }
      const n0 = (s.films269.projects || []).length; const keep = s.country; s.age = 10; T.invite(); s.age = 32;
      return { bad, ahead, write: (s.films269.projects || []).length - n0, minAge: cinema327Cfg.invite.minAge };
    });
    check('П8. сюжеты — не из будущих вымышленных премьер; без приглашения id не пишется; minAge в настройках', !p8.error && p8.bad === 0 && p8.write === 0 && p8.minAge === 18, p8);
    // П9. Остановленный проект (переезд) часов не держит и приглашений не держит.
    const p9 = await ev(pg, () => {
      T.adult(); const a = T.invite() || null; if (!a) { T.adult('filmdirector'); }
      const b = a || T.invite(); forceRun276(() => acceptCreative47(b.id)); const t = s.clock.tasks.find(t => t.id === b.task);
      t.blocked47 = 'Нужно находиться в стране заказа'; stagesMonth327(); const out = { h: t.hours, live: liveInvite327() };
      t.blocked47 = ''; stagesMonth327(); out.back = t.hours === t.v327.st[t.v327.i].h; return out;
    });
    check('П9. остановленный проект: часы 0 и приглашения не держит; снова идёт — часы этапа', !p9.error && p9.h === 0 && !p9.live && p9.back, p9);
    // П10. Отбор на фестиваль — продюсеры видели фильм: шанс приглашения выше.
    const p10 = await ev(pg, () => {
      T.adult('filmdirector'); const c0 = cand327().chance; const w = T.film(80); w.tick = s.clock.ticks - 30; w.showcase198 = { status: 'selected', event: 'Кинофестиваль', tick: s.clock.ticks, v327: 1 };
      const c = cand327(); return { c0, c1: c.chance, work: c.work?.id === w.id };
    });
    check('П10. отбор на кинофестиваль — шанс приглашения выше, «Продюсер видел» этот фильм', !p10.error && p10.c1 > p10.c0 && p10.work, p10);

    // ===== Повторная проверка =====
    // П11. «Продолжить» в расписании у этапа, который ждёт неделю, — как «Начать»; начатый не из окна — не «Съёмки без вас».
    const p11 = await ev(pg, () => {
      T.adult('filmdirector'); s.workHours = 40; const a = T.invite(); forceRun276(() => acceptCreative47(a.id)); const t = s.clock.tasks.find(t => t.id === a.task);
      t.state = 'running'; const fill = task16('rest', 'Заполнить неделю', 6, {}, 30); t.progress = t.v327.st[0].m; stagesMonth327();
      const out = { wait: !!t.v327.wait }; const r0 = T.logs(/^Съёмки начались/).length;
      forceRun276(() => pauseTask05(t.id)); out.go = t.state !== 'paused' && !t.v327.wait && t.hours === t.v327.st[1].h && T.logs(/^Съёмки начались/).length === r0 + 1;
      // старый путь: задача снова идёт, а отметка ожидания осталась — месяц считает этап начатым
      t.v327.i = 0; t.v327.wait = { i: 1, until: s.clock.ticks + 2, st0: 'running' }; t.state = 'running';
      s.clock.ticks += 3; stagesMonth327(); out.kept = s.clock.tasks.includes(t) && !t.v327.wait && t.v327.i === 1 && !T.logs(/^Съёмки без вас · «/).some(e => e.text.includes(taskQ327(t)));
      s.clock.tasks = s.clock.tasks.filter(x => x !== fill); return out;
    });
    check('П11. «Продолжить» в расписании — через «Начать» (часы съёмок, запись); начатый этап не теряется через 2 мес.', !p11.error && p11.wait && p11.go && p11.kept, p11);
    // П12. Окно 327 в очереди не выбрасывается (cleanPending05, pendingValid05): поле ref327, не id.
    const p12 = await ev(pg, () => {
      T.adult('filmdirector'); s.pending = []; const a = T.invite(); const q = s.pending.find(q => q.type === 'cinema327');
      s.pending = [{ type: 'npcMove', id: 'нет-такого' }, q]; cleanPending05();
      const kept = s.pending.includes(q) && s.pending.length === 1, valid = pendingValid05(q);
      const old = { type: 'cinema327', k: 'inv', id: a.id }; const oldOk = pendingValid05(old) && old.ref327 === a.id && old.id === undefined;
      a.status = 'declined'; const gone = !pendingValid05(q); s.pending = [];
      return { field: q && q.id === undefined && q.ref327 === a.id, kept, valid, oldOk, gone };
    });
    check('П12. окно 327: поле ref327, cleanPending05 его держит, старое окно с id — подхватывается, ответили — уходит', !p12.error && p12.field && p12.kept && p12.valid && p12.oldOk && p12.gone, p12);
    // П13. Аванс вернуть нечем — остальное счётом студии в рассрочку; счёт не в минусе; налог — вычет и позже.
    const p13 = await ev(pg, () => {
      T.adult('filmdirector'); const a = T.invite(); acceptCreative47(a.id); const t = s.clock.tasks.find(t => t.id === a.task);
      t.progress = 1; s.cash = 100; tax266().creative = 0; delete tax266().back327; const back = refund327(t); const row = cancelRows27576(t).rows.find(r => r.label === 'Аванс')?.value;
      const n0 = s.debts.length; cancelTask(t.id); const d = s.debts.slice(n0).find(d => d.billKind32 === 'cinema327');
      const out = { back, row, cash: s.cash, debt: d?.balance, monthly: d?.repayment35?.monthly, cred: d?.creditor32, taxBack: tax266().back327 || 0 };
      tax266().creative = back * 3; T.month(); out.tax = typeof taxBase266 === 'function' ? taxBase266() - (tax266().business || 0) - (tax266().rent || 0) : tax266().creative; out.taxBack2 = s.cinema327.taxBack ?? 0; return out; /* 275.92: вычет — поле базы back327, creative не урезается */
    });
    check('П13. аванс больше, чем на счёте: со счёта — сколько есть, остальное — счёт студии на 12 мес., в «Что изменится» — честно', !p13.error && p13.cash === 0 && Math.abs(p13.debt - (p13.back - 100)) <= 1 && Math.abs(p13.monthly - p13.debt / 12) < 1 && /рассрочку/.test(p13.row || '') && /Киностудия/.test(p13.cred || ''), p13);
    check('П13. налог: чего в базе года нет — вычет из следующей базы', !p13.error && Math.abs(p13.taxBack - p13.back) <= 1 && p13.taxBack2 === 0 && Math.abs(p13.tax - (p13.back * 3 - p13.back)) <= 1, p13);
    check('ошибок страницы нет', errors.length === 0 && !(await pg.evaluate(() => (window.__errors327 || []).length)), errors.slice(0, 3));
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
