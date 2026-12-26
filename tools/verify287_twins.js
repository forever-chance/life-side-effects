// Проверки сборки 287 «Двойня» (twins287.js, twins287-data.js; строки в director277-data.js).
// Без сервера:  node tools/verify287_twins.js   (BASE=1 — без файлов twins287*: видно, что проверки ловят прежнее рождение).
// • Таблицы: частота двоен и закон о числе эмбрионов — на все 25 стран; Япония < Нидерланды < ЮАР, возраст 37 > 25.
// • План беременности: ставится при зачатии, по зерну (Math.random не трогается); старая беременность — без плана, один ребёнок.
// • Двойня у героя: двое детей одним событием, запись «Анна и Пётр дома» (обязательная), один пункт «Выбрать имена
//   близнецам», окно с двумя именами и одной фамилией → одна запись, фамилии по 275.11; бюджет и уход считают двоих.
// • Однояйцевые: один пол, один портрет и одна детская картинка. Тройня: трое, «А, Б и В дома», «Выбрать имена тройне».
// • «На УЗИ — двойня» через три месяца; «Ожидание двойни».
// • ЭКО: «Эмбрионов при переносе: 1/2/3» — серая сверх закона страны; шанс на кнопке = задача; число эмбрионов — в задаче
//   и в плане беременности; донорское ЭКО — та же настройка и строка карточки.
// • Родня: близнецы у родителей героя — одна запись «У вас родились …», отметки; общий день рождения взрослых близнецов.
// • Карточка «Близнец»; продолжение жизни за близнеца переносит отметку.
// • По проверке: у первой двойни пары нет «Как у старших» (близнец не старший), фамилия у обоих одна; «×» откладывает
//   весь пункт имён; суд — одна запись на набор; «Итоги года» — «родилась двойня — А и Б»; тексты строки тройни;
//   строка «Близнец» у взрослого — в «Подробнее»; «Ждёт вашего ответа» у второго близнеца; число эмбрионов
//   сбрасывается новой жизнью и открытием другой; «Хронология» видит имена двойни.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

function helpers() {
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
  const base = show;
  window.show = function (title, text, opts, ...rest) { window.__last = { title, text, opts: (opts || []).filter(o => o && !o.hidden) }; return base.call(this, title, text, opts, ...rest); };
  window.__opts = () => (window.__last?.opts || []).map(o => ({ label: o.label, disabled: !!o.disabled, why: o.why || '', hint: o.hint || '' }));
  window.__setup = (kind, cash = 1e9) => {
    s.people = s.people.filter(p => p.role !== 'Партнер' && p.role !== 'Ребенок');
    s.clock.tasks = s.clock.tasks.filter(t => !['fertility', 'parent27519'].includes(t.kind));
    ensureRelations(); s.familyLife.birth = null; s.flags.childPending = null; s.pending = [];
    s.age = 31; s.health = 80; s.cash = cash; s.dead = false;
    s.gender = kind === 'mf' ? 'f' : kind[0];
    if (kind.length === 2) {
      const g = kind === 'mf' ? 'm' : kind[0];
      const p = person('Партнер', 32, g, s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity(); p.childrenWish = 'yes'; p.childConsent = true; p.wishKnown = true;
      p.inner ??= { trust: 80, strain: 5 }; s.people.push(p); try { enrichPerson(p); } catch (e) {}
      p.sceneFlags ??= {}; p.partnerSince = s.year; p.role = 'Партнер'; p.alive = true; p.country = s.country; p.age = 32; p.gender = g; p.childrenWish = 'yes';
      return p.id;
    }
    return null;
  };
  // Роды в этом месяце с заданным планом (как беременность, начатая в сборке 287).
  window.__born = (pid, plan) => {
    s.familyLife.birth = { parentId: pid, method: 'birth', due: s.clock.ticks, ...(plan ? { multi287: plan } : {}) };
    const before = new Set(s.people.map(p => p.id));
    __adv(1);
    return s.people.filter(p => !before.has(p.id) && p.role === 'Ребенок');
  };
}
async function page(browser, { country = 'nl', seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="twins287[^"]*"><\/script>/g, ''));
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
    window.__realSave = save; window.__realFlush = typeof flushSave264 === 'function' ? flushSave264 : null;
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  return { pg, ctx, errors };
}
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { err: String(e.message || e).slice(0, 400) }; } };

