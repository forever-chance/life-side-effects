// Проверки сборки 304 «Хранилище» (storage304-boot.js, storage304.js): жизни в IndexedDB вместо localStorage.
//   node tools/verify304_storage.js        BASE=1 — страница без storage304*.js (видно, что ловят проверки)
//   FIXTURE=путь — снимок localStorage прежней сборки (JSON {ключ: значение}) вместо жизней, прожитых здесь же:
//   живая (продолжение), завершённая и продолженная за близкого. Без него жизни проживаются в режиме STORE=off
//   (прежнее хранилище) — AGE1/AGE2 лет (по умолчанию 26 и 24). SAVE_FIXTURE=путь — записать прожитый снимок.
//   INF=off — без индекса цен (как остальные тесты сохранений).
// Игра раздаётся с диска, сервер не нужен.
//  0. Порядок: storage304-boot.js — первый скрипт, storage304.js — перед bootstrap61.js; офлайн-список и кэш.
//  1. Перенос: три жизни из localStorage → IndexedDB, всё читается, открыта та же жизнь, в localStorage ключей
//     сохранений не осталось (после сверки), метка life-store304. То же состояние, что при открытии прежним путём.
//  2. «Персонажи» (три жизни, строка о хранилище), завершённая открывается и продолжается за близкого, продолжённая
//     ведёт в продолжение, перезагрузка — та же жизнь.
//  3. Перезагрузка сразу после месяца, после клика по варианту и на ходу — запись дошла до базы.
//  4. Две вкладки: устаревшая вкладка не затирает свежую запись (с BroadcastChannel и без него), список жизней
//     сливается.
//  5. Нет IndexedDB / база не открывается — работа на localStorage; база не открылась после переноса — предупреждение.
//  6. Нет места в базе — статус «Не удалось сохранить: нет места», прежнее сохранение в базе цело; место появилось —
//     «Сохранено».
//  7. Жизнь больше 10 МБ записывается и читается после перезагрузки.
//  8. Прежняя сборка после переноса: видит пустой список; жизнь, начатая ею, при следующем открытии новой сборки
//     переносится; более новая версия жизни из localStorage — отдельной жизнью, более старая — убирается.
//  9. «Персонажи»: подсказка «экран «Домой»» на iPhone (закрывается), напоминание о копии через месяц, тост раз в
//     месяц, ответ persist(), предупреждение о месте по estimate().
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const STRIPPED = INDEX.replace(/<script src="storage304(-boot)?\.js[^"]*"><\/script>/g, '');
// Прежняя сборка (до 304) — файлы коммита OLD_REF (по умолчанию 323609c — main перед 304); без git — эта же игра без
// storage304*.js. inject304 — та же функция, что в offline-worker.js (подставляет слой хранения в index.html до 304).
const OLD_REF = process.env.OLD_REF || '323609c';
const OLD_DIR = (() => { try { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'verify304-old-')); require('child_process').execSync(`git -C "${ROOT}" archive ${OLD_REF} | tar -x -C "${d}"`, { stdio: 'ignore' }); return fs.existsSync(path.join(d, 'index.html')) ? d : null; } catch (e) { return null; } })();
process.on('exit', () => { try { if (OLD_DIR && /verify304-old-/.test(OLD_DIR)) fs.rmSync(OLD_DIR, { recursive: true, force: true }); } catch (e) {} }); /* 275.75: тест убирает за собой */
const WORKER = (() => { const vm = require('vm'), box = { self: { registration: { scope: 'https://game.local/' }, addEventListener() {} }, URL, caches: {}, Request: function () {}, Response: function () {}, Headers: function () {}, fetch() {} }; vm.createContext(box); vm.runInContext(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8') + ';this.inject304=inject304;this.offlineCache=offlineCache;', box); return box; })();
const BASE = process.env.BASE === '1';
const AGE1 = +(process.env.AGE1 || 26), AGE2 = +(process.env.AGE2 || 24);
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 300) : '')); };
async function section(name, fn) { try { await fn(); } catch (e) { check(false, name + ' — раздел прерван', String(e && e.message || e).split('\n')[0].slice(0, 260)); } }
const KNOWN_ERRORS = /clubsCatalog19|reading 'name'/;
const pako = require(path.join(ROOT, 'vendor/pako-1.0.11.min.js'));
const dec = raw => raw == null ? null : JSON.parse(raw.startsWith('deflate-v1:') ? Buffer.from(pako.inflate(Buffer.from(raw.slice(11), 'base64'))).toString('utf8') : raw);
const norm = life => { if (!life) return null; const x = JSON.parse(JSON.stringify(life, (k, v) => k === 'portrait33' || k === 'appearance49' || k === 'visual49' ? undefined : v) /* 454: назначение портрета дописывает отрисовка в разный момент загрузки (мигало §1 visual49); как в 400 — не ход жизни */); delete x.savedAt; if (x.clock) { delete x.clock.running; delete x.clock.resumeAfterChoice; delete x.clock.choiceActive; } return x; };
const sameLife = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
const storeKey = k => /^(life-character-|life-plain275-)/.test(k) || ['life-vault-v1', 'life-saves275', 'life-space27566', 'life-delete-journal17', 'life-side-effects-v1'].includes(k);

