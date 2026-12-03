// Проверки сборки 275.62: «Цикл ЭКО» и «Попытка зачатия» — серая кнопка с причиной, возраст, донорская яйцеклетка, согласие.
// Без сервера:  node tools/verify27562_ivf.js   (BASE=1 — без fixes27562.js: видно прежнюю серую кнопку без причины;
// точечные правки outcomes.js при этом остаются).
// • Сценарий владелицы: Австралия, героине 48, муж хочет детей, деньги есть — «Оплатить цикл ЭКО» и «Попробовать в этом
//   месяце» доступны с малым шансом, «ЭКО с донорской яйцеклеткой» доступно; числа на кнопке = задача и списание.
// • Каждая причина серой кнопки: 50+, нет партнёрши, до 18, партнёр в другой стране, не хочет / пока не готов / уже столько
//   детей, уже ждёте, попытка идёт, не хватает денег (+ «Финансы»); донорская яйцеклетка — закон страны и предел клиник.
// • Партнёр «пока не готов», но согласие дано (childConsent) — цикл не останавливается в месяц ответа.
// DUMP=1 — напечатать тексты окон (Австралия: 48, 48 без денег, 51, 56, «пока не готов», 35) и выйти.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

function helpers() {
  // 287: беременность героя — один ребёнок (план двойни twins287 идёт по зерну жизни, а оно от Date.now).
  if (typeof plan287 === 'function') { const p287 = plan287; window.plan287 = function (b, task) { p287(b, task); if (b && b.multi287) b.multi287 = { ...b.multi287, n: 1, mz: [] }; }; }
  window.__close = () => { if ($('#modal').open) closeModal(); };
  window.__adv = (n) => {
    for (let i = 0; i < n && !s.dead; i++) {
      let guard = 0;
      while ((s.pending.length || s.clock.yearDue || $('#modal').open) && guard++ < 40) {
        if ($('#modal').open) { closeModal(); continue; }
        if (s.pending.length) { const q = s.pending[0]; try { resolvePending(); } catch (e) {} if ($('#modal').open) closeModal(); if (s.pending[0] === q) s.pending.shift(); continue; }
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
      }
      if (!s.dead) advanceMonth();
    }
    __close();
  };
  // Последнее окно: заголовок, текст и варианты (как их передали в show, до раскладки карточки).
  const base = show;
  window.show = function (title, text, opts, ...rest) { window.__last = { title, text, opts: (opts || []).filter(o => o && !o.hidden) }; return base.call(this, title, text, opts, ...rest); };
  window.__opts = () => (window.__last?.opts || []).map(o => ({ label: o.label, disabled: !!o.disabled, why: o.why || '', hint: o.hint || '' }));
  // Состав: kind = mf | ff | mm | f | m. Герою 30, деньги с запасом, партнёр согласен.
  window.__setup = (kind, cash = 1e9) => {
    s.people = s.people.filter(p => p.role !== 'Партнер');
    s.clock.tasks = s.clock.tasks.filter(t => !['fertility', 'parent27519'].includes(t.kind));
    ensureRelations(); s.familyLife.birth = null; s.flags.childPending = null; s.pending = [];
    if (s.parent27519) s.parent27519.retry = null;
    s.age = 30; s.health = 80; s.cash = cash; s.dead = false;
    s.gender = kind === 'mf' ? 'm' : kind[0];
    if (kind.length === 2) {
      const g = kind === 'mf' ? 'f' : kind[0];
      const p = person('Партнер', 31, g, s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity(); p.childrenWish = 'yes'; p.childConsent = true; p.wishKnown = true;
      p.inner ??= { trust: 80, strain: 5 }; s.people.push(p); try { enrichPerson(p); } catch (e) {}
      p.sceneFlags ??= {}; p.partnerSince = s.year; p.sharedPlace ??= 'Кафе у дома'; p.role = 'Партнер'; p.alive = true; p.country = s.country; p.age = 31; p.gender = g; p.childrenWish = 'yes';
      return p.id;
    }
    return null;
  };
}
async function page(browser, { country = 'nl', seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27562\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  return { pg, ctx, errors };
}


function setupHelpers() {
  // hero: 'f'|'m', age; partner: null | {g, age, wish, consent, cc}
  window.__pair = (hero, age, partner, cash = 1e9) => {
    s.people = s.people.filter(p => p.role !== 'Партнер');
    s.clock.tasks = s.clock.tasks.filter(t => !['fertility', 'parent27519'].includes(t.kind));
    ensureRelations(); s.familyLife.birth = null; s.flags.childPending = null; s.pending = [];
    s.age = age; s.health = 80; s.cash = cash; s.dead = false; s.gender = hero;
    if (!partner) return null;
    const p = person('Партнер', partner.age, partner.g, s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity();
    p.inner ??= { trust: 80, strain: 5 }; s.people.push(p); try { enrichPerson(p); } catch (e) {}
    p.sceneFlags ??= {}; p.partnerSince = s.year; p.sharedPlace ??= 'Кафе у дома'; p.role = 'Партнер'; p.alive = true;
    p.country = partner.cc || s.country; p.age = partner.age; p.gender = partner.g;
    p.childrenWish = partner.wish ?? 'yes'; p.childConsent = !!partner.consent; p.wishKnown = true;
    return p.id;
  };
  window.__win = (method) => { fertilityMenu(method); const r = { title: __last.title, text: __last.text, opts: __opts() }; __close(); return r; };
}

const find = (r, label) => (r.opts || []).find(o => o.label === label);
const pctNum = t => { const m = /шанс (?:— )?(\d+(?:,\d+)?)%/.exec(t || ''); return m ? Number(m[1].replace(',', '.')) / 100 : NaN; };

(async () => {
  const browser = await chromium.launch();
  try {
    if (process.env.DUMP) {
      const { pg, ctx } = await page(browser, { country: 'au', seed: 5 });
      await pg.evaluate(setupHelpers);
      const out = await pg.evaluate(() => { const o = []; for (const [g, a, w, cash, cc] of [['f', 48, 'yes', 1e9], ['f', 48, 'yes', 100], ['f', 51, 'yes', 1e9], ['f', 56, 'yes', 1e9], ['f', 35, 'later', 1e9], ['f', 35, 'yes', 1e9]]) { __pair(g, a, { g: 'm', age: 50, wish: w }, cash); o.push(__win('ivf')); o.push(__win('natural')); eggMenu27562(); o.push({ title: __last.title, text: __last.text, opts: __opts() }); __close(); } return o; });
      console.log(JSON.stringify(out, null, 1)); await ctx.close(); return;
    }
    // ---------- Сценарий владелицы: Австралия, 48 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'au', seed: 5 });
      await pg.evaluate(setupHelpers);
      let r = await pg.evaluate(() => { __pair('f', 48, { g: 'm', age: 50, wish: 'yes' }); return __win('ivf'); });
      let o = find(r, 'Оплатить цикл ЭКО');
      check(r.title === 'Цикл ЭКО', 'au 48: окно «Цикл ЭКО»', r.title);
      check(o && !o.disabled, 'au 48: «Оплатить цикл ЭКО» доступна', o);
      for (const x of r.opts) if (x.disabled) check(x.why.length > 5, 'au 48 ЭКО: серая «' + x.label + '» с причиной', x);
      const own = pctNum(o?.hint);
      check(own > 0 && own <= .04, 'au 48: шанс своими клетками малый (≤ 4%)', o?.hint);
      check(/шанс — \d/.test(r.text) && !/шанс — 19%/.test(r.text), 'au 48: в тексте честный шанс, не 19%', r.text);
      const egg = find(r, 'ЭКО с донорской яйцеклеткой');
      check(egg && !egg.disabled && pctNum(egg.hint) >= .3, 'au 48: «ЭКО с донорской яйцеклеткой» доступна, шанс ≥ 30%', egg);
      check(/донорской яйцеклеткой/.test(r.text), 'au 48: в тексте — путь с донорской яйцеклеткой', r.text);
      // Цена и шанс на кнопке = задача и списание.
      const pay = await pg.evaluate(() => { const c0 = s.cash; window.__last = null; fertilityMenu('ivf'); const o = __last.opts.find(o => o.label === 'Оплатить цикл ЭКО'); const pr = conceptionChance('ivf', currentPartner()); o.fn(); __close(); const t = s.clock.tasks.find(t => t.kind === 'fertility'); return { paid: c0 - s.cash, cost: c().cost * .12, task: t && t.probability, pr }; });
      check(pay.task != null && Math.abs(pay.task - pay.pr) < 1e-9 && Math.abs(pay.paid - pay.cost) < 1e-6, 'au 48: оплачено = цене, шанс задачи = шансу окна', pay);
      check(Math.abs(pay.task - own) < .006, 'au 48: шанс на кнопке ≈ задаче', { hint: own, task: pay.task });
      // Попытка зачатия.
      r = await pg.evaluate(() => { __pair('f', 48, { g: 'm', age: 50, wish: 'yes' }); return __win('natural'); });
      o = find(r, 'Попробовать в этом месяце');
      check(o && !o.disabled && pctNum(o.hint) > 0 && pctNum(o.hint) < .02, 'au 48: «Попробовать в этом месяце» доступна, шанс < 2%', o);
      check(find(r, 'ЭКО с донорской яйцеклеткой') && !find(r, 'ЭКО с донорской яйцеклеткой').disabled, 'au 48: в окне зачатия — донорская яйцеклетка', r.opts);
      // Окно донорской яйцеклетки и задача.
      r = await pg.evaluate(() => { __pair('f', 48, { g: 'm', age: 50, wish: 'yes' }); eggMenu27562(); return { title: __last.title, text: __last.text, opts: __opts(), dom: $('#modal').textContent }; }).catch(e => ({ err: String(e) }));
      const start = find(r, 'Начать цикл · в Австралии');
      check(start && !start.disabled, 'au 48: «Начать цикл · в Австралии» доступна', r);
      check(r.opts && r.opts.some(x => /^Эмбрионов при переносе: /.test(x.label)), 'au 48: выбор числа эмбрионов', r.opts);
      check(/Цена/.test(r.dom || '') && /Шанс/.test(r.dom || '') && /Двойня, тройня/.test(r.dom || '') && /Начать цикл · в Австралии/.test(r.dom || ''), 'au 48: окно донорской яйцеклетки — карточка 273 (цена, шанс, двойня)', (r.dom || '').slice(0, 600));
      const eg = await pg.evaluate(() => { const c0 = s.cash, o = __last.opts.find(o => o.label === 'Начать цикл · в Австралии'); const q = eggQuote27562('au'); o.fn(); __close(); const t = s.clock.tasks.find(t => t.kind === 'fertility'); return { paid: c0 - s.cash, cost: q.cost, chance: q.chance, task: t && { p: t.probability, egg: t.egg27562, k: t.embryos287, method: t.method } }; }).catch(e => ({ err: String(e) }));
      check(eg.task && eg.task.egg && eg.task.method === 'ivf' && Math.abs(eg.paid - eg.cost) < 1e-6 && Math.abs(eg.task.p - eg.chance) < 1e-9, 'au 48: донорская яйцеклетка — задача, списание = цене', eg);
      check(eg.task && Math.abs(eg.task.p - pctNum(start?.hint)) < .006, 'au 48: шанс на кнопке = задаче', { hint: start?.hint, eg });
      // Итог: беременность (шанс 1 на этот прогон), отметка.
      const fin = await pg.evaluate(() => { const t = s.clock.tasks.find(t => t.kind === 'fertility'); if (!t) return { none: true }; t.probability = 1; __adv(4); return { birth: !!s.familyLife.birth, egg: s.familyLife.birth?.egg27562, stop: s.log.slice(0, 20).some(e => e.title === 'Попытка остановлена') }; });
      check(fin.birth && fin.egg === 'au' && !fin.stop, 'au 48: после цикла — беременность с отметкой egg27562', fin);
      check(!errors.length, 'au: без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- Причины серой кнопки ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'au', seed: 9 });
      await pg.evaluate(setupHelpers);
      const why = async (setup, method = 'ivf') => pg.evaluate(([src, m]) => { (0, eval)('(' + src + ')')(); const r = __win(m); const l = m === 'natural' ? 'Попробовать в этом месяце' : 'Оплатить цикл ЭКО'; return { o: r.opts.find(o => o.label === l), opts: r.opts, text: r.text }; }, [setup.toString(), method]);
      const CASES = [
        ['51 год', () => __pair('f', 51, { g: 'm', age: 50 }), /^После 50 лет — только с донорскими клетками$/],
        ['51 год, зачатие', () => __pair('f', 51, { g: 'm', age: 50 }), /^После 50 лет — только с донорскими клетками$/, 'natural'],
        ['мужчина без партнёрши', () => __pair('m', 40, null), /^Нужна партнёрша/],
        ['зачатие без пары', () => __pair('f', 30, null), /^Для зачатия нужна пара$/, 'natural'],
        ['до 18', () => __pair('f', 17, { g: 'm', age: 18 }), /^С 18 лет$/],
        ['партнёр в другой стране', () => __pair('f', 35, { g: 'm', age: 36, cc: 'nl' }), / сейчас живёт в другой стране$/],
        ['не хочет детей', () => __pair('f', 35, { g: 'm', age: 36, wish: 'no' }), / не хочет детей$/],
        ['пока не готов', () => __pair('f', 35, { g: 'm', age: 36, wish: 'later' }), / пока не готов к ребёнку/],
        ['уже столько детей', () => { __pair('f', 35, { g: 'm', age: 36, wish: 'yes' }); window.__kids = window.__kids || kidsOf27547; window.kidsOf27547 = () => [1, 2, 3, 4, 5]; }, / не хочет больше детей$/],
        ['уже ждёте', () => { if (window.__kids) window.kidsOf27547 = window.__kids; __pair('f', 35, { g: 'm', age: 36 }); s.familyLife.birth = { parentId: currentPartner().id, method: 'birth', due: s.clock.ticks + 5 }; }, /^Вы уже ждёте ребёнка$/],
        ['попытка идёт', () => { __pair('f', 35, { g: 'm', age: 36 }); s.clock.tasks.push({ id: 'fertility-x', kind: 'fertility', method: 'natural', parentId: currentPartner().id, probability: .1, country: s.country, duration: 1, progress: 0, hours: 1 }); }, /^Попытка уже идёт$/],
        ['денег мало', () => __pair('f', 35, { g: 'm', age: 36 }, 100), /^Не хватает денег: нужно .+, на счёте /]
      ];
      for (const [name, setup, re, method] of CASES) {
        const r = await why(setup, method);
        check(r.o && r.o.disabled && re.test(r.o.why), 'причина: ' + name, r.o || r.opts);
        for (const x of r.opts) if (x.disabled) check(x.why.length > 5, name + ': серая «' + x.label + '» с причиной', x);
        if (name === 'денег мало') check(r.opts.some(x => x.label === 'Финансы' && !x.disabled), 'денег мало: кнопка «Финансы»', r.opts);
        if (name === '51 год') {
          check(!r.opts.some(x => /^Эмбрионов при переносе/.test(x.label)), '51 год: без выбора эмбрионов своими клетками', r.opts);
          const e = r.opts.find(x => x.label === 'ЭКО с донорской яйцеклеткой');
          check(e && !e.disabled && /в США/.test(e.hint), '51 год в Австралии: донорская яйцеклетка — в США (дома клиники до 50)', e);
        }
      }
      // Пока не готов, но согласие дано — доступно, и цикл не останавливается.
      const later = await pg.evaluate(() => { if (window.__kids) window.kidsOf27547 = window.__kids; __pair('f', 35, { g: 'm', age: 36, wish: 'later', consent: true }); const r = __win('ivf'); const o = r.opts.find(o => o.label === 'Оплатить цикл ЭКО'); fertilityMenu('ivf'); const b = __last.opts.find(o => o.label === 'Оплатить цикл ЭКО'); if (!b.disabled) b.fn(); __close(); const t = s.clock.tasks.find(t => t.kind === 'fertility'); if (t) t.probability = 1; __adv(4); return { o, task: !!t, birth: !!s.familyLife.birth, stop: s.log.slice(0, 30).some(e => e.title === 'Попытка остановлена') }; });
      check(later.o && !later.o.disabled, '«пока не готов» с данным согласием: кнопка доступна', later.o);
      check(later.task && later.birth && !later.stop, '«пока не готов» с данным согласием: цикл не остановлен', later);
      // Уже оплаченная попытка: «не хочет больше детей» её не останавливает (как прежде), начать новую — нельзя.
      const ongo = await pg.evaluate(() => { if (window.__kids) window.kidsOf27547 = window.__kids; __pair('f', 35, { g: 'm', age: 36, wish: 'yes' }); fertilityMenu('ivf'); __last.opts.find(o => o.label === 'Оплатить цикл ЭКО').fn(); __close(); const t = s.clock.tasks.find(t => t.kind === 'fertility'); if (t) t.probability = 1; window.kidsOf27547 = () => [1, 2, 3, 4, 5]; __adv(4); window.kidsOf27547 = window.__kids; return { task: !!t, birth: !!s.familyLife.birth, stop: s.log.slice(0, 30).some(e => e.title === 'Попытка остановлена') }; });
      check(ongo.task && ongo.birth && !ongo.stop, 'оплаченная попытка: «не хочет больше детей» итог не останавливает', ongo);
      // «Стать родителем»: тот же текст причины.
      const rep = await pg.evaluate(() => { __pair('f', 35, { g: 'm', age: 36, wish: 'no' }); reproductionMenu65(); const t = __last.text; __close(); return t; });
      check(/ не хочет детей\./.test(rep) && !/пока не готов к ребёнку/.test(rep), '«Стать родителем»: причина та же, что у кнопки', rep);
      // 50+: путь зачатия в «Стать родителем» — серый с причиной.
      const p50 = await pg.evaluate(() => { __pair('f', 52, { g: 'm', age: 50 }); reproductionMenu65(); const r = __opts(); __close(); return r; });
      const nat = p50.find(o => o.label === 'Зачатие с партнёром');
      check(nat && nat.disabled && /^После 50 лет/.test(nat.why), '«Стать родителем» 52: «Зачатие с партнёром» серая с причиной', nat);
      // 56 — донорская яйцеклетка закрыта везде.
      const r56 = await pg.evaluate(() => { __pair('f', 56, { g: 'm', age: 50 }); return __win('ivf'); });
      const e56 = find(r56, 'ЭКО с донорской яйцеклеткой');
      check(e56 && e56.disabled && /клиники берут до 50 лет/.test(e56.why) && /до 55/.test(e56.why), '56 лет: донорская яйцеклетка серая с пределом клиник', e56);
      // Мужчина-герой, партнёрша 47 — вынашивает она.
      const rm = await pg.evaluate(() => { __pair('m', 45, { g: 'f', age: 47 }); return __win('ivf'); });
      check(find(rm, 'Оплатить цикл ЭКО') && !find(rm, 'Оплатить цикл ЭКО').disabled && find(rm, 'ЭКО с донорской яйцеклеткой') && !find(rm, 'ЭКО с донорской яйцеклеткой').disabled, 'герой-мужчина, партнёрше 47: своё и донорское доступны', rm.opts);
      // Шанс по возрасту: спад после 43, до 43 — как было.
      const ch = await pg.evaluate(() => { const out = {}; for (const a of [30, 38, 42, 43, 45, 48, 49, 50]) { __pair('f', a, { g: 'm', age: 50 }); out[a] = [conceptionChance('natural', currentPartner()), twinsBase287.conceptionChance('ivf', currentPartner())]; } return out; });
      check(ch[30][1] > .4 && ch[38][1] > .25 && ch[42][1] > .1, 'шанс до 43 — прежний', ch);
      check(ch[43][1] > ch[45][1] && ch[45][1] > ch[48][1] && ch[48][1] > ch[49][1] && ch[49][1] > 0 && ch[50][1] === 0 && ch[50][0] === 0, 'шанс ЭКО падает 43 → 49, в 50 — ноль', ch);
      check(ch[45][0] <= .02 && ch[48][1] <= .03, 'зачатие в 45 ≤ 2%, ЭКО в 48 ≤ 3%', ch);
      check(!errors.length, 'причины: без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- Донорская яйцеклетка: закон стран ----------
    for (const [cc, age, re] of [['de', 47, /в Испании|в США/], ['tr', 47, null], ['fr', 47, /в Испании|в США/], ['us', 54, /^(?!.*в Испании)/]]) {
      const { pg, ctx, errors } = await page(browser, { country: cc, seed: 3 });
      await pg.evaluate(setupHelpers);
      const r = await pg.evaluate(a => { __pair('f', a, { g: 'm', age: 50 }); return __win('ivf'); }, age);
      const e = find(r, 'ЭКО с донорской яйцеклеткой');
      if (re) check(e && !e.disabled && re.test(e.hint), cc + ' ' + age + ': донорская яйцеклетка доступна (' + re + ')', e);
      else check(e && e.disabled && /запрещены, в том числе за границей/.test(e.why), cc + ' ' + age + ': донорская яйцеклетка серая — запрещено и за границей', e);
      check(!errors.length, cc + ': без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
