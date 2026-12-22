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
//  8. Работа (правки по проверке): оффер, на который не выйти (другой город, другая страна, нет права), — не «да»; оффер
//     дешевле 0,85 нынешнего — не «да», причина — «платят заметно меньше»; принятое самим — выход на работу; второй
//     оффер того же месяца — «одной новой работы достаточно» (причина записи — тот фактор, а не «семья»); тостов нет;
//     принятое игроком — срок по жизни предложения 275.75.
//  9. Деньги при «немного»: просьба ребёнка о секции, лагере, питомце — без согласия («обсудить» или «нет»);
//     «заметно» — секция «да»; питомец — costly. Цена — и из подсказки варианта (<small>).
// 10. Сроки: «Просит в долг» и «Прежние коллеги» решаются в месяц срока (off 0), переезд партнёра — за месяц
//     (off −1) и без «Переехать вместе» (пассивный герой жильё не снимет).
// 11. Учёба: есть принятое место — «Принять предложение» на другое не берётся.
// 12. Отложенное шлюзом свидание (held382): решается настоящими подписями, отметка шлюза g.last, окна до первого
//     месяца 382 — нет.
// 13. Механика: неудачная попытка — не решение (пробуется следующий вариант); решённые пункты тика помнятся (окно не
//     теряет остальные развилки месяца); gate276 при пробе 351 — мимо; close382 не закрывает окно очереди; тосты глушатся.
// 14. Брак при «немного» — свадьба 359 росписью вдвоём; «заметно» — формат страны.
// 15. «Готовы обсудить родительство» (parenthood65): время держит список stop27563, «через месяц» — отпускает.
// 16. Скорость: время 382 сверху на месяц (печать; проверка — не больше 40 мс в среднем).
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
const clean388 = l => { const p = String(l ?? '').split(' · '); while (p.length > 1 && /\d/.test(p[p.length - 1])) p.pop(); return p.join(' · '); };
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
          opts: opts.map(x => (x.dis ? '[x]' : '') + x.label), hints: opts.map(x => x.hint), dis: opts.filter(x => x.dis).map(x => x.label), gone: !__items().some(i => i.ref.kind === it.ref.kind && i.ref.id === it.ref.id) || JSON.stringify(decisionRecord24(it.ref) || null) !== st0,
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
      check(BASE || /life-offline-317\.(15[3-9]|1[6-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.153 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'char382-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'char382-data\.js'/.test(D('tools/text_audit.py')), '0. char382-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /char382: 382/.test(D('tools/order_check.js')), '0. LATE.char382 = 382 в order_check.js');
      const src = BASE ? '' : D('char382.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('char382-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.char382/.test(src), '0. продолжение 274 снимает s.char382');
      const dd = D('director277-data.js');
      check(BASE || /\['answer',\{fn:'char382',g:'Решение'\}\]/.test(dd) && /\['ordinary',\{fn:'char382'\}\]/.test(dd) && /personKey277=\/\^\([^)]*Вы решили сами\|/.test(dd) && /director277-data\.js\?v=317\.(15[3-9]|1[6-9]\d|[2-9]\d\d)/.test(INDEX0), '0. классы записей «Вы решили сами» — строками в director277-data.js, ?v поднят');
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
        check(v.hint.includes('«' + v.got + '»') && clean388(v.exp) === v.got /* 388: подпись без хвоста « · цена/часы» */, '2. ' + k + ': выбор = подсказка в окне («' + v.got + '»)', { hint: v.hint, exp: v.exp });
        check(!v.dis.includes(v.got), '2. ' + k + ': серый вариант не выбран', v.dis);
        check(v.gone, '2. ' + k + ': пункт закрыт или сделан следующий шаг', v.opts);
        check(v.pure && v.rn === 0, '2. ' + k + ': подсказка и выбор только читают (s не меняется, случайных чисел нет)', { rn: v.rn });
        check(v.week.length === 0, '2. ' + k + ': окна «Неделя не сходится» нет', v.week);
        if (k === 'interview' && v.grp === 'yes') check(v.rec.length === 0, '2. interview: «да» — без своей записи (388: одна запись на цепочку работы)', v.rec);
        else if (['interview', 'jobOffer', 'career', 'cohabit', 'marry', 'children', 'elder', 'jobStart'].includes(k)) check(v.rec.length === 1 && /\. [А-ЯЁ][^.]+\.$/.test(v.rec[0]), '2. ' + k + ': запись «Вы решили сами» и почему', v.rec);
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
          out.asked = s.log.some(e => /^Помощник за свой счёт · /.test(e.title));
          if (d.elder?.got) { out.fc = __fcFact(3); out.cost = cost382((d.elder.opts || []).find(o => o.startsWith(d.elder.got)) || d.elder.got); /* 388: в записи подпись без хвоста цены — цена с кнопки */ }
          return out;
        });
        check(errors.length === 0, '5. ' + lvl + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      const sm = res.some?.elder, mu = res.much?.elder;
      // «Немного»: без трат — «обсудить помощника за счёт близкого»; мать отказала — попытка не решение, тратить герой не стал.
      check(!BASE && sm && (sm.got ? !res.some.cost.one && !res.some.cost.month && !/Помогать|Нанять/.test(sm.got) : res.some.asked && sm.exp === 'Обсудить помощника за счёт близкого'), '5. «немного»: мать далеко — без трат (' + (sm?.got || 'спросили, мать отказала — решения нет') + ')', res.some);
      check(!BASE && mu?.got && res.much.cost.month > 0, '5. «заметно»: помощник за деньги (' + (mu?.got || '—') + ')', res.much);
      for (const lvl of ['some', 'much']) {
        const fc = res[lvl]?.fc;
        if (lvl === 'some' && !res.some?.elder?.got) continue;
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
      check(!BASE && b && b.exp && /^Помогать сам/.test(b.exp) && !/^Помогать сам/.test(b.got || '') && b.week.length === 0, '6. неделя не сходится: окна «Неделя не сходится» нет, «Помогать самой» не прошло — вариант без часов или (мать отказала) без решения (' + (b?.got || '—') + ')', res.true);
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

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3831, lvl: 'some' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        window.__char382On = 0; __adult(30, { job: false, cashK: 2 }); __traits(['trait-43']); s.values2772 = ['family'];
        const x = path16(); const toasts = []; const tt = toast; toast = function (m) { toasts.push(String(m)); return tt.apply(this, arguments); };
        let v = (x.vacancies || []).find(v => !jobEligibility16(v).why.length);
        if (!v) { try { makeVacancies16(); } catch (e) {} v = (x.vacancies || []).find(v => !jobEligibility16(v).why.length); }
        if (!v) return { novac: 1 };
        const other = (cities[s.country] || []).find(c => c !== residenceCity());
        const mk = (city, sal, o = {}) => { const vv = { ...v, id: 'vx' + x.jobApplications.length + '-' + s.clock.ticks, city, format: city === residenceCity() ? 'office' : 'city', country: s.country, salary: sal, ...o }; const a = { id: id16('jobapp'), vacancy: vv, status: 'offered', probability: .9, roll: .1, interviewRoll: .1, expires: s.clock.ticks }; x.jobApplications.push(a); return a; };
        const out = {};
        // а) другой город — не «да»; б) местный — «да» и выход на работу в следующем месяце
        const far = mk(other, Math.round(c().wage * 1.6)), abroad = mk(residenceCity(), Math.round(c().wage * 1.6), { country: 'de' });
        window.__char382On = 1; __month();
        out.far = far.status; out.abroad = abroad.status;
        const near = mk(residenceCity(), Math.round(c().wage * 1.3)), near2 = mk(residenceCity(), Math.round(c().wage * 1.25));
        __month(); out.near = near.status; out.near2 = near2.status;
        __month(); out.near_m2 = near.status; out.job = !!s.job;
        out.h = (s.char382?.h || []).map(h => [h.k, h.o, h.g, h.w]);
        out.log = s.log.filter(e => /^Вы решили сами/.test(e.title)).map(e => e.title + ' — ' + e.text);
        // в) оффер дешевле 0,85 нынешнего
        if (s.job) {
          const now = curMonth297(); const cheap = mk(residenceCity(), Math.round(now * 12 * .6));
          __month(); out.cheap = cheap.status; out.cheapH = (s.char382.h || []).slice(-3).map(h => [h.k, h.o, h.w]);
          // г) принятое игроком — срок по 275.75
          const acc = mk(residenceCity(), Math.round(now * 12 * 1.3)); acc.status = 'accepted';
          const it = __items().find(i => i.ref.kind === 'job' && i.ref.id === acc.id);
          out.accDue = it ? due382(it, kindOf382(it)) - acc.expires : null;
        }
        window.__char382On = 0; toast = tt; out.toasts = toasts;
        return out;
      });
      if (r.error || r.novac) console.log('   8:', r.error || 'нет вакансий');
      check(!BASE && r.far === 'declined' && r.abroad === 'declined', '8. оффер в другом городе и в другой стране — не «Принять» (отказ с причиной)', r);
      check(!BASE && (r.h || []).some(h => h[0] === 'jobOffer' && h[2] === 'no' && h[3] === 'x.cant') && (r.log || []).some(l => /Выйти на это место сейчас нельзя/.test(l)), '8. причина отказа — «выйти на это место сейчас нельзя»', r.log);
      check(!BASE && ['accepted', 'employed'].includes(r.near) && r.near_m2 === 'employed' && r.job, '8. местный оффер принят, выход на работу', r);
      check(!BASE && r.near2 === 'declined' && (r.h || []).some(h => h[0] === 'jobOffer' && h[2] === 'no' && h[3] === 'x.taken') && !(r.log || []).some(l => /x\.taken|Семья для вас важнее/.test(l) && /Отказ|отказались/.test(l)), '8. второй оффер того же месяца — отказ, причина «одной новой работы достаточно», не «семья»', r.h);
      check(!BASE && r.cheap === 'declined' && (r.cheapH || []).some(h => h[0] === 'jobOffer' && h[2] === 'x.paydrop'), '8. оффер дешевле 0,85 нынешнего — не «да», причина «платят заметно меньше»', r);
      check(!BASE && r.accDue === 11, '8. принятое игроком предложение: срок героя — по жизни 275.75 (последний ход, пока пункт виден: 11 мес. после срока ответа — 388)', r.accDue);
      check(!BASE && r.toasts && r.toasts.length === 0, '8. во время решений тостов нет', r.toasts);
      check(errors.length === 0, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(9)) {
      const res = {};
      for (const [kind, lvl] of [['club', 'some'], ['camp', 'some'], ['pet', 'some'], ['club', 'much'], ['pet', 'much']]) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3829, lvl });
        await pg.evaluate(SETUP);
        res[kind + '/' + lvl] = await ev(pg, kind => {
          window.__char382On = 0; __adult(36, { cashK: 5 }); __traits(['trait-43', 'trait-41']); s.values2772 = ['family'];
          const K = person('Ребенок', 9, 'f', s.country); s.people.push(K); try { enrichPerson(K); } catch (e) {}
          K.role = 'Ребенок'; K.alive = true; K.age = 9; K.city18 = residenceCity(); K.country = s.country; K.bio27 = K.bio27 || {}; K.bio27.parents = ['player']; K.bond = 80; K.inner.trust = 80;
          let q = null; for (let i = 0; i < 40 && !q; i++) { q = childOffer55(K, kind); if (!q) __month(); }
          if (!q) return { none: true };
          const d = __kinds(['kid'], 6);
          return { got: d.kid?.got, grp: d.kid?.grp, why: d.kid?.why, rec: d.kid?.rec, opts: d.kid?.opts, hints: d.kid?.hints, cash: s.cash, E: c().cost / 12 };
        }, kind);
        if (errors.length) res[kind + '/' + lvl].errors = errors.slice(0, 2);
        await ctx.close();
      }
      /* 388: обеспеченная семья (5 лет расходов на счёте) — секция и лагерь на «немного» по карману: «да» скромным вариантом; питомец — по-прежнему только «заметно» (costly) */
      for (const k of ['club/some', 'camp/some']) check(!BASE && res[k]?.got && ['yes', 'half'].includes(res[k].grp), '9. «немного», обеспеченная семья, просьба «' + k.split('/')[0] + '» — по карману: «да» (' + (res[k]?.got || '—') + ')', res[k]);
      for (const k of ['pet/some']) check(!BASE && res[k]?.got && ['later', 'no'].includes(res[k].grp) && res[k].why === 'x.money', '9. «немного», просьба «' + k.split('/')[0] + '» — без согласия, причина «тратить деньги не хотелось» (' + (res[k]?.got || '—') + ')', res[k]);
      check(!BASE && res['club/much']?.grp === 'yes', '9. «заметно», секция — «да» (' + (res['club/much']?.got || '—') + ')', res['club/much']);
      check(!BASE && !!res['pet/much']?.got, '9. «заметно», питомец — решение есть (' + (res['pet/much']?.got || '—') + ')', res['pet/much']);
      check(Object.values(res).every(r => !r.errors), '9. ошибок страницы нет', res);
      // Цена из подсказки варианта
      const { pg, ctx } = await page(browser, { country: 'ru', seed: 3829 });
      const cc = await ev(pg, () => { const E = c().cost / 12, a = cost382('Отметить', 'дорого · −' + money(E)), b = cost382('Принять', 'получите ' + money(E)), m = cost382('Помощник', money(E / 2) + '/мес.'); return { a, b, m, E }; });
      check(!BASE && cc.a.one > 0 && cc.b.one === 0 && cc.m.month > 0, '9. цена — и из подсказки (<small>); доход («получите») — не трата', cc);
      await ctx.close();
    }

    if (want(10)) {
      const out = {};
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3834, lvl: 'much', money: true });
        await pg.evaluate(SETUP);
        out.loan = await ev(pg, () => {
          window.__char382On = 0; __adult(35, { cashK: 6 }); __traits(['trait-43']);
          for (let i = 0; i < 2; i++) __month();
          const P = s.people.find(p => p.alive && ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role)) || __partner();
          P.inner.trust = 80; P.bond = 80;
          const T = s.clock.ticks; s.money344 = s.money344 || {};
          s.money344.req = { id: 'req344-x', pid: P.id, amt: Math.round(c().cost / 12 * .5), n: 3, t: T, until: T + 2, st: 'open', cc: s.country };
          window.__char382On = 1; for (let m = 0; m < 4; m++) __month(); window.__char382On = 0;
          return { until: T + 2, h: (s.char382?.h || []).filter(x => x.k === 'loan').map(x => [x.t, x.o]) };
        });
        check(errors.length === 0, '10. ошибок страницы нет (заём)', errors.slice(0, 2));
        await ctx.close();
      }
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3836, lvl: 'some' });
        await pg.evaluate(SETUP);
        out.col = await ev(pg, () => {
          window.__char382On = 0; __adult(35, { cashK: 6 }); for (let i = 0; i < 2; i++) __month();
          const P = person('Знакомый', 36, 'm', s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {} P.role = 'Знакомый'; P.alive = true;
          const z = rd347(); if (!z) return { noz: 1 };
          const T = s.clock.ticks; z.items = z.items || [];
          z.items.push({ id: 'colx', key: 'work:x', st: 'open', until: T + 2, ids: [P.id], kept: [], title: 'Тест' });
          window.__char382On = 1; for (let m = 0; m < 4; m++) __month(); window.__char382On = 0;
          return { until: T + 2, st: z.items.find(x => x.id === 'colx')?.st, h: (s.char382?.h || []).filter(x => x.k === 'colleagues').map(x => [x.t, x.o]) };
        });
        out.move = await ev(pg, () => {
          window.__char382On = 0; __adult(30, { cashK: 6 }); __traits(['trait-03', 'trait-43']); s.values2772 = ['family'];
          const P = __P({ trust: 85, strain: 5 }); P.cohabit = false;
          const A = adultState55(P); A.plan = null; A.nextReview = 0; delete P.npcMove; if (!startAdultPlan55(P, 'home')) return { noplan: 1 };
          const q = autonomy55().decisions.find(q => q.person === P.id && q.kind === 'move'); if (!q) return { noq: 1 };
          const d = __kinds(['partnerMove'], 8);
          return { exp: q.expires, d: d.partnerMove && { t: d.partnerMove.t, got: d.partnerMove.got, opts: d.partnerMove.opts, hint: d.partnerMove.hint } };
        });
        check(errors.length === 0, '10. ошибок страницы нет (коллеги, переезд партнёра)', errors.slice(0, 2));
        await ctx.close();
      }
      check(!BASE && out.loan?.h?.length === 1 && out.loan.h[0][0] === out.loan.until, '10. «Просит в долг» — решение в месяц срока (off 0)', out.loan);
      check(!BASE && out.col?.h?.length === 1 && out.col.h[0][0] === out.col.until && out.col.st !== 'open', '10. «Прежние коллеги» — решение в месяц срока (off 0)', out.col);
      check(!BASE && out.move?.d?.got && out.move.d.t === out.move.exp - 1 && !/^Переехать вместе/.test(out.move.d.got) && out.move.d.hint.includes('«' + out.move.d.got + '»'), '10. переезд партнёра — за месяц до срока, не «Переехать вместе» (' + (out.move?.d?.got || '—') + ')', out.move);
    }

    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3837, lvl: 'some' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        window.__char382On = 0; __adult(19, { job: false, cashK: 6 }); __traits(['trait-31']); s.values2772 = ['career'];
        const x = path16(), T = s.clock.ticks;
        const progs = (programs16 || []).filter(p => { try { const u = uni16(p); return u && u.country === s.country; } catch (e) { return false; } }).slice(0, 2);
        if (progs.length < 2) return { noprog: 1 };
        const mk = (p, st) => { const a = { id: id16('admission'), program: p.id, status: st, probability: .9, roll: .1, submitted: T - 2, scholarship: null, expires: T }; x.applications.push(a); return a; };
        const A = mk(progs[0], 'accepted'), B = mk(progs[1], 'offered');
        const d = __kinds(['study'], 3);
        return { A: A.status, B: B.status, d: d.study && { got: d.study.got, why: d.study.why, opts: d.study.opts } };
      });
      check(!BASE && r.d && !/^Принять предложение/.test(r.d.got || '') && r.A === 'accepted', '11. есть принятое место — «Принять предложение» на другое не берётся (' + (r.d?.got || '—') + ')', r);
      check(errors.length === 0, '11. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(12)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3838, lvl: 'some' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        window.__char382On = 0; __adult(27, { cashK: 6 }); __traits(['trait-11']);
        window.__char382On = 1; __month(); // снимок 382
        const g = typeof gate277 === 'function' ? gate277() : s.director277?.g; if (!g) return { nog: 1 };
        const mkP = () => { const P = person('Знакомый', 28, s.gender === 'f' ? 'm' : 'f', s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {} P.role = 'Знакомый'; P.alive = true; P.age = 28; P.city18 = residenceCity(); P.country = s.country; P.orientation = 'hetero'; s.orientation = 'hetero'; P.married = false; P.bond = 60; return P; };
        const P = mkP(), Q = mkP();
        const t = s.clock.ticks;
        g.held = [{ q: { type: 'romance', id: P.id }, c: 'important', t: t - 2 }, { q: { type: 'romance', id: Q.id }, c: 'important', t: (s.char382.t0 ?? 0) - 3 }];
        const el = romanceEligible18(P);
        const sh = show; let opts = null; show = function (title, text, o, ...a) { if (!opts && Array.isArray(o)) opts = o.map(x => x && x.label); return sh.call(this, title, text, o, ...a); };
        const n0 = (s.char382.h || []).length;
        try { const run = s.clock.running; s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); } finally { show = sh; }
        window.__char382On = 0;
        const h = (s.char382.h || []).slice(n0).filter(x => x.k === 'romance');
        return { el, opts, h: h.map(x => [x.o, x.g]), last: g.last && g.last['romance:' + P.id], t, oldDecided: h.length > 1, rec: s.log.filter(e => /^Вы решили сами/.test(e.title)).slice(0, 2).map(e => e.title) };
      });
      check(!BASE && r.el && r.h && r.h.length === 1 && /^(Запланировать встречу|Оставить общение дружеским)/.test(r.h[0][0]), '12. отложенное шлюзом свидание — решено настоящей подписью (' + (r.h?.[0]?.[0] || '—') + ')', r);
      check(!BASE && r.t != null && r.last === r.t + 1, '12. отметка шлюза g.last — как у пришедшего окна', r);
      check(!BASE && r.oldDecided === false, '12. окно, отложенное до первого месяца 382, не решается', r);
      check(errors.length === 0, '12. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(13)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3822, lvl: 'some' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        window.__char382On = 0; __adult(19, { job: false, cashK: 3 }); __traits(['trait-11', 'trait-01']);
        const out = {};
        // а) неудачная попытка: первое нажатие «ничего не делает» — пробуется следующий вариант
        window.__char382On = 1;
        let tries = 0; const ch = choose;
        for (let m = 0; m < 120 && out.a == null; m++) {
          const t = s.clock.ticks;
          const it = __items().find(i => { const K = kindOf382(i); return K && ['social', 'occasion', 'birthday'].includes(K.key) && due382(i, K) === t; });
          if (!it) { __month(); continue; }
          let first = null;
          choose = function (i) { if (D382.dec && !first) { first = i; tries++; closeModal(); return; } return ch.apply(this, arguments); };
          const n0 = (s.char382?.h || []).length;
          try { __month(); } finally { choose = ch; }
          const h = (s.char382?.h || []).slice(n0)[0];
          out.a = { first, h: h && [h.k, h.o], gone: !__items().some(i => i.ref.kind === it.ref.kind && i.ref.id === it.ref.id) };
        }
        // б) окно в очереди посреди решений — остальные развилки месяца не теряются (st.md), решённые не повторяются
        const T = s.clock.ticks;
        out.md = (() => {
          const st = st382(); st.md = { t: T, k: ['x:1'] };
          s.pending = [{ type: 'test382' }]; month382(); const blocked = st.md.k.length === 1;
          s.pending = []; return { blocked, keep: st.md.t === T && st.md.k.includes('x:1') };
        })();
        // б2) на деле: два оффера в одном месяце, первое решение оставило окно в очереди — второй решается следующим вызовом
        {
          const x = path16(); let v = (x.vacancies || []).find(v => !jobEligibility16(v).why.length);
          if (!v) { try { makeVacancies16(); } catch (e) {} v = (x.vacancies || []).find(v => !jobEligibility16(v).why.length); }
          if (v) {
            const t = s.clock.ticks, mk = sal => { const a = { id: id16('jobapp'), vacancy: { ...v, id: 'vm' + x.jobApplications.length, city: residenceCity(), format: 'office', country: s.country, salary: sal }, status: 'offered', probability: .9, roll: .1, interviewRoll: .1, expires: t }; x.jobApplications.push(a); return a; };
            const A = mk(Math.round(c().wage * 1.3)), B = mk(Math.round(c().wage * 1.2));
            const r0 = record382; let once = 0; record382 = function () { const out = r0.apply(this, arguments); if (!once++) s.pending.push({ type: 'test382' }); return out; };
            const n0 = (s.char382?.h || []).length;
            try { month382(); out.md1 = (s.char382.h || []).slice(n0).length; s.pending = []; month382(); } finally { record382 = r0; }
            const hs = (s.char382.h || []).slice(n0).filter(h => h.k === 'jobOffer');
            out.md2 = { n: hs.length, A: A.status, B: B.status };
          }
        }
        // в) gate276 при пробе 351 — мимо подмены; г) close382 не закрывает окно очереди; д) тост глушится
        D382.dec++;
        try {
          D382.nofit = 0; dry351++; try { gate276({ hours: 999, label: 'проба', fn() {}, area: 'plans' }); } catch (e) {} finally { dry351--; }
          out.dry = D382.nofit === 0;
          show('Окно очереди', 'x', [{ label: 'Ок', fn() {} }]); s.pending = [{ type: 'test382' }]; close382(); out.keep = $('#modal').open; s.pending = []; closeModal();
          const n = document.querySelectorAll('.toast,#toast').length; D382.toast = 0; toast('Сначала переезд'); out.toast = D382.toast === 1;
        } finally { D382.dec--; }
        window.__char382On = 0;
        return out;
      });
      check(!BASE && r.a && r.a.first != null && r.a.h && r.a.gone, '13. неудачная попытка — не решение: взят следующий вариант', r.a);
      check(!BASE && r.md && r.md.blocked && r.md.keep, '13. решённые пункты тика помнятся, окно очереди останавливает разбор', r.md);
      check(!BASE && r.md1 === 1 && r.md2 && r.md2.n === 2 && r.md2.A !== 'offered' && r.md2.B !== 'offered', '13. окно в очереди после первого решения — второй оффер месяца решается следующим вызовом, первый не повторяется', { md1: r.md1, md2: r.md2 });
      check(!BASE && r.dry && r.keep && r.toast, '13. gate276 при пробе 351 — мимо; окно очереди не закрывается; тост глушится', r);
      check(errors.length === 0, '13. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(14)) {
      const res = {};
      for (const lvl of ['some', 'much']) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3839, lvl });
        await pg.evaluate(SETUP);
        res[lvl] = await ev(pg, () => {
          window.__char382On = 0; __adult(30, { cashK: 20 }); __traits(['trait-43', 'trait-16']); s.values2772 = ['family'];
          const P = __P({ trust: 90, strain: 2 }); P.cohabit = true;
          let q = null; for (let i = 0; i < 36 && !q; i++) { try { q = offerInitiative68(P, 'marry'); } catch (e) { return { err: String(e) }; } if (!q) __month(); }
          if (!q) return { none: initiativeWhy68(P, 'marry') };
          const d = __kinds(['marry'], 8);
          const W = typeof rd359 === 'function' ? rd359()?.eng : null;
          return { got: d.marry?.got, grp: d.marry?.grp, fmt: W?.fmt, guests: W?.guests?.length, rec: d.marry?.rec };
        });
        check(errors.length === 0, '14. ' + lvl + ': ошибок страницы нет', errors.slice(0, 2));
        await ctx.close();
      }
      check(!BASE && res.some?.grp === 'yes' && res.some.fmt === 'sign' && res.some.guests === 0 && /роспись вдвоём/.test((res.some.rec || [])[0] || ''), '14. «немного»: согласие на брак — свадьба росписью вдвоём', res.some);
      check(!BASE && res.much?.grp === 'yes' && res.much.fmt && res.much.fmt !== 'sign', '14. «заметно»: формат свадьбы — как по стране', res.much);
    }

    if (want(15)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3840, lvl: 'off', on: false });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        __adult(30, { cashK: 6 }); const P = __P({ trust: 90, strain: 2 }); P.childrenWish = 'yes';
        const z = parentState65(); z.prep = { id: 'prep-x', partner: P.id, status: 'preparing', due: s.clock.ticks, started: s.clock.ticks - 12 };
        s.clock.running = true; s.clock.stop27563 = [];
        parentPrepMonth65();
        const st = JSON.stringify(s.clock.stop27563 || null), held = holds27563();
        z.prep.snoozed = s.clock.ticks + 1; const held2 = holds27563();
        return { status: z.prep.status, st, held, held2, run: s.clock.running };
      });
      check(!BASE && r.status === 'ready' && /parenthood65/.test(r.st) && r.held === true && r.held2 === false && r.run === false, '15. «Готовы обсудить родительство»: пункт в stop27563 держит время, «через месяц» — отпускает', r);
      check(errors.length === 0, '15. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(16)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3841, lvl: 'some' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        window.__char382On = 1; __adult(19, { job: false, cashK: 3 }); __traits(['trait-11']);
        const now = () => +new Date(); /* performance.now у det27567 — счётчик */ let t382 = 0; const m0 = month382, h0 = held382, c0 = choose; let tc = 0;
        month382 = function () { const a = now(); try { return m0.apply(this, arguments); } finally { t382 += now() - a; } };
        held382 = function () { const a = now(); try { return h0.apply(this, arguments); } finally { t382 += now() - a; } };
        choose = function () { const a = now(); try { return c0.apply(this, arguments); } finally { if (D382.dec) tc += now() - a; } };
        const N = 60; for (let i = 0; i < N; i++) __month();
        month382 = m0; held382 = h0; choose = c0;
        return { over: (t382 - tc) / N, decision: tc / N, n: s.char382?.n };
      });
      console.log('   скорость: сверху на месяц ' + (r.over ?? NaN).toFixed(1) + ' мс (пункты и окна), само решение (choose) ' + (r.decision ?? NaN).toFixed(1) + ' мс, решений ' + r.n);
      check(!BASE && Number.isFinite(r.over) && r.over < 40, '16. время 382 сверху на месяц — в пределах', r);
      check(errors.length === 0, '16. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.log('FAIL исключение теста', e && e.stack || e); fail++; }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
