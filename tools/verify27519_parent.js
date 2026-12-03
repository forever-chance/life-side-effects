// Проверки сборки 275.19 «Как стать родителями» (fixes27519.js; точечно parenthood65.js, social68.js, director277-data.js).
// Без сервера:  node tools/verify27519_parent.js   (BASE=1 — без fixes27519.js: видно, что проверки ловят прежнее окно).
// • Состав × страна (nl, us, jp, ru; ещё it — суррогатное наказуемо и за границей): какие пути в «Стать родителем»,
//   какие серые и с какой причиной; у пары мужчин нет «Зачатие с партнёром».
// • Окна путей: дома нельзя — серая кнопка «… · в Японии» с причиной «— можно за границей», за границей — доступна;
//   цена на кнопке = списание, срок = задача, шанс = задача.
// • Рождение у пары мужчин через суррогатное материнство: ребёнок с двумя отцами в древе (kinGraph274), по крови —
//   выбранный отец (birth49.parents), фамилия по правилам (childBirthIdentity166 → nameParents256 оба), «Документы ребёнка».
// • Пара женщин: вынашивает партнёрша — ребёнок родной ей; 24 месяца без NaN и ошибок.
// • Старое сохранение с начатым ЭКО (задача 'fertility' без полей 275.19) — доходит до конца прежним путём.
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
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27519\.js[^"]*"><\/script>/g, ''));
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

// Ожидания по странам. path: home — путь дома, abroad — только за границей, no — серый.
const EXPECT = {
  nl: { ffDonor: 'home', mmSurr: 'abroad', fDonor: 'home', mSurr: 'abroad', pairAdopt: true, singleAdopt: true },
  us: { ffDonor: 'home', mmSurr: 'home', fDonor: 'home', mSurr: 'home', pairAdopt: true, singleAdopt: true },
  jp: { ffDonor: 'abroad', mmSurr: 'abroad', fDonor: 'abroad', mSurr: 'abroad', pairAdopt: false, singleAdopt: false },
  ru: { ffDonor: 'home', mmSurr: 'abroad', fDonor: 'home', mSurr: 'abroad', pairAdopt: false, singleAdopt: true },
  it: { ffDonor: 'abroad', mmSurr: 'no', fDonor: 'abroad', mSurr: 'no', pairAdopt: false, singleAdopt: true }
};
const NAME = { nl: 'в Нидерландах', us: 'в США', jp: 'в Японии', ru: 'в России', it: 'в Италии' };

