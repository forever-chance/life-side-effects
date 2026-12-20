// Проверки сборки 351 «Что изменилось и почему» (fixes351-data.js, fixes351.js).
//   node tools/verify351_changes.js            — с индексом цен 294
//   INF=off node tools/verify351_changes.js    — без индекса
//   BASE=1 — index.html без fixes351*.js: проверки нового поведения падают (так было до 351).
//   ONLY=2,4 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit, CLAUDE.md, CHANGES), без Math.random() и lookbehind.
//  1. Под webdriver без window.__chg351On — как было: ни s.chg351, ни кнопки, ни подсказок.
//  2. Карточка «Что изменилось» = настоящие разницы месяца (деньги, настроение, здоровье, усталость); причины в сумме
//     дают разницу; ход жизни с 351 и без — тот же (кроме s.chg351).
//  3. «Почему настроение такое»: слагаемые в сумме = moodBase27545 (одиночество, цели, деньги, характер).
//  4. Подсказки с эффектом = исход: точные и случайные («Скорее всего», «Рискованно»); пробы не меняют s и не тратят
//     случайные числа игры.
//  5. Интерфейс по возрасту: малыш не видит нагрузку, работу, деньги, своё жильё; в 6 лет — панели с пометкой «новое».
//  6. Отрисовка и окна (карточка, «Почему настроение», «Финансы» со справкой) не пишут; «?» у панелей.
//  7. Телефон 360×740 — без горизонтальной прокрутки (с кнопкой у часов и открытой карточкой).
//  8. Продолжение 274 снимает s.chg351; NaN нет; ошибок нет.
//  9. Пять лет с ответами на окна очереди: ход жизни с пробами вариантов и без — тот же.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes351(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 351, gender = 'f', on = true, age = '18', vp = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__chg351On = 1; window.__money344On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes351*.js' : 'код: fixes351*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes351-data.js'), j = order.indexOf('fixes351.js'), f350 = order.indexOf('fixes350.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f350 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. fixes351-data.js и fixes351.js — после fixes350.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['fixes351.js', 'fixes351-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(11[3-9]|1[2-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.113 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes351-data\.js'/.test(D('tools/text_audit.py')), '0. fixes351-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : D('fixes351.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\bchance\(|\bpick\(|\brnd\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes351-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.chg351/.test(src), '0. продолжение 274 снимает s.chg351');
      if (!BASE) {
        const all = require('./pagevars351.js').pageVars(ROOT), m = /const pageVars351='([^']*)'/.exec(D('fixes351.js')), have = new Set(m ? m[1].split(' ') : []);
        const miss = all.filter(n => !have.has(n));
        check(miss.length === 0 && ['tab', 'modalFns', 'cur27561'].every(n => have.has(n)), '0. все верхние let/var страницы (acorn) — в pageVars351: проба их возвращает', miss.slice(0, 20));
      } else check(false, '0. pageVars351 (BASE)');
      check(BASE || /fixes351/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-351.txt')), '0. CLAUDE.md, CHANGES-351.txt');
    }

    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { on: false });
      const r = await ev(pg, () => {
        for (let i = 0; i < 3; i++) __month();
        render();
        return { st: 'chg351' in s, chip: !!document.querySelector('.chg351-chip'), q: !!document.querySelector('.help-q351'), lib: typeof chgMenu351 };
      });
      check(!BASE && r && r.st === false && r.chip === false && r.q === false && r.lib === 'function', '1. без window.__chg351On — ни s.chg351, ни кнопки у часов, ни «?»', r);
      check(errors.length === 0, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(2)) {
      // Одна и та же жизнь с 351 и без: ход тот же, карточка — настоящие разницы.
      const run = async on => {
        const P = await page(browser, { country: 'de', seed: 3511, on });
        const r = await ev(P.pg, () => {
          const out = [];
          for (let i = 0; i < 14; i++) {
            const a = { cash: s.cash, mood: s.mood, health: s.health, fat: s.clock.fatigue };
            __month();
            const z = s.chg351;
            if (z) {
              const sum = P => (P.src || []).reduce((n, x) => n + x[1], 0);
              out.push({ dc: s.cash - a.cash, zc: z.cash.d, dm: s.mood - a.mood, zm: z.mood.d, sm: sum(z.mood), dh: s.health - a.health, zh: z.health.d, sh: sum(z.health), df: s.clock.fatigue - a.fat, zf: z.fat.d, sf: sum(z.fat),
                io: z.cash.in != null ? z.cash.in - z.cash.out2 : null, inc: (z.cash.inc || []).length + (z.cash.out || []).length, desc: Object.getOwnPropertyDescriptor(s, 'mood') });
            }
          }
          const json = JSON.parse(SNAP()); delete json.chg351;
          return { out, snap: JSON.stringify(json), keys: Object.keys(s).join(','), bad: __bad() };
        });
        await P.ctx.close();
        return { r, errors: P.errors };
      };
      const A = await run(true), B = await run(false);
      const o = A.r && A.r.out || [];
      check(o.length === 14, '2. карточка появляется после каждого месяца', A.r && (A.r.error || o.length));
      check(o.length && o.every(x => Math.abs(x.dc - x.zc) < .02 && Math.abs(x.dm - x.zm) < .02 && Math.abs(x.dh - x.zh) < .02 && Math.abs(x.df - x.zf) < .02), '2. разницы карточки = настоящие разницы месяца (деньги, настроение, здоровье, усталость)', o.slice(0, 3));
      check(o.length && o.every(x => Math.abs(x.sm - x.zm) < .05 && Math.abs(x.sh - x.zh) < .05 && Math.abs(x.sf - x.zf) < .05), '2. причины в сумме дают разницу (настроение, здоровье, усталость)', o.map(x => [x.sm, x.zm]).slice(0, 4));
      check(o.length && o.every(x => x.io == null || Math.abs(x.io - x.zc) <= 1.5) && o.some(x => x.inc > 0), '2. «пришло» − «ушло» = разница денег; строки «Финансов» есть', o.map(x => [x.io, x.zc, x.inc]).slice(0, 4));
      check(o.length && o.every(x => x.desc && 'value' in x.desc && x.desc.writable), '2. после месяца поля — обычные (без наблюдателей)', o[0] && o[0].desc);
      check(A.r && B.r && A.r.snap === B.r.snap, '2. ход жизни с 351 и без — тот же (кроме s.chg351)', A.r && B.r && A.r.snap !== B.r.snap ? (() => { const a = JSON.parse(A.r.snap), b = JSON.parse(B.r.snap); const d = []; const w = (x, y, p) => { if (d.length > 6 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { d.push(p + ': ' + JSON.stringify(x)?.slice(0, 60) + ' / ' + JSON.stringify(y)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) w(x[k], y[k], p + '.' + k); }; w(a, b, 's'); return d; })() : '');
      check(A.r && B.r && A.r.keys.replace(',chg351', '') === B.r.keys, '2. порядок полей s тот же', '');
      check(A.r && A.r.bad && A.r.bad.length === 0, '2. NaN нет', A.r && A.r.bad);
      check(A.errors.length === 0 && B.errors.length === 0, '2. ошибок страницы нет', [...A.errors, ...B.errors].slice(0, 3));
    }

    if (want(9)) {
      // Окна очереди с ответами: подсказки проигрывают варианты на пробу — ход жизни с 351 и без всё равно тот же.
      const run = async on => {
        const P = await page(browser, { country: 'ru', seed: 72, on });
        const r = await ev(P.pg, () => {
          let wins = 0, hinted = 0;
          for (let i = 0; i < 60; i++) {
            let g = 0;
            while ((s.pending.length || $('#modal').open) && g++ < 6) {
              if (!$('#modal').open) resolvePending();
              if ($('#modal').open) { const bs = [...document.querySelectorAll('#modal .options button:not([disabled])')]; hinted += bs.filter(b => /настроение [+−]|тепло [+−]|доверие [+−]|ч\/нед\./.test(b.textContent)).length; if (bs.length) { wins++; bs[(i + g) % Math.min(bs.length, 3)].click(); } else closeModal(); }
            }
            if ($('#modal').open) closeModal(); s.pending = [];
            if (s.dead) break;
            __room(); advanceMonth(); if (s.clock.yearDue && !s.dead) transact('year', rollYear);
          }
          const json = JSON.parse(SNAP()); delete json.chg351; delete json.receipts;
          return { snap: JSON.stringify(json), wins, hinted };
        });
        await P.ctx.close();
        return { r, errors: P.errors };
      };
      const A = await run(true), B = await run(false);
      check(A.r && B.r && A.r.wins > 10 && A.r.wins === B.r.wins && A.r.hinted > 0, '9. окна очереди отвечены, у вариантов есть подсказки с числами', [A.r && A.r.wins, B.r && B.r.wins, A.r && A.r.hinted]);
      check(A.r && B.r && A.r.snap === B.r.snap, '9. ход жизни с пробами вариантов и без — тот же (5 лет, ответы на окна)', A.r && B.r && A.r.snap !== B.r.snap ? (() => { const a = JSON.parse(A.r.snap), b = JSON.parse(B.r.snap); const d = []; const w = (x, y, p) => { if (d.length > 6 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { d.push(p + ': ' + JSON.stringify(x)?.slice(0, 60) + ' / ' + JSON.stringify(y)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) w(x[k], y[k], p + '.' + k); }; w(a, b, 's'); return d; })() : '');
      check(A.errors.length === 0 && B.errors.length === 0, '9. ошибок страницы нет', [...A.errors, ...B.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3512 });
    await ev(pg, () => { for (let i = 0; i < 3; i++) __month(); });

    if (want(3)) {
      const r = await ev(pg, () => {
        const res = [];
        const one = tag => { const R = moodParts351(), T = moodBase27545(), sum = R.rows.reduce((n, x) => n + x.v, 0); res.push({ tag, T, sum, ks: R.rows.map(x => x.k), rest: R.rows.find(x => x.k === 'rest')?.v || 0 }); };
        s.people = s.people.filter(p => !['Партнер', 'Друг'].includes(p.role)); for (const p of s.people) p.bond = Math.min(p.bond || 0, 40);
        one('одиночество');
        const f = __person('Друг', 80); f.bond = 80; one('друг');
        s.cash = 0; one('без денег');
        s.cash = c().cost * 20; one('богато');
        if (s.character43) { s.character43.ids = ['trait-25']; one('оптимист'); s.character43.ids = ['trait-26']; one('пессимист'); }
        return res;
      });
      check(Array.isArray(r) && r.length >= 4 && r.every(x => Math.abs(x.T - x.sum) < 1e-9), '3. слагаемые «почему настроение» в сумме = обычный уровень (moodBase27545)', r);
      check(Array.isArray(r) && r.every(x => Math.abs(x.rest) < 1e-9), '3. всё разложено по своим причинам, «прочего» нет', r && r.map(x => [x.tag, x.rest]));
      check(Array.isArray(r) && r[0].ks.includes('lonely') && !r[1].ks.includes('lonely') && r.some(x => x.ks.includes('cush')) && r.some(x => x.ks.includes('trait')), '3. одиночество, деньги и характер — отдельными строками', r && r.map(x => [x.tag, x.ks.join(',')]));
      const w = await ev(pg, () => { moodMenu351(); const t = document.querySelector('#modal')?.textContent || ''; const out = { t: t.slice(0, 600), base: num351(moodBase27545()) }; closeModal(); return out; });
      check(w && w.t.includes('Почему настроение такое') && w.t.includes(w.base) && /Тянет вниз/.test(w.t) && /Поднимает/.test(w.t), '3. окно «Почему настроение такое»: обычный уровень, «тянет вниз», «поднимает»', w);
    }

    if (want(4)) {
      const r = await ev(pg, () => {
        const P = __person('Друг', 50); P.name = 'Нина'; P.inner.affection = 50;
        // своё окно очереди: точный вариант, случайный и переход в другое окно
        render();
        const keep = B351.resolvePending;
        B351.resolvePending = function () {
          const q = s.pending[0];
          if (q?.type !== 'test351') return keep.apply(this, arguments);
          show('Проверка 351', 'Текст', [
            { label: 'Точно', fn: () => { s.pending.shift(); s.mood = clamp(s.mood + 3); rel(P, { affection: 4 }); s.cash -= 1200; s.clock.tasks.push({ id: 'test351-t', kind: 'visit', label: 't', duration: 2, progress: 0, hours: 3, targetId: P.id }); } },
            { label: 'Случайно', fn: () => { s.pending.shift(); if (Math.random() < .5) s.mood = clamp(s.mood + 6); else s.mood = clamp(s.mood - 5); } },
            { label: 'Ещё окно', fn: () => { s.pending.shift(); show('Другое', '', [{ label: 'Ок', fn: () => {} }]); } },
            { label: 'С подсказкой', hint: 'своя', fn: () => { s.pending.shift(); s.mood += 1; } },
            { label: 'С числом', hint: 'своя, 5 дней', fn: () => { s.pending.shift(); s.mood += 1; } }
          ]);
        };
        const opts = () => [...document.querySelectorAll('#modal .options button')].map(b => ({ l: b.childNodes[0]?.textContent, h: b.querySelector('small')?.textContent || '' }));
        s.pending = [{ type: 'test351' }];
        const A = SNAP(), stop = __rand();
        resolvePending();
        const used = stop(), B = SNAP();
        const o = opts();
        const m0 = s.mood, a0 = P.inner.affection, c0 = s.cash;
        const i = o.findIndex(x => x.l === 'Точно');
        choose(i);
        const real = { mood: Math.round(s.mood - m0), aff: Math.round(P.inner.affection - a0), cash: Math.round(s.cash - c0), task: s.clock.tasks.some(t => t.id === 'test351-t') };
        B351.resolvePending = keep;
        // настоящая сцена: «Свободный вечер» (stories.js)
        s.pending = []; if ($('#modal').open) closeModal();
        const F = __person('Друг', 50); F.age = 30; F.name = 'Ия'; render();
        s.stories = s.stories || { completed: [] }; s.stories.active = { id: 'st351', type: 'circle', personId: F.id, phase: 0 };
        s.pending = [{ type: 'lifeStory', storyId: 'st351' }];
        resolvePending();
        const o2 = opts();
        const af = F.inner.affection, j = o2.findIndex(x => x.l === 'Освободить вечер');
        if (j >= 0) choose(j);
        const real2 = Math.round(F.inner.affection - af);
        if ($('#modal').open) closeModal(); s.pending = [];
        return { o, used, same: A === B, diff: A === B ? [] : __diff(A, B), real, o2, real2 };
      });
      const o = r && r.o || [], h = l => (o.find(x => x.l === l) || {}).h || '';
      check(r && r.same, '4. пробный прогон вариантов ничего не оставляет в s', r && r.diff);
      check(r && r.used === 0, '4. пробы не тратят случайные числа игры', r && r.used);
      check(/настроение \+3/.test(h('Точно')) && /Нина: тепло \+4/.test(h('Точно')) && /−1\s200/.test(h('Точно')) && /3 ч\/нед\. на 2 мес\./.test(h('Точно')), '4. точный вариант: «настроение +3 · Нина: тепло +4 · −1 200 · 3 ч/нед. на 2 мес.»', h('Точно'));
      check(r && r.real && r.real.mood === 3 && r.real.aff === 4 && r.real.cash === -1200 && r.real.task, '4. подсказка = исход (нажали «Точно»)', r && r.real);
      check(/^Рискованно: настроение −5…\+6/.test(h('Случайно')), '4. случайный исход — «Рискованно: настроение −5…+6»', h('Случайно'));
      check(h('Ещё окно') === '' && /^своя\s+настроение \+1$/.test(h('С подсказкой')) && h('С числом') === 'своя, 5 дней', '4. переход в другое окно — без подсказки; к подсказке словами дописаны числа, подсказка с числами не меняется', o);
      const h2 = r && r.o2 && (r.o2.find(x => x.l === 'Освободить вечер') || {}).h || '';
      check(/Ия: тепло \+3/.test(h2) && r.real2 === 3, '4. настоящая сцена «Свободный вечер»: подсказка «Ия: тепло +3» = исход', { h2, real2: r && r.real2 });
    }

    if (want(5)) {
      const P2 = await page(browser, { country: 'ru', seed: 3513, age: '0' });
      const r = await ev(P2.pg, () => {
        const look = () => { render(); const vis = el => !!el && !el.hidden && !el.closest('[hidden]');
          const box = re => [...document.querySelectorAll('#app section.activity-box')].find(b => re.test(b.querySelector('h3')?.textContent || ''));
          return { sched: vis(document.querySelector('.schedule-panel59')), work: vis(box(/^Работа и учёба/)), money: vis(document.querySelector('.profile-balance188')), plus: vis(document.querySelector('.home-panel59 .panel-plus70')),
            fin: vis([...document.querySelectorAll('.action-hub65 button')].find(b => /financeHub65/.test(b.getAttribute('onclick') || ''))),
            news: [...document.querySelectorAll('#app .new351')].map(x => (x.closest('section')?.className || '') + '|' + (x.parentElement?.textContent || '').slice(0, 30)) }; };
        const out = {};
        for (let i = 0; i < 3 * 12; i++) __month();
        out.a3 = { age: s.age, ...look() };
        while (s.age < 6) __month();
        out.a6 = { age: s.age, ...look() };
        for (let i = 0; i < 4; i++) __month();
        out.a6b = { age: s.age, ...look() };
        return out;
      });
      check(r && r.a3 && r.a3.age === 3 && !r.a3.sched && !r.a3.work && !r.a3.money && !r.a3.plus && !r.a3.fin, '5. ребёнку 3 лет не видны нагрузка, работа, деньги, своё жильё, «Деньги и имущество»', r && r.a3);
      check(r && r.a6 && r.a6.sched && r.a6.work && r.a6.money && !r.a6.plus && r.a6.news.length >= 2, '5. в 6 лет — расписание, учёба, накопления с пометкой «новое»; своё жильё — позже', r && r.a6);
      check(r && r.a6b && r.a6b.news.length === 0, '5. пометка «новое» уходит через несколько месяцев', r && r.a6b);
      const r2 = await ev(pg, () => { render(); return { n: document.querySelectorAll('#app .new351').length, sched: !document.querySelector('.schedule-panel59')?.hidden, plus: !document.querySelector('.home-panel59 .panel-plus70')?.hidden }; });
      check(r2 && r2.n === 0 && r2.sched && r2.plus, '5. жизнь с 18 лет — всё видно, без пометок «новое»', r2);
      check(P2.errors.length === 0, '5. ошибок страницы нет', P2.errors.slice(0, 3));
      await P2.ctx.close();
    }

    if (want(6)) {
      const r = await ev(pg, () => {
        render(); const A = SNAP(), stop = __rand();
        render(); render();
        chgMenu351(); const card = document.querySelector('#modal')?.textContent || ''; closeModal();
        moodMenu351(); closeModal();
        financeMenu(); const fin = { help: !!document.querySelector('#modal .help351'), t: document.querySelector('#modal .help351')?.textContent || '' }; closeModal();
        render();
        const used = stop(), B = SNAP();
        const qs = [...document.querySelectorAll('#app .help-q351')].map(b => b.getAttribute('aria-label'));
        const chip = document.querySelector('.chg351-chip')?.textContent || '';
        return { same: A === B, diff: A === B ? [] : __diff(A, B), used, card: card.slice(0, 500), fin, qs, chip };
      });
      check(r && r.same && r.used === 0, '6. отрисовка и окна (карточка, «Почему настроение», «Финансы») не пишут и не тратят случайные числа', r && [r.diff, r.used]);
      check(r && /Что изменилось/.test(r.card) && /Деньги/.test(r.card) && /Настроение/.test(r.card) && /[↑↓]|без изменений/.test(r.card), '6. карточка «Что изменилось»: деньги, настроение, стрелки', r && r.card);
      check(r && r.fin && r.fin.help && /Налог за год/.test(r.fin.t), '6. «Финансы» — справка «Как это устроено»', r && r.fin);
      check(r && r.qs && r.qs.length >= 4 && r.qs.some(x => /Расписание и нагрузка/.test(x)) && r.qs.some(x => /Дом/.test(x)), '6. «?» у заголовков панелей', r && r.qs);
      check(r && /→$/.test(r.chip) && /:/.test(r.chip), '6. кнопка у часов — месяц и главные изменения', r && r.chip);
      const h = await ev(pg, () => { helpMenu351('Расписание и нагрузка'); const t = document.querySelector('#modal')?.textContent || ''; closeModal(); return t; });
      check(typeof h === 'string' && /168 часов/.test(h), '6. «?» открывает пояснение раздела', h);
    }

    if (want(7)) {
      const P3 = await page(browser, { country: 'ru', seed: 3514, vp: { width: 360, height: 740 } });
      const r = await ev(P3.pg, () => {
        for (let i = 0; i < 2; i++) __month(); render();
        const w0 = document.documentElement.scrollWidth, chip = !!document.querySelector('.chg351-chip');
        chgMenu351(); const w1 = document.documentElement.scrollWidth, m1 = document.querySelector('#modal')?.scrollWidth || 0, c1 = document.querySelector('#modal')?.clientWidth || 0; closeModal();
        moodMenu351(); const w2 = document.documentElement.scrollWidth; closeModal();
        return { w0, w1, w2, m1, c1, chip };
      });
      check(r && r.chip && r.w0 <= 360 && r.w1 <= 360 && r.w2 <= 360 && r.m1 <= r.c1 + 1, '7. телефон 360×740: без горизонтальной прокрутки (страница, карточка, «почему настроение»)', r);
      check(P3.errors.length === 0, '7. ошибок страницы нет', P3.errors.slice(0, 3));
      await P3.ctx.close();
    }

    if (want(8)) {
      const r = await ev(pg, () => {
        const keep = B351.transformLife274; B351.transformLife274 = () => 1; const F = { chg351: { v: 1 } }; transformLife274(F, {}); const gone = !('chg351' in F); B351.transformLife274 = keep;
        return { gone, bad: __bad() };
      });
      check(r && r.gone, '8. продолжение 274 снимает s.chg351', r);
      check(r && r.bad && r.bad.length === 0, '8. NaN нет', r && r.bad);
      check(errors.length === 0, '8. ошибок страницы нет', errors.slice(0, 3));
    }
    await ctx.close();
  } catch (e) { fail++; console.log('FAIL исключение', String(e && e.stack || e).slice(0, 800)); }
  finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
