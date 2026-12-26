// Проверки сборки 574 «Время не встаёт» (fixes574-data.js, fixes574.js, точечно — city552.js, fixes27590-q.js).
//   node tools/verify574_time.js            — с индексом цен 294
//   INF=off node tools/verify574_time.js    — без индекса
//   BASE=1 — index.html без файлов 574 и прежний fixes27590-q.js: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, «Что нового», order_check, text_audit, без Math.random и верхних let/var.
//  1. Сторож хода: окно, открытое из ответа, съело «время шло» — после ответа время идёт; источник остановил время
//     без пункта — часы через две проверки идут сами; пауза игрока, очередь, «До следующего важного» — не трогаются;
//     без window.__fix574On — как было.
//  2. «Ребёнок принёс животное»: окно показали и закрыли в том же куске кода — оно не снимается страховкой 275.90.
//  3. Частота окон: ярмарка и забастовка 552, доклады 197, аренда 42.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ver = require('./lib/ver454.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes574(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let OLDQ = null;
if (BASE) { try { OLDQ = cp.execSync('git show origin/main:fixes27590-q.js', { cwd: ROOT, maxBuffer: 1 << 24 }).toString(); } catch (e) { OLDQ = null; } }
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + JSON.stringify(extra).slice(0, 900) : '')); };
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));

