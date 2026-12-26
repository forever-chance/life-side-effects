// Проверки сборки 576 «Повторы и тишина» (fixes576-data.js, fixes576.js; разбор и замер — CHANGES-576.txt).
//   node tools/verify576_repeats.js            — с индексом цен 294
//   INF=off node tools/verify576_repeats.js    — без индекса
//   BASE=1 — index.html без файлов 576: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random, верхних let/var и lookbehind.
//  1. Тише: «Отпуск согласован» не пишется; «Вложения», «Дочитали в дороге» — раз в год; «Грипп» того же человека — раз в два года.
//  2. Варианты: прежний текст каждой частой записи заменяется вариантом, факты остаются, подряд не тот же; у каждого ключа 9
//     вариантов, первый — прежний текст из источника; 527 — окна раз в 3–6 лет; 477 «Остались ещё на день» — вариант.
//  3. Редкие окна (по образцу 485: подставленное состояние, бросок 0, прямой вызов месяца системы) — приходят и открываются:
//     call307, heroCall307, career315, preg289 (беременность героя-подростка), run289, ls300, lsp300.
//  4. Без window.__fix576On — s побайтово как без файлов 576 (24 мес.); с флагом — 24 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes576(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 576, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix576On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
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
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__mk = (role, age, gender, extra) => { const p = socialPerson115(role, age, s.country, residenceCity(), 'family'); p.role = role; p.gender = gender; p.age = age; p.city18 = residenceCity(); s.people.push(p); enrichPerson(p); Object.assign(p, extra || {}); return p; };
    window.__zero = (names, fn) => { const keep = names.map(n => window[n]); names.forEach(n => { window[n] = () => 0; }); try { return fn(); } finally { names.forEach((n, i) => { window[n] = keep[i]; }); } };
    // Запись в «Историю» в обычном месяце (режиссёр видит ход месяца): новая ли запись появилась.
    window.__log = (title, text, tag) => { __room(); const h = s.log[0]; const keep = window.__inMonth277; try { log(title, text, tag || ''); } finally {} return s.log[0] !== h ? s.log[0] : null; };
    window.__open = () => { s.clock.running = false; try { resolvePending(); } catch (e) { return { err: String(e) }; } const h = ($('#modal h2') || {}).textContent || ''; const n = document.querySelectorAll('#modal button').length; __close(); return { h, n }; };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), a = order.indexOf('fixes562.js'), d = order.indexOf('fixes576-data.js'), j = order.indexOf('fixes576.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > a && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes576-data.js и fixes576.js — после fixes562.js, перед fixes27590*.js', order.slice(a, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes576.js', 'fixes576-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && !/\n$/.test(raw) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ow = D('offline-worker.js'), cache = +(/life-offline-317\.(\d+)/.exec(ow) || [0, 0])[1];
    check(BASE || V454.cache(ow, 445), '0. кэш life-offline-317.445 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 576 && +b414[3] === cache, '0. build414 — сборка 576 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || V454.fileV(INDEX0, 'fixes576.js', 576, 445), '0. ?v у fixes576.js — по номеру сборки');
    check(BASE || /\['576','Повторы и тишина',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 576');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes576-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'fixes576-data\.js'/.test(D('tools/text_audit.py')), '0. fixes576-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /fixes576:\s*576/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes576');
    const src = BASE ? '' : ['fixes576.js', 'fixes576-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка —|до неё) 576/.test(head) && /Повторы и тишина с 576/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-576.txt')), '0. CLAUDE.md и CHANGES-576.txt');
    // Первый вариант каждого ключа — прежний текст, и он правда есть в источнике.
    if (!BASE) {
      const T = {}; eval(D('fixes576-data.js').replace(/^const (cfg576|T576)\s*=/gm, 'T.$1 ='));
      const all = fs.readdirSync(ROOT).filter(f => f.endsWith('.js') && !/576/.test(f)).map(f => D(f)).join('\n');
      const norm = t => t.replace(/<[^|<>]*\|[^|<>]*>/g, '').replace(/\{[A-Za-z]\}/g, '|').replace(/\s+$/, '');
      const miss = [];
      for (const [k, L] of Object.entries(T.T576)) {
        if (L.length < 9) miss.push(k + ': вариантов ' + L.length);
        const parts = norm(L[0]).split(/[.:—,«»|]/).map(x => x.trim()).filter(x => x.length > 10);
        if (!parts.some(p => all.includes(p))) miss.push(k + ': прежний текст не найден');
      }
      check(!miss.length, '0. у каждого ключа 9+ вариантов, первый — прежний текст из источника', miss);
      const audit = require('child_process').spawnSync('python3', [path.join(ROOT, 'tools/text_audit.py')], { encoding: 'utf8' }).stdout || '';
      check(!/fixes576/.test(audit), '0. text_audit: в fixes576-data.js нарушений нет', audit.split('\n').filter(l => /fixes576/.test(l)));
    }
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 576' : 'код: файлы 576') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Тише ----------
    if (want(1)) {
      for (const on of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { on });
        const r = await ev(pg, () => {
          const o = {};
          o.leave = !!__log('Отпуск согласован', 'Казань · 3 дн. Отъезд через 1 мес.; согласованная зарплата сохраняется.');
          o.inv1 = !!__log('Вложения · Фонд акций', 'Вы вложили 10 в «Фонд акций».', 'Деньги');
          o.inv2 = !!__log('Вывод из вложений · Облигации', 'Заявка на вывод.', 'Деньги');
          o.read1 = !!__log('Дочитали в дороге · «Мастер и Маргарита»', 'Дочитали.', 'Досуг');
          o.read2 = !!__log('Дочитали в дороге · «Война и мир»', 'Дочитали.', 'Досуг');
          o.flu1 = !!__log('Грипп', 'Свалил грипп: неделя с температурой, всё валится из рук.');
          o.flu2 = !!__log('Грипп', 'Свалил грипп: неделя с температурой, всё валится из рук.');
          o.fluKid = !!__log('Грипп · Аня', 'Аня заболела гриппом: неделя с температурой, школу пришлось пропустить.');
          // Через год с лишним — снова можно (по году и месяцу записей).
          for (const e of s.log) { if (e.year != null) e.year -= 2; }
          o.inv3 = !!__log('Вложения · Фонд акций', 'Вы вложили 10 в «Фонд акций».', 'Деньги');
          o.read3 = !!__log('Дочитали в дороге · «Анна Каренина»', 'Дочитали.', 'Досуг');
          o.flu3 = !!__log('Грипп', 'Свалил грипп: неделя с температурой, всё валится из рук.');
          return o;
        });
        if (on) {
          check(r.leave === false, '1. «Отпуск согласован» — в «Историю» не пишется', r);
          check(r.inv1 === true && r.inv2 === false && r.inv3 === true, '1. «Вложения» — одна запись в год (вывод в тот же год тихо), через год — снова', r);
          check(r.read1 === true && r.read2 === false && r.read3 === true, '1. «Дочитали в дороге» — одна запись в год', r);
          check(r.flu1 === true && r.flu2 === false && r.fluKid === true && r.flu3 === true, '1. «Грипп» того же человека — раз в два года, другого человека — пишется', r);
        } else check(r.leave === true && r.inv2 === true && r.read2 === true && r.flu2 === true, '1. без __fix576On — всё пишется, как прежде', r);
        check(errors.length === 0, '1. без ошибок страницы', errors);
        await ctx.close();
      }
    }

    // ---------- 2. Варианты ----------
    if (want(2)) {
      for (const on of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { on, gender: 'f' });
        const r = await ev(pg, () => {
          const C = [
            ['Чей это праздник · Пасха', 'В этом году вы не поехали на праздник. Родители не обиделись вслух.', null],
            ['Пасха · вдали от дома', 'Сегодня Пасха. В этом году вы его не отмечали — просто обычный день.', 'Пасха'],
            ['Грипп · Аня', 'Аня заболела гриппом: неделя с температурой, школу пришлось пропустить.', 'Аня'],
            ['Нина Орлова: нужна помощь в быту', 'Свекровь. Живёт далеко от вас: приезжать каждую неделю не получится. Можно оплатить помощника или договориться с кем-то рядом.', 'Свекровь'],
            ['Нина Орлова: нужна помощь в быту', 'Мать. Живёт рядом с вами: можно помогать самой, оплатить помощника или договориться с родными.', 'самой'],
            ['Аня Орлова дома', 'Начались дни с новым человеком: сон, кормления и совершенно другой распорядок.', null],
            ['Началась попытка', 'Зачатие: шанс 29%, ответ после 1 мес. ', '29%'],
            ['Снова потянуло · Фото', 'Нина заговорила о вашем старом увлечении. Вечером вы достали вещи, которые давно лежали без дела.', 'Нина'],
            ['От наследства отказались', 'Доля передана другим наследникам или общественному фонду. Новых личных долгов нет.', null],
            ['Помощь ребёнку организована', 'Аня: вы выделили время на уход. Прогресс обычных занятий ребёнка на паузе.', 'Аня'],
            ['Не смогли · Сонали', 'Сонали просила о помощи, а вы не смогли. Она ответила «ничего страшного» — и замолчала на какое-то время.', 'Сонали'],
            ['Стройку закончили', 'Под окнами наконец тихо: стройку закончили, технику увезли.', null]
          ];
          const out = [];
          for (const [t, x, fact] of C) {
            const e = __log(t, x + ' Хвост.');
            out.push({ t, changed: !!e && (e.v576 != null || e.text !== x + ' Хвост.'), fact: !fact || (!!e && e.text.includes(fact)), tail: !!e && /Хвост\.$/.test(e.text), text: e && e.text });
            s.clock.ticks++;
          }
          // Подряд не тот же: две записи «Стройку закончили».
          const a = __log('Стройку закончили', 'Под окнами наконец тихо: стройку закончили, технику увезли.'); s.clock.ticks++;
          const b = __log('Стройку закончили', 'Под окнами наконец тихо: стройку закончили, технику увезли.');
          const fem = out.find(x => /Сонали/.test(x.t))?.text || '';
          return { out, diff: !!a && !!b && a.text !== b.text, femOk: !/ просил о| ответил /.test(fem), gap: cfg532.fest.gap.join('-'), stay: [1, 2, 3, 4, 5, 6, 7, 8].map(i => { s.clock.ticks += i; return T477.sc.stay.r.stay; }) };
        });
        if (on) {
          const bad = (r.out || []).filter(x => !x.changed || !x.fact || !x.tail);
          check(r.out && !bad.length, '2. частые записи — вариант, факты и приписка остаются (' + (r.out || []).length + ' видов)', bad);
          check(r.diff === true, '2. две записи подряд — разные варианты', r);
          check(r.femOk === true, '2. род по человеку записи: «Сонали» — она', r.out?.find(x => /Сонали/.test(x.t)));
          check(r.gap === '3-6', '2. 527: окна «Чей это праздник» — раз в 3–6 лет', r.gap);
          check(new Set(r.stay).size >= 3, '2. 477: «Остались ещё на день» — разные варианты', r.stay);
        } else {
          check(r.out && r.out.every(x => !x.changed), '2. без __fix576On — тексты прежние', r.out?.filter(x => x.changed));
          check(r.gap === '2-4' && new Set(r.stay).size === 1, '2. без __fix576On — 527 раз в 2–4 года, 477 один текст', [r.gap, r.stay]);
        }
        check(errors.length === 0, '2. без ошибок страницы', errors);
        await ctx.close();
      }
    }

    // ---------- 3. Редкие окна приходят ----------
    if (want(3)) {
      const cases = [
        ['call307', '18', () => {
          s.age = 40; s.cash = 1e9; const k = __mk('Сын', 10, 'm', { bio27: { parents: ['player'], children: [] } });
          family54().camps.push({ id: 'c576', child: k.id, kind: 'domestic', country: s.country, home: s.country, city: residenceCity(), fee: 1, status: 'planned', departure: tick307(), roll: .5, v307: { sid: 'x', kind: 'sport', fmt: 'stay', name: 'Тест', place: residenceCity(), season: 'summer', cc: s.country, booked: tick307() } });
          const keep = window.outcome307; window.outcome307 = () => 'bad';
          try { s.pending = []; campsMonth307(); } finally { window.outcome307 = keep; }
          const q = s.pending.map(q => q.type); const w = q.includes('call307') ? __open() : null; return { q, w };
        }, r => r.q?.includes('call307') && /лагер/i.test(r.w?.h || ''), 'call307 «Звонок из лагеря» (смена не задалась)'],
        ['heroCall307', '0', () => {
          s.age = 10; s.birthYear = s.year - 10; const st = st307();
          st.hero.plans.push({ id: 'h576', status: 'planned', dep: tick307(), fee: 0, name: 'Тест', kind: 'sport', fmt: 'stay', dest: s.country, par: null });
          const keep = window.heroOutcome307; window.heroOutcome307 = () => 'bad';
          try { s.pending = []; heroBegin307(st, tick307()); } finally { window.heroOutcome307 = keep; }
          const q = s.pending.map(q => q.type); const w = q.includes('heroCall307') ? __open() : null; return { q, w };
        }, r => r.q?.includes('heroCall307') && (r.w?.n || 0) >= 2, 'heroCall307 (герой в лагере, смена не задалась)'],
        ['career315', '18', () => {
          s.age = 28; s.illness = null; if (s.incidents56) s.incidents56.injury = null;
          s.job = Object.assign(s.job || {}, { professionId: 'dancer', title: 'Артист танцевальной труппы', salary: s.job?.salary || 1000 });
          const st = st315(); st.init = -1; st.mt = -1; st.plan = null;
          s.pending = []; __zero(['h2752'], () => month315());
          const q = s.pending.map(q => q.type); const w = q.includes('career315') ? __open() : null; return { q, w, ill: s.illness?.name };
        }, r => r.q?.includes('career315') && /Карьера под вопросом/.test(r.w?.h || ''), 'career315 «Карьера под вопросом» (тяжёлая травма танцора)'],
        ['preg289', '0', () => {
          s.age = 16; s.birthYear = s.year - 16; s.orientation = 'hetero'; const st = child289(); st.since = -10;
          const P = __mk('Партнер', 17, 'm', { teenPair54: true, orientation: 'hetero' });
          const t = s.clock.ticks; const out = {};
          __zero(['h289'], () => { s.pending = []; pregMonth289(st, t); out.st = !!st.preg; s.pending = []; pregMonth289(st, t + 1); out.q = s.pending.map(q => q.type); });
          return out;
        }, r => r.st && r.q?.some(t => /^preg(Boy)?289$/.test(t)), 'preg289 (беременность героини-подростка в паре)'],
        ['run289', '0', () => {
          s.age = 16; s.birthYear = s.year - 16; const st = child289(); st.since = -10;
          for (const p of parents289()) { p.tension289 = 95; p.tensionHi289 = -100; }
          return __zero(['h289'], () => { s.pending = []; teenMonth289(st, s.clock.ticks); return s.pending.map(q => q.type); });
        }, r => Array.isArray(r) && r.includes('run289'), 'run289 (уход из дома при долгом высоком напряжении)'],
        ['ls300', '0', () => {
          s.age = 10; s.birthYear = s.year - 10; const st = st300(); st.init = 1; st.mig300 = 1;
          const M = s.people.find(p => p.role === 'Мать'); M.alive = false;
          return __zero(['h300'], () => { s.pending = []; st.mt = -1; month300(); return s.pending.map(q => q.type); });
        }, r => Array.isArray(r) && r.includes('ls300'), 'ls300 (умерла мама героя 10 лет)'],
        ['lsp300', '18', () => {
          s.age = 40; const st = st300(); st.init = 1; st.mig300 = 1;
          const P = __mk('Партнер', 40, 'm', {}); __mk('Сын', 8, 'm', { bio27: { parents: ['player', P.id], children: [] } });
          P.alive = false;
          return __zero(['h300'], () => { s.pending = []; st.mt = -1; month300(); return s.pending.map(q => q.type); });
        }, r => Array.isArray(r) && r.includes('lsp300'), 'lsp300 (вдовство с сыном 8 лет дома)'],
      ];
      for (const [name, age, fn, ok, label] of cases) {
        const { pg, ctx, errors } = await page(browser, { age, gender: 'f' });
        const r = await ev(pg, fn);
        check(ok(r), '3. приходит: ' + label, r);
        check(errors.length === 0, '3. ' + name + ': без ошибок страницы', errors);
        await ctx.close();
      }
    }

    // ---------- 4. Без флага — побайтово; с флагом — без NaN ----------
    if (want(4)) {
      const snaps = [];
      for (const [on, base] of [[false, false], [false, true]]) {
        const { pg, ctx, errors } = await page(browser, { on, base, age: '18', seed: 5761 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return SNAP(); });
        snaps.push(r); check(errors.length === 0, '4. 24 мес. без ошибок страницы (' + (base ? 'без файлов' : 'с файлами, без флага') + ')', errors);
        await ctx.close();
      }
      check(!BASE && typeof snaps[0] === 'string' && snaps[0] === snaps[1], '4. без __fix576On — s побайтово как без файлов 576', (() => { const a = String(snaps[0]), b = String(snaps[1]); let i = 0; while (i < a.length && a[i] === b[i]) i++; return [a.length, b.length, a.slice(Math.max(0, i - 200), i + 200), '|||', b.slice(Math.max(0, i - 200), i + 200)]; })());
      for (const cc of ['ru', 'de']) {
        const { pg, ctx, errors } = await page(browser, { on: true, country: cc, age: '18', seed: 5762 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { bad: __bad(), age: s.age, dead: !!s.dead }; });
        check(Array.isArray(r.bad) && !r.bad.length, '4. с флагом, ' + cc + ': 24 мес. без NaN', r);
        check(errors.length === 0, '4. с флагом, ' + cc + ': без ошибок страницы', errors);
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log('\nИтог: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
