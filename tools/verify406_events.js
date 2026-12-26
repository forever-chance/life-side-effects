// Проверки сборки 406 «Уроки по событиям» (event406-data.js, event406.js).
//   node tools/verify406_events.js          — с индексом цен 294
//   INF=off node tools/verify406_events.js  — без индекса
//   BASE=1 — index.html без файлов 406: проверки падают.
//   SHOTS=папка — скриншоты. ONLY=0,1… — разделы. PHONE=0 — без телефона. DOCS=1 — собрать texts-406.md и выйти.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. Флаги систем — как у игрока (все включены).
//  0. Подключение и данные: порядок файлов, офлайн-список, кэш, ?v, LIVE_DATA, release-suite, без Math.random,
//     lookbehind, верхних let/var и записи в s; у пунктов — существующие проводники; копия текстов для владелицы.
//  1. Без флага (__learn403On) — как раньше: 24 мес. жизни с 18 лет с файлами 406 и без — s побайтово; в окне
//     предложения партнёра нет урока, у часов нет кнопки.
//  2. Широкий экран: урок «Ребёнок» в окне «… предлагает подготовиться к родительству» — один раз (не при решении
//     героя 382), кнопки окна прежние и работают; «Показать, где это» кликами до цели (и из окна урока). Кнопки у часов:
//     первая работа (startJob16), первая аренда (rentHouse41), ребёнок дома (рождение), без работы (сокращение),
//     пенсия (retireNow283), утрата (смерть мамы) — окно урока и проводники до цели; свадьба — урок в карточке
//     wed359, остаётся при перерисовке окна. Отрисовка и урок не тратят Math.random и не пишут в s.
//  3. Режимы: «не показывать» — ни урока, ни кнопки; «предлагать» — урок свёрнут. «Помощь» → «Обучение по
//     разделам» → «Уроки по событиям» — список, урок открывается снова.
//  4. Телефон 390×844: урок в объявлениях аренды (ещё не снимали) и в окне предложения, проводник до цели, кнопка у
//     часов в экране.
const fs = require('fs'), path = require('path');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

function loadData() {
  const vm = require('vm');
  const box = { F404: { tr: {}, sec: () => ({}), hub: () => ({}), opt: () => ({}), home: {} } }; vm.createContext(box);
  vm.runInContext(D('event406-data.js').replace(/^const (\w+)=/gm, 'this.$1='), box);
  return box;
}
if (process.env.DOCS === '1') {
  const b = loadData(), T = b.event406T;
  const lines = ['# Уроки по событиям — тексты сборки 406', '', 'Собрано из event406-data.js (`DOCS=1 node tools/verify406_events.js`). Правьте data-файл, потом соберите заново.', '',
    'Урок приходит один раз: в окне события (блок «Как это устроено») или кнопкой «… — как это устроено →» у часов, пока событие свежее. Все уроки — «Помощь» → «Обучение по разделам» → «Уроки по событиям».', ''];
  for (const key of T.order) {
    const L = T.lessons[key];
    lines.push('## ' + L.title, '', '_Когда:_ ' + L.place + (L.age ? '; с ' + L.age + ' лет' : '') + '.', '', L.intro, '');
    for (const it of L.items) lines.push('- ' + it.t + (it.go ? ' — «Показать, где это» (' + it.go + ')' : ''));
    lines.push('');
  }
  lines.push('## Подписи', '');
  for (const [k, v] of Object.entries(T.ui)) lines.push('- ' + k + ': ' + v);
  for (const [k, v] of Object.entries(T.why)) lines.push('- why.' + k + ': ' + v);
  lines.push('', '## Свои проводники', '');
  for (const q of b.event406Q) lines.push('- ' + q.q + ' — ' + q.ans + ' ' + (q.end && q.end.x || ''));
  fs.writeFileSync(path.join(ROOT, 'docs/plans/tutorial/texts-406.md'), lines.join('\n') + '\n');
  console.log('docs/plans/tutorial/texts-406.md'); process.exit(0);
}

const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO406 = INDEX0.replace(/<script src="event406(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO406 : INDEX0;
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, +(process.env.LONG || 1500)) : '')); };
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };
const FLAGS = [...new Set((fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).map(f => D(f)).join('\n').match(/window\.__[a-zA-Z0-9]*On\b/g) || []).map(x => x.slice(7)))];