async function page(browser, { country = 'de', seed = 574, on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix574On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (rel === 'fixes27590-q.js' && OLDQ) return r.fulfill({ status: 200, body: OLDQ, headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(c => { const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', c); set('startAge', '18'); set('gender', 'f'); set('familyOrigin17', 'local'); }, country);
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at); start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.choiceActive = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    // Пульс страницы не вмешивается: часы двигает только тест.
    window.__pulse = typeof pulse574 === "function" ? pulse574 : pulse; // det27567 глушит часы страницы — тест зовёт обёртку 574 сам
  });
  return { pg, errors, ctx };
}

(async () => {
  // ---------- 0. Подключение ----------
  if (want(0)) {
    const idx = INDEX0, i574 = idx.indexOf('fixes574.js'), iD = idx.indexOf('fixes574-data.js');
    check(iD > 0 && i574 > iD && i574 > idx.indexOf('fixes562.js') && i574 < idx.indexOf('fixes27590-data.js'), '0: fixes574 после fixes562, перед fixes27590*.js');
    check(/city552\.js\?v=574/.test(idx) && /fixes27590-q\.js\?v=574/.test(idx), '0: ?v=574 у city552.js и fixes27590-q.js');
    check(ver.cache(D('offline-worker.js'), 447), '0: кэш 317.447');
    check(/name:'574'/.test(D('launch414-data.js')) && /cache:'317\.447'/.test(D('launch414-data.js')), '0: build414');
    check(/whatsNew453=\[\s*\['574'/.test(D('ui453-data.js')), '0: «Что нового» — 574 первой строкой');
    check(/fixes574: 574/.test(D('tools/order_check.js')), '0: LATE');
    check(/'fixes574-data\.js'/.test(D('tools/text_audit.py')), '0: LIVE_DATA');
    const assets = D('offline-assets.json');
    check(assets.includes('"fixes574.js"') && assets.includes('"fixes574-data.js"'), '0: offline-assets');
    const src = (D('fixes574.js') + D('fixes574-data.js')).replace(/\/\/[^\n]*/g, '');
    check(!/Math\.random/.test(src) && !/^(let|var) /m.test(src), '0: без Math.random и верхних let/var');
    check(/Время не встаёт/.test(D('CLAUDE.md').split('\n## ')[0]), '0: CLAUDE.md — верхняя строка');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Сторож хода ----------
    if (want(1)) {
      for (const on of [true, false]) {
        const { pg, errors, ctx } = await page(browser, { on });
        const r = await ev(pg, () => {
          const out = {};
          // А. Игрок пустил время, окно открыли из ответа (choiceActive остался поднятым) — после ответа время стоит.
          toggleClock(); out.a0 = s.clock.running;
          s.clock.running = false; s.clock.choiceActive = true; s.clock.resumeAfterChoice = false;
          show('Проверка', '', [{ label: 'Хорошо', fn: () => {} }]); choose(0);
          out.a = s.clock.running && !$('#modal').open;
          // Б. Источник остановил время посреди месяца без пункта — часы сами через две проверки.
          s.clock.running = false;
          out.hw = holdWhy574(); out.want = typeof Z574 !== 'undefined' ? Z574.want : null; __pulse(Date.now()); out.b1 = s.clock.running; out.idle = typeof Z574 !== 'undefined' ? Z574.idle : null; out.hw2 = holdWhy574(); out.st = stalled574(); out.on = on574(); out.same = __pulse === B574.pulse; __pulse(Date.now() + 250); out.b = s.clock.running;
          // В. Очередь держит время.
          s.clock.running = false; s.pending = [{ type: 'x574' }];
          __pulse(Date.now()); __pulse(Date.now()); out.c = s.clock.running; s.pending = [];
          // Г. «До следующего важного» держит.
          try { skip277 = true; } catch (e) {}
          __pulse(Date.now()); __pulse(Date.now()); out.d = s.clock.running; try { skip277 = false; } catch (e) {}
          // Д. Пауза игрока: время стоит, сколько бы часы ни проверяли.
          __pulse(Date.now()); __pulse(Date.now()); out.e0 = s.clock.running;
          toggleClock(); out.e1 = s.clock.running; __pulse(Date.now()); __pulse(Date.now()); __pulse(Date.now()); out.e = s.clock.running;
          // Е. Поездка ждёт решения (journey57 в stopKinds277) держит время, пока пункт не отложен.
          toggleClock(); s.clock.running = false;
          const tr = { id: 'trip574', status: 'planned', city: 'Берлин', hold57: { created: s.clock.ticks, reason: 'Проверка' }, departure: s.clock.ticks + 1 };
          const T52 = travel52(); T52.trips.push(tr);
          out.jw = holdWhy574(); __pulse(Date.now()); __pulse(Date.now()); __pulse(Date.now()); out.j = s.clock.running;
          T52.trips.splice(T52.trips.indexOf(tr), 1);
          __pulse(Date.now()); __pulse(Date.now()); out.j2 = s.clock.running;
          // Ж. start(), который не начал жизнь (окно «Сыгранное не сохранено» 275), не пускает время прежней.
          if (typeof B574 !== 'undefined' && B574.start) {
            toggleClock(); out.z0 = Z574.want;
            const b0 = B574.start; B574.start = function () {}; start(); out.z1 = Z574.want; B574.start = b0;
          }
          out.stall = window.__stall574 || null;
          // З. Новая жизнь начинается на паузе: без стартового окна 180 (или после окна рождения) время само не идёт.
          if (typeof Z574 !== 'undefined') {
            Z574.want = true; s = null; intro();
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', 'de'); set('startAge', '18'); set('gender', 'm'); set('familyOrigin17', 'local');
            start(); out.nw = Z574.want;
            try { const n = typeof startupNotice180 === 'function' ? startupNotice180() : null; if (n) n.status = 'read'; } catch (e) {}
            try { $('#modal').close(); } catch (e) {}
            s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.choiceActive = false;
            __pulse(Date.now()); __pulse(Date.now()); __pulse(Date.now()); out.nr = s.clock.running;
          }
          return out;
        });
        if (on) {
          check(r.a0 === true && r.a === true, '1А: окно из ответа съело «время шло» — после ответа время идёт', r);
          check(r.b1 === false && r.b === true, '1Б: время встало без причины — после двух проверок часов оно идёт', r);
          check(r.c === false, '1В: очередь окон держит время', r);
          check(r.d === false, '1Г: «До следующего важного» не трогается', r);
          check(r.e0 === true && r.e1 === false && r.e === false, '1Д: пауза игрока — время стоит', r);
          check(r.jw === 'journey' && r.j === false && r.j2 === true, '1Е: поездка ждёт решения — держит время; ушла — время идёт', r);
          check(r.z0 === false && r.z1 === false, '1Ж: start без новой жизни не пускает время прежней', r);
          check(r.stall && r.stall.n >= 2, '1: __stall574 пишет, где вернулся ход', r.stall);
          check(r.nw === false && r.nr === false, '1З: новая жизнь начинается на паузе — время само не идёт', r);
        } else {
          check(r.a === false && r.b === false, '1: без __fix574On — как было (время стоит)', r);
        }
        check(!errors.length, '1: без ошибок страницы (' + (on ? 'с флагом' : 'без флага') + ')', errors);
        await ctx.close();
      }
    }
    // ---------- 2. «Ребёнок принёс животное» ----------
    if (want(2)) {
      const { pg, errors, ctx } = await page(browser, { country: 'th' });
      const r = await ev(pg, async () => {
        const d = s.age - 40; s.age = 40; s.birthYear += d;
        const k = person('Ребенок', 10, 'm', s.country); k.city18 = residenceCity(); k.country = s.country; s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.bond = 70; k.age = 10; k.alive = true; k.gender = 'm';
        familyState27(); k.bio27.parents = ['player'];
        const q = { type: 'petBring291', personId: k.id, kind: 'cat', src: 'street', key: 'v574', sex38: 'f' };
        s.pending = [q];
        const valid = typeof bringValid291 === 'function' ? bringValid291(q) : null;
        resolvePending(); const title = ($('#modal h2') || {}).textContent || '';
        closeModal(); // ответили «×» в том же куске кода (так отвечает стенд)
        await new Promise(res => setTimeout(res, 50));
        return { valid, title, pend: s.pending.map(x => x.type), drop: window.__drop27590 || [] };
      });
      check(r.valid === true && /принёс/.test(r.title), '2: окно «… принёс котёнка» открылось', r);
      check(!!r.drop && !r.drop.includes('petBring291') && !!r.pend && r.pend.includes('petBring291'), '2: показанное и закрытое окно не снимается — придёт снова', r);
      check(!errors.length, '2: без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Частота окон ----------
    if (want(3)) {
      const { pg, errors, ctx } = await page(browser);
      const r = await ev(pg, () => {
        const out = {};
        if (typeof win552ok574 === 'function') {
          s.city552 = s.city552 || { v: 552, seen: {} };
          const t = s.clock.ticks;
          out.f1 = win552ok574('fest'); out.f2 = win552ok574('fest');
          s.clock.ticks = t + 59; out.f3 = win552ok574('fest'); s.clock.ticks = t + 60; out.f4 = win552ok574('fest');
          s.clock.ticks = t;
          out.s1 = win552ok574('strike'); s.clock.ticks = t + 35; out.s2 = win552ok574('strike'); s.clock.ticks = t + 36; out.s3 = win552ok574('strike');
          s.clock.ticks = t;
        }
        // Доклады: прошлое приглашение — меньше 3 лет назад — прежний месяц приглашений не зовётся.
        if (typeof B574 !== 'undefined' && B574.conferenceMonth197) {
          const z = path16().conferences197 || (path16().conferences197 = {});
          let n = 0; const b0 = B574.conferenceMonth197; B574.conferenceMonth197 = function () { n++; };
          z.cf574 = s.clock.ticks - 10; conferenceMonth197(); out.c1 = n;
          z.cf574 = s.clock.ticks - 40; conferenceMonth197(); out.c2 = n;
          B574.conferenceMonth197 = b0; delete z.cf574;
        }
        // Аренда: «Предупреждение» и «Срок для решения вопроса с арендой» окном — раз в год на договор и стадию:
        // «Срок …» после «Предупреждения» о том же договоре — окном (проверка 574), его повтор в тот же год — записью.
        const cnt = () => s.pending.filter(q => q.type === 'housingNotice42').length;
        s.pending = []; housingNotice42('warning', 'L574', 'Проверка'); out.h1 = cnt();
        s.pending = []; housingNotice42('notice', 'L574', 'Проверка'); out.h2 = cnt();
        s.pending = []; housingNotice42('notice', 'L574', 'Проверка'); out.h2b = cnt();
        s.pending = []; housingNotice42('notice', 'M574', 'Проверка'); out.h3 = cnt();
        s.clock.ticks += 12; s.pending = []; housingNotice42('notice', 'L574', 'Проверка'); out.h4 = cnt(); s.clock.ticks -= 12;
        s.pending = [];
        out.log = s.log.slice(0, 3).map(e => e.title);
        return out;
      });
      check(r.f1 === true && r.f2 === false && r.f3 === false && r.f4 === true, '3: ярмарка 552 окном — не чаще раза в 5 лет', r);
      check(r.s1 === true && r.s2 === false && r.s3 === true, '3: забастовка 552 окном — не чаще раза в 3 года', r);
      check(r.c1 === 0 && r.c2 === 1, '3: новое приглашение с докладом — не раньше чем через 3 года', r);
      check(r.h1 === 1 && r.h2 === 1 && r.h2b === 0 && r.h3 === 1 && r.h4 === 1, '3: аренда 42 — окном раз в год на договор и стадию («Срок …» после «Предупреждения» — окном, другой договор — окном)', r);
      check(Array.isArray(r.log) && r.log.some(t => /аренд/i.test(String(t))), '3: запись об аренде пишется и без окна', r.log);
      check(!errors.length, '3: без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
