// Проверки сборки 565 «Сверка №34» (стыки сборок 533–561; fixes565-data.js, fixes565.js).
//   node tools/verify565_sverka.js            — с индексом цен 294
//   INF=off node tools/verify565_sverka.js    — без индекса
//   BASE=1 — index.html без файлов 565 и прежний текст 527: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, «Что нового», LATE, order_check; продолжение 274 снимает состояния 533–561;
//     «×» у новых пунктов «Ожидают ответа»; семейные окна 544, 558 — в cfg478.fam; без Math.random и верхних let/var.
//  1. Без window.__fix565On — s побайтово как без файлов 565 (12 месяцев со всеми флагами, огород, доля, страховки).
//  2. Прогноз = факт на 12 месяцев со всеми флагами вместе (ru, de, ar, ph): доля в деле 548, огород 558,
//     страховки 529, партнёр, вклад; без NaN.
//  3. Огород 558: на службе 417 и под стражей — причина у серой кнопки; зимой — окно «Неделя не сходится».
//  4. Экран 390 px: новые окна 529–558 не шире экрана; праздник у друзей 527 — без строчной в начале предложения.
//  5. Продолжение 274 со всеми флагами: состояния 533–561 у новой жизни сняты, месяц идёт без ошибок.
//  6. Старое сохранение (сборка до 533, d60302f2): открывается со всеми флагами, 24 месяца без ошибок и NaN,
//     месяц и год не застревают, обновление страницы. Нужен git; SKIP_OLD=1 — без раздела.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const V = require('./verify538_forecast.js');
const BASE = process.env.BASE === '1';
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes565(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? INDEXB : INDEX0;
const ALL = [...V.ALL.filter(f => f !== '__fix565On')];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = V.ev;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const same = (r, tol = .002) => !!(r && Array.isArray(r.F) && Array.isArray(r.fact) && r.F.length && r.F.length === r.fact.length && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, Math.abs(r.fact[i]) * tol)));
// Настоящие save и flushSave264 (страница теста 538 подменяет их заглушками): для продолжения 274 и обновления страницы.
const REAL = html => html.replace('</head>', '<script>addEventListener(\'DOMContentLoaded\',()=>{window.__save0=save;window.__flush0=flushSave264;});</script></head>');
const page = (browser, o = {}) => V.page(browser, { on: false, index: INDEX, ...o, flags: [...(o.flags || ALL), ...(o.off565 ? [] : ['__fix565On'])] });

// Взрослый с работой, жильём, партнёром, долей в деле знакомого, огородом и страховками.
const RICH = () => {
  window.__rich = () => {
    __adult({ age: 36, cashK: 12 });
    const P = __partner();
    const fr = __person('Друг', 70, s.age, 'm'); fr.privateCash = c().cost * 5; if (fr.inner) fr.inner.trust = 80;
    const out = { P: P.id };
    try { out.stake = stakeOpen548(fr.id, c().cost * .5, true); } catch (e) { out.stake = 'E ' + e.message; }
    try { out.garden = gardenStart558(); } catch (e) { out.garden = 'E ' + e.message; }
    try { out.ins = buy529('liab') && buy529('acc'); } catch (e) { out.ins = 'E ' + e.message; }
    __close();
    return out;
  };
};