async function tables(browser) {
  const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3 });
  const r = await ev(pg, () => {
    const cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */, miss = cc.filter(c => !twinRates287[c]), missE = cc.filter(c => !embryoLaw287[c]);
    const o = (c, a) => naturalOdds287(c, a).p2 + naturalOdds287(c, a).p3;
    return { n: cc.length, miss, missE, jp: o('jp', 30), nl: o('nl', 30), za: o('za', 30), a37: o('nl', 37), a25: o('nl', 25), p3: naturalOdds287('nl', 30).p3,
      mz: naturalOdds287('nl', 30).mz2, maxDe: embryoMax287('de', 2020), maxUk: embryoMax287('uk', 2020), maxUk90: embryoMax287('uk', 1995), maxPl: embryoMax287('pl', 2020),
      ivf1: ivfOdds287(1, 30), ivf2: ivfOdds287(2, 30), ivf3: ivfOdds287(3, 30) };
  });
  check(r.n === require('./lib/countries').ALL.length /* 360: и kz */ && !r.miss?.length && !r.missE?.length, 'таблицы: частота двоен и число эмбрионов — на все 25 стран', r);
  check(r.jp < r.nl && r.nl < r.za, 'частота: Япония < Нидерланды < ЮАР', r);
  check(r.a37 > r.nl && r.nl > r.a25, 'возраст матери: 37 > 30 > 25', r);
  check(r.p3 > 1 / 12000 && r.p3 < 1 / 5000, 'тройня естественная — 1 на 5–12 тыс.', r.p3);
  check(r.mz > .3 && r.mz < .4, 'однояйцевых среди двоен — около трети', r.mz);
  check(r.maxDe === 3 && r.maxUk === 2 && r.maxUk90 === 3 && r.maxPl === 2, 'закон об эмбрионах: Германия 3, Великобритания 2 (до 2001 — 3), Польша 2', r);
  check(r.ivf1?.p2 <= .02 && r.ivf1?.p3 < .001 && r.ivf2?.p2 > .2 && r.ivf3?.p3 > .03, 'ЭКО: один эмбрион — двойня ≤2%, тройни почти нет; два — двойня ~25%; три — тройня', r);
  check(!errors.length, 'таблицы: без ошибок страницы', errors);
  await ctx.close();
}

