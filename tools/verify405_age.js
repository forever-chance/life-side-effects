// Проверки сборки 405 «Обучение по возрастам» (age405-data.js, age405.js).
//   node tools/verify405_age.js          — с индексом цен 294
//   INF=off node tools/verify405_age.js  — без индекса
//   BASE=1 — index.html без файлов 405: проверки падают.
//   SHOTS=папка — скриншоты. ONLY=0,1… — разделы. PHONE=0 — без телефона.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. Флаги систем — как у игрока (все включены).
//  0. Подключение и данные: порядок файлов, офлайн-список, кэш, LIVE_DATA, release-suite, без Math.random,
//     lookbehind, верхних let/var и записи в s; у каждого пункта — проводник (вопрос 404 или свой) или своя кнопка;
//     тексты пунктов не повторяются; копия текстов для владелицы.
//  1. Без флага (__learn403On) — как раньше: 40 мес. жизни с рождения с файлами 405 и без — s побайтово; в окне
//     «Мир размером с дом» нет блока, у часов нет кнопки.
//  2. Жизнь с рождения (ход по месяцам) на широком экране: 3, 6, 9, 14, 15, 16, 17 лет — в окне возраста (или в окне
//     кнопки «Новое в N лет» у часов) блок «Что теперь можно» вне .options; каждая «Показать, где это» настоящими
//     кликами (по кнопке, дальше — по центру рамки) доводит проводником до цели («Готово», рамка на цели). Отрисовка
//     и блок не тратят Math.random и не пишут в s. В 6 лет — пометка «Новое в 6 лет» у панели (окно этого возраста)
//     и тур «Школа» после проводника (режим «первые три — сами»), пройденный — в life403-learn.
//  3. 18 и 67 лет: «С чего начать» из окна «На собственный риск»; «Пенсия» и «Вложения» из окна 67 лет до цели.
//     Режимы: «не показывать» — ни кнопки у часов, ни тура «Школа»; «предлагать» — плашка «Впервые здесь?».
//  4. Телефон 390×844: 3 и 9 лет — блок и проводник до цели, пузырь в экране.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO405 = INDEX0.replace(/<script src="age405(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO405 : INDEX0;
const SHOTS = process.env.SHOTS || '';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, +(process.env.LONG || 1500)) : '')); };
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };
const FLAGS = [...new Set((fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).map(f => D(f)).join('\n').match(/window\.__[a-zA-Z0-9]*On\b/g) || []).map(x => x.slice(7)))];

