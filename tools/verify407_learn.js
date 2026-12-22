// Проверки сборки 407 «Вторая волна обучения» (learn407-data.js, learn407.js).
//   node tools/verify407_learn.js          — с индексом цен 294
//   INF=off node tools/verify407_learn.js  — без индекса
//   BASE=1 — index.html без файлов 407: проверки падают.
//   SHOTS=папка — скриншоты. ONLY=0,1… — разделы. Q=id,id — только эти вопросы. PHONE=0 — без телефона.
//   DOCS=1 — собрать docs/plans/tutorial/texts-407.md и выйти.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. Флаги систем — как у игрока (все включены).
//  0. Подключение и данные: порядок файлов, офлайн-список, кэш, ?v, LIVE_DATA, release-suite, без Math.random,
//     lookbehind, верхних let/var и записи в s; 80 новых вопросов (всего 120), id и тексты не повторяются, у каждого —
//     раздел, ответ, путь, заготовка в проверке; каждый находится поиском по каждому своему синониму; «похожие» и
//     «Как это исправить» существуют; у туров — тексты по шагам; у уроков — 2–4 пункта и существующие проводники;
//     копия текстов для владелицы.
//  1. Без флага (__learn403On) — как раньше: 24 мес. жизни с файлами 407 и без — s побайтово; у часов и на экране
//     конца жизни — ничего.
//  2. Каждый новый вопрос — настоящими кликами по рамке до цели на заготовке подходящего возраста, на широком экране и
//     на телефоне 390×844; у цели с кнопкой — рамка на ней; s как до (кроме того, что заводят открытые окна);
//     Math.random не тратится; время стоит.
//  3. Туры второй волны: у каждого — окно открывается, шаги с рамкой на цели, пузырь в экране; первый заход в окно
//     нажатием игрока — тур сам («сразу показывать»), в режиме «предлагать» — плашка.
//  4. Уроки второй волны: кнопкой у часов (собеседование, просрочка, ребёнку 6, выгорание, герой решил сам, новая
//     страна) и в окнах (дети после расставания 275.81, диагноз 281, выгорание) — ровно один раз, не при решении героя
//     382; «Показать, где это» — кликами до цели; урок «Что дальше» — кнопкой на экране завершённой жизни.
//  5. Телефон: кнопка у часов и кнопка конца жизни — в экране, урок в окне — над вариантами.
const fs = require('fs'), path = require('path');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const vm = require('vm');

function loadData() {
  const F404 = { tr: {}, sec: () => ({}), hub: () => ({}), opt: () => ({}), help: {}, find: {}, home: {}, pets: {}, people: {} };
  const box = { F404, learn403T: { guides: { jobs: { steps: ['', ''] } } } }; vm.createContext(box);
  vm.runInContext(D('faq404-data.js').replace(/^const (\w+)=/gm, 'this.$1='), box);
  vm.runInContext(D('age405-data.js').replace(/^const (\w+)=/gm, 'this.$1='), box);
  vm.runInContext(D('event406-data.js').replace(/^const (\w+)=/gm, 'this.$1='), box);
  vm.runInContext(D('learn407-data.js').replace(/^const (\w+)=/gm, 'this.$1='), box);
  return box;
}
if (process.env.DOCS === '1') {
  const b = loadData(), T = b.learn407T;
  const L = ['# Вторая волна обучения — тексты сборки 407', '', 'Собрано из learn407-data.js (`DOCS=1 node tools/verify407_learn.js`). Правьте data-файл, потом соберите заново.', '',
    'Три части: вопросы (в «Найти действие» → «Вопросы» и «Помощь» → «Вопросы и ответы»; проводник ведёт по кнопкам до цели), туры по окнам (первый заход — тур или плашка «Впервые здесь?») и уроки по событиям (блок «Как это устроено» в окне события или кнопка у часов).', '',
    '## Вопросы (' + b.faq407Q.length + ')', ''];
  const cats = Object.assign({}, b.faq404Cats, b.faq407Cats);
  for (const c of Object.keys(cats)) {
    const qs = b.faq407Q.filter(q => q.cat === c); if (!qs.length) continue;
    L.push('### ' + cats[c], '');
    for (const q of qs) {
      L.push('**' + q.q + '**' + (q.age ? ' _(' + (q.age[1] != null ? q.age[0] + '–' + q.age[1] : 'с ' + q.age[0]) + ' лет)_' : ''), '', q.ans);
      const xs = (q.steps || []).map(s => s.x).filter(Boolean);
      if (xs.length) L.push('', 'Шаги: ' + xs.join(' → '));
      if (q.end && q.end.x) L.push('', 'В конце: ' + q.end.x);
      if (q.pick) L.push('', 'Дальше — шаги «Как стать» этой профессии в вашей стране.');
      L.push('');
    }
  }
  L.push('## Туры по окнам (' + b.learn407Order.length + ')', '');
  for (const k of b.learn407Order) { const t = T.tours[k]; L.push('### ' + t.title, ''); for (const [h, x] of t.steps) L.push('- **' + h + '.** ' + x); L.push(''); }
  L.push('## Уроки по событиям (' + T.order.length + ')', '');
  for (const k of T.order) {
    const l = T.lessons[k];
    L.push('### ' + l.title, '', '_Когда:_ ' + l.place + (l.age ? '; с ' + l.age + ' лет' : '') + '.', '', l.intro, '');
    for (const it of l.items) L.push('- ' + it.t + (it.go ? ' — «Показать, где это» (' + it.go + ')' : ''));
    L.push('');
  }
  L.push('## Подписи', '', '- ' + T.ui.end, '- ' + T.ui.endTitle, '');
  fs.writeFileSync(path.join(ROOT, 'docs/plans/tutorial/texts-407.md'), L.join('\n'));
  console.log('docs/plans/tutorial/texts-407.md'); process.exit(0);
}

