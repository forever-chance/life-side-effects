// Проверки сборки 363 «Дети партнёра: отчим, мачеха, приёмная семья» (step363-data.js, step363.js, step363-win.js).
//   node tools/verify363_step.js            — с индексом цен 294
//   INF=off node tools/verify363_step.js    — без индекса
//   BASE=1 — index.html без step363*.js: проверки нового поведения падают.  ONLY=2,5 — только разделы.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__step363On.
//  0. Подключение, офлайн-список, кэш, text_audit, без Math.random, lookbehind и верхних let/var, документы.
//  1. Флаг выключен: s побайтово как без файлов (партнёр и ребёнок партнёра, 14 месяцев).
//  2. Ребёнок нового партнёра: заводится в месяце (не у партнёра старого сохранения), подпись «Падчерица», запись,
//     в «Детях и потомках»; месяц и отрисовка случайных чисел игры не тратят, отрисовка не пишет.
//  3. Живёт с вами: день рождения 361 в «Ожидают ответа»; деньги — партнёр по 301 (ваш бюджет не меняется),
//     прогноз = факт.
//  4. Сцены: окно через шлюз, число на кнопке = исход, напряжение партнёра — причина «дети».
//  5. Просьбы: секция, лагерь, животное — партнёр решает, число на кнопке = исход; платит партнёр или вы.
//  6. Расставание: ребёнок остаётся с партнёром, «Остаться на связи», дела 275.81 нет, не романтический кандидат.
//  7. Приёмный ребёнок: в системах как родной; день рождения — не в месяц, когда ребёнок появился.
//  8. Продолжение 274 за падчерицу: мать — «Мать», умерший — «Отчим», s.step363 снят.
//  9. Старое сохранение: снимок, у партнёра, который уже был, ребёнка задним числом нет.
//  10. Взрослый ребёнок партнёра при расставании — не родня.  11. Смерть партнёра — ребёнок ко второму родителю.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="step363(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',').map(Number)) : null;
const want = n => !ONLY || ONLY.has(n);
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 361, age = '18', gender = 'f', inf = process.env.INF || '', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(on => { if (on) { window.__wed359On = true; window.__bday361On = true; window.__step363On = true; } }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__save0 = window.save; window.__flush0 = window.flushSave264; window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}const EXTRA = () => {
  window.__mon = () => {
    __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
    const pend = [...s.pending]; s.pending = []; if ($('#modal').open) closeModal();
    if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    return pend;
  };
  window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
  window.__mk = (g = 'm', bond = 80, age = 32) => { const P = __person('Партнер', bond, age, g); P.partnerSince = s.year - 3; P.lastVisit = s.year; P.lastBond = P.bond; P.inner.trust = 85; P.inner.strain = 3; P.inner.affection = 85; P.character43 = { ids: [] }; return P; };
  window.__rec = t => s.log.find(e => e.title === t) || null;
  window.__recRe = re => s.log.find(e => re.test(e.title)) || null;
  window.__w = () => decisionItems24().filter(i => i?.ref?.kind === 'w359').map(i => i.title);
  window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
  window.__clear = () => { for (const p of s.people) if (p.role === 'Партнер') { p.role = 'Бывший партнер'; p.married = false; } if (s.wed359) { s.wed359.eng = null; } __close(); };
};
const EXTRA363 = () => {
  // Ребёнок у нового партнёра — наверняка (шанс, второй ребёнок, где живёт) — только для теста.
  window.__force = (age) => { if (typeof step363Cfg !== 'object') return; step363Cfg.gen.age = [[18, 1]]; step363Cfg.gen.two = 0; step363Cfg.gen.home = { f: 1, m: 1 }; };
  window.__partner = (g = 'm', age = 34) => { const P = __mk(g, 80, age); P.cohabit = true; P.occupation = 'Инженер'; P.privateCash = c().cost * 2; return P; };
  window.__stepKid = (P) => s.people.find(k => k.step363 && k.step363.of === P.id) || null;
  window.__setAge = (k, a) => { const d = a - k.age; k.age = a; k.birthYear = s.year - a; if (k.bio27 && Number.isFinite(k.bio27.born)) k.bio27.born -= d * 12; };
  window.__lab = p => (typeof kinLabel2757 === 'function' ? kinLabel2757(p) : p.role);
  window.__st = () => decisionItems24().filter(i => i?.ref?.kind === 'st363');
  window.__b = () => decisionItems24().filter(i => i?.ref?.kind === 'b361');
  window.__recAll = re => s.log.filter(e => re.test(e.title));
};