async function page(browser, { seed = 406, index = INDEX, vp = WIDE, flag = true, mode = null, age = 18 } = {}) {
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
  await pg.evaluate(([seed, mode, age]) => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', String(age)); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if (typeof L403 !== 'undefined' && L403.cur) end403();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__partner = () => { const P = __person('Партнер', 75, s.age + 2, 'm'); P.cohabit = true; P.married = true; P.partnerSince = s.year - 6; P.childrenWish = 'yes'; P.sceneFlags = P.sceneFlags || {}; P.inner.trust = 72; P.inner.strain = 8; P.orientation = 'hetero'; try { prefsOwn2772(P).kids = 2; } catch (e) {} return P; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__labels = () => [...document.querySelectorAll('#modal .options button, #modal button[onclick^="choose"]')].map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim().replace(/\s+/g, ' ').slice(0, 60));
    window.__learn = (mode, seen = {}) => window.localStorage.setItem('life403-learn', JSON.stringify({ v: 1, mode, seen: { main18: 1, main0: 1, ...seen }, later: {}, n: 3 }));
    __learn(mode);
    render();
    window.SNAP = (drop = []) => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' || drop.includes(k) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
  }, [seed, mode, age]);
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
// Урок в открытом окне.
const lesson = pg => pg.evaluate(() => {
  const d = document.getElementById('modal'), b = d && d.open && d.querySelector('details.lesson406');
  if (!b) return null;
  const opts = d.querySelector('.options');
  return { key: b.dataset.lesson406, open: b.open, text: b.innerText.replace(/\s+/g, ' '), outside: !b.closest('.options') && !b.closest('button'),
    go: [...b.querySelectorAll('button.go406')].map(x => x.textContent.trim()), why: [...b.querySelectorAll('.why406')].map(x => x.textContent.trim()), h2: d.querySelector('h2').textContent,
    beforeOpts: !!opts && !!(b.compareDocumentPosition(opts) & 4) };
});
// Пройти k-ю кнопку «Показать, где это» кликами до «Готово».
async function walkGo(pg, k) {
  const out = { reached: false, path: [], frame: false, inView: true };
  const g = (await pg.$$('#modal details.lesson406 button.go406'))[k];
  if (!g) return out;
  await g.click(); await pg.waitForTimeout(380);
  for (let i = 0; i < 10; i++) {
    const t = await tip(pg); const gg = await geo(pg);
    out.path.push((t || '-').slice(0, 90)); if (!gg.inView) out.inView = false;
    if (t && /Готово/.test(t)) { out.reached = true; out.frame = gg.frame; out.end = t; break; }
    const shut = await pg.$('#learn403 [data-a403="shut404"]');
    if (shut) { await shut.click(); await pg.waitForTimeout(340); continue; }
    if (!t || !(await clickFrame(pg))) break;
  }
  return out;
}
const reset = pg => pg.evaluate(() => { if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal(); s.clock.running = false; s.clock.resumeAfterChoice = false; });
const chip = pg => pg.evaluate(() => { render(); const b = document.querySelector('.lesson406-chip'); if (!b) return null; const r = b.getBoundingClientRect(); return { t: b.textContent, on: b.getAttribute('onclick'), inView: r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth + 1 }; });
const seenLs = pg => pg.evaluate(() => JSON.parse(window.localStorage.getItem('life403-learn') || '{}').seen || {});
const quietDraw = pg => pg.evaluate(() => {
  const R = Math.random; let n = 0; Math.random = function () { n++; return R(); };
  const a = SNAP();
  try { decorate406(); for (const k of event406T.order) blockHTML406(k, true); chipKey406(); render(); render(); } finally { Math.random = R; }
  return { n, same: a === SNAP() };
});
// Пройти все кнопки урока key: первая — в окне, остальные — из окна урока (lessonMenu406).
async function walkAll(pg, key, label, opener) {
  let b = await lesson(pg);
  const n = b ? b.go.length : 0;
  for (let k = 0; k < n; k++) {
    if (k > 0) { await reset(pg); await pg.evaluate(([o, key]) => { if (o) (0, eval)(o); else lessonMenu406(key); }, [opener || null, key]); await pg.waitForTimeout(200); }
    const w = await walkGo(pg, k);
    check(w.reached && w.inView, '2. ' + label + ' · «Показать, где это» №' + (k + 1) + ' — кликами до цели', w);
  }
  await reset(pg);
  return n;
}