const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO407 = INDEX0.replace(/<script src="learn407(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO407 : INDEX0;
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, +(process.env.LONG || 1500)) : '')); };
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const QONLY = process.env.Q ? new Set(process.env.Q.split(',')) : null;
const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };
const FLAGS = [...new Set((fs.readdirSync(ROOT).filter(f => f.endsWith('.js')).map(f => D(f)).join('\n').match(/window\.__[a-zA-Z0-9]*On\b/g) || []).map(x => x.slice(7)))];
const SHOTQ = new Set(['credit', 'pension', 'grades', 'camp', 'burnout', 'backup']);

// Заготовки: f18 — старт с 18 у родителей; f35 — 35 лет, работа, съёмное жильё, партнёр (не в браке, живёт отдельно),
// дочь 8 лет; f12 — ребёнок 12 лет у родителей, в школе; f70 — 70 лет, работа, съёмное жильё.
const FIX = {
  f18: { startAge: '18', months: 1 },
  f35: { startAge: '18', months: 1, adult: 35 },
  f12: { startAge: '0', months: 2, grow: 5, to: 12 },
  f70: { startAge: '18', months: 1, adult: 70 }
};
const PLAN = {
  promo: 'f35', leave: 'f35', remote: 'f35', skills: 'f35', invest: 'f35', will: 'f35', charity: 'f35', rentout: 'f35', moveout: 'f35',
  topartner: 'f35', introduce: 'f35', annul: 'f35', kidsdiv: 'f35', wedding: 'f35', nanny: 'f35', camp: 'f35', kidask: 'f35', kidgift: 'f35',
  burnout: 'f35', elderhelp: 'f35', tired: 'f35', commit: 'f35',
  exam: 'f12', grades: 'f12', changeschool: 'f12', sleepover: 'f12', gig: 'f12', idol: 'f12',
  pension: 'f70', spendold: 'f70'
};
const fxOf = id => PLAN[id] || 'f18';

