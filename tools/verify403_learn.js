// Проверки сборки 403 «Обучение: движок, новый старт, туры по разделам» (learn403-data.js, learn403.js, learn403.css).
//   node tools/verify403_learn.js          — с индексом цен 294
//   INF=off node tools/verify403_learn.js  — без индекса
//   BASE=1 — index.html без файлов 403: проверки обучения падают.
//   SHOTS=папка — скриншоты (по умолчанию не пишутся). ONLY=0,1… — разделы.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок файлов, офлайн-список, кэш, без Math.random, lookbehind, верхних let/var и записи в s.
//  1. Без флага (__learn403On) — как раньше: 24 мес. жизни с файлами и без — s побайтово, «Помощь» и обучение 180
//     прежние, в localStorage нет 'life403-learn'.
//  2. Старт с 18: после «Понятно» — тур «Первые шаги» (5 шагов) настоящими кликами на 1440×900 и 390×844: каждая
//     рамка — вокруг цели, пузырь в экране, на телефоне нужная панель открывается сама; дальше «С чего начать».
//     s после тура — как после прежнего пропуска обучения 180 (кроме s.onboarding180 и панели).
//  3. Проводник «Найти работу» — кликами по рамке до вакансий; «Перейти сразу».
//  4. Туры по разделам: первые три сами (Учёба, Документы и переезд, Финансы), дальше — плашка «Впервые здесь?»;
//     «Не сейчас» — не появляется снова; «Пройти обучение» — тур; «Больше не предлагать» — режим «не показывать».
//     Отрисовка не пишет в s, Math.random не тратится, тур в окне — внутри #modal, переживает render.
//  5. «Помощь»: новые пункты, «Показывать игровые подсказки · выкл.» прячет «?», Esc закрывает тур, старт с рождения.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO403 = INDEX0.replace(/<link rel="stylesheet" href="learn403\.css[^"]*">/g, '').replace(/<script src="learn403(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO403 : INDEX0;
const SHOTS = process.env.SHOTS || '';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };

