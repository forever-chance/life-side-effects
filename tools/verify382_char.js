// Проверки сборки 382 «Характер решает» (char382-data.js, char382.js).
//   node tools/verify382_char.js            — с индексом цен 294
//   INF=off node tools/verify382_char.js    — без индекса
//   BASE=1 — index.html без char382*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__char382On — s побайтово как без файлов 382 (36 месяцев с 18 лет; «Самостоятельность» — «немного»).
//  2. По видам развилок (естественные пункты жизни и предложения партнёра): в срок решает герой; выбор = подсказка в окне;
//     серые варианты не выбираются; пункт закрыт; запись «Вы решили сами» у развилок-ответов.
//  3. Разные черты → разные решения (то же окно, разные черты героя).
//  4. «Самостоятельность» «нет» — прежнее поведение: решения нет, s.char382 не заводится.
//  5. Деньги: «немного» — без заметных трат; «заметно» — помощник за деньги; прогноз после решения = факт.
//  6. Неделя (276) не сходится — окна «Неделя не сходится» нет, берётся вариант без часов.
//  7. Отрисовка и подсказка ничего не пишут и случайных чисел не тратят; «Самостоятельность» говорит о решениях.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO382 = INDEX0.replace(/<script src="char382(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO382 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// Системы, которые дают пункты «Ожидают ответа» (как у стенда): включены в обеих сторонах сравнения.
const FL382 = ['__fam340On', '__money344On', '__circ347On', '__vol348On', '__bday361On', '__wed359On', '__mir342On', '__kin339On', '__elder338On', '__step363On', '__move377On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 382, gender = 'f', on = true, lvl = 'some', index = INDEX, money = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, lvl, fl]) => { window.__auto325Def = 'some'; if (lvl) window.__auto325Lvl = lvl; for (const k of fl) window[k] = 1; if (on) window.__char382On = 1; }, [on, lvl, FL382]);
  await ctx.addInitScript(m => { if (m) window.__money344On = 1; }, money);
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
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


// Внутри страницы: прогон месяцев «пассивно» и проверка развилок в срок.
function SETUP() {
  window.__items = () => { try { return (decisionItems24() || []).filter(i => i && i.ref); } catch (e) { return []; } };
  // Пункты вида из want: в месяц срока — подсказка (как у игрока), потом ход с решением героя; в остальные месяцы герой не решает.
  window.__kinds = (want, months, o = {}) => {
    const done = {}, on0 = window.__char382On;
    for (let m = 0; m < months && Object.keys(done).length < want.length; m++) {
      if (s.dead) break;
      if (o.each) o.each(m);
      const t = s.clock.ticks;
      let fire = null;
      for (const it of __items()) { const K = typeof kindOf382 === 'function' ? kindOf382(it) : null; if (!K || !want.includes(K.key) || done[K.key]) continue; if (due382(it, K) === t) { fire = { it, K }; break; } }
      if (!fire && typeof kindOf382 !== 'function') { for (const it of __items()) { const k = it.ref.kind; if (want.includes(k) && !done[k] && (it.expires ?? it.q?.expires) === t) { fire = { it, K: { key: k } }; break; } } }
      if (fire) {
        const { it, K } = fire;
        if (o.pre) o.pre(it, K);
        const st0 = JSON.stringify(decisionRecord24(it.ref) || null);
        // Окно — как у игрока (герой не решает: решение — только в ходе месяца); подсказка — в окне.
        window.__char382On = 1;
        try { openDecision24(it.ref.kind, it.ref.id); } catch (e) {}
        const hint = document.querySelector('#modal .hint382')?.textContent || '';
        const opts = typeof domOpts382 === 'function' ? domOpts382() : [];
        // Подсказка и выбор только читают: окно уже открыто — снимок, потом ещё раз подсказка и выбор.
        const r0 = Math.random; let rn = 0; Math.random = function () { rn++; return r0(); };
        const snap = SNAP();
        const exp = typeof pick382 === 'function' ? pick382(K, it, opts) : null;
        if (typeof hintFor382 === 'function') hintFor382(it.ref);
        const pure = SNAP() === snap;
        Math.random = r0;
        window.__char382On = 0;
        __close();
        window.__char382On = 1;
        const n0 = (s.char382?.h || []).length, L0 = s.log.length, week = [];
        const sh = show; show = function (title, ...a) { if (/Неделя не сходится/.test(String(title))) week.push(title); return sh.call(this, title, ...a); };
        try { __month(); } finally { show = sh; window.__char382On = on0; }
        const h = (s.char382?.h || []).slice(n0).find(x => x.k === K.key && x.t === t);
        const L = s.log.slice(0, s.log.length - L0);
        done[K.key] = { t, ref: it.ref, title: it.title, hint, exp: exp && exp.label, why: exp && exp.why, got: h ? h.o : null, grp: h ? h.g : null,
          opts: opts.map(x => (x.dis ? '[x]' : '') + x.label), dis: opts.filter(x => x.dis).map(x => x.label), gone: !__items().some(i => i.ref.kind === it.ref.kind && i.ref.id === it.ref.id) || JSON.stringify(decisionRecord24(it.ref) || null) !== st0,
          rec: L.filter(e => /^Вы решили сами · /.test(e.title) && (!it.title || e.title.includes(String(it.q?.vacancy?.title || it.title).slice(0, 18)))).map(e => e.title + ' — ' + e.text), week, pure, rn };
        continue;
      }
      __month();
    }
    return done;
  };
  window.__traits = ids => { s.character43 = s.character43 || {}; s.character43.ids = ids; s.values2772 = ['stability']; };
  window.__P = (o = {}) => { const P = __partner(o); P.orientation = 'hetero'; s.orientation = 'hetero'; return P; };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без char382*.js' : 'код: char382*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('char382-data.js'), j = order.indexOf('char382.js'), t79 = order.indexOf('turn379.js'), f80 = order.indexOf('fixes380.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > t79 && d > f80 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. char382-data.js и char382.js — после turn379.js и fixes380.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['char382.js', 'char382-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(15[2-9]|1[6-9]\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.152 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'char382-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'char382-data\.js'/.test(D('tools/text_audit.py')), '0. char382-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /char382: 382/.test(D('tools/order_check.js')), '0. LATE.char382 = 382 в order_check.js');
      const src = BASE ? '' : D('char382.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('char382-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.char382/.test(src), '0. продолжение 274 снимает s.char382');
      const dd = D('director277-data.js');
      check(BASE || /\['answer',\{fn:'char382',g:'Решение'\}\]/.test(dd) && /\['ordinary',\{fn:'char382'\}\]/.test(dd) && /personKey277=\/\^\(Вы решили сами\|/.test(dd) && /director277-data\.js\?v=317\.(15[2-9]|1[6-9]\d)/.test(INDEX0), '0. классы записей «Вы решили сами» — строками в director277-data.js, ?v поднят');
      let audit = ''; try { audit = require('child_process').execSync('python3 tools/text_audit.py --examples', { cwd: ROOT, encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || e); }
      check(BASE || !/char382/.test(audit), '0. text_audit: по char382 — 0', (audit.match(/.*char382.*/g) || []).slice(0, 4));
      // Черты: у каждого ключа char.* один знак (275.65 — пар не нужно).
      const T = BASE ? {} : new Function(D('char382-data.js') + ';return char382Traits;')();
      check(BASE || Object.values(T).length >= 6 && Object.values(T).every(v => Object.values(v.fx).every(x => x > 1)), '0. ключи черт char.* — один знак');
      check(BASE || /char382/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-382.txt')) && /verify382_char/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-382.txt, release-suite');
    }

    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 3821, country: 'ru' });
        await pg.evaluate(SETUP);
        const r = await ev(pg, () => { delete s.savedAt; for (let i = 0; i < 36; i++) __month(); render(); try { decisionsMenu24(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.char382 }; });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO382);
      let dd = '';
      if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
      check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__char382On: 36 месяцев с 18 лет — s побайтово как без файлов 382', dd || [a.r?.error, b.r?.error]);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    // Развилки, которые решаются в срок, — из жизни (зерно) и предложения партнёра.
    const KINDS = ['interview', 'jobOffer', 'social', 'occasion', 'trip', 'birthday', 'catalog', 'elder', 'community', 'invite', 'career', 'jobStart'];
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3822 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, kinds => { window.__char382On = 0; __adult(19, { job: false, cashK: 3 }); __traits(['trait-11', 'trait-01']); return __kinds(kinds, 150); }, KINDS);
      // Пара: жить вместе, брак, дети — предложения партнёра.
      const rp = await ev(pg, () => {
        window.__char382On = 0; __adult(29, { cashK: 8 }); __traits(['trait-43', 'trait-16']); s.values2772 = ['family'];
        const P = __P({ trust: 85, strain: 5 }); const out = {};
        for (const k of ['cohabit', 'marry', 'children']) {
          if (k === 'marry') { P.cohabit = true; } if (k === 'children') { P.married = true; P.cohabit = true; P.childrenWish = 'yes'; P.prefs2772 = { ...(prefs2772(P) || {}), kids: 2 }; s.prefs2772 = { ...(prefs2772(s) || {}), kids: 2 }; }
          let q = null; try { q = offerInitiative68(P, k); } catch (e) { out[k] = { err: String(e).slice(0, 200) }; continue; }
          if (!q) { out[k] = { none: initiativeWhy68(P, k) }; continue; }
          Object.assign(out, __kinds([k], 12));
        }
        return out;
      });
      const all = { ...(r.error ? {} : r), ...(rp.error ? {} : rp) };
      if (r.error || rp.error) console.log('   ошибка прогона:', r.error || '', rp.error || '');
      const got = Object.keys(all).filter(k => all[k].got);
      console.log('   решено:', got.join(', '), '· нет в жизни:', [...KINDS, 'cohabit', 'marry', 'children'].filter(k => !all[k]).join(', '));
      check(!BASE && got.length >= 10, '2. в срок решает герой — не меньше 10 видов развилок', Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.got || v.none || v.err || v.opts])));
      for (const [k, v] of Object.entries(all)) {
        if (!v.got) { check(false, '2. ' + k + ': в срок — решение героя', v); continue; }
        check(v.hint.includes('«' + v.got + '»') && v.exp === v.got, '2. ' + k + ': выбор = подсказка в окне («' + v.got + '»)', { hint: v.hint, exp: v.exp });
        check(!v.dis.includes(v.got), '2. ' + k + ': серый вариант не выбран', v.dis);
        check(v.gone, '2. ' + k + ': пункт закрыт или сделан следующий шаг', v.opts);
        check(v.pure && v.rn === 0, '2. ' + k + ': подсказка и выбор только читают (s не меняется, случайных чисел нет)', { rn: v.rn });
        check(v.week.length === 0, '2. ' + k + ': окна «Неделя не сходится» нет', v.week);
        if (['interview', 'jobOffer', 'career', 'cohabit', 'marry', 'children', 'elder', 'jobStart'].includes(k)) check(v.rec.length === 1 && /\. [А-ЯЁ][^.]+\.$/.test(v.rec[0]), '2. ' + k + ': запись «Вы решили сами» и почему', v.rec);
      }
      check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(3)) {
      // То же окно у разных героев: домосед и замкнутый против общительного; осторожный домосед против авантюрного.
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3823 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        window.__char382On = 0; __adult(30, { cashK: 6 }); const out = { social: null, cohabit: null };
        const P = __P({ trust: 60, strain: 25 });
        const q = offerInitiative68(P, 'cohabit');
        const one = (ref, sets) => { const res = {}; for (const [nm, ids] of Object.entries(sets)) { __traits(ids); window.__char382On = 1; openDecision24(ref.kind, ref.id); window.__char382On = 0; const it = __items().find(i => i.ref.kind === ref.kind && i.ref.id === ref.id); const p = pick382(kindOf382(it), it, domOpts382()); res[nm] = p && { o: p.label, why: p.why, hint: document.querySelector('#modal .hint382')?.textContent || '' }; __close(); } return res; };
        if (q) out.cohabit = one({ kind: 'initiative68', id: q.id }, { home: ['trait-45', 'trait-02'], bold: ['trait-03', 'trait-11'] });
        // Приглашение друга — из жизни
        for (let i = 0; i < 60 && !out.social; i++) { const it = __items().find(i => kindOf382(i)?.key === 'social' || kindOf382(i)?.key === 'occasion'); if (it) out.social = one(it.ref, { home: ['trait-45', 'trait-12'], soc: ['trait-11', 'trait-13'] }); else __month(); }
        return out;
      });
      if (r.error) console.log('   ошибка:', r.error);
      const c = r.cohabit || {}, so = r.social || {};
      check(!BASE && c.home && c.bold && c.home.o !== c.bold.o, '3. «Жить вместе»: осторожный домосед и авантюрный общительный решают по-разному', c);
      check(!BASE && so.home && so.soc && so.home.o !== so.soc.o, '3. приглашение: домосед и общительный решают по-разному', so);
      check(!BASE && c.home && c.home.hint.includes('«' + c.home.o + '»') && c.bold.hint.includes('«' + c.bold.o + '»'), '3. подсказка в окне — по чертам того, кто смотрит', c);
      check(errors.length === 0, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      // «Самостоятельность» — «нет»: прежнее поведение.
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3822, lvl: 'off' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => { window.__char382On = 0; __adult(19, { job: false, cashK: 3 }); const d = __kinds(['social', 'occasion', 'interview'], 80); return { d, z: s.char382 === undefined, hint: Object.values(d).map(v => v.hint).filter(Boolean) }; });
      check(!BASE && r.d && Object.keys(r.d).length > 0 && Object.values(r.d).every(v => !v.got && v.gone) && r.z && r.hint.length === 0, '4. «нет»: срок вышел — пункт закрылся без решения, подсказки нет, s.char382 не заведено', r);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      // Деньги: мать в другом городе — помогать самой нельзя. «Немного» — без трат (договориться, «не сейчас»);
      // «заметно» — помощник за деньги; прогноз после решения = факт.
      const res = {};
      for (const lvl of ['some', 'much']) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3825, lvl });
        await pg.evaluate(SETUP);
        res[lvl] = await ev(pg, () => {
          window.__char382On = 0; __adult(48, { cashK: 40 }); __traits(['trait-43', 'trait-41']); s.values2772 = ['family'];
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          const out = {};
          const far = () => { const M = s.people.find(p => p.alive && p.role === 'Мать'); const other = (cities[s.country] || []).find(x => x !== residenceCity()); if (M && other) M.city18 = other; };
          const d = __kinds(['elder'], 120, { each: far, pre: far });
          out.elder = d.elder || null;
          if (d.elder?.got) { out.fc = __fcFact(3); out.cost = cost382(d.elder.got); }
          return out;
        });
        check(errors.length === 0, '5. ' + lvl + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      const sm = res.some?.elder, mu = res.much?.elder;
      check(!BASE && sm?.got && !res.some.cost.one && !res.some.cost.month && !/Помогать/.test(sm.got), '5. «немного»: мать далеко — решение без трат (' + (sm?.got || '—') + ')', res.some);
      check(!BASE && mu?.got && res.much.cost.month > 0, '5. «заметно»: помощник за деньги (' + (mu?.got || '—') + ')', res.much);
      for (const lvl of ['some', 'much']) {
        const fc = res[lvl]?.fc;
        const eq = fc && fc.F.every((f, i) => Math.abs(f.cash - fc.fact[i]) <= Math.max(1, Math.abs(fc.fact[i]) * 1e-6));
        check(!BASE && eq, '5. ' + lvl + ': прогноз после решения = факт (3 месяца)', fc);
      }
    }

    if (want(6)) {
      // Неделя не сходится: окна «Неделя не сходится» нет, «Помогать самой» не проходит — выбран вариант без часов.
      const res = {};
      for (const full of [false, true]) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3825 });
        await pg.evaluate(SETUP);
        res[full] = await ev(pg, full => {
          window.__char382On = 0; __adult(48, { cashK: 40 }); __traits(['trait-43', 'trait-41']); s.values2772 = ['family'];
          const near = () => { const M = s.people.find(p => p.alive && p.role === 'Мать'); if (M) M.city18 = residenceCity(); if (full) { s.workHours = 70; if (s.job) s.job.hours28 = 70; s.clock.fatigue = 20; } };
          const d = __kinds(['elder'], 120, { each: near, pre: near });
          return { e: d.elder || null };
        }, full);
        check(errors.length === 0, '6. ' + (full ? 'полная неделя' : 'свободная неделя') + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      const a = res.false?.e, b = res.true?.e;
      check(!BASE && a?.got && /^Помогать сам/.test(a.got), '6. свободная неделя: «Помогать самой» (' + (a?.got || '—') + ')', res.false);
      check(!BASE && b?.got && !/^Помогать сам/.test(b.got) && b.week.length === 0, '6. неделя не сходится: окна «Неделя не сходится» нет, выбран вариант без часов (' + (b?.got || '—') + ')', res.true);
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3827 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        window.__char382On = 1; __adult(25);
        render(); try { decisionsMenu24(); __close(); } catch (e) {}   // разогрев: первая отрисовка заводит своё
        const snap = SNAP(); const r0 = Math.random; let n = 0; Math.random = function () { n++; return r0(); };
        render(); try { decisionsMenu24(); __close(); } catch (e) {}
        Math.random = r0;
        const pure = SNAP() === snap;
        let text = ''; const sh = show; show = function (title, t, ...a) { if (/Самостоятельность/.test(String(title))) text = String(t); return sh.call(this, title, t, ...a); };
        try { autoMenu325(); } finally { show = sh; __close(); }
        return { pure, n, text };
      });
      check(!BASE && r.pure && r.n === 0, '7. отрисовка не пишет и случайных чисел не тратит', r);
      check(!BASE && /сами/.test(r.text || '') && /к сроку/.test(r.text || '') && !/ничего важного не решаете/.test(r.text || ''), '7. «Самостоятельность» говорит, что просроченные развилки герой решает сам', r.text);
      check(errors.length === 0, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.log('FAIL исключение теста', e && e.stack || e); fail++; }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
