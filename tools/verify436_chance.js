// Проверки сборки 436 «Общий помощник шанса и правило повтора» (chance436-data.js, chance436.js).
//   node tools/verify436_chance.js            — с индексом цен 294
//   INF=off node tools/verify436_chance.js    — без индекса
//   BASE=1 — index.html без chance436*.js: переведённые места без помощника падают, проверки сборки падают.
//   REF=… — сборка «до 436» для сравнения (по умолчанию 7ebdc261); MONTHS=60; ONLY=0,1,2,3 — разделы.
//  0. Подключение: порядок, офлайн, кэш 317.285, ?v=436 у правленых файлов, build414, CLAUDE.md, CHANGES-436.txt, LIVE_DATA.
//  1. Помощники: chance436().ok — тот же бросок, что h2752(ключ) < p; pct436 = прежний pct27310; since436 = sinceMonth273;
//     retry436: at/why/hint — только читают (s побайтово), set/after/clear/sweep — как сказано; chanceOpt436 — noTry351.
//  2. Переведённые места дают то же, что прежний код из REF: since27310, pct27310, since2738, since347 — на сотнях
//     тиков и вероятностей; бросок askShift338/askSplit338 — h338(ключ) = h2752('338|'+ключ) = chance436('338|'+ключ).
//  3. Жизни ru (с рождения), de (с 18), ph (с 18): MONTHS мес. в REF и сейчас — JSON.stringify(s) побайтово (det27567),
//     без NaN и ошибок страницы; выровненные подписи — в данных (список «было → стало» — CHANGES-436.txt).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1', INF = process.env.INF || '';
const REF = process.env.LREF && process.env.LREF !== '1' ? process.env.LREF : process.env.REF || 'dabe9935';
const MONTHS = +(process.env.MONTHS || 60);
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
const on = n => !ONLY || ONLY.includes(n);
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const git = f => { try { return cp.execFileSync('git', ['show', REF + ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 27 }); } catch (e) { return null; } };
const INDEX0 = D('index.html');
const INDEX = BASE ? INDEX0.replace(/<script src="chance436(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };

(async () => {
  console.log((BASE ? 'BASE: без chance436*.js' : 'код: chance436*.js') + ' · REF ' + REF + (INF ? ' · INF=off' : ' · с индексом'));
  if (on(0)) {
    const names = order.scripts(INDEX);
    const v = Object.fromEntries([...INDEX.matchAll(/src="([^"?]+)\?v=([^"]*)"/g)].map(m => [m[1], m[2]]));
    const i = names.indexOf('chance436-data.js'), j = names.indexOf('chance436.js');
    check(i > 0 && j === i + 1 && i > names.indexOf('fixes423.js') && j < names.indexOf('fixes27590-data.js'), '0. chance436-data.js и chance436.js — после fixes423.js, перед fixes27590*.js');
    check(i > 0 && order.tail(names, j, names.indexOf('fixes27590-data.js')) && order.major('chance436.js') === 436, '0. order_check: порядок допустим, LATE.chance436 = 436');
    check(+((D('offline-worker.js').match(/'life-offline-317\.(\d+)'/)||[])[1]||0) >= 285, '0. кэш офлайн — 317.285 и новее');
    const raw = D('offline-assets.json'), assets = JSON.parse(raw);
    check(assets.includes('chance436.js') && assets.includes('chance436-data.js') && JSON.stringify([...assets].sort()) === raw, '0. offline-assets.json: оба файла, одна строка, по алфавиту');
    const ch = ['elder338.js', 'fixes27310.js', 'fixes2738.js', 'circles347.js', 'nk390-data.js', 'move377-data.js', 'business272.js', 'moments59.js', 'navigation24.js', 'finance35.js', 'chance436.js', 'chance436-data.js'];
    check(ch.every(f => v[f] === '436'), '0. ?v=436 у правленых файлов', ch.filter(f => v[f] !== '436').map(f => f + '=' + v[f]));
    check(/build414=\{name:'(\d+)'/.test(D('launch414-data.js')) && +D('launch414-data.js').match(/build414=\{name:'(\d+)'/)[1] >= 436, '0. build414 — 436 и новее');
    const top = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(/(Текущая сборка —|до неё) 436 «Общий помощник шанса/.test(top) && /до неё 430 «Айдол после службы»/.test(top) && /395\.15 «Новые портреты VIII»/.test(top), '0. CLAUDE.md: 436 наверху, цепочка «до неё» сохранена');
    check(/chance436/.test(D('docs/CLAUDE-full.md').split('\n## ').slice(1).join('')), '0. CLAUDE.md: раздел о помощниках');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-436.txt')), '0. CHANGES-436.txt');
    check(/'chance436-data\.js'/.test(D('tools/text_audit.py')), '0. chance436-data.js — в LIVE_DATA text_audit');
    const hlp = D('chance436.js');
    check(!/^\s*(let|var)\s/m.test(hlp) && !/Math\.random/.test(hlp), '0. без верхних let/var и без Math.random');
  }

  const browser = await chromium.launch();
  const cache = {};
  const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
  const OLDINDEX = git('index.html');
  async function page({ old = false, seed = 436 } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, INF);
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'game.local') return r.abort();
      const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
      if (rel === 'index.html') return r.fulfill({ status: 200, body: old ? OLDINDEX : INDEX, headers: { 'content-type': 'text/html' } });
      if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
      if (old && /\.(js|css|json)$/.test(rel)) { const t = fromRef(rel); if (t != null) return r.fulfill({ status: 200, body: t, headers: { 'content-type': TYPES[path.extname(rel)] || 'text/plain' } }); }
      const f = path.join(ROOT, rel);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
    });
    await det.install(ctx, { seed });
    const pg = await ctx.newPage(); const errors = [];
    pg.on('pageerror', e => errors.push(String(e.message)));
    await pg.goto('http://game.local/index.html');
    await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
    return { ctx, pg, errors };
  }
  const born = ([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const sel = document.getElementById('country');
    if (![...sel.options].some(o => o.value === country)) { const o = document.createElement('option'); o.value = country; sel.appendChild(o); }
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__month = () => {
      if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'savedAt' || k === 'portrait33' || k === 'appearance49' || k === 'visual49') ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out.slice(0, 10); };
    return s.country;
  };
  try {
    // ---------- 1–2. Помощники и переведённые места ----------
    if (on(1) || on(2)) {
      const { ctx, pg, errors } = await page();
      await pg.evaluate(born, [4361, 'ru', '18', 'f']);
      const grab = (file, name) => { const t = fromRef(file) || ''; const m = t.match(new RegExp('function ' + name + '\\([^)]*\\)\\{[^\\n]*?\\}\\}|function ' + name + '\\([^)]*\\)\\{[^\\n]*?;\\}')); return m ? m[0] : null; };
      const olds = { since27310: grab('fixes27310.js', 'since27310'), pct27310: grab('fixes27310.js', 'pct27310'), since2738: grab('fixes2738.js', 'since2738'), since347: grab('circles347.js', 'since347') };
      const r = await pg.evaluate(olds => {
        const out = {};
        const T = s.clock.ticks, snap = JSON.stringify(s);
        try {
          // 1. Помощники.
          let same = 0, n = 0;
          for (let i = 0; i < 2000; i++) { const k = 'v436|' + i, p = (i % 101) / 100; const c = chance436(k, p); n++; if (c.ok === (h2752(k) < p) && c.n === Math.round(p * 100) && c.pct === c.n + '%') same++; }
          out.chance = same === n;
          out.say = chance436('x', .456).say() === 'согласится — 46%' && chance436('x', .456).say('согласятся') === 'согласятся — 46%' && chance436('x', .456).about === 'около 46%';
          out.edge = chance436('e', NaN).ok === false && chance436('e', 2).ok === true && chance436('e', -1).ok === false && pct436(.003, { fine: true }) === 'меньше 1%' && pct436(.003) === '0%';
          let sm = 0; for (let t = T - 5; t < T + 400; t++) if (since436(t) === sinceMonth273(t)) sm++;
          out.since = sm === 405;
          const opt = chanceOpt436('Попросить', 'v436|opt', .3, (ok, c) => { out.optFn = [ok, c.p]; });
          out.opt = opt.noTry351 === true && opt.hint === 'согласится — 30%' && opt.label === 'Попросить';
          opt.fn(); out.optFnOk = out.optFn && out.optFn[0] === (h2752('v436|opt') < .3);
          // retry436: чтение не пишет.
          out.readNoWrite = (retry436.at('t', 'p') === 0 && retry436.why('t', 'p') === '' && retry436.hint('t', 'p') === '' && JSON.stringify(s) === snap);
          retry436.after('ask', 'p1', 3);
          out.retrySet = retry436.at('ask', 'p1') === T + 3 && retry436.left('ask', 'p1') === 3 && retry436.why('ask', 'p1') === 'Снова можно ' + sinceMonth273(T + 3) && retry436.hint('ask', 'p1') === 'снова можно ' + sinceMonth273(T + 3);
          s.retry436['old|x'] = T - 1; retry436.set('ask', 'p2', T + 1);
          out.sweep = !('old|x' in s.retry436) && s.retry436['ask|p2'] === T + 1;
          s.clock.ticks = T + 2; out.expired = retry436.at('ask', 'p2') === 0 && retry436.why('ask', 'p2') === ''; s.clock.ticks = T;
          retry436.clear('ask', 'p1'); out.clear = !('ask|p1' in s.retry436);
          // 2. Переведённые места = прежний код.
          const mk = src => src ? (0, eval)('(' + src.replace(/^function \w+/, 'function') + ')') : null;
          const o = { since27310: mk(olds.since27310), pct27310: mk(olds.pct27310), since2738: mk(olds.since2738), since347: mk(olds.since347) };
          out.found = Object.keys(o).filter(k => !o[k]);
          let bad = [];
          for (let t = T - 3; t < T + 300; t++) for (const f of ['since27310', 'since2738', 'since347']) if (o[f] && o[f](t) !== window[f](t)) bad.push(f + '@' + t);
          for (const p of [-1, 0, .001, .004, .005, .1, .333, .5, .995, 1, 1.5, NaN, undefined, '0.4', null]) if (o.pct27310 && o.pct27310(p) !== pct27310(p)) bad.push('pct27310@' + p);
          out.places = bad.slice(0, 10);
          let hs = 0; for (let i = 0; i < 1000; i++) { const k = 'kin|p' + i + '|q' + (i * 7) + '|' + (i % 4); const p = (i % 97) / 96; if (h338(k) === h2752('338|' + k) && ((h338(k) < p) === chance436('338|' + k, p).ok)) hs++; }
          out.roll338 = hs === 1000;
          out.src338 = /ok=chance436\('338\|'\+key\+'\|'\+n,odds\)\.ok/.test(String(askShift338)) && /ok=chance436\('338\|'\+key\+'\|'\+n,splitOdds338\(P,q,c\)\)\.ok/.test(String(askSplit338));
        } catch (e) { out.err = String(e.message); }
        return out;
      }, olds).catch(e => ({ err: e.message }));
      if (on(1)) {
        check(!r.err && r.chance, '1. chance436(ключ, p).ok = h2752(ключ) < p, n и pct — те же, что Math.round (2000 ключей)', r);
        check(!r.err && r.say, '1. подпись: «согласится — 46%», «согласятся — 46%», «около 46%»', r);
        check(!r.err && r.edge, '1. края: NaN → 0, p > 1 → 1, p < 0 → 0; «меньше 1%» только с {fine}', r);
        check(!r.err && r.since, '1. since436 = sinceMonth273 на 405 тиках', r);
        check(!r.err && r.opt && r.optFnOk, '1. chanceOpt436: подсказка «согласится — 30%», noTry351, fn получает исход броска', r);
        check(!r.err && r.readNoWrite, '1. retry436.at/why/hint без записи — s побайтово', r);
        check(!r.err && r.retrySet && r.sweep && r.expired && r.clear, '1. retry436: after/set — «Снова можно с …», прошедшие сроки снимаются, clear снимает', r);
      }
      if (on(2)) {
        check(!r.err && r.found && !r.found.length, '2. прежние функции найдены в REF', r.found);
        check(!r.err && r.places && !r.places.length, '2. since27310, pct27310, since2738, since347 — то же, что в REF (сотни тиков и вероятностей)', r.places);
        check(!r.err && r.roll338 && r.src338, '2. askShift338/askSplit338: chance436(\'338|\'+ключ, p).ok = прежний h338(ключ) < p (1000 ключей), в коде — тот же ключ', r);
      }
      check(!errors.length, '1–2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 3. Жизни: REF и сейчас — побайтово ----------
    if (on(3)) {
      // 541: побайтовое сравнение с давним REF меряет все сборки после него (440 добавила профессии в рынок «Сервиса»), а
      // «та же сборка без chance436*.js» не работает (пять мест зовут chance436). По умолчанию — только жизни без NaN и
      // ошибок; LREF=коммит — прежнее сравнение.
      if (!process.env.LREF) {
        let k = 0;
        for (const [country, age, gender] of [['ru', '0', 'f'], ['de', '18', 'm'], ['ph', '18', 'f']]) {
          const seed = 4360 + (k++), { ctx, pg, errors } = await page({ seed });
          const ok = await pg.evaluate(born, [seed, country, age, gender]).catch(e => 'ERR ' + e.message);
          const bad = ok !== country ? ['ERR ' + ok] : await pg.evaluate(n => { for (let i = 0; i < n; i++) __month(); return __bad(); }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close();
          check(!bad.length && !errors.length, '3. ' + country + ': ' + MONTHS + ' мес. без NaN и ошибок страницы', { bad, err: errors.slice(0, 3) });
        }
      }
      else if (!OLDINDEX) check(false, '3. REF не найден', REF);
      else {
        const lives = [['ru', '0', 'f'], ['de', '18', 'm'], ['ph', '18', 'f']];
        let k = 0;
        for (const [country, age, gender] of lives) {
          const seed = 4360 + (k++);
          const run = async old => {
            const { ctx, pg, errors } = await page({ old, seed });
            const ok = await pg.evaluate(born, [seed, country, age, gender]).catch(e => 'ERR ' + e.message);
            const snaps = ok !== country ? ['ERR ' + ok] : await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } out.bad = __bad(); return { out, bad: __bad() }; }, MONTHS).then(x => { x.out.bad = x.bad; return x.out; }).catch(e => ['ERR ' + e.message]);
            await ctx.close(); return { snaps, errors };
          };
          const a = await run(true), b = await run(false);
          let where = '';
          const eq = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => { if (x === b.snaps[i]) return true; if (!where) { let j = 0; while (j < x.length && x[j] === b.snaps[i][j]) j++; where = 'снимок ' + i + ': …' + x.slice(Math.max(0, j - 120), j + 80) + ' ↔ …' + b.snaps[i].slice(Math.max(0, j - 120), j + 80); } return false; });
          check(eq && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '3. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в ' + REF + ' и сейчас — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(!(b.snaps.bad || []).length && !b.errors.length, '3. ' + country + ': без NaN и ошибок страницы', { bad: b.snaps.bad, err: b.errors.slice(0, 3) });
        }
      }
      check(/h: 'согласится — \{P\}%'/.test(D('nk390-data.js')) && /askHint:'согласится — \{X\}'/.test(D('move377-data.js')) && !/'Можно через '/.test(D('business272.js')) && !/Новая затея — через/.test(D('moments59.js')) && !/Повторная подача через/.test(D('navigation24.js')) && !/Не раньше чем через/.test(D('finance35.js')), '3. выровненные подписи: «согласится — N%», даты повтора — месяцем');
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