async function births(browser) {
  const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 5 });
  // План при зачатии: по зерну, без Math.random; одинаковый при повторе.
  const plan = await ev(pg, () => {
    const pid = __setup('mf'); let calls = 0; const R = Math.random; Math.random = function () { calls++; return R(); };
    const b = { parentId: pid, method: 'birth', due: s.clock.ticks + 9 };
    try { plan287(b, null); } finally { Math.random = R; }
    const b2 = { parentId: pid, method: 'birth', due: s.clock.ticks + 9 }; plan287(b2, null);
    startBirth(pid, 'birth'); const sb = s.familyLife.birth; s.familyLife.birth = null;
    return { calls, plan: b.multi287, same: JSON.stringify(b.multi287) === JSON.stringify(b2.multi287), start: sb?.multi287 };
  });
  check(plan.plan && [1, 2, 3].includes(plan.plan.n) && plan.calls === 0 && plan.same, 'план при зачатии — по зерну, Math.random не тратится, повтор даёт то же', plan);
  check(plan.start && Number.isInteger(plan.start.n), 'startBirth ставит план беременности', plan.start);

  // Старая беременность без плана — один ребёнок.
  const old = await ev(pg, () => { const pid = __setup('mf'); const kids = __born(pid, null); return { n: kids.length, m: kids.map(k => k.multi287 || null) }; });
  check(old.n === 1 && !old.m[0], 'беременность из старого сохранения (без плана) — один ребёнок', old);

  // Разнояйцевая двойня: дочь и сын.
  const tw = await ev(pg, () => {
    const pid = __setup('mf'); const p = living(pid);
    const kids = __born(pid, { n: 2, mz: [], g: ['f', 'm'], ivf: 0 });
    const ids = kids.map(k => k.id), e = s.log.find(e => / дома$/.test(e.title));
    const items = decisionItems24().filter(i => i.ref?.kind === 'childName256');
    const cls = recordClass277(e?.title, e?.tag, true);
    const budget = childBudget150().count, local = children54().length;
    return { n: kids.length, ids, multi: kids.map(k => k.multi287), sur: kids.map(k => k.surname), names: kids.map(k => k.name), np: kids.map(k => k.namePending256),
      e: e && { title: e.title, text: e.text }, cls, items: items.map(i => ({ title: i.title, note: i.note, id: i.ref.id })), budget, local, partnerSur: p.surname, mySur: s.surname,
      nameParents: kids.map(k => k.nameParents256), birth49: kids.map(k => k.birth49) };
  });
  check(tw.n === 2, 'двойня: двое детей в одном месяце', tw);
  if (tw.n === 2) {
    check(tw.multi.every(m => JSON.stringify(m) === JSON.stringify(tw.ids)), 'отметка multi287 — список обоих', tw.multi);
    check(tw.e && tw.e.title === tw.names.join(' и ') + ' дома' && /двойня/.test(tw.e.text) && tw.cls === 'must', 'одна запись «Имя и Имя дома» (обязательная)', tw);
    check(tw.items.length === 1 && tw.items[0].title === 'Выбрать имена близнецам', 'один пункт «Выбрать имена близнецам»', tw.items);
    check(tw.np.every(Boolean) && tw.nameParents.every(n => n && n.includes('player')) && tw.birth49.every(b => b.parents.includes('player')), 'оба — через childBirthIdentity166 (родители для имени, birth49)', tw);
    check(tw.budget === 2 && tw.local === 2, 'бюджет и уход: детей двое (childBudget150, children54)', tw);
    // 1. Первая двойня пары: близнец не «старший» — «Как у старших» нет, фамилия при рождении одна.
    const el = await ev(pg, ids => {
      const kids = ids.map(id => living(id));
      return { labels: kids.map(k => choices287(k).map(o => o.label)), eld: kids.map(k => { const e = eldestCommon27511(k, childParents256(k)); return e ? (e === s ? 'player' : e.id) : null; }) };
    }, tw.ids);
    check(el.labels && el.labels.every(l => !l.includes('Как у старших братьев и сестёр')) && el.eld.every(x => !x), 'первая двойня пары: «Как у старших» нет — близнец не старший', el);
    check(tw.sur[0] && tw.sur[0] === tw.sur[1], 'второй близнец при рождении — та же фамилия, что первый', tw.sur);
    // 2. «×» на пункте имён: отложен любой из набора — отложен весь пункт.
    const sn = await ev(pg, ids => {
      const n = () => decisionItems24().filter(i => i.ref?.kind === 'childName256').length, z = notices59().snoozed;
      const ok = quickDismiss59('childName256', ids[0]), a = n(), left = (z['childName256:' + ids[0]] ?? 0) - s.clock.ticks;
      delete z['childName256:' + ids[0]]; z['childName256:' + ids[1]] = s.clock.ticks + 3; const b = n();
      delete z['childName256:' + ids[1]]; const c = n();
      return { ok, a, b, c, left };
    }, tw.ids);
    check(sn.ok && sn.a === 0 && sn.b === 0 && sn.c === 1 && sn.left >= 3, '«×» прячет общий пункт имён на 3 месяца, по id любого из набора', sn);
    // 8. «Ждёт вашего ответа» — в карточке каждого из близнецов.
    const ask = await ev(pg, ids => ids.map(id => asks2731(living(id)).map(a => a.text)), tw.ids);
    check(Array.isArray(ask) && ask.every(l => l.some(x => /Выбрать имена близнецам/.test(x))), 'карточка второго близнеца: «Ждёт вашего ответа» про имена', ask);
    // 5. «Хронология» хранит снимок записи о рождении — он с именами двойни.
    const tl = await ev(pg, () => { const e = s.log.find(e => / дома$/.test(e.title)), ev = e && s.timeline88?.events?.[e.timeline88Id]; return { title: e?.title, snap: ev?.title }; });
    check(tl.title && tl.snap === tl.title, '«Хронология»: снимок записи о рождении — «Имя и Имя дома»', tl);
    // Окно имён: два поля, одна фамилия; сохранить новые имена — одна запись.
    const nm = await ev(pg, ids => {
      childNameMenu256(ids[0]);
      const inputs = [...document.querySelectorAll('#modal [id^=twin-given287-]')].length, sel = document.querySelector('#twin-family287'), title = __last.title;
      const opts = sel ? [...sel.options].map(o => o.textContent) : [];
      __close();
      const before = s.log.length;
      const ok = saveMulti287(ids, ['Аглая', 'Тимофей'], 0);
      const kids = ids.map(id => living(id)), e = s.log.find(e => / дома$/.test(e.title));
      return { inputs, title, opts, ok, names: kids.map(k => k.name), sur: kids.map(k => k.surname), chosen: kids.map(k => k.nameChosen256 && !k.namePending256),
        added: s.log.length - before, e: e && { title: e.title, text: e.text }, items: decisionItems24().filter(i => i.ref?.kind === 'childName256').length,
        stray: s.log.slice(0, 6).map(e => e.title).filter(t => /^(Имя ребёнка|Дочь назвали|Сына назвали|Близнецов назвали)/.test(t)) };
    }, tw.ids);
    check(nm.inputs === 2 && nm.title === 'Имена близнецов' && nm.opts.length >= 2, 'окно «Имена близнецов»: два имени, одна фамилия', nm);
    check(nm.ok && nm.names[0].startsWith('Аглая') && nm.names[1].startsWith('Тимофей') && nm.chosen.every(Boolean), 'оба имени сохранены', nm);
    check(nm.added === 0 && !nm.stray.length && nm.e && nm.e.title === nm.names.join(' и ') + ' дома' && nm.e.text.includes(nm.names[0]) && nm.e.text.includes(nm.names[1]) && /Фамилия/.test(nm.e.text), 'имена дописаны к записи о рождении — одна запись', nm);
    check(nm.items === 0, 'пункт имён ушёл', nm.items);
    const tl2 = await ev(pg, () => { const e = s.log.find(e => / дома$/.test(e.title)), ev = e && s.timeline88?.events?.[e.timeline88Id]; return { title: e?.title, text: e?.text, snap: ev?.title, stext: ev?.text }; });
    check(tl2.title && tl2.snap === tl2.title && tl2.stext === tl2.text, '«Хронология»: после выбора имён снимок с новыми именами', tl2);
    const sameStem = nm.sur[0] && nm.sur[1] && nm.sur[0].slice(0, 4) === nm.sur[1].slice(0, 4);
    check(sameStem, 'одна фамилия на двоих (в роде каждого)', nm.sur);
    // Карточка ребёнка — строка «Близнец».
    const card = await ev(pg, ids => {
      const p = living(ids[0]), c = childBuild2731(p, { opts: [], raw2731: null, detail: null });
      return { row: c.rows.find(r => r.label === 'Близнец') };
    }, tw.ids);
    check(card.row && card.row.value === nm.names[1], 'карточка ребёнка: «Близнец · Имя»', card);
    // Неделя: двое маленьких детей — нагрузка ухода больше, чем один.
    const care = await ev(pg, ids => {
      const two = careLoad54(); const b = living(ids[1]); b.alive = false; const one = careLoad54(); b.alive = true;
      const lines = lines27514(); const k = JSON.stringify(lines).length;
      return { two: two.total ?? two.uncovered, one: one.total ?? one.uncovered, raw2: two, raw1: one, k };
    }, tw.ids);
    check(care.two > care.one, 'неделя: уход за двоими больше, чем за одним (careLoad54)', care);
    // 3. Суд о втором родителе: решение — каждому, запись одна на набор.
    const ct = await ev(pg, ids => {
      const kids = ids.map(id => living(id)), pid = kids[0].parentId;
      kids.forEach(k => { k.origin27519 = { via: 'donor', legal: ['player', pid + ':adopt'] }; });
      s.parent27519 ??= {}; s.parent27519.court = kids.map(k => ({ child: k.id, who: pid, kind: 'adopt', due: s.clock.ticks, comp: 'ff' }));
      const before = s.log.length; court27519();
      return { logs: s.log.slice(0, s.log.length - before).filter(e => e.title === 'Суд оформил родительство').length, legal: kids.map(k => k.origin27519.legal.join(',')), left: s.parent27519.court.length, pid };
    }, tw.ids);
    check(ct.logs === 1 && ct.left === 0 && ct.legal.every(l => l === 'player,' + ct.pid), 'суд по двойне: решение каждому ребёнку, запись «Суд оформил родительство» одна', ct);
  }
  // 4. «Итоги прожитого года»: двойня — одним пунктом.
  const ys = await ev(pg, () => {
    const pid = __setup('mf'); director277().snap = snap277();
    const kids = __born(pid, { n: 2, mz: [], g: ['f', 'm'], ivf: 0 });
    const text = String(yearSummary277('') || '');
    return { text, names: kids.map(k => k.name) };
  });
  check(/[Рр]одилась двойня — /.test(ys.text) && ys.text.includes('двойня — ' + (ys.names || []).join(' и ')) && (ys.text.match(/родил/gi) || []).length === 1 && !/а потом/.test(ys.text), '«Итоги года»: «родилась двойня — Имя и Имя», одним пунктом', ys);

  // Однояйцевые: пол, портрет, детская картинка.
  const mz = await ev(pg, () => {
    const pid = __setup('mf');
    const kids = __born(pid, { n: 2, mz: [0, 1], g: ['f', 'm'], ivf: 0 });
    const out = { n: kids.length, g: kids.map(k => k.gender), por: kids.map(k => k.portrait33?.id), mz: kids.map(k => k.mz287) };
    const ages = [2, 4, 8, 12]; out.img = ages.map(a => { kids.forEach(k => k.age = a); return kids.map(k => portraitImage34(k)); });
    kids.forEach(k => k.age = 0);
    const e = s.log.find(e => / дома$/.test(e.title)); out.text = e?.text;
    return out;
  });
  check(mz.n === 2 && mz.g[0] === mz.g[1], 'однояйцевые: один пол', mz);
  check(mz.por?.[0] && mz.por[0] === mz.por[1] && mz.mz?.[0] && mz.mz[0] === mz.mz[1], 'однояйцевые: один портрет, общий mz287', mz);
  check(mz.img && mz.img.every(p => p[0] === p[1]), 'однояйцевые: одинаковая картинка на всех детских стадиях', mz.img);
  check(/однояйцевые/.test(mz.text || ''), 'запись: «Родились однояйцевые близнецы»', mz.text);

  // Тройня.
  const tr = await ev(pg, () => {
    const pid = __setup('mf');
    const kids = __born(pid, { n: 3, mz: [0, 1], g: ['m', 'm', 'f'], ivf: 2 });
    const e = s.log.find(e => / дома$/.test(e.title));
    const items = decisionItems24().filter(i => i.ref?.kind === 'childName256');
    childNameMenu256(kids[2].id); const inputs = document.querySelectorAll('#modal [id^=twin-given287-]').length, title = __last.title; __close();
    const row = personBuild2731 ? null : null;
    return { n: kids.length, title: e?.title, names: kids.map(k => k.name), items: items.map(i => i.title), inputs, wt: title, g: kids.map(k => k.gender), budget: childBudget150().count };
  });
  check(tr.n === 3 && tr.title === tr.names[0] + ', ' + tr.names[1] + ' и ' + tr.names[2] + ' дома', 'тройня: трое, «А, Б и В дома»', tr);
  check(tr.items?.length === 1 && tr.items[0] === 'Выбрать имена тройне' && tr.inputs === 3 && tr.wt === 'Имена тройни', 'тройня: один пункт и окно с тремя именами', tr);
  check(tr.g && tr.g[0] === tr.g[1], 'тройня: однояйцевая пара — один пол', tr.g);
  check(tr.budget === 3, 'тройня: бюджет считает троих', tr.budget);
  // 6–7. Тексты строки тройни; у взрослого строка — в «Подробнее», не над «Сейчас».
  const trc = await ev(pg, () => {
    const set = s.people.filter(p => Array.isArray(p.multi287) && p.multi287.length === 3 && p.alive);
    const [a, b, c] = set.map(id => id), nb = b.name;
    const live = twinRow287(a).note;
    b.alive = false; const goneA = twinRow287(a).note, goneC = twinRow287(c).note;
    a.age = 30; const card = personBuild2731(a, { opts: [], raw2731: null, detail: null }); a.age = 0; b.alive = true;
    return { nb, live, goneA, goneC, more: card.more?.[0], row: card.rows.some(r => r.label === 'Тройня') };
  });
  check(trc.live === 'однояйцевый близнец — ' + trc.nb && trc.goneC === 'не стало: ' + trc.nb && trc.goneA === 'однояйцевый близнец — ' + trc.nb + ' · не стало: ' + trc.nb, 'тройня: «однояйцевый близнец — Имя», «не стало: Имя»', trc);
  check(trc.more && trc.more.title === 'Тройня' && !trc.row, 'карточка человека: «Тройня» — в «Подробнее», не наверху', trc);

  // УЗИ и ожидание.
  const uzi = await ev(pg, () => {
    const pid = __setup('mf');
    s.familyLife.birth = { parentId: pid, method: 'birth', due: s.clock.ticks + 8, multi287: { n: 2, mz: [], g: ['f', 'f'], ivf: 0 } };
    __adv(1); const early = s.log.some(e => e.title === 'На УЗИ — двойня');
    __adv(1); const e = s.log.find(e => e.title === 'На УЗИ — двойня');
    const w = { title: /<strong>Ожидание двойни<\/strong>/.test(String(waitCards60())) ? 'Ожидание двойни' : String(waitCards60()).slice(0, 200) };
    s.familyLife.birth = null;
    return { early, e: e && e.text, cls: recordClass277('На УЗИ — двойня', 'Семья', true), w: w?.title };
  });
  check(!uzi.early && uzi.e && /Вы ждёте двойню/.test(uzi.e) && uzi.cls === 'must', '«На УЗИ — двойня» через три месяца (обязательная)', uzi);
  check(uzi.w === 'Ожидание двойни', '«Ожидание двойни» в расписании', uzi.w);
  // 12. Партнёрши, которая вынашивает, нет в живых: без «Вы ждёте» у мужчины и без пустого имени.
  const uzi2 = await ev(pg, () => {
    const pid = __setup('mf'), p = living(pid); s.gender = 'm'; p.gender = 'f';
    s.familyLife.birth = { parentId: pid, method: 'birth', due: s.clock.ticks + 6, multi287: { n: 2, mz: [], g: ['f', 'f'], ivf: 0 } };
    p.alive = false; uzi287(); p.alive = true;
    const e = s.log.find(e => e.title === 'На УЗИ — двойня'); s.familyLife.birth = null; s.gender = 'f';
    return { text: e?.text };
  });
  check(uzi2.text && !/Вы ждёте/.test(uzi2.text) && !/^ /.test(uzi2.text) && /Родятся двое/.test(uzi2.text), 'УЗИ без живой матери: «Родятся двое.»', uzi2);
  check(!errors.length, 'рождение: без ошибок страницы', errors);
  await ctx.close();
}

