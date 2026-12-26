// Проверки сборки 523 «Отношения: без обязательств, привязанность, к семье партнёра» (rel523-data.js, rel523.js, rel523-win.js).
//   node tools/verify523_rel.js            — с индексом цен 294
//   INF=off node tools/verify523_rel.js    — без индекса
//   BASE=1 — index.html без файлов 523: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Без window.__rel523On — s побайтово как без файлов 523.
//  2. «Без обязательств»: кнопка, число на кнопке = исход, статус, карточка, человек не зовёт «встречаться»; «влюбился» —
//     окно и «Стать парой»; он с кем-то другим — конец.
//  3. Привязанность: мера, порог разговора о расставании, уговор «остаться», уход раз в год, тоска после расставания.
//  4. К родителям партнёра: кнопка вместо запрета, переезд сразу, уведомление 275.76 — прогноз = факт, страна без обычая,
//     сцена под одной крышей.
//  5. Само: две встречи «с привилегиями» за год — статус и запись; две «одной ночи» — нет.
//  6. Семейные окна ждут друг друга в обе стороны, конец статуса не ждёт окон, пауза 316 «друзья» при статусе.
//  7. Откат на прежнюю сборку (окно rel523 в очереди, s.housing.inlaw523) и продолжение 274.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="rel523(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 523, gender = 'f', on = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__move377On = 1; window.__kin339On = 1; if (on) window.__rel523On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    s.orientation = 'hetero';
    window.__close = () => { while ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => {
      if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) { s.pending = []; while ($('#modal').open) closeModal(); }
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; while ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; p.orientation = 'hetero'; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; p.inner.affection = 65; } return p; };
    window.__kid = (age, gender, P) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P.id] };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P.id]; k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__rent = () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 6; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 4; s.workHours = 40; s.hoursJob = s.job.title; };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = __btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money = (n = 6) => { const F = forecast27514(n); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round) }; };
    window.__mark = () => (s.log || []).filter(e => /[{}|]/.test(String(e.title || '') + String(e.text || ''))).map(e => e.title + ': ' + String(e.text || '').slice(0, 80));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Партнёр, который живёт с родителями (atParents377 — по зерну человека и возрасту).
    window.__atPar = gender => {
      for (let a = 20; a < 40; a++) { const P = __person('Партнер', 70, a, gender); P.partnerSince = s.year - 1; P.cohabit = false; if (atParents377(P)) return P; s.people.splice(s.people.indexOf(P), 1); }
      return null;
    };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}
