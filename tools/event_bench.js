// Стенд событий (277): окна, остановки времени, новые пункты «Ожидают ответа», записи «Истории» по источникам и
// классам, повторы заголовков за десятилетие, распределение по годам. Игра раздаётся с диска, сервер не нужен.
//
//   node tools/event_bench.js [ЖИЗНЕЙ=3] [ДО_ВОЗРАСТА=70] [ЗЕРНО=7]
//   POLICY=random|full|passive (по умолчанию random; full — работа 40 ч с 18 до 65, своё дело «сам» с 30, партнёр
//   с 27, двое детей в 30 и 33; passive — случайное действие в 5% месяцев), COUNTRIES=es,ru,br (по кругу),
//   PAR=2 (жизней одновременно), OUT=файл.jsonl (сырые данные по жизням), REPORT=файл.jsonl[,файл2] — только отчёт.
//   BASE=1 — без director277*.js, gate277b.js и thoughts2771*.js (как до 277); класс записи стенд и тогда берёт из director277-data.js.
//   NOGATE=1 — без gate277b.js (как 277m: записи режиссёра есть, шлюза нет). TEMPO=rare|normal|frequent («спокойно»,
//   «обычно», «насыщенно»; по умолчанию normal), FATE=low — «Удары судьбы · пониже».
//   TRAITS=off — 277.2: «Характер: только подписи» (черты и предпочтения ни на что не влияют, сцен от черт нет);
//   TRAITS=trait-45,trait-31 — у каждого героя ровно эти черты; без TRAITS — по зерну, как в игре.
//   AUTO325=off|some|much — 325 «Самостоятельность» в новой жизни (под webdriver по умолчанию «нет», как у тестов).
//   NEWS333=rand|life — 333 «Будущее» (под webdriver по умолчанию «как в жизни» и тихо, как у тестов).
//   CAREER337=on|off — 337 «Карьера после перерыва» (под webdriver по умолчанию выключена, как у тестов).
//
// Как считается (на самом внешнем слое, поверх игры):
//   запись «Истории» — вызов log(), после которого в s.log появилась запись; класс — recordClass277 по заголовку,
//     тегу и функциям в стеке вызова; «события» — обязательное, ответ, важное, обычное; зарисовки и сводки — отдельно;
//   окно — show(), открытое самой игрой (в ходе месяца, года или из очереди s.pending), не игроком;
//   пункт «Ожидают ответа» — новый ref.kind:ref.id в decisionItems24() (кроме окон очереди);
//   остановка часов — s.clock.running из true в false не из-за окна очереди.
// Повторы — заголовок (titleKey277: до « · », числа и названия свёрнуты) чаще 6 раз за десятилетие жизни 20–29,
// 30–39…, без сводок. Одна жизнь до 70 — 2–4 минуты; больше 2 жизней одновременно браузер может не выдержать.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const N = process.argv[2] || '3', MAX_AGE = process.argv[3] || process.env.AGE || '70', SEED = process.argv[4] || process.env.SEED || '7';
const POLICY = process.env.POLICY || 'random', BASE = process.env.BASE === '1', PAR = +(process.env.PAR || 2);
const NOGATE = BASE || process.env.NOGATE === '1', TEMPO = process.env.TEMPO || 'normal', FATE = process.env.FATE || 'normal';
const TRAITS = process.env.TRAITS || '';
const AUTO325 = process.env.AUTO325 || '';
const COUNTRIES = (process.env.COUNTRIES || 'es,ru,br,tr,jp,de,no,nl,it').split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

