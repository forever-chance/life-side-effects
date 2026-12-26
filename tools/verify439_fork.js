// Проверки сборки 439 «Вернуться к развилке» (fork439-data.js, fork439.js).
//   node tools/verify439_fork.js            — с индексом цен 294 и базой 304
//   INF=off node tools/verify439_fork.js    — без индекса
//   STORE=off — прежнее хранилище (localStorage)
//   BASE=1 — index.html без fork439*: проверки нового поведения падают.
//   OLD_REF=коммит — прежняя сборка для отката (по умолчанию dabe9935 — 436, до 439).
// Под navigator.webdriver новое поведение включает window.__fork439On.
//  0. Порядок файлов, офлайн-список, кэш, номер сборки, сборка наверху CLAUDE.md.
//  1. Жизнь 4 года с развилкой: в списке «Вернуться к развилке» — копия до решения, «вернётесь в …, за N до решения»;
//     подтверждение; возврат — новая ветка, прежний ход — в ранних копиях («перед возвратом» и годовые прежней ветки),
//     пометка s.fork439, одна запись «Возврат к развилке».
//  2. Подсказка «В прошлый раз вы выбрали …» в окне того же вида, не в чужом окне; после нового решения — нет.
//  3. Обновление страницы: та же ветка, пометка, запись не повторяется.
//  4. Итоги 309: кнопка у развилки, серая с причиной без копии; «Персонажи» — «Вернуться к развилке…» у завершённой
//     жизни; копия перед развилкой не прореживается у завершённой жизни.
//  5. Без флага под webdriver: s и ранние копии как без файлов 439.
//  6. Откат на прежнюю сборку и обратно.
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const STRIP = h => h.replace(/<script src="fork439(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? STRIP(INDEX0) : INDEX0;
const OLD_REF = process.env.OLD_REF || 'dabe9935';
const OLD_INDEX = (() => { try { return require('child_process').execSync(`git -C "${ROOT}" show ${OLD_REF}:index.html`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } })();
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
async function section(name, fn) { if (ONLY && !ONLY.includes(name.split('.')[0])) return; try { await fn(); } catch (e) { check(false, name + ' — раздел прерван', String(e && e.message || e).split('\n')[0].slice(0, 300)); } }
const KNOWN_ERRORS = /clubsCatalog19|reading 'name'/;

async function context(browser, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || '');
  if (o.flag !== false) await ctx.addInitScript(() => { window.__fork439On = true; });
  if (o.det) await det.install(ctx, { seed: o.det });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const old = o.old && o.old();
    if (rel === 'index.html') return r.fulfill({ status: 200, body: old ? OLD_INDEX : o.strip ? STRIP(INDEX) : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  return ctx;
}
const BOOTED = "typeof start==='function'&&document.readyState==='complete'&&(typeof store304==='undefined'||store304.mode==='ls'||store304.booted)";
function helpers() {
  window.__quiet = () => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} };
  window.__flush = () => { save(); if (typeof flushSave264 === 'function') flushSave264(); };
  window.__idle = async () => { await new Promise(r => setTimeout(r, 30)); if (typeof store304 !== 'undefined' && store304.mode === 'idb') await store304.idle(); };
  window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s && (s.pending = []); };
  window.__month = n => { for (let i = 0; i < (n || 1) && !s.dead; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} } } s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; };
  window.__years = async n => { for (let i = 0; i < 12 * n && !s.dead; i++) { __month(1); if (i % 6 === 5) { __flush(); await new Promise(r => setTimeout(r, 5)); } } __flush(); await __idle(); };
  window.__born = (c, seed) => { s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', c); set('startAge', '18'); if (seed) Math.random = seeded269(seed); start(); __quiet(); __close(); s.clock.running = false; };
  window.__modal = () => ({ open: $('#modal').open, title: document.querySelector('#modal h2')?.textContent || '', text: document.querySelector('#modal')?.textContent || '', opts: [...document.querySelectorAll('#modal .options button')].map(b => ({ t: b.textContent.trim(), d: b.disabled })) });
  window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(b.textContent.trim()) && !b.disabled); if (!b) return false; b.click(); return true; };
  window.__points = id => { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('life-point27574-' + (id || s.saveId) + '@')) out.push(k); } return out.sort(); };
  window.__fork = () => { const r = put306('job', { pick: { t: 'Курьер', e: 'Тестовая компания' }, alt: [{ stay: 1, none: 1 }], by: 'player' }); __flush(); return r && { i: r.i, t: r.t, k: r.k }; };
}
async function openPage(ctx) {
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.__errors = errors;
  await pg.goto('https://game.local/index.html');
  await pg.waitForFunction(BOOTED, null, { timeout: 60000 });
  await pg.evaluate(helpers);
  return pg;
}
async function reload(pg) { await pg.reload(); await pg.waitForFunction(BOOTED, null, { timeout: 60000 }); await pg.evaluate(helpers); await pg.waitForTimeout(300); }
const errs = pg => pg.__errors.filter(e => !KNOWN_ERRORS.test(e));