const near = (F, f, tol = 2) => Array.isArray(F) && Array.isArray(f) && F.length === f.length && F.every((v, i) => Math.abs(v - f[i]) <= tol);

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), p16 = order.indexOf('fixes516.js'), d = order.indexOf('rel523-data.js'), j = order.indexOf('rel523.js'), w = order.indexOf('rel523-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > p16 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. rel523-data.js и rel523.js — после fixes516.js, перед fixes27590*.js', order.slice(p16, f90 + 1));
    check(BASE || w > 0 && w < g, '0. rel523-win.js — до gate277b.js');
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['rel523.js', 'rel523-data.js', 'rel523-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по порядку');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 385), '0. кэш life-offline-317.385 или новее');
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 523, '0. build414 — сборка 523 и новее', b414 && b414[0]);
    check(BASE || /pendingClass277\.rel523='answer'/.test(D('director277-data.js')) && ver.dv(INDEX0, 385), '0. director277-data.js: окно rel523, ?v=317.385 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'rel523-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'rel523-data\.js'/.test(TA), '0. rel523-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || +((/rel523:\s*(\d+)/.exec(D('tools/order_check.js'))||[])[1]||0) >= 523, '0. order_check: LATE.rel523');
    const src = BASE ? '' : ['rel523.js', 'rel523-data.js', 'rel523-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random игры, верхних let/var и lookbehind');
    const rows = BASE ? {} : (() => { const sb = { window: {} }; sb.window = sb; new Function('window', D('rel523-data.js') + ';window.R=inlaw523Country;')(sb); return sb.R; })();
    const all = require('./lib/countries.js').KNOWN || require('./lib/countries.js').ALL;
    check(BASE || all.every(cc => rows[cc] && Number.isFinite(rows[cc].m) && Number.isFinite(rows[cc].f) && /^[ABC]$/.test(rows[cc].c)), '0. inlaw523Country — все страны реестра с уверенностью', all.filter(cc => !rows[cc]));
    check(BASE || /(Текущая сборка —|до неё) 523/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /без обязательств, привязанность, к семье партнёра с 523/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-523.txt')), '0. CLAUDE.md, CHANGES-523.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 523' : 'код: файлы 523') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага ----------
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = () => {
        __grow(30); __rent();
        const P = __person('Партнер', 70, 31, 'm'); P.partnerSince = s.year - 6; P.cohabit = true; P.inner.strain = 85; P.inner.trust = 20;
        __kid(5, 'f', P);
        const Q = __person('Знакомый', 50, 29, 'm'); Q.inner.desire = 85; Q.format18 = 'casual';
        try { relationshipMenu63(Q.id); } catch (e) {} __close();
        try { personSections42(P); divorceAt27547(P); persuade27586(P, 'stay'); householdMenu54(); } catch (e) {} __close();
        for (let i = 0; i < 14; i++) __month();
        try { render(); forecast27514(6); moodParts351(); } catch (e) {}
        return SNAP();
      };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__rel523On — s побайтово как без файлов 523', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Без обязательств ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        __grow(27); __rent();
        const P = __person('Знакомый', 55, 28, 'm'); P.inner.desire = 85; P.format18 = 'casual';
        out.why = typeof nsaWhy523 === 'function' ? nsaWhy523(P) : 'нет';
        out.p = typeof nsaOdds523 === 'function' ? nsaOdds523(P).p : 0;
        relationshipMenu63(P.id);
        const b = __btn(/^Предложить без обязательств/); out.hint = b ? b.innerText : '';
        out.pct = Math.round(out.p * 100);
        __close();
        // число на кнопке = исход: тот же бросок
        out.roll = typeof h2752 === 'function' ? h2752('523|nsa|' + P.id + '|' + s.clock.ticks + '|0') : 1;
        out.expect = out.roll < out.p;
        if (typeof nsaAsk523 === 'function') nsaAsk523(P.id);
        out.st = s.rel523?.c?.[P.id]?.st || null;
        if (!out.expect && out.st !== 'on') { cfg523.nsa.odds.lo = .99; cfg523.nsa.odds.hi = .995; s.rel523.retry[P.id] = 0; nsaAsk523(P.id); out.st2 = s.rel523?.c?.[P.id]?.st || null; } else out.st2 = out.st;
        out.rec = !!s.log.find(e => e.title === 'Без обязательств · ' + P.name);
        const sec = personSections42(P).find(x => x && x.title === 'Чувства');
        out.card = !!sec && sec.rows.some(r => r.label === 'Между вами');
        out.ini = initiativeWhy68(P, 'pair');
        // «влюбился» — окно и «Стать парой»
        cfg523.nsa.love.p = 1; s.rel523.c[P.id].t0 = s.clock.ticks - 10; s.rel523.c[P.id].last = s.clock.ticks;
        P.romance18 = { dates: 3, mutual: true, after: 0 };
        __month(true);
        out.q = (s.pending || []).find(q => q.type === 'rel523')?.k || null;
        s.pending = s.pending.filter(q => q.type === 'rel523');
        if (s.pending.length) resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        out.lpTxt = document.querySelector('#modal')?.textContent || '';
        out.clicked = __click(/^Стать парой/);
        __close();
        out.pair = currentPartner()?.id === P.id;
        // он с кем-то другим — конец (новый человек, без пары у героя)
        const Q = __person('Знакомый', 55, 29, 'm'); Q.inner.desire = 85; Q.format18 = 'casual';
        const keep = currentPartner(); if (keep) { keep.role = 'Друг'; }
        out.qwhy = nsaWhy523(Q); nsaAsk523(Q.id); out.qst = s.rel523.c[Q.id]?.st;
        const R = __person('Знакомый', 30, 30, 'f'); Q.agency55 = Q.agency55 || {}; Q.agency55.partner = R.id; R.agency55 = R.agency55 || {}; R.agency55.partner = Q.id; cfg523.nsa.love.p = 0;
        __month();
        out.qend = s.rel523.c[Q.id]?.st; out.qwhy2 = s.rel523.c[Q.id]?.why;
        out.mark = __mark(); out.bad = __bad(); return out;
      });
      check(r.why === '' && r.p > 0, '2. «без обязательств» можно: влечение есть, пары нет', r);
      check(r.hint && r.hint.includes(r.pct + '%'), '2. кнопка «Предложить без обязательств» — согласится — N%', [r.hint, r.pct]);
      check(r.st === (r.expect ? 'on' : null), '2. число на кнопке = исход (бросок h2752)', [r.st, r.expect, r.roll, r.p]);
      check(r.st2 === 'on' && r.rec && r.card, '2. статус, запись «Без обязательств · Имя», строка «Между вами» в «Чувствах»', r);
      check(!!r.ini, '2. пока «без обязательств» — человек не зовёт «встречаться»', r.ini);
      check(r.q === 'loveP' && /Больше, чем просто так/.test(r.title) && r.clicked && r.pair, '2. «влюбился» — окно, «Стать парой» — пара', r);
      check(r.qwhy === '' && r.qst === 'on' && r.qend === 'end' && r.qwhy2 === 'taken', '2. он с кем-то другим — «без обязательств» кончается', r);
      check(Array.isArray(r.mark) && !r.mark.length && !/[{}|]/.test(r.lpTxt || '') && /[а-яё]/.test(r.hint || ''), '2. записи, окно и подсказка — без разметки рода', [r.mark, String(r.lpTxt).slice(0, 300), r.hint]);
      check(r.bad && !r.bad.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 3. Привязанность ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        __grow(38); __rent();
        const P = __person('Партнер', 70, 39, 'm'); P.partnerSince = s.year - 10; P.cohabit = true; P.married = true;
        __kid(8, 'f', P); __kid(5, 'm', P);
        out.att = typeof att523 === 'function' ? att523(P) : { v: 0, parts: [] };
        out.div = divorceAt27547(P); const tr0 = P.inner.trust, sr0 = P.inner.strain; P.inner.trust = 30; P.inner.strain = 70;
        window.__rel523On = 0; out.div0 = divorceAt27547(P); out.st0 = persuade27586(P, 'stay').yes; window.__rel523On = 1;
        out.st1 = persuade27586(P, 'stay').yes;
        // Окно 275.86 «… хочет уйти»: число на кнопке «Уговорить остаться» — то же, что исход (с привязанностью).
        { const q = { type: 'stay27586', id: P.id, t: s.clock.ticks }, res = persuade27586(P, 'stay', { key: q.t });
          stayMenu86(q, P); const b = __btn(new RegExp('^' + T86.stay.btn.stay)); out.stayHint = b ? (b.innerText || '') : ''; out.stayY = Math.round(res.yes * 100); __close(); }
        P.inner.trust = tr0; P.inner.strain = sr0;
        const sec = personSections42(P).find(x => x && x.title === 'Чувства');
        out.card = !!sec && sec.rows.some(r => r.label === 'Привязанность');
        // уход раз в год: без «держит» — окно 275.86, с «держит» — остаётся
        P.inner.strain = 90; P.inner.trust = 10;
        const H = cfg523.att.hold, keep = { k: H.k, max: H.max };
        H.k = 0; H.max = 0; s.lastAnnual = s.year - 1; s.pending = [];
        annualLife();
        out.win0 = (s.pending || []).some(q => q.type === 'stay27586' && q.id === P.id);
        s.pending = []; P.role = 'Партнер'; P.cohabit = true; P.inner.strain = 90; P.inner.trust = 10;
        H.k = 1; H.max = 1; s.lastAnnual = s.year - 1; s.year++;
        annualLife();
        out.win1 = (s.pending || []).some(q => q.type === 'stay27586' && q.id === P.id);
        out.hold = !!s.log.find(e => e.title === 'Остаётся · ' + P.name);
        Object.assign(H, keep); s.pending = [];
        // расставание — тоска
        P.role = 'Партнер'; P.cohabit = true;
        P.role = 'Бывший партнер'; P.cohabit = false;
        endPair27579(P, 'partner');
        out.miss = !!s.rel523?.miss && s.rel523.miss.id === P.id;
        const M = moodParts351(); out.rowMiss = (M.rows || []).find(r => r.k === 'miss523')?.v ?? null;
        out.sum = Math.abs((M.rows || []).reduce((n, r) => n + r.v, 0) - moodBase27545()) < 1e-6;
        out.bad = __bad(); return out;
      });
      check(r.att && r.att.v >= 50 && r.att.parts.length >= 3, '3. привязанность: годы, дети, дом, брак — ' + (r.att && r.att.v), r.att);
      check(r.div > r.div0, '3. порог разговора о расставании выше (' + r.div0 + ' → ' + r.div + ')', r);
      check(r.st1 > r.st0, '3. уговор «остаться» — «да» выше (' + r.st0 + ' → ' + r.st1 + ')', r);
      check(r.stayY === Math.round(r.st1 * 100) && r.stayHint.includes(r.stayY + '%'), '3. окно «… хочет уйти»: на кнопке «Уговорить остаться» — тот же шанс ' + r.stayY + '%', [r.stayHint, r.stayY]);
      check(r.card, '3. строка «Привязанность» в «Чувствах»');
      check(r.win0 && !r.win1 && r.hold, '3. уход раз в год: держит привязанность — окна нет, запись «Остаётся · Имя»', r);
      check(r.miss && r.rowMiss < 0 && r.sum, '3. после расставания — тоска в «Почему настроение такое», сумма = обычный уровень', r);
      check(r.bad && !r.bad.length && !errors.length, '3. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 4. К родителям партнёра ----------
    if (want(4)) {
      // 4а. Переезд сразу (герой живёт с родителями), сцена под одной крышей.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'in', gender: 'f' });
        const r = await ev(pg, () => {
          const out = {};
          __grow(26); s.cash = c().cost * 3;
          out.mode0 = s.housing?.mode;
          const P = __atPar('m'); out.P = !!P; if (!P) return out;
          out.why = typeof inlawWhy523 === 'function' ? inlawWhy523(P) : 'нет';
          out.why377 = toPartnerWhy377(P);
          // Отрисовка и окна не пишут в s: второй проход по тем же экранам — s тот же.
          const warm = () => { householdMenu54(); __close(); personSections42(P); actionCatalog24(); moodParts351(); try { render(); } catch (e) {} };
          warm(); const snap0 = SNAP(); warm(); out.pure = snap0 === SNAP() ? true : __diff(snap0, SNAP());
          householdMenu54(); out.labels = __labels(); __close();
          move377Cfg.odds.lo = .99; move377Cfg.odds.hi = .995;
          // Окно — прежнее окно 377 со своими словами; согласие — по кнопке окна.
          if (typeof inlawMenu523 === 'function') inlawMenu523(P.id);
          out.menuT = document.querySelector('#modal h2')?.innerText || document.querySelector('#modal')?.innerText?.slice(0, 80) || '';
          out.menuL = __labels(); out.menuTxt = document.querySelector('#modal')?.textContent || ''; out.menuClick = __click(/^Предложить переехать к его родителям/);
          __close();
          out.mode = [s.housing?.mode, s.housing?.occupant === P.id, s.housing?.inlaw523?.pid === P.id];
          out.cost = homeCost();
          out.rec = (s.log.find(e => e.title === 'Переезд к партнёру · ' + P.name)?.text) || '';
          // родители партнёра и сцена
          const m = __person('Родственник', 50, 54, 'f'); m.bio27 = { parents: [], children: [P.id], history: [], education: [] }; if (P.bio27) P.bio27.parents = [m.id]; else P.bio27 = { parents: [m.id], children: [], history: [], education: [] };
          cfg523.inlaw.scene.p = 1; cfg523.inlaw.scene.after = 0; cfg523.inlaw.scene.gap = [0, 0];
          if (s.housing?.inlaw523) s.housing.inlaw523.t = s.clock.ticks - 5;
          __month(true);
          s.pending = (s.pending || []).filter(q => q.type === 'rel523');
          out.q = s.pending[0]?.k || null;
          if (s.pending.length) { resolvePending(); out.title = document.querySelector('#modal h2')?.innerText || ''; out.labels2 = __labels(); out.milTxt = document.querySelector('#modal')?.textContent || ''; __click(/^(Подстроиться|Согласиться|Принять помощь|Привыкнуть|Помогать весь день)/); }
          __close();
          out.mil = !!s.log.find(e => /^Под одной крышей · /.test(e.title));
          // Все сцены — роль родителя: в начале фразы с заглавной, посреди — строчной.
          const o0 = { N: P, R: 'Свекровь', r: 'свекровь', M: m.name, g: 'f', g2: 'm' };
          out.mid = []; for (const S of Object.values(T523.inlaw.sc)) for (const x of [S.text, ...S.o.flatMap(O => [O.l, O.r, O.ok?.r, O.no?.r])]) { const t = fill523(x || '', o0); if (/[а-яё,—] Свекровь/.test(t) || /(^|[.!?…»] )свекровь/.test(t)) out.mid.push(t.slice(0, 90)); }
          // Расставание у родителей партнёра (275.79): съезжаете на съёмное, отметка уходит, прогноз = факт.
          s.cash = c().cost * 4; P.role = 'Бывший партнер'; endPair27579(P, 'you');
          out.after = [s.housing?.mode, s.housing?.occupant || null, Number.isFinite(homeCost())];
          out.money = __money(4); out.inl2 = !!s.housing?.inlaw523;
          out.bad = __bad(); return out;
        });
        check(r.P && /живёт с родителями/.test(r.why377 || '') && r.why === '', '4. партнёр живёт с родителями: 377 — запрет, 523 — можно', r);
        check(r.pure === true, '4. окна и отрисовка не пишут в s', r.pure);
        check(Array.isArray(r.labels) && r.labels.some(l => /^Переехать к его родителям/i.test(l)), '4. «Быт и договорённости» — кнопка «Переехать к его родителям»', r.labels);
        check(/К семье партн[её]ра · /i.test(r.menuT) && r.menuClick, '4. окно «К семье партнёра · Имя», кнопка «Предложить переехать к его родителям»', [r.menuT, r.menuL]);
        check(!/[{}|]|<[^>]*\|/.test((r.menuTxt || '') + (r.milTxt || '')) && (r.milTxt || '').length > 20, '4. в окнах переезда и сцены — без разметки рода', [String(r.menuTxt).slice(0, 300), String(r.milTxt).slice(0, 300)]);
        check(r.mode && r.mode[0] === 'host' && r.mode[1] && r.mode[2] && r.cost > 0, '4. переезд: жилец у партнёра, отметка inlaw523, своя доля быта ' + r.cost, r.mode);
        check(/родител/.test(r.rec), '4. запись «Переезд к партнёру» — к его родителям', r.rec);
        check(r.q === 'mil' && /^Под одной крышей · Свекровь — /i.test(r.title || '') && r.mil, '4. сцена «Под одной крышей · Свекровь — Имя»', r);
        check(Array.isArray(r.mid) && r.mid.length === 0, '4. роль в сценах: с заглавной — только в начале фразы', r.mid);
        check(r.after && r.after[0] === 'rent' && r.after[1] === null && r.after[2] && !r.inl2 && near(r.money?.F, r.money?.fact), '4. расставание у родителей партнёра — на съёмное, отметка снята, прогноз = факт', r.after && [r.after, r.inl2, r.money]);
        check(r.bad && !r.bad.length && !errors.length, '4. без NaN и ошибок', [r.bad, errors]);
        await ctx.close();
      }
      // 4б. Уведомление о выезде 275.76: прогноз = факт через месяц переезда.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'tr', gender: 'f', seed: 5231 });
        const r = await ev(pg, () => {
          const out = {};
          __grow(27); __rent();
          const P = __atPar('m'); out.P = !!P; if (!P) return out;
          out.why = typeof inlawWhy523 === 'function' ? inlawWhy523(P) : 'нет';
          move377Cfg.odds.lo = .99; move377Cfg.odds.hi = .995;
          if (typeof inlawAsk523 === 'function') inlawAsk523(P.id);
          __close();
          out.notice = s.lease27576 ? [s.lease27576.to, s.lease27576.inlaw523, s.lease27576.at - s.clock.ticks] : null;
          const n = s.lease27576 ? s.lease27576.at - s.clock.ticks + 2 : 3;
          out.money = __money(n);
          out.mode = [s.housing?.mode, s.housing?.occupant === P.id, s.housing?.inlaw523?.pid === P.id];
          out.bad = __bad(); return out;
        });
        check(r.P && r.why === '' && r.notice && r.notice[0] === 'partner377' && r.notice[1] === 1, '4. аренда: уведомление хозяину с отметкой к семье партнёра', r);
        check(near(r.money?.F, r.money?.fact), '4. прогноз = факт через месяц переезда', r.money);
        check(r.mode && r.mode[0] === 'host' && r.mode[1] && r.mode[2], '4. в месяц выезда — у родителей партнёра', r.mode);
        check(r.bad && !r.bad.length && !errors.length, '4. без NaN и ошибок (аренда)', [r.bad, errors]);
        await ctx.close();
      }
      // 4г. Другой город: согласие — прежний переезд «Близкий» 377, в конце — у его родителей (отметка, запись).
      {
        const { pg, ctx, errors } = await page(browser, { country: 'in', gender: 'f', seed: 5232 });
        const r = await ev(pg, () => {
          const out = {};
          __grow(27); s.cash = c().cost * 6;
          const here = residenceCity(), there = cities[s.country].find(x => x !== here);
          const P = __atPar('m'); out.P = !!P; if (!P) return out;
          P.city18 = there; out.there = there;
          out.why = inlawWhy523(P);
          move377Cfg.odds.lo = .99; move377Cfg.odds.hi = .995;
          inlawAsk523(P.id);
          out.far = [!!s.move377?.far, s.move377?.far?.inlaw523 || 0]; out.rec = s.log[0]?.title + ': ' + s.log[0]?.text;
          __close();
          out.queued = queueMove68('family', P.id, 'family');
          for (let i = 0; i < 4 && s.housing.occupant !== P.id; i++) __month();
          out.after = [residenceCity() === there, s.housing?.mode, s.housing?.occupant === P.id, s.housing?.inlaw523?.pid === P.id, !!s.move377?.far];
          out.done = s.log.slice(0, 10).map(e => e.title + ': ' + String(e.text || '').slice(0, 120)).find(t => /^Теперь живёте вместе · /.test(t)) || '';
          out.bad = __bad(); return out;
        });
        check(r.P && r.why === '' && r.far && r.far[0] && r.far[1] === 1 && /родител/.test(r.rec || ''), '4. другой город: согласие с отметкой к семье партнёра, запись — к родителям', r);
        check(r.queued && r.after && r.after[0] && r.after[1] === 'host' && r.after[2] && r.after[3] && !r.after[4] && /родител/.test(r.done), '4. другой город: переезд делом 377 — у его родителей, отметка, запись', r);
        check(r.bad && !r.bad.length && !errors.length, '4. без NaN и ошибок (другой город)', [r.bad, errors]);
        await ctx.close();
      }
      // 4в. Страна без обычая.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'f' });
        const r = await ev(pg, () => {
          const out = {};
          __grow(26);
          const P = __atPar('m'); out.P = !!P; if (!P) return out;
          out.why = typeof inlawWhy523 === 'function' ? inlawWhy523(P) : '';
          householdMenu54(); out.labels = __labels(); __close();
          return out;
        });
        check(r.P && /почти не живут/.test(r.why) && !(r.labels || []).some(l => /родителям/.test(l)), '4. Нидерланды: «здесь почти не живут» — кнопки нет', r);
        check(!errors.length, '4. без ошибок (Нидерланды)', errors);
        await ctx.close();
      }
    }

    // ---------- 5. Само: две встречи «с привилегиями» ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        __grow(27); __rent();
        const P = __person('Знакомый', 55, 28, 'm'); P.inner.desire = 85;
        const Q = __person('Знакомый', 55, 29, 'm'); Q.inner.desire = 85;
        // Встречу ставит прежний planMeeting53 (согласие человека — Math.random на время вызова), проходит месяц.
        const meet = (X, kind) => { const rand = Math.random; Math.random = () => 0; let ok = false; try { ok = planMeeting53(X.id, kind); } finally { Math.random = rand; } X.meetingAfter53 = 0; return ok; };
        const done = (X, kind) => (s.taskArchive05 || []).filter(t => t.kind === 'meeting53' && t.label === meetingKinds53[kind].name + ' · ' + X.name && t.state === 'completed').length;
        const go = (X, kind) => { const n0 = done(X, kind); meet(X, kind); for (let i = 0; i < 3 && done(X, kind) === n0; i++) __month(); return done(X, kind) > n0; };
        out.why0 = nsaWhy523(P);
        out.m1 = go(P, 'benefits');
        out.st1 = s.rel523?.c?.[P.id]?.st || null; out.ben1 = (s.rel523?.ben?.[P.id] || []).length;
        const n0 = s.log.length;
        out.m2 = go(P, 'benefits');
        out.st2 = s.rel523?.c?.[P.id]?.st || null; out.how = s.rel523?.c?.[P.id]?.how || null;
        out.rec = s.log.slice(0, s.log.length - n0 + 2).some(e => /«без обязательств»/.test(String(e.text || '')) && String(e.text || '').includes(P.name));
        // Две «одной ночи» с другим человеком — не договорённость.
        out.q1 = go(Q, 'ons'); out.q2 = go(Q, 'ons');
        out.qst = s.rel523?.c?.[Q.id]?.st || null;
        out.mark = __mark(); out.bad = __bad(); return out;
      });
      check(r.why0 === '' && r.m1 && r.st1 === null && r.ben1 === 1, '5. первая встреча «с привилегиями» — ещё не статус', r);
      check(r.m2 && r.st2 === 'on' && r.how === 'auto', '5. вторая встреча за год — «без обязательств» само', r);
      check(r.rec, '5. запись о том, что теперь «без обязательств» (к встрече или своя)', r);
      check(r.q1 && r.q2 && r.qst === null, '5. две «одной ночи» — не статус', r);
      check(Array.isArray(r.mark) && !r.mark.length, '5. записи — без разметки рода', r.mark);
      check(r.bad && !r.bad.length && !errors.length, '5. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 6. Месяц: семейные окна ждут друг друга, конец статуса не ждёт окон, пауза 316 ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {};
        __grow(27); __rent();
        const P = __person('Знакомый', 55, 28, 'm'); P.inner.desire = 85; P.format18 = 'casual';
        // Math.random игры 523 не тратит: кнопка, месяц, окна, карточка, подсказки.
        const rand0 = Math.random; let nr = 0; Math.random = () => { nr++; return rand0(); };
        try {
          cfg523.nsa.odds.lo = .99; cfg523.nsa.odds.hi = .995; nsaAsk523(P.id);
          relationshipMenu63(P.id); __close(); personSections42(P); moodParts351(); meetingWhy53(P, 'benefits'); actionCatalog24();
        } finally { Math.random = rand0; }
        out.nr = nr;
        out.st = s.rel523?.c?.[P.id]?.st;
        const c = s.rel523.c[P.id]; c.t0 = s.clock.ticks - 10; c.last = s.clock.ticks; cfg523.nsa.love.p = 1;
        const T = s.clock.ticks, again = () => { s.rel523.mt = -1; monthAll523(); };
        s.director277 = s.director277 || {}; s.director277.g = s.director277.g || { held: [] };
        // Окно опеки 446 у шлюза — окно 523 не встаёт.
        s.director277.g.held = [{ q: { type: 'cust446', k: 'mv', n: 'x' }, c: 'answer', t: T }]; s.pending = [];
        again(); out.held = (s.pending || []).some(q => q.type === 'rel523');
        s.director277.g.held = []; s.pending = [];
        again(); out.free = (s.pending || []).some(q => q.type === 'rel523');
        // Окно 523 в очереди — ждут и сборки со своим списком (446, 477, 494, 298…339).
        window.__fix478On = 1; // семейные окна 478 (busy298…339) — под webdriver только с флагом
        out.waits = [busy298(), busyRe446().test('rel523'), waitsRe477(famRe477), famWaits494(), busyRe498().test('rel523')];
        // Он с кем-то другим, а в очереди окно — статус всё равно кончается в этом месяце.
        const R = __person('Знакомый', 30, 30, 'f'); P.agency55 = P.agency55 || {}; P.agency55.partner = R.id; R.agency55 = R.agency55 || {}; R.agency55.partner = P.id;
        s.pending = [{ type: 'views445', id: 'x' }];
        again(); out.end = s.rel523.c[P.id].st; out.why = s.rel523.c[P.id].why;
        s.pending = [];
        // Пауза 316 «останемся друзьями»: близость закрыта, а при «без обязательств» — открыта.
        const S = __person('Знакомый', 55, 29, 'm'); S.inner.desire = 85;
        S.rom316 = { pair: { ans: 'friends', t: s.clock.ticks, until: s.clock.ticks + 24 } }; S.rejected = true;
        out.w0 = meetingWhy53(S, 'benefits');
        P.agency55.partner = null; R.agency55.partner = null;
        s.rel523.retry = {}; nsaAsk523(S.id);
        out.sst = s.rel523.c[S.id]?.st; out.w1 = meetingWhy53(S, 'benefits');
        out.bad = __bad(); return out;
      });
      check(r.nr === 0, '6. Math.random игры не тратится (кнопка, окно, карточка, «Найти действие»)', r.nr);
      check(r.st === 'on' && r.held === false && r.free === true, '6. окно 523 ждёт семейного окна у шлюза', r);
      check(Array.isArray(r.waits) && r.waits.every(Boolean), '6. окно 523 в очереди — ждут и 298…339, 446, 477, 494, 498', r.waits);
      check(r.end === 'end' && r.why === 'taken', '6. конец «без обязательств» — в тот же месяц, даже если в очереди окно', r);
      check(Array.isArray(r.w0) && r.w0.length > 0 && r.sst === 'on' && Array.isArray(r.w1) && r.w1.length === 0, '6. пауза 316 «друзья»: при «без обязательств» близость открыта', r);
      check(r.bad && !r.bad.length && !errors.length, '6. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 7. Откат на прежнюю сборку и продолжение 274 ----------
    if (want(7)) {
      const A = await page(browser, { country: 'in', gender: 'f' });
      const snap = await ev(A.pg, () => {
        __grow(26); s.cash = c().cost * 3;
        const P = __atPar('m'); if (!P) return null;
        move377Cfg.odds.lo = .99; move377Cfg.odds.hi = .995; inlawAsk523(P.id); __close();
        const Q = __person('Знакомый', 55, 28, 'm'); Q.inner.desire = 85;
        st523().c[Q.id] = { t0: s.clock.ticks, st: 'on', n: 0, last: s.clock.ticks, love: null };
        s.pending = [{ type: 'rel523', k: 'offer', n: Q.id, t: s.clock.ticks }];
        return { snap: SNAP(), pid: P.id, inl: !!s.housing?.inlaw523 };
      });
      check(snap && snap.inl, '7. сохранение с s.housing.inlaw523 и окном rel523 в очереди', snap && snap.inl);
      await A.ctx.close();
      if (snap) {
        const B = await page(browser, { country: 'in', gender: 'f', base: true, on: false });
        const r = await ev(B.pg, async ([txt, pid]) => {
          const out = {};
          s = JSON.parse(txt); s.clock.running = false;
          try { resolvePending(); } catch (e) { out.err = String(e); }
          await new Promise(res => setTimeout(res, 60));
          while ($('#modal').open) closeModal();
          const t0 = s.clock.ticks;
          for (let i = 0; i < 4; i++) { s.clock.running = false; if (!s.pending.length || s.pending[0]?.type === 'rel523') { try { advanceMonth(); } catch (e) { out.err = String(e); } } s.pending = s.pending.filter(q => q.type === 'rel523'); while ($('#modal').open) closeModal(); if (s.pending.length) { try { resolvePending(); } catch (e) { out.err = String(e); } await new Promise(res => setTimeout(res, 60)); while ($('#modal').open) closeModal(); } }
          out.moved = s.clock.ticks - t0; out.left = (s.pending || []).some(q => q.type === 'rel523');
          out.host = s.housing?.mode === 'host' && s.housing.occupant === pid;
          out.bad = __bad(); return out;
        }, [snap.snap, snap.pid]);
        check(r && !r.err && r.moved >= 3 && !r.left && r.host, '7. прежняя сборка: окно rel523 снимается, месяцы идут, жильё у партнёра — как было', r);
        check(!B.errors.length, '7. без ошибок страницы (прежняя сборка)', B.errors);
        await B.ctx.close();
      }
      const C = await page(browser, { country: 'in', gender: 'f' });
      const r = await ev(C.pg, async () => {
        const out = {};
        __grow(50); s.cash = c().cost * 3;
        const P = __atPar('m'); if (!P) return { noP: 1 };
        move377Cfg.odds.lo = .99; move377Cfg.odds.hi = .995; inlawAsk523(P.id); __close();
        out.inl = !!s.housing?.inlaw523;
        P.married = true; P.partnerSince = s.year - 25;
        const k = person('Ребенок', 24, 'f', s.country); k.city18 = residenceCity(); s.people.push(k); familyState27(); if (k.bio27) k.bio27.parents = ['player', P.id]; k.role = 'Ребенок';
        st523().miss = { id: 'x', t: s.clock.ticks, v: 60, until: s.clock.ticks + 6 };
        s.dead = true; s.ending = 'x'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {}
        window.lifeStored274 = () => true; // сохранение в тесте выключено (window.save) — проверяем перенос, а не хранилище
        out.ok = continueAs274(k.id);
        out.rel = !!(s.rel523 && (s.rel523.miss || Object.keys(s.rel523.c || {}).length));
        out.inl2 = !!s.housing?.inlaw523;
        let err = null; try { for (let i = 0; i < 4; i++) __month(); render(); } catch (e) { err = String(e).slice(0, 200); }
        out.err = err; out.bad = __bad(); return out;
      });
      check(r && r.inl && r.ok && !r.rel && !r.inl2 && !r.err && r.bad && !r.bad.length, '7. продолжение 274: s.rel523 и s.housing.inlaw523 не переходят, живёт без ошибок', r);
      check(!C.errors.length, '7. без ошибок страницы (продолжение)', C.errors);
      await C.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
