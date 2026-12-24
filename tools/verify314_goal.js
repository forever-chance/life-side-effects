// Проверки сборки 314 «Своя цель: накопить сумму» (goals314.js, тексты goals314-data.js; цели — goals296.js).
// Без сервера:  node tools/verify314_goal.js      BASE=1 — без goals314*.js (видно, что проверки ловят старое поведение)
//   INF=off — без индекса цен 294 (сумма цели не растёт); без INF — с индексом.
// 0. Подключение: goals314-data.js и goals314.js — после reviews313.js, перед forks306.js; в офлайн-списке, кэш поднят, text_audit видит данные.
// 1. Окно «Цели»: кнопка «Поставить свою цель · Накопить сумму» → суммы (запас на 3 / 6 / 12 месяцев, первый взнос за жильё,
//    машина) → сроки (1, 2, 3, 5 лет) → цель вида 'save'; числа жилья и машины есть во всех 25 странах.
// 2. Цель ничего не списывает и не откладывает; отрисовка (профиль, «Финансы», окна) ничего не пишет в s; случайные числа не тратятся.
// 3. Прогресс «Накоплено N из M» — в окне «Цели», профиле и строкой «Цель · …» в «Финансах».
// 4. Достигнута — деньги на счёте не меньше суммы в ценах сегодняшнего дня (рост цен поднимает сумму): запись «Цель достигнута · …»,
//    настроение +8; срок вышел — «Цель не сбылась · …», −3 один раз; жильё и машина при переезде в другую страну — «стала невозможной».
// 5. Серые кнопки с причиной: сумма уже есть, такая цель уже есть, три цели, до 18 лет.
// 6. «Как отложить»: «Экономить максимально», «Образ жизни · Скромно», «Финансы».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="goals314(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 314 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(strip(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es', age = '30') {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 1;
    pulse = function () {};
    window.__labels = () => [...document.querySelectorAll('#modal button')].map(b => (b.firstChild?.textContent || '').trim()).filter(Boolean);
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((b.firstChild?.textContent || '').trim()));
    window.__click = re => { const b = window.__btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без goals314*.js' : 'код: goals314*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('goals314-data.js'), g = order.indexOf('goals314.js'), f = order.indexOf('forks306.js');
    check(BASE || d > order.indexOf('reviews313.js') && d > order.indexOf('elder311.js') && g === d + 1 && f > g && require('./order_check').tail(order, g, f) /* 275.75: общая проверка порядка */ /* 312: между ними biz312*.js */, '0. goals314-data.js, goals314.js — после reviews313.js, перед forks306.js (между ними — только biz312*.js)', order.slice(Math.max(0, d - 2), f + 1));
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(BASE || assets.includes('goals314.js') && assets.includes('goals314-data.js') && /life-offline-31[4-9]/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файлы в списке, кэш поднят');
    check(BASE || /'goals314-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit видит данные (LIVE_DATA)');
  }

  // ---------- 1. Страны: числа жилья и машины ----------
  {
    const { pg, ctx, errors } = await page(browser);
    const cov = await ev(pg, () => {
      const bad = [];
      for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) {
        const city = cities[cc][0];
        const q = housingQuote97(cc, city, 'suburb', 52, .5);
        if (!q || !(q.purchase > 0)) bad.push(cc + ':жильё');
        for (const role of [1, 2]) {
          const m = vehicleCatalog56.find(m => m.kind === 'car' && m.roles?.[cc] === role);
          if (!m || !(carNewPrice2759(m, cc) > 0)) bad.push(cc + ':машина' + role);
        }
      }
      return { n: (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.length, bad };
    });
    check(cov.n === require('./lib/countries').ALL.length /* 360: и kz */ && !cov.bad?.length, '1. жильё и машины (роли 1, 2) считаются во всех 25 странах', cov);
    await ctx.close();
  }

  // ---------- 2. Поток: окно «Цели» → сумма → срок ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    const a = await ev(pg, () => {
      const out = {};
      s.cash = 2000; try { financeBuild2734({}); lines27514(); } catch (e) {} const r = __rand();
      const before = SNAP();
      goalsMenu296();
      out.labels = __labels();
      out.hasOpen = !!__btn(/^Поставить свою цель · Накопить сумму/);
      out.pure = SNAP() === before;
      closeModal();
      // сумма
      saveMenu314?.();
      out.amtLabels = __labels();
      out.opts = typeof options314 === 'function' ? options314().filter(o => !['uni', 'care', 'wed', 'biz'].includes(o.what) /* 455: свои цели со своими причинами — проверяет verify455 */).map(o => ({ w: o.what, a: o.amt, why: o.why })) : null;
      out.pure2 = SNAP() === before;
      __click(/^Запас на 6 месяцев/);
      out.termLabels = __labels();
      out.termPure = !(s.goals296?.list?.length) && s.cash === 2000; // клик по варианту сам отрисовывает экран (романтика и т. п. заводят свои заготовки) — цель и деньги не тронуты
      const cash0 = s.cash, t0 = s.clock.ticks;
      out.picked = __click(/^За 2 года/);
      const g = (s.goals296?.list || []).find(x => x.kind === 'save');
      out.goal = g ? { key: g.key, until: g.until - t0, status: g.status, amt: g.ctx.amt, what: g.ctx.what, name: g.ctx.name } : null;
      out.cash = s.cash - cash0;
      out.rand = r();
      return out;
    });
    check(!BASE && a.hasOpen && a.pure, '1. в окне «Цели» — кнопка «Поставить свою цель · Накопить сумму»; окно ничего не пишет в s', { l: a.labels, p: a.pure });
    check(!BASE && a.opts?.length === 5 && a.opts[0].w === 'm3' && a.opts[0].a > 0 && a.opts[0].a < a.opts[1].a && a.opts[1].a < a.opts[2].a && a.opts[3].w === 'home' && a.opts[3].a > 0 && a.opts[4].w === 'car' && a.opts[4].a > 0,
      '1. пять сумм: запас на 3 / 6 / 12 месяцев, первый взнос за жильё, машина — все больше нуля', a.opts);
    check(!BASE && /Запас на 3 месяца/.test(a.amtLabels?.join('|')) && /Запас на год/.test(a.amtLabels?.join('|')) && /Первый взнос за жильё/.test(a.amtLabels?.join('|')) && /Новая машина/.test(a.amtLabels?.join('|')) && a.pure2, '1. окно сумм: подписи; чтение ничего не пишет', a.amtLabels);
    check(!BASE && ['За 1 год', 'За 2 года', 'За 3 года', 'За 5 лет'].every(x => a.termLabels?.includes(x)) && a.termPure, '1. окно сроков: 1, 2, 3, 5 лет', { l: a.termLabels, p: a.termPure });
    check(!BASE && a.picked && a.goal && a.goal.key === 'save:m6' && a.goal.until === 24 && a.goal.status === 'active' && a.goal.name === 'Запас на 6 месяцев', '1. цель поставлена: save:m6, срок 24 мес.', a);
    check(!BASE && a.cash === 0 && a.rand === 0, '2. цель ничего не списывает и не откладывает; случайные числа не тратятся', { cash: a.cash, rand: a.rand });
    check(!errors.length, '1–2. ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 3. Прогресс: окно, профиль, «Финансы» ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    const b = await ev(pg, () => {
      const out = {};
      s.cash = 3000;
      const o = options314().find(x => x.what === 'm6');
      setSave314(o, 36); if ($('#modal').open) closeModal();
      const g = active296().find(x => x.kind === 'save');
      s.cash = Math.round(o.amt / 4);
      try { financeBuild2734({}); } catch (e) {}
      const before = SNAP();
      out.word = word296('save', g.ctx, 'goal');
      out.prog = typeof progress314 === 'function' ? progress314(g) : '';
      out.profile = profile05().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      const card = financeBuild2734({});
      out.row = card.rows.find(r => /^Цель · /.test(r.label)) || null;
      out.rowsOrder = card.rows.map(r => r.label);
      goalsMenu296(); out.menuText = ($('#modal').textContent || '').replace(/\s+/g, ' '); closeModal();
      out.pure = SNAP() === before;
      out.pct = pct314(g); out.amt = o.amt;
      return out;
    });
    check(!BASE && /^Накоплено .+ из .+$/.test(b.word) && b.word === b.prog, '3. «Накоплено N из M» — подпись цели', b.word);
    check(!BASE && /Запас на 6 месяцев/.test(b.profile) && /Накоплено/.test(b.profile), '3. профиль, блок «Цели»: название и «Накоплено …»', String(b.profile || b.error).slice(0, 300));
    check(!BASE && b.row && b.row.label === 'Цель · Запас на 6 месяцев' && /из/.test(b.row.value) && /^\d+% · до конца/.test(b.row.note) && (b.rowsOrder || []).indexOf(b.row.label) === (b.rowsOrder || []).indexOf('Остаётся') + 1, '3. «Финансы»: строка «Цель · …» после «Остаётся»', b.row);
    check(!BASE && /Накоплено/.test(b.menuText) && b.pct >= 20 && b.pct <= 30, '3. окно «Цели»: прогресс, около 25%', { t: String(b.menuText).slice(0, 200), p: b.pct });
    check(!BASE && b.pure, '3. отрисовка (профиль, «Финансы», окно) ничего не пишет в s');
    check(!errors.length, '3. ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 4. Исходы ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    const c = await ev(pg, () => {
      const out = {};
      s.cash = 500; s.mood = 50; const r = __rand();
      const o = options314().find(x => x.what === 'm3');
      setSave314(o, 12); if ($('#modal').open) closeModal();
      const g = active296().find(x => x.kind === 'save');
      // рост цен: через 6 лет нужная сумма = amt × индекс / индекс тогда
      const y0 = s.year, p0 = g.ctx.p0;
      s.year = y0 + 6;
      const n6 = need314(g).need, expect = g.ctx.amt * (typeof idx294 === 'function' ? idx294(s.country, g.ctx.ik) / p0 : 1);
      out.inflOk = Math.abs(n6 - expect) < 1; out.inflUp = n6 >= g.ctx.amt - 1e-6; out.inflRatio = n6 / g.ctx.amt;
      // денег ровно «тогда-сумма», а нужна «сейчас-сумма»: не сбылось, если цены выросли
      s.cash = g.ctx.amt; goalsMonth296();
      out.stillActive = active296().some(x => x.id === g.id);
      s.cash = Math.ceil(n6) + 1; s.clock.ticks++; s.goals296.mt = null; goalsMonth296();
      out.done = s.goals296.closed[0]?.status; out.mood = s.mood;
      out.rec = s.log.find(x => x.title === 'Цель достигнута · Запас на 3 месяца');
      out.cls = recordClass277('Цель достигнута · Запас на 3 месяца', 'Цели', false, [], null);
      s.year = y0;
      // срок вышел
      s.cash = 2000; s.mood = 50;
      const o2 = options314().find(x => x.what === 'm12'); setSave314(o2, 12); if ($('#modal').open) closeModal();
      const g2 = active296().find(x => x.kind === 'save'), t1 = g2.until;
      s.clock.ticks = t1; s.goals296.mt = null; goalsMonth296();
      out.fail = s.goals296.closed[0]?.status; out.moodFail = s.mood;
      out.recFail = s.log.find(x => x.title === 'Цель не сбылась · Запас на год')?.text || '';
      s.clock.ticks++; goalsMonth296(); out.moodAfter = s.mood;
      // жильё: переезд в другую страну — цель стала невозможной
      s.cash = 100; s.mood = 50;
      const o3 = options314().find(x => x.what === 'home'); setSave314(o3, 36); if ($('#modal').open) closeModal();
      const g3 = active296().find(x => x.kind === 'save'); out.homeAmt = g3.ctx.amt;
      s.country = 'fr'; s.clock.ticks++; s.goals296.mt = null; goalsMonth296();
      out.gone = s.goals296.closed[0]?.how; out.moodGone = s.mood;
      out.recGone = s.log.find(x => x.title === 'Цель не сбылась · Первый взнос за жильё')?.text || '';
      s.country = 'es';
      // запас при переезде — по курсу, не «невозможно»
      s.cash = 100;
      const o4 = options314().find(x => x.what === 'm6'); setSave314(o4, 24); if ($('#modal').open) closeModal();
      const g4 = active296().find(x => x.kind === 'save'); const n0 = need314(g4);
      g4.ctx.cc = 'br'; const nb = need314(g4);
      out.reserveGone = nb.gone; out.reserveConv = nb.need > 0 && nb.need !== n0.need;
      out.rand = r();
      return out;
    });
    check(!BASE && c.inflOk && c.inflUp, '4. нужная сумма растёт с индексом цен: amt × индекс сейчас / индекс тогда' + (process.env.INF === 'off' ? ' (INF=off — не растёт)' : ''), c);
    if (process.env.INF !== 'off') check(!BASE && c.inflRatio > 1.02 && c.stillActive, '4. через 6 лет цены выше: прежней суммы не хватает — цель идёт дальше', { r: c.inflRatio, a: c.stillActive });
    else check(!BASE && Math.abs(c.inflRatio - 1) < 1e-9, '4. INF=off: сумма не меняется');
    check(!BASE && c.done === 'done' && c.mood === 58 && c.rec && c.cls === 'important', '4. достигнута — «Цель достигнута · Запас на 3 месяца» (важное), настроение +8', c);
    check(!BASE && c.fail === 'failed' && c.moodFail === 47 && c.recFail && c.moodAfter === 47, '4. срок вышел — «Цель не сбылась · Запас на год», −3 один раз', c);
    check(!BASE && c.gone === 'gone' && c.moodGone === 47 && /другой стране/.test(c.recGone), '4. взнос за жильё и переезд в другую страну — цель стала невозможной', c);
    check(!BASE && c.reserveGone === false && c.reserveConv, '4. запас при переезде пересчитывается по курсу', c);
    check(!BASE && c.rand === 0, '4. случайные числа игры не тратятся', c.rand);
    check(!errors.length, '4. ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 5. Серые кнопки ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    const d = await ev(pg, () => {
      const out = {};
      s.cash = 1e9;
      out.have = options314().filter(o => !['uni', 'care', 'wed', 'biz'].includes(o.what) /* 455 */).every(o => /уже есть/.test(o.why));
      s.cash = 1000;
      const o = options314().find(x => x.what === 'm3');
      setSave314(o, 12); if ($('#modal').open) closeModal();
      out.dup = options314().find(x => x.what === 'm3').why;
      setSave314(options314().find(x => x.what === 'm6'), 12); if ($('#modal').open) closeModal();
      setSave314(options314().find(x => x.what === 'm12'), 12); if ($('#modal').open) closeModal();
      out.n = active296().length;
      goalsMenu296();
      const b = __btn(/^Поставить свою цель · Накопить сумму/);
      out.fullDisabled = !!b?.disabled; out.fullHint = b?.querySelector?.('small,.hint,span')?.textContent || b?.textContent || '';
      closeModal();
      out.fourth = setSave314(options314().find(x => x.what === 'home'), 12);
      out.n2 = active296().length;
      return out;
    });
    check(!BASE && d.have, '5. сумма, которая уже есть на счёте, — серая «Эта сумма у вас уже есть»');
    check(!BASE && d.dup === 'Такая цель уже есть', '5. такая цель уже есть — серая', d.dup);
    check(!BASE && d.n === 3 && d.fullDisabled && /Уже 3 цели/.test(d.fullHint) && d.fourth === false && d.n2 === 3, '5. четвёртая цель — серая «Уже 3 цели …»', d);
    await ctx.close();
    const y = await page(browser);
    await born(y.pg, 'es', '0');
    const e = await ev(y.pg, () => { goalsMenu296(); const b = __btn(/^Поставить свою цель · Накопить сумму/); const r = { dis: !!b?.disabled }; closeModal(); r.set = typeof options314 === 'function' ? setSave314({ what: 'm3', name: 'x', amt: 999999, ik: 'p' }, 12) : null; return r; });
    check(!BASE && e.dis && e.set === false, '5. до 18 лет — серая «Пока рано», цель не ставится', e);
    await y.ctx.close();
  }

  // ---------- 6. Как отложить ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    const f = await ev(pg, () => {
      const out = {};
      s.cash = 3000;
      setSave314(options314().find(x => x.what === 'm6'), 24); if ($('#modal').open) closeModal();
      goalsMenu296();
      out.mainStep = __labels().includes('Как отложить деньги');
      __click(/^Как отложить деньги/);
      out.labels = __labels();
      const cash0 = s.cash;
      out.frugal = __click(/^Экономить максимально/);
      out.strategy = s.finance40?.strategy;
      __click(/^Образ жизни · Скромно/);
      out.level = lifestyleLevel282();
      out.cash = s.cash - cash0;
      out.fin = !!__btn(/^Финансы$/);
      return out;
    });
    check(!BASE && f.mainStep && ['Экономить максимально', 'Образ жизни · Скромно', 'Финансы'].every(x => f.labels?.some(l => l.startsWith(x))), '6. шаг цели — «Как отложить деньги»: экономить, скромный образ жизни, «Финансы»', f);
    check(!BASE && f.strategy === 'frugal' && f.level === 'modest' && f.cash === 0, '6. кнопки включают режим и образ жизни, денег не трогают', f);
    check(!errors.length, '6. ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 7. Продолжение жизни: цели не переносятся ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    const g = await ev(pg, () => {
      const out = {};
      s.cash = 1000; setSave314(options314().find(x => x.what === 'm3'), 12); if ($('#modal').open) closeModal();
      const b = person('Брат', 28, undefined, s.country); b.city18 = residenceCity(); s.people.push(b); try { enrichPerson(b); } catch (e) {} b.role = 'Брат'; b.bond = 70;
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {} save();
      out.cont = continueAs274(b.id); if ($('#modal').open) closeModal();
      out.after = s.goals296 ? (s.goals296.list || []).length : 0;
      return out;
    });
    check(!BASE && g.cont && g.after === 0, '7. продолжение жизни целей не несёт', g);
    check(!errors.length, '7. ошибок нет', errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без goals314*.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