(async () => {
  console.log(BASE ? 'BASE: без файлов 406' : 'код: event406-data.js, event406.js');
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const a5 = order.indexOf('divorce3971.js'), ed = order.indexOf('event406-data.js'), e = order.indexOf('event406.js'), q = order.indexOf('fixes27590-data.js');
    check(!BASE && order.indexOf('age405.js') < ed && ed === a5 + 1 && e === ed + 1 && e < q && ORD.tail(order, e, q), '0. event406-data.js и event406.js — после age405.js (за divorce3971*.js), сразу перед fixes27590*.js', order.slice(Math.max(0, a5 - 1), a5 + 4));
    check(!BASE && ORD.major('event406.js') === 406 && /event406:\s*406/.test(D('tools/order_check.js')), '0. order_check: LATE.event406 = 406');
    const off = JSON.parse(D('offline-assets.json'));
    check(!BASE && ['event406-data.js', 'event406.js'].every(x => off.includes(x)) && JSON.stringify(off) === D('offline-assets.json') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets: файлы 406, одна строка, по порядку');
    check(!BASE && require('./lib/ver454').cache(D('offline-worker.js'), 234), '0. имя кэша поднято (317.234 или новее)');
    check(!BASE && ['event406-data.js', 'event406.js'].every(f => require('./lib/ver454').fv(INDEX0, f, 406)) && require('./lib/ver454').fv(INDEX0, 'learn403.css', 406) /* 541: «не меньше 406» */, '0. ?v=406 у новых файлов, learn403.css — 406 или новее');
    const src = BASE ? '' : (D('event406.js') + D('event406-data.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$]+\s*=[^=]/.test(src), '0. без Math.random, lookbehind, верхних let/var и записи в s');
    check(!BASE && /'event406-data\.js'/.test(D('tools/text_audit.py')), '0. тексты — в LIVE_DATA text_audit');
    check(!BASE && /verify406_events/.test(D('docs/handoff/release-suite.sh')), '0. тест — в release-suite');
    check(!BASE && fs.existsSync(path.join(ROOT, 'docs/plans/tutorial/texts-406.md')), '0. копия текстов для владелицы — docs/plans/tutorial/texts-406.md');
    check(!BASE && fs.existsSync(path.join(ROOT, 'CHANGES-406.txt')), '0. CHANGES-406.txt');
    if (!BASE) {
      const vm = require('vm'), box = loadData();
      const fq = { faq404Q: [], F404: box.F404, learn403T: { guides: { jobs: { steps: ['', ''] } } } }; vm.createContext(fq);
      vm.runInContext(D('faq404-data.js').replace(/^const (\w+)=/gm, 'this.$1='), fq);
      const ab = { F404: box.F404 }; vm.createContext(ab); vm.runInContext(D('age405-data.js').replace(/^const (\w+)=/gm, 'this.$1='), ab);
      const ids = new Set([...fq.faq404Q.map(x => x.id), ...ab.age405Q.map(x => x.id), ...box.event406Q.map(x => x.id)]);
      const T = box.event406T, items = T.order.flatMap(k => T.lessons[k].items.map(it => ({ k, ...it })));
      check(T.order.length === Object.keys(T.lessons).length && T.order.every(k => T.lessons[k]), '0. порядок уроков — все уроки', T.order);
      const bad = items.filter(it => it.go && !ids.has(it.go));
      check(!bad.length && items.length >= 24, '0. у пунктов — существующие проводники (404, 405 или свои)', bad);
      check(T.order.every(k => { const L = T.lessons[k]; return L.items.length >= 2 && L.items.length <= 4 && (L.win || L.chip) && L.title && L.intro && L.name && L.place; }), '0. у каждого урока 2–4 пункта, окно или кнопка у часов, заголовок');
      const txt = items.map(it => it.t);
      check(new Set(txt).size === txt.length, '0. тексты пунктов не повторяются');
      check(box.event406Q.every(q => q.id.startsWith('e406') && q.q && q.ans && q.end), '0. свои проводники — id e406…, вопрос, ответ, цель');
      const md = D('docs/plans/tutorial/texts-406.md');
      check(txt.every(t => md.includes(t)), '0. texts-406.md — все пункты', txt.filter(t => !md.includes(t)).slice(0, 3));
      check(/Уроки по событиям с 406/.test(D('docs/CLAUDE-full.md')), '0. CLAUDE.md — раздел «Уроки по событиям с 406»');
    }
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const snaps = [];
      for (const index of [INDEX0, NO406]) {
        const { pg, ctx, errors } = await page(browser, { flag: false, index });
        const out = await pg.evaluate(() => {
          for (let i = 0; i < 24; i++) { __month(); render(); }
          const snap = SNAP();
          __grow(28); const P = __partner(); const z = initiatives68(); z.cooldowns = {}; z.offers = []; __room();
          const q = offerInitiative68(P, 'children'); if (q) initiativeMenu68(q.id);
          return { snap, q: !!q };
        });
        await pg.waitForTimeout(80);
        out.les = await pg.evaluate(() => !!document.querySelector('#modal .lesson406,.lesson406-chip'));
        out.labels = await pg.evaluate(() => __labels());
        snaps.push(out); if (errors.length) console.log('  ошибки:', errors.slice(0, 3));
        await ctx.close();
      }
      check(snaps[0].snap === snaps[1].snap, '1. без флага: 24 мес. жизни с 18 лет с файлами 406 и без — s побайтово');
      check(snaps[0].q && !snaps[0].les && JSON.stringify(snaps[0].labels) === JSON.stringify(snaps[1].labels), '1. без флага: окно предложения о ребёнке — без урока, кнопки те же', { a: snaps[0].labels, b: snaps[1].labels, les: snaps[0].les });
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { vp: WIDE });
      // ----- родительство: 382 не видит урока, игрок видит один раз -----
      const r382 = await pg.evaluate(() => {
        __grow(28); const P = __partner(); window.__P = P.id;
        const z = initiatives68(); z.cooldowns = {}; z.offers = []; __room();
        const q = offerInitiative68(P, 'children'); window.__q = q && q.id;
        if (!q) return { q: false };
        D382.dec++;
        try { initiativeMenu68(q.id); } finally { D382.dec--; }
        return { q: true };
      });
      await pg.waitForTimeout(80);
      const l382 = await lesson(pg), s382 = await seenLs(pg);
      check(r382.q && !l382 && !s382['lesson:kids'], '2. окно о ребёнке, открытое решением героя 382, — без урока, «пройдено» не ставится', { r382, l382, s382 });
      await reset(pg);
      const qd = await quietDraw(pg);
      check(qd.n === 0 && qd.same, '2. отрисовка, кнопка у часов и урок — без Math.random и без записи в s', qd);
      const before = await pg.evaluate(() => { const a = SNAP(); initiativeMenu68(__q); return a; });
      await pg.waitForTimeout(80);
      const lk = await lesson(pg);
      const labelsK = await pg.evaluate(() => __labels());
      const sameS = await pg.evaluate(b => b === SNAP(), before);
      check(!!lk && lk.key === 'kids' && lk.open && lk.outside && lk.beforeOpts && lk.go.length >= 3 && /Как это устроено/i.test(lk.text), '2. окно «… предлагает подготовиться к родительству» — урок «Ребёнок» раскрыт, перед вариантами, «Показать, где это» × ' + (lk && lk.go.length), lk);
      check(labelsK.slice(0, 2).join('|') === 'Согласиться|Не сейчас' && sameS, '2. кнопки окна прежние, урок не пишет в s', { labelsK, sameS });
      await shot(pg, '406_wide_kids_lesson');
      check((await seenLs(pg))['lesson:kids'] === 1, '2. урок отмечен в life403-learn (на игрока)');
      // проводник из окна события: «Подготовка к родительству» — окно предложения нужно закрыть
      const w0 = await walkGo(pg, 0);
      check(w0.reached && w0.inView, '2. Ребёнок · «Показать, где это» №1 — проводник предлагает закрыть окно и доводит до цели', w0);
      await shot(pg, '406_wide_kids_guide');
      await reset(pg);
      // второй раз — без урока; «Согласиться» работает как раньше
      await pg.evaluate(() => { L406.last = null; initiativeMenu68(__q); });
      await pg.waitForTimeout(80);
      check(!(await lesson(pg)), '2. окно предложения второй раз — без урока (один раз на игрока)');
      const agreed = await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(b => /^Согласиться/.test(((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim())); if (!b) return 'нет кнопки'; b.click(); const q = initiatives68().offers.find(x => x.id === __q); return q && q.status; });
      check(agreed !== 'offered' && agreed !== 'нет кнопки', '2. «Согласиться» в окне с уроком — ответ записан, как раньше', agreed);
      await reset(pg);
      for (let k = 1; k < (lk ? lk.go.length : 0); k++) {
        await reset(pg); await pg.evaluate(() => lessonMenu406('kids')); await pg.waitForTimeout(200);
        const w = await walkGo(pg, k);
        check(w.reached && w.inView, '2. Ребёнок · «Показать, где это» №' + (k + 1) + ' (из окна урока) — кликами до цели', w);
      }
      await reset(pg);
      // ----- первая работа: startJob16 -----
      const job = await pg.evaluate(() => {
        s.job = null; const x = path16(), city = residenceCity(), p = profession16('socialworker');
        const v = { id: 'vac-406', profession: p.id, title: p.title, employer: 'Городской центр', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: Math.round(vacancyWage97(s.country, city) * p.salary), hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 };
        x.jobApplications.push({ id: 'app-406', vacancy: v, status: 'accepted', probability: 1 });
        const keepE = jobEligibility16, keepT = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {};
        try { startJob16('app-406'); } finally { jobEligibility16 = keepE; toast = keepT; }
        __close(); return !!s.job;
      });
      const cj = await chip(pg);
      check(job && !!cj && /^Первая работа — как это устроено/.test(cj.t), '2. первая работа (startJob16) — у часов «Первая работа — как это устроено →»', { job, cj });
      await shot(pg, '406_wide_job_chip');
      if (cj) {
        await pg.click('.lesson406-chip'); await pg.waitForTimeout(250);
        const lj = await lesson(pg);
        check(!!lj && lj.key === 'job' && lj.open && lj.go.length >= 3, '2. кнопка у часов — окно урока «Первая работа»', lj);
        await shot(pg, '406_wide_job_lesson');
        check(!(await chip(pg)), '2. нажатая кнопка урока у часов больше не показывается');
        await walkAll(pg, 'job', 'Первая работа');
      }
      // ----- первая аренда: rentHouse41 -----
      const rent = await pg.evaluate(() => { s.cash = Math.max(s.cash, 500000); const q = market41('rent', 'room', residenceCity()).listings.find(q => validListing41(q, 'rent')); const ok = q && rentHouse41(q); __close(); return !!ok; });
      const cr = await chip(pg);
      check(rent && !!cr && /^Аренда — как это устроено/.test(cr.t), '2. первая аренда (rentHouse41) — у часов «Аренда — как это устроено →»', { rent, cr });
      if (cr) { await pg.click('.lesson406-chip'); await pg.waitForTimeout(250); const lr = await lesson(pg); check(!!lr && lr.key === 'rent' && lr.go.length === 4, '2. окно урока «Аренда»: «по карману», залог, уведомление о выезде, с партнёром', lr); await walkAll(pg, 'rent', 'Аренда'); }
      // ----- свадьба: помолвка 359, карточка wed359 -----
      const wed = await pg.evaluate(() => { const P = s.people.find(p => p.id === __P); P.married = false; try { engage359(P, 'player'); } catch (e) { return 'err:' + e.message; } __close(); wedMenu359(); return !!engP359(); });
      await pg.waitForTimeout(120);
      const lw = await lesson(pg);
      const wpos = await pg.evaluate(() => { const d = $('#modal'), b = d.querySelector('details.lesson406'), m = d.querySelector('.options.main273'); return !!b && (!m || !!(m.compareDocumentPosition(b) & 4)); });
      check(wed === true && !!lw && lw.key === 'wed' && lw.open && wpos, '2. помолвка 359 — урок «Свадьба» в карточке свадьбы, после главных кнопок', { wed, lw, wpos });
      await pg.evaluate(() => { const b = document.querySelector('#modal details.lesson406'); if (b) b.scrollIntoView({ block: 'center' }); }); await pg.waitForTimeout(80);
      await shot(pg, '406_wide_wed_lesson');
      if (lw) {
        const re = await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(b => /^(✓ )?Праздник$/.test(((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim())); if (!b) return 'нет'; b.click(); return 'ok'; });
        await pg.waitForTimeout(150);
        const lw2 = await lesson(pg);
        check(re === 'ok' && !!lw2 && lw2.key === 'wed' && /Свадьба/.test(lw2.h2), '2. формат «Праздник» — окно перерисовалось, урок остался', { re, lw2 });
        await walkAll(pg, 'wed', 'Свадьба', 'lessonMenu406("wed")');
      }
      await pg.evaluate(() => { const P = s.people.find(p => p.id === __P); try { offEng359(); } catch (e) {} P.married = true; __close(); });
      // ----- ребёнок дома: рождение -----
      const born = await pg.evaluate(() => {
        s.familyLife.birth = null; s.flags.childPending = null; startBirth(__P, 'birth'); s.familyLife.birth.due = s.clock.ticks; s.familyLife.birth.multi287 = { n: 1, mz: [], g: [], ivf: 0 };
        const n0 = s.people.length; __month(); return s.people.filter(p => p.alive !== false && ownChild53(p) && p.age === 0).length;
      });
      const cb = await chip(pg);
      check(born >= 1 && !!cb && /^Ребёнок дома — как это устроено/.test(cb.t), '2. рождение — у часов «Ребёнок дома — как это устроено →»', { born, cb });
      if (cb) { await pg.click('.lesson406-chip'); await pg.waitForTimeout(250); await walkAll(pg, 'baby', 'Ребёнок дома'); }
      // ----- без работы: сокращение -----
      const lost = await pg.evaluate(() => { if (!s.job) return 'нет работы'; const k = layoffRisk231; layoffRisk231 = () => 1; try { careerIncident18(); } finally { layoffRisk231 = k; } __close(); return !s.job; });
      const cl = await chip(pg);
      check(lost === true && !!cl && /^Без работы — как это устроено/.test(cl.t), '2. сокращение — у часов «Без работы — как это устроено →»', { lost, cl });
      if (cl) { await pg.click('.lesson406-chip'); await pg.waitForTimeout(250); await walkAll(pg, 'lost', 'Без работы'); }
      // ----- утрата: смерть мамы -----
      const mom = await pg.evaluate(() => { let m = s.people.find(p => p.alive && p.role === 'Мать'); if (!m) m = __person('Мать', 70, s.age + 28, 'f'); events54().known[m.id] = true; m.alive = false; __month(); return !!m.died54; });
      const cd = await chip(pg);
      check(mom && !!cd && /^Утрата — как это устроено/.test(cd.t), '2. не стало мамы — у часов «Утрата — как это устроено →»', { mom, cd });
      if (cd) { await pg.click('.lesson406-chip'); await pg.waitForTimeout(250); await walkAll(pg, 'loss', 'Утрата'); }
      // ----- пенсия: retireNow283 в 67 -----
      const ret = await pg.evaluate(() => { __grow(67); s.job = null; s.clock.running = false; let ok = false; try { ok = !!retireNow283(); } catch (e) { return 'err:' + e.message; } __close(); return ok && !!s.pension283?.ret; });
      const cp = await chip(pg);
      check(ret === true && !!cp && /^Пенсия — как это устроено/.test(cp.t), '2. выход на пенсию — у часов «Пенсия — как это устроено →»', { ret, cp });
      if (cp) { await pg.click('.lesson406-chip'); await pg.waitForTimeout(250); await shot(pg, '406_wide_pension_lesson'); await walkAll(pg, 'pension', 'Пенсия'); }
      const sl = await seenLs(pg);
      check(['kids', 'job', 'rent', 'wed', 'baby', 'lost', 'loss', 'pension'].every(k => sl['lesson:' + k] === 1), '2. все уроки — «пройдено» в life403-learn', sl);
      check(!errors.length, '2. без ошибок', errors.slice(0, 5));
      await ctx.close();
    }
    if (want(3)) {
      for (const mode of ['off', 'offer']) {
        const { pg, ctx, errors } = await page(browser, { vp: WIDE, mode });
        await pg.evaluate(() => { __grow(28); const P = __partner(); const z = initiatives68(); z.cooldowns = {}; z.offers = []; __room(); const q = offerInitiative68(P, 'children'); if (q) initiativeMenu68(q.id); });
        await pg.waitForTimeout(100);
        const l = await lesson(pg);
        await reset(pg);
        const rent = await pg.evaluate(() => { s.cash = Math.max(s.cash, 500000); const q = market41('rent', 'room', residenceCity()).listings.find(q => validListing41(q, 'rent')); const ok = q && rentHouse41(q); __close(); return !!ok; });
        const c = await chip(pg);
        if (mode === 'off') check(!l && rent && !c, '3. режим «не показывать»: ни урока в окне, ни кнопки у часов', { l, c });
        else {
          check(!!l && !l.open && rent && !!c, '3. режим «предлагать»: урок свёрнут («Как это устроено · Ребёнок»), кнопка у часов есть', { l, c });
          await pg.evaluate(() => { initiatives68().offers.forEach(o => o.status = 'declined'); L406.last = null; const o = initiatives68().offers[0]; });
        }
        // «Помощь» → «Обучение по разделам» → «Уроки по событиям»
        await reset(pg);
        const m = await pg.evaluate(() => { toursMenu403(); const has = __labels().some(l => /^Уроки по событиям/.test(l)); const b = [...document.querySelectorAll('#modal button')].find(b => /^Уроки по событиям/.test(((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim())); if (b) b.click(); return { has, list: __labels() }; });
        await pg.waitForTimeout(150);
        check(m.has && m.list.length >= 9 && m.list.some(x => /^Свадьба/.test(x)), '3. ' + mode + ': «Обучение по разделам» → «Уроки по событиям» — список уроков', m);
        if (mode === 'offer') await shot(pg, '406_wide_lessons_menu');
        await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal button')].find(b => /^Свадьба/.test(((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim())); if (b) b.click(); });
        await pg.waitForTimeout(150);
        const lw = await lesson(pg);
        check(!!lw && lw.key === 'wed' && lw.open, '3. ' + mode + ': урок из списка открывается снова', lw);
        check(!errors.length, '3. ' + mode + ': без ошибок', errors.slice(0, 5));
        await ctx.close();
      }
    }
    if (want(4) && process.env.PHONE !== '0') {
      const { pg, ctx, errors } = await page(browser, { vp: PHONE });
      await pg.evaluate(() => { __grow(20); s.cash = Math.max(s.cash, 500000); rentalMenu(); });
      await pg.waitForTimeout(200);
      const lr = await lesson(pg);
      check(!!lr && lr.key === 'rent' && /^Аренда/.test(lr.h2), '4. телефон: объявления аренды (ещё не снимали) — урок «Аренда»', lr);
      await pg.evaluate(() => { const b = document.querySelector('#modal details.lesson406'); if (b) b.scrollIntoView({ block: 'center' }); }); await pg.waitForTimeout(100);
      await shot(pg, '406_phone_rent_lesson');
      const w = await walkGo(pg, 1);
      check(w.reached && w.inView, '4. телефон: «по карману» — проводник до цели, пузырь в экране', w);
      await reset(pg);
      const job = await pg.evaluate(() => {
        s.job = null; const x = path16(), city = residenceCity(), p = profession16('socialworker');
        const v = { id: 'vac-406p', profession: p.id, title: p.title, employer: 'Городской центр', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: Math.round(vacancyWage97(s.country, city) * p.salary), hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 };
        x.jobApplications.push({ id: 'app-406p', vacancy: v, status: 'accepted', probability: 1 });
        const keepE = jobEligibility16, keepT = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {};
        try { startJob16('app-406p'); } finally { jobEligibility16 = keepE; toast = keepT; }
        __close(); return !!s.job;
      });
      const c = await chip(pg);
      check(job && !!c && c.inView, '4. телефон: кнопка «Первая работа — как это устроено →» у часов — в экране', c);
      await shot(pg, '406_phone_job_chip');
      if (c) {
        await pg.click('.lesson406-chip'); await pg.waitForTimeout(250);
        const wj = await walkGo(pg, 1);
        check(wj.reached && wj.inView, '4. телефон: «Рабочая неделя» из урока — проводник до цели', wj);
      }
      check(!errors.length, '4. без ошибок', errors.slice(0, 5));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение в проверке', String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
