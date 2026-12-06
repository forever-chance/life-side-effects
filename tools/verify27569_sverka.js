// Проверки сборки 275.69 «Сверка №8» (fixes27569.js и точечные правки «275.69» в storage304-boot.js).
//   node tools/verify27569_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27569_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27569.js и storage304-boot.js из origin/main (BASE_REF): проверки сборки падают.
//   FIXTURE=путь — ещё и снимок localStorage старой сборки (JSON {ключ: значение}): тот же разбор, что в разделе 1.
//   SKIP=4 — без раздела 4 (он ждёт медленную базу ~40 с).
// Игра раздаётся с диска, сервер не нужен.
//  0. Порядок: fixes27569.js — после fixes27568.js, перед forks306.js, storage304.js и bootstrap61.js; офлайн-список, кэш.
//  1. Открытие жизни после 304: старое сохранение (без заготовки братьев и сестёр 274) открывается через базу (304) в
//     то же состояние, что прежним путём (STORE=off: жизнь открывает saves.js, код в конце файлов её видит), и через
//     три месяца с тем же зерном случайных чисел — то же. Шаги открытия — один раз при открытии страницы и один раз
//     при открытии через «Персонажи»; прежним путём loadCharacter не вызывается.
//  2. «Поехать вслед за семьёй?»: без разрешения — серая «Присоединиться к семье» с причиной; пока окно ждёт, жильё у
//     родителей не кончается; «Остаться…» — аренда и одна запись; переезд не прошёл — окно остаётся; с разрешением —
//     переезд и «Вы снова рядом».
//  3. Прогноз = факт на полгода с постоянной работой: jp (образ жизни «только сверх запаса» → проценты вклада следующих
//     месяцев) и de (родитель, у которого живёте, выходит на пенсию).
//  4. Хранилище 304: перезагрузка сразу после записи — открывается последняя версия, копии в localStorage убраны;
//     база отвечает 13 с (жизни уже в ней) — жизнь открывается, а не пустая игра; база ответила уже после перехода на
//     запасное место — жизнь всё равно открывается из базы.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27569\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
const BOOT_BASE = (() => { if (!BASE) return null; try { return cp.execSync(`git -C "${ROOT}" show ${process.env.BASE_REF || 'origin/main'}:storage304-boot.js`, { stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } })();
const SKIP = new Set(String(process.env.SKIP || '').split(',').filter(Boolean));
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('     ' + t);
async function section(name, fn) { if (SKIP.has(name[0])) { note(name + ' — пропущен (SKIP)'); return; } try { await fn(); } catch (e) { check(false, name + ' — раздел прерван', String(e && e.message || e).split('\n')[0].slice(0, 300)); } }
const BOOTED = "typeof start==='function'&&document.readyState==='complete'&&(typeof store304==='undefined'||store304.mode==='ls'||store304.booted)";

// opts: store 'off' — прежнее хранилище (жизнь открывает saves.js при загрузке); seed — снимок localStorage (один раз
// на контекст); rand — зерно Math.random с первой строки страницы; slow — задержка ответа indexedDB.open (мс, только при
// первом открытии страницы); boot — свой текст storage304-boot.js.
async function context(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, opts.store || '');
  if (opts.rand) await ctx.addInitScript(seed => { let r = seed; Math.random = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; }; const n = Date.UTC(2026, 11, 5, 12); Date.now = () => n; }, opts.rand);
  if (opts.seed) await ctx.addInitScript(snap => { const L = window.localStorage; if (L.getItem('__seeded27569')) return; L.clear(); for (const [k, v] of Object.entries(snap)) L.setItem(k, v); L.setItem('__seeded27569', '1'); }, opts.seed);
  if (opts.slow) await ctx.addInitScript(ms => {
    if (sessionStorage.getItem('__slow27569')) return;
    sessionStorage.setItem('__slow27569', '1');
    const F = IDBFactory.prototype, open = F.open;
    F.open = function (...a) {
      const r = open.apply(this, a); let h = null;
      Object.defineProperty(r, 'onsuccess', { configurable: true, get() { return h; }, set(fn) { h = fn; } });
      r.addEventListener('success', ev => setTimeout(() => { if (h) h.call(r, ev); }, ms));
      F.open = open;
      return r;
    };
  }, opts.slow);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (rel === 'blank27569.html') return r.fulfill({ status: 200, body: '<!doctype html><title>blank</title>', headers: { 'content-type': 'text/html' } });
    if (rel === 'storage304-boot.js' && (opts.boot || BOOT_BASE)) return r.fulfill({ status: 200, body: opts.boot ? opts.boot(String(BOOT_BASE || fs.readFileSync(path.join(ROOT, rel)))) : BOOT_BASE, headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  return ctx;
}
async function openPage(ctx, timeout = 90000) {
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.__errors = errors;
  await pg.goto('https://game.local/index.html');
  await pg.waitForFunction(BOOTED, null, { timeout });
  await pg.evaluate(helpers);
  return pg;
}
function helpers() {
  window.__quiet = () => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} };
  window.__close = () => { let g = 0; while ($('#modal').open && g++ < 5) closeModal(); };
  window.__flush = () => { save(); if (typeof flushSave264 === 'function') flushSave264(); };
  window.__idle = async () => { if (typeof store304 !== 'undefined' && store304.mode === 'idb') await store304.idle(); };
  window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
  window.__month = n => { for (let i = 0; i < (n || 1) && !s.dead; i++) { s.pending = []; __close(); s.clock.running = false; advanceMonth(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } } } s.pending = []; __close(); };
  window.__born = (cc, age, seed) => { s = null; intro(); const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; }; set('country', cc); set('startAge', String(age)); set('gender', 'f'); set('name', ''); if (seed) Math.random = seeded269(seed); start(); __quiet(); __close(); s.pending = []; s.clock.running = false; };
  window.__real = () => { const L = window.localStorage, o = {}; for (let i = 0; i < L.length; i++) { const k = L.key(i); o[k] = L.getItem(k); } return o; };
}
const norm = x => { if (!x) return x; x = JSON.parse(JSON.stringify(x)); delete x.savedAt; if (x.clock) { delete x.clock.running; delete x.clock.resumeAfterChoice; delete x.clock.choiceActive; } if (x.visual49) delete x.visual49.used; /* счётчики отрисовок (дубли id в старых сохранениях) */ return x; };
const deep = (a, b, p, out) => { if (JSON.stringify(a) === JSON.stringify(b)) return out; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) deep(a[k], b[k], p + '.' + k, out); return out; } out.push(p + ': ' + String(JSON.stringify(a)).slice(0, 100) + ' ≠ ' + String(JSON.stringify(b)).slice(0, 100)); return out; };
const storeKey = k => /^(life-character-|life-plain275-)/.test(k) || ['life-vault-v1', 'life-saves275', 'life-space27566', 'life-delete-journal17', 'life-side-effects-v1'].includes(k);