async function page(browser, { seed = 403, index = INDEX, vp = WIDE, startAge = '18', country = 'ru', flag = true, skip = false } = {}) {
  const mobile = vp.width < 600;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(([inf, flag]) => { if (inf === 'off') window.__inf294Off = true; if (flag) window.__learn403On = true; }, [process.env.INF || '', flag]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, startAge, country, skip]) => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', startAge); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    window.SNAP = (drop = []) => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' || drop.includes(k) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.DIFF = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else out.push(p + ': ' + String(JSON.stringify(x)).slice(0, 80) + ' → ' + String(JSON.stringify(y)).slice(0, 80)); }; walk(A, B, 's'); return out; };
    window.__rnd = 0; const R = Math.random; window.__R = R;
    if (skip) {
      try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if (typeof L403 !== 'undefined' && L403.cur) end403();
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    }
  }, [seed, startAge, country, skip]);
  await pg.waitForTimeout(150);
  return { pg, ctx, errors };
}
const shot = async (pg, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const tip = pg => pg.evaluate(() => { const t = document.querySelector('#learn403 .tip403'); return t ? t.innerText.replace(/\s+/g, ' ') : null; });
// Рамка вокруг цели, пузырь в экране.
const geo = pg => pg.evaluate(() => {
  const fr = document.querySelector('#learn403 .fr403'), tp = document.querySelector('#learn403 .tip403');
  const W = innerWidth, H = innerHeight, r = x => x && x.getBoundingClientRect();
  const f = r(fr), t = r(tp);
  const inView = t && t.left >= 0 && t.top >= 0 && t.right <= W + 1 && t.bottom <= H + 1;
  return { frame: f && { x: f.left, y: f.top, w: f.width, h: f.height }, tip: t && { x: t.left, y: t.top, w: t.width, h: t.height }, inView, inModal: !!document.querySelector('#modal #learn403'), panel: s.ui05.panel, W, H };
});
async function clickSel(pg, sel) { const b = await pg.$(sel); if (!b) return false; await b.click(); await pg.waitForTimeout(260); return true; }
// Настоящий клик по центру рамки (цель под ней — рамка и затемнения прозрачны для кликов).
async function clickFrame(pg) {
  const g = await geo(pg); if (!g.frame) return false;
  await pg.mouse.click(g.frame.x + g.frame.w / 2, g.frame.y + g.frame.h / 2); await pg.waitForTimeout(400); return true;
}

(async () => {
  console.log(BASE ? 'BASE: без файлов 403' : 'код: learn403-data.js, learn403.js, learn403.css');
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const j = order.indexOf('learn403.js'), jd = order.indexOf('learn403-data.js'), q = order.indexOf('fixes27590-data.js'), f = order.indexOf('forks306.js'), k = order.indexOf('fixes3956.js');
    check(!BASE && jd > k && j === jd + 1 && j < q && q < f, '0. learn403-data.js и learn403.js — после fixes3956.js, перед fixes27590*.js и forks306.js', order.slice(Math.max(0, j - 3), j + 3));
    check(!BASE && /oil39320\.css[^"]*"><link rel="stylesheet" href="learn403\.css\?v=4\d\d[\d.]*">/.test(INDEX0), '0. learn403.css — после oil39320.css');
    check(!BASE && ORD.major('learn403.js') === 403 && /learn403:\s*403/.test(D('tools/order_check.js')), '0. order_check: LATE.learn403 = 403');
    const off = JSON.parse(D('offline-assets.json'));
    check(!BASE && ['learn403-data.js', 'learn403.js', 'learn403.css'].every(x => off.includes(x)), '0. offline-assets: файлы 403');
    check(!BASE && /life-offline-317\.(22[3-9]|2[3-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.223 или новее)');
    const src = BASE ? '' : (D('learn403.js') + D('learn403-data.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$]+\s*=[^=]/.test(src), '0. без Math.random, lookbehind, верхних let/var и записи в s');
    check(!BASE && /'learn403-data\.js'/.test(D('tools/text_audit.py')), '0. тексты — в LIVE_DATA text_audit');
    check(!BASE && /verify403_learn/.test(D('docs/handoff/release-suite.sh')), '0. тест — в release-suite');
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      // Без флага — как раньше.
      const snaps = [];
      for (const index of [INDEX0, NO403]) {
        const { pg, ctx, errors } = await page(browser, { flag: false, index, skip: true, startAge: '18' });
        const out = await pg.evaluate(async () => {
          for (let i = 0; i < 24; i++) { __month(); render(); }
          helpMenu180(); const help = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim()); closeModal();
          financeMenu(); await new Promise(r => setTimeout(r, 30)); closeModal();
          return { snap: SNAP(), ls: window.localStorage.getItem('life403-learn'), help, layer: !!document.querySelector('#learn403,.plate403') };
        });
        snaps.push(out); if (errors.length) console.log('  ошибки:', errors.slice(0, 3));
        await ctx.close();
      }
      check(snaps[0].snap === snaps[1].snap, '1. без флага: 24 мес. жизни с файлами 403 и без — s побайтово');
      check(snaps[0].ls === null && !snaps[0].layer, '1. без флага: ни слоя, ни плашки, ни life403-learn в localStorage');
      check(JSON.stringify(snaps[0].help) === JSON.stringify(snaps[1].help), '1. без флага: «Помощь» прежняя', snaps[0].help);
      // Обучение 180 без флага — прежнее (тесты зовут finishStartup180 / endTutorial180).
      const { pg, ctx } = await page(browser, { flag: false });
      const t180 = await pg.evaluate(() => { finishStartup180(false); const a = tutorialActive180(); endTutorial180('skipped'); return { a, b: tutorialActive180(), st: s.onboarding180.status, layer: !!document.querySelector('#learn403') }; });
      check(t180.a && !t180.b && t180.st === 'skipped' && !t180.layer, '1. без флага: обучение 180 прежнее (finishStartup180 → активно, endTutorial180 → skipped)', t180);
      await ctx.close();
    }
    if (want(2)) {
      // s после «Понятно» без флага (прежний пропуск) — эталон.
      const ref = await (async () => { const { pg, ctx } = await page(browser, { flag: false }); const v = await pg.evaluate(() => { finishStartup180(false); endTutorial180('skipped'); return SNAP(['onboarding180', 'ui05']); }); await ctx.close(); return v; })();
      for (const vp of [WIDE, PHONE]) {
        const tag = vp === WIDE ? 'wide' : 'phone';
        const { pg, ctx, errors } = await page(browser, { vp });
        await shot(pg, '403_' + tag + '_0start');
        await clickSel(pg, '#modal .options button');
        const steps = [];
        for (let i = 0; i < 7; i++) {
          const t = await tip(pg); if (!t) break;
          const g = await geo(pg);
          const near = await pg.evaluate(() => {
            const c = L403.cur; if (!c) return null; const st = c.def.steps[c.list[c.j]];
            const el = find403(st.t); if (!el) return { found: false };
            const r = el.getBoundingClientRect(), f = document.querySelector('#learn403 .fr403').getBoundingClientRect();
            return { found: true, inside: f.left <= r.left + 1 && f.top <= r.top + 1 && f.right >= r.right - 1 && f.bottom >= r.bottom - 1 };
          });
          steps.push({ t: t.slice(0, 40), inView: g.inView, near, panel: g.panel });
          await shot(pg, '403_' + tag + '_' + (i + 1));
          const nb = await pg.$('#learn403 [data-a403="next"], #learn403 [data-a403="start"]'); if (!nb) break;
          await nb.click(); await pg.waitForTimeout(260);
        }
        check(steps.length === 5 && steps.every(x => x.inView && x.near && x.near.found && x.near.inside), '2. ' + tag + ': тур «Первые шаги» — 5 шагов, рамка вокруг цели, пузырь в экране', steps);
        if (vp === PHONE) check(steps[1] && steps[1].panel === 'right' && steps[0].panel === 'center', '2. телефон: «Ожидают ответа» — панель «Действия» открылась сама', steps.map(x => x.panel));
        const card = await pg.evaluate(() => ({ open: $('#modal').open, h: $('#modal h2')?.textContent, kind: $('#modal [data-kind]')?.dataset.kind, lead: $('#modal .lead403')?.textContent || '', main: [...document.querySelectorAll('#modal .main273 button')].map(b => optLabel273(b)), layer: !!document.querySelector('#learn403'), panel: s.ui05.panel, st: s.onboarding180.status, act: tutorialActive180() }));
        check(card.open && card.h === 'С чего начать' && card.kind === 'start403' && /ничего не нажимать|самостоятельность/i.test(card.lead) && card.main.includes('Найти работу'), '2. ' + tag + ': карточка «С чего начать» — «можно ничего не нажимать» на виду, главные — проводники', card);
        check(!card.layer && card.st === 'finished' && !card.act && card.panel === 'center', '2. ' + tag + ': тур кончился, обучение 180 не запускалось, панель вернулась', card);
        await shot(pg, '403_' + tag + '_card');
        await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(x => optLabel273(x) === 'Закрыть'); if (b) b.setAttribute('data-t403', 'x'); });
        await clickSel(pg, '#modal [data-t403="x"]');
        const snap = await pg.evaluate(() => { if ($('#modal').open) closeModal(); return SNAP(['onboarding180', 'ui05']); });
        check(snap === ref, '2. ' + tag + ': s после тура — как после прежнего пропуска обучения (кроме onboarding180 и панели)', snap === ref ? '' : await pg.evaluate(([a, b]) => DIFF(a, b), [ref, snap]));
        const ls = await pg.evaluate(() => JSON.parse(localStorage.getItem('life403-learn')));
        check(ls && ls.seen.main18 === 1 && ls.v === 1, '2. ' + tag + ': пройденное — в window.localStorage life403-learn', ls);
        check(!errors.length, '2. ' + tag + ': без ошибок', errors);
        if (vp === PHONE) {
          // 3. Проводник «Найти работу» — кликами по рамке (карточку — снова, как из «Помощи»).
          await pg.evaluate(() => startCard403()); await pg.waitForTimeout(100);
          await clickSel(pg, '#modal .main273 button');
          const path3 = [];
          for (let i = 0; i < 5; i++) {
            const t = await tip(pg); path3.push((t || '').slice(0, 60));
            if (!t || /Готово/.test(t)) break;
            const g = await geo(pg); if (!g.frame || !g.inView) { path3.push('нет рамки'); break; }
            await shot(pg, '403_phone_guide_' + i);
            await clickFrame(pg); path3.push('run=' + (await pg.evaluate(() => s.clock.running)));
          }
          const g3 = await pg.evaluate(() => ({ tab, sec: s.path16.view.section, run: s.clock.running }));
          check(/Готово/.test(path3[path3.length - 1]) && g3.tab === 'trajectory' && g3.sec === 'vacancies58' && !g3.run, '3. телефон: проводник «Найти работу» — три клика по рамке до вакансий, время стоит', { path3, g3 });
          await shot(pg, '403_phone_guide_done');
          await clickSel(pg, '#learn403 [data-a403="close"]');
        }
        await ctx.close();
      }
      // «Перейти сразу» — на широком экране.
      const { pg, ctx } = await page(browser, { skip: true });
      await pg.evaluate(() => startCard403());
      await pg.waitForTimeout(100);
      await clickSel(pg, '#modal .main273 button:nth-child(2)');
      const seen = [];
      for (let i = 0; i < 4; i++) { const t = await tip(pg); seen.push((t || '').slice(0, 50)); if (!t || /Готово/.test(t)) break; if (!(await clickSel(pg, '#learn403 [data-a403="jump"]'))) break; }
      const g = await pg.evaluate(() => ({ tab, sec: s.path16.view.section }));
      check(/Готово/.test(seen[seen.length - 1]) && g.sec === 'admission58', '3. «Поступить учиться» — «Перейти сразу» доводит до каталога программ', { seen, g });
      await ctx.close();
    }
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { skip: true });
      await pg.evaluate(() => { window.localStorage.setItem('life403-learn', JSON.stringify({ v: 1, mode: null, seen: { main18: 1, attention58: 1 }, later: {}, n: 0 })); });
      const s0 = await pg.evaluate(() => SNAP(['ui05', 'path16', 'finance32'])); // finance32 заводит само окно «Финансы» (как нажатие игрока)
      // Траектория → Учёба: первый тур сам.
      await clickSel(pg, '.center .tabs button[onclick*="trajectory"]');
      await pg.waitForTimeout(250);
      let t = await tip(pg);
      check(t && /учёба/i.test(t), '4. первый заход в «Траекторию → Учёба» — тур сам', t);
      // Отрисовка не пишет и не тратит случайных чисел.
      const pure = await pg.evaluate(async () => {
        const a = SNAP(); let n = 0; const R = Math.random; Math.random = function () { n++; return R(); };
        for (let i = 0; i < 5; i++) render(); draw403(); scan403(); await new Promise(r => requestAnimationFrame(() => r()));
        Math.random = R; return { same: a === SNAP(), n, layer: !!document.querySelector('#learn403 .tip403') };
      });
      check(pure.same && pure.n === 0 && pure.layer, '4. тур переживает 5 render(), отрисовка не пишет в s и не тратит Math.random', pure);
      for (let i = 0; i < 6; i++) { if (!(await clickSel(pg, '#learn403 [data-a403="next"]'))) break; }
      check(!(await tip(pg)), '4. тур «Учёба» пройден кнопками «Далее»');
      // Документы и переезд — второй.
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'mobility\'"]');
      await pg.waitForTimeout(200);
      t = await tip(pg);
      check(t && /документы и переезд/i.test(t), '4. второй — «Документы и переезд» сам', t);
      await shot(pg, '403_wide_mobility');
      await clickSel(pg, '#learn403 [data-a403="close"]');
      // Финансы — третий, тур в окне внутри #modal.
      await clickSel(pg, 'section.action-hub65 button[onclick*="financeHub65"]');
      await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal .options button')].find(x => /^Бюджет/.test(optLabel273(x))); b.setAttribute('data-t403', '1'); });
      await clickSel(pg, '#modal [data-t403]');
      await pg.waitForTimeout(250);
      t = await tip(pg); const gf = await geo(pg);
      check(t && /финансы/i.test(t) && gf.inModal && gf.inView, '4. третий — «Финансы» сам, слой внутри #modal, пузырь в экране', { t, gf });
      await shot(pg, '403_wide_finance');
      const ren = await pg.evaluate(() => { render(); return new Promise(r => requestAnimationFrame(() => r(!!document.querySelector('#modal #learn403 .tip403')))); });
      check(ren, '4. тур в окне переживает render()');
      await clickSel(pg, '#learn403 [data-a403="next"]');
      await pg.evaluate(() => closeModal()); await pg.waitForTimeout(200);
      check(!(await tip(pg)), '4. окно закрыто — тур окна кончился');
      // Четвёртый раздел — плашка «Впервые здесь?», не тур.
      await clickSel(pg, 'section.home-panel59 button[onclick*="housingMenu"]');
      await pg.waitForTimeout(250);
      const pl = await pg.evaluate(() => ({ plate: document.querySelector('#modal .plate403')?.innerText.replace(/\s+/g, ' '), tour: !!L403.cur, choose: !!document.querySelector('.plate403 [onclick*="choose"]') }));
      check(pl.plate && /Впервые здесь/.test(pl.plate) && /Пройти обучение/.test(pl.plate) && !pl.tour && !pl.choose, '4. четвёртый раздел («Жильё») — плашка «Впервые здесь? Пройти обучение», без choose()', pl);
      await shot(pg, '403_wide_plate');
      await clickSel(pg, '.plate403 [data-a403="later"]');
      check(!(await pg.$('.plate403')), '4. «Не сейчас» — плашка ушла');
      await pg.evaluate(() => closeModal());
      await clickSel(pg, 'section.home-panel59 button[onclick*="housingMenu"]'); await pg.waitForTimeout(250);
      check(!(await pg.$('.plate403')) && !(await tip(pg)), '4. снова «Жильё» — плашка не появляется повторно');
      await pg.evaluate(() => closeModal());
      // Работа — плашка; «Пройти обучение» — тур.
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'jobs\'"]'); await pg.waitForTimeout(250);
      check(!!(await pg.$('.center .plate403')), '4. «Работа» — плашка над разделом');
      await shot(pg, '403_wide_plate_jobs');
      await clickSel(pg, '.plate403 [data-a403="go"]');
      t = await tip(pg);
      check(t && /работа/i.test(t), '4. «Пройти обучение» — тур «Работа»', t);
      for (let i = 0; i < 6; i++) { if (!(await clickSel(pg, '#learn403 [data-a403="next"]'))) break; }
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'education\'"]');
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'jobs\'"]'); await pg.waitForTimeout(250);
      check(!(await pg.$('.plate403')) && !(await tip(pg)), '4. пройденный раздел — больше ни тура, ни плашки');
      // «Больше не предлагать».
      await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem('life403-learn')); delete o.seen['trajectory:jobs']; localStorage.setItem('life403-learn', JSON.stringify(o)); });
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'education\'"]');
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'jobs\'"]'); await pg.waitForTimeout(250);
      await clickSel(pg, '.plate403 [data-a403="never"]');
      const mode = await pg.evaluate(() => JSON.parse(localStorage.getItem('life403-learn')).mode);
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'education\'"]');
      await clickSel(pg, '.center nav.path-nav button[onclick*="\'jobs\'"]'); await pg.waitForTimeout(250);
      check(mode === 'off' && !(await pg.$('.plate403')), '4. «Больше не предлагать» — режим «не показывать», плашки нет', mode);
      // «Неделя не сходится» — тур окна по подписям (режим включаем обратно).
      await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem('life403-learn')); o.mode = 'auto'; localStorage.setItem('life403-learn', JSON.stringify(o)); openGate276({ label: 'Тест 403', hours: 300, area: 'plans', go: () => {} }); });
      await pg.waitForTimeout(150);
      await clickSel(pg, '#modal h2'); await pg.waitForTimeout(200); // нажатие игрока внутри окна
      const gt = await pg.evaluate(() => ({ t: document.querySelector('#learn403 .tip403')?.innerText.replace(/\s+/g, ' '), kind: $('#modal [data-kind]')?.dataset.kind }));
      check((gt.t && /неделя не сходится/i.test(gt.t)) || gt.kind !== 'gate276', '4. «Неделя не сходится» — тур окна', gt);
      await pg.evaluate(() => { if (L403.cur) end403(); closeModal(); });
      const s1 = await pg.evaluate(() => SNAP(['ui05', 'path16', 'finance32']));
      check(s0 === s1, '4. туры, проводник и плашки ничего не меняют в s (кроме панели и раздела траектории)', s0 === s1 ? '' : await pg.evaluate(([a, b]) => DIFF(a, b), [s0, s1]));
      check(!errors.length, '4. без ошибок', errors);
      await ctx.close();
    }
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { skip: true });
      const help = await pg.evaluate(() => { helpMenu180(); return [...document.querySelectorAll('#modal button')].map(b => (typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent).trim()); });
      check(['С чего начать', 'Обучение по разделам', 'Пройти обучение заново', 'Сбросить пройденное обучение'].every(x => help.includes(x)) && help.some(x => /^Обучение в разделах · /.test(x)), '5. «Помощь»: новые пункты обучения', help);
      await shot(pg, '403_wide_help');
      // Подсказки выключены — «?» 187 в окнах прячется.
      await pg.evaluate(() => { closeModal(); s.hintsDisabled180 = true; render(); financeMenu(); });
      await pg.waitForTimeout(100);
      const hid = await pg.evaluate(() => { const h = document.querySelector('#modal .hint-trigger187,#modal .context-hint180'); return { cls: document.documentElement.classList.contains('nohints403'), shown: h ? getComputedStyle(h).display !== 'none' : null }; });
      await pg.evaluate(() => { closeModal(); s.hintsDisabled180 = false; render(); });
      const back = await pg.evaluate(() => document.documentElement.classList.contains('nohints403'));
      check(hid.cls && hid.shown === false && !back, '5. «Показывать игровые подсказки · выкл.» прячет «?» в окнах, вкл. — возвращает', { hid, back });
      // «Обучение по разделам» → тур «Работа»; Esc закрывает.
      await pg.evaluate(() => toursMenu403()); await pg.waitForTimeout(80);
      await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(x => /^Работа/.test(optLabel273(x))); b.setAttribute('data-t403', '1'); });
      await clickSel(pg, '#modal [data-t403]'); await pg.waitForTimeout(300);
      const tr = await tip(pg);
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
      check(tr && /работа/i.test(tr) && !(await tip(pg)), '5. «Обучение по разделам» запускает тур, Esc его закрывает', tr);
      check(!errors.length, '5. без ошибок', errors);
      await ctx.close();
      // Старт с рождения — короткий тур и детская карточка.
      const b = await page(browser, { startAge: '0', vp: PHONE });
      await clickSel(b.pg, '#modal .options button');
      const n0 = [];
      for (let i = 0; i < 6; i++) { const t = await tip(b.pg); if (!t) break; n0.push(t.slice(0, 30)); const nb = await b.pg.$('#learn403 [data-a403="next"], #learn403 [data-a403="start"]'); if (!nb) break; await nb.click(); await b.pg.waitForTimeout(250); }
      const c0 = await b.pg.evaluate(() => ({ h: $('#modal').open && $('#modal h2').textContent, lead: $('#modal .lead403')?.textContent || $('#modal').innerText }));
      check(n0.length >= 3 && c0.h === 'С чего начать' && /растёте/.test(c0.lead), '5. старт с рождения: тур «Жизнь начинается» и детская «С чего начать»', { n0, c0 });
      await shot(b.pg, '403_phone_birth_card');
      await b.ctx.close();
    }
  } catch (e) { check(false, 'исключение в проверке', String(e && e.message || e).split('\n')[0]); } finally { await browser.close(); }
  console.log(`\nИтог: ${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