// opts: store 'off' — прежнее хранилище; seed — снимок localStorage (один раз на контекст); init — [fn, arg]; old — () => bool:
// отдавать страницу без storage304*.js (прежняя сборка); ua, viewport.
async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1280, height: 900 }, acceptDownloads: true, userAgent: opts.ua });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, opts.store || '');
  if (opts.seed) await ctx.addInitScript(snap => { const L = window.localStorage; if (L.getItem('__seeded304')) return; L.clear(); for (const [k, v] of Object.entries(snap)) L.setItem(k, v); L.setItem('__seeded304', '1'); }, opts.seed);
  for (const [fn, arg] of opts.init || []) await ctx.addInitScript(fn, arg);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const old = opts.old?.();
    if (old && OLD_DIR && rel !== 'storage304-boot.js') {
      const g = path.join(OLD_DIR, rel);
      if (!fs.existsSync(g)) return r.fulfill({ status: 404, body: '' });
      let b = rel === 'offline-game.js' ? '' : fs.readFileSync(g);
      if (rel === 'index.html' && old === 'inject') b = WORKER.inject304(b.toString('utf8'));
      return r.fulfill({ status: 200, body: b, headers: { 'content-type': TYPES[path.extname(g)] || 'application/octet-stream' } });
    }
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && (BASE || old) ? (old === 'inject' ? WORKER.inject304(STRIPPED) : STRIPPED) : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  return ctx;
}
const BOOTED = "typeof start==='function'&&document.readyState==='complete'&&(typeof store304==='undefined'||store304.mode==='ls'||store304.booted)";
async function openPage(ctx, existing) {
  const pg = existing || await ctx.newPage(), errors = [];
  if (!existing) { pg.on('pageerror', e => errors.push(String(e.message))); pg.__errors = errors; }
  if (!existing) await pg.goto('https://game.local/index.html');
  await pg.waitForFunction(BOOTED, null, { timeout: 60000 });
  await pg.evaluate(helpers);
  return pg;
}
async function reload(pg) { await pg.reload(); await pg.waitForFunction(BOOTED, null, { timeout: 60000 }); await pg.evaluate(helpers); }
function helpers() {
  window.__dec = raw => {
    if (raw == null) return null;
    if (raw.startsWith('deflate-v1:')) { const b = atob(raw.slice(11)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return JSON.parse(pako.inflate(u, { to: 'string' })); }
    return JSON.parse(raw);
  };
  window.__quiet = () => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} };
  window.__flush = () => { save(); if (typeof flushSave264 === 'function') flushSave264(); };
  window.__idle = async () => { if (typeof store304 !== 'undefined' && store304.mode === 'idb') await store304.idle(); };
  window.__db = async () => { if (typeof store304 === 'undefined' || store304.mode !== 'idb') return null; const d = await store304.dbRead(); return Object.fromEntries(d); };
  window.__real = () => { const L = window.localStorage, o = {}; for (let i = 0; i < L.length; i++) { const k = L.key(i); o[k] = L.getItem(k); } return o; };
  window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); s && (s.pending = []); };
  window.__month = n => { for (let i = 0; i < (n || 1) && !s.dead; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} } } s.pending = []; if ($('#modal').open) closeModal(); };
  window.__die = () => { s.age = Math.max(s.age, 99); s.birthYear = s.year - s.age; let g = 0; while (!s.dead && g++ < 60) __month(1); __flush(); return !!s.dead; };
  window.__born = c => { s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', c); set('startAge', '18'); start(); __quiet(); __close(); };
  window.__toast = () => document.querySelector('.toast')?.textContent || '';
  window.__opts = () => [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim());
  window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(b.textContent.trim())); if (!b) return false; b.click(); return true; };
}
const H = fs.readFileSync(path.join(ROOT, 'tools/harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');

// Три жизни прежним хранилищем: L1 — до AGE1 лет и смерть, L2 — до AGE2, смерть и продолжение за близкого (L3 живая).
async function generate(browser) {
  const ctx = await context(browser, { store: 'off' });
  const pg = await openPage(ctx);
  await pg.evaluate(() => localStorage.clear());
  const live = async age => { while (await pg.evaluate(a => s.age < a && !s.dead, age)) await pg.evaluate(() => { for (let i = 0; i < 40; i++) __H.run(1, .25); __H.texts = []; __H.actions = []; }); };
  await pg.evaluate(() => __born('ru')); await pg.evaluate(H); await live(AGE1); await pg.evaluate(() => __die());
  await pg.evaluate(() => __born('de')); await pg.evaluate(H); await live(AGE2); await pg.evaluate(() => __die());
  const cont = await pg.evaluate(() => { const c = continueCandidates274().filter(c => !c.disabled); if (!c.length) return false; const ok = continueAs274(c[0].id); __close(); __flush(); return ok; });
  if (!cont) throw new Error('продолжение за близкого не вышло');
  await pg.evaluate(() => { for (let i = 0; i < 12; i++) __H.run(1, .25); __close(); __flush(); });
  const snap = await pg.evaluate(() => { const o = __real(); for (const k of Object.keys(o)) if (!/^life-(character|plain275|vault|saves275|space27566)/.test(k)) delete o[k]; return o; });
  await ctx.close();
  return snap;
}

(async () => {
  const browser = await chromium.launch();
  const T0 = Date.now();

  await section('0. порядок и файлы', async () => {
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    check(order[0] === 'storage304-boot.js', '0. storage304-boot.js — первый скрипт страницы', order.slice(0, 3));
    const b = order.indexOf('bootstrap61.js');
    check(order[b - 1] === 'storage304.js' && order.indexOf('fixes27566.js') < b - 1, '0. storage304.js — перед bootstrap61.js, после fixes27566.js', order.slice(b - 3, b + 1));
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('storage304-boot.js') && assets.includes('storage304.js'), '0. оба файла в offline-assets.json');
    check(/^life-offline-3(0[4-9]|[1-9]\d)(\.\d+)?$/.test(WORKER.offlineCache), '0. кэш офлайн-режима — life-offline-304 и новее');
    const oldIdx = OLD_DIR ? fs.readFileSync(path.join(OLD_DIR, 'index.html'), 'utf8') : STRIPPED, inj = WORKER.inject304(oldIdx);
    const first = [...inj.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    check(first[0] === 'storage304-boot.js' && inj.replace('<script src="storage304-boot.js?v=304"></script>', '') === oldIdx && WORKER.inject304(INDEX) === INDEX, '0. сервис-воркер: в index.html до 304 слой хранения — первым скриптом, остальное не тронуто; в 304 — ничего', first.slice(0, 2));
    console.log('     прежняя сборка для проверок:', OLD_DIR ? 'git ' + OLD_REF : 'эта же без storage304*.js');
    const src = fs.readFileSync(path.join(ROOT, 'storage304-boot.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'storage304.js'), 'utf8');
    check(!/\(\?<[!=]/.test(src), '0. без lookbehind (Safari до 16.4)');
  });

  let snap;
  if (process.env.FIXTURE) snap = JSON.parse(fs.readFileSync(process.env.FIXTURE, 'utf8'));
  else { const t0 = Date.now(); snap = await generate(browser); console.log(`жизни прожиты за ${Math.round((Date.now() - t0) / 1000)} с`); }
  if (process.env.SAVE_FIXTURE) fs.writeFileSync(process.env.SAVE_FIXTURE, JSON.stringify(snap));
  const vault = JSON.parse(snap['life-vault-v1']);
  const lives = vault.ids.map(id => ({ id, life: dec(snap['life-character-' + id]), main: snap['life-character-' + id] }));
  const L1 = lives.find(x => x.life.dead && !x.life.continued274), L2 = lives.find(x => x.life.dead && x.life.continued274), L3 = lives.find(x => !x.life.dead);
  const size = o => Object.entries(o).reduce((a, [k, v]) => a + k.length + v.length, 0);
  console.log('снимок:', lives.map(x => `${x.life.name} ${x.life.age} ${x.life.dead ? (x.life.continued274 ? 'завершена, продолжена' : 'завершена') : 'живая'}`).join('; '), '·', (2 * size(snap) / 1048576).toFixed(2), 'МБ');
  check(L1 && L2 && L3 && vault.active === L3.id, '0. снимок: завершённая, продолженная и живая (открыта)');

  // ---------- 1. Перенос ----------
  let classic = null;
  await section('1. перенос', async () => {
    const ctx = await context(browser, { seed: snap });
    const pg = await openPage(ctx);
    const r = await pg.evaluate(ids => ({ mode: store304.mode, active: s?.saveId, s: JSON.parse(JSON.stringify(s)), read: ids.map(id => !!readLife(id)), cls: document.documentElement.className, vault: vaultIndex().ids, boot: { at: store304.bootAt, load: performance.getEntriesByType('navigation')[0]?.loadEventStart, dcl: performance.getEntriesByType('navigation')[0]?.domContentLoadedEventStart } }), [L1.id, L2.id, L3.id]);
    check(r.mode === 'idb', '1. режим IndexedDB', r.mode);
    check(r.active === L3.id && r.s.clock.ticks === L3.life.clock.ticks && r.s.log.length === L3.life.log.length && r.s.people.length === L3.life.people.length, '1. открыта та же жизнь, что была активной', r.active);
    check(r.boot.at != null && r.boot.load > 0 && r.boot.at <= r.boot.load, '1. жизнь открыта до события load (база прочитана, пока грузились скрипты)', r.boot);
    console.log(`     открытие: DOMContentLoaded ${Math.round(r.boot.dcl)} мс, жизнь открыта ${Math.round(r.boot.at)} мс, load ${Math.round(r.boot.load)} мс`);
    check(r.read.every(Boolean) && r.vault.length === 3, '1. все три жизни читаются (readLife), в списке три', r.read);
    check(!/boot304/.test(r.cls), '1. «Загрузка…» снята');
    await pg.waitForFunction(() => store304.migratedRemoved !== undefined, null, { timeout: 15000 }).catch(() => {});
    await pg.evaluate(() => __idle());
    const db = await pg.evaluate(() => __db()), real = await pg.evaluate(() => __real());
    check([L1, L2, L3].every(x => db['life-character-' + x.id]), '1. в базе основные записи всех трёх жизней', Object.keys(db));
    check(sameLife(dec(db['life-character-' + L1.id]), L1.life) && sameLife(dec(db['life-character-' + L2.id]), L2.life), '1. завершённые в базе — те же жизни');
    check(JSON.parse(db['life-vault-v1']).ids.length === 3, '1. список жизней в базе');
    const left = Object.keys(real).filter(storeKey);
    check(!left.length, '1. в localStorage ключей сохранений не осталось (сверка прошла — удалены)', left);
    check(!!real['life-store304'], '1. метка переноса life-store304 в localStorage');
    const errs = pg.__errors.filter(e => !KNOWN_ERRORS.test(e));
    check(!errs.length, '1. без ошибок страницы', errs.slice(0, 3));
    // То же состояние, что при открытии прежним путём (жизнь открывает saves.js во время загрузки).
    // Прежний путь: жизнь открывает saves.js во время загрузки, и обёртки «при открытии страницы» видят её. Новый —
    // openLife304 (loadCharacter после загрузки, с теми же заготовками до первой отрисовки и сбросом рынка вакансий).
    const lazy = x => norm(x);
    const months = async (page, n) => page.evaluate(n => { Math.random = seeded269(304); __month(n); return JSON.parse(JSON.stringify(s)); }, n);
    const c2 = await context(browser, { seed: snap, store: 'off' });
    const q = await openPage(c2);
    classic = await q.evaluate(() => JSON.parse(JSON.stringify(s)));
    const cmp = (x, y) => { const a = lazy(x), b = lazy(y); return Object.keys({ ...a, ...b }).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])); };
    const diff = cmp(r.s, classic);
    check(!diff.length, '1. состояние жизни то же, что при открытии прежним путём (до 304)', diff);
    const [m1, m2] = [await months(pg, 3), await months(q, 3)];
    const diff3 = cmp(m1, m2);
    check(!diff3.length, '1. и через три месяца с тем же зерном случайных чисел — то же', diff3);
    const deep = (a, b, p, out) => { if (JSON.stringify(a) === JSON.stringify(b)) return out; if (a && b && typeof a === 'object' && typeof b === 'object') { const n = out.length; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) deep(a[k], b[k], p + '.' + k, out); if (out.length === n) { const ka = Object.keys(a), kb = Object.keys(b), i = ka.findIndex((k, j) => k !== kb[j]); out.push(p + ' порядок полей с ' + i + ': ' + ka.slice(Math.max(0, i - 1), i + 4).join(',') + ' | ' + kb.slice(Math.max(0, i - 1), i + 4).join(',')); } return out; } out.push(p + ': ' + JSON.stringify(a)?.slice(0, 120) + ' ≠ ' + JSON.stringify(b)?.slice(0, 120)); return out; };
    for (const line of [...deep(lazy(r.s), lazy(classic), 's', []), ...deep(lazy(m1), lazy(m2), 's+3', [])].slice(0, 6)) console.log('     ', line);
    await c2.close();
    await reload(pg);

    // ---------- 2. «Персонажи», открытие, продолжение ----------
    const p = await pg.evaluate(() => { openLives(); const d = $('#modal'); const out = { n: d.querySelectorAll('.life-card21').length, store: d.querySelector('.store304-line')?.textContent || '' }; __close(); return out; });
    check(p.n === 3, '2. «Персонажи»: три жизни', p.n);
    check(/Жизни хранятся в этом браузере, места для них хватит надолго/.test(p.store), '2. строка о хранилище', p.store);
    const c = await pg.evaluate(async id => {
      loadCharacter(id); __close(); tab = 'story'; render();
      const out = { id: s.saveId, dead: !!s.dead, cont: /Продолжить за близкого/.test(document.body.textContent) };
      const list = continueCandidates274().filter(c => !c.disabled);
      out.ok = list.length ? continueAs274(list[0].id) : false; __close(); __flush(); await __idle();
      out.newId = s.saveId; out.alive = !s.dead;
      const db = await __db();
      out.link = __dec(db['life-character-' + id])?.continued274?.saveId; out.newInDb = !!db['life-character-' + s.saveId];
      out.vault = JSON.parse(db['life-vault-v1']).ids.length;
      return out;
    }, L1.id);
    check(c.id === L1.id && c.dead && c.cont, '2. завершённая открывается: «Продолжить за близкого →»', c);
    check(c.ok && c.alive && c.link === c.newId && c.newInDb && c.vault === 4, '2. продолжение за близкого: новая жизнь в базе, у прежней ссылка, в списке четыре', c);
    const o = await pg.evaluate(([id, next]) => { loadCharacter(id); __close(); tab = 'story'; render(); const out = { dead: !!s.dead, open: /Открыть продолжение/.test(document.body.innerText) }; openContinued274(); __close(); out.now = s.saveId; return out; }, [L2.id, L3.id]);
    check(o.dead && o.open && o.now === L3.id, '2. продолжённая: «Открыть продолжение →» ведёт в продолжение', o);
    await pg.evaluate(() => { __flush(); return __idle(); });
    await reload(pg);
    const rl = await pg.evaluate(() => ({ id: s?.saveId, active: vaultIndex().active, n: vaultIndex().ids.length }));
    check(rl.id === L3.id && rl.active === L3.id && rl.n === 4, '2. перезагрузка: открыта последняя открытая жизнь, в списке четыре', rl);
    // «Восстановить предыдущую версию» (275): резервная копия — прошлый месяц; обе записи — одной транзакцией.
    const rv = await pg.evaluate(async () => {
      __quiet(); __close(); __month(1); __flush(); await __idle();
      const now = s.clock.ticks, back = __dec(localStorage.getItem('life-character-' + s.saveId + '-backup'))?.clock?.ticks;
      openLives(); const k = restoreIds275.indexOf(s.saveId), has = !!document.querySelectorAll('#modal .life-card21')[k]?.querySelector('.life-restore275');
      restoreAsk275(k); const ok = __opts().find(x => /^Восстановить предыдущую версию/.test(x)); __click('^Восстановить предыдущую версию'); __close(); await __idle();
      const d = await __db();
      return { has, ok: !!ok, now, back, after: s.clock.ticks, dbMain: __dec(d['life-character-' + s.saveId])?.clock?.ticks, dbBack: __dec(d['life-character-' + s.saveId + '-backup'])?.clock?.ticks };
    });
    check(rv.has && rv.ok && rv.back < rv.now && rv.after === rv.back && rv.dbMain === rv.back && rv.dbBack === rv.now, '2. «Восстановить предыдущую версию»: открыта версия прошлого месяца, в базе она основная, а заменённая — резервная', rv);
    await reload(pg);
    const rv2 = await pg.evaluate(() => s.clock.ticks);
    check(rv2 === rv.back, '2. после перезагрузки — восстановленная версия', rv2);
    await ctx.close();
  });

  // ---------- 1б. Жизнь прежней сборки ----------
  if (OLD_DIR) await section('1б. жизнь, сохранённая прежней сборкой', async () => {
    // Сохранение без заготовок 284 и других поздних состояний: прежний путь и новый открывают его одинаково.
    const c0 = await context(browser, { old: () => true });
    const g = await openPage(c0);
    await g.evaluate(() => { localStorage.clear(); __born('ru'); });
    await g.evaluate(H);
    await g.evaluate(() => { for (let i = 0; i < 30; i++) __H.run(1, .25); __close(); __flush(); });
    const old = await g.evaluate(() => __real());
    await c0.close();
    const open = async store => { const c = await context(browser, { seed: old, store }); const q = await openPage(c); const a = await q.evaluate(() => JSON.parse(JSON.stringify(s))); const b = await q.evaluate(() => { Math.random = seeded269(3041); __month(4); return JSON.parse(JSON.stringify(s)); }); await c.close(); return [a, b]; };
    const [x, y] = [await open(''), await open('off')];
    const keys = (a, b) => { a = norm(a); b = norm(b); return Object.keys({ ...a, ...b }).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])); };
    const pdiff = (A, B) => { const P = norm(A || {}).people || [], Q = norm(B || {}).people || [], d = []; for (let i = 0; i < Math.max(P.length, Q.length); i++) { const p = P[i] || {}, q = Q[i] || {}; for (const k of new Set([...Object.keys(p), ...Object.keys(q)])) if (JSON.stringify(p[k]) !== JSON.stringify(q[k])) d.push(i + ' ' + (p.role || q.role) + ' ' + k + ': ' + JSON.stringify(p[k]).slice(0, 300) + ' | ' + JSON.stringify(q[k]).slice(0, 300)); if (JSON.stringify(p) !== JSON.stringify(q) && !d.length) d.push(i + ' ' + (p.role || q.role) + ' порядок: ' + Object.keys(p).join(',') + ' | ' + Object.keys(q).join(',')); } return d.slice(0, 8); };
    check(x[0] && !keys(x[0], y[0]).length, '1б. жизнь прежней сборки: после открытия — то же состояние, что прежним путём', [keys(x[0], y[0]), pdiff(x[0], y[0])] /* 275.70: на падении — чем отличаются люди */);
    check(!keys(x[1], y[1]).length, '1б. и через четыре месяца с тем же зерном — то же', [keys(x[1], y[1]), pdiff(x[1], y[1])]);
  });

  // ---------- 3. Перезагрузка ----------
  await section('3. перезагрузка', async () => {
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(() => { localStorage.clear(); __born('fr'); });
    await pg.evaluate(H);
    await pg.evaluate(() => { for (let i = 0; i < 10; i++) __H.run(1, .25); __close(); __flush(); return __idle(); });
    // Обычная запись в базу (в фоне, после save()): сколько до подтверждения.
    const lat = await pg.evaluate(async () => { const out = []; for (let i = 0; i < 8; i++) { __month(1); const a = performance.now(); flushSave264(); await __idle(); out.push(performance.now() - a); } out.sort((x, y) => x - y); return { med: Math.round(out[4]), max: Math.round(out[7]), size: localStorage.getItem('life-character-' + s.saveId).length }; });
    console.log(`     запись жизни ${(lat.size / 1024).toFixed(0)} тыс. знаков в базу (в фоне): медиана ${lat.med} мс, наибольшее ${lat.max} мс`);
    const t = await pg.evaluate(() => { __month(1); return s.clock.ticks; });
    await reload(pg);
    const a = await pg.evaluate(() => s?.clock?.ticks);
    check(a === t, '3. месяц и сразу перезагрузка (отложенная запись ещё не шла) — месяц на месте', `${t} → ${a}`);
    await pg.evaluate(() => { __quiet(); __close(); show('Проверка 304', 'Окно для проверки.', [{ label: 'Отметить', fn: () => { s.flags.click304 = 'да'; } }]); document.querySelector('#modal .options button').click(); });
    await reload(pg);
    const b = await pg.evaluate(() => s?.flags?.click304);
    check(b === 'да', '3. клик по варианту и сразу перезагрузка — выбор записан', b);
    // На ходу: часы идут, перезагрузка в произвольный момент — открыт тот месяц, что был на экране при уходе.
    await pg.evaluate(() => { __quiet(); __close(); window.addEventListener('beforeunload', () => sessionStorage.setItem('t304', String(s.clock.ticks))); if (!s.clock.running) toggleClock(); });
    await pg.waitForFunction(a => s.clock.ticks >= a + 2 || ($('#modal').open && closeModal()) && false, a, { timeout: 30000 }).catch(() => {});
    const diag = await pg.evaluate(() => ({ ticks: s?.clock?.ticks, running: s?.clock?.running, modal: $('#modal').open, title: $('#modal h2')?.textContent || '', pending: (s?.pending || []).map(q => q.type).slice(0, 5), stop: (s?.clock?.stop27563 || []).map(x => x.kind), resume: s?.clock?.resumeAfterChoice, items: (typeof decisionItems24 === 'function' ? decisionItems24() : []).map(x => (x.ref?.kind || '') + ':' + (x.title || '')).slice(0, 6) })); /* 275.70: на падении — почему время стояло */
    await reload(pg);
    const c = await pg.evaluate(() => ({ now: s?.clock?.ticks, left: +sessionStorage.getItem('t304') }));
    check(c.now === c.left && c.left > a, '3. на ходу: после перезагрузки тот же месяц, что был при уходе', { ...c, a, diag });
    await ctx.close();
  });

  // ---------- 4. Две вкладки ----------
  for (const bc of [true, false]) await section('4. две вкладки' + (bc ? '' : ' без BroadcastChannel'), async () => {
    const ctx = await context(browser, { seed: snap, init: bc ? [] : [[() => { delete window.BroadcastChannel; }, null]] });
    const A = await openPage(ctx);
    await A.evaluate(() => __idle());
    const B = await openPage(ctx);
    const tag = bc ? '' : ' (без BroadcastChannel)';
    const tA = await A.evaluate(async () => { __month(2); __flush(); await __idle(); return s.clock.ticks; });
    await B.waitForTimeout(300);
    const rb = await B.evaluate(async () => { __month(1); __flush(); await __idle(); await new Promise(r => setTimeout(r, 300)); return { ticks: s.clock.ticks, toast: __toast(), state: status275.state }; });
    const db = await A.evaluate(id => __db().then(d => __dec(d['life-character-' + id])?.clock?.ticks), L3.id);
    check(db === tA, '4. устаревшая вкладка не затёрла запись другой вкладки' + tag, `в базе ${db}, вкладка A ${tA}, B ${rb.ticks}`);
    check(/больше не может обновить сохранение/.test(rb.toast), '4. устаревшая вкладка говорит, что больше не может обновить сохранение' + tag, rb.toast);
    // Список жизней сливается: A начала новую жизнь, B открыла другую жизнь.
    const newId = await A.evaluate(async () => { __born('es'); __flush(); await __idle(); return s.saveId; });
    await B.evaluate(async id => { loadCharacter(id); __close(); __flush(); await __idle(); }, L1.id);
    const v = await A.evaluate(() => __db().then(d => JSON.parse(d['life-vault-v1'])));
    check(v.ids.includes(newId) && v.ids.length === 4, '4. список жизней: новая жизнь из одной вкладки не пропала после записи другой' + tag, v.ids.length);
    await ctx.close();
  });

  await section('4в. две вкладки открылись разом при первом запуске', async () => {
    // Одна и та же жизнь в двух вкладках: записать её может одна, вторая говорит «больше не может обновить» — как до 304
    // (сравнение с прежним хранилищем). Перенос одинаковых записей обеими вкладками — не «чужая запись».
    const run = async store => {
      const ctx = await context(browser, { seed: snap, store });
      const [A, B] = await Promise.all([openPage(ctx), openPage(ctx)]);
      await Promise.all([A.evaluate(() => __idle()), B.evaluate(() => __idle())]);
      await A.waitForTimeout(600);
      const r = await Promise.all([A, B].map(p => p.evaluate(() => ({ id: s?.saveId, refused: /больше не может/.test(__toast()), state: status275.state }))));
      const db = store ? null : await A.evaluate(() => __db());
      await ctx.close();
      return { r, db };
    };
    const now = await run(''), was = await run('off');
    const refused = x => x.r.filter(y => y.refused).length;
    // Гонка двух вкладок: записать первой может любая, вторая (одна) отказывает — как до 304.
    const okTab = x => x.r.filter(y => !y.refused && y.state !== 'failed').length;
    check(now.r.every(x => x.id === L3.id) && refused(now) <= 1 && okTab(now) >= 1, '4в. обе вкладки открыли жизнь; отказывает не больше одной, другая сохраняет (до 304 — так же)', { now: now.r, was: was.r });
    check([L1, L2, L3].every(x => now.db['life-character-' + x.id]) && JSON.parse(now.db['life-vault-v1']).ids.length === 3, '4в. в базе три жизни, в списке три');
  });

  // ---------- 5. Нет IndexedDB ----------
  await section('5. нет IndexedDB', async () => {
    const ctx = await context(browser, { seed: snap, init: [[() => { IDBFactory.prototype.open = function () { throw new DOMException('База недоступна', 'InvalidStateError'); }; }, null]] });
    const pg = await openPage(ctx);
    const r = await pg.evaluate(async () => { const out = { mode: store304.mode, id: s?.saveId }; const t = s.clock.ticks; __month(1); __flush(); out.ls = __dec(window.localStorage.getItem('life-character-' + s.saveId))?.clock?.ticks; out.t = t + 1; out.state = status275.state; return out; });
    check(r.mode === 'fallback' && r.id === L3.id, '5. база не открывается — жизнь открыта из localStorage', r);
    check(r.ls === r.t && r.state !== 'failed', '5. запись идёт в localStorage', r);
    await ctx.close();
    const c2 = await context(browser, { seed: snap, init: [[() => { Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true }); }, null]] });
    const q = await openPage(c2);
    const r2 = await q.evaluate(() => ({ mode: store304.mode, id: s?.saveId, same: localStorage === window.localStorage }));
    check(r2.mode === 'ls' && r2.same && r2.id === L3.id, '5. IndexedDB нет вовсе — прежний путь: localStorage как есть, жизнь открыта', r2);
    await c2.close();
    // Перенос уже был, а база не открылась: жизни целы в базе, игрок предупреждён.
    const c3 = await context(browser, { seed: { ...snap, 'life-store304': '{"v":1}' }, init: [[() => { IDBFactory.prototype.open = function () { throw new DOMException('База недоступна', 'UnknownError'); }; }, null]] });
    const w = await openPage(c3);
    await w.waitForTimeout(900);
    const t = await w.evaluate(() => __toast());
    check(/Хранилище жизней сейчас не открылось/.test(t), '5. после переноса база не открылась — предупреждение', t);
    await c3.close();
  });

  await section('5б. соединение с базой потеряно', async () => {
    // iOS после фона: «Connection to Indexed Database server lost» — запись открывает базу заново.
    const ctx = await context(browser, { seed: snap, init: [[() => { const tr = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { if (window.__lost304 && a[1] === 'readwrite') { window.__lost304--; throw new DOMException('Connection to Indexed Database server lost. Refresh the page to try again', 'InvalidStateError'); } return tr.apply(this, a); }; }, null]] });
    const pg = await openPage(ctx);
    const r = await pg.evaluate(async () => {
      await __idle(); window.__lost304 = 1; __quiet(); __close(); __month(1); __flush(); await __idle();
      const d = await __db();
      return { ticks: s.clock.ticks, db: __dec(d['life-character-' + s.saveId])?.clock?.ticks, state: status275.state, lost: window.__lost304 };
    });
    check(r.lost === 0 && r.db === r.ticks && r.state !== 'failed', '5б. соединение потеряно — база открыта заново, запись прошла', r);
    await ctx.close();
  });

  await section('5в. база открылась, а запись не проходит', async () => {
    // Перенос прошёл, жизнь сыграна; потом каждая запись в базу обрывается (iOS «Connection lost», не нехватка места):
    // после трёх ошибок подряд открытая жизнь пишется и в localStorage, при следующем открытии — она, а не старая.
    const ctx = await context(browser, { seed: snap, init: [[() => { const tr = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { if (a[1] === 'readwrite' && window.localStorage.getItem('__broken304')) throw new DOMException('Connection to Indexed Database server lost. Refresh the page to try again', 'UnknownError'); return tr.apply(this, a); }; }, null]] });
    const pg = await openPage(ctx);
    await pg.waitForFunction(() => store304.migratedRemoved !== undefined, null, { timeout: 15000 }).catch(() => {});
    const t0 = await pg.evaluate(async () => { __quiet(); __close(); __month(2); __flush(); await __idle(); return s.clock.ticks; });
    await pg.evaluate(() => window.localStorage.setItem('__broken304', '1'));
    const r = await pg.evaluate(async () => {
      __quiet(); __close(); __month(3); __flush();
      await new Promise(res => { const t = () => store304.mirror ? res() : setTimeout(t, 50); t(); setTimeout(res, 15000); });
      __month(1); __flush();
      return { ticks: s.clock.ticks, mirror: store304.mirror, state: status275.state, unsaved: unsavedHere275(), ls: __dec(window.localStorage.getItem('life-character-' + s.saveId))?.clock?.ticks, rescue: !!window.localStorage.getItem('life-rescue304') };
    });
    check(r.mirror && r.ls === r.ticks && r.rescue && r.state !== 'failed' && !r.unsaved, '5в. три ошибки записи подряд — открытая жизнь пишется и в localStorage, статус «Сохранено»', r);
    await reload(pg);
    const a = await pg.evaluate(() => ({ ticks: s?.clock?.ticks, n: vaultIndex().ids.length, mode: store304.mode }));
    check(a.ticks === r.ticks && a.n === 3, '5в. перезагрузка, база всё ещё не пишет — открыта аварийная копия (последнее сыгранное), не отдельной жизнью', { a, t0 });
    await pg.evaluate(() => window.localStorage.removeItem('__broken304'));
    await reload(pg);
    await pg.evaluate(async () => { await __idle(); await new Promise(r => setTimeout(r, 400)); await __idle(); });
    const b = await pg.evaluate(async () => ({ ticks: s?.clock?.ticks, n: vaultIndex().ids.length, db: __dec((await __db())['life-character-' + s.saveId])?.clock?.ticks, left: Object.keys(window.localStorage).filter(k => /^life-(character|rescue304)/.test(k)) }));
    check(b.ticks === r.ticks && b.db === r.ticks && b.n === 3 && !b.left.length, '5в. база снова пишет — аварийная копия в базе, из localStorage убрана', b);
    await ctx.close();
  });

  await section('5г. жизнь без записи в списке', async () => {
    const v = JSON.parse(snap['life-vault-v1']); v.ids = v.ids.filter(x => x !== L1.id);
    const ctx = await context(browser, { seed: { ...snap, 'life-vault-v1': JSON.stringify(v) } });
    const pg = await openPage(ctx);
    const r = await pg.evaluate(id => ({ has: vaultIndex().ids.includes(id), n: vaultIndex().ids.length }), L1.id);
    check(r.has && r.n === 3, '5г. жизнь, которой нет в списке, при открытии возвращается в список', r);
    await ctx.close();
  });

  // ---------- 6. Нет места в базе ----------
  await section('6. нет места', async () => {
    const ctx = await context(browser, { seed: snap, init: [[() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { if (window.__quota304 && String(k).startsWith('life-character-')) throw new DOMException('Нет места', 'QuotaExceededError'); return put.call(this, v, k); }; }, null]] });
    const pg = await openPage(ctx);
    await pg.evaluate(() => __idle());
    const back0 = await pg.evaluate(id => __db().then(d => !!d['life-character-' + id + '-backup']), L1.id);
    await pg.evaluate(() => { __born('it'); });
    await pg.evaluate(H);
    const t0 = await pg.evaluate(async () => { for (let i = 0; i < 6; i++) __H.run(1, .25); __close(); __flush(); await __idle(); return s.clock.ticks; });
    const r = await pg.evaluate(async () => {
      window.__quota304 = true; __month(1); __flush();
      await new Promise(res => { const t = () => store304.failing ? res() : setTimeout(t, 20); t(); });
      await new Promise(res => setTimeout(res, 50));
      const out = { state: status275.state, issue: status275.issue, text: document.querySelector('.save-status275')?.textContent || '', unsaved: unsavedHere275(), ticks: s.clock.ticks };
      __month(1); __flush(); await new Promise(res => setTimeout(res, 50));
      out.stillFailed = status275.state === 'failed';
      saveTrouble275(); out.title = document.querySelector('#modal h2')?.textContent || ''; out.opts = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim()); out.list = document.querySelectorAll('#modal .space27566-list li').length; __close();
      return out;
    });
    const db1 = await pg.evaluate(() => __db().then(d => __dec(d['life-character-' + s.saveId])?.clock?.ticks));
    check(r.state === 'failed' && r.issue === 'quota' && /нет места/i.test(r.text), '6. запись в базу не прошла — «Не удалось сохранить: нет места»', r);
    check(r.unsaved && r.stillFailed, '6. открытая жизнь — несохранённая, следующая запись в память статус не сбрасывает', r);
    check(db1 === t0, '6. в базе прежнее сохранение', `${db1} / ${t0}`);
    check(/Не удалось сохранить/.test(r.title) && r.list >= 4 && r.opts.filter(x => /^Удалить «/.test(x)).length === 3 && r.opts.includes('Скачать копию всех жизней'), '6. окно «Не удалось сохранить» (275.66): что сколько занимает, «Удалить «…»…» у других жизней, «Скачать копию всех жизней»', r);
    const ok = await pg.evaluate(async () => { window.__quota304 = false; saveManually(); await __idle(); await new Promise(res => setTimeout(res, 50)); return { state: status275.state, unsaved: unsavedHere275(), ticks: s.clock.ticks, db: __dec((await __db())['life-character-' + s.saveId])?.clock?.ticks }; });
    check(ok.state === 'saved' && !ok.unsaved && ok.db === ok.ticks, '6. место появилось — запись прошла, «Сохранено»', ok);
    const z = await pg.evaluate(id => __db().then(d => ({ back: !!d['life-character-' + id + '-backup'], z: JSON.parse(d['life-space27566'] || '{}').lives?.[id]?.z })), L1.id);
    check(back0 && !z.back && z.z === 9, '6. при нехватке места завершённая жизнь стала компактнее (275.66): копии нет, запись пересжата', { back0, ...z });
    await ctx.close();
  });

  // ---------- 7. Большая жизнь ----------
  await section('7. жизнь больше 10 МБ', async () => {
    const ctx = await context(browser);
    const pg = await openPage(ctx);
    await pg.evaluate(() => { localStorage.clear(); __born('jp'); });
    const r = await pg.evaluate(async () => {
      const chunk = new Uint8Array(65536), parts = [];
      for (let n = 0; n < 9e6; n += 65536) { crypto.getRandomValues(chunk); let b = ''; for (const x of chunk) b += String.fromCharCode(x); parts.push(btoa(b)); }
      s.flags.pad304 = parts.join('').slice(0, 12e6);
      const json = JSON.stringify(s).length;
      const t = performance.now(); __flush(); const sync = performance.now() - t; await __idle();
      return { json, sync: Math.round(sync), total: Math.round(performance.now() - t), state: status275.state, stored: localStorage.getItem('life-character-' + s.saveId).length };
    });
    console.log(`     жизнь ${(r.json / 1048576).toFixed(1)} млн знаков JSON, запись ${(r.stored / 1048576).toFixed(1)} млн: save() ${r.sync} мс, до подтверждения базы ${r.total} мс`);
    await reload(pg);
    const len = await pg.evaluate(() => s?.flags?.pad304?.length);
    check(r.json > 12e6 && r.state === 'saved' && len === 12e6, '7. жизнь больше 12 млн знаков записана и после перезагрузки читается', { ...r, len });
    await ctx.close();
  });

  // ---------- 8. Прежняя сборка после переноса ----------
  await section('8. прежняя сборка', async () => {
    let old = false;
    const ctx = await context(browser, { seed: snap, old: () => old });
    const pg = await openPage(ctx);
    await pg.waitForFunction(() => store304.migratedRemoved !== undefined, null, { timeout: 15000 }).catch(() => {});
    old = 'inject'; await reload(pg);
    const rj = await pg.evaluate(() => ({ store: typeof store304 !== 'undefined' ? store304.mode : '-', s: s?.saveId, n: vaultIndex().ids.filter(id => readLife(id)).length }));
    check(rj.store === 'idb' && rj.s === L3.id && rj.n === 3, '8. прежняя сборка без интернета (офлайн-кэш), слой хранения подставлен сервис-воркером — видит жизни из базы и открывает ту же', rj);
    const tj = await pg.evaluate(async () => { s.flags.old304j = 1; __flush(); await new Promise(r => setTimeout(r, 300)); if (typeof store304.idle === 'function') await Promise.race([store304.idle(), new Promise(r => setTimeout(r, 5000))]); /* 454: мигало — перезагрузка раньше, чем база подтвердила запись; ждём store304.idle() */ return store304.writes; });
    old = false; await reload(pg);
    check(await pg.evaluate(() => s?.flags?.old304j === 1), '8. сыгранное в прежней сборке с подставленным слоем — в базе, новая сборка его видит', tj);
    old = true; await reload(pg);
    const r = await pg.evaluate(() => ({ store: typeof store304, s: !!s, n: vaultIndex().ids.length, intro: !!document.querySelector('#country') }));
    check(r.store === 'undefined' && !r.s && r.n === 0 && r.intro, '8. прежняя сборка после переноса: жизней не видит, экран новой жизни (жизни в базе целы)', r);
    const fresh = await pg.evaluate(() => { s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', 'br'); set('startAge', '18'); start(); try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} let g = 0; while ($('#modal').open && g++ < 5) closeModal(); save(); if (typeof flushSave264 === 'function') flushSave264(); return { id: s.saveId, name: s.name + ' ' + s.surname }; });
    // Старая копия L3 (как будто осталась после переноса) и более новая версия L1 (прежняя сборка играла её).
    const L1new = { ...L1.life, savedAt: new Date(Date.now() + 864e5).toISOString(), flags: { ...L1.life.flags, old304: 1 } };
    await pg.evaluate(([k3, v3, k1, v1]) => { window.localStorage.setItem(k3, v3); window.localStorage.setItem(k1, v1); }, ['life-character-' + L3.id, L3.main, 'life-character-' + L1.id, JSON.stringify(L1new)]);
    old = false; await reload(pg);
    await pg.waitForTimeout(400);
    await pg.evaluate(() => __idle());
    const b = await pg.evaluate(id => { const ids = vaultIndex().ids, list = ids.map(x => readLife(x)).filter(Boolean); return { n: ids.length, hasNew: ids.includes(id), copies: list.filter(l => l.flags?.old304).length, toast: __toast(), l3: list.filter(l => l.name === s.name && l.surname === s.surname).length }; }, fresh.id);
    await pg.waitForTimeout(300); await pg.evaluate(() => __idle());
    const real = await pg.evaluate(() => Object.keys(__real()).filter(k => /^life-character-/.test(k)));
    check(b.hasNew, '8. жизнь, начатая прежней сборкой, перенесена при следующем открытии', b);
    check(b.copies === 1 && /нашлась ещё одна версия жизни/.test(b.toast), '8. более новая версия жизни из localStorage — отдельной жизнью, с сообщением', b);
    check(b.n === 5, '8. в списке пять жизней: три, новая и копия; старая копия открытой не задвоилась', b.n);
    check(!real.length, '8. в localStorage ключей жизней не осталось', real);
    await ctx.close();
  });

  // ---------- 9. «Персонажи»: подсказки ----------
  await section('9. подсказки', async () => {
    const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
    const old = new Date(Date.now() - 40 * 864e5).toISOString();
    const ctx = await context(browser, { seed: { ...snap, 'life-first304': old }, ua, viewport: { width: 390, height: 800 } });
    const pg = await openPage(ctx);
    await pg.waitForTimeout(3500);
    const t = await pg.evaluate(() => __toast());
    check(/Копию всех жизней давно не скачивали/.test(t), '9. месяц без копии — тост при открытии', t);
    const a = await pg.evaluate(() => { openLives(); const d = $('#modal'), tips = [...d.querySelectorAll('.store304-tip')].map(x => x.textContent); const wide = document.documentElement.scrollWidth > innerWidth + 1; return { tips, wide }; });
    check(a.tips.some(x => /экран «Домой»/.test(x)), '9. iPhone вне экрана «Домой» — подсказка', a.tips);
    check(a.tips.some(x => /не скачивали больше месяца/.test(x)), '9. напоминание о копии в «Персонажах»', a.tips);
    check(!a.wide, '9. телефон: без горизонтальной прокрутки');
    const b = await pg.evaluate(() => { [...document.querySelectorAll('#modal .store304-x')].find(x => /Понятно/.test(x.textContent)).click(); __close(); openLives(); const tips = [...$('#modal').querySelectorAll('.store304-tip')].map(x => x.textContent); __close(); return { tips, flag: localStorage.getItem('life-ios304') }; });
    check(!b.tips.some(x => /экран «Домой»/.test(x)) && b.flag === '1', '9. подсказка закрывается и больше не показывается', b);
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 30000 }), pg.evaluate(() => { exportLives(); __click('^Скачать файл'); })]);
    const c = await pg.evaluate(() => { openLives(); const tips = [...$('#modal').querySelectorAll('.store304-tip')].map(x => x.textContent); __close(); return { tips, copy: localStorage.getItem('life-copy304') }; });
    check(!!dl && !c.tips.some(x => /не скачивали/.test(x)) && !!c.copy, '9. копия скачана — напоминания нет, дата копии записана', c);
    await reload(pg); await pg.waitForTimeout(3500);
    check(!/давно не скачивали/.test(await pg.evaluate(() => __toast())), '9. тост — не чаще раза в месяц');
    const p = await pg.evaluate(() => localStorage.getItem('life-persist304'));
    check(p === 'yes' || p === 'no', '9. persist() спрошен после первой записи', p);
    const w = await pg.evaluate(() => { ui304.est = { usage: 900e6, quota: 1000e6 }; openLives(); const box = $('#modal').querySelector('.space27566')?.textContent || ''; __close(); return box; });
    check(/Место почти занято/.test(w), '9. занято от 80% по estimate() — предупреждение 275.66', w.slice(0, 120));
    await ctx.close();
  });

  await section('9б. iPhone: игра с экрана «Домой»', async () => {
    const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
    const ctx = await context(browser, { ua, viewport: { width: 390, height: 800 }, init: [[() => { Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }); window.__shared304 = []; navigator.canShare = () => true; navigator.share = d => { window.__shared304.push(d.files.map(f => f.name + ':' + f.size)); return Promise.resolve(); }; }, null]] });
    const pg = await openPage(ctx);
    const a = await pg.evaluate(() => ({ intro: document.querySelector('#app .store304-home')?.textContent || '', lives: (openLives(), [...$('#modal').querySelectorAll('.store304-tip')].map(x => x.textContent)) }));
    await pg.evaluate(() => __close());
    check(/своё хранилище, отдельное от Safari/.test(a.intro) && /Восстановить из файла/.test(a.intro), '9б. пустое хранилище с экрана «Домой» — на экране новой жизни сказано, как перенести жизни из Safari', a.intro);
    check(a.lives.some(x => /отдельное от Safari/.test(x)), '9б. то же в «Персонажах»', a.lives);
    await pg.evaluate(() => { __born('ru'); __flush(); });
    const m = await pg.evaluate(() => { exportLives(); return { title: document.querySelector('#modal h2')?.textContent || '', opts: __opts() }; });
    check(/Копия всех жизней/.test(m.title) && ['Поделиться файлом', 'Скачать файл', 'Открыть копию в новой вкладке', 'Скопировать текст копии'].every(x => m.opts.includes(x)), '9б. «Скачать копию» на iPhone — окно с запасными путями', m);
    await pg.evaluate(() => __click('^Поделиться файлом'));
    const sh = await pg.evaluate(() => ({ shared: window.__shared304, copy: localStorage.getItem('life-copy304') }));
    check(sh.shared.length === 1 && /^life-side-effects-backup\.json:\d+/.test(sh.shared[0][0]) && !!sh.copy, '9б. «Поделиться файлом» — файл копии через navigator.share, дата копии записана', sh);
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 30000 }).catch(() => null), pg.evaluate(() => { exportLives(); __click('^Скачать файл'); })]);
    check(!!dl, '9б. «Скачать файл» — скачивание как раньше');
    const tip = await pg.evaluate(() => { localStorage.removeItem('life-ios304'); Object.defineProperty(navigator, 'standalone', { value: false, configurable: true }); openLives(); const x = [...$('#modal').querySelectorAll('.store304-tip')].map(x => x.textContent); __close(); return x; });
    check(tip.some(x => /экран «Домой»/.test(x) && /сами не перейдут/.test(x) && /Восстановить из файла/.test(x)), '9б. в Safari подсказка «экран «Домой»» говорит, что жизни туда переносятся копией', tip);
    await ctx.close();
  });

  await browser.close();
  console.log(`\n${pass} прошло, ${fail} не прошло · ${Math.round((Date.now() - T0) / 1000)} с`);
  process.exit(fail ? 1 : 0);
})();
