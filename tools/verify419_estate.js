// Проверки сборки 419 «Наследство — карточкой» (fixes419-data.js, fixes419.js).
//   node tools/verify419_estate.js            — с индексом цен 294
//   INF=off node tools/verify419_estate.js    — без индекса
//   BASE=1 — index.html без fixes419*.js: проверки нового поведения падают.
//   SHOTS=папка — скриншоты окна (1440 и 390, день и ночь).
//  0. Подключение, тексты, без Math.random и верхних let/var.
//  1. fr, отец, деньги и налог 341: окно — карточка 273, «Принять свою долю» на первом экране (1440 и 390×844),
//     «Вам достанется» = на сколько вырос счёт после нажатия; «Подробнее» — прежние строки; окно только читает.
//  2. Налог больше денег наследства, доля жилья: строки «Налог на наследство», «Имущество»; счёт — как в строке.
//  3. До 18 лет — без «Принять», «хранит»; оформление идёт — «Оформление — ещё …».
//  4. Брат героя без супруга, детей и родителей — герой наследник (419), а не «Общественный фонд».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes419(-data)?\.js[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="fixes419\.css[^"]*">/g, '') : INDEX0;
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'fr', seed = 4190, age = '18', gender = 'f', w = 1440, h = 900, theme = 'day', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__div341On = true; window.__fix419On = true; }, inf);
  await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    __detBirth(seed); start(); __detAfter();
    try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; for (const p of s.people) p.age += d; };
    window.__label = b => (typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim();
    window.__click = re => { const b = [...document.querySelectorAll('#modal .options button')].find(b => re.test(__label(b))); if (!b) return false; b.click(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    // Умирает человек: дело открывается, через три месяца — готово.
    window.__die = (p, cash) => {
      p.privateCash = cash; p.alive = false; p.died54 = { tick: s.clock.ticks };
      estateObserve58();
      const q = estates58().cases.find(x => x.person === p.id);
      if (q) q.v341 = 1; // 341 ставит v341 делам после своего первого месяца; жизнь в тесте моложе
      return q;
    };
    window.__ready = q => { s.clock.ticks = q.ready; prepareEstate58(q); render(); __close(); };
    window.__card = () => {
      const d = $('#modal'), row = l => [...d.querySelectorAll('.top273 .row273')].find(r => r.querySelector('dt')?.textContent.trim() === l);
      return {
        card: !!d.querySelector('.more273[data-kind="estate419"]'),
        h2: d.querySelector('h2')?.textContent || '',
        sub: d.querySelector('.sub273')?.textContent || '',
        status: d.querySelector('.status273:not([hidden])')?.textContent || '',
        rows: [...d.querySelectorAll('.top273 .row273')].map(r => r.querySelector('dt').textContent + ': ' + r.querySelector('dd').textContent),
        get: row('Вам достанется')?.querySelector('dd')?.childNodes[0]?.textContent || '',
        tax: row('Налог на наследство')?.querySelector('dd')?.textContent || '',
        main: [...d.querySelectorAll('.main273 button')].map(__label),
        foot: [...d.querySelectorAll('.foot273 button')].map(__label),
        all: d.querySelector('.all-body273')?.textContent || '',
        more: d.querySelector('.infos273')?.textContent || '',
        labels: [...d.querySelectorAll('.options button')].map(__label)
      };
    };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes419*.js' : 'код: fixes419*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes419-data.js'), j = order.indexOf('fixes419.js'), k = order.indexOf('fixes27590-data.js');
      check(BASE || d > order.indexOf('fixes415.js') && j === d + 1 && k > j && require('./order_check').tail(order, j, k), '0. fixes419-data.js и fixes419.js — после fixes415.js, перед fixes27590*.js', order.slice(Math.max(0, d - 2), j + 3));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes419.js') && off.includes('fixes419-data.js') && raw === JSON.stringify(off) && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets.json: оба файла, по алфавиту, одна строка без перевода в конце');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes419-data\.js'/.test(ta), '0. fixes419-data.js — в LIVE_DATA text_audit');
      check(BASE || /fixes419: 419/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.fixes419 = 419');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes419.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /fixes419/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-419.txt')), '0. CLAUDE.md и CHANGES-419.txt');
    }

    // ---------- 1. Окно, сумма, первый экран ----------
    const sizes = [[1440, 900, 'day'], [390, 844, 'day'], [1440, 900, 'night'], [390, 844, 'night']];
    for (const [w, h, theme] of sizes) {
      const first = w === 1440 && theme === 'day';
      if (!first && !SHOTS && !(w === 390 && theme === 'day')) continue;
      const { pg, ctx, errors } = await page(browser, { country: 'fr', w, h, theme });
      const r = await ev(pg, () => {
        const out = {};
        __grow(40);
        const F = s.people.find(p => p.role === 'Отец');
        const q = __die(F, countries.fr.wage * 30);
        __ready(q);
        out.heirs = q.heirs.map(x => [x.person, x.share]);
        romanceState18(); // любое окно заводит s.romance18 (обёртка show meet277) — не новое 419
        const S0 = SNAP(), stop = __rand();
        estateCaseMenu58(q.id);
        out.c = __card(); out.rand = stop(); out.pure = SNAP() === S0;
        const b = [...document.querySelectorAll('#modal .main273 button')].find(b => /^Принять свою долю/.test(__label(b)));
        const R = b ? b.getBoundingClientRect() : null;
        out.btn = R ? { top: R.top, bottom: R.bottom, vh: innerHeight } : null;
        return out;
      });
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `estate419-${w}-${theme}.png`) }); }
      if (first || w === 390 && theme === 'day') {
        if (r.error) check(false, '1. сценарий ' + w, r);
        else {
          const c = r.c;
          if (first) {
            check(c.card, '1. окно наследства — карточка 273 (estate419)', c);
            check(/^Отец — /.test(c.sub) && /Умер/.test(c.sub), '1. наверху — кто это вам и когда умер', c.sub);
            check(/Можно принять свою долю/.test(c.status), '1. состояние — «Можно принять свою долю · до конца …»', c.status);
            check(c.main[0] === 'Принять свою долю' && c.main.includes('Отказаться от своей доли') && c.foot.includes('Все семейные дела'), '1. главные — «Принять» и «Отказаться», внизу — «Все семейные дела»', c);
            check(!c.rows.some(x => /Долги умершего|Непокрытые/.test(x)), '1. нулевых долгов наверху нет', c.rows);
            check(['Чья история', 'Накопления на дату смерти', 'Долги умершего', 'Непокрытые обязательства', 'Ваша доля', 'Порядок наследования'].every(t => c.all.includes(t)), '1. «Подробнее → Все условия» — прежние строки', c.all.slice(0, 600));
            check(/Наследники/.test(c.more) && /Вы — /.test(c.more) && /Почему/.test(c.more), '1. «Подробнее» — наследники с долями и почему ваша доля такая', c.more);
            check(r.pure && r.rand === 0, '1. окно ничего не пишет и не тратит случайные числа', r);
            check(/налог на наследство .* уже вычтен/.test(c.rows.join(' ')), '1. налог 341 — в строке «Вам достанется»', c.rows);
          }
          check(r.btn && r.btn.bottom <= r.btn.vh && r.btn.top >= 0, '1. «Принять свою долю» на первом экране ' + w + '×' + h, r.btn);
        }
        if (first) {
          // Нажатие: счёт вырос ровно на сумму из строки.
          const a = await ev(pg, () => {
            const cash0 = s.cash; const shown = __card().get;
            __click(/^Принять свою долю/);
            return { shown, delta: s.cash - cash0, fmt: money(s.cash - cash0) };
          });
          check(!a.error && a.delta > 0 && a.shown.replace(/\s/g, ' ').startsWith(a.fmt.replace(/\s/g, ' ') + ' на счёт'), '1. «Вам достанется» = на сколько вырос счёт после «Принять свою долю»', a);
        }
        check(!errors.length, '1. ошибок страницы нет (' + w + ' ' + theme + ')', errors.slice(0, 3));
      }
      await ctx.close();
    }

    // ---------- 2. Налог больше денег, доля жилья ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', seed: 4192 });
      const r = await ev(pg, () => {
        __grow(40);
        const F = s.people.find(p => p.role === 'Отец');
        const W = countries.fr.wage;
        addNPCProperty58(F, { id: 'prop419', price: W * 60, country: 'fr', city: residenceCity(), kind: 'flat', title: 'Квартира', area: 'center', rooms: 2, size: 60 }, null, 'purchase');
        const q = __die(F, W * .2);
        __ready(q);
        s.cash = W * 10;
        estateCaseMenu58(q.id);
        const c = __card(), cash0 = s.cash;
        __click(/^Принять свою долю/);
        return { c, delta: s.cash - cash0, cash0, debts: (s.debts || []).filter(d => d.billKind32 === 'tax341').length };
      });
      if (r.error) check(false, '2. сценарий', r);
      else {
        check(r.c.card && r.c.tax && r.c.rows.some(x => /^Имущество: Квартира/.test(x)), '2. «Налог на наследство» и «Имущество» отдельными строками', r.c.rows);
        const m = r.c.rows.find(x => /^Налог на наследство/.test(x)) || '';
        check(/уйдёт со счёта/.test(m) && r.delta < 0 && r.debts === 0, '2. налог больше денег наследства — со счёта, как в строке', { m, delta: r.delta });
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. До 18 лет; оформление идёт ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4193 });
      const r = await ev(pg, () => {
        const out = {};
        __grow(12);
        const F = s.people.find(p => p.role === 'Отец');
        const q = __die(F, countries.de.wage);
        estateCaseMenu58(q.id); out.prep = __card(); __close();
        __ready(q);
        estateCaseMenu58(q.id); out.kid = __card(); __close();
        return out;
      });
      if (r.error) check(false, '3. сценарий', r);
      else {
        check(r.prep.card && /^Оформление — ещё/.test(r.prep.status) && r.prep.rows.some(x => /^Наследство: /.test(x)), '3. оформление идёт — «Оформление — ещё …», сумма наследства', r.prep);
        check(r.kid.card && !r.kid.labels.some(l => /Принять свою долю|Отказаться от своей доли/.test(l)) && /хранит/.test(r.kid.status), '3. до 18 лет — без «Принять» и «Отказаться», долю хранит опекун', r.kid);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Брат героя без семьи и родителей ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4191 });
      const r = await ev(pg, () => {
        __grow(40);
        const sib = s.people.find(p => ['Брат', 'Сестра'].includes(p.role));
        if (!sib) return { skip: true };
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false;
        const rows = heirs58(sib.id).map(h => [h.person, Math.round(h.share * 100)]);
        const fr = s.people.find(p => p.role === 'Друг');
        return { rows, friend: fr ? heirs58(fr.id).map(h => h.person) : ['community'] };
      });
      if (r.error) check(false, '4. сценарий', r);
      else if (r.skip) check(false, '4. у героя нет брата или сестры — сменить зерно');
      else {
        check(r.rows.some(x => x[0] === 'player' && x[1] === 100), '4. брат без семьи и родителей — наследник герой (100%), а не фонд', r.rows);
        check(r.friend.length === 1 && r.friend[0] === 'community', '4. друг без родни — по-прежнему «Общественный фонд»', r.friend);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