async function ivf(browser) {
  const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 9 });
  const r = await ev(pg, () => {
    const pid = __setup('mf'); s.year = 2024;
    draft287.embryos = 1;
    fertilityMenu('ivf'); const o1 = __opts(), t1 = __last.text; __close();
    const e3 = o1.find(o => o.label === 'Эмбрионов при переносе: 3'), e2 = o1.find(o => o.label === 'Эмбрионов при переносе: 2');
    const p1 = conceptionChance('ivf', living(pid));
    __last.opts.find(o => o.label === 'Эмбрионов при переносе: 2').fn(); const t2 = __last.text, o2 = __opts(); __close();
    const p2 = conceptionChance('ivf', living(pid));
    __last.opts.find(o => o.label === 'Оплатить цикл ЭКО')?.fn();
    const t = s.clock.tasks.find(t => t.kind === 'fertility');
    return { labels: o1.map(o => o.label), e3, e2, t1, t2, p1, p2, task: t && { emb: t.embryos287, prob: t.probability }, main: o2.find(o => o.label === 'Оплатить цикл ЭКО') };
  });
  check(r.labels && r.labels.includes('Оплатить цикл ЭКО') && r.labels.includes('Эмбрионов при переносе: 1'), 'ЭКО пары: главная кнопка прежняя, настройка эмбрионов', r.labels);
  check(r.e3 && r.e3.disabled && /Нидерландах переносят не больше двух/.test(r.e3.why), 'три эмбриона в Нидерландах 2024 — серая с причиной', r.e3);
  check(/двойня — 1,5%/.test(r.t1 || '') && /двойня — 25%/.test(r.t2 || ''), 'текст окна: доля двойни при 1 и при 2 эмбрионах', [r.t1, r.t2]);
  check(r.p2 > r.p1 && r.task && r.task.emb === 2 && Math.abs(r.task.prob - r.p2) < 1e-9, 'два эмбриона: шанс выше, задача — с тем же шансом и числом эмбрионов', r);
  // Итог цикла → план беременности ЭКО с двумя эмбрионами.
  const b = await ev(pg, () => {
    const t = s.clock.tasks.find(t => t.kind === 'fertility'); t.probability = 1; t.progress = t.duration - 1;
    let m = 0; while (m < 5 && !s.familyLife.birth) { __adv(1); m++; }
    const b = s.familyLife.birth; const out = b && { ...b.multi287 }; s.familyLife.birth = null; return out;
  });
  check(b && b.ivf === 2, 'беременность после ЭКО: план по двум эмбрионам', b);
  // Донорское ЭКО (одна женщина): настройка и строка карточки, задача с числом эмбрионов.
  const d = await ev(pg, () => {
    __setup('f'); s.year = 2024; draft287.embryos = 2;
    donorMenu27519(); const o = __opts(); const card = document.querySelector('#modal')?.textContent || '';
    const start = __last.opts.find(o => /^Начать цикл · /.test(o.label) && !o.disabled); __close();
    start?.fn(); const t = s.clock.tasks.find(t => t.kind === 'parent27519');
    const q = donorQuote27519(pair27519(), s.country, 'player');
    return { labels: o.map(o => o.label), row: /Двойня, тройня/.test(card), t: t && { emb: t.embryos287, prob: t.probability }, q: q.chance };
  });
  check(d.labels?.some(l => l === 'Эмбрионов при переносе: 2') && d.row, 'донорское ЭКО: настройка эмбрионов и строка «Двойня, тройня» на карточке', d);
  check(d.t && d.t.emb === 2 && Math.abs(d.t.prob - d.q) < 1e-9, 'донорское ЭКО: задача — число эмбрионов и шанс с карточки', d);
  // 9. Число эмбрионов — на одну жизнь: новая жизнь и открытие другой начинают с одного.
  const dr = await ev(pg, () => {
    /* 562: сначала новая жизнь, потом открытие другой: после неудачного loadCharacter start() спрашивает «Сыгранное не сохранено» и ждёт ответа */
    draft287.embryos = 2; let err = ''; try { if (typeof flushSave264 === 'function') flushSave264(); intro(); start(); } catch (e) { err = e.message; } const st = draft287.embryos; /* 541: новая жизнь — с экрана новой жизни, как у игрока */
    draft287.embryos = 3; try { loadCharacter('нет-такой-жизни-287'); } catch (e) {} const load = draft287.embryos;
    return { load, st, err };
  });
  check(dr.load === 1 && dr.st === 1, 'число эмбрионов сбрасывается при start() и загрузке другой жизни', dr);
  check(!errors.length, 'ЭКО: без ошибок страницы', errors);
  await ctx.close();
}

