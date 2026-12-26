// 400 «Сверка №26» — стыки 389–409 (389–399, 395.1–395.12, 397.1, 401–406, 409).
//  0. Подключение: fixes400-data.js и fixes400.js после health409.js, перед fixes27590-data.js; offline-assets.json;
//     кэш 317.238 или новее; ?v=400; без Math.random, lookbehind и верхних let/var; CLAUDE.md и CHANGES-400.txt.
//  1. 402 × 399: строка ph в разрешениях по найму (permit402('ph') — не запасной вариант).
//  2. 382 × 402: предложение с переездом в другую страну — причина «это в другой стране, а переезд — ваше решение»,
//     удалённое из дома — прежняя проверка; без 402 — прежняя причина.
//  3. Откат: fixes27590-q.js подписывает статусы withdrawn402 и lapsed388 в прежней сборке (status16 без них).
//     И запись тихой развилки с часами — «В расписании на это — N ч в неделю, пока дело не пройдёт».
//  6. 359 × 382: годовщины и дни рождения партнёра и родителей — запись не повторяется год к году.
//  7. 275 × 393: на телефоне 390 в «Масле» статус «Не сохранено — скачайте копию» виден в шапке (обычный — в «…»).
//  4. Прогноз = факт (27514) на полгода в ph, ae, ar, ke, kz и ru — взрослый с работой и съёмным жильём.
//  5. Старые сохранения: жизнь сборки до 388 (ae) и до 403 (kr) открывается в 400 со всеми флагами и идёт два года —
//     без ошибок страницы, NaN, «года по кругу» (275.98) и остановок месяца (381); импорт копии (importLives) той же
//     жизни и продолжение 274 за близкого после смерти — без ошибок.
// Запуск: node tools/verify400_sverka.js (INF=off — без индекса; BASE=1 — index.html и fixes27590-q.js из REF — падает;
//   ONLY=0,1,… — разделы; OLD388, OLD403 — коммиты старых сборок).
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const REF = process.env.REF || 'bc954bd3';
const git = (args) => { try { return require('child_process').execSync('git -C "' + ROOT + '" ' + args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }); } catch (e) { return null; } };
const OVERRIDE = {};
if (BASE) { for (const f of ['index.html', 'fixes27590-q.js']) { const t = git('show ' + REF + ':' + f); if (t) OVERRIDE[f] = t; } }
const INDEX = BASE ? (OVERRIDE['index.html'] || INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const OLD388 = process.env.OLD388 || '8bd1bbbe' /* 390 — последняя сборка перед 388 */, OLD403 = process.env.OLD403 || '913fb841' /* слияние 401 — перед 403 */;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const FLAGS = ['__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On', '__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__adm345On', '__circ347On', '__vol348On', '__bg350On', '__chg351On', '__fu352On', '__w353On', '__idol354On', '__idol367On', '__wed359On', '__bday361On', '__step363On', '__fon375On', '__move377On', '__invest378On', '__turn379On', '__fon381On', '__char382On', '__view383On', '__plans385On', '__auto386On', '__fix388On', '__nk390On', '__fix394On', '__gift401On', '__abroad402On', '__learn403On', '__divorce3971On'];

function route(ctx, roots) {
  return ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    const pre = Object.keys(roots).find(k => k && rel.startsWith(k + '/'));
    const root = pre ? roots[pre] : roots[''];
    if (pre) rel = rel.slice(pre.length + 1);
    rel = rel || 'index.html';
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '' });
    if (rel === 'offline-game.js' || rel === 'offline-worker.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
    if (root === ROOT && rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(root, rel);
    if (!f.startsWith(root) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: root === ROOT && OVERRIDE[rel] != null ? OVERRIDE[rel] : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
}

async function page(browser, { country = 'ru', seed = 400, gender = 'f', age = '18', flags = [] } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, fl]) => { if (inf === 'off') window.__inf294Off = true; window.__countries357All = true; for (const k of fl) window[k] = 1; }, [process.env.INF || '', flags]);
  await route(ctx, { '': ROOT });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    const sel = document.getElementById('country');
    if (![...sel.options].some(o => o.value === country)) { const o = document.createElement('option'); o.value = country; sel.appendChild(o); }
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}
// Обход s: числа не конечны (кроме журналов).
const BAD = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad.slice(0, 10); };

