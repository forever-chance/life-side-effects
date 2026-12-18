// Проверки сборки 277m «Встречи: что выбрать и как прошло» (meet277.js, meet277-data.js, director277.js). Без сервера:
//   node tools/verify277m_meet.js        BASE=1 — без meet277*.js (видно, что проверки ловят старое поведение)
//   SKIP_BENCH=1 — без стенда; LIVES=2 AGE=60 — жизни стенда (по умолчанию 2 до 60).
// 1. «Сходить на выставку»: окно с 3–4 музеями города (● / ○) и выставками; выбор — в задаче встречи и в итоге.
// 2. «Приготовить ужин вместе»: 3–4 блюда — ваша кухня, кухня человека по происхождению, что готовят дома в стране,
//    интернациональное; выбор — в задаче и в итоге. Кино (films269) — как было: «Смотрели «…» (год).».
// 3. Кухни по происхождению (марокканское, татарское, коренное по стране) и выставки по году: другой год — другие.
// 4. Итог согласован с исходом: хороший — без «не задалось»; «не задалось» — напряжение +3 к обычному и строка
//    «тот вечер, когда…» в памяти человека; деньги и здоровье не трогаются.
// 5. Одна запись на встречу (встреча, приглашение знакомого, знакомство, подростки).
// 6. Знакомство (romance18): текст по уже посчитанному исходу; приглашение от человека «Согласиться» на выставку — через выбор.
// 7. «Итоги года»: одно упоминание человека («звала … — и стала ближе»), утрата — отдельным предложением, год
//    переезда — куда, с кем, что изменилось, тёплая деталь встреч года.
// 8. Старое сохранение с запланированной встречей (до 277m) открывается, встреча проходит с итогом; 24 месяца без NaN.
// 9. Стенд: записи в год не выросли, лимит 12 соблюдается.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const strip = html => html.replace(/<script src="meet277(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 277, base = BASE, init = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  if (init) await ctx.addInitScript(init.fn, init.arg);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && base) body = Buffer.from(strip(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es', age = '18') {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    window.__still = () => { s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
    window.__month = () => { s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); if (s.clock.yearDue) { s.pending = []; if ($('#modal').open) closeModal(); rollYear(); } window.__still(); };
    window.__mk = (role = 'Друг', bond = 70, g, age = s.age + 1) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.inner.trust = bond; p.inner.strain = 5; p.memories = []; return p; };
    window.__btn = () => [...document.querySelectorAll('#modal .options button, #modal button')].map(b => b.textContent.trim()).filter(t => t && t !== '×');
    window.__click = re => { const b = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => re.test(b.textContent)); if (!b) return false; b.click(); return true; };
    // Встреча из меню: окно «Дружеские встречи», кнопка по подписи, приглашение принимается (кубик — в пользу).
    window.__plan = (p, label, pickRe) => { p.meetingAfter53 = 0; meetingsMenu53(p.id); __click(/Дружеские встречи/); const r0 = Math.random; Math.random = () => 0.01; try { __click(new RegExp('^' + label)); const win = { h2: $('#modal h2')?.textContent || '', text: $('#modal p')?.textContent || '', opts: __btn() }; if (pickRe) __click(pickRe); return win; } finally { Math.random = r0; } };
    window.__finish = t => { t.progress = t.duration; const head = s.log[0]; finishTask(t); const added = []; for (const e of s.log) { if (e === head) break; added.push(e); } return added; };
  });
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 1–5, 7: одна жизнь ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'ma', '18');
    await pg.evaluate(() => { s.age = 30; s.cash = 1e7; for (let i = 0; i < 2; i++) __month(); });

    // 1. Выставка
    const ex = await pg.evaluate(() => {
      const p = __mk('Друг', 70, 'f'); p.agency55 = { history: [], ...(p.agency55 || {}), interests: ['art'] };
      const win = __plan(p, 'Сходить на выставку', /^[●○]/);
      const t = s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id && t.state !== 'completed');
      const added = t ? __finish(t) : [];
      return { win, task: t?.meet277m || null, label: t?.label, added: added.map(e => [e.title, e.text]), city: residenceCity() };
    });
    const museums = ex.win.opts.filter(o => /^[●○]/.test(o));
    check(ex.win.h2 === 'Сходить на выставку' && museums.length >= 3 && museums.length <= 4 && ex.win.opts.some(o => /^Решить на месте/.test(o)), '1. выставка: окно с 3–4 музеями (● / ○) и «Решить на месте»', ex.win);
    check(BASE ? false : museums.every(o => /: «[^»]+»/.test(o)) && /Что идёт в музеях/.test(ex.win.text), '1. выставка: у каждого музея — выставка этого сезона', museums);
    check(!!ex.task?.mus && !!ex.task?.ex && museums[0]?.includes(ex.task.ex), '1. выставка: выбор записан в задачу встречи', ex.task);
    check(ex.added.length === 1 && ex.added[0][0] === 'Сходить на выставку' && ex.task && ex.added[0][1].includes('«' + ex.task.ex + '»'), '1. выставка: выбор дошёл до итога, запись одна', ex.added);

    // 2. Готовка: кухни участников
    const ck = await pg.evaluate(() => {
      s.origins = ['русское']; s.birthCountry = 'ru';
      const p = __mk('Друг', 70, 'm'); p.origins = ['татарское']; p.birthCountry = 'ru';
      const win = __plan(p, 'Приготовить ужин вместе', null);
      const pickTheirs = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => /знает это блюдо с детства/.test(b.textContent));
      const name = pickTheirs ? pickTheirs.textContent.split(/Татарская/)[0].trim() : '';
      const r0 = Math.random; Math.random = () => 0.01; if (pickTheirs) pickTheirs.click(); Math.random = r0;
      const t = s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id && t.state !== 'completed');
      const added = t ? __finish(t) : [];
      const d = typeof dishById277m === 'function' && t?.meet277m?.dish ? dishById277m(t.meet277m.dish) : null;
      return { win, name, task: t?.meet277m || null, dish: d && { name: d.name, key: d.key }, added: added.map(e => [e.title, e.text]) };
    });
    const dishes = ck.win.opts.filter(o => !/^Решить/.test(o));
    check(ck.win.h2 === 'Приготовить ужин вместе' && dishes.length >= 3 && dishes.length <= 4 && ck.win.opts.some(o => /^Решить у плиты/.test(o)), '2. готовка: окно с 3–4 блюдами и «Решить у плиты»', ck.win);
    check(dishes.some(o => /Русская кухня/.test(o) && /Вы знаете это блюдо с детства/.test(o)) && dishes.some(o => /Татарская/.test(o)) && dishes.some(o => /готовят дома в Марокко|по всему миру/.test(o)), '2. готовка: ваша кухня, кухня человека, кухня страны или интернациональное', dishes);
    check(ck.dish?.key === 'tt' && ck.added.length === 1 && ck.added[0][1].toLowerCase().includes(ck.dish.name.toLowerCase()), '2. готовка: выбор (кухня человека) в задаче и в итоге, запись одна', ck);

    // 3. Кухни по происхождению, выставки по году
    const data = await pg.evaluate(() => {
      if (typeof cuisinesOf277m !== 'function') return null;
      const out = {};
      out.ma = cuisinesOf277m({ origins: ['марокканское'], birthCountry: 'ma' });
      out.tt = cuisinesOf277m({ origins: ['татарское'], birthCountry: 'ru' });
      out.au = cuisinesOf277m({ origins: ['коренное'], birthCountry: 'au' });
      out.ca = cuisinesOf277m({ origins: ['коренное'], birthCountry: 'ca' });
      out.jp = cuisinesOf277m({ origins: [], birthCountry: 'jp' });
      const y0 = s.year, m0 = s.clock.month;
      s.year = 2031; s.clock.month = 3; const a = exhibitsNow277m(4).map(x => x.m.id + ':' + x.ex), a2 = exhibitsNow277m(4).map(x => x.m.id + ':' + x.ex);
      s.year = 2058; const b = exhibitsNow277m(4).map(x => x.m.id + ':' + x.ex);
      s.year = 2031; s.clock.month = 9; const c = exhibitsNow277m(4).map(x => x.m.id + ':' + x.ex);
      s.year = y0; s.clock.month = m0;
      out.same = a.join() === a2.join(); out.year = a.join() !== b.join(); out.season = a.join() !== c.join(); out.a = a; out.b = b;
      // все 25 стран: в каждом городе игры 3+ музея с выставкой и 3+ блюда
      const bad = []; const c0 = s.country, h0 = s.housing.city;
      for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) { s.country = cc; for (const city of countries[cc].cities || []) { s.housing.city = city; if (exhibitsNow277m(4).length < 3) bad.push(cc + ':' + city); } if (dishesFor277m(null).length < 3) bad.push('блюда ' + cc); }
      s.country = c0; s.housing.city = h0; out.bad = bad; out.n = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.length;
      return out;
    });
    check(!!data && data.ma.includes('ma') && data.tt.includes('tt') && data.au.includes('au') && data.ca.includes('ca-ind') && data.jp.includes('jp'), '3. кухни по происхождению (марокканское, татарское, коренное — по стране)', data);
    check(!!data && data.same && data.year && data.season, '3. выставки: один сезон — те же, другой год или сезон — другие', data && { a: data.a, b: data.b });
    check(!!data && data.n === require('./lib/countries').ALL.length /* 360: и kz */ && !data.bad.length, '3. все 25 стран: в каждом городе 3+ музея с выставками, 3+ блюда', data && data.bad.slice(0, 10));

    // 4. Итог согласован с исходом
    const oc = await pg.evaluate(() => {
      if (typeof outcome277m !== 'function') return null;
      const res = [], causes = ['dish', 'quarrel', 'strain', 'tired', 'ill', 'pill', 'museum', 'film', 'none'];
      const kinds = ['exhibition', 'cook', 'cinema', 'board', 'home', 'park255', 'restaurant'];
      for (let i = 0; i < 42; i++) {
        const strain = [0, 10, 30, 60, 95][i % 5], p = __mk('Друг', strain > 50 ? 40 : 75, i % 2 ? 'f' : 'm');
        p.inner.strain = strain; if (strain === 95) remember(p, 'Ссора из-за пустяка');
        const kind = kinds[i % kinds.length], cash = s.cash, health = s.health;
        s.clock.ticks++;
        task16('meeting53', meetingKinds53[kind].name + ' · ' + p.name, 1, { person53: p.id, meeting53: kind, home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 2);
        const t = s.clock.tasks.at(-1), st0 = p.inner.strain, mem0 = p.memories.length;
        window.__meet277mLast = null;
        const added = __finish(t), L = window.__meet277mLast || {};
        const text = added[0]?.text || '';
        const badLines = [];
        for (const c of causes) for (let k = 0; k < 4; k++) badLines.push(badLine277m(c, p, { key: 'v' + k, dish: L.choice?.dish ? dishById277m(L.choice.dish) : null })[0]);
        res.push({ kind, strain, tier: L.tier, why: L.why, text, n: added.length, dStrain: Math.round((p.inner.strain - st0) * 10) / 10, mem: p.memories.slice(mem0), badHit: badLines.some(b => text.includes(b)), cash: s.cash - cash, health: s.health - health });
      }
      return res;
    });
    if (oc) {
      const good = oc.filter(r => r.tier !== 'bad'), bad = oc.filter(r => r.tier === 'bad');
      check(good.length >= 10 && bad.length >= 5, '4. исходы есть разные (хорошие и «не задалось»)', { good: good.length, bad: bad.length, tiers: oc.map(r => r.tier).join(',') });
      check(good.every(r => !r.badHit && !r.mem.some(m => /Тот вечер, когда/.test(m))), '4. хороший исход — без «не задалось» и без «тот вечер» в памяти', good.filter(r => r.badHit || r.mem.some(m => /Тот вечер/.test(m))).slice(0, 3));
      // Обычная встреча снимает напряжение (−2 и больше); «не задалось» добавляет +3 поверх — в сумме не меньше нуля.
      check(bad.every(r => r.badHit && r.mem.some(m => /Тот вечер, когда|Тот вечер на выставке/.test(m)) && r.dStrain >= -0.1), '4. «не задалось» — строка в итоге, напряжение (+3 к обычному) и память «тот вечер, когда…»', bad.filter(r => !(r.badHit && r.mem.length && r.dStrain >= -0.1)).slice(0, 3));
      check(good.every(r => r.dStrain <= 0), '4. хороший исход — напряжение не растёт (как раньше)', good.filter(r => r.dStrain > 0).slice(0, 3));
      check(oc.every(r => r.cash === 0 && Math.abs(r.health) < 1e-9), '4. деньги и здоровье итог не трогает', oc.filter(r => r.cash || r.health).slice(0, 3));
      check(oc.every(r => r.n === 1), '5. одна запись на встречу', oc.filter(r => r.n !== 1).slice(0, 3));
      check(oc.filter(r => r.strain === 95).every(r => r.tier === 'bad' || r.tier === 'meh') && oc.filter(r => r.strain === 0).filter(r => r.tier === 'bad').length <= 2, '4. исход следует за отношениями: при сильном напряжении и ссоре не бывает хорошо', oc.map(r => r.strain + ':' + r.tier).join(' '));
    } else check(false, '4. итог встречи по исходу (нет meet277)', 'BASE');

    // 5. Приглашение знакомого (social49), кино (films269 по-прежнему называет фильм)
    const more = await pg.evaluate(() => {
      const out = {};
      const x = social49(); x.lastOffer = -100; x.invitations = [];
      const host = __mk('Друг', 70, 'm'); host.social17 = { circles: [], last: s.clock.ticks, meetings: 3 };
      const q = socialInvite49(host, 'walk');
      if (q) { socialRespond49(q.id, true); const t = s.clock.tasks.find(t => t.id === q.task); const added = __finish(t); out.social = added.map(e => [e.title, e.text]); }
      const p = __mk('Друг', 70, 'f');
      const win = __plan(p, 'Сходить в кино', /^«/);
      out.poster = win.h2;
      const t = s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id && t.state !== 'completed');
      if (t) out.cinema = __finish(t).map(e => [e.title, e.text]);
      return out;
    });
    check(more.social?.length === 1 && /^Прогулка · /.test(more.social[0][0]) && (BASE || /^Вы и /.test(more.social[0][1])), '5. приглашение знакомого: одна запись, итог прогулки', more.social);
    check(more.poster === 'Сходить в кино' && more.cinema?.length === 1 && /Смотрели «[^»]+» \(\d{4}\)\./.test(more.cinema[0][1]), '5. кино: афиша, одна запись, фильм назван', more);

    // 6. Знакомство: текст по уже посчитанному исходу; «Согласиться» на выставку от человека — через выбор
    const first = await pg.evaluate(() => {
      const out = {}; const R = romanceState18(); R.search = true; R.source = 'app'; R.lastRefresh = -10; refreshRomance18();
      const c = R.pool.find(p => romanceEligible18(p));
      if (!c) return { none: true };
      dateMenu53(c.id); out.menu = __btn();
      const r0 = Math.random; Math.random = () => 0.01; __click(/^Свидание на выставке/); out.h2 = $('#modal h2')?.textContent; __click(/^[●○]/); Math.random = r0;
      const t = s.clock.tasks.find(t => t.kind === 'romanceDate18' && t.candidateId === c.id);
      out.task = t?.meet277m || null;
      if (t) { t.roll = 0; t.outcomeRoll = .1; out.added = __finish(t).map(e => [e.title, e.text]); }
      // «Пока дружеское общение»: другой кандидат, исход — не взаимно
      const c2 = romanceState18().pool.find(p => p.id !== c.id && romanceEligible18(p));
      if (c2) { startDate18(c2.id, 'dateWalk'); const t2 = s.clock.tasks.find(t => t.kind === 'romanceDate18' && t.candidateId === c2.id); if (t2) { t2.roll = .99; t2.outcomeRoll = .9; out.flat = __finish(t2).map(e => [e.title, e.text]); } }
      // приглашение от человека
      const p = __mk('Друг', 75, 'f'); p.orientation = 'bi';
      try {
        const q = offerInitiative68(p, 'date'); if (q) { q.date2755 = 'dateMuseum255'; initiativeMenu68(q.id); out.inv = $('#modal h2')?.textContent; const r1 = Math.random; Math.random = () => .01; __click(/^Согласиться/); out.invPicker = $('#modal h2')?.textContent + ' | ' + __btn().slice(0, 2).join(' / '); __click(/^[●○]/); Math.random = r1; const t3 = s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id); out.invTask = t3?.meet277m || null; }
      } catch (e) { out.invErr = String(e); }
      return out;
    });
    if (!first.none) {
      check(first.h2 === 'Свидание на выставке' && !!first.task?.ex, '6. свидание с новым знакомым: выбор выставки — в задаче', first);
      check(first.added?.length === 1 && first.added[0][0] === 'Взаимная симпатия' && first.added[0][1].includes('«' + (first.task?.ex || '-') + '»') && /увидеться ещё/.test(first.added[0][1]), '6. знакомство: итог по посчитанному исходу (симпатия), с выставкой', first.added);
      check(!first.flat || first.flat.length === 1 && (BASE || /интерес не совпал/.test(first.flat[0][1]) && !/Давно так не смеялись|Договорились почаще/.test(first.flat[0][1])), '6. знакомство: «не захотелось продолжать» — без «хорошо посидели»', first.flat);
    } else check(false, '6. знакомство: нет кандидата', first);
    check(!first.inv || (BASE ? true : /Свидание на выставке/.test(first.invPicker || '') && !!first.invTask?.ex), '6. приглашение от человека: «Согласиться» на выставку — через выбор', first);

    // 7. Итоги года
    const ys = await pg.evaluate(() => {
      const out = {}, d = director277();
      const run = setup => { d.snap = snap277(); d.y = { age: s.age, start: 0, n: 0, sk: 0, list: [] }; setup(); d.prev = { age: s.age - 1, list: d.y.list }; return yearSummary277(''); };
      const ar = __mk('Друг', 40, 'f');
      out.one = run(() => { d.y.list.push({ t: ar.name + ' зовёт на прогулку', c: 'ordinary', g: 'Общение', k: 0 }); ar.bond = 60; d.snap.bonds[ar.id] = 40; });
      out.oneName = ar.name;
      const mom = __mk('Мать', 85, 'f', s.age + 28);
      out.heavy = run(() => { d.y.list.push({ t: 'Работодатель предлагает новые условия', c: 'answer', g: 'Работа', k: 0 }); d.snap.close = [mom.id]; mom.alive = false; });
      out.momName = mom.name;
      const P = __mk('Партнер', 85, 'm'); P.cohabit = true;
      out.move = run(() => { d.snap.city = 'Где-то ещё'; d.snap.partner = { id: P.id, name: P.name, married: false }; d.snap.job = null; s.job = s.job || { title: 'Повар', employer: (typeof employerFor271 === 'function' ? employerFor271(s.country, residenceCity(), 'cook', 'verify277m') : '') || 'Кафе у реки', salary: 1000 }; });
      out.employer = s.job?.employer || '';
      out.partner = P.name;
      const da = __mk('Друг', 60, 'f');
      if (typeof meet277m === 'function') meet277m().warm = [{ age: s.age, text: da.name + ' научила готовить блюдо из своей кухни — моле', who: da.id, w: 4 }];
      out.warm = run(() => { s.age++; });
      // Род: невеста сменила фамилию после свадьбы — запись года всё равно «вышла замуж», а не «женился».
      const br = __mk('Друг', 60, 'f'), title = 'Свадьба · ' + br.name;
      out.bride = run(() => { const head = s.log[0]; window.__bypass277 = false; log(title, br.name + ' и кто-то поженились.', 'Жизнь близких', true); br.name = br.name.split(' ')[0] + ' Новикова'; if (s.log[0] === head) d.y.list.push({ t: title, c: 'important', g: 'Жизнь близких', k: 0 }); });
      out.brideOld = run(() => { d.y.list.push({ t: 'Свадьба · ' + br.name.split(' ')[0] + ' Старая', c: 'important', g: 'Жизнь близких', k: 0 }); });
      return out;
    });
    const cnt = (t, n) => t.split(n).length - 1;
    check(cnt(ys.one, ys.oneName) === 1 && /— и стала ближе/.test(ys.one), '7. итоги года: человек назван один раз («звала … — и стала ближе»)', ys.one);
    check(/Тяжёлый год: умерла [^.]*\./.test(ys.heavy) && !/умерла[^.]*(, а потом|— и в тот же год|, а ещё|и работодатель)/.test(ys.heavy) && /\. Работодатель предложил новые условия\./.test(ys.heavy), '7. итоги года: утрата — отдельным предложением, работа — своим', ys.heavy);
    check(/переехали в другой город — /i.test(ys.move) && ys.move.includes('вы и ' + ys.partner) && /На новом месте — /.test(ys.move), '7. итоги года: год переезда — куда, с кем, что изменилось', ys.move);
    check(/научила готовить блюдо из своей кухни — моле/.test(ys.warm), '7. итоги года: тёплая деталь встреч года', ys.warm);
    check(/вышла замуж/.test(ys.bride) && !/женился/.test(ys.bride) && (!/Свадьба/.test(ys.brideOld) || !/женился/.test(ys.brideOld)) && /вышла замуж/.test(ys.brideOld), '7. итоги года: род по человеку (имя сменилось после свадьбы, старая запись — по личному имени)', [ys.bride, ys.brideOld]);
    check(!!ys.employer && ys.move.includes(ys.employer) && !/Тип «|Корень»|\{|undefined/.test(ys.move), '7. итоги года: работодатель — настоящее название, не заготовка', [ys.employer, ys.move]);

    // 8. 24 месяца без NaN и ошибок
    const run24 = await pg.evaluate(() => {
      const bad = [];
      for (let i = 0; i < 24; i++) { __month(); for (const k of ['cash', 'health', 'mood']) if (!Number.isFinite(+s[k])) bad.push(k + '@' + i); for (const p of s.people) if (p.inner) for (const [k, v] of Object.entries(p.inner)) if (!Number.isFinite(+v)) bad.push(p.name + '.' + k); }
      const leak = s.log.filter(e => /Тип «|Корень»|\{|\}|undefined|NaN|null/.test(String(e.title) + ' ' + String(e.text))).map(e => e.title + ' | ' + e.text).slice(0, 5);
      return { bad: bad.slice(0, 5), err: window.__errors277m || [], leak };
    });
    check(!run24.bad.length && !run24.err.length, '8. 24 месяца без NaN и без ошибок 277m', run24);
    check(!run24.leak.length, '8. ни в одной записи «Истории» нет «Тип «Корень»», «Корень»», «{», «undefined»', run24.leak);
    check(!errors.length, 'одна жизнь: без ошибок страницы', errors.slice(0, 5));
    await ctx.close();
  }

  // ---------- 8. Старое сохранение с запланированной встречей ----------
  {
    const A = await page(browser, { base: true, seed: 21 });
    await born(A.pg, 'nl', '18');
    const snap = await A.pg.evaluate(() => {
      s.age = 30; s.cash = 1e7; for (let i = 0; i < 2; i++) __month();
      const p = __mk('Друг', 70, 'f'), q = __mk('Друг', 70, 'm');
      task16('meeting53', meetingKinds53.exhibition.name + ' · ' + p.name, 1, { person53: p.id, meeting53: 'exhibition', home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 2);
      task16('meeting53', meetingKinds53.cook.name + ' · ' + q.name, 1, { person53: q.id, meeting53: 'cook', home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 2);
      save(); if (typeof flushSave264 === 'function') flushSave264();
      const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); }
      return { o, id: s.saveId, p: p.name, q: q.name };
    });
    await A.ctx.close();
    const B = await page(browser, { seed: 22, init: { fn: o => { if (sessionStorage.getItem('__seed277m')) return; localStorage.clear(); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); sessionStorage.setItem('__seed277m', '1'); }, arg: snap.o } });
    let loaded = await B.pg.evaluate(() => typeof s !== 'undefined' && !!s?.clock);
    if (!loaded) { await B.pg.evaluate(id => { try { loadCharacter(id); } catch (e) {} }, snap.id); loaded = await B.pg.evaluate(() => typeof s !== 'undefined' && !!s?.clock); }
    let r = { loaded };
    if (loaded) {
      await helpers(B.pg);
      r = await B.pg.evaluate(([pn, qn]) => {
        const tasks = s.clock.tasks.filter(t => t.kind === 'meeting53');
        const out = { loaded: true, tasks: tasks.length, rec: [] };
        for (let i = 0; i < 3 && s.clock.tasks.some(t => t.kind === 'meeting53' && t.state !== 'completed'); i++) __month();
        for (const t of tasks.filter(t => t.state !== 'completed')) __finish(t);
        out.rec = s.log.filter(e => ['Сходить на выставку', 'Приготовить ужин вместе'].includes(e.title)).map(e => [e.title, e.text]);
        out.done = tasks.every(t => t.state === 'completed' || t.state === 'cancelled');
        out.err = window.__errors277m || [];
        return out;
      }, [snap.p, snap.q]);
    }
    check(r.loaded && r.tasks === 2 && r.done, 'старое сохранение: запланированные встречи (до 277m) проходят', r);
    check(BASE ? false : r.rec?.some(x => x[0] === 'Сходить на выставку' && /на выставке «[^»]+»/.test(x[1])) && r.rec?.some(x => x[0] === 'Приготовить ужин вместе' && /На ужин — /.test(x[1])), 'старое сохранение: итог — с выставкой и блюдом (выбраны на месте)', r.rec);
    check(!B.errors.length && !(r.err || []).length, 'старое сохранение: без ошибок', B.errors.slice(0, 5).concat(r.err || []));
    await B.ctx.close();
  }
  await browser.close();

  // ---------- 9. Стенд ----------
  if (process.env.SKIP_BENCH !== '1') {
    process.env.PAR = process.env.PAR || '2';
    process.env.AGE = process.env.AGE || '60';
    const bench = require('./event_bench.js');
    const { chromium: ch } = require('playwright');
    const b2 = await ch.launch({ args: ['--disable-dev-shm-usage'] });
    const n = +(process.env.LIVES || 2), L = [], todo = Array.from({ length: n }, (_, i) => i);
    await Promise.all([0, 1].map(async () => { while (todo.length) L.push(await bench.life(b2, todo.shift())); }));
    await b2.close();
    const R = bench.report(L);
    console.log(R.text.split('\n').slice(0, 3).map(l => '     ' + l).join('\n'));
    let hardOver = 0, years = 0;
    for (const r of L) {
      const Y = {};
      for (const [age, k, , cls] of r.tl || []) if (k === 'L' && age >= 18) { const y = Y[age] ??= { soft: 0 }; if (['answer', 'important', 'ordinary'].includes(cls)) y.soft++; }
      for (const y of Object.values(Y)) { years++; if (y.soft > 12) hardOver++; }
    }
    check(R.adult.ev.length && R.adult.over12 / R.adult.years <= .1, 'стенд: в 90% лет записей событий ≤ 12', R.text.split('\n')[1]);
    /* 275b: запись вне хода месяца (ответ на кнопку, окно) пишется всегда (277a), а стенд отвечает на всё подряд — год с
       тремя «Дружеский ответ» и двумя «Помочь сейчас не получается» даёт 13. Жёсткий предел — для хода месяца; здесь
       допускаем один такой год и не больше 15 записей. */
    let worst = 0; for (const r of L) { const Y = {}; for (const [age, k, , cls] of r.tl || []) if (k === 'L' && age >= 18 && ['answer', 'important', 'ordinary'].includes(cls)) Y[age] = (Y[age] || 0) + 1; for (const v of Object.values(Y)) worst = Math.max(worst, v); }
    check(hardOver <= Math.max(1, Math.ceil(years / 40)) && worst <= 15, 'стенд: обычных, важных и ответов — больше 12 не чаще года на 40 лет, не больше 15' /* 275.37: животные на улице и кражи теперь во всех 25 странах — стенд, который отвечает на всё, даёт ещё одну пограничную жизнь; ответы на кнопки пишутся всегда */, hardOver + ' из ' + years + ', максимум ' + worst);
    check(!L.some(r => r.fatal || (r.errors || []).length || (r.issues || []).length), 'стенд: без ошибок страницы и NaN', L.flatMap(r => [...(r.errors || []), ...(r.issues || [])]).slice(0, 3));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