if (require.main === module) (async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes565-data.js'), j = order.indexOf('fixes565.js'), f90 = order.indexOf('fixes27590-data.js'), cur = order.indexOf('fixes559.js');
    check(BASE || d > cur && j === d + 1 && f90 > j, '0. fixes565-data.js и fixes565.js — после fixes559.js (последних файлов сборок), перед fixes27590*.js', order.slice(d - 2, j + 2));
    check(BASE || ORD.tail(order, j, f90), '0. order_check: после fixes565.js — только допустимые файлы');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes565.js', 'fixes565-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 438), '0. кэш life-offline-317.438 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && (+b414[1] >= 565 || (n => { const top = (require('fs').readFileSync(require('path').join(__dirname, '..', 'docs/CLAUDE-full.md'), 'utf8').match(/Текущая сборка — (\d+)[^;]*?выходит после (\d+)/) || []); return top[1] === n && +top[2] >= 565; })(b414[1])) /* 562: сборка с меньшим номером, вышедшая после — по верхней строке CLAUDE.md */ && +b414[3] === cache, '0. build414 — сборка 565 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['565','[^']+',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 565');
    check(BASE || /fixes565:\s*(56[5-9]|5[7-9][0-9])/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes565');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes565-data\.js'/.test(D('tools/text_audit.py')), '0. fixes565-data.js — в LIVE_DATA text_audit');
    check(BASE || ver.fv(INDEX0, 'fest527-data.js', 565), '0. fest527-data.js — ?v=565');
    if (!BASE) {
      const code = D('fixes565.js');
      check(!/Math\.random\(\)/.test(code), '0. fixes565.js не зовёт Math.random()');
      const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
      for (const f of ['fixes565.js', 'fixes565-data.js']) {
        const ast = acorn.parse(D(f), { ecmaVersion: 2022 });
        check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      }
      check(/window\.__fix565On/.test(code) && /T565/.test(D('fixes565-data.js')), '0. флаг — window.__fix565On, тексты — T565');
    }
    // Продолжение 274: каждая сборка 533–561 со своим состоянием снимает его у новой жизни.
    const DEL = { prof533: 'prof533', plans535: 'plans535', diplo539: 'diplo539', politics540: 'pol540', events542: 'ev542', people543: 'ppl543', family544: 'fam544', money545: 'money545', money546: 'money546', money548: 'money548', lands549: 'lands549', army551: 'army551', city552: 'city552', art554: 'art554', study558: 'study558' };
    const noDel = Object.entries(DEL).filter(([f, k]) => !new RegExp('delete F\\.' + k + '\\b').test(D(f + '.js')));
    check(!noDel.length, '0. продолжение 274: состояния 533–561 сняты (delete F.…)', noDel);
    check(/delete s\.cur557/.test(D('cur557.js')), '0. 557: s.cur557 снимается при продолжении (смена валюты — по зерну мира)');
    // «×»: пункты, дописанные после fixes531.js, сами проверяют отсрочку.
    const items = ['plans535', 'diplo539', 'lands549', 'art554'].filter(f => !/snoozed270/.test(D(f + '.js')));
    check(!items.length, '0. «×» у пунктов 535, 539, 549, 554 — своя проверка snoozed270', items);
    check(/dismissKind59[^]{0,80}biz545'\s*\?\s*null/.test(D('money545.js')), '0. 545: у «Закрыть дело в конце месяца» «×» нет (отмена — «Оставить дело»)');
    check(/\|study558\)\$/.test(D('study558.js')) && /\|fam544\)\$/.test(D('family544.js')), '0. семейные окна 544 и 558 — в cfg478.fam');
    // 527: текст «праздник у друзей» без строчной буквы в начале предложения.
    const fest = D('fest527-data.js');
    check(BASE ? /\{H\}\. \{D\}/.test(fest) : !/\{H\}\. \{D\}/.test(fest), '0. 527: «… праздник — Песах: кугель, песни…» (не «Песах. кугель»)');
    check(!/принимает этот человек/.test(D('relationships.js')) && ver.fv(INDEX0, 'relationships.js', 565), '0. «Неожиданная беременность»: без «принимает этот человек», relationships.js — ?v=565');
  }

  const browser = [1, 2, 3, 4, 5, 6].some(want) ? await chromium.launch() : null;
  if (browser) try {
    // ---------- 1. Без флага — s побайтово как без файлов 565 ----------
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { index, off565: true, seed: 5650, country: 'de' });
        await ev(pg, V.SCEN); await ev(pg, RICH);
        const r = await ev(pg, () => {
          const o = __rich();
          const R = Math.random; Math.random = seeded269(5);
          try { for (let k = 0; k < 12; k++) { forecast27514(6); monthlyBudget(); __month(); } } finally { Math.random = R; }
          return { snap: SNAP(), o };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEXB), B = await run(INDEX0);
      check(A.r.snap && A.r.snap === B.r.snap, '1. без window.__fix565On — s побайтово как без файлов 565', A.r.snap && B.r.snap ? (A.r.error || B.r.error || 'разница') : [A.r, B.r]);
      check(A.r.o && A.r.o.stake === true && A.r.o.ins === true, '1. сценарий: доля в деле и страховки заведены', A.r.o);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors].slice(0, 3));
    }

    // ---------- 2. Прогноз = факт на 12 месяцев со всеми флагами ----------
    if (want(2)) {
      for (const cc of (process.env.CCS || 'ru,de,ar,ph').split(',')) {
        const { pg, ctx, errors } = await page(browser, { seed: 5651, country: cc });
        await ev(pg, V.SCEN); await ev(pg, RICH);
        const r = await ev(pg, () => {
          const o = __rich();
          const R = Math.random; Math.random = seeded269(7);
          let F, fact = [];
          try { F = __fc(12).F; for (let k = 0; k < 12; k++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R; }
          return { o, F, fact, bad: __bad(), dead: s.dead };
        });
        check(r.o && r.o.stake === true, '2. ' + cc + ': доля в деле знакомого заведена', r);
        check(same(r), '2. ' + cc + ': прогноз на 12 месяцев = факт (все флаги вместе)', r);
        check(!errors.length && r.bad && !r.bad.length, '2. ' + cc + ': без ошибок и NaN', [errors.slice(0, 3), r.bad]);
        await ctx.close();
      }
    }

    // ---------- 3. Огород 558: служба, срок, не в сезон ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5653, country: 'ru' });
      await ev(pg, V.SCEN);
      const r = await ev(pg, () => {
        __adult({ age: 30, cashK: 6 });
        const out = {};
        // служба 417: план службы на этот и следующий месяцы
        const keep = window.dutyAt417, keepW = window.why417;
        window.dutyAt417 = () => ({ why: 'service', until: s.clock.ticks + 6 });
        try { out.duty = gardenWhy558(); out.dutyStart = gardenStart558(); out.dutyGd = !!s.study558?.gd?.on; } finally { window.dutyAt417 = keep; window.why417 = keepW; }
        const keepA = window.heroAway416;
        window.heroAway416 = t => ({ why: 'jail', until: null, text: 'под стражей' });
        try { out.jail = gardenWhy558(); } finally { window.heroAway416 = keepA; }
        // не в сезон: декабрь, неделя забита — окно «Неделя не сходится»
        s.clock.month = 11;
        out.off = gardenHours558(nowYM558(), { on: true, cc: s.country, ym0: nowYM558() });
        const g = window.gate276; let gated = null;
        window.gate276 = spec => { gated = { label: spec.label, hours: spec.hours }; return false; };
        try { out.offStart = gardenStart558(); out.gated = gated; out.offGd = !!s.study558?.gd?.on; } finally { window.gate276 = g; }
        out.okStart = gardenStart558(); out.okGd = !!s.study558?.gd?.on;
        return out;
      });
      check(typeof r.duty === 'string' && /служб/i.test(r.duty) && r.dutyStart === false && !r.dutyGd, '3. на службе огород не завести — причина «Вы на службе до …»', r);
      check(r.jail === 'Пока вы под стражей, огород не завести.', '3. под стражей — своя причина', r);
      check(r.off === 0 && r.gated && r.gated.hours === 4 && r.offStart === false && !r.offGd, '3. не в сезон — неделя проверяется на 4 ч, без места огород не заводится', r);
      check(r.okStart === true && r.okGd, '3. неделя сходится — огород заведён', r);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Экран 390 px ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5661, country: 'de' });
      await pg.setViewportSize({ width: 390, height: 844 });
      await ev(pg, V.SCEN); await ev(pg, RICH);
      const r = await ev(pg, async () => {
        __rich(); render();
        const W = innerWidth, out = [];
        const meas = name => { const m = $('#modal'); if (!m.open) { out.push([name, 'не открылось']); return; }
          const bad = []; for (const el of m.querySelectorAll('*')) { const b = el.getBoundingClientRect(); if (b.width > 0 && (b.right > W + 1 || b.left < -1)) bad.push(String(el.className || el.tagName) + ':' + Math.round(b.right)); if (bad.length > 3) break; }
          if (bad.length || m.scrollWidth > m.clientWidth + 1) out.push([name, bad]); closeModal(); };
        const tries = [['polMenu540', () => polMenu540()], ['gardenMenu558', () => gardenMenu558()], ['stakeMenu548', () => stakeMenu548()], ['bankMenu548', () => bankMenu548()], ['route547', () => route547('fr')], ['insMenu529', () => insMenu529()], ['retakeMenu546', () => retakeMenu546()], ['resMenu558', () => resMenu558()], ['clubMenu558', () => clubMenu558()], ['projMenu558', () => projMenu558()], ['bgMenu554', () => bgMenu554()], ['agMenu554', () => agMenu554()], ['countryLife391', () => countryLife391(s.country)], ['commit', () => commitMenu27576()]];
        let opened = 0;
        for (const [n, f] of tries) { try { f(); await new Promise(res => setTimeout(res, 40)); if ($('#modal').open) opened++; meas(n); } catch (e) { out.push([n, 'E ' + e.message]); try { closeModal(); } catch (x) {} } }
        return { out, opened, sw: document.documentElement.scrollWidth };
      });
      check(r.opened >= 12 && r.out && !r.out.length, '4. 390 px: новые окна не шире экрана', r);
      check(r.sw <= 390, '4. 390 px: главный экран без прокрутки вбок', r.sw);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Продолжение 274 со всеми флагами ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5655, country: 'ru', index: REAL(INDEX) });
      await ev(pg, V.SCEN); await ev(pg, RICH);
      const r = await ev(pg, () => {
        __rich();
        const kid = __person('Ребенок', 20, 20, 'f'); kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player']; kid.parentId = 'player';
        for (let k = 0; k < 6; k++) __month();
        const KEYS = ['prof533', 'plans535', 'diplo539', 'pol540', 'ev542', 'ppl543', 'fam544', 'money545', 'money546', 'money548', 'lands549', 'army551', 'city552', 'art554', 'study558', 'cur557'];
        for (const k of KEYS) { if (!s[k]) s[k] = { v: 0 }; s[k].mark565 = 1; }
        window.save = __save0; window.flushSave264 = __flush0;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        save(); flushSave264(); render();
        const cand = (continueCandidates274().find(c => c.id === kid.id) || {});
        let ok; try { ok = continueAs274(kid.id); } catch (e) { ok = 'E ' + e.message; }
        if ($('#modal').open) closeModal();
        window.save = function () { return true; }; window.flushSave264 = function () {};
        const left = KEYS.filter(k => s[k] && s[k].mark565);
        const name = s.name, age = s.age, from = s.continuedFrom274 && s.continuedFrom274.label;
        s.clock.running = false; for (let k = 0; k < 6; k++) __month();
        return { ok, cand: cand.label || null, dis: cand.disabled || '', left, name, age, from, after: s.age, bad: __bad(), dead: s.dead };
      });
      check(r.ok === true && r.age === 20 && !!r.from, '5. продолжение за взрослую дочь со всеми флагами', r);
      check(r.left && !r.left.length, '5. состояния 533–561 прежнего героя у новой жизни сняты', r.left);
      check(r.bad && !r.bad.length && !r.dead, '5. полгода новой жизни без NaN', r);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Старое сохранение (до 533) ----------
    if (want(6) && process.env.SKIP_OLD !== '1') {
      let OLD = null;
      try { OLD = fs.mkdtempSync(path.join(os.tmpdir(), 'old565-')); cp.execSync('git archive d60302f2 | tar -x -C ' + JSON.stringify(OLD), { cwd: ROOT, stdio: 'ignore', shell: '/bin/bash' }); } catch (e) { OLD = null; }
      check(!!OLD && fs.existsSync(path.join(OLD, 'index.html')), '6. сборка до 533 (d60302f2) из git', OLD);
      if (OLD) {
        const flagsOld = (() => { const fl = new Set(); const idx = fs.readFileSync(path.join(OLD, 'index.html'), 'utf8'); for (const m of idx.match(/src="[^"?]+\.js/g) || []) { try { for (const x of fs.readFileSync(path.join(OLD, m.slice(5)), 'utf8').match(/window\.__[a-zA-Z0-9]+On\b/g) || []) fl.add(x.slice(7)); } catch (e) {} } fl.delete('__learn403On'); return [...fl]; })();
        const life = await (async () => {
          const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
          await ctx.addInitScript(L => { for (const k of L) window[k] = 1; window.__auto325Lvl = 'much'; }, flagsOld);
          await ctx.route('**/*', rr => { const u = new URL(rr.request().url()); if (u.hostname !== 'game.local') return rr.abort(); const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html'; const f = path.join(OLD, rel); if (!fs.existsSync(f)) return rr.fulfill({ status: 404, body: '' }); rr.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': /\.js$/.test(f) ? 'text/javascript' : /\.css$/.test(f) ? 'text/css' : /\.html$/.test(f) ? 'text/html' : 'application/octet-stream' } }); });
          const pg = await ctx.newPage();
          await pg.goto('http://game.local/index.html');
          await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
          const L = await ev(pg, () => {
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', 'ru'); set('startAge', '18'); set('gender', 'f'); start();
            try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
            for (let i = 0; i < 48 && !s.dead; i++) { if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} } if ($('#modal').open) closeModal(); s.pending = []; }
            return JSON.stringify(s);
          });
          await ctx.close(); return L;
        })();
        check(typeof life === 'string' && life.length > 1000, '6. старая сборка: жизнь на 4 года', typeof life === 'string' ? life.length : life);
        if (typeof life === 'string') {
          const { pg, ctx, errors } = await page(browser, { seed: 5656, country: 'ru', index: REAL(INDEX) });
          const r = await ev(pg, async life => {
            importLives({ format: 'life-side-effects', lives: [JSON.parse(life)] });
            const id = vaultIndex().ids.at(-1); loadCharacter(id);
            if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
            const a0 = s.age, keys0 = Object.keys(JSON.parse(life)).filter(k => /^[a-z]+(53[3-9]|5[4-6][0-9])$/.test(k));
            let stuck = 0;
            for (let i = 0; i < 24 && !s.dead; i++) { const t = s.clock.ticks, m = s.clock.month, y = s.year; __month(); if (s.clock.ticks !== t && s.clock.month === m && s.year === y) stuck++; }
            const r1 = { a0, a1: s.age, keys0, stuck, bad: __bad(), pend: (s.pending || []).length };
            window.save = __save0; window.flushSave264 = __flush0;
            try { save(); flushSave264(); } catch (e) {}
            await new Promise(res => setTimeout(res, 600));
            const sid = s.saveId; try { loadCharacter(sid); } catch (e) { r1.reload = 'E ' + e.message; }
            r1.reAge = s && s.age; r1.reBad = s ? __bad() : ['нет жизни'];
            return r1;
          }, life);
          check(r.keys0 && !r.keys0.length, '6. в старом сохранении нет полей 533–561', r.keys0);
          check(r.a1 >= r.a0 + 2 && r.stuck === 0, '6. 24 месяца: возраст растёт, месяц и год не застревают', r);
          check(r.bad && !r.bad.length && r.reBad && !r.reBad.length && r.reAge === r.a1 && !r.reload, '6. без NaN; после обновления страницы — та же жизнь', r);
          check(!errors.length, '6. без ошибок страницы', errors.slice(0, 5));
          await ctx.close();
        }
        try { fs.rmSync(OLD, { recursive: true, force: true }); } catch (e) {}
      }
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