(async () => {
  console.log((BASE ? 'BASE: index.html и fixes27590-q.js из ' + REF : 'код: 400') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  if (want(0)) {
    const ORD = require('./order_check'), order = ORD.scripts(INDEX), i = order.indexOf('fixes400-data.js'), j = order.indexOf('fixes400.js');
    check(i > 0 && j === i + 1 && order.indexOf('health409.js') < i && order.indexOf('fixes27590-data.js') > j && ORD.tail(order, j, order.indexOf('fixes27590-data.js')), '0. fixes400-data.js и fixes400.js — после health409.js, перед fixes27590-data.js', [i, j]);
    check(/fixes400-data\.js\?v=400"/.test(INDEX) && /fixes400\.js\?v=400"/.test(INDEX) && (+((/fixes27590-q\.js\?v=(\d+)/.exec(INDEX)||[])[1]||0) >= 400), '0. ?v=400 у fixes400*.js и fixes27590-q.js');
    const oa = D('offline-assets.json'), A = JSON.parse(oa);
    check(!BASE && A.includes('fixes400-data.js') && A.includes('fixes400.js') && JSON.stringify(A) === JSON.stringify([...A].sort()) && !/\n$/.test(oa) && !/, /.test(oa), '0. offline-assets.json: оба файла, по алфавиту, одна строка');
    check(require('./lib/ver454').cache(D('offline-worker.js'), 238), '0. кэш 317.238 или новее');
    const src = ['fixes400.js', 'fixes400-data.js'].map(f => { try { return D(f); } catch (e) { return ''; } }).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && src.length > 200 && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var)\s/m.test(src), '0. fixes400: без Math.random, lookbehind и верхних let/var');
    let lateOk = false; try { lateOk = /fixes400:\s*409/.test(D('tools/order_check.js')); } catch (e) {}
    check(lateOk, '0. order_check: LATE.fixes400 = 409 (номер меньше, вышла после 409)');
    check(!BASE && /Сверка №26 с 400/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-400.txt')), '0. CLAUDE.md (раздел «Сверка №26 с 400») и CHANGES-400.txt');
    check(/verify400_sverka/.test(D('docs/handoff/release-suite.sh')), '0. verify400 — в release-suite.sh');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Разрешение по найму на Филиппинах ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4001 });
      const r = await ev(pg, () => ({ row: abroad402Permit.ph || null, p: permit402('ph'), def: abroad402PermitDef, ae: permit402('ae'), all: countriesOf().filter(cc => cc !== s.country && !abroad402Permit[cc]) }));
      check(!r.error && r.row && r.p.m === 3 && Math.abs(r.p.p - .75) < 1e-9 && r.p.src && /AEP/.test(r.p.src), '1. 402: у Филиппин своя строка разрешения по найму (3 мес., 75%, AEP) — не запасная', r);
      check(!r.error && !r.all.length, '1. 402: строка разрешения есть у всех готовых стран', r.all);
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 2. 382: причина отказа от переезда по предложению 402 ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4002 });
      const r = await ev(pg, () => {
        const K = { ctx: 'job', key: 'interview' };
        const v = (o) => Object.assign({ id: 'v400', title: 'Инженер', country: 'de', city: cities.de[0], format: 'abroad', salary: 1, hours28: 40 }, o);
        const move = yesWhy382(K, { q: { vacancy: v({ abroad402: { how: 'move', cc: 'de' } }) } });
        const plain = yesWhy382(K, { q: { vacancy: v({}) } });
        return { move, plain, text: (char382T.why || {})[move] || '', qh: char382T.quietHours };
      });
      check(!r.error && r.move === 'x.move402' && /другой стране/.test(r.text) && /ваше решение/.test(r.text), '2. 382: переезд по предложению 402 — «это в другой стране, а переезд — ваше решение»', r);
      check(!r.error && r.plain === 'x.cant', '2. 382: вакансия в другой стране без 402 — прежняя причина', r);
      check(!r.error && /пока дело не пройдёт/.test(r.qh) && !/теперь уходит/.test(r.qh), '2. 382: часы тихой развилки — «пока дело не пройдёт», не «теперь уходит»', r);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 3. Откат: подписи статусов в прежней сборке ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4003 });
      const q = OVERRIDE['fixes27590-q.js'] || D('fixes27590-q.js');
      const r = await ev(pg, (q) => { delete status16.withdrawn402; delete status16.lapsed388; (0, eval)(q); return { w: status16.withdrawn402 || null, l: status16.lapsed388 || null }; }, q);
      check(!r.error && r.w === 'Предложение отозвано' && r.l === 'Место не дождалось начала', '3. fixes27590-q.js: статусы withdrawn402 и lapsed388 словами и в прежней сборке', r);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 6. 359: годовщины и дни рождения партнёра и родителей — записи разные год к году ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ph', seed: 4006, flags: ['__wed359On'] });
      const r = await ev(pg, () => {
        const P = person('Партнер', 30, 'f', s.country); P.role = 'Партнер'; P.alive = true; P.gender = 'f'; s.people.push(P);
        const out = { seq: [], recs: [], bad: [] };
        for (let y = 2050; y < 2062; y++) out.seq.push(pdPick400('gift', P.id + '|pb', y));
        out.consec = out.seq.every((t, i) => !i || t !== out.seq[i - 1]); out.kinds = new Set(out.seq).size;
        const B = pdNow359; const y0 = s.year;
        try {
          for (const how of ['gift', 'call', 'dinner']) for (let k = 0; k < 3; k++) {
            s.year = y0 + k; const key = 'pb|' + P.id + '|' + s.year + '|' + how;
            pdNow359 = () => [{ key, kind: 'pb', p: P, n: null }];
            const L = s.log.length; pdDo359(key, how, 0);
            const e = s.log.length > L ? s.log[0] : null; out.recs.push(e ? e.text : null);
            if (e && /[<>{}|]/.test(e.text)) out.bad.push(e.text);
          }
        } finally { pdNow359 = B; s.year = y0; }
        out.orig = T359.pd.textGift;
        return out;
      });
      check(!r.error && r.consec && r.kinds >= 2, '6. 359: вариант записи по году — подряд одинаковых нет', r);
      check(!r.error && r.recs.filter(Boolean).length === 9 && !r.bad.length && r.recs.slice(0, 3).some(t => t !== r.recs[0]) && /подарок со смыслом/.test(r.orig), '6. 359: «Подарок», «Позвонить», «Отметить» — записи из вариантов, без разметки; T359 после вызова прежний', r);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 7. Телефон 390: «Не сохранено» видно в шапке «Масла» ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4007 });
      await pg.setViewportSize({ width: 390, height: 844 });
      const lay = async () => pg.evaluate(() => { render(); const st = document.querySelector('#app header .save-status275'), h = document.querySelector('#app>header'); const r = st && st.getBoundingClientRect(), hr = h.getBoundingClientRect(); return { oil: document.documentElement.classList.contains('oil393'), text: st ? st.textContent.trim() : '', failed: !!(st && st.classList.contains('failed275')), visible: !!r && r.width > 0 && r.height > 0 && getComputedStyle(st).visibility !== 'hidden', inside: !!r && r.top >= hr.top - 1 && r.bottom <= hr.bottom + 1 && r.right <= innerWidth + 1, scroll: document.documentElement.scrollWidth > innerWidth + 1, save: [...document.querySelectorAll('#app header .save-box275>button')].some(b => b.getBoundingClientRect().width > 0) }; });
      await pg.evaluate(() => { s.savedAt = Date.now(); setSaveStatus275('saved'); });
      await pg.waitForTimeout(50);
      const a = await lay();
      await pg.evaluate(() => setSaveStatus275('failed', 'error'));
      await pg.waitForTimeout(50);
      const b = await lay();
      check(a.oil && !a.failed, '7. телефон 390, «Масло»: обычный статус — в «…» (393.3), как было', a);
      check(b.failed && b.visible && b.inside && !b.scroll && /скачайте копию/.test(b.text) && !b.save, '7. телефон 390, «Масло»: «Не сохранено — скачайте копию» видно в шапке, без горизонтальной прокрутки, «Сохранить» — в «…»', b);
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 4. Прогноз = факт по странам ----------
    if (want(4)) {
      for (const [cc, seed] of [['ph', 4041], ['ae', 4042], ['ar', 4043], ['ke', 4044], ['kz', 4045], ['ru', 4046]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed, flags: ['__gift401On', '__abroad402On', '__divorce3971On'] });
        const out = await ev(pg, (badSrc) => {
          const BAD = (0, eval)('(' + badSrc + ')');
          s.age = 30; s.birthYear = s.year - 30; s.health = 90; s.clock.fatigue = 10;
          s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3);
          s.cash = c().cost * 6; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
          __close(); s.cash = c().cost * 4; s.workHours = 40; s.illness = null;
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          for (let i = 0; i < 2; i++) __month();
          const F = forecast27514(6), fact = [];
          for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); }
          const tol = c().cost / 12 * .002 + 2;
          const diff = F.map((f, k) => Math.round(f.cash - fact[k]));
          return { cc: s.country, tol: Math.round(tol), F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), diff, notes: F.map(f => (f.notes || []).join('; ')).filter(Boolean), bad: BAD(), nan: (window.__nan27573 && window.__nan27573.n) || 0, m381: (window.__month381 && window.__month381.n) || 0 };
        }, BAD.toString());
        check(!out.error && out.cc === cc && out.diff.every(d => Math.abs(d) <= out.tol), '4. ' + cc + ': прогноз на 6 мес. = факт (27514)', out);
        check(!out.error && !out.bad.length && !out.nan && !out.m381, '4. ' + cc + ': без NaN (__nan27573) и сбоев месяца (381)', out);
        check(!errors.length, '4. ' + cc + ': без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      }
    }
    // ---------- 5. Старые сохранения, импорт и продолжение ----------
    if (want(5)) {
      for (const [ref, cc, seed, name] of [[OLD388, 'ae', 4051, 'до 388'], [OLD403, 'kr', 4052, 'до 403']]) {
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v400-'));
        let okTree = false;
        try { require('child_process').execSync('git -C "' + ROOT + '" archive ' + ref + ' | tar -x -C "' + tmp + '"', { stdio: 'ignore', shell: '/bin/bash' }); okTree = fs.existsSync(path.join(tmp, 'index.html')); } catch (e) {}
        if (!okTree) { console.log('skip 5. ' + name + ' — нет git ' + ref); continue; }
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        await ctx.addInitScript(([inf, fl]) => { if (inf === 'off') window.__inf294Off = true; for (const k of fl) window[k] = 1; window.__auto325Def = 'some'; window.__auto325Lvl = 'some'; }, [process.env.INF || '', FLAGS]);
        await route(ctx, { '': ROOT, old: tmp });
        await det.install(ctx, { seed });
        const errs = [];
        let pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('old: ' + String(e.message).slice(0, 300)));
        await pg.goto('http://game.local/old/index.html');
        await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
        const o = await ev(pg, async (cc) => {
          const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
          set('country', cc); set('startAge', '18'); set('gender', 'm');
          if (window.__detBirth) __detBirth(4050);
          start(); if (window.__detAfter) __detAfter();
          try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
          s.clock.running = false; deathChance258 = () => 0;
          const step = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); } };
          for (let i = 0; i < 12 * 20 && !s.dead; i++) step();
          s.clock.running = false; flushSave264(); await new Promise(r => setTimeout(r, 300)); if (typeof store304 !== 'undefined' && store304.idle) await store304.idle();
          return { id: s.saveId, age: s.age, t: s.clock.ticks, has: ['gift401', 'abroad402', 'div3971'].filter(k => s[k]) };
        }, cc);
        await pg.close();
        pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('new: ' + String(e.message).slice(0, 300)));
        await pg.goto('http://game.local/index.html');
        await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&s.saveId", null, { timeout: 60000 });
        const n = await ev(pg, async (badSrc) => {
          const BAD = (0, eval)('(' + badSrc + ')');
          const out = { id: s.saveId, age: s.age, t0: s.clock.ticks, win: [] };
          s.clock.running = false; const dc = deathChance258; deathChance258 = () => 0;
          const step = () => { if ($('#modal').open) { out.win.push(($('#modal h2') || {}).textContent || '?'); closeModal(); } s.pending = []; advanceMonth(); if ($('#modal').open) { out.win.push(($('#modal h2') || {}).textContent || '?'); closeModal(); } s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { out.yerr = String(e); } s.pending = []; if ($('#modal').open) closeModal(); } };
          for (let i = 0; i < 24 && !s.dead; i++) step();
          try { render(); } catch (e) { out.rerr = String(e.message); }
          out.t1 = s.clock.ticks; out.age1 = s.age; out.bad = BAD(); out.y98 = (window.__year27598 && window.__year27598.err) || [];
          out.m381 = (window.__month381 && window.__month381.n) || 0; out.nan = (window.__nan27573 && window.__nan27573.n) || 0;
          // Импорт копии этой жизни (275.74 — та же жизнь «уже есть») и открытие копии.
          try {
            if (typeof flushSave264 === 'function') flushSave264(); if (typeof store304 !== 'undefined' && store304.idle) await store304.idle();
            const raw = JSON.stringify({ format: 'life-side-effects', version: 1, lives: [JSON.parse(JSON.stringify(s))] });
            const before = vaultIndex().ids.length; importLives(JSON.parse(raw)); out.imp = vaultIndex().ids.length - before;
            const ids = vaultIndex().ids; loadCharacter(ids[ids.length - 1]); out.impOpen = !!(s && s.clock); out.impAge = s.age;
          } catch (e) { out.ierr = String(e.message).slice(0, 300); }
          // Смерть и продолжение 274 за близкого.
          try {
            deathChance258 = () => 1; let k = 0; while (!s.dead && k++ < 30) step();
            out.dead = !!s.dead;
            const cand = ((typeof continueCandidatesFresh274 === 'function' ? continueCandidatesFresh274() : []) || []).filter(c => !c.disabled);
            out.cands = cand.length;
            if (cand.length) { continueAs274(cand[0].id); out.heir = !!(s && !s.dead); deathChance258 = () => 0; for (let i = 0; i < 12 && !s.dead; i++) step(); out.heirAge = s.age; out.bad2 = BAD(); }
          } catch (e) { out.cerr = String(e.message).slice(0, 300); }
          deathChance258 = dc;
          out.m381b = (window.__month381 && window.__month381.n) || 0; out.nanb = (window.__nan27573 && window.__nan27573.n) || 0;
          return out;
        }, BAD.toString());
        check(!o.error && o.age >= 30 && !o.has.length, '5. ' + name + ' (' + ref + '): жизнь ' + cc + ' с 18 до 38 лет — без состояний 401–3971', o);
        check(!n.error && n.id === o.id && n.t0 === o.t && n.t1 === o.t + 24 && n.age1 === n.age + 2 && !n.rerr, '5. ' + name + ': сборка 400 со всеми флагами открывает её и проходит два года', n);
        check(!n.error && !n.bad.length && !n.y98.length && !n.yerr && !n.m381 && !n.nan, '5. ' + name + ': без NaN, «года по кругу» и сбоев месяца', n);
        check(!n.error && !n.ierr && n.impOpen, '5. ' + name + ': импорт копии и открытие — без ошибок', n);
        check(!n.error && !n.cerr && n.dead && (n.cands === 0 || n.heir) && !(n.bad2 || []).length && !n.m381b && !n.nanb, '5. ' + name + ': смерть и продолжение 274 — без ошибок и NaN', n);
        check(!errs.length, '5. ' + name + ': без ошибок страницы (обе сборки)', errs.slice(0, 4));
        await ctx.close();
        try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
      }
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
