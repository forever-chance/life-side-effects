// Проверки сборки 303 «Жизнь у родителей» (parents303-data.js, parents303.js, parents303-win.js). Без сервера:
//   node tools/verify303_parents.js      BASE=1 — index.html без parents303*.js (проверки сборки падают)
//   INF=off — без индекса цен 294
// 0. Подключение, ?v=, offline, кэш, CLAUDE.md, CHANGES-303.txt, без lookbehind и случайных чисел, классы в director277-data.js.
// 1. 25 стран: таблица, праздник; классы записей.
// 2. Состояние героя у родителей (st-0…st-7) в пяти странах (nl ru us in br — разные нормы), строка «Сейчас» в карточке жилья.
// 3. Все окна открываются, серые — с причиной; каждая кнопка нажимается без ошибок и NaN.
// 4. Съезд, «Первая ночь», звонки, возвращение — по снимку адреса; сторона героя-родителя: взрослый ребёнок съезжает и возвращается.
// 5. Мысли 277.1. 6. Прогноз = факт у героя у родителей после «Платить, как договорились».
// 7. Старое сохранение; продолжение 274. 8. Случайные числа игры не тратятся; отрисовка не пишет в s.
// 9. Телефон 360×740. 10. Прогон жизней 18–35 лет: частота окон, NaN, ошибки.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
const LIVES = +(process.env.LIVES || 2);
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="parents303(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ck = (f, label, extra = '') => { let ok = false; try { ok = !!f(); } catch (e) { ok = false; } check(ok, label, extra); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 600) }; } };
const note = t => console.log('note ' + t);

