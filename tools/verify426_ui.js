// Проверки сборки 426 «Интерфейс: хвосты» (fixes426-data.js, fixes426.js, fixes426.css, правка oil39313.js).
//   node tools/verify426_ui.js           — без сервера, игра раздаётся с диска (с индексом цен 294)
//   INF=off node tools/verify426_ui.js   — без индекса цен и вклада
//   BASE=1 — index.html без fixes426*, oil39313.js из REF (по умолчанию feaab21b): проверки того, что делает сборка, падают.
//   SHOTS=папка — снимки «Людей», вакансий, карточки и шапки.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '', REF = process.env.REF || 'feaab21b';
const RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? RAW.replace(/<script src="fixes426[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="fixes426\.css[^"]*">/g, '') : RAW;
const OLD39313 = BASE ? cp.execFileSync('git', ['-C', ROOT, 'show', REF + ':oil39313.js']) : null;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };
const settle = pg => pg.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 40))));
const shot = async (pg, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, name + '.png') }); } };

async function page(browser, { seed = 42600, country = 'ru', age = '18', gender = 'f', viewport = { width: 1440, height: 900 }, theme = 'day', flags = {}, born = true } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, theme, flags]) => { if (inf === 'off') window.__inf294Off = true; try { localStorage.setItem('life393-theme', theme); } catch (e) {} for (const k in flags) window[k] = flags[k]; }, [process.env.INF || '', theme, flags]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : BASE && rel === 'oil39313.js' ? OLD39313 : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  if (!born) return { pg, ctx, errors };
  await det.beforeBirth(pg);
  await pg.evaluate(([seed, country, age, gender]) => {
    try { window.localStorage.removeItem('life403-learn'); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__grow = (to) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; s.job = null; s.cash = c().cost * 20; s.illness = null; };
    window.__person = (role, age, gender, extra = {}) => { const p = person(role, age, gender); p.city18 = residenceCity(); Object.assign(p, extra); s.people.push(p); enrichPerson(p); return p; };
    window.__pure = fn => { const before = JSON.stringify(s), R = Math.random; let calls = 0; Math.random = () => { calls++; return R(); }; let out; try { out = fn(); } finally { Math.random = R; } return { out, calls, same: before === JSON.stringify(s) }; };
    window.__people = () => { tab = 'people'; render(); document.querySelectorAll('.center .relationship-groups details').forEach(d => d.open = true); };
    window.__card = id => document.querySelector('.center article.person-card[data-npc-id="' + id + '"]');
    window.__acts = id => { const a = __card(id); if (!a) return null; return { btns: [...a.querySelectorAll('.act426>button')].map(b => ({ t: b.textContent, dis: b.disabled, vis: b.getClientRects().length > 0 })), why: [...a.querySelectorAll('.why426>span')].map(x => x.textContent) }; };
    window.__ids = () => [...document.querySelectorAll('#contact-results64 article.person-card')].map(a => a.getAttribute('data-npc-id')).sort();
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 0. Подключение ----------
  {
    const list = order.scripts(INDEX);
    check(list.includes('fixes426-data.js') && list.indexOf('fixes426.js') === list.indexOf('fixes426-data.js') + 1, '0. fixes426-data.js и fixes426.js подключены');
    check(list.indexOf('fixes420.js') >= 0 && list.indexOf('fixes420.js') < list.indexOf('fixes426-data.js') && order.tail(list, 'fixes426.js', 'fixes27590.js'), '0. после fixes420.js, перед fixes27590*.js');
    check(/fixes418\.css[^"]*">.*fixes426\.css\?v=426/.test(INDEX), '0. fixes426.css после fixes418.css');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(!BASE && ['fixes426-data.js', 'fixes426.js', 'fixes426.css'].every(f => assets.includes(f)), '0. новые файлы в offline-assets.json');
    check(!BASE && /life-offline-317\.(26[6-9]|2[7-9]\d|[3-9]\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш 317.266 или новее');
    check(!BASE && /'fixes426-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes426-data.js в LIVE_DATA text_audit');
  }
  const browser = await chromium.launch();
  const errs = [];

  // ---------- 1. «Люди»: фильтры ----------
  {
    const P = await page(browser, {});
    const r = await ev(P.pg, () => {
      __grow(30);
      const a = __person('Друг', 25, 'm', { contexts48: { 'work:x': 'colleague' } }), b = __person('Знакомый', 52, 'f', { social17: { circles: ['Соседи'], meetings: 1, last: s.clock.ticks } });
      const ex = __person('Бывший партнер', 31, 'm'), far = __person('Знакомый', 33, 'm', { city18: 'Москва' });
      __people();
      const out = { has: !!document.querySelector('details.more426'), labels: [...document.querySelectorAll('.filters426 label')].map(l => (l.querySelector('input') ? l.textContent : l.firstChild.textContent).trim()), a: a.id, b: b.id, ex: ex.id, far: far.id, all: __ids().length };
      const run = (key, value) => __pure(() => { updateContacts426(key, value); return __ids(); });
      const expect = f => s.people.filter(f).map(p => p.id).sort();
      const one = (key, value, f) => { const x = run(key, value); const got = x.out, want = expect(f); const res = { ok: JSON.stringify(got) === JSON.stringify(want), got: got.length, want: want.length, pure: x.same && x.calls === 0, sections: !document.querySelector('#contact-results64 details[data-ui-key^="people-"]') && !!document.querySelector('#contact-results64 .contact-group64'), count: document.querySelector('#contact-results64 [role="status"]').textContent }; resetContacts64(); return res; };
      try {
        out.sex = one('sex426', 'f', p => p.gender === 'f');
        out.age = one('age426', '45', p => p.age >= 45 && p.age <= 59);
        out.kinF = one('kin426', 'family', p => ['Мать', 'Отец', 'Брат', 'Сестра', 'Бабушка', 'Дедушка', 'Тетя', 'Дядя', 'Родственник'].includes(p.role));
        out.kinX = one('kin426', 'ex', p => p.role === 'Бывший партнер');
        out.met = one('met426', 'work', p => Object.keys(p.contexts48 || {}).some(k => k.startsWith('work:')));
        out.metN = one('met426', 'neighbors', p => (p.social17?.circles || []).includes('Соседи'));
        out.bond = one('bond426', '60', p => p.alive && Math.round(p.inner?.affection || p.bond || 0) >= 60);
        out.date = one('date426', '1', p => p.alive && !(typeof archived27527 === 'function' && archived27527(p)) && p.age >= 18 && !relative2757(p) && !meetingWhy53(p, 'dateWalk').length);
        updateContacts426('sex426', 'm'); updateContacts426('age426', '18');
        out.two = JSON.stringify(__ids()) === JSON.stringify(expect(p => p.gender === 'm' && p.age >= 18 && p.age <= 29));
        out.word = document.querySelector('.more426>summary small').textContent;
        render(); out.keep = document.querySelector('#contact-sex426').value === 'm' && document.querySelector('#contact-age426').value === '18';
        document.querySelector('.more426').open = true;
        [...document.querySelectorAll('.contact-filters64 button')].find(x => x.textContent === 'Сбросить').click();
        out.reset = __ids().length === out.all && document.querySelector('#contact-sex426').value === '' && !contactState64().sex426;
        out.name = contactState64().name;
        updateContacts426('kin426', 'ex'); updateContacts64('name', 'zzzz'); out.none = /Никого не найдено/.test(document.querySelector('#contact-results64').textContent); resetContacts64();
      } catch (e) { out.err = String(e); }
      return out;
    });
    check(r.has, '1. «Ещё фильтры» в «Людях»', r);
    check(JSON.stringify(r.labels) === JSON.stringify(['Пол', 'Возраст', 'Кто', 'Где познакомились', 'Близость', 'Можно позвать на свидание']), '1. пол, возраст, кто, где познакомились, близость, свидание', r.labels);
    for (const [k, t] of [['sex', 'пол'], ['age', 'возраст'], ['kinF', 'родные'], ['kinX', 'бывшие'], ['met', 'работа'], ['metN', 'соседи'], ['bond', 'близость от 60'], ['date', 'можно позвать на свидание']]) check(r[k]?.ok && r[k].want > 0, '1. фильтр «' + t + '» — ровно те люди', r[k] || r);
    check(['sex', 'age', 'met', 'date'].every(k => r[k]?.pure), '1. фильтры не пишут s и не тратят Math.random', r.err || r);
    check(r.sex?.sections && /Показано: \d+ из \d+/.test(r.sex.count), '1. с фильтром разделы открыты, счётчик верный', r.sex);
    check(r.two && /мужчины · 18–29/i.test(r.word) && r.keep, '1. два фильтра вместе, слова в строке «Ещё фильтры», переживают отрисовку', r);
    check(r.reset && r.name === '', '1. «Сбросить» убирает и новые фильтры; поле имени не тронуто', r);
    check(r.none, '1. никого — «Никого не найдено»', r.err || '');
    await ev(P.pg, () => { __people(); document.querySelector('.more426').open = true; document.querySelector('.more426').scrollIntoView(); });
    await settle(P.pg); await shot(P.pg, 'people-filters');
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 2. «Люди»: погулять и свидание ----------
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const w = viewport.width;
    const P = await page(browser, { viewport, seed: 42601 });
    const r = await ev(P.pg, () => {
      __grow(30);
      const mom = s.people.find(p => p.role === 'Мать' && p.alive); mom.city18 = residenceCity();
      s.orientation = 'hetero'; const fr = __person('Друг', 29, s.gender === 'f' ? 'f' : 'm', { orientation: 'hetero' });
      const ok = __person('Друг', 29, s.gender === 'f' ? 'm' : 'f', { orientation: 'hetero' });
      const far = __person('Знакомый', 30, 'm', { city18: 'Москва' });
      const kid = __person('Знакомый', 9, 'f');
      const out = { ids: { mom: mom.id, fr: fr.id, ok: ok.id, far: far.id, kid: kid.id } };
      contactResults64(); // прежние карточки один раз меняют реплики по возрасту (characters43) — не часть сборки
      const pure = __pure(() => contactResults64()); out.pure = pure.same && pure.calls === 0;
      __people(); if (innerWidth < 700) panelSelect('center'); __people();
      for (const k of Object.keys(out.ids)) out[k] = __acts(out.ids[k]);
      out.whyFr = meetingWhy53(fr, 'dateWalk').join('; '); out.whyFar = meetingWhy53(far, 'park255').join('; ');
      out.left = document.querySelectorAll('.left .act426').length;
      out.sw = document.documentElement.scrollWidth <= innerWidth;
      return out;
    });
    const btn = (x, t) => x?.btns.find(b => b.t === t);
    check(r.pure, `2 (${w}). список с кнопками не пишет s и не тратит Math.random`, r);
    check(btn(r.mom, 'Позвать погулять') && !btn(r.mom, 'Позвать погулять').dis && btn(r.mom, 'Позвать погулять').vis && !btn(r.mom, 'На свидание'), `2 (${w}). маме — «Позвать погулять», свидания нет`, r.mom || r);
    check(btn(r.ok, 'Позвать погулять')?.dis === false && btn(r.ok, 'На свидание')?.dis === false, `2 (${w}). подруге или другу другого пола — обе кнопки живые`, r.ok);
    check(btn(r.fr, 'На свидание')?.dis === true && r.fr.why.some(x => x === 'Свидание: ' + r.whyFr) && /совместимост/.test(r.whyFr), `2 (${w}). нельзя на свидание — серая с причиной из игры`, [r.fr, r.whyFr]);
    check(btn(r.far, 'Позвать погулять')?.dis === true && btn(r.far, 'На свидание')?.dis === true && /живёт в другом городе/.test(r.whyFar) && r.far.why.some(x => x === 'Погулять и свидание: ' + r.whyFar), `2 (${w}). в другом городе — обе серые одной строкой`, [r.far, r.whyFar]);
    check(btn(r.kid, 'Позвать погулять') && !btn(r.kid, 'На свидание'), `2 (${w}). ребёнку — без свидания`, r.kid);
    check(r.left === 0 && r.sw, `2 (${w}). в левой колонке кнопок нет; вбок не прокручивается`, r);
    await settle(P.pg); await ev(P.pg, id => { __card(id)?.scrollIntoView({ block: 'center' }); }, r.ids?.ok); await settle(P.pg); await shot(P.pg, 'people-acts-' + w);
    const click = await ev(P.pg, id => {
      const R = Math.random; Math.random = () => 0;
      try { __card(id).querySelector('.walk426').click(); } finally { Math.random = R; }
      const t = s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === id);
      const a = __acts(id);
      return { kind: t?.meeting53, after: a?.btns.find(b => b.t === 'Позвать погулять')?.dis, why: a?.why, open: $('#modal').open };
    }, r.ids?.ok);
    check(click.kind === 'park255' && click.after === true && /уже назначена|следующей/i.test((click.why || []).join(' ')), `2 (${w}). нажатие «Позвать погулять» — дело «Погулять в парке», кнопка серая с причиной`, click);
    const date = await ev(P.pg, id => { __card(id)?.querySelector('.date426'); __people(); const b = __card(id).querySelector('.date426'); if (b.disabled) return { dis: true, why: __acts(id).why }; b.click(); return { title: $('#modal h2')?.textContent || '', opts: $('#modal').innerText.includes('Свидание на прогулке') }; }, r.ids?.ok);
    check(date.title === 'Свидания' && date.opts || date.dis, `2 (${w}). «На свидание» открывает окно свиданий (или уже занят — серая)`, date);
    await ev(P.pg, () => __close());
    errs.push(...P.errors); await P.ctx.close();
  }
  // подросток
  {
    const P = await page(browser, { seed: 42602, age: '0' });
    const r = await ev(P.pg, () => {
      const d = 15 - s.age; s.age = 15; s.birthYear = s.year - 15; for (const p of s.people) p.age += d; s.orientation = 'hetero';
      const f = __person('Друг', 15, s.gender === 'f' ? 'm' : 'f', { orientation: 'hetero' });
      __people();
      const a = __acts(f.id), why = typeof teenWhy68 === 'function' ? teenWhy68(f, 'walk') : null, elig = !!(teenEligible54(f) || teenExisting54(f));
      let title = '';
      const b = __card(f.id)?.querySelector('.date426'); if (b && !b.disabled) { b.click(); title = $('#modal h2')?.textContent || ''; }
      return { a, why, elig, title };
    });
    const b = r.a?.btns.find(b => b.t === 'На свидание');
    check(r.a?.btns.some(b => b.t === 'Позвать погулять'), '2. подросток: «Позвать погулять» ровеснику', r);
    check(r.elig ? !!b && (b.dis ? r.a.why.some(x => x.includes(r.why)) : /Встречи · /.test(r.title)) : !b, '2. подросток: «На свидание» — прежнее подростковое окно или причина', r);
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 3. «Страна» в вакансиях — справка 391 ----------
  {
    const P = await page(browser, { viewport: { width: 390, height: 844 }, seed: 42603 });
    const r = await ev(P.pg, () => {
      __grow(30); tab = 'trajectory'; render(); openPath16('jobs'); panelSelect('center');
      const bg = [...document.querySelectorAll('.ref426')].map(b => ({ t: b.textContent, cc: (b.getAttribute('onclick') || '').match(/'(\w+)'/)?.[1], label: b.closest('label')?.querySelector('select')?.getAttribute('aria-label') }));
      openPath16('vacancies58'); document.querySelector('details.filters2732').open = true;
      const own = [...document.querySelectorAll('.ref426')].map(b => ({ t: b.textContent, label: b.closest('label')?.querySelector('select')?.getAttribute('aria-label'), vis: b.getClientRects().length > 0 }));
      filter16('country', 'de'); if (!document.querySelector('details.filters2732')) openPath16('vacancies58'); document.querySelector('details.filters2732').open = true;
      const de = document.querySelector('.ref426');
      const out = { bg, own, deText: de?.textContent, value: de?.closest('label')?.querySelector('select')?.value };
      // окно 391 само (и из «Документов и переезда») ставит choiceActive и заводит пустое s.romance18 — это не часть сборки
      const snap = () => JSON.stringify({ ...s, romance18: 0, clock: { ...s.clock, choiceActive: false } });
      const before = snap(), R = Math.random; let calls = 0; Math.random = () => { calls++; return R(); };
      de?.click(); Math.random = R;
      out.win = $('#modal').open ? $('#modal h2')?.textContent || '' : ''; out.pure = before === snap() && !calls;
      return out;
    });
    check(r.bg?.length === 1 && r.bg[0].t === 'Как здесь живут' && r.bg[0].label === 'Фоновый поиск · Страна' && r.bg[0].cc === 'ru', '3. фоновый поиск: «Как здесь живут» у страны', r);
    check(r.own?.length === 1 && r.own[0].t === 'Как здесь живут' && r.own[0].label === 'Страна' && r.own[0].vis, '3. вакансии: «Как здесь живут» у фильтра «Страна»', r.own);
    check(r.value === 'de' && r.deText === 'Как там живут' && /Германия/.test(r.win), '3. выбрана Германия — «Как там живут» открывает «Жизнь в стране · Германия»', r);
    check(r.pure, '3. окно справки не пишет s', r);
    await shot(P.pg, 'vacancy-ref');
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 4. Панели: строки под полосой ----------
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const w = viewport.width;
    const P = await page(browser, { viewport, seed: 42604 });
    await ev(P.pg, () => { __grow(35); tab = 'world'; render(); if (innerWidth < 700) panelSelect('center'); });
    await settle(P.pg);
    const top = await ev(P.pg, () => { const p = document.querySelector('.center.game-panel'), st = getComputedStyle(p, '::after'), r = p.getBoundingClientRect(); return { cls: p.classList.contains('under426'), content: st.content, pos: st.position, long: p.scrollHeight - p.clientHeight, bottom: r.bottom, sh: p.scrollHeight }; });
    check(top.long > 100 && top.cls && top.pos === 'sticky' && top.content !== 'none', `4 (${w}). ниже есть продолжение — полоса бумаги у края`, top);
    await shot(P.pg, 'band-' + w);
    await ev(P.pg, () => { const p = document.querySelector('.center.game-panel'); p.scrollTop = p.scrollHeight; });
    await settle(P.pg);
    const end = await ev(P.pg, () => { const p = document.querySelector('.center.game-panel'); return { cls: p.classList.contains('under426'), sh: p.scrollHeight, rest: p.scrollHeight - p.clientHeight - p.scrollTop, sw: p.scrollWidth - p.clientWidth }; });
    check(!end.cls && end.rest <= 2 && end.sw <= 0 && Math.abs(end.sh - top.sh) <= 2, `4 (${w}). долистали — полосы нет, высота не выросла`, [top, end]);
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 5. Шапка и часы на широком экране ----------
  {
    const P = await page(browser, { seed: 42605, flags: { __chg351On: true } });
    await ev(P.pg, () => { __grow(30); s.clock.running = false; try { advanceMonth(); } catch (e) {} __close(); s.clock.running = false; });
    const limits = { 701: 110, 768: 110, 820: 72, 1000: 72, 1001: 72, 1440: 72 };
    for (const [w, max] of Object.entries(limits)) {
      await P.pg.setViewportSize({ width: +w, height: 900 }); await ev(P.pg, () => render()); await settle(P.pg);
      const r = await ev(P.pg, () => {
        const h = document.querySelector('#app>header'), c = document.querySelector('.clock-bar'), cr = c.getBoundingClientRect();
        const out = [...c.querySelectorAll('button')].filter(b => { const q = b.getBoundingClientRect(); return q.width && (q.right > cr.right + 1 || q.left < cr.left - 1 || q.bottom > cr.bottom + 1 || q.top < cr.top - 1); }).map(b => b.textContent.trim());
        const st = h.querySelector('.save-status275')?.getBoundingClientRect();
        return { h: Math.round(h.getBoundingClientRect().height), c: Math.round(cr.height), out, sw: document.documentElement.scrollWidth, clip: c.scrollWidth - c.clientWidth, chip: !!document.querySelector('.chg351-chip')?.getClientRects().length, stat: st && st.width ? Math.round(st.bottom - h.getBoundingClientRect().bottom) : 0 };
      });
      check(r.h <= 52 && r.c <= max && !r.out.length && r.sw <= +w && r.clip <= 0 && r.chip && r.stat <= 0, `5 (${w}). шапка ≤52, часы ≤${max}, всё внутри, «Что изменилось» видно`, r);
      if (w === '768' || w === '1440') await shot(P.pg, 'top-' + w);
    }
    // телефон — как был
    await P.pg.setViewportSize({ width: 390, height: 844 }); await ev(P.pg, () => render()); await settle(P.pg);
    const m = await ev(P.pg, () => ({ h: Math.round(document.querySelector('#app>header').getBoundingClientRect().height), c: Math.round(document.querySelector('.clock-bar').getBoundingClientRect().height) }));
    check(m.h <= 46 && m.c <= 70, '5 (390). телефон: верх не изменился', m);
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 6. Карточка с двумя просьбами на 360×740 ----------
  {
    const P = await page(browser, { viewport: { width: 360, height: 740 }, seed: 42601 });
    const r = await ev(P.pg, () => {
      __grow(35);
      const mom = s.people.find(p => p.role === 'Мать' && p.alive); mom.age = 64; mom.city18 = residenceCity(); updateAging58(mom); mom.aging58.need = 3;
      for (const [id, n] of [['v426a', 4], ['v426b', 2]]) generations58().requests.push({ id, person: mom.id, status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + n, title: mom.name + ': нужна помощь в быту' });
      s.pending = []; closeModal(); personDetail(mom.id);
      const d = $('#modal'), box = d.getBoundingClientRect(), more = d.querySelector('.set273 button');
      return { n: asks2731(mom).length, more: Math.round(more.getBoundingClientRect().bottom), bottom: Math.round(Math.min(box.bottom, innerHeight)), main: [...d.querySelectorAll('.main273 button')].length, sw: d.scrollWidth - d.clientWidth };
    });
    check(r.n >= 2 && r.main >= 1 && r.more <= r.bottom - 4 && r.sw <= 0, '6. 360×740, две просьбы: «Ещё» на первом экране', r);
    await shot(P.pg, 'card-360');
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 7. Плашка имени на «Новой жизни» ----------
  for (const [w, h] of [[360, 740], [390, 844]]) {
    const P = await page(browser, { viewport: { width: w, height: h }, born: false });
    await ev(P.pg, () => { s = null; intro(); }); await P.pg.waitForTimeout(300);
    const r = await ev(P.pg, () => {
      const e = document.querySelector('.nm39313'); if (!e) return null;
      const t = [...e.childNodes].length, txt = e.textContent;
      const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let lines = null;
      for (let n; (n = walker.nextNode());) { const i = n.textContent.indexOf('с рождения'); if (i < 0) continue; const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 'с рождения'.length); lines = g.getClientRects().length; }
      return { txt, lines, t };
    });
    check(r && r.txt === 'Имя — по воле случая · с рождения' && r.lines === 1, `7 (${w}). «с рождения» не рвётся, текст прежний`, r);
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await P.pg.locator('.nm39313').screenshot({ path: path.join(SHOTS, 'plaque-' + w + '.png') }); }
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 8. «География»: выбранная страна в цветах «Масла» ----------
  for (const theme of ['day', 'night']) {
    const P = await page(browser, { seed: 42606, theme });
    const r = await ev(P.pg, () => { __grow(30); tab = 'world'; render(); atlasOpen89(s.country); const svg = document.querySelector('.geo3931 svg.atlas-map89'); if (!svg) return null; const land = svg.querySelector('path.atlas-land89'); return { bg: getComputedStyle(svg).backgroundColor, land: getComputedStyle(land).fill, city: document.querySelectorAll('.geo3931 .atlas-city89').length }; });
    check(r && r.bg !== 'rgb(231, 236, 236)' && r.land !== 'rgb(211, 216, 204)' && r.city >= 1, `8 (${theme}). карта и города выбранной страны — цветами темы`, r);
    await shot(P.pg, 'geo-' + theme);
    errs.push(...P.errors); await P.ctx.close();
  }

  // ---------- 9. Дом у родителей: район один и тот же (мелочь 275.13) ----------
  {
    const bad = [];
    for (const [country, seed] of [['ru', 42610], ['de', 42611], ['nl', 42612], ['us', 42613], ['kz', 42614], ['br', 42615]]) {
      const P = await page(browser, { country, seed });
      const r = await ev(P.pg, () => {
        const panel = [...document.querySelectorAll('.right section')].find(x => /Дом/.test(x.querySelector('h3')?.textContent || ''))?.innerText || '';
        currentHomeMenu59(); const rows = $('#modal').innerText.split('\n'); closeModal();
        const i = rows.findIndex(x => x.trim() === 'Район' || x.startsWith('Район\t'));
        const win = i < 0 ? '' : (rows[i].split('\t')[1] || rows[i + 1] || '').trim();
        return { mode: s.housing.mode, win, ok: !!win && panel.includes(win) };
      });
      if (r.mode === 'parents' && !r.ok) bad.push([country, r]);
      errs.push(...P.errors); await P.ctx.close();
    }
    check(!bad.length, '9. 18 лет у родителей: район в «Доме» и в окне дома один (не воспроизводится после 288)', bad);
  }

  await browser.close();
  check(!errs.length, 'без ошибок страницы', errs.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