// Классификатор — тот же файл данных, что у игры.
const DATA = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8') + ';this.recordClass277=recordClass277;this.titleKey277=titleKey277;this.pendingClass277=pendingClass277;', DATA);
// 277b: остановка часов — класс по файлу, который её сделал (окна очереди считаются по q.type).
// changes68 («Важные изменения»: переезд, новая работа или её конец, ребёнок в семье) до 275.32 останавливал часы —
// ответ, не обычное. С 275.32 (fixes27532.js) время не останавливает: пункт «Ожидают ответа» или запись у часов, возврат
// хода помечен __gateRestore277 (как у шлюза) — строка нужна только для BASE=1 и сборок до 275.32.
const STOP_CLASS = { catalog245: 'ordinary', catalog246: 'answer', friends247: 'ordinary', workshops249: 'ordinary', changes68: 'answer',
  names256: 'must', 'child-health55': 'must', students68: 'must', safeguards68: 'must', illness2753: 'must', journeys57: 'answer', feed2722: 'answer',
  social68: 'important', 'business-events254': 'important', incidents56: 'important', justice91: 'important', fixes27371: 'important', decisions61: 'important',
  parenthood65: 'important', business266: 'important', clock: '?',
  /* 275.75: окна очереди своих файлов — класс по pendingClass277 */ 'camps307-win': 'answer', camps307: 'answer', 'childhood289-win': 'ordinary', childhood289: 'ordinary' };
const pendingCls = t => DATA.pendingClass277[t] || 'important';