async function page(browser, { seed = 407, index = INDEX, vp = WIDE, fx = 'f18', flag = true, mode = 'off', n = 9 } = {}) {
  const F = FIX[fx], mobile = vp.width < 600;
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
  await pg.evaluate(([seed, F, mode, n]) => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', F.startAge); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if (typeof L403 !== 'undefined' && L403.cur) end403();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    for (let i = 0; i < (F.months || 0); i++) __month();
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    if (F.grow) __grow(F.grow);
    if (F.to) { let k = 0; while (s.age < F.to && k++ < 300) __month(); }
    if (F.adult) {
      __grow(F.adult); s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 6; s.illness = null;
      const g = s.gender === 'f' ? 'm' : 'f', P = person('Партнер', s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      Object.assign(P, { role: 'Партнер', alive: true, gender: g, age: s.age + 1, country: s.country, city18: residenceCity(), bond: 80, married: false, cohabit: false, privateCash: countries[s.country].cost * 2, occupation: 'Работает' });
      P.inner.trust = 90; P.inner.strain = 5; P.inner.affection = 80; P.orientation = 'hetero';
      const k = person('Ребенок', 8, 'f', s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] }; k.bio27 = k.bio27 || {}; k.bio27.parents = ['player']; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = 8; k.gender = 'f'; k.inner.trust = 70; k.inner.strain = 5; childState55(k);
      window.__P = P.id; window.__K = k.id;
    }
    __close(); s.clock.running = false; s.clock.resumeAfterChoice = false;
    window.__learn = (mode, n = 9, seen = {}) => window.localStorage.setItem('life403-learn', JSON.stringify({ v: 1, mode, seen: { main18: 1, main0: 1, ...seen }, later: {}, n }));
    __learn(mode, n);
    render();
    window.SNAP = (drop = []) => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' || drop.includes(k) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.DIFF = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b), out = []; const walk = (x, y, p) => { if (out.length > 30) return; if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else out.push(p + ': ' + String(JSON.stringify(x)).slice(0, 80) + ' → ' + String(JSON.stringify(y)).slice(0, 80)); }; walk(A, B, 's'); return out; };
    window.__labels = () => [...document.querySelectorAll('#modal .options button, #modal button[onclick^="choose"]')].map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim().replace(/\s+/g, ' ').slice(0, 60));
    window.__die = () => { s.deathCause2758 = 'старость'; s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); setTab('story'); render(); };
  }, [seed, F, mode, n]);
  await pg.waitForTimeout(150);
  return { pg, ctx, errors };
}
const shot = async (pg, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const tip = pg => pg.evaluate(() => { const t = document.querySelector('#learn403 .tip403'); return t ? t.innerText.replace(/\s+/g, ' ') : null; });
const geo = pg => pg.evaluate(() => {
  const fr = document.querySelector('#learn403 .fr403'), tp = document.querySelector('#learn403 .tip403');
  const W = innerWidth, H = innerHeight, r = x => x && x.getBoundingClientRect();
  const f = r(fr), t = r(tp);
  const inView = !t || (t.left >= 0 && t.top >= 0 && t.right <= W + 1 && t.bottom <= H + 1);
  return { frame: f && { x: f.left, y: f.top, w: f.width, h: f.height }, inView, W, H };
});
async function clickA(pg, a) { const b = await pg.$('#learn403 [data-a403="' + a + '"]'); if (!b) return false; await b.click(); await pg.waitForTimeout(260); return true; }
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
  await pg.mouse.click(pt.x, pt.y); await pg.waitForTimeout(320); return true;
}
async function ask(pg, id) {
  await pg.evaluate(() => { if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal(); faqMenu404(); });
  await pg.waitForTimeout(80);
  const b = await pg.$('#modal [data-faq404="' + id + '"]'); if (!b) return false;
  await b.scrollIntoViewIfNeeded(); await b.click(); await pg.waitForTimeout(320); return true;
}
async function walk(pg, id, tag, hasEnd) {
  const out = { id, path: [], reached: false, stop: '' };
  if (!(await ask(pg, id))) { out.stop = 'нет вопроса в списке'; return out; }
  for (let i = 0; i < 14; i++) {
    const t = await tip(pg); const g = await geo(pg);
    const st = await pg.evaluate(() => ({ reached: !!(L403.cur && L403.cur.reached), strip: !!document.querySelector('#learn403.strip403') }));
    out.path.push((t || '—').slice(0, 70));
    if (!t) { out.stop = 'пузырь пропал'; break; }
    if (!g.inView) { out.stop = 'пузырь не в экране'; break; }
    if (st.reached) { out.reached = true; out.end = t; out.frame = !!g.frame; if (SHOTQ.has(id)) await shot(pg, '407_' + tag + '_' + id); break; }
    if (st.strip) { out.stop = 'полоса: ' + t; break; }
    if (!g.frame) { out.stop = t; break; }
    if (/Сейчас нельзя/.test(t)) { out.stop = t; break; }
    if (!(await clickFrame(pg))) { out.stop = 'рамка под пузырём или вне экрана'; break; }
  }
  if (out.reached && hasEnd && !out.frame) { out.reached = false; out.stop = 'у цели нет рамки'; }
  return out;
}
const ALLOWED = [/^s\.ui05(\.|$)/, /^s\.path16\.view(\.|$)/, /^s\.clock\.(running|choiceActive|resumeAfterChoice)$/, /^s\.finance32(\.|$)/, /^s\.transport56(\.|$)/,
  /^s\.path16\.(marketKey|market|vacancies|pages)/, /^s\.romance18(\.|$)/, /^s\.travel52(\.|$)/, /^s\.familyTravel53(\.|$)/, /^s\.housing\.(market|listings)/, /^s\.markets41(\.|$)/, /^s\.market41(\.|$)/,
  /^s\.pets38(\.|$)/, /^s\.pet38\.offers(\.|$)/, /^s\.path16\.serial$/, /^s\.housingMarket41(\.|$)/, /^s\.forks306(\.|$)/, /^s\.job\.(v27524|hireFull27524|legacy27524)$/, /^s\.people\.\d+\.needs54(\.|$)/, /^s\.shelter38(\.|$)/, /^s\.breeders38(\.|$)/, /^s\.agreements21(\.|$)/, /^s\.generations58(\.|$)/, /^s\.enterprise152(\.|$)/, /^s\.habits78(\.|$)/, /^s\.migr332(\.|$)/,
  /^s\.social48(\.|$)/, /^s\.family54(\.|$)/, /^s\.creative47(\.|$)/, /^s\.creative27(\.|$)/, /^s\.mentoring194(\.|$)/, /^s\.charity27582(\.|$)/, /^s\.will27582(\.|$)/, /^s\.invest378(\.|$)/, /^s\.money344(\.|$)/,
  /^s\.child55(\.|$)/, /^s\.people\.\d+\.child55(\.|$)/, /^s\.camps307(\.|$)/, /^s\.clubs19(\.|$)/, /^s\.vehicles56(\.|$)/, /^s\.events54(\.|$)/, /^s\.estates58(\.|$)/, /^s\.rentals61(\.|$)/, /^s\.life61(\.|$)/, /^s\.school\.(help320|mode320)/, /^s\.childhood67(\.|$)/, /^s\.fu352(\.|$)/,
  /^s\.career337(\.|$)/, /^s\.vol348(\.|$)/, /^s\.agent328(\.|$)/, /^s\.stage328(\.|$)/, /^s\.circ347(\.|$)/, /^s\.parents17(\.|$)/, /^s\.family17(\.|$)/, /^s\.health284(\.|$)/, /^s\.pension283(\.|$)/, /^s\.remote336(\.|$)/, /^s\.news333(\.|$)/, /^s\.country331(\.|$)/,
  /^s\.lease27576(\.|$)/, /^s\.move377(\.|$)/, /^s\.char382(\.|$)/];