async function kin(browser) {
  const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 13 });
  // Близнецы у родителей героя: birthKin27 по союзу родителей.
  const r = await ev(pg, () => {
    familyState27();
    const mom = s.people.find(p => p.role === 'Мать'), dad = s.people.find(p => p.role === 'Отец');
    const u = s.family27.unions.find(u => [u.a, u.b].includes(mom.id) && [u.a, u.b].includes(dad.id));
    if (!u) return { err: 'нет союза родителей' };
    u.status = 'together'; u.due = s.clock.ticks; u.finished = null; mom.age = 33; dad.age = 35;
    const keep = npcPlan287; npcPlan287 = () => ({ n: 2, mz: [0, 1], g: ['f', 'm'] });
    const before = new Set(s.people.map(p => p.id)), logs = s.log.length;
    let p; try { p = birthKin27(u, false); } finally { npcPlan287 = keep; }
    const kids = s.people.filter(q => !before.has(q.id));
    const ann = s.log.slice(0, s.log.length - logs).map(e => e.title).filter(t => /^У вас родил/.test(t));
    return { n: kids.length, roles: kids.map(k => k.role), g: kids.map(k => k.gender), multi: kids.map(k => k.multi287), por: kids.map(k => k.portrait33?.id), ann,
      bio: [mom, dad].map(x => kids.every(k => x.bio27.children.includes(k.id))), ids: kids.map(k => k.id) };
  });
  check(r.n === 2 && r.g?.[0] === r.g?.[1] && r.multi?.every(m => m && m.length === 2), 'родня: двое детей у родителей, однояйцевые — один пол, отметка', r);
  check(r.ann?.length === 1 && /родились (сёстры|братья)/.test(r.ann[0]), 'одна запись «У вас родились …»', r.ann);
  check(r.bio?.every(Boolean), 'оба — в bio27.children родителей', r.bio);
  // Взрослые близнецы: общий день рождения.
  const o = await ev(pg, ids => {
    const [a, b] = ids.map(id => living(id)); a.age = b.age = 30; a.bond = b.bond = 80; a.lifeEvents54 = {}; b.lifeEvents54 = {};
    const z = events54(); z.lastOffer = -100; z.invitations = z.invitations.filter(q => q.status !== 'offered');
    s.age = 30; const q = offerOccasion54(a, 'birthday'); return { title: q?.title, names: [a.name, b.name], b: b.lifeEvents54?.birthday };
  }, r.ids || []);
  check(o.title === 'День рождения · ' + o.names.join(' и ') && Number.isFinite(o.b), 'общий день рождения взрослых близнецов', o);
  // Карточка человека: строка «Близнец».
  const c = await ev(pg, ids => { const p = living(ids[0]); const card = personBuild2731(p, { opts: [], raw2731: null, detail: null }); return { more: card.more.find(m => m.title === 'Близнец'), row: card.rows.some(r => r.label === 'Близнец') }; }, r.ids || []);
  check(c && c.more && /однояйцевые/.test(c.more.text || '') && !c.row, 'карточка: «Близнец · Имя · однояйцевые» — в «Подробнее», не наверху', c);
  check(!errors.length, 'родня: без ошибок страницы', errors);
  await ctx.close();
}