(async () => {
  // ---------- 0. статика ----------
  await section('0. статика', async () => {
    const idx = INDEX0;
    const a = idx.indexOf('fork439-data.js'), b = idx.indexOf('fork439.js'), c = idx.indexOf('fixes433.js'), d = idx.indexOf('fixes27590-data.js');
    check(c > 0 && a > c && b > a && d > b, '0. fork439-data.js и fork439.js — после fixes433.js, перед fixes27590*.js');
    check(/fork439:\s*439/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.fork439 = 439');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fork439.js') && assets.includes('fork439-data.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()), '0. файлы — в offline-assets.json, список отсортирован');
    const w = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), m = /life-offline-317\.(\d+)/.exec(w);
    check(m && +m[1] >= 295, '0. кэш offline-worker.js не ниже 317.295', m && m[0]);
    const L = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8'), bm = /build414=\{name:'(\d+)'[^}]*cache:'317\.(\d+)'/.exec(L);
    check(bm && +bm[1] >= 439 && m && bm[2] === m[1], '0. build414 — 439 или новее, кэш как в offline-worker.js', bm && bm[0]);
    const top = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0];
    check(/439 «Вернуться к развилке»/.test(top), '0. сборка 439 — в верхнем абзаце CLAUDE.md');
    check(/fork439-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fork439-data.js — в LIVE_DATA text_audit');
    const src = fs.readFileSync(path.join(ROOT, 'fork439.js'), 'utf8');
    check(!/^(let|var) /m.test(src) && !/Math\.random\s*[(=]/.test(src) && !/\(\?<[!=]/.test(src), '0. без верхних let/var, Math.random и lookbehind');
  });

  const browser = await chromium.launch();
  let id = null, F = null;

  // ---------- 1–3. возврат, подсказка, обновление ----------
  await section('1. возврат к развилке', async () => {
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(async () => { localStorage.clear(); __born('ru', 4391); await __years(2); __month(5); });
    F = await pg.evaluate(() => __fork());
    await pg.evaluate(async () => { await __years(2); });
    const pre = await pg.evaluate(() => ({ id: s.saveId, t: s.clock.ticks, b: s.branch27574 || '', ys: __points().filter(k => k.split('@')[1][0] === 'y').length }));
    id = pre.id;
    check(F && pre.ys >= 3, '1. жизнь 4 года: развилка в журнале, годовые копии есть', { F, pre });
    // «Траектория»: кнопка
    const traj = await pg.evaluate(() => { try { return trajectoryView16().includes('fork439-list'); } catch (e) { return String(e); } });
    check(traj === true, '1. «Траектория» — «Вернуться к развилке…»', traj);
    const sel = await pg.evaluate(() => {
      const lf = put306('moveCity', { pick: { city: 'Где-то' }, by: 'life', k: 'moveCity|t439' });
      const pk = put306('promo', { pick: { t: 'Старший' }, by: 'player', k: 'promo|t439' });
      const ids = top439(s, 30).map(x => x.i);
      const out = { life: !!lf && !ids.includes(lf.i), promo: !!pk && !ids.includes(pk.i), why: lf ? state439(s.saveId, s, lf).why : '' };
      s.forks306.list = s.forks306.list.filter(q => q !== lf && q !== pk);
      const ys = points27574(s.saveId).filter(p => p.kind === 'y').sort((a, b) => a.t - b.t);
      const first = ys[0], second = ys[1];
      out.lead = lead439(s, { kind: 'wed', ctx: { cc: 'ru' } });
      const a = point439(s.saveId, s, { t: second.t + 2, kind: 'wed', ctx: { cc: 'ru' } });
      const b = point439(s.saveId, s, { t: first.t + 2, kind: 'wed', ctx: { cc: 'ru' } });
      out.early = a && a.t === first.t && !a.late; out.late = b && b.t === first.t && b.late === true;
      out.st = state439(s.saveId, s, { t: first.t + 2, kind: 'wed', by: 'player', ctx: { cc: 'ru' } });
      return out;
    });
    check(sel.life && sel.promo && /не вы/.test(sel.why), '1. в списке только решения игрока (без повышений и решений «жизни»), чужое — серое с причиной', sel);
    check(sel.lead >= 5 && sel.early && sel.late && sel.st.ok && sel.st.late, '1. отступ по виду: свадьба — копия до помолвки, иначе ближайшая с оговоркой', sel);
    const list = await pg.evaluate(() => { forksMenu439(s.saveId, 'list'); return __modal(); });
    const opt = list.opts.find(o => /Новая работа/.test(o.t));
    check(list.open && list.title === 'Вернуться к развилке' && opt && !opt.d && /вернётесь в .+, за \d+ месяц/.test(list.text), '1. список: развилка с копией до решения, «вернётесь в …, за N до решения»', list);
    const ask = await pg.evaluate(() => { __click('Новая работа'); return __modal(); });
    check(ask.open && ask.title === 'Прожить заново?' && /перед возвратом/.test(ask.text) && /решение встанет снова/.test(ask.text) && /Курьер/.test(ask.text) && !/ — .* — /.test(ask.text.split('Решение:')[1]?.split('.')[0] || ''), '1. подтверждение: что будет и что останется', ask);
    const P = await pg.evaluate(({ id, F }) => { const life = s, r = rec439(life, F.i), p = point439(id, life, r); return p && { t: p.t, key: p.key }; }, { id, F });
    check(P && P.t < F.t, '1. выбрана копия раньше решения', { P, F });
    await pg.evaluate(async () => { __click('^Прожить заново'); await new Promise(r => setTimeout(r, 50)); await __idle(); await new Promise(r => setTimeout(r, 50)); __close(); });
    const after = await pg.evaluate(({ F }) => ({ t: s.clock.ticks, b: s.branch27574 || '', up: s.branchUp27574, f: s.fork439, rec: s.log.filter(e => /^Возврат к развилке/.test(e.title)).map(e => e.text), pts: __points().map(k => pointParse27574(k)), hasFork: (s.forks306.list || []).some(q => q.k === F.k) }), { F });
    check(after.t === P.t && after.b && after.b !== pre.b, '1. открылась ранняя копия, новая ветка', { t: after.t, P, b: after.b, pre: pre.b });
    check(after.f && after.f.i === F.i && after.f.t === F.t && after.f.at === P.t && after.f.told === 1 && /Курьер/.test(after.f.pick), '1. пометка s.fork439 в ветке', after.f);
    check(after.rec.length === 1 && /Вы вернулись к развилке/.test(after.rec[0]) && /Курьер/.test(after.rec[0]), '1. одна запись «Возврат к развилке»', after.rec);
    const prevR = after.pts.filter(p => p.kind === 'r' && p.t === pre.t);
    const prevY = after.pts.filter(p => p.kind === 'y' && p.b === pre.b && p.t > P.t);
    check(prevR.length === 1 && !after.hasFork, '1. прежний ход — копией «перед возвратом» (тот же тик), развилки в новом журнале ещё нет', { prevR: prevR.length, pre });
    check(prevY.length >= 1, '1. годовые копии прежнего хода целы', after.pts.map(p => p.kind + p.t + ':' + p.b));
    const raw = await pg.evaluate(async () => { const k = __points().find(k => pointParse27574(k).kind === 'r'); const v = (typeof store304 !== 'undefined' && store304.getAsync) ? await store304.getAsync(k) : localStorage.getItem(k); return readable275(v)?.clock?.ticks; });
    check(raw === pre.t, '1. копия «перед возвратом» читается и это прежний ход', raw);

    // ---------- 2. подсказка ----------
    const h = await pg.evaluate(async () => {
      const out = {};
      show('Предложение о работе · Тест', 'Проверка', [{ label: 'Хорошо', fn: () => {} }]);
      await new Promise(r => setTimeout(r, 20));
      out.job = document.querySelector('#modal .fork439-hint')?.textContent || ''; closeModal();
      show('Сходить в кино', 'Проверка', [{ label: 'Хорошо', fn: () => {} }]);
      await new Promise(r => setTimeout(r, 20));
      out.other = !!document.querySelector('#modal .fork439-hint'); closeModal();
      show('Предложение о работе · Тест', 'Проверка', [{ label: 'Хорошо', fn: () => {} }]);
      await new Promise(r => setTimeout(r, 20));
      document.querySelector('#modal .fork439-hint')?.remove();
      const keep = JSON.stringify(s); const again = put439(); out.pure = again && keep === JSON.stringify(s); closeModal();
      return out;
    });
    check(/В прошлый раз вы выбрали: Курьер · Тестовая компания/.test(h.job) && !h.other, '2. подсказка в окне того же вида, не в чужом', h);
    check(h.pure, '2. подсказка s не пишет');
    const love = await pg.evaluate(async () => {
      const keep = s.fork439, p = (s.people || []).find(q => q && q.name && q.name.includes(' '));
      if (!p) return { skip: 1 };
      s.fork439 = { ...keep, kind: 'pair', pid: p.id, pick: 'быть вместе' };
      const g = typeof given27536 === 'function' ? given27536(p) : p.name;
      const at = async title => { show(title, 'Проверка', [{ label: 'Хорошо', fn: () => {} }]); await new Promise(r => setTimeout(r, 20)); const x = !!document.querySelector('#modal .fork439-hint'); closeModal(); return x; };
      const out = { job: await at('Предложение о работе · Инженер'), boss: await at('Предложение руководителя'), study: await at('Предложение о месте · Вуз'), mine: await at('Обсудить отношения · ' + g), other: await at('Обсудить отношения · Ким'), part: await at('Обсудить отношения · ' + g.slice(0, 2)) };
      s.fork439 = keep;
      return out;
    });
    check(love.skip || (!love.job && !love.boss && !love.study && love.mine && !love.other && !love.part), '2. подсказка о паре — не в окнах работы и учёбы, только об этом человеке (имя целиком)', love);
    const st2 = await pg.evaluate(async () => { show('Предложение о месте · Вуз', 'Проверка', [{ label: 'Хорошо', fn: () => {} }]); await new Promise(r => setTimeout(r, 20)); const x = !!document.querySelector('#modal .fork439-hint'); closeModal(); return x; });
    check(!st2, '2. подсказка о работе — не в окне учёбы');
    const h2 = await pg.evaluate(async () => { __fork(); show('Предложение о работе · Тест', 'Проверка', [{ label: 'Хорошо', fn: () => {} }]); await new Promise(r => setTimeout(r, 20)); const x = !!document.querySelector('#modal .fork439-hint'); closeModal(); return x; });
    check(!h2, '2. решение принято снова — подсказки нет');

    // ---------- 3. обновление страницы ----------
    await pg.evaluate(async () => { __flush(); await __idle(); });
    const b0 = await pg.evaluate(() => ({ t: s.clock.ticks, b: s.branch27574 }));
    await reload(pg);
    const r3 = await pg.evaluate(() => ({ t: s?.clock?.ticks, b: s?.branch27574, f: s?.fork439, rec: s.log.filter(e => /^Возврат к развилке/.test(e.title)).length }));
    check(r3.t === b0.t && r3.b === b0.b && r3.f && r3.f.told === 1 && r3.rec === 1, '3. после обновления: та же ветка, пометка, запись одна', { r3, b0 });
    check(!errs(pg).length, '1–3. без ошибок на странице', errs(pg).slice(0, 3));
    await ctx.close();
  });

  // ---------- 4. итоги, «Персонажи», прореживание ----------
  await section('4. завершённая жизнь', async () => {
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(async () => { localStorage.clear(); __born('de', 4392); await __years(1); __month(4); });
    const f = await pg.evaluate(() => __fork());
    await pg.evaluate(async () => { await __years(4); const dc = deathChance258; deathChance258 = () => 1; try { for (let y = 0; y < 4 && !s.dead; y++) await __years(1); } finally { deathChance258 = dc; } __flush(); await __idle(); });
    const dead = await pg.evaluate(() => !!s.dead);
    check(dead, '4. жизнь завершена');
    const th = await pg.evaluate(({ f }) => { const id = s.saveId; thin27574(id, null, points27574Cfg.deadKeep); const r = rec439(s, f.i); const p = point439(id, s, r); return { p: !!p, n: points27574(id).filter(x => x.kind === 'y').length }; }, { f });
    check(th.p && th.n >= 3, '4. копия перед развилкой не прореживается у завершённой жизни (две последние + перед развилкой)', th);
    const perf = await pg.evaluate(() => {
      const id = s.saveId, keepS = s; const N = 10; let cold = 0, warm = 0;
      // как у не открытой жизни: s — другая (не та же жизнь), запись читается из хранилища
      s = { ...keepS, saveId: '__other439' };
      try {
        for (let i = 0; i < N; i++) { Z439.prot.clear(); const a = performance.now(); thin27574(id, null, points27574Cfg.deadKeep); cold += performance.now() - a; }
        for (let i = 0; i < N; i++) { const a = performance.now(); thin27574(id, null, points27574Cfg.deadKeep); warm += performance.now() - a; }
      } finally { s = keepS; }
      return { cold: +(cold / N).toFixed(2), warm: +(warm / N).toFixed(2) };
    });
    console.log('     замер thin27574 завершённой жизни, мс на вызов: без памяти ' + perf.cold + ', с памятью ' + perf.warm);
    check(perf.warm < perf.cold, '4. защита помнится по отпечатку записи — повторный проход не распаковывает жизнь', perf);
    const room = await pg.evaluate(() => {
      const id = s.saveId, keep = protect439(id), own = points27574(id).filter(p => p.kind === 'y').sort((a, b) => a.y - b.y || a.c - b.c);
      const prot = own.find(p => keep.has(p.key)); if (!prot || own.length < 2) return { skip: own.length, k: keep.size };
      const share = idb27574() ? points27574Cfg.idbShare : points27574Cfg.lsShare, Q = 1e9;
      const sp = spaceNow27574; spaceNow27574 = () => ({ quota: Q, total: share * Q + 1 });
      let ok; try { ok = room27574(id, 0); } finally { spaceNow27574 = sp; }
      const after = points27574(id).map(p => p.key);
      return { ok, protLeft: after.includes(prot.key), gone: own.length - after.filter(k => own.some(p => p.key === k)).length, oldestProt: own[0].key === prot.key };
    });
    check(room.ok && room.protLeft && room.gone === 1, '4. room27574: защищённая копия уходит последней', room);
    const fin = await pg.evaluate(({ f }) => {
      const d = { facts: [], titles: [], people: [], forks: [{ head: '2028 · Новая работа', pick: 'Курьер', alt: [], label: 'Иначе', what: 'что-то', i: f.i, t: f.t, kind: 'job', k: f.k }, { head: 'x', pick: 'y', alt: [], label: 'l', what: 'w', i: 99999, t: 1, kind: 'job', k: 'z' }] };
      const html = finaleHTML309(d); const div = document.createElement('div'); div.innerHTML = html;
      const bs = [...div.querySelectorAll('.fork439-go')];
      return { n: bs.length, ok: bs[0] && !bs[0].disabled && /forkAsk439/.test(bs[0].getAttribute('onclick')), gray: bs[1] && bs[1].disabled, why: bs[1]?.nextElementSibling?.textContent || '', story: story().includes('fork439') || story().includes('finale309') };
    }, { f });
    check(fin.n === 2 && fin.ok && fin.gray && /не осталось/.test(fin.why), '4. итоги 309: кнопка у развилки, серая с причиной без копии', fin);
    const lv = await pg.evaluate(() => { __close(); openLives(); const b = document.querySelector('#modal .life-fork439'); const out = { btn: !!b }; if (b) { b.click(); out.m = __modal(); } return out; });
    check(lv.btn && lv.m && lv.m.title === 'Вернуться к развилке' && lv.m.opts.some(o => /Новая работа/.test(o.t) && !o.d), '4. «Персонажи»: «Вернуться к развилке…» у завершённой жизни', lv);
    const go = await pg.evaluate(async () => { __click('Новая работа'); const t = __modal().text; __click('^Прожить заново'); await new Promise(r => setTimeout(r, 50)); await __idle(); await new Promise(r => setTimeout(r, 50)); return { t, dead: s.dead, f: s.fork439 }; });
    check(/ещё жив/.test(go.t) && go.dead === false && go.f, '4. возврат из «Персонажей»: человек снова жив, пометка есть', go);
    check(!errs(pg).length, '4. без ошибок на странице', errs(pg).slice(0, 3));
    await ctx.close();
  });

  // ---------- 5. без флага — как без файлов ----------
  await section('5. без флага', async () => {
    const run = async strip => {
      const ctx = await context(browser, { flag: false, strip, det: 4395 });
      const pg = await openPage(ctx);
      const r = await pg.evaluate(async () => {
        localStorage.clear(); s = null; intro(); document.getElementById('country').value = 'ru'; document.getElementById('startAge').value = '18'; __detBirth(4395); start(); __quiet(); __close(); __detAfter(); await __years(2); __month(3);
        const pts = __points().map(k => k.split('@')[1].split('.').slice(0, 4).join('.'));
        const S = JSON.parse(JSON.stringify(s)); delete S.savedAt;
        return { s: JSON.stringify(S), pts, hint: typeof hint439 === 'function' ? hint439() : null };
      });
      await ctx.close();
      return r;
    };
    const a = await run(false), b = await run(true), c = process.env.DET ? await run(true) : null;
    if (c) console.log('det', b.s === c.s);
    if (a.s !== b.s) { const A = JSON.parse(a.s), B = JSON.parse(b.s); console.log('diff keys', Object.keys(A).filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k])).slice(0, 20)); }
    check(a.s === b.s && JSON.stringify(a.pts) === JSON.stringify(b.pts), '5. без флага: s и ранние копии как без файлов 439', { la: a.s.length, lb: b.s.length, pa: a.pts, pb: b.pts });
  });

  // ---------- 6. откат ----------
  await section('6. откат', async () => {
    if (BASE) { console.log('skip 6. откат — с BASE'); return; }
    if (!OLD_INDEX) { console.log('skip 6. откат — нет git ' + OLD_REF); return; }
    let old = false;
    const ctx = await context(browser, { old: () => old });
    const pg = await openPage(ctx);
    await pg.evaluate(async () => { localStorage.clear(); __born('es', 4396); await __years(1); __month(4); });
    const f = await pg.evaluate(() => __fork());
    await pg.evaluate(async () => { await __years(1); forkGo439(s.saveId, rec439(s, (s.forks306.list.find(q => q.kind === 'job') || {}).i).i); });
    await pg.waitForTimeout(200);
    await pg.evaluate(async () => { await __idle(); __close(); __flush(); await __idle(); });
    const a = await pg.evaluate(() => ({ id: s.saveId, t: s.clock.ticks, b: s.branch27574, f: !!s.fork439 }));
    old = true; await reload(pg);
    const o = await pg.evaluate(async () => { const r = { id: s?.saveId, t: s?.clock?.ticks, b: s?.branch27574, has: typeof forksMenu439 }; __month(2); __flush(); await __idle(); r.t2 = s.clock.ticks; r.f = !!s.fork439; return r; });
    check(f && a.f && o.id === a.id && o.t === a.t && o.b === a.b && o.has === 'undefined', '6. прежняя сборка открывает ту же ветку', { a, o });
    old = false; await reload(pg);
    const n = await pg.evaluate(() => ({ t: s.clock.ticks, b: s.branch27574, f: s.fork439, rec: s.log.filter(e => /^Возврат к развилке/.test(e.title)).length }));
    check(n.t === o.t2 && n.b === a.b && n.f && n.rec === 1, '6. снова новая сборка: сыгранное на месте, пометка цела, запись одна', { n, o });
    check(!errs(pg).length, '6. без ошибок на странице', errs(pg).slice(0, 3));
    await ctx.close();
  });

  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