async function page(browser, { seed = 405, index = INDEX, vp = WIDE, flag = true, mode = null } = {}) {
  const mobile = vp.width < 600;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(([inf, flags]) => { if (inf === 'off') window.__inf294Off = true; for (const f of flags) window[f] = true; }, [process.env.INF || '', flag ? FLAGS : []]);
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
  await pg.evaluate(([seed, mode]) => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', '0'); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if (typeof L403 !== 'undefined' && L403.cur) end403();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__to = a => { let n = 0; while (s.age < a && n++ < 300) __month(); __close(); s.clock.running = false; s.clock.resumeAfterChoice = false; render(); };
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__ms = a => { const n = life61().notices.find(n => n.type === 'milestone166' && n.milestoneAge === a); if (!n) return false; if ($('#modal').open) closeModal(); showMilestone166(n); return true; };
    window.localStorage.setItem('life403-learn', JSON.stringify({ v: 1, mode, seen: { main18: 1, main0: 1 }, later: {}, n: 0 }));
    render();
    window.SNAP = (drop = []) => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' || drop.includes(k) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
  }, [seed, mode]);
  await pg.waitForTimeout(150);
  return { pg, ctx, errors };
}
const shot = async (pg, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const tip = pg => pg.evaluate(() => { const t = document.querySelector('#learn403 .tip403'); return t ? t.innerText.replace(/\s+/g, ' ') : null; });
const geo = pg => pg.evaluate(() => {
  const fr = document.querySelector('#learn403 .fr403'), tp = document.querySelector('#learn403 .tip403');
  const W = innerWidth, H = innerHeight, f = fr && fr.getBoundingClientRect(), t = tp && tp.getBoundingClientRect();
  return { frame: !!f, inView: !t || (t.left >= 0 && t.top >= 0 && t.right <= W + 1 && t.bottom <= H + 1) };
});
async function clickFrame(pg) {
  const pt = await pg.evaluate(() => {
    const fr = document.querySelector('#learn403 .fr403'); if (!fr) return null;
    const f = fr.getBoundingClientRect(), tp = document.querySelector('#learn403 .tip403')?.getBoundingClientRect();
    for (const fy of [.5, .3, .7]) for (const fx of [.5, .25, .75, .1, .9]) {
      const x = f.left + f.width * fx, y = f.top + f.height * fy;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
      if (tp && x >= tp.left && x <= tp.right && y >= tp.top && y <= tp.bottom) continue;
      return { x, y };
    }
    return null;
  });
  if (!pt) return false;
  await pg.mouse.click(pt.x, pt.y); await pg.waitForTimeout(340); return true;
}
// Блок «Что теперь можно» в открытом окне.
const block = pg => pg.evaluate(() => {
  const d = document.getElementById('modal'), b = d && d.open && d.querySelector('.age405');
  if (!b) return null;
  return { text: b.innerText.replace(/\s+/g, ' '), outside: !b.closest('.options') && !!b.nextElementSibling && b.compareDocumentPosition(d.querySelector('.options')) === 4,
    go: [...b.querySelectorAll('button.go405')].map(x => x.textContent.trim()), why: [...b.querySelectorAll('.why405')].map(x => x.textContent.trim()), h2: d.querySelector('h2').textContent };
});
// Открыть окно возраста (веха 166) или нажать кнопку у часов; вернуть, что открылось.
async function openAge(pg, age) {
  const ms = await pg.evaluate(a => __ms(a), age);
  if (ms) return 'window';
  const chip = await pg.$('.age405-chip');
  if (!chip) return '';
  await chip.click(); await pg.waitForTimeout(250); return 'chip';
}
// Пройти k-ю кнопку «Показать, где это» кликами до «Готово».
async function walkGo(pg, k) {
  const out = { reached: false, path: [], frame: false, inView: true };
  const g = (await pg.$$('#modal .age405 button.go405'))[k];
  if (!g) return out;
  await g.click(); await pg.waitForTimeout(360);
  for (let i = 0; i < 9; i++) {
    const t = await tip(pg); const gg = await geo(pg);
    out.path.push((t || '-').slice(0, 90)); if (!gg.inView) out.inView = false;
    if (t && /Готово/.test(t)) { out.reached = true; out.frame = gg.frame; out.end = t; break; }
    if (!t || !(await clickFrame(pg))) break;
  }
  return out;
}
const reset = pg => pg.evaluate(() => { if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal(); s.clock.running = false; });
// Отрисовка и блок: Math.random не тратится, s не меняется.
const quietDraw = pg => pg.evaluate(() => {
  const R = Math.random; let n = 0; Math.random = function () { n++; return R(); };
  const a = SNAP();
  try { decorate405(); blockHTML405('3'); blockHTML405('14'); render(); render(); } finally { Math.random = R; }
  return { n, same: a === SNAP() };
});

(async () => {
  console.log(BASE ? 'BASE: без файлов 405' : 'код: age405-data.js, age405.js');
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const f = order.indexOf('faq404.js'), ad = order.indexOf('age405-data.js'), a = order.indexOf('age405.js'), q = order.indexOf('fixes27590-data.js');
    check(!BASE && ad === f + 1 && a === ad + 1 && a < q && (o2 => ORD.tail(o2, o2.indexOf('age405.js'), o2.indexOf('fixes27590-data.js')))(order.filter(x => !/^divorce3971/.test(x))) /* 406: 397.1 влили после 405 — её файлы между age405 и fixes27590 допустимы */, '0. age405-data.js и age405.js — сразу после faq404.js, перед fixes27590*.js', order.slice(Math.max(0, f - 1), f + 4));
    check(!BASE && ORD.major('age405.js') === 405 && /age405:\s*405/.test(D('tools/order_check.js')), '0. order_check: LATE.age405 = 405');
    const off = JSON.parse(D('offline-assets.json'));
    check(!BASE && ['age405-data.js', 'age405.js'].every(x => off.includes(x)), '0. offline-assets: файлы 405');
    check(!BASE && /life-offline-317\.(22[8-9]|2[3-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.228 или новее)');
    check(!BASE && /age405-data\.js\?v=4(0[5-9]|[1-9]\d)/.test(INDEX0) && /age405\.js\?v=405/.test(INDEX0) && /learn403\.css\?v=4(0[5-9]|[1-9]\d)/.test(INDEX0) /* 420: поднятые позже ?v */, '0. ?v=405 у новых файлов, learn403.css — 405 или новее');
    const src = BASE ? '' : (D('age405.js') + D('age405-data.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$]+\s*=[^=]/.test(src), '0. без Math.random, lookbehind, верхних let/var и записи в s');
    check(!BASE && /'age405-data\.js'/.test(D('tools/text_audit.py')), '0. тексты — в LIVE_DATA text_audit');
    check(!BASE && /verify405_age/.test(D('docs/handoff/release-suite.sh')), '0. тест — в release-suite');
    check(!BASE && fs.existsSync(path.join(ROOT, 'docs/plans/tutorial/texts-405.md')), '0. копия текстов для владелицы — docs/plans/tutorial/texts-405.md');
    if (!BASE) {
      const vm = require('vm'); const box = { F404: { tr: {}, sec: () => ({}), hub: () => ({}), opt: () => ({}) } }; vm.createContext(box);
      vm.runInContext(D('age405-data.js').replace(/^const (\w+)=/gm, 'this.$1='), box);
      const fq = { faq404Q: [], F404: box.F404, learn403T: { guides: { jobs: { steps: ['', ''] } } } }; vm.createContext(fq);
      vm.runInContext(D('faq404-data.js').replace(/^const (\w+)=/gm, 'this.$1='), fq);
      const ids = new Set([...fq.faq404Q.map(x => x.id), ...box.age405Q.map(x => x.id)]);
      const items = Object.entries(box.age405T.ages).flatMap(([k, A]) => A.items.map(it => ({ k, ...it })));
      const bad = items.filter(it => !(it.act ? ['start', 'auto'].includes(it.act) : !it.go || ids.has(it.go)));
      check(!bad.length && items.length >= 20, '0. у каждого пункта — существующий проводник или своя кнопка', bad);
      const txt = items.map(it => it.t);
      check(new Set(txt).size === txt.length, '0. тексты пунктов не повторяются');
      const keys = [...box.age405Cfg.chip, ...box.age405Cfg.win];
      check(keys.every(k => box.age405T.ages[k]) && Object.keys(box.age405T.ages).every(k => keys.includes(k)), '0. у каждого возраста — кнопка у часов или окно вехи', keys);
      check(box.age405Q.every(q => q.id.startsWith('a405') && q.q && q.ans && q.end) && new Set(box.age405Q.map(q => q.id)).size === box.age405Q.length, '0. свои проводники — id a405…, вопрос, ответ, цель');
      const md = D('docs/plans/tutorial/texts-405.md');
      check(txt.every(t => md.includes(t)), '0. texts-405.md — все пункты', txt.filter(t => !md.includes(t)).slice(0, 3));
    }
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const snaps = [];
      for (const index of [INDEX0, NO405]) {
        const { pg, ctx, errors } = await page(browser, { flag: false, index });
        const out = await pg.evaluate(() => {
          for (let i = 0; i < 40; i++) { __month(); render(); }
          const chip = !!document.querySelector('.age405-chip,.new405');
          const n = life61().notices.find(n => n.type === 'milestone166' && n.milestoneAge === 3);
          if (n) showMilestone166(n);
          const blk = !!document.querySelector('#modal .age405'); if ($('#modal').open) closeModal();
          familyHub65(); const fam = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim().slice(0, 20)); closeModal();
          return { snap: SNAP(), chip, blk, ms: !!n, fam, ls: window.localStorage.getItem('life403-learn') };
        });
        snaps.push(out); if (errors.length) console.log('  ошибки:', errors.slice(0, 3));
        await ctx.close();
      }
      check(snaps[0].snap === snaps[1].snap, '1. без флага: 40 мес. жизни с рождения с файлами 405 и без — s побайтово');
      check(snaps[0].ms && !snaps[0].blk && !snaps[0].chip && JSON.stringify(snaps[0].fam) === JSON.stringify(snaps[1].fam), '1. без флага: окно «Мир размером с дом» без блока, у часов и панелей ничего, «Детство и семья» прежнее', snaps[0]);
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { vp: WIDE });
      const PLAN = { 3: 2, 6: 3, 9: 1, 14: 3, 15: 1, 16: 2, 17: 2 };
      for (const age of Object.keys(PLAN).map(Number)) {
        await pg.evaluate(a => __to(a), age); await pg.waitForTimeout(120);
        if (age === 6) {
          const pl = await pg.evaluate(() => { const b = document.querySelector('.new405'); return b ? { t: b.textContent, hid: !!document.querySelector('.new351.hid405') } : null; });
          check(!!pl && /^Новое в 6 лет$/.test(pl.t) && pl.hid, '2. 6 лет: у панели, открывшейся с возрастом, — «Новое в 6 лет» (пометка 351 — в DOM, не видна)', pl);
          if (pl) { await pg.click('.new405'); await pg.waitForTimeout(250); const b = await block(pg); check(!!b && /Чужие правила/.test(b.h2) && b.go.length >= 2, '2. «Новое в 6 лет» — окно этого возраста с блоком', b); await shot(pg, '405_wide_new_panel'); await reset(pg); }
        }
        const qd = await quietDraw(pg);
        check(qd.n === 0 && qd.same, '2. ' + age + ' лет: отрисовка и блок без Math.random и без записи в s', qd);
        if (age === 9) await shot(pg, '405_wide_chip9');
        const how = await openAge(pg, age);
        const b = await block(pg);
        check(!!how && !!b && b.outside && b.go.length >= PLAN[age] && /Что теперь можно/i.test(b.text), '2. ' + age + ' лет: ' + (how === 'chip' ? 'кнопка «Новое в ' + age + ' лет» у часов → окно' : 'окно возраста') + ' с блоком «Что теперь можно» вне вариантов, «Показать, где это» × ' + PLAN[age], { how, b });
        if (age === 3) await shot(pg, '405_wide_age3_window');
        if (age === 9) { await reset(pg); const c = await pg.evaluate(() => { render(); const b = document.querySelector('.age405-chip'); return b && b.textContent; }); check(c === null, '2. 9 лет: нажатая кнопка у часов больше не показывается', c); await pg.evaluate(() => ageMenu405('9')); }
        const n = b ? b.go.length : 0;
        for (let k = 0; k < n; k++) {
          if (k > 0) { await reset(pg); await pg.evaluate(a => { if (!__ms(a)) ageMenu405(String(a)); }, age); await pg.waitForTimeout(150); }
          const w = await walkGo(pg, k);
          check(w.reached && w.inView, '2. ' + age + ' лет · «Показать, где это» №' + (k + 1) + ' — кликами по рамке до цели', w);
          if (age === 6 && k === 0) {
            await shot(pg, '405_wide_school_guide');
            await pg.click('#learn403 [data-a403="done404"]'); await pg.waitForTimeout(250);
            await pg.click('.center nav.path-nav button[onclick*="education"]'); await pg.waitForTimeout(450);
            const t0 = await tip(pg); const steps = [];
            for (let i = 0; i < 6; i++) { const t = await tip(pg); if (!t) break; steps.push(t.slice(0, 40)); if (i === 1) await shot(pg, '405_wide_school_tour'); const nx = await pg.$('#learn403 [data-a403="next"]'); if (!nx) break; await nx.click(); await pg.waitForTimeout(220); }
            const seen = await pg.evaluate(() => JSON.parse(window.localStorage.getItem('life403-learn') || '{}').seen || {});
            check(t0 && /^ШКОЛА/i.test(t0) && steps.length === 5 && seen.school405 === 1, '2. 6 лет: после проводника нажатие в «Моя учёба» — тур «Школа» (5 шагов), пройденный — в life403-learn', { t0, steps, seen });
          }
          await reset(pg);
        }
      }
      check(!errors.length, '2. без ошибок', errors.slice(0, 5));
      await ctx.close();
    }
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { vp: WIDE });
      await pg.evaluate(() => { __grow(17); __to(18); __ms(18); });
      const b18 = await block(pg);
      check(!!b18 && /На собственный риск/.test(b18.h2) && b18.go.includes('С чего начать'), '3. 18 лет: в окне «На собственный риск» — «С чего начать»', b18);
      if (b18) { await pg.click('#modal .age405 button.go405'); await pg.waitForTimeout(250); }
      const h = await pg.evaluate(() => $('#modal').open ? $('#modal h2').textContent : '');
      check(/С чего начать/.test(h), '3. «С чего начать» — карточка старта 403', h);
      await reset(pg);
      await pg.evaluate(() => { __grow(66); s.job = null; __to(67); __ms(67); });
      const b67 = await block(pg);
      check(!!b67 && /свой ритм/.test(b67.h2) && b67.go.length === 2, '3. 67 лет: в окне «Время выбирать свой ритм» — пенсия и вложения', b67);
      for (let k = 0; k < 2; k++) {
        if (k) { await reset(pg); await pg.evaluate(() => __ms(67)); }
        const w = await walkGo(pg, k);
        check(w.reached, '3. 67 лет · ' + ['«Пенсия и пособия»', '«Вложения»'][k] + ' — кликами до цели', w);
      }
      await reset(pg);
      check(!errors.length, '3. без ошибок', errors.slice(0, 5));
      await ctx.close();
      // режимы обучения
      for (const mode of ['off', 'offer']) {
        const { pg, ctx, errors } = await page(browser, { vp: WIDE, mode });
        await pg.evaluate(() => __to(6));
        const chip6 = await pg.evaluate(() => { __to(9); return !!document.querySelector('.age405-chip'); });
        await pg.click('.center .tabs button[onclick*="trajectory"]'); await pg.waitForTimeout(300);
        await pg.click('.center nav.path-nav button[onclick*="education"]'); await pg.waitForTimeout(450);
        const r = await pg.evaluate(() => ({ tour: !!(typeof L403 !== 'undefined' && L403.cur), plate: document.querySelector('.plate403')?.dataset.key || '' }));
        if (mode === 'off') check(!chip6 && !r.tour && !r.plate, '3. режим «не показывать»: ни кнопки у часов, ни тура «Школа»', { chip6, r });
        else { check(chip6 && !r.tour && r.plate === 'school405', '3. режим «предлагать»: кнопка у часов есть, «Школа» — плашкой «Впервые здесь?»', { chip6, r }); await shot(pg, '405_wide_school_plate'); }
        check(!errors.length, '3. ' + mode + ': без ошибок', errors.slice(0, 5));
        await ctx.close();
      }
    }
    if (want(4) && process.env.PHONE !== '0') {
      const { pg, ctx, errors } = await page(browser, { vp: PHONE });
      for (const age of [3, 9]) {
        await pg.evaluate(a => __to(a), age); await pg.waitForTimeout(120);
        if (age === 9) await shot(pg, '405_phone_chip9');
        const how = await openAge(pg, age);
        const b = await block(pg);
        check(!!how && !!b && b.go.length >= 1, '4. телефон · ' + age + ' лет: блок «Что теперь можно»', { how, b });
        if (age === 9) {
          await pg.evaluate(() => { const b = document.querySelector('#modal .age405'); if (b) b.scrollIntoView({ block: 'center' }); });
          await pg.waitForTimeout(100); await shot(pg, '405_phone_age9_block');
        }
        const w = await walkGo(pg, 0);
        if (age === 9) await shot(pg, '405_phone_guide_gig');
        check(w.reached && w.inView, '4. телефон · ' + age + ' лет: проводник кликами до цели, пузырь в экране', w);
        await reset(pg);
      }
      check(!errors.length, '4. без ошибок', errors.slice(0, 5));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение в проверке', String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