(async () => {
  console.log(BASE ? 'BASE: без файлов 407' : 'код: learn407-data.js, learn407.js');
  const box = loadData();
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const h = order.indexOf('health409.js'), ld = order.indexOf('learn407-data.js'), l = order.indexOf('learn407.js'), q = order.indexOf('fixes27590-data.js');
    check(!BASE && order.indexOf('event406.js') < h && ld > h && l === ld + 1 && l < q && ORD.tail(order, l, q), '0. learn407-data.js и learn407.js — после event406.js и health409.js, перед fixes27590*.js', order.slice(Math.max(0, h - 1), h + 4));
    check(!BASE && ORD.major('learn407.js') >= 407 && /learn407:\s*40[79]/.test(D('tools/order_check.js')), '0. order_check: LATE.learn407 = 407 (или 409 — вышла после 409)');
    const off = JSON.parse(D('offline-assets.json'));
    check(!BASE && ['learn407-data.js', 'learn407.js'].every(x => off.includes(x)) && JSON.stringify(off) === D('offline-assets.json') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets: файлы 407, одна строка, по порядку');
    check(!BASE && /life-offline-317\.(23[8-9]|2[4-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.238 или новее)');
    check(!BASE && /learn407-data\.js\?v=407/.test(INDEX0) && /learn407\.js\?v=407/.test(INDEX0), '0. ?v=407 у новых файлов');
    const src = BASE ? '' : (D('learn407.js') + D('learn407-data.js')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$]+\s*=[^=]/.test(src), '0. без Math.random, lookbehind, верхних let/var и записи в s');
    check(!BASE && /'learn407-data\.js'/.test(D('tools/text_audit.py')), '0. тексты — в LIVE_DATA text_audit');
    check(!BASE && /verify407_learn/.test(D('docs/handoff/release-suite.sh')), '0. тест — в release-suite');
    check(!BASE && fs.existsSync(path.join(ROOT, 'CHANGES-407.txt')) && /Вторая волна обучения с 407/.test(D('CLAUDE.md')), '0. CHANGES-407.txt и раздел CLAUDE.md');
    const Q = box.faq407Q, all = [...box.faq404Q, ...Q], ids = all.map(q => q.id), texts = all.map(q => q.q);
    const cats = Object.assign({}, box.faq404Cats, box.faq407Cats);
    const known = new Set([...ids, ...box.age405Q.map(q => q.id), ...box.event406Q.map(q => q.id)]);
    check(Q.length === 80 && all.length === 120, '0. 80 новых вопросов, всего 120', { n: Q.length, all: all.length });
    check(new Set([...known]).size === ids.length + box.age405Q.length + box.event406Q.length && new Set(texts).size === texts.length, '0. id и тексты вопросов не повторяются (с вопросами 404, 405 и 406)');
    const bad = Q.filter(q => !cats[q.cat] || !q.ans || !q.syn || !(q.pick || q.path || (q.steps && (q.steps.length || q.end))) || (q.also || []).some(a => !known.has(a)) || (q.need || []).some(n => n[1] && !known.has(n[1])) || (q.end && q.end.fix && !known.has(q.end.fix)));
    check(!bad.length, '0. у каждого вопроса — раздел, ответ, синонимы и путь; «похожие» и «Как это исправить» — существующие вопросы', bad.map(q => q.id));
    // поиск — по каждому синониму (та же нормализация, что в игре), среди всех 120 вопросов
    const sb = { faq404Q: all, faq404Cats: cats }; vm.createContext(sb);
    sb.norm403 = t => String(t ?? '').replace(/ё/g, 'е').replace(/Ё/g, 'Е').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    sb.n404 = t => sb.norm403(t).toLocaleLowerCase('ru');
    vm.runInContext(D('faq404.js').split('// ---------- поиск и списки ----------')[1].split('function note404')[0].replace(/function (\w+)/g, 'this.$1=function'), sb);
    const miss = []; for (const q of Q) for (const w of q.syn.split(/\s+/)) { if (!sb.search404(w).includes(q)) miss.push(q.id + ':' + w); }
    check(!miss.length, '0. каждый новый вопрос находится поиском по каждому своему синониму', miss.slice(0, 20));
    const forms = [['кредит', 'credit'], ['завещание', 'will'], ['выгоранием', 'burnout'], ['айдолом', 'idol'], ['стипендию', 'scholar'], ['учителем', 'teacher'], ['лагерь', 'camp']];
    const fm = forms.filter(([w, id]) => !sb.search404(w).some(q => q.id === id));
    check(!fm.length, '0. поиск понимает другие формы слова («выгоранием», «айдолом», «учителем»…)', fm);
    const T = box.learn407T, tours = box.learn407Tours;
    const tb = box.learn407Order.filter(k => !tours[k] || !T.tours[k] || T.tours[k].steps.length !== tours[k].steps.length || !tours[k].where || !tours[k].open);
    check(box.learn407Order.length === 13 && !tb.length, '0. 13 туров: у каждого — где, как открыть, шаги и тексты по шагам', tb);
    const items = T.order.flatMap(k => T.lessons[k].items.map(it => ({ k, ...it })));
    check(T.order.length === 9 && T.order.every(k => { const L = T.lessons[k]; return L && L.items.length >= 2 && L.items.length <= 4 && (L.win || L.chip || L.custom) && L.title && L.intro && L.name && L.place; }), '0. 9 уроков: у каждого 2–4 пункта, окно, кнопка у часов или экран конца жизни', T.order);
    const badGo = items.filter(it => it.go && !known.has(it.go));
    check(!badGo.length, '0. у пунктов уроков — существующие проводники', badGo);
    const lt = [...items.map(it => it.t), ...box.event406T.order.flatMap(k => box.event406T.lessons[k].items.map(it => it.t))];
    check(new Set(lt).size === lt.length, '0. тексты пунктов уроков не повторяются (с уроками 406)');
    const md = fs.existsSync(path.join(ROOT, 'docs/plans/tutorial/texts-407.md')) ? D('docs/plans/tutorial/texts-407.md') : '';
    check(!!md && Q.every(q => md.includes(q.ans)) && items.every(it => md.includes(it.t)) && box.learn407Order.every(k => T.tours[k].steps.every(st => md.includes(st[1]))), '0. texts-407.md — все вопросы, туры и уроки');
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const snaps = [];
      for (const index of [INDEX0, NO407]) {
        const { pg, ctx, errors } = await page(browser, { flag: false, index });
        const out = await pg.evaluate(() => {
          for (let i = 0; i < 24; i++) { __month(); render(); }
          const snap = SNAP();
          s.money344 = s.money344 || {}; const was = s.money344.late; s.money344.late = [{ t: s.clock.ticks, k: 'bank' }]; render();
          const chip = !!document.querySelector('.lesson406-chip'); s.money344.late = was;
          __die(); const end = !!document.querySelector('.lesson407-end');
          return { snap, chip, end };
        });
        snaps.push(out); if (errors.length) console.log('  ошибки:', errors.slice(0, 3));
        await ctx.close();
      }
      check(snaps[0].snap === snaps[1].snap, '1. без флага: 24 мес. жизни с 18 лет с файлами 407 и без — s побайтово');
      check(!snaps[0].chip && !snaps[0].end, '1. без флага: ни кнопки урока у часов, ни кнопки на экране конца жизни', snaps[0]);
    }
    if (want(2)) {
      const views = process.env.VIEW === 'phone' ? [PHONE] : process.env.PHONE === '0' ? [WIDE] : [WIDE, PHONE];
      for (const vp of views) {
        const tag = vp === WIDE ? 'wide' : 'phone';
        for (const fx of Object.keys(FIX)) {
          const ids = box.faq407Q.map(q => q.id).filter(id => fxOf(id) === fx && (!QONLY || QONLY.has(id)));
          if (!ids.length) continue;
          const { pg, ctx, errors } = await page(browser, { vp, fx });
          const results = [];
          for (const id of ids) {
            const q = box.faq407Q.find(x => x.id === id);
            const s0 = await pg.evaluate(() => { if ($('#modal').open) closeModal(); setTab('story'); if (s.ui05) s.ui05.panel = 'center'; render(); window.__rn = 0; const R = Math.random, D0 = draw403; window.__D0 = D0; draw403 = function () { Math.random = function () { window.__rn++; return R(); }; try { return D0.apply(this, arguments); } finally { Math.random = R; } }; return SNAP(); });
            const w = await walk(pg, id, tag, !!(q.end && q.end.t));
            const after = await pg.evaluate(() => { const n = window.__rn; draw403 = window.__D0; if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal(); return { n, snap: SNAP(), time: s.clock.running }; });
            const diff = after.snap === s0 ? [] : (await pg.evaluate(([a, b]) => DIFF(a, b), [s0, after.snap])).filter(d => !ALLOWED.some(re => re.test(d.split(':')[0])));
            w.diff = diff; w.rnd = after.n; w.time = after.time; results.push(w);
          }
          for (const w of results) check(w.reached && !w.diff.length && w.rnd === 0 && !w.time, '2. ' + tag + ' · ' + fx + ' · «' + w.id + '» — кликами по рамке до цели, s как до, без Math.random, время стоит', w);
          check(!errors.length, '2. ' + tag + ' · ' + fx + ': без ошибок', errors.slice(0, 5));
          await ctx.close();
        }
      }
    }
    if (want(3)) {
      const TF = { 'hub:childhood': 'f12', 'win:pension': 'f70' };
      const groups = {};
      for (const k of box.learn407Order) (groups[TF[k] || 'f35'] = groups[TF[k] || 'f35'] || []).push(k);
      for (const [fx, keys] of Object.entries(groups)) {
        const { pg, ctx, errors } = await page(browser, { vp: WIDE, fx });
        for (const key of keys) {
          const r = await pg.evaluate(async (key) => {
            if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal();
            const d = learn403Tours[key]; ACT403[d.open](); await new Promise(r => setTimeout(r, 120));
            const where = ctx403(), ok = startTour403(key, { force: true });
            const steps = [];
            for (let i = 0; i < 8 && ok && L403.cur; i++) {
              await new Promise(r => setTimeout(r, 80));
              const fr = document.querySelector('#learn403 .fr403'), tp = document.querySelector('#learn403 .tip403'), t = tp && tp.getBoundingClientRect();
              steps.push({ t: tp ? tp.innerText.replace(/\s+/g, ' ').slice(0, 50) : null, frame: !!fr, inView: !!t && t.top >= 0 && t.bottom <= innerHeight + 1 && t.left >= 0 && t.right <= innerWidth + 1, inModal: !!document.querySelector('#modal #learn403') });
              const nx = document.querySelector('#learn403 [data-a403="next"]'); if (!nx) break; nx.click();
            }
            if (L403.cur) end403(); if ($('#modal').open) closeModal();
            return { where, ok, steps, n: learn403Tours[key].steps.length };
          }, key);
          check(r.where === key && r.ok && r.steps.length >= 2 && r.steps.every(x => x.t && x.frame && x.inView && x.inModal), '3. тур «' + key + '» — окно узнано, ' + r.steps.length + ' шагов с рамкой в окне, пузырь в экране', r);
        }
        if (fx === 'f35') {
          await pg.evaluate(() => { s.ui05.panel = 'center'; render(); });
          await shot(pg, '407_wide_screen');
          await pg.evaluate(() => healthHub65()); await pg.waitForTimeout(120);
          await pg.evaluate(() => startTour403('hub:health', { force: true })); await pg.waitForTimeout(150);
          await shot(pg, '407_wide_tour_health');
          await pg.evaluate(() => { if (L403.cur) end403(); if ($('#modal').open) closeModal(); });
        }
        check(!errors.length, '3. ' + fx + ': туры без ошибок', errors.slice(0, 5));
        await ctx.close();
      }
      // Телефон: туры в окнах — рамка внутри окна, пузырь в экране.
      if (process.env.PHONE !== '0') {
        const { pg, ctx, errors } = await page(browser, { vp: PHONE, fx: 'f35' });
        for (const key of ['hub:health', 'hub:finance', 'win:invest']) {
          const r = await pg.evaluate(async (key) => {
            if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal();
            ACT403[learn403Tours[key].open](); await new Promise(r => setTimeout(r, 120));
            const ok = startTour403(key, { force: true }), steps = [];
            for (let i = 0; i < 8 && ok && L403.cur; i++) {
              await new Promise(r => setTimeout(r, 100));
              const fr = document.querySelector('#learn403 .fr403'), tp = document.querySelector('#learn403 .tip403'), t = tp && tp.getBoundingClientRect();
              steps.push({ frame: !!fr, inView: !!t && t.top >= 0 && t.bottom <= innerHeight + 1 && t.left >= 0 && t.right <= innerWidth + 1 });
              const nx = document.querySelector('#learn403 [data-a403="next"]'); if (!nx) break; nx.click();
            }
            if (L403.cur) end403(); if ($('#modal').open) closeModal();
            return { ok, steps };
          }, key);
          check(r.ok && r.steps.length >= 2 && r.steps.every(x => x.frame && x.inView), '3. телефон · тур «' + key + '» — рамка и пузырь в экране', r);
        }
        await pg.evaluate(() => { healthHub65(); startTour403('hub:health', { force: true }); }); await pg.waitForTimeout(200);
        await shot(pg, '407_phone_tour_health');
        await pg.evaluate(() => { if (L403.cur) end403(); if ($('#modal').open) closeModal(); });
        check(!errors.length, '3. телефон · туры без ошибок', errors.slice(0, 5));
        await ctx.close();
      }
      // Первый заход нажатием игрока: выбрано «сразу показывать» — тур сам; по умолчанию (первые три тура «сразу» —
      // турам 403) и «предлагать» — плашка «Впервые здесь?»; второй раз — ничего.
      for (const [mode, n] of [['auto', 0], [null, 0], ['offer', 3]]) {
        const { pg, ctx, errors } = await page(browser, { vp: WIDE, fx: 'f35', mode, n });
        await pg.click('section.action-hub65 button[onclick*="healthHub65"]'); await pg.waitForTimeout(450);
        const r = await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem('life403-learn')); return { cur: L403.cur && L403.cur.key, plate: document.querySelector('#modal .plate403')?.dataset.key || null, seen: o.seen['hub:health'] || 0, n: o.n }; });
        if (mode === 'offer') await shot(pg, '407_wide_plate_health');
        if (mode === 'auto') check(r.cur === 'hub:health' && r.seen === 1, '3. «сразу показывать»: первый заход в «Здоровье и восстановление» нажатием — тур сам', r);
        else check(!r.cur && r.plate === 'hub:health' && r.n === n, '3. ' + (mode || 'по умолчанию') + ': первый заход — плашка «Впервые здесь?», «первые три сразу» не тратятся', r);
        await pg.evaluate(() => { if (L403.cur) end403(); if ($('#modal').open) closeModal(); L403.plate = null; });
        if (mode !== 'offer') {
          await pg.click('section.action-hub65 button[onclick*="healthHub65"]'); await pg.waitForTimeout(450);
          const r2 = await pg.evaluate(() => ({ cur: L403.cur && L403.cur.key, plate: !!document.querySelector('#modal .plate403') }));
          check(!r2.cur && !r2.plate, '3. ' + (mode || 'по умолчанию') + ': второй заход — без тура и плашки', r2);
          await pg.evaluate(() => { if ($('#modal').open) closeModal(); });
        }
        if (mode === null) {
          // Тур 403 после плашки 407 — по-прежнему сам (первые три): «Финансы» из «Деньги и имущество».
          await pg.click('section.action-hub65 button[onclick*="financeHub65"]'); await pg.waitForTimeout(450);
          await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal .options button')].find(x => /^Бюджет/.test(optLabel273(x))); b.setAttribute('data-t407', '1'); });
          await pg.click('#modal [data-t407]'); await pg.waitForTimeout(450);
          const r3 = await pg.evaluate(() => ({ cur: L403.cur && L403.cur.key }));
          check(r3.cur === 'win:finance', '3. по умолчанию: после плашек второй волны тур «Финансы» 403 приходит сам', r3);
          await pg.evaluate(() => { if (L403.cur) end403(); if ($('#modal').open) closeModal(); });
        }
        check(!errors.length, '3. ' + (mode || 'по умолчанию') + ': без ошибок', errors.slice(0, 5));
        await ctx.close();
      }
    }
    if (want(4)) {
      for (const vp of process.env.PHONE === '0' ? [WIDE] : [WIDE, PHONE]) {
        const tag = vp === WIDE ? 'wide' : 'phone';
        const { pg, ctx, errors } = await page(browser, { vp, fx: 'f35', mode: 'auto', n: 9 });
        const lesson = () => pg.evaluate(() => { const d = $('#modal'), b = d && d.open && d.querySelector('details.lesson406'); if (!b) return null; const o = d.querySelector('.options'); const r = b.getBoundingClientRect(); return { key: b.dataset.lesson406, open: b.open, go: [...b.querySelectorAll('button.go406')].length, h2: d.querySelector('h2').textContent, outside: !b.closest('.options'), beforeOpts: !!o && !!(b.compareDocumentPosition(o) & 4) }; });
        const chip = () => pg.evaluate(() => { render(); const b = document.querySelector('.lesson406-chip'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { t: b.textContent, key: (b.getAttribute('onclick') || '').match(/'(\w+)'/)?.[1], inView: r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth + 1 }; });
        const seen = () => pg.evaluate(() => JSON.parse(window.localStorage.getItem('life403-learn') || '{}').seen || {});
        const reset = () => pg.evaluate(() => { if (typeof L403 !== 'undefined' && L403.cur) end403(); if ($('#modal').open) closeModal(); s.clock.running = false; s.clock.resumeAfterChoice = false; render(); });
        async function walkGo(k) {
          const out = { reached: false, path: [] };
          const g = (await pg.$$('#modal details.lesson406 button.go406'))[k]; if (!g) return out;
          await g.click(); await pg.waitForTimeout(380);
          for (let i = 0; i < 12; i++) {
            const t = await tip(pg); out.path.push((t || '-').slice(0, 80));
            if (t && /Готово/.test(t)) { out.reached = true; break; }
            const sh = await pg.$('#learn403 [data-a403="shut404"]'); if (sh) { await sh.click(); await pg.waitForTimeout(340); continue; }
            if (!t || /Сейчас нельзя/.test(t) || !(await clickFrame(pg))) break;
          }
          return out;
        }
        // Пройти все «Показать, где это» урока (первая — в окне, остальные — из окна урока).
        async function walkAll(key, label) {
          const b = await lesson(); const n = b ? b.go : 0; let ok = 0;
          for (let k = 0; k < n; k++) {
            if (k > 0) { await reset(); await pg.evaluate(key => lessonMenu406(key), key); await pg.waitForTimeout(200); }
            const w = await walkGo(k); if (w.reached) ok++;
            else check(false, '4. ' + tag + ' · ' + label + ' · «Показать, где это» №' + (k + 1) + ' — кликами до цели', w);
          }
          if (n) check(ok === n, '4. ' + tag + ' · ' + label + ' — все «Показать, где это» (' + n + ') кликами до цели');
          await reset();
        }
        async function viaChip(key, label, setup, undo) {
          const prep = await pg.evaluate(setup);
          const c = await chip();
          check(prep !== false && !!c && c.key === key && c.inView, '4. ' + tag + ' · ' + label + ' — кнопка «… — как это устроено →» у часов, в экране', { prep, c });
          if (!c) { if (undo) await pg.evaluate(undo); return; }
          if (key === 'interview') await shot(pg, '407_' + tag + '_chip_interview');
          await pg.click('.lesson406-chip'); await pg.waitForTimeout(260);
          const l = await lesson();
          check(!!l && l.key === key && l.open, '4. ' + tag + ' · ' + label + ' — окно урока', l);
          if (key === 'late' || key === 'decided') await shot(pg, '407_' + tag + '_lesson_' + key);
          check((await seen())['lesson:' + key] === 1, '4. ' + tag + ' · ' + label + ' — «пройдено» в life403-learn');
          await walkAll(key, label);
          const c2 = await chip();
          check(!c2 || c2.key !== key, '4. ' + tag + ' · ' + label + ' — второй раз кнопки нет', c2);
          if (undo) await pg.evaluate(undo);
        }
        // Отрисовка и кнопки — без Math.random и записи в s.
        const qd = await pg.evaluate(() => { const R = Math.random; let n = 0; Math.random = function () { n++; return R(); }; const a = SNAP(); try { render(); decorate407(); chipKey406(); for (const k of learn407T.order) blockHTML406(k, true); render(); } finally { Math.random = R; } return { n, same: a === SNAP() }; });
        check(qd.n === 0 && qd.same, '4. ' + tag + ': отрисовка и уроки 407 — без Math.random и без записи в s', qd);
        await viaChip('interview', 'Собеседование', () => { const x = path16(); const v = { id: 'vac-407', profession: 'retail', title: 'Продавец', employer: 'Магазин', country: s.country, city: residenceCity(), area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: 1000, hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 }; x.jobApplications.push({ id: 'app-407', vacancy: v, status: 'interview', probability: .5 }); return true; }, () => { const x = path16(); x.jobApplications = x.jobApplications.filter(a => a.id !== 'app-407'); });
        await viaChip('late', 'Просрочка', () => { s.money344 = s.money344 || {}; s.money344.late = (s.money344.late || []).concat([{ t: s.clock.ticks, k: 'bank', cc: s.country, id: 'd407' }]); return true; }, () => { s.money344.late = s.money344.late.filter(x => x.id !== 'd407'); });
        await viaChip('school6', 'Ребёнок в школе', () => { const k = s.people.find(p => p.id === __K); k.age = 6; if (k.bio27) k.bio27.born = s.clock.ticks - 73; return true; }, () => { const k = s.people.find(p => p.id === __K); k.age = 8; });
        await viaChip('decided', 'Герой решил сам', () => { s.char382 = s.char382 || { v: 382, n: 0, h: [] }; s.char382.h = (s.char382.h || []).concat([{ t: s.clock.ticks, k: 'test', o: 'Да' }]); return true; }, () => { s.char382.h.pop(); });
        await viaChip('abroad', 'Новая страна', () => { const x = path16(); x.residenceHistory = x.residenceHistory || []; x.residenceHistory.push({ country: 'de', from: s.clock.ticks - 30 }); x.residenceHistory.push({ country: s.country, from: s.clock.ticks - 1 }); return true; }, () => { const x = path16(); x.residenceHistory.splice(-2, 2); });
        // Выгорание: сначала окно «Выгорание и помощь» — урок в окне, потом кнопки у часов нет.
        {
          await pg.evaluate(() => { s.habits2811 = s.habits2811 || {}; s.habits2811.burn = Object.assign(s.habits2811.burn || { sc: 0 }, { on: { t0: s.clock.ticks } }); });
          const c0 = await chip();
          check(!!c0 && c0.key === 'burn', '4. ' + tag + ' · выгорание — кнопка у часов', c0);
          await pg.evaluate(() => burnMenu2811()); await pg.waitForTimeout(150);
          const l = await lesson(); const labels = await pg.evaluate(() => __labels());
          check(!!l && l.key === 'burn' && l.outside, '4. ' + tag + ' · окно «Выгорание и помощь» — урок «Выгорание», кнопки окна прежние', { l, labels });
          if (tag === 'wide') await shot(pg, '407_wide_lesson_burn');
          await walkAll('burn', 'Выгорание');
          const c1 = await chip(); check(!c1 || c1.key !== 'burn', '4. ' + tag + ' · выгорание — после урока в окне кнопки у часов нет', c1);
          await pg.evaluate(() => { s.habits2811.burn.on = null; });
        }
        // Дети после расставания: 382 не видит урока, игрок — один раз.
        {
          const r = await pg.evaluate(() => {
            const P = s.people.find(p => p.id === __P), k = s.people.find(p => p.id === __K);
            k.bio27.parents = ['player', P.id]; k.birth49.parents = ['player', P.id]; P.married = true; P.cohabit = true; s.housing.occupant = P.id;
            breakup(P.id); const b = [...document.querySelectorAll('#modal button')].find(b => /^Расстаться$/.test(((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim())); if (b) b.click();
            __close(); while ($('#modal').open) closeModal(); s.pending = [];
            return { role: P.role, item: decisionItems24().some(i => i.ref?.kind === 'div27581') };
          });
          await pg.evaluate(() => { D382.dec++; try { divMenu27581(__P); } finally { D382.dec--; } }); await pg.waitForTimeout(120);
          const l382 = await lesson();
          check(r.item && !l382 && !(await seen())['lesson:kidsdiv'], '4. ' + tag + ' · «Дети после расставания», открытое решением героя 382, — без урока', { r, l382 });
          await reset();
          await pg.evaluate(() => divMenu27581(__P)); await pg.waitForTimeout(150);
          const l = await lesson();
          check(!!l && l.key === 'kidsdiv' && l.open && l.outside, '4. ' + tag + ' · окно «Дети после расставания» — урок раскрыт, вне вариантов', l);
          if (tag === 'wide') await shot(pg, '407_wide_lesson_kidsdiv');
          await walkAll('kidsdiv', 'Дети после расставания');
          await pg.evaluate(() => { L406.last = null; divMenu27581(__P); }); await pg.waitForTimeout(150);
          check(!(await lesson()), '4. ' + tag + ' · второй раз — без урока');
          await reset();
        }
        // Диагноз (281).
        {
          const ok = await pg.evaluate(() => {
            s.age = 55; s.ill281 = { v: 1, plan: null, hist: [], chronic: [], n: 0 }; const z = s.ill281;
            z.plan = { n: ++z.n, id: 'colon', comp: 'health', age: 56, k: 1, t0: s.clock.ticks - 6, die: s.clock.ticks + 6, dx: s.clock.ticks, L: 6, c: cure281('colon', 56), st: 'wait' };
            diagnose281(z.plan); const q = s.pending.find(q => q.type === 'dx281'); if (!q) return false; openWin281(q); return true;
          });
          await pg.waitForTimeout(150);
          const l = await lesson();
          check(ok && !!l && l.key === 'diag' && l.open, '4. ' + tag + ' · окно «Диагноз» — урок «Диагноз»', { ok, l });
          if (tag === 'wide') await shot(pg, '407_wide_lesson_diag');
          // Окно из очереди: проводник ждёт ответа на него («Сначала ответьте на окно»), окно не закрывает.
          const g0 = (await pg.$$('#modal details.lesson406 button.go406'))[0];
          if (g0) { await g0.click(); await pg.waitForTimeout(300); }
          const t0 = await tip(pg), open0 = await pg.evaluate(() => $('#modal').open && /Диагноз/.test($('#modal h2').textContent));
          check(!!g0 && /Сначала ответьте на окно/.test(t0 || '') && open0, '4. ' + tag + ' · «Показать, где это» в окне диагноза из очереди — проводник ждёт ответа, окно остаётся', { t0, open0 });
          await pg.evaluate(() => { s.pending = []; }); await reset();
          await pg.evaluate(() => lessonMenu406('diag')); await pg.waitForTimeout(200);
          await walkAll('diag', 'Диагноз (из окна урока)');
          await pg.evaluate(() => { s.ill281.plan = null; s.pending = []; s.age = 35; });
        }
        // Конец жизни: кнопка на экране «Завершённая жизнь».
        {
          const e = await pg.evaluate(() => { __die(); try { if (typeof mobile270 === 'function' && mobile270() && s.ui05 && s.ui05.panel !== 'center') panelSelect('center'); } catch (x) {} render(); const b = document.querySelector('.end .lesson407-end'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { t: b.textContent, inView: r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth + 1 }; });
          check(!!e && /^Что дальше/.test(e.t) && e.inView, '4. ' + tag + ' · экран завершённой жизни — кнопка «Что дальше — как это устроено →»', e);
          if (e) {
            await shot(pg, '407_' + tag + '_end_button');
            await pg.click('.end .lesson407-end'); await pg.waitForTimeout(220);
            const l = await lesson();
            check(!!l && l.key === 'death' && l.open && l.go === 0, '4. ' + tag + ' · урок «Что дальше» — окно с четырьмя пунктами', l);
            await shot(pg, '407_' + tag + '_end_lesson');
            await pg.evaluate(() => { if ($('#modal').open) closeModal(); render(); });
            const again = await pg.evaluate(() => !!document.querySelector('.lesson407-end'));
            check(!again && (await seen())['lesson:death'] === 1, '4. ' + tag + ' · после урока кнопки нет, урок «пройдено»');
          }
        }
        check(!errors.length, '4. ' + tag + ': без ошибок', errors.slice(0, 5));
        await ctx.close();
      }
      // «Обучение по разделам» → «Уроки по событиям» — и новые уроки.
      const { pg, ctx } = await page(browser, { vp: WIDE, fx: 'f35', mode: 'auto' });
      const m = await pg.evaluate(() => { toursMenu403(); const t = __labels(); const b = [...document.querySelectorAll('#modal button')].find(b => /^Уроки по событиям/.test(((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent).trim())); if (b) b.click(); return { tours: t, list: __labels() }; });
      check(['Здоровье', 'Своё дело', 'Портфолио', 'Пенсия'].every(x => m.tours.includes(x)) && ['Собеседование', 'Просрочка', 'Диагноз', 'Что дальше'].every(x => m.list.includes(x)), '4. «Обучение по разделам» — туры второй волны, «Уроки по событиям» — уроки второй волны', m);
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение в проверке', String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); } finally { await browser.close(); }
  console.log(`\nИтог: ${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