async function countryChecks(browser, cc) {
  const { pg, ctx, errors } = await page(browser, { country: cc, seed: 11 });
  const E = EXPECT[cc];
  const menu = async kind => pg.evaluate(k => { __setup(k); reproductionMenu65(); const r = { title: __last.title, text: __last.text, opts: __opts() }; __close(); return r; }, kind);
  const find = (r, label) => r.opts.find(o => o.label === label);
  const pathOk = (o, mode, label) => {
    if (!o) return check(false, cc + ': есть «' + label + '»');
    if (mode === 'no') return check(o.disabled && o.why.length > 5, cc + ': «' + label + '» серая с причиной', o);
    check(!o.disabled, cc + ': «' + label + '» доступна', o);
    check(mode === 'abroad' ? /дома нельзя/.test(o.hint) : !/дома нельзя/.test(o.hint), cc + ': «' + label + '» — ' + (mode === 'abroad' ? 'за границей' : 'дома'), o.hint);
  };

  // Мужчина и женщина — прежние пути и подписи.
  let r = await menu('mf');
  check(/^Вы и .+ думаете о ребёнке\. Для вас двоих есть такие пути:/.test(r.text), cc + ' mf: вступление живым текстом', r.text);
  check(!/игров|квест|доступны напрямую/.test(r.text), cc + ' mf: без мета-текста', r.text);
  for (const l of ['Зачатие с партнёром', 'ЭКО / донорская помощь', 'Усыновление · в том числе самостоятельно', 'Подготовка к родительству'])
    check(find(r, l) && !find(r, l).disabled, cc + ' mf: «' + l + '»', r.opts);
  check(r.opts.some(o => /^Контрацепция/.test(o.label)), cc + ' mf: контрацепция');

  // Две женщины.
  r = await menu('ff');
  check(!find(r, 'Зачатие с партнёром'), cc + ' ff: нет зачатия', r.opts);
  check(!r.opts.some(o => /^Контрацепция/.test(o.label)), cc + ' ff: нет контрацепции');
  pathOk(find(r, 'ЭКО / донорская помощь'), E.ffDonor, 'ЭКО / донорская помощь');
  let a = find(r, 'Усыновление вдвоём');
  check(a && (E.pairAdopt ? !a.disabled : a.disabled && /однополой паре/.test(a.why)), cc + ' ff: усыновление вдвоём ' + (E.pairAdopt ? 'можно' : 'серое с причиной'), a);

  // Двое мужчин.
  r = await menu('mm');
  check(!find(r, 'Зачатие с партнёром') && !find(r, 'ЭКО / донорская помощь'), cc + ' mm: нет зачатия и ЭКО', r.opts);
  pathOk(find(r, 'Суррогатное материнство'), E.mmSurr, 'Суррогатное материнство');
  a = find(r, 'Усыновление вдвоём');
  check(a && (E.pairAdopt ? !a.disabled : a.disabled && a.why), cc + ' mm: усыновление вдвоём ' + (E.pairAdopt ? 'можно' : 'серое'), a);
  check(!!find(r, 'Подготовка к родительству'), cc + ' mm: подготовка к родительству');

  // Одна женщина, один мужчина.
  r = await menu('f');
  check(/пока без пары/.test(r.text), cc + ' f: вступление без пары', r.text);
  pathOk(find(r, 'ЭКО / донорская помощь'), E.fDonor, 'ЭКО / донорская помощь (одна)');
  a = find(r, 'Усыновление · в том числе самостоятельно');
  check(a && (E.singleAdopt ? !a.disabled : a.disabled && a.why), cc + ' f: усыновление одной', a);
  check(!find(r, 'Подготовка к родительству') && !find(r, 'Зачатие с партнёром'), cc + ' f: без подготовки и зачатия', r.opts);
  r = await menu('m');
  pathOk(find(r, 'Суррогатное материнство'), E.mSurr, 'Суррогатное материнство (один)');
  check(!find(r, 'ЭКО / донорская помощь'), cc + ' m: нет ЭКО', r.opts);

  // Окно суррогатного материнства: дома — серая с причиной, если нельзя; цена = списание, срок и шанс = задача.
  const surr = await pg.evaluate(() => {
    __setup('mm'); surrogacyMenu27519(); const opts = __opts(), raw = __last.opts; __close();
    const x = pair27519(), out = { opts, runs: [] };
    for (const o of raw.filter(o => /^Начать программу · /.test(o.label) && !o.disabled).slice(0, 2)) {
      const dest = Object.keys(where27519).find(k => o.label === 'Начать программу · ' + in27519(k));
      __setup('mm'); const q = surrQuote27519(pair27519(), dest, 'player'); const before = s.cash;
      o.fn(); const t = s.clock.tasks.find(t => t.kind === 'parent27519');
      out.runs.push({ dest, label: o.label, hint: o.hint, money: money(q.cost), cost: q.cost, spent: before - s.cash, months: q.months, task: t && { duration: t.duration, probability: t.probability, bio: t.bio, dest: t.dest }, chance: q.chance });
      s.cash = before;
    }
    out.busy = (() => { reproductionMenu65(); const r = __opts().find(o => o.label === 'Суррогатное материнство'); __close(); return r; })();
    return out;
  });
  const home = surr.opts.find(o => o.label === 'Начать программу · ' + NAME[cc]);
  if (E.mmSurr === 'home') check(home && !home.disabled, cc + ': программа дома доступна', home);
  else if (E.mmSurr === 'abroad') check(home && home.disabled && /не разрешено — можно за границей/.test(home.why), cc + ': дома серая «… — можно за границей»', home);
  else check(surr.opts.filter(o => /^Начать программу/.test(o.label)).every(o => o.disabled && /наказывают|не разрешено/.test(o.why)), cc + ': все программы серые (наказуемо и за границей)', surr.opts);
  check(surr.opts.some(o => /^Отец по крови — /.test(o.label)), cc + ': выбор отца по крови', surr.opts.map(o => o.label));
  for (const run of surr.runs) {
    check(run.hint.includes(run.money), cc + ' ' + run.dest + ': цена на кнопке', run);
    check(run.spent === run.cost, cc + ' ' + run.dest + ': цена = списание', run);
    check(run.task && run.task.duration === run.months && run.task.probability === run.chance && run.task.dest === run.dest, cc + ' ' + run.dest + ': срок и шанс = задача', run);
    check(run.hint.includes('шанс ' + Math.round(run.chance * 100) + '%'), cc + ' ' + run.dest + ': шанс на кнопке', run.hint);
  }
  if (surr.runs.length) check(surr.busy && surr.busy.disabled && /Попытка уже идёт/.test(surr.busy.why), cc + ': во время программы — «Попытка уже идёт»', surr.busy);

  // Окно донорского ЭКО у пары женщин: выбор, кто вынашивает; цена = списание.
  const don = await pg.evaluate(() => {
    const pid = __setup('ff'); draft27519.carrier = pid; donorMenu27519(); const opts = __opts(), raw = __last.opts; __close();
    const o = raw.find(o => /^Начать цикл · /.test(o.label) && !o.disabled); if (!o) return { opts };
    const dest = Object.keys(where27519).find(k => o.label === 'Начать цикл · ' + in27519(k));
    const q = donorQuote27519(pair27519(), dest, pid), before = s.cash; o.fn();
    const t = s.clock.tasks.find(t => t.kind === 'parent27519');
    return { opts, dest, hint: o.hint, money: money(q.cost), cost: q.cost, spent: before - s.cash, task: t && { carrier: t.carrier, duration: t.duration, probability: t.probability }, pid, chance: q.chance };
  });
  check(don.opts.some(o => /^Вынашивает /.test(o.label)) && don.opts.some(o => o.label === 'Вынашиваете вы'), cc + ' ff: выбор, кто вынашивает', don.opts.map(o => o.label));
  if (E.ffDonor === 'abroad') { const h = don.opts.find(o => o.label === 'Начать цикл · ' + NAME[cc]); check(h && h.disabled && /можно за границей/.test(h.why), cc + ' ff: дома серая с причиной', h); }
  check(don.spent === don.cost && don.hint.includes(don.money), cc + ' ff: цена ЭКО = списание', don);
  check(don.task && don.task.carrier === don.pid && don.task.duration === 3 && don.task.probability === don.chance, cc + ' ff: задача — вынашивает партнёрша, 3 мес., шанс', don);

  check(!errors.length, cc + ': без ошибок страницы', errors);
  await ctx.close();
}