const INSTR = () => {
  Error.stackTraceLimit = 200;
  const W = window.__EV = { tl: [], ctx: [], showDepth: 0, logDepth: 0, choose: [], cur: null, seen: new Set(), pend: null, src: {} };
  window.__gate277 = [];
  const frames = () => {
    const out = [];
    for (const line of (new Error().stack || '').split('\n').slice(2)) {
      const m = line.match(/at (?:new )?(?:([^\s(]+) )?\(?[^()\s]*\/([\w.-]+\.js)(?:\?[^:]*)?:\d+/);
      if (m) out.push([(m[1] || '?').replace(/^(Object|window|globalThis)\./, ''), m[2].replace(/\.js$/, '')]);
    }
    return out;
  };
  const source = fr => { const f = fr.find(([fn, file]) => !/^(log|show|base|fn|w)$|Base\d*$|^logBase|^showBase|^\?$/.test(fn) && !/^(events|modal38|windows273|display269|fixes27564)$/.test(file) /* 275.75: окно — по тому, кто его открыл (hero307, try289), а не events.js:show */) || fr[0]; return f ? f[1] + ':' + f[0] : '?'; };
  const bLog = log;
  log = function (title, text, tag = '', major = false, ...r) {
    if (W.logDepth || !s) return bLog.call(this, title, text, tag, major, ...r);
    W.logDepth++;
    const head = s.log[0]; window.__cls277 = null; window.__key277 = null; window.__own277 = false;
    let out;
    try { out = bLog.call(this, title, text, tag, major, ...r); } finally { W.logDepth--; }
    const stored = !!s.log[0] && s.log[0] !== head;
    const fr = frames(), ctx = fr.map(f => f[0]);
    const ref = r[0] && typeof r[0] === 'object' ? r[0] : null;
    const cls = window.__cls277 || (window.__classify ? window.__classify(String(title), String(tag), !!major, ctx, ref) : '?');
    W.tl.push([s.age, stored ? 'L' : 'l', stored ? s.log[0].title : String(title), cls, source(fr), String(tag || ''), window.__key277 || (window.titleKey277 ? titleKey277(String(title), String(text ?? '')) : null), !!window.__own277]);
    return out;
  };
  const bShow = show;
  show = function (title, text, opts, ...r) {
    if (W.showDepth) return bShow.call(this, title, text, opts, ...r);
    W.showDepth++;
    let origin;
    if (W.choose.length) origin = W.choose[W.choose.length - 1] === 'player' ? 'player' : 'followup';
    else if (W.ctx.length) origin = W.ctx[W.ctx.length - 1];
    else origin = 'player';
    const en = (opts || []).filter(o => !o.hidden && !o.disabled).length;
    W.tl.push([s.age, 'W:' + origin, String(title).slice(0, 70), en, origin === 'pending' ? W.pend : source(frames())]);
    W.cur = origin;
    try { return bShow.call(this, title, text, opts, ...r); } finally { W.showDepth--; }
  };
  const bChoose = choose;
  choose = function (...a) { W.choose.push(W.cur || 'player'); try { return bChoose.apply(this, a); } finally { W.choose.pop(); } };
  const wrapCtx = (name, tag) => { const b = window[name]; window[name] = function (...a) { W.ctx.push(tag); try { return b.apply(this, a); } finally { W.ctx.pop(); } }; };
  wrapCtx('advanceMonth', 'month'); wrapCtx('rollYear', 'year');
  const bRP = resolvePending;
  resolvePending = function (...a) {
    const q = s.pending[0]; const prev = W.pend; W.pend = q ? (q.type || q.kind || '?') : null; W.ctx.push('pending');
    try { return bRP.apply(this, a); } finally { W.ctx.pop(); W.pend = prev; }
  };
  W.scan = () => {
    let items = [];
    try { items = decisionItems24(); } catch (e) { return; }
    for (const i of items) {
      if (!i.ref || i.ref.kind === 'pending') continue;
      const id = i.ref.kind + ':' + i.ref.id;
      if (W.seen.has(id)) continue; W.seen.add(id);
      W.tl.push([s.age, 'D', i.ref.kind + ' | ' + String(i.title || '').split(' · ')[0].slice(0, 60)]);
    }
  };
  W.hookClock = () => {
    const c = s.clock; if (!c || c.__ev) return;
    let v = c.running;
    Object.defineProperty(c, '__ev', { value: 1, enumerable: false });
    Object.defineProperty(c, 'running', { configurable: true, enumerable: true, get() { return v; }, set(n) {
      // S — остановка в ходе месяца или года (игра), Sp — вне хода времени (действие игрока, его окно).
      if (v === true && n === false && !W.ctx.includes('pending')) W.tl.push([s.age, W.ctx.length ? 'S' : 'Sp', source(frames())]);
      // 277b: шлюз вернул ход (обычное не останавливает время) — эта остановка не считается.
      if (v === false && n === true && window.__gateRestore277) { for (let i = W.tl.length - 1; i >= 0; i--) if (W.tl[i][1] === 'S' || W.tl[i][1] === 'Sp') { W.tl[i][1] = 'Sr'; break; } }
      v = n; } });
  };
};

function serve(ctx) {
  return ctx.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'game.local') return route.abort();
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    let body = fs.readFileSync(file);
    if (rel === 'offline-game.js') body = Buffer.from('');
    if (rel === 'index.html' && BASE) body = Buffer.from(body.toString('utf8').replace(/<script src="(director277(-data)?|gate277b|thoughts2771(-data)?|traits2772(-data|-win)?|prefs2772)\.js[^"]*"><\/script>/g, ''));
    if (rel === 'index.html' && NOGATE) body = Buffer.from(body.toString('utf8').replace(/<script src="gate277b\.js[^"]*"><\/script>/g, ''));
    route.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' } });
  });
}

function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

async function life(browser, idx) {
  const { WORKER, FAMILY } = policyCode();
  const r = rng(+SEED * 31 + idx * 7); r(); r();
  const cfg = { startAge: '0', country: COUNTRIES[idx % COUNTRIES.length], gender: r() < .5 ? 'f' : 'm', background: ['low', 'mid', 'mid', 'high'][Math.floor(r() * 4)] };
  const act = POLICY === 'passive' ? .05 : .25;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await serve(ctx);
  await ctx.addInitScript(seed => { let x = seed >>> 0 || 1; Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    let t = 1764000000000; Date.now = () => t++; const si = window.setInterval; window.setInterval = (f, ms, ...q) => ms === 250 ? 0 : si(f, ms, ...q); }, (+SEED * 7919 + idx * 104729) >>> 0);
  if (TRAITS) await ctx.addInitScript(v => { window.__traits2772Force = v; }, TRAITS);
  if (AUTO325) await ctx.addInitScript(v => { window.__auto325Def = v; }, AUTO325);
  if (process.env.NEWS333) await ctx.addInitScript(v => { window.__news333Def = v; }, process.env.NEWS333); /* 333: NEWS333=rand|life */
  if (process.env.FLAGS) await ctx.addInitScript(v => { for (const k of v.split(',')) if (k) window[k] = 1; }, process.env.FLAGS); /* 425: FLAGS=__fix425On,… — флаги window */
  if (process.env.CAREER337 === 'on') await ctx.addInitScript(() => { window.__career337On = 1; }); /* 337: CAREER337=on|off */
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message || e).slice(0, 300)));
  const t0 = Date.now(), res = { idx, cfg, seed: +SEED, policy: POLICY, base: BASE, nogate: NOGATE, tempo: TEMPO, fate: FATE, traits: TRAITS || null, auto325: AUTO325 || null };
  try {
    await pg.goto('http://game.local/index.html', { waitUntil: 'load' });
    await pg.waitForFunction("typeof start==='function' && document.querySelector('#country')");
    for (const [k, v] of Object.entries(cfg))
      await pg.evaluate(([k, v]) => { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [k, v]);
    await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
    await pg.waitForFunction("typeof s!=='undefined' && s && s.clock", null, { timeout: 15000 });
    await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
    await pg.evaluate(fs.readFileSync(path.join(ROOT, 'tools', 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})('));
    if (await pg.evaluate(() => typeof recordClass277 === 'undefined'))
      await pg.addScriptTag({ path: path.join(ROOT, 'director277-data.js') });
    await pg.evaluate(() => { window.__classify = recordClass277; try { localStorage.clear(); } catch (e) {} });
    await pg.evaluate(INSTR);
    if (POLICY === 'full') await pg.evaluate(() => { window.__wBiz = true; });
    while (true) {
      const st = await pg.evaluate(([act, pol, tempo, fate]) => {
        let n = 0; const a0 = s.age;
        while (!s.dead && s.age === a0 && n++ < 400) { if (pol) eval(pol); if (s.catalog245) s.catalog245.frequency = tempo; if (typeof gate277 === 'function') gate277().fate = fate; __EV.hookClock(); if (s.clock) s.clock.running = true; __H.run(1, act); __EV.scan(); }
        __H.texts = []; __H.actions = [];
        return { age: s.age, dead: s.dead };
      }, [act, POLICY === 'full' ? WORKER + ';' + FAMILY : '', TEMPO, FATE]);
      (res.hp ??= []).push(await pg.evaluate(() => ({ a: s.age, h: Math.round(s.health), f: Math.round(s.clock?.fatigue || 0), m: Math.round(s.mood), sm: s.habits78?.smoke?.strength || 0, dr: s.habits78?.drink?.strength || 0, j: s.job ? 1 : 0, ill: s.illness ? String(s.illness.name || s.illness.id || 1).slice(0, 30) : '' })));
      if (st.dead || st.age >= +MAX_AGE) { res.end = st; break; }
      if (Date.now() - t0 > 60 * 60e3) { res.timeout = true; res.end = st; break; }
    }
    res.tl = await pg.evaluate(() => __EV.tl);
    res.summaries = await pg.evaluate(() => s.log.filter(e => e.title === 'Итоги прожитого года').slice(0, 60).map(e => ({ age: e.age, text: e.text })));
    res.ending = await pg.evaluate(() => s.dead ? String(s.ending || '').slice(0, 400) : null);
    res.gate = await pg.evaluate(() => { const g = s.director277?.g, t = s.clock?.ticks ?? 0; return g ? { st: g.st, tr: window.__gate277 || [], stuck: (g.held || []).filter(h => t - h.t > (h.c === 'answer' ? 2 : 3)).map(h => h.q?.type), left: (g.held || []).length } : null; });
    res.issues = await pg.evaluate(() => (__H.issues || []).filter(i => /NaN|error|nonfinite|pending-drop/i /* 275.75: и нечисловые поля (275.73) */.test(i.kind)).slice(0, 10).map(i => i.kind + ': ' + String(i.detail).slice(0, 160)));
  } catch (e) { res.fatal = String(e.stack || e).slice(0, 800); }
  res.errors = errors.slice(0, 10);
  res.secs = Math.round((Date.now() - t0) / 1000);
  await ctx.close();
  console.error(`жизнь ${idx} ${cfg.country}: до ${res.end?.age ?? '?'}${res.end?.dead ? '†' : ''}, ${res.secs} с${res.fatal ? ', сбой: ' + res.fatal.split('\n')[0] : ''}${errors.length ? ', ошибок страницы: ' + errors.length : ''}`);
  return res;
}

function policyCode() {
  const CAL = fs.readFileSync(path.join(ROOT, 'tools', 'calibrate_death.js'), 'utf8');
  // Шаблон из calibrate_death.js — сырым текстом: подстановки ${…} (283.1: WORK_UNTIL) считаем здесь, в Node.
  const WORKER = ((CAL.match(/const WORKER = `([\s\S]*?)`;/) || [])[1] || '').replace(/\$\{([^}]*)\}/g, (_, e) => String(new Function('process', 'return (' + e + ')')(process)));
  const FAMILY = `(()=>{if(s.dead)return;const P=s.people.find(p=>p.alive&&/^(Партнер|Партнёр|Супруг|Супруга|Жена|Муж)$/.test(p.role||''));
  if(!P&&s.age>=27&&s.age<60&&!window.__famP){window.__famP=1;const p=person('Партнер',s.age+1,s.gender==='f'?'m':'f');p.bond=80;p.memories.push('начали встречаться');s.people.push(p);}
  const P2=s.people.find(p=>p.alive&&/^(Партнер|Партнёр|Супруг|Супруга|Жена|Муж)$/.test(p.role||''));
  const f=s.familyLife;if(P2&&f&&!f.birth&&(s.age===30||s.age===33)&&window.__famKid!==s.age){window.__famKid=s.age;f.birth={due:s.clock.ticks+1,method:'birth',parentId:P2.id};}})()`;
  return { WORKER, FAMILY };
}

// ---------- Отчёт ----------
const EVENTS = new Set(['must', 'answer', 'important', 'ordinary']);
function q(a) {
  const b = [...a].sort((x, y) => x - y), n = b.length || 1;
  return { avg: +(a.reduce((s, x) => s + x, 0) / n).toFixed(1), p10: b[Math.floor(n * .1)] ?? 0, med: b[Math.floor(n / 2)] ?? 0, p90: b[Math.floor(n * .9)] ?? 0, max: b[n - 1] ?? 0 };
}
function report(L) {
  const adult = { ev: [], sk: [], sum: [], drop: [], win: [], stop: [], notice: [], imp: [], must: [], ordw: [], ords: [], heavy: [], ordx: [], over12: 0, imp12: 0, years: 0 }, child = { ev: [], sk: [] };
  const G = { held: 0, back: 0, gone: 0, lost: 0, forced: 0, drop: 0, hide: 0, heavy: 0, dup: 0, rep: 0, stuck: 0, mustHeld: 0, lives: 0 }, stopSrc = {};
  const bySrc = {}, rep = {}, repOwn = {}; let decades = 0, over6 = 0, over6own = 0;
  for (const r of L) {
    if (!r.tl || !r.end) continue;
    const Y = {};
    for (const [age, k, title, cls, src, tag] of r.tl) {
      const y = Y[age] ??= { ev: 0, sk: 0, sum: 0, drop: 0, win: 0, stop: 0, notice: 0, imp: 0, must: 0, ordw: 0, ords: 0, heavy: 0 };
      if (k === 'W:pending') { const c = pendingCls(src); if (c === 'must') y.must++; else if (c === 'ordinary') { y.ordw++; if (src !== 'habit78') y.ordx = (y.ordx || 0) + 1; } else y.imp++; }
      if (k === 'S') { const file = String(title).split(':')[0], c = STOP_CLASS[file] || '?'; stopSrc[file + ' ' + c] = (stopSrc[file + ' ' + c] || 0) + 1; if (c === 'must') y.must++; else if (c === 'ordinary') y.ords++; else if (c !== '?') y.imp++; }
      if (k === 'L') { if (EVENTS.has(cls)) y.ev++; else if (cls === 'sketch') y.sk++; else if (cls === 'summary') y.sum++; else y.ev++; }
      if (k === 'l') y.drop++;
      if (k.startsWith('W:') && !/player|followup/.test(k)) y.win++;
      if (k === 'S' || k === 'Sp') y.stop++;
      if (k === 'D') y.notice++;
      if (k === 'L' && age >= 18) { const e = bySrc[src + ' | ' + cls] ??= { n: 0, t: {} }; e.n++; e.t[title] = (e.t[title] || 0) + 1; }
    }
    if (r.gate) {
      G.lives++; for (const k of ['held', 'back', 'gone', 'lost', 'forced', 'drop', 'hide', 'dup', 'rep', 'park']) G[k] = (G[k] || 0) + (r.gate.st?.[k] || 0);
      G.stuck += (r.gate.stuck || []).length;
      for (const [age, , ch, key, cls, act] of r.gate.tr || []) { if (act === 'heavy') { (Y[age] ??= { ev: 0, sk: 0, sum: 0, drop: 0, win: 0, stop: 0, notice: 0, imp: 0, must: 0, ordw: 0, ords: 0, heavy: 0 }).heavy++; G.heavy++; } if (cls === 'must' && act === 'held') G.mustHeld++; }
    }
    for (let a = 0; a < r.end.age; a++) {
      const y = Y[a] || { ev: 0, sk: 0, sum: 0, drop: 0, win: 0, stop: 0, notice: 0, imp: 0, must: 0, ordw: 0, ords: 0, heavy: 0 };
      if (a < 18) { child.ev.push(y.ev); child.sk.push(y.sk); continue; }
      for (const k of ['ev', 'sk', 'sum', 'drop', 'win', 'stop', 'notice', 'imp', 'must', 'ordw', 'ords', 'heavy', 'ordx']) adult[k].push(y[k] || 0);
      adult.years++; if (y.ev > 12) adult.over12++; if ((y.imp || 0) > 12) adult.imp12++;
    }
    for (let d = 20; d + 10 <= r.end.age; d += 10) {
      decades++; const c = {}, co = {};
      // Итог вашего же действия (кнопка, окно, запланированное дело или поездка) — отдельно: это не повтор игры.
      for (const [age, k, title, cls, , , key, own] of r.tl) if (age >= d && age < d + 10 && k === 'L' && cls !== 'summary') { const t = key || DATA.titleKey277(title), m = own ? co : c; m[t] = (m[t] || 0) + 1; }
      for (const [t, n] of Object.entries(c)) if (n > 6) { over6++; rep[t] = Math.max(rep[t] || 0, n); }
      for (const [t, n] of Object.entries(co)) if (n > 6) { over6own++; repOwn[t] = Math.max(repOwn[t] || 0, n); }
    }
  }
  const AY = adult.years || 1;
  const out = [];
  out.push(`Жизней: ${L.length} (${L.map(r => r.cfg.country + ':' + (r.end?.age ?? '?') + (r.end?.dead ? '†' : '')).join(' ')}), взрослых лет: ${adult.years}${L[0]?.base ? ' · BASE (без 277)' : L[0]?.nogate ? ' · без шлюза 277b' : ''} · ${L[0]?.policy} · темп ${L[0]?.tempo || 'normal'}${L[0]?.fate === 'low' ? ' · удары пониже' : ''}${L[0]?.traits ? ' · черты ' + L[0].traits : ''}`);
  out.push(`Записи событий в год (взрослые): ${JSON.stringify(q(adult.ev))}; лет больше 12: ${(100 * adult.over12 / AY).toFixed(0)}%`);
  out.push(`Зарисовки в год (взрослые): ${JSON.stringify(q(adult.sk))}; детство: ${JSON.stringify(q(child.sk))}`);
  out.push(`Сводки в год: ${JSON.stringify(q(adult.sum))}; не записано (рутина, лимиты): ${JSON.stringify(q(adult.drop))}`);
  out.push(`Детство — записи событий в год: ${JSON.stringify(q(child.ev))}`);
  out.push(`Окна от игры в год: ${JSON.stringify(q(adult.win))}; остановки часов: ${JSON.stringify(q(adult.stop))}; новые пункты «Ожидают ответа»: ${JSON.stringify(q(adult.notice))}`);
  out.push(`Важные, останавливающие время (окна очереди «ответ»/«важное» + остановки ими) в год: ${JSON.stringify(q(adult.imp))}; лет больше 12: ${adult.imp12}`);
  out.push(`Обязательные (окна и остановки) в год: ${JSON.stringify(q(adult.must))}; обычные окна в год: ${JSON.stringify(q(adult.ordw))} (без «Тяжёлого месяца»: ${JSON.stringify(q(adult.ordx))}${G.lives ? '; пунктом «Ожидают ответа» вместо окна: ' + G.park : ''}); остановки обычным (каталог): ${JSON.stringify(q(adult.ords))}`);
  out.push(`Тяжёлое в год (по шлюзу): ${G.lives ? JSON.stringify(q(adult.heavy)) + ', всего ' + G.heavy : '— (нет шлюза)'}`);
  if (G.lives) out.push(`Шлюз (${G.lives} жизней): отложено ${G.held}, вернулось ${G.back}, ответов сверх бюджета ${G.forced}, истекло ${G.gone}, потеряло смысл ${G.lost}, повтор, пока ждёт ${G.dup}; важных повторов раньше полугода не пришло ${G.rep}; обычных окон не пришло ${G.drop}; пунктов спрятано ${G.hide}; обязательных отложено ${G.mustHeld}; застряло ${G.stuck}`);
  out.push('Остановки часов по источникам (все годы): ' + Object.entries(stopSrc).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => k + ' ' + n).join('; '));
  out.push(`Заголовок чаще 6 раз за десятилетие (без сводок): ${over6} на ${decades} десятилетий${over6 ? ' — ' + Object.entries(rep).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t, n]) => t + ' ' + n).join('; ') : ''}; итоги ваших действий: ${over6own}${over6own ? ' — ' + Object.entries(repOwn).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t, n]) => t + ' ' + n).join('; ') : ''}`);
  out.push('Источники записей (взрослые, в год): ');
  for (const [k, v] of Object.entries(bySrc).sort((a, b) => b[1].n - a[1].n).slice(0, +(process.env.TOP || 25)))
    out.push('  ' + (v.n / AY).toFixed(2).padStart(5) + '  ' + k + ' — ' + Object.entries(v.t).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, n]) => t + ' ' + n).join('; ').slice(0, 140));
  const errs = L.flatMap(r => [...(r.errors || []), ...(r.issues || []), ...(r.fatal ? [r.fatal] : [])]);
  out.push(`Ошибок страницы и NaN: ${errs.length}${errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''}`);
  return { text: out.join('\n'), adult, child, over6, over6own, decades, rep };
}

async function main() {
  if (process.env.REPORT) {
    const L = process.env.REPORT.split(',').flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse));
    console.log(report(L).text); return;
  }
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const L = [], todo = Array.from({ length: +N }, (_, i) => i);
  await Promise.all(Array.from({ length: Math.min(PAR, todo.length) }, async () => {
    while (todo.length) { const r = await life(browser, todo.shift()); L.push(r); if (process.env.OUT) fs.appendFileSync(process.env.OUT, JSON.stringify(r) + '\n'); }
  }));
  await browser.close();
  console.log(report(L).text);
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { report, life, DATA };