async function page(browser, { seed = 303, country = 'nl', gender = 'm', viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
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
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__calm = rand => () => .1 + .89 * rand();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    // Месяц без очистки очереди: какие окна 303 встали (в очереди и у шлюза).
    window.__month303 = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const q = [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q))].filter(q => q && /303$/.test(q.type || '')).map(q => q.kind); s.pending = []; if (s.director277?.g) s.director277.g.held = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } return q; };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; p.inner.affection = 60; } return p; };
    window.__set = (p, ids) => { characterData43(p); p.character43.ids = ids.slice(); p.traitsOpen2772 = 1; };
    // Взрослый герой живёт у мамы (и папы): страна, возраст, черты героя и мамы, возраст мамы, работа, деньги.
    window.__adult = ({ cc = s.country, age = 24, gender = s.gender, ptraits = [], htraits = [], pAge = 52, dad = true, job = false, cash = 0, pcash = 0, strain = 5 } = {}) => {
      s.country = cc; s.birthCountry = cc; s.gender = gender;
      if (s.housing) { s.housing.country = cc; s.housing.city = cities[cc][0]; }
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.cash = cash;
      s.job = null; s.workHours = 0;
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Брат', 'Сестра', 'Ребенок', 'Бабушка', 'Дедушка'].includes(p.role));
      const M = __person('Мать', 60, pAge, 'f'), F = dad ? __person('Отец', 60, pAge + 2, 'm') : null;
      for (const p of [M, F].filter(Boolean)) { p.country = cc; p.city18 = cities[cc][0]; __set(p, []); p.privateCash = pcash; p.finance17 = { incomeRatio: .5, expenseRatio: .45, obligations: 0, educationPriority: .65 }; }
      __set(M, ptraits); __set(s, htraits);
      try { familyState27(); ensureFamily17(); } catch (e) {}
      M.inner.strain = strain;
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: cities[cc][0], active: true, propertyId: null });
      if (s.family17) s.family17.household = null;
      if (job) { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.job.workplace = null; s.workHours = 40; }
      delete s.parents303; if (typeof st303 === 'function') { st303(); s.parents303.since = s.clock.ticks - 3; s.parents303.home = { at: true, pid: M.id, t: s.clock.ticks - 1, key: heroKey303(), pk: placeKey303(M) }; }
      if (s.director277) s.director277.y = null;
      return { M: M.id, F: F?.id };
    };
    // Взрослый герой со своим жильём и детьми.
    window.__parentHero = ({ age = 50, kids = [22], cash = 1e6 } = {}) => {
      s.age = age; s.birthYear = s.year - age; s.cash = cash;
      s.people = s.people.filter(p => !['Ребенок', 'Партнер'].includes(p.role));
      const ks = kids.map((a, i) => { const k = __person('Ребенок', 60, a, i % 2 ? 'f' : 'm'); k.birth49 = { method: 'birth', parents: ['player'] }; return k; });
      try { familyState27(); } catch (e) {}
      for (const k of ks) { k.bio27 ??= {}; k.bio27.parents = ['player']; k.country = s.country; k.city18 = residenceCity(); }
      try { activateHome(); } catch (e) {}
      s.housing.mode = 'rent'; s.housing.active = true; s.housing.occupant = null;
      delete s.parents303; if (typeof st303 === 'function') { st303(); s.parents303.since = s.clock.ticks - 3; s.parents303.home = { at: false, pid: null, t: s.clock.ticks - 1, key: heroKey303(), pk: '' }; }
      return ks.map(k => k.id);
    };
    window.__labels = () => [...document.querySelectorAll('#modal .options button, #modal .main273 button')].map(b => (b.childNodes[0]?.textContent || '').trim()).filter((x, i, a) => a.indexOf(x) === i);
    window.__btns = () => [...document.querySelectorAll('#modal .options button, #modal .main273 button')].filter((b, i, a) => a.findIndex(x => (x.childNodes[0]?.textContent || '').trim() === (b.childNodes[0]?.textContent || '').trim()) === i).map(b => ({ l: (b.childNodes[0]?.textContent || '').trim(), d: b.disabled, h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | ') }));
    window.__btn = l => [...document.querySelectorAll('#modal button')].find(b => (b.childNodes[0]?.textContent || '').trim() === l);
    window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
    window.__open = q => { __close(); s.pending = [q]; resolvePending(); return { title: $('#modal h2')?.textContent || '', labels: __labels(), btns: __btns(), text: $('#modal').innerText, open: $('#modal').open }; };
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.filter(x => !/\.(nan|NaN)/.test(x)); };
    window.__bad = t => /[{}\[\]<>]|undefined|null|NaN/.test(t);
    window.__noise = () => { if (typeof parents303Cfg !== 'undefined') parents303Cfg.want.noise = 0; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без parents303*.js' : 'код: parents303*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('parents303-win.js'), d = order.indexOf('parents303-data.js'), c = order.indexOf('parents303.js'), b = order.indexOf('bootstrap61.js');
    check(w > order.indexOf('childhood300-win.js') && w > order.indexOf('pets291-win.js') && w < order.indexOf('gate277b.js'), '0. parents303-win.js — после childhood300-win.js, до gate277b.js');
    check(d > order.indexOf('family301.js') && d > order.indexOf('childhood300.js') && d > order.indexOf('childhood298.js') && c === d + 1 && c < b && require('./order_check').tail(order, c, b) /* 275.75: общая проверка порядка */, '0. parents303-data.js и parents303.js — после family301.js, последними перед bootstrap61.js (за ними — только файлы 3xx)', order.slice(d - 1, b + 1));
    check(/parents303\.js\?v=(303|275\.(6[7-9]|[7-9]\d))/.test(INDEX_RAW) && /parents303-data\.js\?v=(303|275\.(6[7-9]|[7-9]\d)|3[5-9]\d)/.test(INDEX_RAW) && /parents303-win\.js\?v=303/.test(INDEX_RAW) && /director277-data\.js\?v=(30[3-9]|3[1-9]\d|275\.(6[7-9]|[7-9]\d))/.test(INDEX_RAW), '0. ?v=303 у файлов сборки и director277-data.js');
    const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
    check(['parents303.js', 'parents303-data.js', 'parents303-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    check(/life-offline-(30[3-9]|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-303 (или новее)');
    const files = ['parents303.js', 'parents303-data.js', 'parents303-win.js'];
    const lb = files.filter(f => fs.existsSync(path.join(ROOT, f)) && /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
    check(!lb.length && files.every(f => fs.existsSync(path.join(ROOT, f))), '0. файлы есть, без lookbehind', lb);
    const src = fs.existsSync(path.join(ROOT, 'parents303.js')) ? fs.readFileSync(path.join(ROOT, 'parents303.js'), 'utf8') : '';
    check(src && !/Math\.random\(|Date\.now|[^a-z]chance\(|[^a-zA-Z]pick\(/.test(src), '0. parents303.js не зовёт случайные числа и часы (кроме подмены в calm303)');
    const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
    check(/parents303/.test(md), '0. CLAUDE.md: абзац о 303');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-303.txt')), '0. CHANGES-303.txt');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(/home303:'ordinary'/.test(dd) && /sep303:'answer'/.test(dd) && /kid303:'answer'/.test(dd) && /tie303:'ordinary'/.test(dd) && /parents303:\{tempo:true/.test(dd) && /home303:3/.test(dd) && /home303:4,sep303:6/.test(dd) && /g:'Родители'/.test(dd), '0. director277-data.js: классы окон, частота, промежутки, мысли, записи');
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/'parents303-data\.js'/.test(ta), '0. text_audit: parents303-data.js в LIVE_DATA');
  }

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'nl', gender: 'm' });
    const have = await ev(pg, () => typeof state303 === 'function' && typeof openWin303 === 'function');
    check(have === !BASE, '1. модуль загружен' + (BASE ? ' (BASE: нет)' : ''));
    if (!BASE) {
      // ---------- 1. Страны и классы записей ----------
      const r1 = await ev(pg, () => {
        const out = { miss: [], hol: [], cls: {} };
        for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) { if (!parents303Country[cc]) out.miss.push(cc); const m = holidayM303(cc, 2030); if (!(m >= 0 && m <= 11)) out.hol.push(cc); }
        const titles = { 'hp-15': 'important', 'hp-16': 'important', 'hp-17': 'ordinary', 'hp-18': 'answer', 'sp-04': 'ordinary', 'sp-05': 'ordinary', 'sp-06': 'important', 'sp-09': 'important', 'sp-12': 'important', 'sp-13': 'important', 'sp-14': 'important', 'sp-18': 'answer', 'sp-19': 'sketch', 'sp-20': 'ordinary', 'spp-06': 'sketch', 'spp-09': 'ordinary', 'rp-03': 'sketch', 'pt-02': 'sketch', 'hol-03': 'ordinary', 'hol-04': 'sketch', 'gc-01': 'sketch', 'gc-04': 'sketch' };
        for (const [id, want] of Object.entries(titles)) { const t = records303[id][0]; const got = recordClass277(t, 'Родители', false, [], null); if (got !== want) out.cls[id] = [t, got, want]; }
        for (const [t, want] of [['Первая ночь', 'important'], ['Нина съехала', 'important'], ['Пётр вернулся', 'important'], ['Своё отсидела', 'ordinary'], ['Ну, вернулась', 'ordinary']]) { const got = recordClass277(t, 'Родители', false, [], null); if (got !== want) out.cls[t] = [got, want]; }
        out.n = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.length;
        return out;
      });
      ck(() => r1.n === require('./lib/countries').ALL.length /* 360: и kz */ && !r1.miss.length && !r1.hol.length, '1. 25 стран: таблица уходов и праздник', r1);
      ck(() => !Object.keys(r1.cls).length, '1. классы записей «Родители» — по текстам (важное, ответ, зарисовка, обычное)', r1.cls);

      // ---------- 2. Состояние в пяти странах ----------
      const r2 = await ev(pg, () => {
        __noise(); const out = {};
        const run = (name, o, fn) => { const ids = __adult(o); if (fn) fn(ids); const x = state303(); out[name] = { k: x?.k, line: line303(), score: x && +x.score.toFixed(2), push: x?.push, want: x?.want }; };
        // Нормы: в 30 лет без желания съехать — nl, us выталкивают (early, +5), ru, br «застрял» (late), in — сын дома.
        for (const cc of ['nl', 'us', 'ru', 'br', 'in']) run(cc + '30', { cc, age: 30, gender: 'm', htraits: ['trait-45'], pAge: 52 }, () => { parents303Cfg.want.stay = -9; });
        parents303Cfg.want.stay = -.5;
        run('ru22', { cc: 'ru', age: 22, gender: 'f', pAge: 48 });
        run('ruOld', { cc: 'ru', age: 22, gender: 'f', pAge: 63 });
        run('nlHold', { cc: 'nl', age: 28, gender: 'm', ptraits: ['trait-21'], job: true, cash: 1e6 });
        run('nlReady', { cc: 'nl', age: 28, gender: 'm', job: true, cash: 1e6 });
        run('nlPoor', { cc: 'nl', age: 28, gender: 'm' });
        run('nlPush', { cc: 'nl', age: 26, gender: 'm', ptraits: ['trait-42'], htraits: ['trait-45'] });
        run('inDaughter', { cc: 'in', age: 24, gender: 'f', htraits: ['trait-17'], pAge: 50 });
        run('nlPay', { cc: 'nl', age: 22, gender: 'm', ptraits: ['trait-06'], job: true }, () => { parentLiving17(); s.family17.household.share = .15; s.parents303.pay = s.clock.ticks; });
        // Карточка жилья: строка «Сейчас».
        __adult({ cc: 'nl', age: 28, gender: 'm', ptraits: ['trait-21'], job: true, cash: 1e6 });
        __close(); housingMenu(); out.card = $('#modal').innerText; __close();
        return out;
      });
      ck(() => !r2.error && r2.nl30.k === 4 && r2.us30.k === 4 && r2.ru30.k === 5 && r2.br30.k === 5 && r2.in30.k === 0, '2. 30 лет, не хочет съезжать: nl и us — «Родители ждут», ru и br — «Съезжать вы пока не думаете», in (сын) — «Всех устраивает»', r2);
      ck(() => r2.ru22.k === 0 && r2.ruOld.k === 7, '2. ru 22 года: «Всех устраивает»; маме 63 — «Вы нужны дому»', [r2.ru22, r2.ruOld]);
      ck(() => r2.nlHold.k === 3 && r2.nlReady.k === 1 && r2.nlPoor.k === 2 && r2.nlPush.k === 4 && r2.nlPay.k === 6, '2. nl 28 лет: держат (тревожная мама) — st-3, готовится — st-1, без работы — st-2; эгоист в 26 — st-4; платит за комнату — st-6', [r2.nlHold, r2.nlReady, r2.nlPoor, r2.nlPush, r2.nlPay]);
      ck(() => r2.inDaughter.k === 3 || r2.inDaughter.k === 2, '2. in, дочь 24 и рвётся — до брака «держат» или «не получается» (жить одной не принято)', r2.inDaughter);
      ck(() => r2.nlHold.line === 'Живёте у мамы. Хотите съехать, мама пока не отпускает' && r2.nl30.line === 'Живёте у мамы. Родители ждут, что вы съедете' && /Живёте у мамы\. Хотите съехать, мама пока не отпускает/.test(r2.card || ''), '2. строка «Сейчас» (0.3) — и в карточке «Жильё и дорога»', [r2.nlHold.line, r2.nl30.line, (r2.card || '').slice(0, 200)]);

      // ---------- 3. Все окна ----------
      const r3 = await ev(pg, () => {
        __noise(); const out = { wins: {}, bad: [], err: [], nan: [] };
        const t = () => s.clock.ticks;
        const setups = {
          'hp-01': () => { const x = __adult({ cc: 'nl', age: 26, gender: 'm', ptraits: ['trait-42'], htraits: ['trait-45'] }); return { type: 'home303', kind: 'hp-01', pid: x.M }; },
          'hp-02': () => { const x = __adult({ cc: 'nl', age: 28, ptraits: ['trait-21'], job: true, cash: 1e6 }); return { type: 'home303', kind: 'hp-02', pid: x.M }; },
          'hp-03': () => { const x = __adult({ cc: 'nl', age: 22, ptraits: ['trait-06'], job: true, cash: 1e5 }); parentLiving17(); s.family17.household.share = .05; return { type: 'home303', kind: 'hp-03', pid: x.M }; },
          'hp-04': () => { const x = __adult({ cc: 'ru', age: 30 }); s.parents303.grace = t() + 6; s.parents303.back = { t: t() - 2, pid: x.M }; return { type: 'home303', kind: 'hp-04', pid: x.M }; },
          'hp-05': () => { const x = __adult({ cc: 'ru', age: 30 }); s.parents303.grace = t() + 6; return { type: 'home303', kind: 'hp-05', pid: x.M }; },
          'hp-06': () => { const x = __adult({ cc: 'nl', age: 28 }); return { type: 'home303', kind: 'hp-06', pid: x.M }; },
          'hp-07': () => { const x = __adult({ cc: 'es', age: 32, pcash: 1e6 }); return { type: 'home303', kind: 'hp-07', pid: x.M }; },
          'hp-08': () => { const x = __adult({ cc: 'ru', age: 20 }); return { type: 'home303', kind: 'hp-08', pid: x.M }; },
          'hp-09': () => { const x = __adult({ cc: 'tr', age: 22, job: true, cash: 1e6 }); return { type: 'home303', kind: 'hp-09', pid: x.M }; },
          'hp-10': () => { const x = __adult({ cc: 'ru', age: 22, pAge: 63, cash: 1e6 }); const M = living(x.M); M.finance17.incomeRatio = 0; return { type: 'home303', kind: 'hp-10', pid: x.M }; },
          'hp-11': () => { const x = __adult({ cc: 'nl', age: 22 }); const P = __person('Партнер', 60, 23, 'f'); P.cohabit = false; return { type: 'home303', kind: 'hp-11', personId: P.id }; },
          'hp-12': () => { const x = __adult({ cc: 'tr', age: 27, gender: 'f', htraits: ['trait-17'] }); return { type: 'home303', kind: 'hp-12', pid: x.M }; },
          'sp-01': () => { const x = __adult({ cc: 'nl', age: 28, job: true, cash: 1e6 }); return { type: 'home303', kind: 'sp-01', pid: x.M }; },
          'sp-02': () => { const x = __adult({ cc: 'nl', age: 25 }); s.housing.mode = 'rent'; s.housing.occupant = null; s.parents303.left = { t: t(), pid: x.M, first: true, rec: {} }; return { type: 'sep303', kind: 'sp-02', pid: x.M }; },
          'sp-07': () => { const x = __adult({ cc: 'nl', age: 25 }); s.housing.mode = 'rent'; s.housing.occupant = null; s.parents303.left = { t: t() - 4, pid: x.M, first: true, rec: {} }; return { type: 'sep303', kind: 'sp-07', pid: x.M }; },
          'sp-08': () => { const x = __adult({ cc: 'nl', age: 25 }); s.parents303.back = { t: t(), pid: x.M }; return { type: 'sep303', kind: 'sp-08', pid: x.M }; },
          'sp-16': () => { const x = __adult({ cc: 'nl', age: 25, ptraits: ['trait-21'] }); s.housing.mode = 'rent'; s.housing.occupant = null; s.parents303.left = { t: t() - 1, pid: x.M, first: true, rec: {} }; return { type: 'sep303', kind: 'sp-16', pid: x.M }; },
          'spp-01': () => { const k = __parentHero({ kids: [22] })[0]; s.parents303.kids[k] = { out: t() }; return { type: 'kid303', kind: 'spp-01', personId: k }; },
          'spp-02': () => { const k = __parentHero({ kids: [22] })[0]; s.parents303.kids[k] = { out: t() - 1 }; return { type: 'kid303', kind: 'spp-02', personId: k }; },
          'spp-03': () => { const k = __parentHero({ kids: [22] })[0]; s.parents303.kids[k] = { out: null, plan: t() + 1 }; return { type: 'kid303', kind: 'spp-03', personId: k }; },
          'spp-04': () => { const k = __parentHero({ kids: [27] })[0]; s.parents303.kids[k] = { out: null, plan: t() + 24 }; return { type: 'kid303', kind: 'spp-04', personId: k }; },
          'spp-05': () => { const k = __parentHero({ kids: [24] })[0]; s.parents303.kids[k] = { out: t() - 20, boom: t() }; return { type: 'kid303', kind: 'spp-05', personId: k }; },
          'rp-01': () => { const x = __adult({ cc: 'nl', age: 40, strain: 50 }); s.housing.mode = 'rent'; s.housing.occupant = null; const k = __parentHero({ age: 40, kids: [10] })[0]; return { type: 'tie303', kind: 'rp-01', pid: x.M, personId: k }; },
          'rp-02': () => { const x = __adult({ cc: 'nl', age: 40, strain: 80 }); const k = __parentHero({ age: 40, kids: [10] })[0]; return { type: 'tie303', kind: 'rp-02', pid: x.M, personId: k }; },
          'pt-01': () => { const x = __adult({ cc: 'nl', age: 35, strain: 50 }); s.housing.mode = 'rent'; s.housing.occupant = null; const P = __person('Партнер', 60, 34, 'f'); P.cohabit = true; P.inner.strain = 50; return { type: 'tie303', kind: 'pt-01', pid: x.M, personId: P.id }; },
          'hol-01': () => { const x = __adult({ cc: 'nl', age: 35 }); s.housing.mode = 'rent'; s.housing.occupant = null; const P = __person('Партнер', 60, 34, 'f'); return { type: 'tie303', kind: 'hol-01', pid: x.M, personId: P.id }; },
          'hol-02': () => { const x = __adult({ cc: 'nl', age: 35, strain: 50 }); s.housing.mode = 'rent'; s.housing.occupant = null; return { type: 'tie303', kind: 'hol-02', pid: x.M }; },
          'gc-02': () => { const x = __adult({ cc: 'nl', age: 35 }); const k = __parentHero({ age: 35, kids: [4] }); return { type: 'tie303', kind: 'gc-02', pid: x.M }; }
        };
        for (const [id, make] of Object.entries(setups)) {
          try {
            const q = { ...make(), t: t() };
            const snap = JSON.stringify(s);
            window.__err303 = null;
            const w = __open(q);
            out.wins[id] = { title: w.title, n: w.btns.length, dis: w.btns.filter(b => b.d).map(b => b.l + ' — ' + b.h), text: w.text.slice(0, 900), btns: w.btns.map(b => b.l + (b.h ? ' (' + b.h + ')' : '')) };
            if (!w.open || !w.title || w.btns.length < 2) out.bad.push([id, 'не открылось', w.title, w.btns.length]);
            if (__bad(w.text) || w.btns.some(b => __bad(b.l) || __bad(b.h))) out.bad.push([id, 'разметка', w.text.slice(0, 200), w.btns.map(b => b.l)]);
            if (w.btns.some(b => b.d && !b.h)) out.bad.push([id, 'серая без причины', w.btns.filter(b => b.d).map(b => b.l)]);
            // Каждая доступная кнопка — с чистого снимка.
            for (const b of w.btns.filter(b => !b.d)) {
              s = JSON.parse(snap); window.__err303 = null;
              __open(q); __click(b.l);
              if ($('#modal').open) closeModal();
              if (window.__err303) out.err.push([id, b.l, window.__err303.slice(0, 200)]);
              const n = __nan(); if (n.length) out.nan.push([id, b.l, n.slice(0, 3)]);
            }
            s = JSON.parse(snap); __close();
          } catch (e) { out.bad.push([id, 'исключение', String(e && e.stack || e).slice(0, 300)]); }
        }
        return out;
      });
      ck(() => !r3.error && Object.keys(r3.wins).length === 28 && !r3.bad.length, '3. все 28 окон открываются (заголовок, кнопки, без разметки в тексте), серые — с причиной', r3.error || r3.bad);
      ck(() => !r3.err.length && !r3.nan.length, '3. каждая доступная кнопка нажимается без ошибок и NaN', [r3.err, r3.nan]);
      if (r3.wins && process.env.DUMP) for (const [k, v] of Object.entries(r3.wins)) console.log('\n=== ' + k + ' · ' + v.title + '\n' + v.text + '\n  → ' + v.btns.join('\n  → '));
      if (r3.wins) note('3. окна: ' + Object.entries(r3.wins).map(([k, v]) => k + ' «' + v.title + '» ' + v.n + (v.dis.length ? ' (серые: ' + v.dis.join('; ') + ')' : '')).join(' · '));

      // ---------- 3б. Деньги и последствия в окнах ----------
      const r3b = await ev(pg, () => {
        __noise(); const out = {};
        let x = __adult({ cc: 'nl', age: 22, ptraits: ['trait-06'], job: true, cash: 1e5 }); parentLiving17(); s.family17.household.share = .05;
        const h0 = homeCost(); __open({ type: 'home303', kind: 'hp-03', pid: x.M, t: s.clock.ticks }); __click('Платить, как договорились');
        out.share = { before: h0, after: homeCost(), want: c().cost * .15 / 12, k: state303().k, log: s.log[0]?.title };
        x = __adult({ cc: 'es', age: 32, pcash: 1e6, cash: 0 }); const M = living(x.M), pc = M.privateCash;
        __open({ type: 'home303', kind: 'hp-07', pid: x.M, t: s.clock.ticks }); __click('Принять как заём');
        const d = s.debts.find(d => d.type === 'friend' && d.personId === x.M);
        out.loan = { cash: s.cash, debt: d?.balance, due: d && d.due - s.clock.ticks, parent: pc - M.privateCash };
        out.loan.log = s.log[0]?.title;
        out.loan.again = __open({ type: 'home303', kind: 'hp-07', pid: x.M, t: s.clock.ticks }).btns.find(b => b.l === 'Принять как заём'); __close();
        x = __adult({ cc: 'tr', age: 22, job: true, cash: 1e6 }); const T = living(x.M), t0 = T.privateCash, c0 = s.cash;
        __open({ type: 'home303', kind: 'hp-09', pid: x.M, t: s.clock.ticks }); __click('Отдать как обычно');
        out.pot = { hero: c0 - s.cash, parent: (T.privateCash - t0) * fxRate86(T.country), want: s.job.salary / 12 * .1 };
        x = __adult({ cc: 'nl', age: 26, gender: 'm', ptraits: ['trait-42'], htraits: ['trait-45'] }); out.w = __open({ type: 'home303', kind: 'hp-01', pid: x.M, t: s.clock.ticks }).labels; out.k = state303()?.k; __click('Обидеться');
        out.sulk = { log: s.log[0]?.title, grace: s.parents303.grace - s.clock.ticks };
        return out;
      });
      ck(() => Math.abs(r3b.share.after - r3b.share.want) < .01 && r3b.share.k === 6 && r3b.share.log === 'Договорились', '3б. «Счёт за комнату» → «Платить, как договорились»: доля «Вклада в родительский дом» 0,15 (homeCost), состояние «Платите за комнату», запись «Договорились»', r3b.share);
      ck(() => r3b.loan.cash > 0 && Math.abs(r3b.loan.debt - r3b.loan.cash) < .01 && r3b.loan.due === 24 && r3b.loan.log === 'Первый взнос в долг' && r3b.loan.again?.d && /Вы уже должны маме/.test(r3b.loan.again.h), '3б. «Первый взнос» как заём — деньги родителя на счёт, долг родителю (type friend, 24 мес.), запись; второй раз — серая «Вы уже должны маме»', r3b.loan);
      ck(() => Math.abs(r3b.pot.hero - r3b.pot.want) < .01 && Math.abs(r3b.pot.parent - r3b.pot.want) < .01, '3б. «В общий котёл» — десятая часть зарплаты со счёта родителю', r3b.pot);
      ck(() => r3b.sulk.log === 'Тишина в доме' && r3b.sulk.grace === 3, '3б. «Обидеться» — «Тишина в доме», родители ждут три месяца', [r3b.sulk, r3b.w, r3b.k]);

      // ---------- 4. Съезд, возвращение, звонки; взрослый ребёнок ----------
      const r4 = await ev(pg, () => {
        __noise(); const out = {};
        Math.random = __calm(seeded269(41));
        // Месяц, в котором окна 303 остаются: первое из них показывается (записи «Истории» — при показе).
        const monthShow = () => {
          __close(); s.clock.running = false; s.illness = null; __room(); const m0 = s.log.length;
          // Что было в «Истории» в момент, когда окно открывается (игра открывает его сама в конце месяца).
          let atOpen = null; const keepW = openWin303; openWin303 = function (q) { if (atOpen == null && ['sp-02', 'spp-01'].includes(q.kind)) atOpen = s.log.slice(0, s.log.length - m0).filter(e => e.tag === 'Родители').map(e => e.title); return keepW(q); };
          try { advanceMonth(); } finally { openWin303 = keepW; }
          const qs = [...(s.pending || []), ...((s.director277?.g?.held || []).map(h => h.q))].filter(q => q && /303$/.test(q.type || ''));
          if (s.director277?.g) s.director277.g.held = [];
          const mineNow = () => s.log.slice(0, s.log.length - m0).filter(e => e.tag === 'Родители').map(e => e.title);
          let title = '';
          const pre75 = mineNow(); /* 275.75: окно, которое шлюз отложил, игра в месяце не открывала — «до показа» считаем до resolvePending */
          if (qs.length) { s.pending = [qs[0]]; resolvePending(); title = $('#modal').open ? $('#modal h2')?.textContent || '' : ''; }
          const recs = mineNow();
          __close();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } __close(); }
          return { kinds: qs.map(q => q.kind), title, beforeShow: atOpen || pre75, recs };
        };
        // «Решение» — сцена до съезда (готовы и можете).
        const y = __adult({ cc: 'nl', age: 28, gender: 'm', job: true, cash: 1e6 });
        out.sp01 = { k: state303().k, ok: homeValid303({ kind: 'sp-01' }, state303()) };
        const x = __adult({ cc: 'nl', age: 25, gender: 'm', ptraits: ['trait-21'], job: true, cash: 1e7 });
        const M = living(x.M); M.inner.trust = 80;
        const city = residenceCity(), ls = market41('rent', 'room', city).listings.filter(q => validListing41(q, 'rent')).sort((a, b) => a.rent - b.rent);
        out.rent = ls.length ? rentHouse41(ls[0]) : 'нет'; __close();
        out.mode = s.housing.mode;
        out.m1 = monthShow();
        out.left = !!s.parents303.left && !s.parents303.left.byFamily;
        const seen = [];
        for (let i = 0; i < 4; i++) seen.push(__month303());
        out.after = seen; out.recs2 = s.log.filter(e => e.tag === 'Родители').map(e => e.title);
        // Возвращение — прежним путём (moveHome к маме).
        s.cash = 1e7; moveHome('parents', residenceCity(), s.housing.area, null, M.id); __close();
        out.back = { mode: s.housing.mode, q: __month303(), st: !!s.parents303.back, rec: s.log.filter(e => e.tag === 'Родители').map(e => e.title)[0] };
        // Сторона родителя: взрослый ребёнок дома съезжает в свой месяц, потом звонить или нет.
        const k = __parentHero({ age: 50, kids: [22] })[0];
        out.k0 = __month303(); const r = s.parents303.kids[k]; out.plan = r && r.plan - s.clock.ticks;
        if (r) r.plan = s.clock.ticks + 1;
        out.k1 = monthShow(); out.k2 = __month303();
        out.kr = JSON.stringify(s.parents303.kids[k]);
        return out;
      });
      ck(() => r4.sp01 && r4.sp01.k === 1 && r4.sp01.ok, '4. «Решение» (sp-01) — сцена до съезда: готовы и можете (st-1)', r4.sp01);
      ck(() => !r4.error && r4.rent === true && r4.mode === 'rent' && r4.left && r4.m1.kinds.includes('sp-02') && r4.m1.title === 'Ключи' && !r4.m1.beforeShow.length && r4.m1.recs.includes('Вы съехали') && r4.m1.recs.includes('Первая ночь'), '4. съезд в аренду: окно «Ключи», записи «Вы съехали» и «Первая ночь» — при его показе, не раньше', r4.m1 || r4);
      ck(() => (r4.after || []).flat().includes('sp-16') && r4.recs2.includes('Холодильник'), '4. после съезда: «Холодильник», тревожная мама — «Звонок в восемь»', [r4.after, r4.recs2]);
      ck(() => r4.back && r4.back.mode === 'parents' && r4.back.st && r4.back.q.includes('sp-08') && /^(Вы вернулись|Рады|Условия|Как было|Ну, вернулся)$/.test(r4.back.rec), '4. возвращение к маме: окно «Домой» и запись по типу («Рады» у держащей)', r4.back);
      ck(() => r4.plan > 0 && r4.k1.kinds.includes('spp-01') && r4.k1.title === 'Сборы' && !r4.k1.beforeShow.some(t => /съехал/.test(t)) && r4.k1.recs.some(t => /съехал/.test(t)) && (r4.k2 || []).includes('spp-02'), '4. взрослый ребёнок съезжает в свой месяц: «Сборы», запись «… съехал» при показе, через месяц «Звонить или нет»', r4);

      // ---------- 4б. Не съезд: переезд родителей, общежитие и жильё у близкого, родитель под стражей, переезд героя ----------
      const r4b = await ev(pg, () => {
        __noise(); const out = {};
        Math.random = __calm(seeded269(42));
        let n0 = s.log.length; const mine = () => s.log.slice(0, s.log.length - n0).filter(e => e.tag === 'Родители').map(e => e.title), mark = () => { n0 = s.log.length; };
        // Родители эмигрируют (как completeFamilyMove17), взрослый герой остаётся: не «Вы съехали».
        let x = __adult({ cc: 'ru', age: 27, job: true, cash: 1e5 });
        mark();
        for (const p of [living(x.M), living(x.F)]) { p.country = 'de'; p.city18 = cities.de[0]; }
        out.emig = { q: __month303(), recs: mine(), left: s.parents303.left };
        // Герой едет к ним (relocateWithFamily) — без «Домой» и «Вы вернулись».
        path16().permits.push({ country: 'de', basis: 'test', work: true, study: true, expires: s.clock.ticks + 999 });
        out.join = { ok: relocateWithFamily('de', x.M, 0), q: __month303(), recs: mine() };
        __close();
        // Жильё у подруги (host): «Вы съехали», без «Ключей» и «Первой ночи».
        x = __adult({ cc: 'nl', age: 25, job: true, cash: 1e5 });
        mark();
        const fr = __person('Друг', 70, 25, 'f');
        Object.assign(s.housing, { mode: 'host', occupant: fr.id, active: true });
        out.host = { q: __month303(), recs: mine(), q2: __month303(), recs2: mine() };
        // Мать под стражей: не «живёте у мамы», не «съехали».
        x = __adult({ cc: 'es', age: 30, dad: false, job: true, cash: 1e5 });
        mark();
        living(x.M).custody145 = { status: 'serving', ends: s.clock.ticks + 60 };
        out.jail = { jailed: typeof custodyActive145 === 'function' && !!custodyActive145(living(x.M)), home: !!homeP303(), line: line303(), q: [__month303(), __month303()].flat(), recs: mine() };
        // Герой-родитель переехал в другой город: взрослые дети — тихо «уже отдельно».
        const ks = __parentHero({ age: 50, kids: [22, 20] });
        __month303(); __month303();
        mark();
        s.housing.city = cities[s.country][1];
        out.kidsMove = { q: __month303(), recs: mine(), out: ks.map(id => s.parents303.kids[id]?.out) };
        // Праздник и внуки — не родителю, с которым живёте.
        x = __adult({ cc: 'nl', age: 30, job: true, cash: 1e5 });
        for (const p of [living(x.M), living(x.F)]) { p.inner.affection = 80; p.inner.trust = 80; p.inner.strain = 5; p.bond = 80; }
        const got = [];
        for (let i = 0; i < 24; i++) got.push(...__month303().filter(k => /^(hol|gc)/.test(k)));
        out.holHome = got;
        // Давний супруг в первый месяц (старое сохранение, продолжение 274) — без «напоминает отца».
        x = __adult({ cc: 'de', age: 48, pAge: 74, job: true, cash: 1e5 });
        s.housing.mode = 'rent'; s.housing.occupant = null;
        const P = __person('Партнер', 70, 49, 'm'); P.married = true; P.cohabit = true;
        delete s.parents303; __month303(); __month303();
        out.mate = { mate: s.parents303.mate, cands: thoughtCands303().map(c => c.key) };
        return out;
      });
      ck(() => !r4b.error && r4b.emig.left?.byFamily && !r4b.emig.recs.length && !r4b.emig.q.length, '4б. родители переехали в другую страну — не «Вы съехали», без окон (метка byFamily)', r4b.emig || r4b);
      ck(() => r4b.join && r4b.join.ok && !r4b.join.recs.length && !r4b.join.q.includes('sp-08'), '4б. «Присоединиться к семье» после их переезда — без «Домой» и «Вы вернулись»', r4b.join);
      ck(() => r4b.host && r4b.host.recs.includes('Вы съехали') && !r4b.host.recs.includes('Первая ночь') && !r4b.host.q.includes('sp-02') && !r4b.host.recs2.includes('Холодильник'), '4б. жильё у подруги: «Вы съехали», без «Ключей», «Первой ночи» и «Холодильника»', r4b.host);
      ck(() => r4b.jail && r4b.jail.jailed && !r4b.jail.home && r4b.jail.line === '' && !r4b.jail.q.length && !r4b.jail.recs.length, '4б. мама под стражей — не «живёте у мамы», не съезд, без сцен', r4b.jail);
      ck(() => r4b.kidsMove && r4b.kidsMove.out.every(o => o === 'old') && !r4b.kidsMove.recs.length && !r4b.kidsMove.q.length, '4б. вы переехали в другой город — взрослые дети тихо «отдельно», без «съехал» и «Сборов»', r4b.kidsMove);
      ck(() => r4b.holHome && !r4b.holHome.length, '4б. живёте с обоими родителями — праздник и внуки не про них', r4b.holHome);
      ck(() => r4b.mate && r4b.mate.mate?.t === -999 && !r4b.mate.cands.includes('tie303:pt-03'), '4б. давний супруг в первый месяц — без мысли «напоминает отца»', r4b.mate);

      // ---------- 5. Мысли ----------
      const r5 = await ev(pg, () => {
        __noise(); const out = {};
        __adult({ cc: 'nl', age: 36 }); /* 275.93: «на пятом десятке» — только в 34–39 лет */ if (s.fix27593) delete s.fix27593.th;
        const cs = candidateList2771().filter(c => /303$/.test(c.src)); out.keys = cs.map(c => c.key);
        const c2 = cs.find(c => c.key === 'home303:th-02');
        if (c2) { const m = { ...c2.make(), src: c2.src, key: c2.key }; out.text = m.text; out.acts = acts2771(m).map(a => a.label); out.still = still2771(m); }
        __adult({ cc: 'nl', age: 28, ptraits: ['trait-21'], job: true, cash: 1e6 }); if (s.fix27593) delete s.fix27593.th; /* 380: __adult не сбрасывает s.fix27593 — счётчик 275.93 «текст не чаще раза в 60 мес.» от окон раздела 3 прятал th-03 */
        const cs3 = candidateList2771().filter(c => /303$/.test(c.src)); out.keys3 = cs3.map(c => c.key); const c3 = cs3.find(c => c.key === 'home303:th-03');
        if (c3) { const m = { ...c3.make(), src: c3.src, key: c3.key }; out.text3 = m.text; out.acts3 = acts2771(m).map(a => a.label); }
        return out;
      });
      ck(() => (r5.keys || []).includes('home303:th-02') && r5.text === 'Если ничего не изменится, я так и останусь здесь на пятом десятке' && r5.acts.includes('Пересчитать бюджет') && r5.still === true, '5. мысль st-2 «…на пятом десятке» → «Пересчитать бюджет»', r5);
      ck(() => r5.text3 === 'Мама опять спросила, во сколько приду. Я не маленький' && r5.acts3.includes('Поговорить об этом'), '5. мысль st-3 «Мама опять спросила…» (роль и род) → «Поговорить об этом»', r5);

      // ---------- 7. Старое сохранение ----------
      const r7 = await ev(pg, () => {
        const out = {}; __adult({ cc: 'nl', age: 26 });
        delete s.parents303; const n0 = s.log.length;
        s.housing.mode = 'rent'; s.housing.occupant = null; // «съехали» до сборки — задним числом событий нет
        out.render = (() => { render(); return !!s.parents303; })();
        out.q1 = __month303(); out.st = !!s.parents303; out.log = s.log.slice(0, s.log.length - n0).filter(e => e.tag === 'Родители').length;
        out.q2 = __month303(); out.left = s.parents303.left;
        return out;
      });
      ck(() => r7.render === false && r7.st && !r7.q1.length && !r7.q2.length && r7.log === 0 && !r7.left, '7. старое сохранение: состояние заводит месяц, не отрисовка; событий задним числом нет', r7);
    }
    check(!errors.length, 'без ошибок страницы', errors.slice(0, 3));
    await ctx.close();

    if (!BASE) {
      // ---------- 6. Прогноз = факт ----------
      for (const cc of ['nl', 'ru', 'in']) {
        const { pg: p6, ctx: c6, errors: e6 } = await page(browser, { country: cc, gender: 'm', seed: 6303 });
        const r6 = await ev(p6, cc => {
          __noise(); Math.random = __calm(seeded269(63));
          if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
          const x = __adult({ cc, age: 23, ptraits: ['trait-06'], job: true, cash: c().cost * 2, pcash: c().cost * 3 });
          parentLiving17(); s.family17.household.share = .05;
          __open({ type: 'home303', kind: 'hp-03', pid: x.M, t: s.clock.ticks }); __click('Платить, как договорились'); __close();
          __month();
          const b = monthlyBudget(), F = forecast27514(12).map(f => f.cash), got = [];
          let fact = null;
          for (let i = 0; i < 12; i++) { const c0 = s.cash; __month(); got.push(s.cash); if (i === 0) fact = s.cash - c0; }
          return { free: b.free, fact, F, got, mode: s.housing.mode, share: s.family17.household?.share, k: state303()?.k };
        }, cc);
        ck(() => r6.mode === 'parents' && r6.share === .15, '6 ' + cc + '. герой у родителей, платит за комнату (0,15)', r6);
        ck(() => Math.abs(r6.free - r6.fact) < 1.5, '6 ' + cc + '. monthlyBudget = факт месяца', [r6.free, r6.fact]);
        ck(() => r6.F.every((f, i) => Math.abs(f - r6.got[i]) < 2), '6 ' + cc + '. прогноз на 12 месяцев = факт', { F: (r6.F || []).map(Math.round), got: (r6.got || []).map(Math.round) });
        check(!e6.length, '6 ' + cc + '. без ошибок страницы', e6.slice(0, 3));
        await c6.close();
      }

      // ---------- 6б. Прогноз = факт: заём у родителя возвращается ему в срок (деньги родителя в прогнозе 275.63) ----------
      for (const cc of ['ru', 'br']) {
        const { pg: p6, ctx: c6, errors: e6 } = await page(browser, { country: cc, gender: 'f', seed: 6304 });
        const r6 = await ev(p6, cc => {
          __noise(); Math.random = __calm(seeded269(64));
          if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
          const x = __adult({ cc, age: 24, dad: false, job: true, cash: c().cost * 3 });
          const M = living(x.M); M.finance17.incomeRatio = 0; if (M.bio27) { M.bio27.job = null; M.bio27.pension = 0; M.bio27.ambition = 0; } try { estates58().purchases[M.id] = s.clock.ticks + 999; } catch (e) {}
          const deal = parentLiving17(); __month();
          const due = c().cost * Math.max(0, .55 - deal.personalRatio) / 12;
          M.privateCash = due * 1.2 / fxRate86(M.country);
          const loan = c().cost * .3;
          s.debts.push({ id: id16('family-loan'), type: 'friend', personId: M.id, country: s.country, balance: loan, principal: loan, paid: 0, rate: 0, missed: 0, due: s.clock.ticks + 3, started: s.clock.ticks });
          const F = forecast27514(8).map(f => f.cash), got = [], par = [];
          for (let i = 0; i < 8; i++) { __month(); got.push(s.cash); par.push(M.privateCash); }
          return { F, got, par, debt: s.debts.find(d => d.personId === M.id)?.balance };
        }, cc);
        ck(() => r6.debt < .01 && r6.F.every((f, i) => Math.abs(f - r6.got[i]) < 2), '6б ' + cc + '. заём у мамы возвращён в срок; прогноз на 8 месяцев = факт (деньги мамы после возврата)', { F: (r6.F || []).map(Math.round), got: (r6.got || []).map(Math.round), par: (r6.par || []).map(Math.round), debt: r6.debt, err: r6.error });
        note('6б ' + cc + ': деньги мамы ' + JSON.stringify((r6.par || []).map(Math.round)) + ', ваши ' + JSON.stringify((r6.got || []).map(Math.round)));
        check(!e6.length, '6б ' + cc + '. без ошибок страницы', e6.slice(0, 3));
        await c6.close();
      }

      // ---------- 7б. Продолжение 274 ----------
      {
        const { pg: p7, ctx: c7, errors: e7 } = await page(browser, { country: 'ru', gender: 'f', seed: 7303 });
        const r7 = await ev(p7, () => {
          const out = {};
          const k = __parentHero({ age: 52, kids: [24] })[0];
          __month303(); __month303();
          out.had = !!s.parents303?.kids?.[k];
          s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
          try { estateObserve58(); } catch (e) {}
          save(); if (typeof flushSave264 === 'function') flushSave264();
          continueCache274 = null;
          out.ok = continueAs274(k);
          out.fresh = !s.parents303; out.age = s.age;
          for (let i = 0; i < 3; i++) __month303();
          out.st = !!s.parents303; out.err = window.__err303 || null; out.nan = __nan();
          return out;
        });
        ck(() => r7.ok && r7.had && r7.fresh && r7.st && !r7.err && !r7.nan.length, '7. продолжение 274 за взрослого ребёнка: состояние 303 заново, месяцы без ошибок и NaN', r7);
        check(!e7.length, '7. без ошибок страницы', e7.slice(0, 3));
        await c7.close();
      }

      // ---------- 8. Случайные числа и отрисовка ----------
      {
        const { pg: p8, ctx: c8, errors: e8 } = await page(browser, { country: 'nl', gender: 'm', seed: 8303 });
        const r8 = await ev(p8, () => {
          __noise();
          const x = __adult({ cc: 'nl', age: 28, ptraits: ['trait-21'], job: true, cash: 1e6 });
          __person('Партнер', 60, 27, 'f').cohabit = false;
          const R = Math.random, keepRender = render; let n = 0; const where = {}, stacks = [];
          let part = 'month';
          Math.random = () => { n++; where[part] = (where[part] || 0) + 1; if (stacks.length < 3) stacks.push(part + ': ' + String(new Error().stack).split('\n').slice(2, 6).join(' < ')); return R(); };
          render = function () {};
          const out = {};
          try {
            for (let i = 0; i < 12; i++) { s.parents303.mt = null; s.clock.ticks++; month303(); s.pending = []; }
            part = 'open'; __open({ type: 'home303', kind: 'hp-02', pid: x.M, t: s.clock.ticks });
            part = 'click'; __click('Объяснить, что хотите съехать');
            part = 'open'; __open({ type: 'home303', kind: 'hp-11', personId: s.people.find(p => p.role === 'Партнер').id, t: s.clock.ticks });
            part = 'click'; __click('Позавтракать вместе');
            part = 'items'; thoughtCands303(); state303(); line303();
          } finally { Math.random = R; render = keepRender; }
          out.n = n; out.where = where; out.stacks = stacks;
          __close(); render(); const a = JSON.stringify(s); render(); housingMenu(); __close(); line303(); state303(); render(); const b = JSON.stringify(s);
          out.same = a === b;
          if (!out.same) { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { out.diff = a.slice(Math.max(0, i - 120), i + 60) + ' ||| ' + b.slice(Math.max(0, i - 120), i + 60); break; } }
          return out;
        });
        ck(() => r8.n === 0, '8. месяц, окна, клики, мысли и строка «Сейчас» не тратят случайные числа игры', r8);
        ck(() => r8.same, '8. отрисовка (и карточка «Жильё и дорога») не пишет в s', r8.diff);
        check(!e8.length, '8. без ошибок страницы', e8.slice(0, 3));
        await c8.close();
      }

      // ---------- 9. Телефон 360×740 ----------
      {
        const { pg: p9, ctx: c9, errors: e9 } = await page(browser, { country: 'nl', gender: 'm', viewport: { width: 360, height: 740 } });
        const r9 = await ev(p9, () => {
          __noise(); const x = __adult({ cc: 'nl', age: 26, gender: 'm', ptraits: ['trait-42'], htraits: ['trait-45'] });
          __open({ type: 'home303', kind: 'hp-01', pid: x.M, t: s.clock.ticks });
          const d = $('#modal'), btns = [...d.querySelectorAll('button')].filter(b => /Согласиться|Попросить|Сказать|Обидеться/.test(b.textContent));
          const last = btns[btns.length - 1]?.getBoundingClientRect();
          return { n: btns.length, scroll: document.documentElement.scrollWidth <= 360 && d.scrollWidth <= 360, inView: !!last && last.bottom <= 740 + 1 && last.right <= 360 };
        });
        ck(() => r9.n === 4 && r9.scroll && r9.inView, '9. телефон 360×740: «Когда съезжаешь?» — четыре кнопки на первом экране, без горизонтальной прокрутки', r9);
        check(!e9.length, '9. без ошибок страницы', e9.slice(0, 3));
        await c9.close();
      }

      // ---------- 10. Прогон жизней 18–35 лет ----------
      const stats = {};
      const lives = [['nl', 'm'], ['ru', 'f'], ['us', 'm'], ['in', 'f'], ['br', 'm'], ['nl', 'f'], ['ru', 'm'], ['us', 'f'], ['in', 'm'], ['br', 'f']].slice(0, LIVES > 0 ? Math.max(5, LIVES * 5) : 0);
      for (const [cc, gender] of lives) {
        const { pg: p, ctx: cx, errors: er } = await page(browser, { country: cc, gender, seed: 3030 + cc.charCodeAt(0) + (gender === 'f' ? 7 : 0) });
        const r = await ev(p, cc => {
          Math.random = __calm(seeded269(cc.charCodeAt(1) * 31));
          const shown = {}, keep = openWin303; let opened = 0;
          openWin303 = function (q) { const was = q.shown303 != null, r = keep(q); if (!was && q.shown303 != null) { shown[q.kind] = (shown[q.kind] || 0) + 1; opened++; } return r; };
          const states = {}, moves = [];
          let i = 0, job = false, wasHome = !!homeP303();
          const pickBtn = () => { const bs = [...document.querySelectorAll('#modal .options button, #modal .main273 button')].filter(b => !b.disabled); if (bs.length) bs[Math.floor(h2752('303test|' + s.clock.ticks + '|' + bs.length) * bs.length)].click(); };
          for (i = 0; i < 17 * 12 && !s.dead; i++) {
            if (!job && s.age >= 20 && !s.job) { s.job = generateJob(); s.job.salary = Math.round(c().wage * (.8 + h2752('sal|' + cc) * .8)); s.job.workplace = null; job = true; }
            __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
            for (let j = 0; j < 6 && s.pending.length; j++) {
              const q = s.pending[0];
              if (/303$/.test(q.type || '')) { resolvePending(); if ($('#modal').open) { const t0 = $('#modal h2')?.textContent; pickBtn(); for (let z = 0; z < 3 && $('#modal').open; z++) { const t1 = $('#modal h2')?.textContent; if (/Вернуться к родителям|Переехать к родителям/.test(t1 || '')) pickBtn(); else closeModal(); } } }
              else s.pending.shift();
            }
            __close();
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } __close(); }
            const x = state303(); if (x) states[x.k] = (states[x.k] || 0) + 1; else states.away = (states.away || 0) + 1;
            // Готовы и могут — снимают комнату (иногда).
            if (x && x.k === 1 && h2752('go|' + s.clock.ticks) < .25) { const ls = market41('rent', 'room', residenceCity()).listings.filter(q => validListing41(q, 'rent')).sort((a, b) => a.rent - b.rent); if (ls.length && rentHouse41(ls[0])) moves.push('out ' + s.age); __close(); }
            const home = !!homeP303(); if (home !== wasHome) { if (home) moves.push('back ' + s.age); wasHome = home; }
          }
          openWin303 = keep;
          const recs = s.log.filter(e => e.tag === 'Родители').map(e => e.title);
          return { months: i, opened, shown, states, moves, recs: recs.length, recTitles: [...new Set(recs)].slice(0, 12), nan: __nan(), err: window.__err303 || null, age: s.age, mode: s.housing.mode };
        }, cc);
        stats[cc + gender] = r;
        if (r.error) { check(false, '10. ' + cc + gender + ': исключение', r.error); await cx.close(); continue; }
        note('10. ' + cc + gender + ': до ' + r.age + ' лет — окон 303: ' + r.opened + ' ' + JSON.stringify(r.shown) + ', состояния ' + JSON.stringify(r.states) + ', переезды ' + JSON.stringify(r.moves) + ', записей ' + r.recs + ' ' + JSON.stringify(r.recTitles));
        check(!r.err && !(r.nan || []).length && !er.length, '10. ' + cc + gender + ': 17 лет без ошибок и NaN', r.err || r.nan || er.slice(0, 2));
        await cx.close();
      }
      const per = Object.values(stats).filter(r => !r.error).map(r => r.opened / Math.max(1, r.months / 12));
      if (lives.length) ck(() => per.length && per.every(v => v <= 3) && per.reduce((a, b) => a + b, 0) / per.length >= .3, '10. частота: не больше трёх окон 303 в год, в среднем не меньше одного за три года', per.map(v => v.toFixed(2)));
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();