async function birthChecks(browser) {
  const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 5 });
  // Пара мужчин в Нидерландах: программа в США, отец по крови — партнёр; рождение.
  const b = await pg.evaluate(() => {
    const pid = __setup('mm'); const p = living(pid); draft27519.bio = pid;
    surrogacyMenu27519(); const o = __last.opts.find(o => o.label === 'Начать программу · в США'); __close();
    o.fn(); const t = s.clock.tasks.find(t => t.kind === 'parent27519'); t.probability = 1;
    const cash0 = s.cash; const before = new Set(s.people.map(q => q.id)); let months = 0;
    while (months < 30 && !s.people.some(q => !before.has(q.id) && q.role === 'Ребенок')) { __adv(1); months++; }
    const child = s.people.find(q => !before.has(q.id) && q.role === 'Ребенок');
    if (!child) return { months, log: s.log.slice(0, 8).map(e => e.title) };
    const g = kinGraph274(s), parents = [...(g.parents.get(child.id) || [])];
    return { months, pid, partnerSurname: p.surname, mySurname: s.surname, child: { name: child.name, surname: child.surname, parentId: child.parentId, birth49: child.birth49, origin: child.origin27519, nameParents: child.nameParents256 },
      parents, docs: s.log.find(e => e.title === 'Документы ребёнка')?.text, titles: s.log.map(e => e.title), finite: Number.isFinite(s.cash) && Number.isFinite(cash0), kin: typeof kinLabel2757 === 'function' ? kinLabel2757(child) : '' };
  });
  check(b.child, 'mm: ребёнок родился', b);
  if (b.child) {
    check(b.months >= 15 && b.months <= 16, 'mm: срок — программа 6 мес. + беременность 9 мес.', b.months);
    check(b.parents.includes('player') && b.parents.includes(b.pid), 'mm: в древе два отца (kinGraph274)', b.parents);
    check(JSON.stringify(b.child.birth49.parents) === JSON.stringify([b.pid]) && b.child.origin.via === 'surrogacy' && b.child.origin.bio === b.pid, 'mm: по крови — выбранный отец (birth49, origin27519)', b.child);
    check(b.child.nameParents && b.child.nameParents.includes('player') && b.child.nameParents.includes(b.pid) && b.child.surname && b.child.name.endsWith(b.child.surname), 'mm: фамилия по правилам (родители для имени — оба)', b.child);
    check([b.mySurname, b.partnerSurname].some(x => x && b.child.surname.includes(String(x).split(' ')[0].slice(0, 4))), 'mm: фамилия ребёнка — от родителей', b);
    check(/усыновление|один отец|оба/.test(b.docs || ''), 'mm: запись «Документы ребёнка» по закону страны', b.docs);
    check(b.titles.includes('Суррогатная мать ждёт ребёнка'), 'mm: запись о беременности суррогатной матери', b.titles);
    check(/Сын|Дочь/.test(b.kin), 'mm: «Кто это» — сын/дочь', b.kin);
    // Второй отец в Нидерландах (программа за границей) — через усыновление; через полгода суд его оформляет.
    const court = await pg.evaluate(id => { __adv(8); const c = s.people.find(q => q.origin27519 && q.parentId === id && q.origin27519.via === 'surrogacy');
      return { legal: c && c.origin27519.legal, log: s.log.find(e => e.title === 'Суд оформил родительство')?.text }; }, b.pid);
    check(court.log && court.legal && court.legal.every(x => !/:/.test(x)) && court.legal.length === 2, 'mm: через полгода «Суд оформил родительство», оба по документам', court);
  }
  // Пара женщин: вынашивает партнёрша, 24 месяца без NaN.
  const f = await pg.evaluate(() => {
    const pid = __setup('ff', 5e5); draft27519.carrier = pid; donorMenu27519(); const o = __last.opts.find(o => /^Начать цикл · /.test(o.label) && !o.disabled); __close();
    if (!o) return { none: true };
    o.fn(); s.clock.tasks.find(t => t.kind === 'parent27519').probability = 1;
    const before = new Set(s.people.map(q => q.id)); const bad = [];
    for (let m = 0; m < 24; m++) { __adv(1); for (const k of ['cash', 'health', 'mood', 'energy']) if (s[k] !== undefined && !Number.isFinite(s[k])) bad.push(m + ':' + k); }
    const child = s.people.find(q => !before.has(q.id) && q.role === 'Ребенок');
    return { pid, bad, child: child && { birth49: child.birth49, origin: child.origin27519, parentId: child.parentId }, docs: s.log.find(e => e.title === 'Документы ребёнка')?.text };
  });
  check(!f.none && f.child && f.child.birth49.parents[0] === f.pid && f.child.parentId === f.pid, 'ff: ребёнок родной выносившей партнёрше', f);
  check(f.child && /две мамы/.test(f.docs || ''), 'ff: в Нидерландах две мамы в свидетельстве', f.docs);
  check(f.bad && !f.bad.length, 'ff: 24 месяца без NaN', f.bad);
  // Старое сохранение: начатое ЭКО (задача 'fertility' без полей 275.19) доходит до конца прежним путём.
  const old = await pg.evaluate(() => {
    const pid = __setup('mf');
    s.clock.tasks.push({ id: 'fertility-old', kind: 'fertility', method: 'ivf', parentId: pid, probability: 1, country: s.country, duration: 3, progress: 1, hours: 3, label: 'Цикл ЭКО', state: 'running' });
    reproductionMenu65(); const busy = __opts().find(o => o.label === 'ЭКО / донорская помощь'); __close();
    fertilityMenu('ivf'); const t = __last.text; __close();
    const before = new Set(s.people.map(q => q.id)); let m = 0;
    while (m < 16 && !s.people.some(q => !before.has(q.id) && q.role === 'Ребенок')) { __adv(1); m++; }
    const child = s.people.find(q => !before.has(q.id) && q.role === 'Ребенок');
    return { busy, text: t, m, child: child && { birth49: child.birth49, origin: child.origin27519 } };
  });
  check(old.child && JSON.stringify(old.child.birth49.parents.length) === '2' && !old.child.origin, 'старое ЭКО: ребёнок родился прежним путём, оба родителя по крови', old);
  check(!/игров|условные/.test(old.text || ''), 'ЭКО: текст окна без «игровых коэффициентов»', old.text);
  check(!errors.length, 'рождение: без ошибок страницы', errors);
  await ctx.close();
}