(async () => {
  const browser = await chromium.launch();
  const T0 = Date.now();

  await section('0. порядок и файлы', async () => {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('fixes27569.js'), b = order.indexOf('bootstrap61.js');
    check(i > 0 && order[i - 1] === 'fixes27568.js' && order.slice(i + 1, b).every(f => /^(fixes27573(-data)?|fixes2738(-data)?|fixes2739(-data)?|fixes27310(-data)?|fixes2737(-data)?|fixes27576(-data)?|fixes27577(-data)?|fixes27578(-data)?|mortality2581(-data)?|fixes2943(-data)?|fixes27574(-data)?|forks306|prof305|jobs305|camps307|wallets308|finale309|elder311|reviews313|emigr310|goals314|biz312|injury315|troupe317|romance316|fixes27571|fixes27570|storage304)(-data)?\.js$/.test(f)) && order[b - 1] === 'storage304.js', '0. fixes27569.js — сразу после fixes27568.js, за ним только 305–307 и storage304.js перед bootstrap61.js', order.slice(i - 1, b + 1));
    check(/fixes27569\.js\?v=275\.69"/.test(INDEX_RAW) && /storage304-boot\.js\?v=275\.(69|7\d)"/.test(INDEX_RAW) /* 275.74: и новее */, '0. ?v=275.69 у fixes27569.js и storage304-boot.js');
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), assets = JSON.parse(raw);
    check(assets.includes('fixes27569.js') && !raw.trim().includes('\n'), '0. fixes27569.js в offline-assets.json (одна строка)');
    const worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), name = (worker.match(/const offlineCache = '([^']+)'/) || [])[1] || '';
    check(/^life-offline-(30[8-9]|3[1-9]\d)(\.\d+)?$/.test(name) && name !== 'life-offline-308', '0. кэш офлайн-режима поднят (новее life-offline-308)', name);
    const src = fs.readFileSync(path.join(ROOT, 'fixes27569.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'storage304-boot.js'), 'utf8');
    check(!/\(\?<[!=]/.test(src), '0. без lookbehind (Safari до 16.4)');
  });

  // ---------- 1. Открытие жизни ----------
  await section('1. открытие жизни', async () => {
    // Старое сохранение: ребёнок 3 лет из сборки до 274 — без s.siblings274 (заготовку при открытии делал continue274.js
    // в конце файла: случайное число, план младших).
    let snaps = [];
    {
      const ctx = await context(browser, { store: 'off', rand: 777 }); // Date.now и Math.random закреплены: снимок тот же при каждом прогоне
      const pg = await openPage(ctx);
      const snap = await pg.evaluate(() => {
        localStorage.clear(); __born('ru', 0, 27569); __month(38);
        delete s.siblings274; __flush();
        const o = __real(); for (const k of Object.keys(o)) if (!/^life-(character|vault|saves275|space27566|plain275)/.test(k)) delete o[k];
        return o;
      });
      snaps.push(['ребёнок до 274 (без siblings274)', snap]);
      await ctx.close();
    }
    if (process.env.FIXTURE) snaps.push(['FIXTURE ' + path.basename(process.env.FIXTURE), JSON.parse(fs.readFileSync(process.env.FIXTURE, 'utf8'))]);
    for (const [label, snap] of snaps) {
      const get = async store => {
        const ctx = await context(browser, { store, seed: snap, rand: 4242 });
        const pg = await openPage(ctx);
        await pg.waitForTimeout(200);
        const r = await pg.evaluate(() => ({ mode: typeof store304 === 'undefined' ? 'none' : store304.mode, runs: typeof open27569Stat === 'object' ? open27569Stat.runs : null, errs: typeof open27569Stat === 'object' ? open27569Stat.errors : [], s: JSON.parse(JSON.stringify(s)) }));
        r.m3 = await pg.evaluate(() => { let x = 304; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; __month(3); return JSON.parse(JSON.stringify(s)); });
        r.errors = pg.__errors.slice();
        if (store !== 'off') {
          // «Персонажи»: другая жизнь и обратно — шаги ещё по разу.
          r.chars = await pg.evaluate(async () => {
            const id = s.saveId, before = open27569Stat.runs;
            __flush(); __born('nl', 18, 5); __flush(); const other = s.saveId;
            const mid = open27569Stat.runs;
            loadCharacter(id); __close();
            const back = { id: s.saveId, runs: open27569Stat.runs, sib: !!s.siblings274 };
            loadCharacter(other); __close();
            return { before, mid, back, again: open27569Stat.runs, now: s.saveId === other };
          }).catch(e => ({ error: String(e.message) }));
        }
        await ctx.close();
        return r;
      };
      const A = await get('off'), B = await get('');
      check(A.mode === 'ls' && B.mode === 'idb', '1. ' + label + ': прежний путь — localStorage, новый — база', [A.mode, B.mode]);
      const d0 = deep(norm(A.s), norm(B.s), 's', []), d3 = deep(norm(A.m3), norm(B.m3), 's+3', []);
      check(!d0.length, '1. ' + label + ': открыта через базу — то же состояние, что прежним путём', d0.slice(0, 6));
      check(!d3.length, '1. ' + label + ': и через три месяца с тем же зерном — то же', d3.slice(0, 6));
      check(!!B.s.siblings274, '1. ' + label + ': заготовка братьев и сестёр 274 — при открытии, а не в первом месяце', B.s.siblings274);
      check(BASE || (A.runs === 0 && B.runs === 1 && !B.errs.length), '1. ' + label + ': шаги открытия — один раз при открытии через базу, прежним путём — ни разу (их делает код в конце файлов)', { off: A.runs, idb: B.runs, errs: B.errs });
      const c = B.chars || {};
      check(BASE || (c.mid === c.before && c.back && c.back.runs === c.before + 1 && c.again === c.before + 2 && c.back.sib && c.now), '1. ' + label + ': «Персонажи» (loadCharacter) — по одному разу на открытие, новая жизнь — ни разу', c);
      check(!A.errors.length && !B.errors.length, '1. ' + label + ': без ошибок страницы', [A.errors.slice(0, 2), B.errors.slice(0, 2)]);
    }
  });

  // ---------- 2. «Поехать вслед за семьёй?» ----------
  await section('2. переезд семьи', async () => {
    const ctx = await context(browser, {});
    const pg = await openPage(ctx);
    const setup = () => {
      localStorage.clear(); __born('ru', 18, 2756901);
      const d = 25 - s.age; s.age = 25; s.birthYear = s.year - 25; for (const p of s.people) p.age += d;
      const ps = parents17().filter(p => p.alive);
      Object.assign(s.housing, { mode: 'parents', occupant: ps[0].id, active: true, propertyId: null });
      ensureHome();
      for (const p of ps) { p.country = 'fr'; p.city18 = cities.fr[0]; }
      s.pending = []; queueOnce({ type: 'familyMove', id: ps[0].id, country: 'fr', from: 'ru' });
      return ps[0].id;
    };
    const r = await pg.evaluate(setup => {
      const pid = (0, eval)('(' + setup + ')')();
      const out = {};
      ensureHome();
      out.held = { mode: s.housing.mode, occ: s.housing.occupant === pid, logs: s.log.slice(0, 3).map(e => e.title) };
      resolvePending();
      const btns = [...document.querySelectorAll('#modal .options button, #modal button')];
      const join = btns.find(b => /^Присоединиться к семье/.test(b.textContent.trim()));
      out.title = document.querySelector('#modal h2, #modal h1')?.textContent || '';
      out.join = join ? { disabled: join.disabled || join.getAttribute('aria-disabled') === 'true', text: join.closest('li,div')?.textContent || join.textContent } : null;
      out.modalText = document.querySelector('#modal')?.textContent.slice(0, 600) || '';
      const stay = btns.find(b => /^Остаться и объяснить свой выбор/.test(b.textContent.trim()));
      out.hasStay = !!stay;
      const n0 = s.log.length;
      if (stay) stay.click();
      __close();
      out.after = { mode: s.housing.mode, occ: s.housing.occupant, pending: s.pending.filter(q => q.type === 'familyMove').length, logs: s.log.slice(0, Math.max(0, s.log.length - n0) + 1).map(e => e.title), country: s.country };
      return out;
    }, setup.toString());
    check(r.held && r.held.mode === 'parents' && r.held.occ && !r.held.logs.includes('Жилищная договоренность закончилась'), '2. пока окно ждёт решения — жильё у родителей не кончается', r.held);
    check(r.join && r.join.disabled && /разрешение на проживание во Франции/.test(r.modalText), '2. без разрешения — «Присоединиться к семье» серая с причиной «Нужно разрешение на проживание во Франции»', [r.join, r.modalText.slice(0, 300)]);
    check(r.hasStay && r.after.mode === 'rent' && !r.after.occ && r.after.pending === 0 && r.after.logs.includes('Своя география') && !r.after.logs.includes('Жилищная договоренность закончилась') && !r.after.logs.includes('Вы снова рядом'), '2. «Остаться и объяснить свой выбор» — аренда, одна запись «Своя география»', r.after);
    // Переезд не прошёл (плательщики не смогли) — окно остаётся; с разрешением — переезд.
    const r2 = await pg.evaluate(setup => {
      const pid = (0, eval)('(' + setup + ')')();
      s.citizenships = [...new Set([...(s.citizenships || [s.country]), 'fr'])];
      s.cash = 100 * c().cost;
      const out = {};
      const keep = relocateWithFamily; relocateWithFamily = () => { toast('У выбранных плательщиков не хватает средств.'); };
      try {
        resolvePending();
        const join = [...document.querySelectorAll('#modal button')].find(b => /^Присоединиться к семье/.test(b.textContent.trim()));
        out.enabled = !!join && !join.disabled;
        if (join) join.click();
      } finally { relocateWithFamily = keep; }
      __close();
      out.fail = { pending: s.pending.filter(q => q.type === 'familyMove').length, logs: s.log.slice(0, 2).map(e => e.title), country: s.country, mode: s.housing.mode };
      resolvePending();
      const join = [...document.querySelectorAll('#modal button')].find(b => /^Присоединиться к семье/.test(b.textContent.trim()));
      if (join) join.click();
      __close();
      out.ok = { pending: s.pending.filter(q => q.type === 'familyMove').length, logs: s.log.slice(0, 4).map(e => e.title), country: s.country, mode: s.housing.mode, occ: s.housing.occupant === pid };
      return out;
    }, setup.toString());
    check(r2.enabled && r2.fail.pending === 1 && !r2.fail.logs.includes('Вы снова рядом') && r2.fail.country === 'ru', '2. переезд не прошёл — окно остаётся, записи «Вы снова рядом» нет', r2);
    check(r2.ok.country === 'fr' && r2.ok.pending === 0 && r2.ok.logs.includes('Вы снова рядом'), '2. с разрешением — переезд к семье и «Вы снова рядом»', r2.ok);
    check(!r2.ok.logs.includes('Жилищная договоренность закончилась'), '2. переезд к семье — одна запись, без «Жилищная договоренность закончилась»', r2.ok.logs);
    // Без денег на дорогу (правило 275.60 «одна кнопка» исполняет «Остаться» без окна) — одна запись.
    const r3 = await pg.evaluate(setup => {
      (0, eval)('(' + setup + ')')();
      s.citizenships = [...new Set([...(s.citizenships || [s.country]), 'fr'])]; s.cash = 0;
      const n0 = s.log.length; resolvePending(); const open = $('#modal').open; __close();
      return { open, mode: s.housing.mode, pending: s.pending.filter(q => q.type === 'familyMove').length, logs: s.log.slice(0, s.log.length - n0).map(e => e.title) };
    }, setup.toString());
    check(!r3.open && r3.mode === 'rent' && r3.pending === 0 && r3.logs.length === 1 && r3.logs[0] === 'Своя география', '2. без денег на дорогу — «Остаться» само, одна запись «Своя география»', r3);
    // С питомцем: окно «Питомцы и переезд». «×» — окно семьи снова, жильё у родителей; «Взять с собой» — переезд, «Вы снова рядом».
    const r4 = await pg.evaluate(setup => {
      const pid = (0, eval)('(' + setup + ')')();
      if (typeof makePet291 === 'function') makePet291({ key: 'cat27569', kind: 'cat', owner: 'player', keeper: 'player', payer: 'player' });
      s.citizenships = [...new Set([...(s.citizenships || [s.country]), 'fr'])]; s.cash = 100 * c().cost;
      const n0 = s.log.length, out = {};
      const btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test(b.textContent.trim()));
      resolvePending(); btn(/^Присоединиться к семье/)?.click();
      out.pets = document.querySelector('#modal h2, #modal h1')?.textContent || '';
      $('#modal').querySelector('button.close')?.click(); if ($('#modal').open && !/Поехать вслед/.test(document.querySelector('#modal h2, #modal h1')?.textContent || '')) closeModal();
      out.x = { title: $('#modal').open ? document.querySelector('#modal h2, #modal h1')?.textContent : null, mode: s.housing.mode, occ: s.housing.occupant === pid, pending: s.pending.filter(q => q.type === 'familyMove').length, country: s.country };
      if (!$('#modal').open) resolvePending();
      btn(/^Присоединиться к семье/)?.click();
      btn(/^Взять с собой/)?.click(); __close();
      out.take = { country: s.country, pending: s.pending.filter(q => q.type === 'familyMove').length, logs: s.log.slice(0, s.log.length - n0).map(e => e.title) };
      return out;
    }, setup.toString());
    check(/Питомцы и переезд/.test(r4.pets) && r4.x.mode === 'parents' && r4.x.occ && r4.x.pending === 1 && r4.x.country === 'ru', '2. с питомцем: «×» в окне питомцев — решение ждёт, жильё у родителей', r4);
    check(r4.take.country === 'fr' && r4.take.pending === 0 && r4.take.logs.filter(t => t === 'Вы снова рядом').length === 1 && !r4.take.logs.includes('Жилищная договоренность закончилась'), '2. с питомцем: «Взять с собой» — переезд и одна запись «Вы снова рядом»', r4.take);
    check(!pg.__errors.length, '2. без ошибок страницы', pg.__errors.slice(0, 3));
    await ctx.close();
  });

  // ---------- 3. Прогноз = факт ----------
  await section('3. прогноз', async () => {
    for (const [cc, k] of [['jp', 2], ['jp', 3], ['de', 2], ['de', 0]]) {
      const ctx = await context(browser, {});
      const pg = await openPage(ctx);
      const r = await pg.evaluate(([cc, k]) => {
        localStorage.clear(); __born(cc, 18, 77 + k);
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        window.save = () => true; if (typeof flushSave264 === 'function') window.flushSave264 = () => {};
        const d = 40 - s.age; s.age = 40; s.birthYear = s.year - 40; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations();
        const x = path16(); for (const l of Object.keys(lang16)) x.languages[l] = Math.max(x.languages[l] || 0, 6); for (const f of Object.keys(fields16)) x.experience.skills[f] = Math.max(x.experience.skills[f] || 0, 70); s.skill = Math.max(s.skill, 70);
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        s.cash = 20000 * fxRate86(s.country);
        const sal = vacancyWage97(s.country, residenceCity()) * .9;
        const v = { id: 'vac-test-retail-' + k, profession: 'retail', title: profession16('retail').title, country: cc, city: residenceCity(), area: s.housing?.area || 'center', format: 'near', language: country16[cc][0], allowedCountries: [cc], hours28: 40, fraction28: 1, fullHours28: 40, salary: sal, salaryFull28: sal, employmentType28: 'employee', expires: s.clock.ticks + 6, contract45: { type: 'permanent', months: null } };
        s.job = null; s.workHours = null;
        const a = { id: id16('jobapp'), vacancy: v, status: 'accepted', probability: 1, roll: 0, interviewRoll: 0, expires: s.clock.ticks + 3 };
        x.jobApplications.push(a);
        const t = toast; toast = () => {}; try { startJob16(a.id); } finally { toast = t; }
        __close(); s.pending = [];
        x.search = false; s.jobSearch.enabled = false;
        const rand = Math.random; Math.random = (r => () => .1 + .89 * r())(rand);
        const out = { job: !!s.job, mode: s.housing.mode, rows: [] };
        try {
          const F = forecast27514(6);
          for (let m = 0; m < 6; m++) {
            __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; __close();
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; __close(); }
            out.rows.push(Math.round(F[m].cash - s.cash));
          }
        } finally { Math.random = rand; }
        out.par = s.people.filter(p => ['Мать', 'Отец'].includes(p.role)).map(p => p.aging58?.retired);
        return out;
      }, [cc, k]);
      check(r.job && r.rows && r.rows.every(d => Math.abs(d) <= 1), '3. ' + cc + ' (зерно ' + (77 + k) + ', постоянная работа, живёт ' + r.mode + '): прогноз на полгода = факт', r);
      check(!pg.__errors.length, '3. ' + cc + ': без ошибок страницы', pg.__errors.slice(0, 3));
      await ctx.close();
    }
  });

  // ---------- 4. Хранилище 304 ----------
  await section('4. хранилище', async () => {
    // а) Перезагрузка сразу после записи.
    {
      const ctx = await context(browser, {});
      const pg = await openPage(ctx);
      await pg.evaluate(() => { localStorage.clear(); __born('nl', 18, 3); __month(12); __flush(); });
      await pg.evaluate(() => __idle());
      let bad = 0, N = +(process.env.RELOADS || 12);
      for (let i = 0; i < N; i++) {
        const mark = 'm27569-' + i;
        await pg.evaluate(m => { s.mark27569 = m; s.cash += 1; __flush(); }, mark);
        if (i % 2) await pg.reload(); else { await pg.goto('https://game.local/blank27569.html'); await pg.goto('https://game.local/index.html'); }
        await pg.waitForFunction(BOOTED, null, { timeout: 60000 });
        await pg.evaluate(helpers);
        const got = await pg.evaluate(() => s && s.mark27569);
        if (got !== mark) bad++;
      }
      check(!bad, '4а. перезагрузка сразу после записи (' + N + ' раз) — открывается последняя версия', { bad, N });
      await pg.evaluate(() => __idle()); await pg.waitForTimeout(300);
      const left = await pg.evaluate(() => Object.keys(__real()).filter(k => /^(life-character-|life-plain275-)/.test(k) || ['life-vault-v1', 'life-saves275', 'life-space27566', 'life-rescue304'].includes(k)));
      check(!left.length, '4а. копии при уходе из localStorage убраны (запись в базе подтверждена)', left);
      const real = await pg.evaluate(() => __real());
      check(BASE || real['life-idb304'] === '1', '4а. отметка «жизни лежат в базе» (life-idb304)', Object.keys(real));
      const errs = pg.__errors.filter(e => !/clubsCatalog19|reading 'name'/.test(e));
      check(!errs.length, '4а. без ошибок страницы', errs.slice(0, 3));
      await ctx.close();
    }
    // б) База отвечает 13 с, жизни уже в ней (жизнь начата с 304 — переноса не было): та же вкладка-профиль, вторая страница.
    {
      const ctx = await context(browser, { slow: 13000 });
      const pg0 = await ctx.newPage();
      await pg0.goto('https://game.local/blank27569.html');
      await pg0.evaluate(() => sessionStorage.setItem('__slow27569', '1')); // первая страница — без задержки
      await pg0.goto('https://game.local/index.html');
      await pg0.waitForFunction(BOOTED, null, { timeout: 60000 });
      await pg0.evaluate(helpers);
      const id = await pg0.evaluate(async () => { localStorage.clear(); __born('de', 18, 4); __month(6); s.mark27569 = 'slow'; __flush(); await __idle(); return s.saveId; });
      await pg0.close();
      const t0 = Date.now();
      const pg = await ctx.newPage();
      const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('https://game.local/index.html');
      await pg.waitForTimeout(11500);
      const slowCls = await pg.evaluate(() => ({ cls: document.documentElement.className, txt: getComputedStyle(document.body, '::after').content }));
      check(/boot304-slow/.test(slowCls.cls) && /Ждём хранилище браузера/.test(slowCls.txt), '4б. через 10 с ожидания — «Ждём хранилище браузера…» вместо «Загрузка…»', slowCls);
      let r = null;
      try { await pg.waitForFunction("typeof store304!=='undefined'&&store304.booted&&typeof s!=='undefined'&&!!s", null, { timeout: 60000 }); r = await pg.evaluate(() => ({ mode: store304.mode, id: s.saveId, mark: s.mark27569, cls: document.documentElement.className })); } catch (e) { r = await pg.evaluate(() => ({ mode: store304.mode, booted: store304.booted, s: !!s })).catch(e => String(e)); }
      const sec = Math.round((Date.now() - t0) / 1000);
      check(r && !/boot304/.test(r.cls || ''), '4б. жизнь открыта — подпись ожидания снята', r);
      check(r && r.mode === 'idb' && r.id === id && r.mark === 'slow', '4б. база отвечает 13 с, жизни уже в ней — открыта жизнь из базы, а не игра без жизни (' + sec + ' с)', r);
      check(!errors.length, '4б. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    {
      // в) База ответила уже после перехода на запасное место (здесь ждём не 45 с, а 11 с; база отвечает через 15 с).
      const ctx = await context(browser, { slow: 15000, boot: src => src.replace('waitMovedMs:45000', 'waitMovedMs:11000') });
      const pg0 = await ctx.newPage();
      await pg0.goto('https://game.local/blank27569.html');
      await pg0.evaluate(() => sessionStorage.setItem('__slow27569', '1'));
      await pg0.goto('https://game.local/index.html');
      await pg0.waitForFunction(BOOTED, null, { timeout: 60000 });
      await pg0.evaluate(helpers);
      const id = await pg0.evaluate(async () => { localStorage.clear(); __born('fr', 18, 6); __month(6); s.mark27569 = 'late'; __flush(); await __idle(); return s.saveId; });
      await pg0.close();
      const pg = await ctx.newPage();
      const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('https://game.local/index.html');
      await pg.waitForFunction("typeof store304!=='undefined'&&store304.booted", null, { timeout: 60000 });
      const first = await pg.evaluate(() => ({ mode: store304.mode, s: typeof s !== 'undefined' && !!s }));
      let r = null;
      try { await pg.waitForFunction("store304.mode==='idb'&&typeof s!=='undefined'&&!!s", null, { timeout: 30000 }); r = await pg.evaluate(() => ({ mode: store304.mode, late: !!store304.late, id: s.saveId, mark: s.mark27569 })); } catch (e) { r = await pg.evaluate(() => ({ mode: store304.mode, s: !!s })).catch(e => String(e)); }
      check(first.mode === 'fallback' && !first.s, '4в. база не ответила вовремя — сначала запасное место без жизни', first);
      check(r && r.mode === 'idb' && r.late && r.id === id && r.mark === 'late', '4в. база ответила позже — жизнь открыта из базы', r);
      check(!errors.length, '4в. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    {
      // г) База ответила позже, а на запасном месте уже начали новую жизнь — жизни из базы не теряются (список — объединение).
      const ctx = await context(browser, { slow: 15000, boot: src => src.replace('waitMovedMs:45000', 'waitMovedMs:11000') });
      const pg0 = await ctx.newPage();
      await pg0.goto('https://game.local/blank27569.html');
      await pg0.evaluate(() => sessionStorage.setItem('__slow27569', '1'));
      await pg0.goto('https://game.local/index.html');
      await pg0.waitForFunction(BOOTED, null, { timeout: 60000 });
      await pg0.evaluate(helpers);
      const old = await pg0.evaluate(async () => { localStorage.clear(); __born('fr', 18, 6); __month(3); __flush(); await __idle(); return s.saveId; });
      await pg0.close();
      const pg = await ctx.newPage();
      const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('https://game.local/index.html');
      await pg.waitForFunction("typeof store304!=='undefined'&&store304.booted&&store304.mode==='fallback'", null, { timeout: 60000 });
      await pg.evaluate(helpers);
      const fresh = await pg.evaluate(() => { __born('nl', 18, 8); __month(1); __flush(); return s.saveId; });
      let r = null;
      try { await pg.waitForFunction("store304.mode==='idb'", null, { timeout: 30000 }); await pg.evaluate(() => __idle()); r = await pg.evaluate(() => ({ mode: store304.mode, id: s.saveId, ids: vaultIndex().ids, old: !!readLife(vaultIndex().ids[0]) })); } catch (e) { r = await pg.evaluate(() => ({ mode: store304.mode })).catch(e => String(e)); }
      check(r && r.mode === 'idb' && r.id === fresh && r.ids.includes(old) && r.ids.includes(fresh), '4г. база ответила, когда на запасном месте уже новая жизнь: обе жизни в списке, открыта новая', { r, old, fresh });
      await pg.evaluate(() => __flush()); await pg.reload(); await pg.waitForFunction(BOOTED, null, { timeout: 60000 });
      const r2 = await pg.evaluate(() => ({ mode: store304.mode, id: s && s.saveId, ids: vaultIndex().ids }));
      check(r2.mode === 'idb' && r2.id === fresh && r2.ids.includes(old), '4г. после перезагрузки — обе жизни в базе', r2);
      check(!errors.length, '4г. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    {
      // д) База закрыла соединение (iOS «Connection lost»): запись пошла через новое открытие базы — следующая запись не
      //    считается чужой («Эта вкладка больше не может обновить сохранение»).
      const ctx = await context(browser, {});
      const pg = await openPage(ctx);
      const r = await pg.evaluate(async () => {
        localStorage.clear(); __born('nl', 18, 7); __month(3); s.mark27569 = 'v3'; __flush(); await __idle();
        const key = 'life-character-' + s.saveId, mk = v => { try { return JSON.parse(unpack275(v)).mark27569; } catch (e) { return null; } };
        const out = { conflicts: 0, toasts: [] };
        const oc = store304.onConflict; store304.onConflict = id => { out.conflicts++; return oc && oc(id); };
        const T = IDBDatabase.prototype.transaction; window.__failW = true;
        IDBDatabase.prototype.transaction = function (n, mode, ...r) { if (window.__failW && mode === 'readwrite') throw new DOMException('Connection lost', 'UnknownError'); return T.call(this, n, mode, ...r); };
        s.mark27569 = 'v5'; s.cash += 5; __flush(); await new Promise(r => setTimeout(r, 50));
        window.__failW = false;
        let hid = false; Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
        document.dispatchEvent(new Event('visibilitychange'));
        const T0 = toast; toast = m => { out.toasts.push(String(m).slice(0, 60)); return T0(m); };
        s.mark27569 = 'v7'; s.cash += 7; save(); flushSave264(); await __idle();
        toast = T0; IDBDatabase.prototype.transaction = T;
        out.mem = mk(localStorage.getItem(key)); out.db = mk((await store304.dbRead()).get(key));
        return out;
      });
      check(r.conflicts === 0 && !r.toasts.some(t => /больше не может обновить/.test(t)) && r.mem === 'v7' && r.db === 'v7', '4д. соединение с базой оборвалось — следующая запись доходит, ложной «другой вкладки» нет', r);
      // е) Метка аварийной копии общая для вкладок: своя копия при уходе убирается, чужая (другой вкладки) остаётся.
      const m = await pg.evaluate(async () => {
        const L = window.localStorage;
        L.setItem('life-rescue304', JSON.stringify({ v: 2, at: '2026-01-01T00:00:00Z', ids: ['other-life'], tabs: { othertab: { at: '2026-01-01T00:00:00Z', ids: ['other-life'] } } }));
        L.setItem('life-character-other-life', 'x');
        s.mark27569 = 'v9'; __flush();
        window.dispatchEvent(new Event('pagehide'));
        const mid = JSON.parse(L.getItem('life-rescue304') || 'null');
        await __idle(); await new Promise(r => setTimeout(r, 200));
        const end = JSON.parse(L.getItem('life-rescue304') || 'null');
        L.removeItem('life-character-other-life');
        return { mid: mid && Object.keys(mid.tabs || {}), end: end && end.tabs, ids: end && end.ids };
      });
      check(m.mid && m.mid.length === 2 && m.end && Object.keys(m.end).length === 1 && m.end.othertab && JSON.stringify(m.ids) === '["other-life"]', '4е. метка аварийной копии: у каждой вкладки свой список — своя копия убрана, копия другой вкладки осталась', m);
      check(!pg.__errors.length, '4д–е. без ошибок страницы', pg.__errors.slice(0, 3));
      await ctx.close();
    }
  });

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1: без fixes27569.js и правок storage304-boot.js)' : ''}${process.env.INF === 'off' ? ' · INF=off' : ''} · ${Math.round((Date.now() - T0) / 1000)} с`);
  process.exit(fail ? 1 : 0);
})();