const diffs = (A, B) => { const x = JSON.parse(A), y = JSON.parse(B), out = []; const walk = (u, v, p) => { if (out.length > 8 || u === v) return; if (typeof u !== 'object' || typeof v !== 'object' || !u || !v) { out.push(p + ': ' + JSON.stringify(u)?.slice(0, 60) + ' → ' + JSON.stringify(v)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(u), ...Object.keys(v)])) walk(u[k], v[k], p + '.' + k); }; walk(x, y, 's'); return out; };
async function open(browser, o = {}) { const P = await page(browser, o); await P.pg.evaluate(EXTRA); await P.pg.evaluate(EXTRA363); return P; }

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без step363*.js' : 'код: step363*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const w = order.indexOf('step363-win.js'), g = order.indexOf('gate277b.js'), d = order.indexOf('step363-data.js'), j = order.indexOf('step363.js'), k = order.indexOf('forks306.js'), f = order.indexOf('fixes27590.js');
      check(BASE || w > order.indexOf('birthday361-win.js') && w < g && d >= 0 && j === d + 1 && d > order.indexOf('birthday361.js') && j < f && j < k && require('./order_check').tail(order, j, k), '0. step363-win.js до gate277b.js; step363-data.js и step363.js — после 361, перед fixes27590*.js и forks306.js', order.slice(Math.max(0, d - 2), j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['step363.js', 'step363-data.js', 'step363-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-317\.(12[7-9]|1[3-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.127 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'step363-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'step363-data\.js'/.test(ta), '0. step363-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['step363.js', 'step363-win.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\(\)(?!;?\s*$)/.test(src.replace(/Math\.random=function|const keep=Math\.random|Math\.random=keep|ambition:Math\.random\(\)|educationWish:Math\.random\(\)|childrenWish:Math\.random\(\)/g, '')) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. случайные числа — только под calm363, без lookbehind и верхних let/var');
      check(BASE || /step363/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-363.txt')) && /verify363_step/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')) && fs.existsSync(path.join(ROOT, 'docs/plans/step/texts-363.md')), '0. CLAUDE.md, CHANGES-363.txt, release-suite.sh, тексты для владелицы');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /fn:'step363a'/.test(dd) && /fn:'step363o'/.test(dd) && /pendingClass277\.step363='answer'/.test(dd) && /freqTable277\.step363=/.test(dd), '0. классы записей и окна — строками в director277-data.js');
      if (!BASE) {
        const c = {}; new Function('ctx', fs.readFileSync(path.join(ROOT, 'step363-data.js'), 'utf8') + ';ctx.T=T363;ctx.C=step363Cfg;')(c);
        const all = JSON.stringify(c.T);
        check(!/(^|[^А-Яа-яЁё])(у|с|к|от|для|о|про|без|со) \{[NP]\}/i.test(all) && !/(позвать|попросить|спросить|позвонить|написать) \{[NP]\}/i.test(all), '0. имена — не после предлога и не после «позвать/спросить…» (не склоняются)');
        check(c.C.gen.age.every(([a, v]) => a >= 18 && v >= 0 && v < 1) && c.C.req.minAge >= 5, '0. таблица шансов — разумная');
      }
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await open(browser, { on: false, index, country: 'ru', gender: 'f' });
        const r = await ev(pg, () => {
          __adult({ age: 34 }); __month();
          const P = __partner('m', 38);
          const k = person('Родственник', 7, 'f', s.country); k.city18 = residenceCity(); k.parentId = P.id; s.people.push(k); enrichPerson(k); k.role = 'Родственник'; k.age = 7;
          for (let i = 0; i < 14; i++) __month();
          render();
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, '"savedAt":""'), st: !!s.step363 };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.st, '1. флаг выключен: s побайтово как без step363*.js (партнёр и его ребёнок, 14 мес.)', a.r.error || b.r.error || diffs(a.r.snap, b.r.snap));
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    // ---------- 2–6. Ребёнок партнёра ----------
    if (want(2) || want(3) || want(4) || want(5) || want(6)) {
      const { pg, ctx, errors } = await open(browser, { country: 'ru', gender: 'f', seed: 3632 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 33 });
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        s.birthMonth = (s.clock.month + 7) % 12;
        __month(); out.snap0 = !!s.step363;
        __force();
        const budget0 = monthlyBudget(), kids0 = childBudget150().count;
        const P = __partner('m', 38); P.privateCash = c().cost * 3;
        __month();
        const k = __stepKid(P);
        out.gen = k ? { role: k.role, lab: __lab(k), parents: k.bio27?.parents, home: k.step363?.home, rec: __recRe(/^(Падчерица|Пасынок) · /)?.text || null, age: k.age, city: k.city18 === residenceCity() } : null;
        if (!k) return out;
        // Месяц ребёнка заводит без случайных чисел игры.
        { const z = s.step363; const n0 = s.people.length; s.people = s.people.filter(x => x !== k); delete z.chk[P.id]; const cnt = __rand(); month363(); out.genRand = cnt(); const k2 = __stepKid(P); out.genAgain = !!k2 && k2 !== k && s.people.length === n0; if (k2 && k2 !== k) { s.people = s.people.filter(x => x !== k2); s.people.push(k); } }
        const groups = familyRelationGroups166();
        out.desc = (groups.find(g => g.id === 'descendants')?.list || []).some(p => p.id === k.id);
        out.other = groups.filter(g => g.id !== 'descendants').some(g => (g.list || []).some(p => p.id === k.id));
        { __close(); render(); __close(); const A = SNAP(), cnt = __rand(); render(); familyRelationGroups166(); decisionItems24(); out.renderRand = cnt(); out.renderWrite = __diff(A, SNAP()); }
        // 3. Живёт с вами.
        __setAge(k, 8);
        out.with = withUs363(k, P);
        out.kidsBudget = [kids0, childBudget150().count];
        out.pay = { payers: payers301(k).map(p => p.id), P: P.id, cost: kidsCost301(P) };
        const budget1 = monthlyBudget(); out.budgetSame = Math.round(budget0.expense ?? 0) === Math.round(budget1.expense ?? 0);
        { const born = s.clock.ticks - k.age * 12; k.bio27.born = born; out.bday = __b().filter(i => i.q.person === k.id).map(i => i.title); }
        { const c0 = P.privateCash, due = kidsDue363(P); s.director277 && (s.director277.y = null); __month(); out.wallet = { c0: Math.round(c0), c1: Math.round(P.privateCash), due: Math.round(due) }; }
        out.miss = __recRe(new RegExp('^Забыли · ' + k.name + '$'))?.text || null;
        // Ребёнок у второго родителя (тот же город) — партнёр не платит долю 301.
        { k.step363.home = 'x'; out.payX = payers301(k).length; k.step363.home = 'p'; }
        // Прогноз = факт (кошелёк партнёра на пределе: доля общих расходов зависит от расходов на ребёнка).
        { const keep = { ...step363Cfg.scene }; for (const x of ['no', 'trip', 'school', 'name', 'rule']) step363Cfg.scene[x] = { ...step363Cfg.scene[x], p: 0 }; const rp = step363Cfg.req.p; step363Cfg.req.p = 0;
          // Подарки 361 на ваш день рождения — разовые, в прогнозе их нет (как у 361): на время проверки выключены.
          window.__bday361On = false; P.privateCash = c().cost * .15; P.occupation = 'Поиск работы'; if (P.agency55) P.agency55.job = null;
          const o = {}; __money6(o); out.f3 = o; out.f3.P = Math.round(P.privateCash); window.__bday361On = true; Object.assign(step363Cfg.scene, keep); step363Cfg.req.p = rp; P.privateCash = c().cost * 3; P.occupation = 'Инженер'; }
        // 4. Сцены.
        __setAge(k, 9);
        s.step363.w[k.id] = s.clock.ticks - 4; s.step363.last = -99; s.step363.sc[k.id] = {};
        for (const x of ['trip', 'school', 'name', 'rule']) step363Cfg.scene[x].p = 0; step363Cfg.scene.no.p = 1;
        s.pending = []; month363();
        const q = s.pending.find(x => x.type === 'step363');
        out.q = q ? { k: q.k, n: q.n === k.id } : null;
        if (q) {
          s.pending = [q]; if (s.director277?.g) { s.director277.g.held = []; } resolvePending();
          out.win = { title: document.querySelector('#modal h2,#modal h3')?.textContent || '', labels: __labels(), modal: __modal() };
          const x = odds363('no', 'talk', k, P), yes = h363('roll|no|' + k.id + '|' + q.t + '|talk') < x;
          const t0 = k.inner.trust; out.hintX = Math.round(x * 100);
          __click(/^Сесть и поговорить всерьёз/); __close();
          const rec = __recRe(/^Не мама · /);
          out.talk = { yes, rec: rec?.text || null, okText: rec ? rec.text.includes('по-взрослому') : null, trust: [t0, k.inner.trust] };
        }
        // Остальные сцены: открываются, главная кнопка — запись или изменение отношений, без ошибок.
        out.more = {};
        for (const kind of ['trip', 'school', 'name', 'rule']) {
          for (const x of ['no', 'trip', 'school', 'name', 'rule']) step363Cfg.scene[x].p = x === kind ? 1 : 0;
          __setAge(k, kind === 'name' ? 14 : 10); k.inner.trust = 60; k.inner.strain = 30;
          s.step363.w[k.id] = s.clock.ticks - 30; s.step363.last = -99; s.step363.sc[k.id] = {};
          s.pending = []; __close(); month363();
          const q2 = s.pending.find(x => x.type === 'step363');
          if (!q2) { out.more[kind] = null; continue; }
          s.pending = [q2]; resolvePending();
          const labels = __labels(), n0 = s.log.length, kt = { ...k.inner }, pt = { ...P.inner }, c0 = s.cash;
          const re = { trip: /^Выходные втроём · /, school: /^Пойти самим/, name: /^«Зови/, rule: /^Настоять на своём/ }[kind];
          const b = __btn(re); const dis = !!(b && b.disabled);
          if (b) b.click(); __close();
          out.more[kind] = { kind: q2.k, labels, recs: s.log.length - n0, top: s.log[0]?.title, moved: JSON.stringify(kt) !== JSON.stringify(k.inner) || JSON.stringify(pt) !== JSON.stringify(P.inner), spent: Math.round(c0 - s.cash), shown: s.step363.sc[k.id][kind] != null, dis };
        }
        for (const x of ['no', 'trip', 'school', 'name', 'rule']) step363Cfg.scene[x].p = 0;
        __setAge(k, 9);
        // Спор о воспитании: напряжение партнёра с причиной «дети».
        { P.why27547 = []; fx363(null, P, { ps: 3 }, 'test'); out.cause = (P.why27547 || []).map(w => w[1]); }
        // 5. Просьбы.
        step363Cfg.scene.no.p = 0; s.pending = [];
        const req = {};
        for (const kind of ['club', 'camp', 'pet']) {
          s.step363.ro = null; s.step363.rq = {}; step363Cfg.req.p = 1; step363Cfg.req.kinds = { [kind]: 5 };
          P.privateCash = c().cost * 3;
          month363();
          const it = __st().find(i => i.ref.id.startsWith('r|'));
          const R = s.step363.ro;
          if (!it || !R) { req[kind] = { none: true }; continue; }
          openDecision24('st363', it.ref.id);
          const labels = __labels(), modal = __modal();
          const x = reqOdds363(R, P, true), yes = h363('rq|' + R.key + '|sup') < x, pc0 = P.privateCash, petN = (s.pets || []).length;
          const hint = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(t => /Поддержать просьбу/.test(t)) || '';
          __click(/^Поддержать просьбу/); __close();
          req[kind] = { title: it.title, labels, hint, x: Math.round(x * 100), yes, rec: __recRe(/^Просьба · /)?.text || null, paid: Math.round(pc0 - P.privateCash), price: Math.round(R.price || 0),
            club: k.step363.club?.type || null, pet: (s.pets || []).length - petN, owner: (s.pets || []).slice(-1)[0]?.household183?.owner === P.id, open: !!s.step363.ro };
          s.log = s.log.filter(e => !/^Просьба · /.test(e.title));
        }
        // «Оплатить самим» — лагерь: ваши деньги, ровно цена.
        { s.step363.ro = null; s.step363.rq = {}; step363Cfg.req.kinds = { camp: 5 }; month363(); const it = __st().find(i => i.ref.id.startsWith('r|')), R = s.step363.ro;
          if (it && R) { openDecision24('st363', it.ref.id); const c0 = s.cash; __click(/^Оплатить самим/); __close(); req.hero = { paid: Math.round(c0 - s.cash), price: Math.round(R.price), rec: __recRe(/^Просьба · /)?.text || null }; } }
        // Не ответили — партнёр решил без вас.
        { s.step363.ro = null; s.step363.rq = {}; step363Cfg.req.kinds = { club: 5 }; month363(); const R = s.step363.ro; step363Cfg.req.p = 0;
          for (let i = 0; i < 4 && s.step363.ro; i++) __month(); req.alone = { had: !!R, open: !!s.step363.ro, rec: __recRe(/^Просьба · /)?.text || null, club: k.step363.club?.type || null }; }
        step363Cfg.req.p = 0;
        out.req = req;
        // 6. Расставание.
        s.pending = []; __close();
        endPair27579(P, 'player');
        out.br = { role: k.role, ex: k.step363?.ex === P.id, lab: __lab(k), items: __st().map(i => i.title), div: !!(s.div27581?.c?.[P.id]), rom: (() => { const a = k.age; k.age = 20; const v = romanceEligible18(k); k.age = a; return v; })(),
          with: withUs363(k, currentPartner()), desc: (familyRelationGroups166().find(g => g.id === 'descendants')?.list || []).some(p => p.id === k.id) };
        const kp = __st().find(i => i.ref.id.startsWith('k|'));
        if (kp) { openDecision24('st363', kp.ref.id); out.br.labels = __labels(); __click(/^Остаться на связи/); __close(); out.br.keep = !!k.step363.keep; out.br.rec = __recRe(/^На связи · /)?.text || null; out.br.desc2 = (familyRelationGroups166().find(g => g.id === 'descendants')?.list || []).some(p => p.id === k.id); }
        for (let i = 0; i < 3; i++) __month();
        out.br.city = k.city18; out.br.Pcity = P.city18 || residenceCity();
        out.log363 = s.log.filter(e => /^(Падчерица|Пасынок|Не мама|Не папа|Поездка втроём|Собрание|Зовёт|Как звать|Спор о воспитании|Просьба|На связи|Попрощались|День рождения|Забыли) · /.test(e.title)).map(e => e.title + ' — ' + e.text);
        out.bad = __bad();
        return out;
      });
      note(JSON.stringify({ ...r, log363: undefined }).slice(0, 3500)); if (process.env.DUMP) console.log((r.log363 || []).join("\n") + "\n" + JSON.stringify(r.more, null, 0));
      if (want(2)) {
        check(r.gen && r.gen.age >= 1, '2. возраст ребёнка — от года', r.gen && r.gen.age);
        check(!r.error && r.snap0 && r.gen && r.gen.role === 'Родственник' && ['Падчерица', 'Пасынок'].includes(r.gen.lab) && JSON.stringify(r.gen.parents) === JSON.stringify([r.gen.parents?.[0]]) && r.gen.home === 'p' && r.gen.rec && r.gen.city, '2. у нового партнёра — ребёнок: «Падчерица/Пасынок», родитель — партнёр, запись, живёт с ним', r.error || r.gen);
        check(r.genRand === 0 && r.genAgain, '2. ребёнок заводится без случайных чисел игры', { n: r.genRand, again: r.genAgain });
        check(r.desc && !r.other, '2. в «Людях» — в «Детях и потомках»', { desc: r.desc, other: r.other });
        check(r.renderRand === 0 && r.renderWrite && !r.renderWrite.length, '2. отрисовка не пишет и случайных чисел не тратит', { n: r.renderRand, w: r.renderWrite });
      }
      if (want(3)) {
        check(r.with && r.kidsBudget && r.kidsBudget[0] === r.kidsBudget[1] && r.budgetSame, '3. живёт с вами; ваш бюджет и «Дети» бюджета не меняются', { with: r.with, kids: r.kidsBudget, same: r.budgetSame });
        check(r.pay && r.pay.payers.length === 1 && r.pay.payers[0] === r.pay.P && r.pay.cost > 0, '3. платит партнёр по правилам 301', r.pay);
        check(r.wallet && r.wallet.due > 0 && r.wallet.c1 < r.wallet.c0 + 1, '3. расходы на ребёнка — из денег партнёра', r.wallet);
        check(r.bday && r.bday.length === 1, '3. день рождения ребёнка партнёра — в «Ожидают ответа» (361)', r.bday);
        check(r.miss === null || /(устроил|Торт, гости)/.test(r.miss), '3. «Забыли» у ребёнка партнёра — свой текст (праздник был у родителя)', r.miss);
        check(r.payX === 0, '3. ребёнок у второго родителя — партнёр долю 301 не платит', r.payX);
        check(r.f3 && JSON.stringify(r.f3.F) === JSON.stringify(r.f3.fact), '3. прогноз = факт (кошелёк партнёра на пределе)', r.f3);
      }
      if (want(4)) {
        check(r.q && r.q.k === 'no' && r.q.n && r.win && /Ты мне не мама/.test(r.win.title + r.win.modal) && r.win.labels.some(l => /^Сесть и поговорить всерьёз/.test(l)), '4. сцена «Ты мне не мама» — окном через очередь', { q: r.q, win: r.win && { t: r.win.title, l: r.win.labels } });
        check(r.win && new RegExp('договоритесь — ' + r.hintX + '%').test(r.win.modal), '4. на кнопке — шанс', r.win && r.win.modal.slice(0, 600));
        check(r.talk && r.talk.rec && r.talk.okText === r.talk.yes && (r.talk.yes ? r.talk.trust[1] > r.talk.trust[0] : r.talk.trust[1] <= r.talk.trust[0]), '4. число на кнопке = исход (запись и доверие)', r.talk);
        check(r.cause && (r.cause.includes('step') || r.cause.includes('kids')), '4. напряжение партнёра — причина «дети в сводной семье» (275.47; с 364 — свой ключ step)', r.cause);
        for (const kind of ['trip', 'school', 'name', 'rule']) { const m = r.more && r.more[kind]; check(m && m.kind === kind && m.shown && !m.dis && m.labels.length >= 3 && m.recs > 0 && m.moved && (kind !== 'trip' || m.spent > 0), '4. сцена «' + kind + '» — окно, кнопка, запись и отношения' + (kind === 'trip' ? ', цена списана' : ''), m); }
      }
      if (want(5)) {
        for (const kind of ['club', 'camp', 'pet']) {
          const q = r.req && r.req[kind];
          check(q && !q.none && /^Просьба · /.test(q.title) && new RegExp('согласится — ' + q.x + '%').test(q.hint) && !q.open && q.rec && (q.yes ? !/«нет»/.test(q.rec) : /«нет»/.test(q.rec)), '5. просьба (' + kind + '): пункт, шанс на кнопке = исход', q);
          if (q && q.yes) check(kind === 'club' ? !!q.club : kind === 'camp' ? q.paid === q.price && q.price > 0 : q.pet === 1 && q.owner && q.paid === q.price, '5. ' + kind + ': согласились — платит партнёр (секция — с расходами на ребёнка)', q);
        }
        check(r.req && r.req.alone && r.req.alone.had && !r.req.alone.open && /не торопиться/.test(r.req.alone.rec || '') && /«нет»/.test(r.req.alone.rec || ''), '5. не ответили — партнёр без вас «нет» (без денег: прогноз ничего не ждёт)', r.req && r.req.alone);
        check(r.req && r.req.hero && r.req.hero.paid === r.req.hero.price && r.req.hero.price > 0 && /оплатили вы/.test(r.req.hero.rec || ''), '5. «Оплатить самим» — ваши деньги, ровно цена', r.req && r.req.hero);
      }
      if (want(6)) {
        const b = r.br || {};
        check(b.role === 'Знакомый' && b.ex && /^Бывш(ая падчерица|ий пасынок)$/.test(b.lab) && !b.with && !b.div, '6. расставание: ребёнок остаётся с партнёром, «Бывшая падчерица», дела 275.81 нет', b);
        check(b.items && b.items.some(t => /^После расставания · /.test(t)) && b.keep && b.rec && b.desc2, '6. «Остаться на связи» — пункт, запись, в «Детях и потомках»', b);
        check(b.rom === false, '6. бывшая падчерица — не романтический кандидат', b.rom);
        check(b.city === b.Pcity, '6. ребёнок живёт там же, где партнёр', { city: b.city, P: b.Pcity });
      }
      check(r.bad && !r.bad.length, '2–6. NaN нет', r.bad);
      check(!errors.length, '2–6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Приёмный ребёнок ----------
    if (want(7)) {
      const { pg, ctx, errors } = await open(browser, { country: 'de', gender: 'm', seed: 3637 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 36 }); __month();
        const P = __partner('f', 35);
        const p = person('Ребенок', 6); p.parentId = P.id; p.adopted49 = true; p.birth49 = { method: 'adoption', parents: [] }; p.bond = 75; s.people.push(p); enrichPerson(p);
        familyState27();
        const born0 = p.bio27.born;
        __month();
        out.born = { born0, born: p.bio27.born, m: ((born0 - p.bio27.born) % 12 + 12) % 12, mark: !!s.step363?.ad?.[p.id] };
        out.own = { kids: ownChildren55().some(x => x.id === p.id), budget: childBudget150().count, b361: kids361().some(x => x.id === p.id), pay: payers301(p).length, kinds: childKinds55(p).length, lab: __lab(p), step: withUs363(p, P) };
        out.bad = __bad();
        return out;
      });
      note(JSON.stringify(r));
      check(!r.error && r.own && r.own.kids && r.own.budget >= 1 && r.own.b361 && r.own.pay === 0 && r.own.kinds > 0 && !r.own.step && /^(Сын|Дочь)$/.test(r.own.lab), '7. приёмный ребёнок — в своих детях, бюджете, днях рождения и просьбах; не ребёнок партнёра', r.error || r.own);
      check(r.born && r.born.mark && r.born.born <= r.born.born0 && r.born.born0 - r.born.born < 12, '7. месяц рождения приёмного — по зерну (не месяц, когда появился в семье), возраст тот же', r.born);
      check(!errors.length && r.bad && !r.bad.length, '7. ошибок и NaN нет', [errors.slice(0, 3), r.bad]);
      await ctx.close();
    }

    // ---------- 8. Продолжение 274 за падчерицу ----------
    if (want(8)) {
      const { pg, ctx, errors } = await open(browser, { country: 'es', gender: 'f', seed: 3638 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40 }); __month(); __force();
        const P = __partner('m', 42); P.married = true;
        __month();
        const k = __stepKid(P); if (!k) return { none: true };
        __setAge(k, 12); k.gender = 'f';
        window.save = __save0; window.flushSave264 = __flush0;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); save(); flushSave264(); render();
        const c = continueCandidates274().find(c => c.id === k.id);
        out.cand = c ? { label: c.label, minor: c.minor?.kind || null } : null;
        if (!c) return out;
        const given = k.givenName166 || String(k.name).split(' ')[0];
        const ok = continueAs274(k.id);
        const dad = s.people.find(p => p.id === P.id), D = s.people.find(p => p.died274);
        out.ok = ok; out.name = s.name === given; out.dad = dad ? { role: dad.role, lab: __lab(dad) } : null; out.D = D ? __lab(D) : null;
        out.st = s.step363 === undefined && !s.people.some(p => p.step363); out.home = s.housing?.mode; out.occ = s.housing?.occupant === P.id;
        return out;
      });
      note(JSON.stringify(r));
      check(!r.error && r.cand && r.cand.label === 'Падчерица' && r.cand.minor === 'parent', '8. в списке продолжения — падчерица (будет жить с отцом)', r.error || r.cand);
      check(r.ok && r.name && r.dad && r.dad.role === 'Отец' && r.D === 'Мачеха' && r.st, '8. продолжение: отец — «Отец», умершая — «Мачеха», s.step363 снят', r);
      check(!errors.length, '8. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10–11. Взрослый ребёнок при расставании; смерть партнёра ----------
    if (want(10) || want(11)) {
      const { pg, ctx, errors } = await open(browser, { country: 'ru', gender: 'm', seed: 36310 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 50 }); __month(); __force(); step363Cfg.gen.kidMax = 30;
        const P = __partner('f', 52); __month();
        const a = __stepKid(P); if (!a) return { none: true };
        __setAge(a, 26); a.step363.home = 'adult'; a.inner.affection = 60;
        const mum = __person('Мать', 70, 78, 'f');
        out.adult0 = { rel: relative2757(a), help: elderHelpers58(mum).some(q => q.id === a.id) };
        endPair27579(P, 'player');
        out.adult = { role: a.role, ex: a.step363.ex === P.id, lab: __lab(a), rel: relative2757(a), tree: typeof kinTree27590 === 'function' ? kinTree27590(a) : null, help: elderHelpers58(mum).some(q => q.id === a.id), item: __st().some(i => i.q.person === a.id) };
        // Смерть партнёра: ребёнок жил с вами.
        const P2 = __partner('f', 40); __month();
        const k = __stepKid(P2); if (!k) return out;
        __setAge(k, 9); k.step363.home = 'p'; k.inner.affection = 50; __month();
        out.before = { with: withUs363(k, P2) };
        P2.alive = false; __month();
        out.dead = { role: k.role, ex: k.step363.ex === P2.id, gone: !!k.step363.gone, home: k.step363.home, city: k.city18 !== residenceCity(), rec: __recRe(/^Ко второму родителю · /)?.text || null, item: __st().some(i => i.q.person === k.id), lab: __lab(k), rel: relative2757(k) };
        out.bad = __bad();
        return out;
      });
      note(JSON.stringify(r));
      check(!r.error && r.adult0 && r.adult0.rel && r.adult && r.adult.role === 'Знакомый' && r.adult.ex && /^Бывш/.test(r.adult.lab) && !r.adult.rel && r.adult.tree === false && !r.adult.help && r.adult.item, '10. взрослый ребёнок партнёра при расставании — «Знакомый», не родня (relative2757, kinTree27590, elderHelpers58), «Остаться на связи»', r.error || r.adult);
      check(r.before && r.before.with && r.dead && r.dead.role === 'Знакомый' && r.dead.ex && r.dead.gone && r.dead.home === 'x' && r.dead.city && r.dead.rec && r.dead.item && !r.dead.rel, '11. смерть партнёра — ребёнок уезжает ко второму родителю: запись, «Остаться на связи», не родня', r.dead);
      check(!errors.length && r.bad && !r.bad.length, '10–11. ошибок и NaN нет', [errors.slice(0, 3), r.bad]);
      await ctx.close();
    }

    // ---------- 9. Старое сохранение ----------
    if (want(9)) {
      const { pg, ctx, errors } = await open(browser, { country: 'ru', gender: 'f', seed: 3639 });
      const r = await ev(pg, () => {
        __adult({ age: 38 }); __force();
        const P = __partner('m', 40); const n0 = s.people.length;
        __month(); const a = { st: !!s.step363, chk: s.step363?.chk?.[P.id] != null, kid: !!__stepKid(P) };
        __month(); __month();
        return { ...a, kid2: !!__stepKid(P), n: s.people.length - n0 };
      });
      check(!r.error && r.st && r.chk && !r.kid && !r.kid2, '9. старое сохранение: снимок, у партнёра, который уже был, ребёнка задним числом нет', r);
      check(!errors.length, '9. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
