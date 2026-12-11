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
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 600) }));

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (INF) await ctx.addInitScript(() => { window.__inf294Off = true; });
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
  await pg.click('text=Родиться'); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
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
        s.clock.tasks = s.clock.tasks.filter(t => !['creativeWork47', 'creativeReview47', 'probe327', 'pitch327', 'rew327', 'fest327', 'showcase198'].includes(t.kind));
        if (s.cinema327) s.cinema327.next = 0;
      },
      modal() { return { title: $('#modal h2')?.textContent || '', all: $('#modal').innerText.replace(/\s+/g, ' '), html: $('#modal').textContent.replace(/\s+/g, ' '), buttons: [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim()) }; },
      month(n = 1) { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; autonomousMonth(); s.pending = []; if ($('#modal').open) closeModal(); } },
      finish(t) { t.progress = t.duration; t.state = 'active'; s.clock.tasks = s.clock.tasks.filter(x => x !== t); finishTask(t); },
      task(kind, pred = () => true) { return s.clock.tasks.find(t => t.kind === kind && pred(t)); },
      logs(re) { return s.log.filter(e => re.test(e.title)); },
      rnd(fn) { const r0 = Math.random; let n = 0; Math.random = () => { n++; return r0(); }; let out; try { out = fn(); } finally { Math.random = r0; } return { n, out }; },
      // Приглашение в этом месяце наверняка: шанс на время вызова — 1.
      invite() { const J = cinema327Cfg.invite, keep = [J.job, J.actor, J.repBase]; J.job = J.actor = J.repBase = 1; try { st327().next = 0; inviteMonth327(); } finally { [J.job, J.actor, J.repBase] = keep; } return creative47().applications.find(a => a.offer?.v327 && a.status === 'offered'); },
      script(q = 75, id = 'w327s') { const w = { id: id16(id), title: 'Окно на север', track: 'cinema', quality: q, tick: s.clock.ticks, kind: 'sample', country: s.country, specialty184: 'screenplay', story189: { id: null, title: 'Окно на север', synopsis: 'Двое встречаются в пустом городе.', genre: 'Драма', format: 'full' }, kind327: 'script' }; creative47().works.push(w); return w; },
      film(q = 80) { const w = { id: id16('w327f'), title: 'Тихий берег · Режиссура', track: 'cinema', quality: q, tick: s.clock.ticks, kind: 'paid', country: s.country, specialty184: 'direction', level184: 3, v327: { lv: 3, role: 'direction' } }; creative47().works.push(w); return w; },
      snap() { return JSON.stringify(s); }
    };
  });
}

(async () => {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!BASE) {
    const ORD = require('./order_check'), order = ORD.scripts(idx), i = order.indexOf('cinema327.js');
    check('0. подключение: data перед кодом, после autonomy325, последними перед forks306', order.indexOf('cinema327-data.js') === i - 1 && order.indexOf('autonomy325.js') < i && ORD.tail(order, i, order.indexOf('forks306.js')), ORD.bad(order, i, order.indexOf('forks306.js')));
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check('0. офлайн: файлы в offline-assets.json, кэш 317.67', assets.includes('cinema327.js') && assets.includes('cinema327-data.js') && /life-offline-317\.(6[7-9]|[7-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')));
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
      t.progress = st[0].m; const R1 = T.rnd(() => { stagesMonth327(); ownMonth327(); inviteMonth327(); }); T.month(); out.shootH = t.hours === st[1].h; out.shootRec = T.logs(/^Съёмки начались · «/).length;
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
      const r = t.roll327, want = r < F.win ? 'winner' : r < F.sel ? 'selected' : 'rejected'; T.finish(t);
      return { lab: !!lab && lab.includes(Math.round(F.sel * 100) + '%'), old, st: w.showcase198?.status, want, rec: T.logs(/^Кинофестиваль · «/).length, pub: (s.life61?.notices || []).slice(n0).some(q => q.type === 'public' && q.sourceTask === w.id) };
    });
    check('8. фестиваль: число на кнопке, прежний отбор 198 у полного метра скрыт', !r8.error && r8.lab && !r8.old, r8);
    check('8. исход — по броску, запись; в программе — пункт показа publicity61', !r8.error && r8.st === r8.want && r8.rec === 1 && (r8.want === 'rejected' ? !r8.pub : r8.pub), r8);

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

    check('ошибок страницы нет', errors.length === 0 && !(await pg.evaluate(() => (window.__errors327 || []).length)), errors.slice(0, 3));
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
