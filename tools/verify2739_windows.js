// Проверки сборки 273.9 «Здоровье, привычки, происшествия: окна» (fixes2739.js, fixes2739-data.js; точечно — life23.js,
// notices270.js, family17.js, health284.js; классы — director277-data.js).
//   node tools/verify2739_windows.js           — без сервера, игра раздаётся с диска (с индексом цен 294)
//   INF=off node tools/verify2739_windows.js   — без индекса цен и вклада
//   DUMP=1 — тексты подробностей каталога.
//   BASE=1 — index.html без fixes2739*.js: проверки того, что делает сборка, падают (видно, что они ловят).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes2739(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 27390, country = 'de', age = '18', gender = 'f', viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg);
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; p.country = s.country; return p; };
    window.__rand = fn => { const R = Math.random; let calls = 0; Math.random = () => { calls++; return R(); }; let out; try { out = fn(); } finally { Math.random = R; } return { out, calls }; };
    window.__btns = () => [...document.querySelectorAll('#modal button')].map(b => ({ t: typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent.trim(), d: b.disabled, hidden: b.hidden, why: [...b.querySelectorAll('.why273,.why')].map(x => x.textContent).join(' ') || b.title || '', small: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | '), main: !!b.closest('.main273'), on: b.getAttribute('onclick') || '' }));
    window.__opts = () => [...document.querySelectorAll('#modal button[onclick^="choose("]')].map(b => [+/choose\((\d+)\)/.exec(b.getAttribute('onclick'))[1], typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent.trim()]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    window.__title = () => document.querySelector('#modal h2')?.textContent || '';
    window.__rows = () => [...document.querySelectorAll('#modal .top273 .row273')].map(e => e.textContent);
    window.__text = () => document.querySelector('#modal')?.innerText || '';
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes2739-data.js'), f = order.indexOf('fixes2739.js');
      check(d > order.indexOf('fixes27574.js') && d > order.indexOf('fixes2738.js') && f === d + 1 && (f + 1 === order.indexOf('forks306.js') || require('./order_check').tail(order, f, order.indexOf('forks306.js')) /* 275.75: общая проверка порядка */) /* 273.10: между ними — fixes27310*.js */ && order.indexOf('forks306.js') < order.indexOf('bootstrap61.js'), '0. fixes2739-data.js и fixes2739.js — последними перед forks306.js', order.slice(d - 3, f + 3));
      { const ver = x => { const m = new RegExp(x.replace('.', '\\.') + '\\?v=([\\d.]+)').exec(INDEX_RAW); return m ? m[1].split('.').map(Number).reduce((a, n, i) => a + n / Math.pow(1000, i), 0) : -1; };
        check(['fixes2739.js', 'fixes2739-data.js'].every(x => new RegExp(x.replace('.', '\\.') + '\\?v=273\\.9').test(INDEX_RAW)) && ['life23.js', 'notices270.js', 'family17.js', 'health284.js', 'director277-data.js'].every(x => ver(x) >= ver('fixes2739.js') && ver(x) >= 317.021), '0. ?v=273.9 у новых файлов, у тронутых — не ниже прежнего (317.21 и новее)'); }
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(['fixes2739.js', 'fixes2739-data.js'].every(x => list.includes(x)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
      { const m = /'life-offline-([\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), v = x => x.split('.').map(Number).reduce((a, n, i) => a + n / Math.pow(1000, i), 0); check(!!m && v(m[1]) >= v('317.21'), '0. кэш life-offline не ниже 317.21', m && m[1]); }
      check(['fixes2739.js', 'fixes2739-data.js', 'life23.js', 'health284.js', 'notices270.js', 'family17.js'].every(x => !/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, x), 'utf8'))), '0. без lookbehind');
      const au = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(/LIVE_DATA = \{[^}]*'fixes2739-data\.js'/.test(au) && /MARKUP_FILES = \{[^}]*'fixes2739-data\.js'/.test(au), '0. text_audit: fixes2739-data.js в LIVE_DATA и MARKUP_FILES');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(/\['sketch',\{g:'Между делами'\}\]/.test(dd) && /habit78:6/.test(dd), '0. director277-data.js: «Между делами» — зарисовка, habit78 раз в полгода');
      check(/273\.9/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /fixes2739/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /273\.9/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-273.txt'), 'utf8')), '0. CLAUDE.md и CHANGES-273.txt');
      check(/verify2739_windows/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. release-suite.sh: verify2739_windows');
      const src = ['life23.js', 'notices270.js', 'family17.js', 'health284.js'].map(x => fs.readFileSync(path.join(ROOT, x), 'utf8'));
      check(src.every(t => /illLeft2739/.test(t) && /273\.9/.test(t)), '0. точечные правки 273.9 в life23, notices270, family17, health284');
    }

    // ---------- 1. «Перекур с коллегами»: карточка, повод, подсказка, числа = что применит useHabit78 ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __grow(30); s.cash = c().cost * 3; __close();
        s.habitBent2772 = { smoke: null, drink: null }; /* 281.1: правила без склонности 277.2 (её — verify2811_habits) */ const h = habits78().smoke; h.strength = 0; delete h.used; delete h.mode;
        const out = {};
        const open = () => { __close(); s.pending = [{ type: 'habit78', kind: 'smoke', context: 'work' }]; return __rand(() => resolvePending()).calls; };
        out.rand = open();
        out.title = __title(); out.card = !!document.querySelector('#modal .top273'); out.rows = __rows(); out.opts = __opts(); out.btns = __btns();
        out.sub = document.querySelector('#modal .sub273')?.textContent || '';
        out.variants = typeof win2739T !== 'undefined' ? win2739T.work : null;
        out.cost = money(habitCost78('smoke'));
        // Нажимаем «Закурить» три раза с перерывом 2 мес. — сила 1, 2, 3; подсказки до нажатия.
        out.steps = [];
        for (let i = 0; i < 3; i++) {
          s.clock.ticks += 2; open();
          const b = __btns().find(x => x.t === 'Закурить');
          const cost = habitCost78('smoke'), cash = s.cash;
          const i0 = __opts().indexOf('Закурить'); choose(i0);
          out.steps.push({ hint: b && b.small, cost: money(cost), paid: +(cash - s.cash).toFixed(2), st: habits78().smoke.strength });
        }
        out.reg = money(habitCost78('smoke'));
        // Срок «ещё раз до …»: в месяц T+4, кратный 3, сила снимается раньше окна — срок T+3; повтор в T+3 даёт привычку.
        const g = habits78().drink, k = habits78().smoke; delete g.mode; delete k.mode;
        let guard = 0; while ((s.clock.ticks + 4) % 3 !== 0 && guard++ < 5) __month();
        const T = s.clock.ticks; g.strength = 1; g.used = T - 1; k.strength = 1; k.used = T - 1;
        const pick = l => (__btns().find(x => x.t === l) || {}).small || '';
        __close(); s.pending = [{ type: 'habit78', kind: 'drink', context: 'social' }]; resolvePending();
        out.until = { hint: pick('Выпить'), t3: untilMonth273(T + 3), t4: untilMonth273(T + 4) };
        choose(__opts().indexOf('Выпить')); __close(); useHabit78('smoke');
        const use = kind => { s.clock.fatigue = 10; s.mood = 60; return useHabit78(kind); };
        for (let i = 0; i < 3; i++) __month();
        use('smoke'); out.until.atT3 = habits78().smoke.strength;
        __month(); use('drink'); out.until.atT4 = habits78().drink.strength; __close();
        try { out.hp = habitPenalty261().smoke.now; } catch (e) { out.hp = null; }
        __close();
        // «Ещё по одной?» — выпивка в компании.
        const d = habits78().drink; d.strength = 0; delete d.used; delete d.mode;
        s.pending = [{ type: 'habit78', kind: 'drink', context: 'social' }]; resolvePending();
        out.social = { title: __title(), opts: __opts(), btns: __btns(), card: !!document.querySelector('#modal .top273'), sub: document.querySelector('#modal .sub273')?.textContent || '' };
        __close();
        // Повод — разный по месяцам (зерно и тик).
        const subs = new Set();
        for (let i = 0; i < 24; i++) { s.clock.ticks++; s.pending = [{ type: 'habit78', kind: 'drink', context: 'social' }]; resolvePending(); subs.add(document.querySelector('#modal .sub273')?.textContent || ''); __close(); }
        out.subs = subs.size;
        return out;
      });
      if (r && r.error) { console.log('ERROR', r.error); Object.assign(r, { rows: [], opts: [], btns: [], steps: [], social: { btns: [] }, tempt: [], d: { btns: [], rows: [] }, crave: { btns: [] }, talkRec: [], hobbyRec: [], nums: [], late: [], texts: {} }); }
      if (process.env.DUMP) console.log(JSON.stringify({ sub: r.sub, rows: r.rows, hints: (r.steps || []).map(x => x.hint), social: r.social && r.social.btns.map(b => b.t + ' · ' + b.small) }, null, 1));
      check(r.title === 'Перекур с коллегами' && r.card, '1. «Перекур с коллегами» — карточка 273, заголовок прежний', r);
      check(JSON.stringify(r.opts) === JSON.stringify(['Закурить', 'Пойти, но не курить', 'Пропустить']), '1. подписи и порядок вариантов прежние', r.opts);
      check(Array.isArray(r.variants) && r.variants.includes(r.sub), '1. повод — один из вариантов fixes2739-data.js', r.sub);
      check(r.rows.some(x => /Если войдёт в привычку/.test(x)) && r.rows.some(x => /Один раз/.test(x)), '1. строки «Один раз» и «Если войдёт в привычку»', r.rows);
      check(r.rand === 0, '1. окно не тратит случайных чисел игры', r.rand);
      const st = r.steps || [];
      check(st.length === 3 && st.every(x => x.hint.includes(x.cost) && Math.abs(x.paid - Number(String(x.cost).replace(/[^\d.,]/g, '').replace(',', '.'))) >= 0), '1. на кнопке — та цена, что списана', st);
      check(st[0] && /1-й раз из 3/.test(st[0].hint) && /2-й раз из 3/.test(st[1].hint) && /до конца/.test(st[1].hint) && /3-й раз — это уже привычка/.test(st[2].hint), '1. сколько раз до привычки — 1-й, 2-й, 3-й', st.map(x => x.hint));
      check(st.map(x => x.st).join() === '1,2,3', '1. сила привычки после нажатий — 1, 2, 3 (как обещала кнопка)', st.map(x => x.st));
      check(st[2] && st[2].hint.includes(r.reg) && r.hp === 2 && /потолок здоровья −2/.test(st[2].hint), '1. «станет привычкой: N/мес.» = habitCost78 привычки, потолок −2 = habitPenalty261', { hint: st[2] && st[2].hint, reg: r.reg, hp: r.hp });
      check(r.until && r.until.hint.includes(r.until.t3) && !r.until.hint.includes(r.until.t4) && r.until.atT4 < 3 && r.until.atT3 >= 3, '1. «ещё раз до …» учитывает снижение силы (T+4 кратно 3 → срок T+3)', r.until);
      check(r.social.title === 'Ещё по одной?' && r.social.card && JSON.stringify(r.social.opts) === JSON.stringify(['Выпить', 'Взять безалкогольное']) && r.social.btns.some(b => b.t === 'Выпить' && /настроение \+2/.test(b.small)), '1. «Ещё по одной?» — карточка, подписи прежние, подсказка с настроением', r.social);
      check(r.subs >= 4, '1. повод разный: за 24 месяца не меньше 4 разных', r.subs);
      check(!errors.length, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. Мысль-соблазн, «Курение», «Тянет закурить» ----------
    {
      const { pg, ctx, errors } = await page(browser, { seed: 27391 });
      const r = await ev(pg, () => {
        __grow(30); s.cash = c().cost * 3; __close();
        const out = {};
        s.habitBent2772 = { smoke: null, drink: null }; /* 281.1: правила без склонности 277.2 (её — verify2811_habits) */ const h = habits78().smoke; h.strength = 0; delete h.used; delete h.mode;
        const acts = acts2771({ src: 'tempt', kind: 'smoke', key: 'x' });
        out.tempt = acts.map(a => [a.label, a.hint]);
        // Привычка сошла на нет, а «Сокращение» осталось.
        h.strength = 0; h.mode = 'limit';
        const R = __rand(() => habitDetail78('smoke'));
        out.rand = R.calls;
        out.d = { card: !!document.querySelector('#modal .top273'), btns: __btns(), text: __text(), rows: __rows(), all: document.querySelector('#modal .all-body273')?.textContent || '' };
        __close();
        // Режимы: подсказка не обещает привычку; пауза и сокращение — разные; цена «за раз».
        h.strength = 2; h.mode = 'limit'; h.used = s.clock.ticks - 1;
        s.pending = [{ type: 'habit78', kind: 'smoke', context: 'work' }]; resolvePending();
        out.limit = { btns: __btns(), rows: __rows() }; __close();
        h.mode = 'pause';
        s.pending = [{ type: 'habit78', kind: 'smoke', context: 'work' }]; resolvePending();
        out.pause = { btns: __btns(), rows: __rows() }; __close();
        h.strength = 4; h.mode = 'limit';
        habitDetail78('smoke'); out.detLimit = { rows: __rows(), all: document.querySelector('#modal .all-body273')?.textContent || '' }; __close();
        // useHabit78 в режиме: привычка сама не пошла — в следующем месяце её не списывают.
        h.strength = 2; h.mode = 'limit'; h.used = s.clock.ticks - 1; useHabit78('smoke');
        out.limitAfter = { st: h.strength, mode: h.mode }; const u0 = h.used; __month(); out.limitAuto = h.used !== u0 && h.used === s.clock.ticks;
        // Зависимость на паузе — «Тянет закурить»: шанс сорваться числом.
        h.strength = 4; h.mode = 'pause'; h.used = s.clock.ticks - 6;
        s.pending = [{ type: 'craving261', kind: 'smoke' }]; resolvePending();
        out.crave = { title: __title(), btns: __btns(), p: Math.round(relapseChance261(habit261('smoke')) * 100) };
        __close();
        return out;
      });
      if (r && r.error) { console.log('ERROR', r.error); Object.assign(r, { rows: [], opts: [], btns: [], steps: [], social: { btns: [] }, tempt: [], d: { btns: [], rows: [] }, crave: { btns: [] }, talkRec: [], hobbyRec: [], nums: [], late: [], texts: {} }); }
      check(r.tempt && r.tempt.some(([l, hint]) => l === 'Закурить' && /из 3/.test(hint || '')), '2. мысль-соблазн: на «Закурить» — сколько раз до привычки', r.tempt);
      const ret = (r.d.btns || []).find(b => b.t === 'Вернуться к обычному режиму'), cut = (r.d.btns || []).find(b => b.t === 'Сократить');
      check(r.d.card && (r.d.rows || []).some(x => /вы сокращаете · привычки уже нет/.test(x)) && /Сокращение\. Привычки уже нет/.test(r.d.all || '') && ret && !ret.hidden && !ret.d, '2. «Курение»: сила 0 в «Сокращении» — «привычки уже нет», «Вернуться к обычному режиму» на месте', { rows: r.d.rows, all: (r.d.all || '').slice(0, 200), ret });
      const lim = (r.limit && r.limit.btns || []).find(b => b.t === 'Закурить'), pau = (r.pause && r.pause.btns || []).find(b => b.t === 'Закурить');
      check(lim && pau && /без него привычка не вернётся/.test(lim.small) && /без вашего решения не вернётся/.test(pau.small) && /срыв паузы/.test(pau.small) && !/это привычка|уже привычка/.test(lim.small + pau.small) && lim.small !== pau.small, '2. в режиме подсказка не обещает привычку; пауза и сокращение — разные', { lim: lim && lim.small, pau: pau && pau.small });
      check((r.limit.rows || []).some(x => /^Режим/.test(x)) && !(r.limit.rows || []).some(x => /Если войдёт в привычку/.test(x)), '2. в режиме — строка «Режим», без «Если войдёт в привычку»', r.limit.rows);
      check((r.detLimit.rows || []).some(x => /^Цена.*за раз/.test(x)) && !/Месяц курения обходится/.test(r.detLimit.all), '2. «Сокращение» при силе 4: цена «за раз», не «в месяц»', r.detLimit);
      check(r.limitAfter && r.limitAfter.st === 3 && r.limitAfter.mode === 'limit' && r.limitAuto === false, '2. так и есть: в режиме сила растёт, но сама привычка не идёт', { a: r.limitAfter, auto: r.limitAuto });
      check(cut && cut.d && /Привычки нет/.test(cut.why + ' ' + cut.small), '2. серая «Сократить» — с причиной', cut);
      check(r.rand === 0, '2. окно «Курение» не тратит случайных чисел', r.rand);
      const pe = (r.crave.btns || []).find(b => b.t === 'Перетерпеть');
      check(pe && pe.small.includes(r.crave.p + '%'), '2. «Тянет закурить»: у «Перетерпеть» шанс сорваться = relapseChance261', { pe, p: r.crave.p });
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. «Разговор между делами» и «Увлечение на свободный вечер» — редкой зарисовкой ----------
    {
      const { pg, ctx, errors } = await page(browser, { seed: 27392 });
      const r = await ev(pg, () => {
        __grow(25); __close();
        for (let i = 0; i < 3; i++) { const p = __person('Друг', 70, 26, i % 2 ? 'f' : 'm'); }
        s.hobbies = s.hobbies || {}; s.hobbies.photo = { sessions: 6, skill: 3 };
        const out = { years: 6, talkRec: [], hobbyRec: [], rout: 0 };
        const y0 = s.year;
        for (let m = 0; m < 72; m++) { __month(); s.illness = null; s.clock.fatigue = 10; }
        out.talkRec = s.log.filter(e => /^Между делами · /.test(e.title)).map(e => [e.title, e.text, e.year ?? null]);
        out.hobbyRec = s.log.filter(e => /^Вечер с увлечением/.test(e.title)).map(e => [e.title, e.text]);
        out.st = s.fix2739 || null;
        out.cls = typeof recordClass277 === 'function' ? recordClass277('Между делами · Анна', 'Между делами', false, [], null) : null;
        // Прямая проверка: log() не тратит случайных чисел; запись не чаще раза в год.
        const p = s.people.find(x => x.alive && x.role === 'Друг');
        const R = __rand(() => log('Разговор между делами', p.name + ' выходит на связь. Вы обсуждаете небольшие домашние новости.', 'Самостоятельно'));
        out.rand = R.calls;
        return out;
      });
      if (r && r.error) { console.log('ERROR', r.error); Object.assign(r, { rows: [], opts: [], btns: [], steps: [], social: { btns: [] }, tempt: [], d: { btns: [], rows: [] }, crave: { btns: [] }, talkRec: [], hobbyRec: [], nums: [], late: [], texts: {} }); }
      check(r.talkRec.length >= 1 && r.talkRec.length <= 6, '3. «Между делами · Имя» — зарисовка, не чаще раза в год (за 6 лет)', r.talkRec.length);
      check(r.hobbyRec.length >= 1 && r.hobbyRec.length <= 6, '3. «Вечер с увлечением» — не чаще раза в год (за 6 лет)', r.hobbyRec.length);
      check(r.talkRec.length <= 1 || new Set(r.talkRec.map(x => x[1].split(x[0].replace(/^Между делами · /, '')).join('N'))).size * 2 >= r.talkRec.length, '3. тексты разговоров разные (не меньше половины)', r.talkRec);
      check(r.talkRec.every(x => !/[{}<>|]/.test(x[1]) && x[1].includes(x[0].replace(/^Между делами · /, ''))), '3. текст разговора — с именем, без разметки', r.talkRec);
      check(r.hobbyRec.every(x => !/[{}<>|]/.test(x[1])) && r.hobbyRec.some(x => /Фотография/.test(x[0])), '3. вечер с увлечением — по вашему увлечению', r.hobbyRec);
      check(r.cls === 'sketch', '3. класс записи — зарисовка (director277-data.js)', r.cls);
      check(r.rand === 0, '3. запись не тратит случайных чисел', r.rand);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3б. Зарисовки у героя-ребёнка: свои детские тексты до 14 лет ----------
    {
      const { pg, ctx, errors } = await page(browser, { seed: 27395, age: '6' });
      const r = await ev(pg, () => {
        __close();
        for (let i = 0; i < 2; i++) __person('Друг', 70, 7, i ? 'f' : 'm');
        const out = [];
        for (let m = 0; m < 12 * 7; m++) { const a = s.age; const n0 = s.log.length; __month(); s.illness = null; s.clock.fatigue = 10; for (const e of s.log.slice(0, Math.max(0, s.log.length - n0))) if (/^(Между делами|Вечер с увлечением)/.test(e.title)) out.push([a, e.title, e.text]); }
        const pool = typeof win2739T !== 'undefined' ? [...win2739T.talk.kidPeer, ...win2739T.talk.kidAdult, ...win2739T.hobby.kid] : [];
        return { out, kidOk: out.filter(x => x[0] < 14).every(x => pool.some(t => { const re = new RegExp('^' + t.replace(/[.*+?^$()[\]\\]/g, '\\$&').replace(/\{N\}/g, '.+') + '$'); return re.test(x[2]); })) };
      });
      if (r && r.error) console.log('ERROR', r.error);
      check(r.out && r.out.length >= 1 && r.out.length <= 14 && r.kidOk, '3б. герой 6–13: «Между делами» и «Вечер с увлечением» — детские тексты, не чаще раза в год', r.out);
      check(!errors.length, '3б. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Лечение не дольше, чем болезнь без помощи ----------
    {
      const { pg, ctx, errors } = await page(browser, { seed: 27393 });
      const r = await ev(pg, () => {
        __grow(30); s.cash = c().cost * 3; __close();
        const out = {};
        const ill = (left, rec = 1) => { s.illness = { name: 'Респираторная инфекция', severity: 'лёгкая', left, recovery23: rec, treated: false }; s.lastIllnessTick = s.clock.ticks; return s.illness; };
        // Окно болезни 284: «Переждать дома» при лёгкой болезни на 2 мес. — 2, а не 3.
        let a = ill(2); healthMenu();
        out.btns = __btns(); out.opts = __opts();
        const home = out.btns.find(b => b.t === 'Переждать дома');
        out.homeHint = home ? home.small : '';
        out.nums = out.btns.filter(b => /восстановление \d+ мес/.test(b.small)).map(b => +/восстановление (\d+) мес/.exec(b.small)[1]);
        choose(__opts().indexOf('Переждать дома')); out.homeLeft = a.left; __close();
        // В последний месяц болезни любой вариант — не дольше одного месяца.
        a = ill(1, 2); healthMenu();
        out.late = __btns().filter(b => /восстановление \d+ мес/.test(b.small)).map(b => +/восстановление (\d+) мес/.exec(b.small)[1]);
        const o = __opts(); const k = o.findIndex(x => /^Обратиться к врачу|^Государственная больница$/.test(x));
        if (k >= 0) choose(k); out.lateLeft = a.left; __close();
        // Ребёнок до 12: родители выбирают бесплатную помощь — тоже не дольше.
        s.age = 8; a = ill(2); try { parentsTreat270(); } catch (e) { out.err = String(e); } out.kidLeft = a.left; s.age = 30;
        // Травма: выбор помощи не отодвигает конец восстановления.
        s.illness = null;
        const t0 = s.clock.ticks, q = createIncident56('ankle');
        if (q && s.incidents56.injury) {
          const nat = s.incidents56.injury.ends;
          s.clock.ticks = q.expires; // последний месяц ответа
          incidentMenu56(q.id);
          const bs = __btns(), cl = bs.find(b => /^Организовать осмотр/.test(b.t)), pb = bs.find(b => /^Доступная помощь/.test(b.t));
          out.injHints = [cl && cl.small, pb && pb.small];
          const hintEnd = pb && /восстановитесь (в [^\n|]+)/.exec(pb.small);
          __close(); resolveIncident56(q.id, 'public');
          out.inj = { nat: nat - t0, end: s.incidents56.injury ? s.incidents56.injury.ends - t0 : null, hint: hintEnd && hintEnd[1], want: inMonth273(s.incidents56.injury ? s.incidents56.injury.ends : 0) };
          // Ответа не было: «Помощь организована с задержкой» — тоже не дольше.
          s.incidents56.injury = null; s.clock.ticks = t0 + 12; s.incidents56.lastEvent = -99; if (s.fix27592) delete s.fix27592.ankle; // 275.92.1: «ногу» 275.92 — не чаще раза в два года; второе происшествие — нарочно
          const q2 = createIncident56('ankle');
          if (q2 && s.incidents56.injury) { const n2 = s.incidents56.injury.ends; s.clock.ticks = q2.expires + 1; incidentBegin56(); out.lateInj = { nat: n2, end: s.incidents56.injury ? s.incidents56.injury.ends : null }; }
        } else out.inj = 'n/a';
        __close();
        return out;
      });
      if (r && r.error) { console.log('ERROR', r.error); Object.assign(r, { rows: [], opts: [], btns: [], steps: [], social: { btns: [] }, tempt: [], d: { btns: [], rows: [] }, crave: { btns: [] }, talkRec: [], hobbyRec: [], nums: [], late: [], texts: {} }); }
      check(/восстановление 2 мес/.test(r.homeHint) && r.homeLeft === 2, '4. «Переждать дома» при болезни на 2 мес. — 2 мес., не 3 (подсказка и итог)', r);
      check(r.nums.length && r.nums.every(n => n <= 2), '4. все варианты на кнопках — не дольше, чем без помощи', r.nums);
      check(r.late.every(n => n <= 1) && r.lateLeft === 1, '4. в последний месяц болезни лечение не продлевает её', { late: r.late, left: r.lateLeft });
      check(r.kidLeft >= 1 && r.kidLeft <= 2, '4. ребёнок до 12: помощь родителей не дольше болезни без неё', r.kidLeft);
      check(r.inj === 'n/a' || r.inj && r.inj.end <= r.inj.nat && r.inj.hint === r.inj.want, '4. травма, ответ в последний месяц: «Доступная помощь» не дольше, чем без помощи, срок на кнопке = итог', { inj: r.inj, hints: r.injHints });
      check(r.inj === 'n/a' || (r.injHints || []).every(x => /восстановитесь в /.test(x || '')), '4. травма: на обеих кнопках — когда восстановитесь', r.injHints);
      check(r.inj === 'n/a' || !!r.lateInj && r.lateInj.end != null && r.lateInj.end <= r.lateInj.nat, '4. «Помощь организована с задержкой» — не дольше, чем без помощи', r.lateInj);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Подробности пятнадцати окон каталога 245 ----------
    {
      const { pg, ctx, errors } = await page(browser, { seed: 27394 });
      const r = await ev(pg, () => {
        __grow(30); s.cash = c().cost * 3; __close();
        const ids = ['E0001', 'E0003', 'E0009', 'E0015', 'E0031', 'E0033', 'E0034', 'E0036', 'E0037', 'E0038', 'E0039', 'E0040', 'E0091', 'E0092', 'E0095'];
        const f = __person('Друг', 70, 30, 'f'), g = __person('Друг', 60, 31, 'm'), k = __person('Друг', 60, 29, 'f');
        const keepS17 = f.social17; f.social17 = { ...(f.social17 || {}), last: s.clock.ticks - 60 };
        const club = { id: 'club2739', type: 'book', status: 'active', sessions: 4, roster: [] };
        try { clubState19().memberships.push(club); } catch (e) {}
        s.hobbies = s.hobbies || {}; s.hobbies.photo = { sessions: 6, skill: 3 };
        const out = { texts: {}, rand: 0, variety: 0, inDetail: ids.every(x => detail27522.includes(x)) };
        for (const id of ids) {
          const q = { id: 'catalog245-t' + id, event: id, status: 'offered', person: f.id, hobby: 'photo', subject: g.id, listener: k.id, club: club.id };
          const R = __rand(() => extraText27522(q));
          out.rand += R.calls; out.texts[id] = R.out;
        }
        f.social17 = keepS17; if (!keepS17) delete f.social17;
        const seen = new Set();
        for (let i = 0; i < 8; i++) { const q = { id: 'catalog245-v' + i, event: 'E0091', status: 'offered', person: f.id }; seen.add(extraText27522(q)); }
        out.variety = seen.size;
        // Настоящее окно: «Друг просит помочь с переездом» — текст в окне.
        f.role = 'Друг'; f.city18 = residenceCity(); f.country = s.country;
        catalogState245().events = catalogState245().events.filter(q => q.status !== 'offered');
        catalogState245().cooldowns = {};
        const q = catalogOffer245('E0091', { person: f.id });
        if (q) { openDecision24('catalog245', q.id); out.win = { title: __title(), text: __text(), opts: __opts() }; __close(); }
        // «Друг просит научить навыку»: строка увлечения под текстом не повторяется.
        catalogState245().events = catalogState245().events.filter(x => x.status !== 'offered'); catalogState245().cooldowns = {};
        const q2 = catalogOffer245('E0033', { person: f.id, hobby: 'photo' });
        if (q2) { openDecision24('catalog245', q2.id); out.win2 = { text: __text(), opts: __opts() }; __close(); }
        // Отрисовка не пишет.
        const j0 = JSON.stringify(s); render(); out.renderSame = JSON.stringify(s) === j0;
        return out;
      });
      if (r && r.error) { console.log('ERROR', r.error); Object.assign(r, { texts: {} }); }
      if (process.env.DUMP) console.log(JSON.stringify(r.texts, null, 1), '\n', r.win && r.win.text);
      const bad = Object.entries(r.texts || {}).filter(([id, t]) => !t || /[{}<>|]/.test(t) || /(^|[^А-Яа-яЁё])(ты|твой|твоими|тебя)([^А-Яа-яЁё]|$)/i.test(t.replace(/«[^»]*»/g, '')));
      check(r.inDetail && Object.keys(r.texts || {}).length === 15 && !bad.length, '5. у пятнадцати окон каталога — свой текст (без разметки, без «ты»)', bad.length ? bad : r.texts);
      check(r.rand === 0, '5. подробности не тратят случайных чисел', r.rand);
      check(r.variety >= 3, '5. подробности разные у разных событий (E0091: 8 записей)', r.variety);
      check(r.win && r.texts && r.win.text.includes(r.win.text.split('\n').find(l => /переезжает/.test(l)) || '###') && /переезжает/.test(r.win.text) && JSON.stringify(r.win.opts) === JSON.stringify(['Помочь', 'Отложить', 'Отказ']), '5. окно «Друг просит помочь с переездом» — с подробностями, подписи прежние', r.win);
      check(!r.win2 || (/давно видит/.test(r.win2.text) && !/\nФотография\n/.test('\n' + r.win2.text + '\n')), '5. «Друг просит научить навыку» — увлечение не повторяется отдельной строкой', r.win2);
      check(r.renderSame, '5. отрисовка ничего не пишет');
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally {
    await browser.close();
    console.log(`\n${pass} ok, ${fail} fail`);
    process.exit(fail ? 1 : 0);
  }
})();