// Замечания проверки Опус xhigh (rev27519): отмена и пауза, занятость при итоге, усыновление одним, записи, шанс пары
// женщин, кафала, часы ЭКО, законы (Турция, суд в Великобритании, Россия, Мексика).
async function reviewChecks(browser) {
  const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 9 });
  const r = await pg.evaluate(() => {
    const out = {};
    // 1. Отмена — через подтверждение, пауза — нельзя.
    __setup('mm'); surrogacyMenu27519(); __last.opts.find(o => o.label === 'Начать программу · в США').fn(); __close();
    const t = s.clock.tasks.find(t => t.kind === 'parent27519');
    cancelTask(t.id); out.confirm = { title: __last.title, text: __last.text, opts: __opts().map(o => o.label), still: s.clock.tasks.includes(t), cost: money(t.cost) };
    __last.opts.find(o => o.label === 'Оставить').fn(); __close(); out.kept = s.clock.tasks.includes(t);
    pauseTask05(t.id); out.paused = t.state === 'paused';
    out.list = /disabled[^>]*>Приостановить/.test(taskList05());
    cancelTask(t.id); __last.opts.find(o => o.label === 'Отменить программу').fn(); __close(); out.cancelled = !s.clock.tasks.includes(t);
    // 2. Итог программы, когда уже ждёте ребёнка, — переносится, а не пропадает.
    __setup('mm'); surrogacyMenu27519(); __last.opts.find(o => o.label === 'Начать программу · в США').fn(); __close();
    const t2 = s.clock.tasks.find(t => t.kind === 'parent27519'); t2.probability = 1;
    s.familyLife.birth = { parentId: null, method: 'adoption', due: s.clock.ticks + t2.duration + 2 };
    __adv(t2.duration + 1); out.held = { still: s.clock.tasks.includes(t2), held: t2.held27519 || 0 };
    __adv(4); out.after = { via: s.familyLife.birth?.via27519, still: s.clock.tasks.includes(t2) };
    // 3. Самостоятельное усыновление у пары мужчины и женщины — без согласия партнёра и где бы он ни жил.
    const pid = __setup('mf'); const p = living(pid); p.country = 'us'; p.childrenWish = 'no'; p.childConsent = false;
    out.single = adoptWhy27519(pair27519(), 'single'); out.pair = adoptWhy27519(pair27519(), 'pair');
    adoptionMenu65(); out.singleBtn = __opts().find(o => /^Подать заявку самостоятельно/.test(o.label)); __close();
    // 5. Пара женщин: игроку 46, партнёрше 33 — шанс и подпись по партнёрше.
    const fid = __setup('ff'); s.age = 46; living(fid).age = 33; reproductionMenu65();
    out.ff = { hint: __opts().find(o => o.label === 'ЭКО / донорская помощь')?.hint, chance: Math.round(donorChance27519(fid) * 100) }; __close();
    draft27519 = {}; donorMenu27519(); out.ffDefault = draft27519.carrier === fid; __close();
    // 7. Часы недели: вынашиваете вы — 3 ч, партнёрша — 0.
    __setup('ff'); draft27519.carrier = 'player'; startDonor27519('nl'); out.hoursMe = s.clock.tasks.find(t => t.kind === 'parent27519')?.hours;
    const id2 = __setup('ff'); draft27519.carrier = id2; startDonor27519('nl'); out.hoursHer = s.clock.tasks.find(t => t.kind === 'parent27519')?.hours;
    // 6. Кафала: женщине до 2020 года в Египте — «одной женщине».
    const cc = s.country, yr = s.year; __setup('f'); s.country = 'eg'; s.year = 2015;
    out.kafalaF = adoptWhy27519(pair27519(), 'single'); s.gender = 'm'; out.kafalaM = adoptWhy27519(pair27519(), 'single');
    // Законы.
    s.year = 2026; s.country = 'tr'; __setup('mm'); s.country = 'tr'; out.tr = surrWhy27519(pair27519(), 'us');
    s.country = 'uk'; out.uk = { mode: secondMode27519('mm', 'uk'), row: second27519({ kind: 'mm' }, 'uk').value, legal: legal27519({ parentId: pid, bio27519: 'player', comp27519: 'mm', dest27519: 'uk', via27519: 'surrogacy' }) };
    out.ru = law27519('ru', 2015).surr.m; out.mx = law27519('mx', 2000).surr.mf;
    s.country = cc; s.year = yr;
    // 4. Начало пути — не обязательная запись (пишется как прямое действие), итоги — обязательные.
    const must = recordRules277.filter(([k]) => k === 'must').flatMap(([, c]) => [].concat(c.t || []));
    out.must = ['Донорское ЭКО', 'Программа суррогатного материнства', 'Заявка на усыновление'].filter(x => must.includes(x));
    out.mustKeep = ['Суррогатная мать ждёт ребёнка', 'Документы ребёнка', 'Суд оформил родительство'].every(x => must.includes(x));
    return out;
  });
  check(r.confirm.title === 'Отменить программу?' && r.confirm.text.includes(r.confirm.cost) && r.confirm.still && r.confirm.opts.join('|') === 'Отменить программу|Оставить', 'отмена программы — через подтверждение с суммой', r.confirm);
  check(r.kept && !r.paused && r.list && r.cancelled, '«Оставить» — программа идёт; паузы нет (кнопка серая); «Отменить программу» — отменяет', r);
  check(r.held.still && r.held.held > 0, 'итог программы при другой беременности — перенесён, задача на месте', r.held);
  check(r.after.via === 'surrogacy' && !r.after.still, 'после рождения первого ребёнка — беременность суррогатной матери', r.after);
  check(r.single === '' && r.pair !== '' && r.singleBtn && !r.singleBtn.disabled, 'самостоятельное усыновление — без согласия и места партнёра', r);
  check(r.ff.hint && r.ff.hint.includes('вынашивать может только') && r.ff.hint.includes('шанс ' + r.ff.chance + '%') && r.ffDefault, 'пара женщин: шанс и подпись — у той, кто может вынашивать', r.ff);
  check(r.hoursMe === 3 && r.hoursHer === 0, 'донорское ЭКО: 3 ч в неделю, если вынашиваете вы; 0 — если партнёрша', r);
  check(/одной женщине/.test(r.kafalaF) && /одному мужчине/.test(r.kafalaM), 'кафала: отказ по полу', r);
  check(/наказывают/.test(r.tr), 'Турция: программа за границей закрыта', r.tr);
  check(r.uk.mode === 'order' && /суда/.test(r.uk.row) && /:order$/.test(r.uk.legal[1]), 'Великобритания: родителей записывает суд после родов', r.uk);
  check(r.ru === 'none' && r.mx === 'commercial', 'Россия: одному мужчине — нет; Мексика: с 1997 (Табаско)', r);
  check(!r.must.length && r.mustKeep, 'начало пути — не в обязательных, итоги — обязательные', r);
  check(!errors.length, 'замечания: без ошибок страницы', errors);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const cc of ['nl', 'us', 'jp', 'ru', 'it']) await countryChecks(browser, cc);
    await birthChecks(browser);
    await reviewChecks(browser);
  } catch (e) { check(false, 'прогон', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