async function cont(browser) {
  const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 17 });
  const r = await ev(pg, () => {
    const pid = __setup('mf');
    const kids = __born(pid, { n: 2, mz: [], g: ['f', 'm'], ivf: 0 });
    saveMulti287(kids.map(k => k.id), null, -1);
    for (const k of kids) { k.age = 25; if (k.bio27) k.bio27.born = s.clock.ticks - 300; }
    s.age = 56;
    const ids = kids.map(k => k.id), names = kids.map(k => k.name);
    window.save = __realSave; if (__realFlush) window.flushSave264 = __realFlush;
    s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {} save(); if (__realFlush) flushSave264(); render();
    const ok = continueAs274(ids[0]);
    const twin = s.people.find(p => p.id === ids[1]);
    return { ok, me: s.multi287, twin: twin?.multi287, twinId: ids[1], name: s.name, names };
  });
  check(r.ok && Array.isArray(r.me) && r.me.includes('player') && r.me.includes(r.twinId) && r.twin?.includes('player'), 'продолжение за близнеца: отметка у героя и у второго близнеца', r);
  check(!errors.length, 'продолжение: без ошибок страницы', errors);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await tables(browser);
    await births(browser);
    await ivf(browser);
    await kin(browser);
    await cont(browser);
  } catch (e) { check(false, 'прогон', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
