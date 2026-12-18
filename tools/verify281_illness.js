// Проверки сборки 281 «Болезнь с предупреждением» (illness281-data.js, illness281.js, illness281-win.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify281_illness.js   (BASE=1 — без файлов 281: проверки падают;
// INF=off — без индекса 294).
// • Данные: у каждой болезни — название, причина, вид, шанс, срок; страны — все 25; цена лечения 284 знает болезни.
// • Бросок года: ровно один Math.random (и при плане, и в день смерти); расчёт только читает (не заводит transport56,
//   habits78); вне броска deathChance258 прежний (258.1); подменённый deathChance258 — без плана (как раньше).
// • План: выпал бросок «здоровья» — смерти нет, план {возраст A+k, диагноз за 3–24 мес.}; s.mort2581 и причина не
//   остаются; диагноз в свой месяц — запись «Диагноз · …», «Близкие знают · …», окно «Диагноз · …» (карточка 273:
//   шанс на кнопке = шанс, цена = счёт 284), пункт «Ожидают ответа» до выбора, без ответа — лечение само.
// • Лечение: счёт по месяцам курса — в прогнозе (строка «Лечение») = в месяце; шанс = исход (h2752), больший шанс
//   включает меньший; ремиссия снимает план; «не помогло» — облегчение и смерть в день рождения A+k с причиной болезни.
// • Внешняя часть 258.1: рак 30–60 — с диагнозом, внезапная причина — без рака; до 30 — как было; 16–30 —
//   дорога, вода, нападение (не болезни старших).
// • Хроника после стабилизации: строка «Лечение · …» в прогнозе = счёт месяца; часы недели; обострения health25 и 315
//   чаще от усталости и перегрузки, реже в спокойное время; в записи — почему.
// • Мысль «первые признаки» — «Сходить к врачу»: диагноз сейчас, шанс выше. Наследник 274 болезни не получает.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

async function page(browser, { country = 'de', gender = 'm', age = '18', seed = 281 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(() => { let t = 1.76e12; Date.now = () => (t += 1); });
  await ctx.addInitScript(seed => { let a = seed >>> 0; window.__rc = 0; Math.random = function () { window.__rc++; a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(body.toString('utf8').replace(/<script src="illness281[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([c, g, a]) => { for (const [k, v] of [['startAge', a], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, gender, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    window.__year = () => { s.pending = []; if ($('#modal').open) closeModal(); rollYear(); s.pending = s.dead ? s.pending : []; if ($('#modal').open) closeModal(); };
    // Месяц без чужих окон: закрыть окно, оставить в очереди только своё.
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = s.pending.filter(q => q?.type === 'dx281'); const keep = s.pending; s.pending = []; advanceMonth(); s.pending = [...keep, ...s.pending.filter(q => q?.type === 'dx281' && !keep.includes(q))]; if ($('#modal').open) closeModal(); s.pending = s.pending.filter(q => q?.type === 'dx281'); };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  // ---------- 1. Данные, бросок, план, окно, лечение, смерть, наследник ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'm', age: '18', seed: 281 });
    const r = await pg.evaluate(async () => {
      const out = {};
      out.loaded = typeof scheme281 === 'function' && typeof illness281List === 'object';
      if (!out.loaded) return out;
      const ccs = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */;
      out.cc = ccs.filter(cc => !(cc in illness281Country));
      out.badDx = Object.entries(illness281List).filter(([id, D]) => !D.name || !D.end || !D.kind || !Array.isArray(D.cure) || !Array.isArray(D.lead) || D.lead[0] < 3 || D.lead[1] > 24 || !/^[ABC]$/.test(D.c) || !care284[D.name]).map(([id]) => id);
      out.heroKey = heroKeys27568.includes('2752|281|');
      // Вне броска deathChance258 прежний (258.1): 1 − (1 − здоровье)(1 − внешнее).
      s.age = 50; s.country = 'de';
      out.outside = [[40, 90], [70, 50], [85, 70]].every(([a, t]) => { const h = mortality2581Base.deathChance258(a, t), e = extChance2581(a); return Math.abs(deathChance258(a, t) - Math.min(.9, 1 - (1 - h) * (1 - e))) < 1e-12; });
      // Бросок: один Math.random; расчёт не заводит состояние.
      s.age = 60; s.health = 55; s.healthTrend258 = 55; s.illness = null; s.mort2581 = { t0: -1e9 }; delete s.ill281;
      { const t = s.transport56, h = s.habits78; delete s.transport56; delete s.habits78;
        /* расчёт броска (scheme281: здоровье на A+k, рак внешней части, болезнь, шанс) — только читает; причину смерти
           fixes2758 считает и раньше (habitPenalty261 заводит habits78) — это не 281 */
        roll281 = { age: s.age, used: null }; try { deathChance258(s.age, s.healthTrend258); out.pure = !s.transport56 && !s.habits78; } finally { roll281 = null; }
        const r0 = window.__rc, keep = Math.random; let n = 0; Math.random = () => { n++; return 0; };
        const ext0 = extChance2581; extChance2581 = () => 0;
        let res; try { res = mortality258(); } finally { Math.random = keep; extChance2581 = ext0; }
        out.draws = n; if (t) s.transport56 = t; if (h) s.habits78 = h;
        out.planRes = res; out.dead0 = s.dead; out.cause0 = s.deathCause2758 ?? null; out.mort0 = s.mort2581;
        out.plan = s.ill281?.plan ? { ...s.ill281.plan } : null; }
      const P = s.ill281?.plan;
      if (!P) return out;
      out.planOk = P.st === 'wait' && (P.age === 61 || P.age === 62) && P.dx > s.clock.ticks && P.die - P.dx >= 3 && P.die - P.dx <= 24 && P.die === s.clock.ticks + 12 * P.k && P.c >= 0 && P.c < 1;
      // Подменённый deathChance258 (как в тестах 2758) — без плана.
      { const dc = deathChance258, keep = s.ill281; s.ill281 = { v: 1, plan: null, hist: [], chronic: [], n: 0 }; deathChance258 = () => 1; s.age = 70;
        let res; try { res = mortality258(); } finally { deathChance258 = dc; }
        out.replaced = { res, plan: !!s.ill281.plan }; s.ill281 = keep; delete s.deathCause2758; s.age = 60; }
      // Мысль «первые признаки» — за 3 месяца до диагноза.
      { const dx = P.dx; P.dx = s.clock.ticks + 2; const L = candidateList2771(); out.signs = L.some(c => c.src === 'signs281'); P.dx = dx; }
      // Диагноз в свой месяц.
      s.clock.ticks = P.dx - 1; s.log = s.log.slice(0, 0); month281(); out.early = P.st;
      s.clock.ticks = P.dx; month281();
      out.dx = { st: P.st, rec: s.log.map(e => e.title), q: s.pending.filter(q => q.type === 'dx281').map(q => ({ ...q })), item: decisionItems24().some(i => i.ref?.kind === 'ill281') };
      // Окно — карточка 273.
      s.pending = s.pending.filter(q => q.type === 'dx281');
      resolvePending();
      const m = document.querySelector('#modal');
      out.win = { open: m.open, text: m.innerText.slice(0, 1500), btns: [...m.querySelectorAll('button')].map(b => b.textContent.trim()) };
      out.bad = /undefined|NaN|\[object|\{[A-Za-z]+\}/.test(m.innerText);
      // Шанс на кнопке = шанс.
      out.pr = { std: chance281(P, 'std'), clinic: chance281(P, 'clinic'), pal: chance281(P, 'pal') };
      const btn = [...m.querySelectorAll('button')].find(b => /^Лечение · /.test(b.textContent.trim()));
      out.btnText = btn ? btn.textContent : '';
      // Выбор — обычное лечение.
      if (btn) btn.click();
      out.after = { st: P.st, how: P.how, pr: P.pr, win: P.win, end: P.end, modal: m.open, item: decisionItems24().some(i => i.ref?.kind === 'ill281') };
      out.winRule = P.win === (h281('cure|' + P.n + '|' + P.t0) < P.pr);
      P.win = false; /* дальше — путь «не помогло» */
      out.bills = (s.health284?.bills || []).filter(b => b.what === illness281List[P.id].name && !b.paid).map(b => [b.due, Math.round(b.amt)]);
      out.hours = hours281(); out.capDrop = drop281();
      // Прогноз = факт: строка «Лечение» на месяцы курса.
      const fc = [];
      for (let k = 1; k <= 3; k++) { const L = at27514(k, lines27514); fc.push(Math.round((L.out.find(l => l.id === 'care284')?.v) || 0)); }
      out.fc = fc;
      const T0 = s.clock.ticks, paid = [];
      P.die = T0 + 40; P.age = s.age + 4; s.birthMonth = (s.clock.month + 6) % 12; /* без дня рождения в эти месяцы */
      for (let k = 1; k <= 3; k++) { __month(); paid.push(Math.round((s.health284?.bills || []).filter(b => b.due === T0 + k && b.paid).reduce((n, b) => n + b.amt, 0))); }
      out.paid = paid;
      // Исход: «не помогло» — облегчение, потом смерть в день рождения с причиной болезни.
      if (P.st === 'treat') { s.clock.ticks = Math.max(s.clock.ticks, P.end); month281(); }
      out.fail = { st: P.st, rec: (s.log.find(e => /^Лечение не помогло · /.test(e.title)) || {}).title };
      s.age = P.age - 1; s.mort2581 = { t0: -1e9 };
      { const m0 = mortality258; let d = null; mortality258 = function (...a) { const r0 = window.__rc; const o = m0.apply(this, a); d = window.__rc - r0; return o; }; try { __year(); } finally { mortality258 = m0; } out.deathDraws = d; }
      out.death = { dead: s.dead, age: s.age, cause: s.deathCause2758, comp: s.mort2581?.comp, last: (s.log.find(e => e.title === 'Последняя запись') || {}).text || '' };
      out.endText = end281(P);
      // Наследник 274 — без болезни.
      try {
        const cands = continueCandidates274().filter(c => !c.disabled);
        if (cands.length) { continueAs274(cands[0].id); await new Promise(r => setTimeout(r, 300)); if ($('#modal').open) closeModal(); out.heir = { ok: !s.dead, ill: !!s.ill281 }; }
        else out.heir = { none: true };
      } catch (e) { out.heir = { err: String(e) }; }
      return out;
    });
    check(r.loaded, 'файлы 281 подключены');
    if (r.loaded) {
      check(!r.cc.length, 'лечение по стране — все 25 стран', r.cc);
      check(!r.badDx.length, 'болезни: название, причина, вид, шанс, срок 3–24 мес., уверенность, цена 284', r.badDx);
      check(r.heroKey, 'бросок наследника 274 — свой (heroKeys27568)');
      check(r.outside, 'вне броска deathChance258 прежний (258.1)');
      check(r.draws === 1, 'бросок дня рождения — один Math.random', r.draws);
      check(r.pure, 'бросок только читает (не заводит transport56, habits78)');
      check(r.planRes === false && !r.dead0 && r.cause0 == null && !r.mort0?.comp, 'выпал бросок «здоровья» — смерти нет, причины и составляющей не осталось', r);
      check(!!r.plan && r.planOk, 'план: смерть в ' + r.plan?.age + ' (k=' + r.plan?.k + '), диагноз за ' + (r.plan ? r.plan.die - r.plan.dx : '?') + ' мес., шанс лечения ' + r.plan?.c, r.plan);
      check(r.replaced?.res === true && !r.replaced.plan, 'deathChance258 подменён целиком — смерть сразу, без плана (тесты 2758)', r.replaced);
      check(r.signs, 'за 3 месяца до диагноза — мысль «первые признаки»');
      check(r.early === 'wait' && r.dx?.st === 'dx', 'диагноз — в свой месяц, не раньше', r);
      check(r.dx && r.dx.rec.some(t => /^Диагноз · /.test(t)) && r.dx.rec.some(t => /^Близкие знают · /.test(t)) && r.dx.q.length === 1 && !('id' in (r.dx.q[0] || {})) && r.dx.item, 'диагноз: записи «Диагноз», «Близкие знают», окно в очереди (без поля id), пункт «Ожидают ответа»', r.dx);
      check(r.win?.open && /Диагноз|Без лечения/.test(r.win.text) && r.win.btns.some(b => /^Лечение · /.test(b)) && r.win.btns.some(b => /^Платная клиника · /.test(b)) && !r.bad, 'окно «Диагноз»: карточка, лечение по страховке, платная клиника, без undefined/NaN', r.win);
      check(r.pr && r.pr.clinic > r.pr.std && r.pr.pal === 0 && r.btnText.includes(Math.round(r.pr.std * 100) + '%'), 'шанс на кнопке = шанс; клиника выше, облегчение — 0', { pr: r.pr, btn: r.btnText });
      check(r.after?.st === 'treat' && r.after.how === 'insurance' && !r.after.modal && !r.after.item && r.winRule, 'выбор: лечение идёт, окно и пункт ушли, исход = h2752 < шанса', r.after);
      check(r.hours === 4 && r.capDrop > 0, 'лечение: 4 ч/нед., потолок здоровья ниже', { h: r.hours, d: r.capDrop });
      check(JSON.stringify(r.fc) === JSON.stringify(r.paid) && r.fc.some(v => v > 0) || (r.fc.every(v => v === 0) && r.paid.every(v => v === 0)), 'прогноз = факт: строка «Лечение» = счёт месяца', { fc: r.fc, paid: r.paid, bills: r.bills });
      check(r.fail?.st === 'pal' && /^Лечение не помогло · /.test(r.fail.rec || ''), 'лечение не помогло — облегчение и запись', r.fail);
      check(r.death?.dead && r.death.comp === 'health' && r.death.cause === r.endText && r.death.last.includes('Причина: ' + r.endText) && r.deathDraws === 1, 'смерть в день рождения плана: причина — болезнь, один Math.random', { d: r.death, draws: r.deathDraws, end: r.endText });
      check(r.heir && (r.heir.none || r.heir.ok && !r.heir.ill), 'продолжение 274 — без болезни прежнего героя', r.heir);
    }
    check(!errors.length, 'страница без ошибок', errors);
    await ctx.close();
  }
  // ---------- 2. Ремиссия, клиника, хроника, внешняя часть, обострения ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f', age: '18', seed: 2812 });
    const r = await pg.evaluate(() => {
      const out = {};
      if (typeof scheme281 !== 'function') return out;
      const mk = (id, extra = {}) => { s.ill281 = { v: 1, plan: null, hist: [], chronic: [], n: 0 }; const z = s.ill281; z.plan = { n: ++z.n, id, comp: 'health', age: s.age + 1, k: 1, t0: s.clock.ticks - 6, die: s.clock.ticks + 6, dx: s.clock.ticks, L: 6, c: cure281(id, s.age + 1), st: 'wait', ...extra }; return z.plan; };
      s.age = 55;
      // Больший шанс включает меньший: при той же болезни клиника выигрывает всегда, когда выигрывает обычное.
      let incl = true, n = 0;
      for (let i = 0; i < 60; i++) { const P = mk('colon'); P.t0 = i; const u = h281('cure|' + P.n + '|' + P.t0); const a = u < chance281(P, 'std'), b = u < chance281(P, 'clinic'); if (a && !b) incl = false; if (b) n++; }
      out.incl = incl;
      // Ремиссия.
      const P = mk('colon'); diagnose281(P); s.pending = []; choose281('insurance'); P.win = true; s.clock.ticks = P.end; month281();
      out.remit = { plan: s.ill281.plan, rec: s.log[0]?.title, hist: s.ill281.hist.length };
      // Хроника после стабилизации: строка в прогнозе = счёт месяца.
      const Q = mk('heart'); diagnose281(Q); s.pending = []; choose281('insurance'); Q.win = true; s.clock.ticks = Q.end; month281();
      out.chronic = { list: s.ill281.chronic.map(c => c.id), rec: s.log[0]?.title, hours: hours281() };
      s.birthMonth = (s.clock.month + 6) % 12;
      const fc = [1, 2].map(k => { const L = at27514(k, lines27514); return Math.round(L.out.filter(l => /^ill281:/.test(l.id)).reduce((n, l) => n + l.v, 0) + 0); });
      const T0 = s.clock.ticks, got = [];
      for (let k = 1; k <= 2; k++) { __month(); got.push(Math.round((s.health284?.bills || []).filter(b => b.due === T0 + k && b.maint281).reduce((n, b) => n + b.amt, 0))); }
      out.maint = { fc, got };
      // «Только облегчить» — только когда шанс мал или с 80 лет.
      { const R = mk('breast'); diagnose281(R); s.pending = []; out.palYoung = palOk281(R); s.age = 82; out.palOld = palOk281(R); s.age = 55; s.ill281.plan = null; }
      // Внешняя часть: внезапная причина без рака; доля рака 30–60.
      s.age = 45; const fast = {}; const seed0 = s.visualSeed33;
      for (let i = 0; i < 200; i++) { s.visualSeed33 = 'v281-' + i; fast[fastCause281(45)] = 1; }
      out.fast = Object.keys(fast); out.slow45 = slow281(45); out.slow25 = slow281(25);
      // 16–30: несчастные случаи — дорога, вода, нападение.
      const young = {}; s.age = 22; for (let i = 0; i < 300; i++) { s.visualSeed33 = 'v281-' + i; const c = externalCause2581(); young[c] = (young[c] || 0) + 1; }
      out.young = young; s.visualSeed33 = seed0;
      // Обострения: усталость и перегрузка — чаще, спокойное время — реже.
      s.age = 40; s.clock.fatigue = 20; s.time276 = { ...(s.time276 || {}), strain: 0 }; s.health = healthCeiling259();
      const calm = flareMul281('migraine'); s.clock.fatigue = 85; s.time276.strain = 5; const tired = flareMul281('migraine');
      out.flare = { calm, tired, why: flareWhy281('migraine') };
      return out;
    });
    if (r.incl !== undefined) {
      check(r.incl, 'больший шанс включает меньший (h2752 по плану)');
      check(r.remit && r.remit.plan === null && /^Ремиссия · /.test(r.remit.rec || '') && r.remit.hist === 1, 'ремиссия: план снят, запись', r.remit);
      check(r.chronic && r.chronic.list.includes('heart') && /^Состояние стабилизировали · /.test(r.chronic.rec || '') && r.chronic.hours >= 1, 'стабилизация: хроника, запись, часы недели', r.chronic);
      check(JSON.stringify(r.maint.fc) === JSON.stringify(r.maint.got), 'хроника: строка «Лечение · …» в прогнозе = счёт месяца', r.maint);
      check(r.palYoung === false && r.palOld === true, '«Только облегчить» — когда шанс мал или с 80 лет', { y: r.palYoung, o: r.palOld });
      check(r.fast.length >= 4 && r.fast.every(c => !/выявили поздно|нашли поздно/.test(c)), 'внезапная смерть 30–60 — без рака, найденного поздно', r.fast);
      check(r.slow45 > 0 && r.slow25 >= 0, 'доля рака во внешней части в 45 лет — ' + (r.slow45 * 100).toFixed(1) + '%', r);
      const yk = Object.keys(r.young), acc = Object.entries(r.young).filter(([c]) => /машин|авари|вод|нападени|падени|пожар|угарн|отравлен|работе/.test(c)).reduce((n, [, v]) => n + v, 0);
      check(acc / 300 >= .7 && yk.every(c => !/инфаркт|инсульт|рак груди|кишечник|лёгких|поджелуд/.test(c)), '16–30: несчастные случаи (' + Math.round(acc / 3) + '%), без болезней старших', r.young);
      check(r.flare.tired > r.flare.calm * 2 && r.flare.calm < 1 && !!r.flare.why, 'обострения: усталость и перегрузка ×' + (r.flare.tired / r.flare.calm).toFixed(1) + ', спокойно ×' + r.flare.calm.toFixed(2) + ', в записи — почему', r.flare);
    } else check(false, 'файлы 281 подключены (2)');
    check(!errors.length, 'страница без ошибок (2)', errors);
    await ctx.close();
  }
  // ---------- 3. Первые признаки и живой год: от броска до диагноза через месяцы игры ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'in', gender: 'm', age: '18', seed: 2813 });
    const r = await pg.evaluate(() => {
      const out = {};
      if (typeof scheme281 !== 'function') return out;
      s.age = 66; s.ill281 = { v: 1, plan: null, hist: [], chronic: [], n: 0 };
      const z = s.ill281; z.plan = { n: 1, id: 'lung', comp: 'health', age: 67, k: 1, t0: s.clock.ticks, die: s.clock.ticks + 12, dx: s.clock.ticks + 4, L: 8, c: cure281('lung', 67), st: 'wait' };
      const P = z.plan, c0 = chance281(P, 'std');
      s.clock.ticks += 2; early281();
      out.early = { st: P.st, early: !!P.early, pr: chance281(P, 'std'), c0, modal: $('#modal').open, title: document.querySelector('#modal h2,#modal h3')?.textContent || '' };
      if ($('#modal').open) closeModal();
      // Без ответа — лечение само через 2 месяца.
      s.pending = []; s.clock.ticks += 2; month281();
      out.auto = { st: P.st, how: P.how, rec: s.log[0]?.title };
      return out;
    });
    if (r.early) {
      check(r.early.st === 'dx' && r.early.early && r.early.pr > r.early.c0 && r.early.modal, '«Сходить к врачу»: диагноз сейчас, окно, шанс выше', r.early);
      check(r.auto.st === 'treat' && r.auto.how === 'insurance' && /^Лечение началось · /.test(r.auto.rec || ''), 'без ответа 2 месяца — обычное лечение само', r.auto);
    } else check(false, 'файлы 281 подключены (3)');
    check(!errors.length, 'страница без ошибок (3)', errors);
    await ctx.close();
  }
  // ---------- 4. После проверки: устаревший план, частная страховка, ребёнок без денег, тексты, обострения, развилка ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', age: '18', seed: 2814 });
    const r = await pg.evaluate(() => {
      const out = {};
      if (typeof scheme281 !== 'function') return out;
      const fresh = () => { s.ill281 = { v: 1, plan: null, hist: [], chronic: [], n: 0 }; return s.ill281; };
      const mk = (id, extra = {}) => { const z = fresh(); z.plan = { n: ++z.n, id, comp: 'health', age: s.age + 1, k: 1, t0: s.clock.ticks - 6, die: s.clock.ticks + 6, dx: s.clock.ticks, L: 6, c: cure281(id, s.age + 1), st: 'wait', ...extra }; return z.plan; };
      const realQ = quote284;
      const stubQ = X => { quote284 = prof => { const q = realQ(prof); return { ...q, cov: { ...q.cov, private: !!X.private, by: X.by ?? q.cov.by }, ins: { ...q.ins, pay: X.pay ?? q.ins.pay, ded: 0 }, usNone: false }; }; };
      const winOf = P => { const v = win281(P); return { labels: v.opts.map(o => o.label), hints: v.opts.map(o => o.hint || ''), v }; };
      // 1. Откат: план пережил свой день рождения — снимается, бросок как обычно.
      s.age = 60; s.health = 70; s.healthTrend258 = 70; s.illness = null; s.mort2581 = { t0: -1e9 }; s.dead = false;
      { const z = fresh(); z.plan = { n: 1, id: 'lung', comp: 'health', age: 59, k: 1, t0: s.clock.ticks - 19, die: s.clock.ticks - 7, dx: s.clock.ticks - 15, L: 8, c: .3, st: 'wait' };
        const keep = Math.random; Math.random = () => .999999; s.age = 59;
        try { __year(); } finally { Math.random = keep; }
        out.stale = { dead: s.dead, age: s.age, plan: s.ill281.plan, hist: s.ill281.hist.map(h => h.out) }; }
      { const P = mk('colon', { st: 'treat', die: s.clock.ticks - 1, end: s.clock.ticks - 3, dxT: s.clock.ticks - 6 }); month281(); out.staleMonth = { plan: s.ill281.plan, hist: s.ill281.hist.map(h => h.out) }; }
      s.age = 55;
      // 2. Частная страховка: клиники нет, «по страховке» — шанс клиники, бесплатно.
      { const P = mk('colon'); diagnose281(P); s.pending = []; stubQ({ private: true, pay: 0 });
        try { const w = winOf(P); out.priv = { labels: w.labels, hint: w.hints[0], clinic: chance281(P, 'clinic'), std: chance281(P, 'std') };
          choose281('insurance'); out.priv.pr = P.pr; out.priv.rec = s.log[0]?.text || ''; } finally { quote284 = realQ; } }
      // 3, 5. Ребёнок, у родителей нет денег: «бесплатная помощь», исход — обычный шанс; автозапуск — текст по виду оплаты.
      s.age = 17;
      { const P = mk('blood'); diagnose281(P); s.pending = []; stubQ({ pay: 5000 }); const cp = canPay23; canPay23 = () => false;
        try { const w = winOf(P); out.minor = { labels: w.labels, hint: w.hints[0], q: quote281(P, 'std') };
          s.clock.ticks += 2; month281(); out.minor.pr = P.pr; out.minor.std = chance281(P, 'std'); out.minor.rec = s.log[0]?.text || ''; out.minor.title = s.log[0]?.title || ''; }
        finally { quote284 = realQ; canPay23 = cp; } }
      s.age = 55;
      // 4, 6. Повторная стабилизация той же болезни — одна запись; текст шанса у сердца — «стабилизировать».
      { let P = mk('heart'); diagnose281(P); s.pending = []; choose281('insurance'); out.heartText = s.log[0]?.text || ''; P.win = true; s.clock.ticks = P.end; month281();
        const keep = s.ill281.chronic; const z = s.ill281; z.plan = { n: ++z.n, id: 'heart', comp: 'health', age: s.age + 1, k: 1, t0: s.clock.ticks - 6, die: s.clock.ticks + 6, dx: s.clock.ticks, L: 6, c: .5, st: 'wait' };
        P = z.plan; diagnose281(P); s.pending = []; choose281('insurance'); P.win = true; s.clock.ticks = P.end; month281();
        out.chronic2 = { n: s.ill281.chronic.length, drop: drop281() }; }
      // 7. «Как считается» — без пересказа механики.
      out.how = illness281T.card.howText;
      // 8. Долг: денег нет на первый счёт / хватает на первый, но не на весь курс.
      { const P = mk('colon'); diagnose281(P); s.pending = []; stubQ({ pay: 12000 }); const cash = s.cash;
        try { s.cash = 0; const a = winOf(P).hints[0]; s.cash = 6000; const b = winOf(P).hints[0]; s.cash = 1e7; const c = winOf(P).hints[0]; out.debt = { a, b, c }; } finally { quote284 = realQ; s.cash = cash; } }
      // 9. Обострения: средний множитель ≈ 1, усталость не дважды.
      { s.age = 40; s.health = healthCeiling259(); s.mood = 60; s.time276 = { ...(s.time276 || {}), strain: 0 }; s.health259 = { ...(s.health259 || {}), fitness: 45 };
        s.clock.fatigue = 50; const mid = flareMul281('migraine');
        const q = { id: 'migraine' }; const r50 = chronicRisk25(q); s.clock.fatigue = 85; const r85 = chronicRisk25(q);
        out.flareN = { mid, ratio: r85 / r50, base: illness281Cfg.flare.base }; s.clock.fatigue = 20; }
      // 10. Старая травма 315: «почему» в записи.
      if (typeof chronicFlare315 === 'function') {
        const fr = flareRisk315; flareRisk315 = () => 1; s.clock.fatigue = 85;
        const st = { chronic: { part: 'knee', fl: 0, last: -100, ep: 0 } };
        try { chronicFlare315(st, s.clock.ticks + 500); } finally { flareRisk315 = fr; s.clock.fatigue = 20; }
        out.inj = (s.log.find(e => e.title === injury315T.titles.flare) || {}).text || '';
      }
      // 11. Доля планов на два года — ступень.
      out.k2 = [k2share281(30), k2share281(39), k2share281(40), k2share281(70)];
      // 12. Рак внешней части при беременности — смерть переносится на следующий день рождения.
      { s.age = 40; s.mort2581 = { t0: -1e9 }; s.dead = false; const z = fresh();
        z.plan = { n: 1, id: 'breast', comp: 'ext', age: 40, k: 1, t0: s.clock.ticks - 12, die: s.clock.ticks, dx: s.clock.ticks - 6, L: 6, c: .5, st: 'pal', end: s.clock.ticks, dxT: s.clock.ticks - 6, how: 'pal' };
        const fl = s.familyLife; s.familyLife = { ...(s.familyLife || {}), birth: { method: 'birth' } };
        let a; const keep = Math.random; Math.random = () => 0;
        try { a = mortality258(); } finally { Math.random = keep; }
        out.preg = { dead: a, age: z.plan?.age, die: z.plan?.die - s.clock.ticks, end: illness281List.breast.end };
        s.familyLife = fl; s.clock.ticks += 12; s.age = 41; Math.random = () => .5;
        try { out.preg.after = mortality258(); out.preg.cause = s.deathCause2758; } finally { Math.random = keep; s.dead = false; delete s.deathCause2758; } }
      // 13. Кнопка лечения — через окно «Неделя не сходится».
      { s.age = 55; const P = mk('colon'); diagnose281(P); s.pending = []; const g = gate276; let seen = null; gate276 = it => { seen = { label: it.label, hours: it.hours }; return false; };
        try { pick281('insurance'); } finally { gate276 = g; } out.gate = { seen, st: P.st }; }
      // 15. До итога курса потолок одинаков у всех исходов.
      { const P = mk('colon'); diagnose281(P); s.pending = []; choose281('insurance'); P.win = true; const a = drop281(); P.win = false; const b = drop281(); out.ceil = [a, b]; }
      // 14. Развилка в финале 309: «что было бы» — шанс другого варианта.
      { const r = { kind: 'ill281', t: 100, a: 60, y: 2060, pick: { how: 'insurance', id: 'colon', pr: .4, n: 1 }, alt: [{ how: 'clinic', pr: .5 }, { how: 'pal', pr: 0 }], by: 'player', w: 3 };
        const L = { H: { ill281: { hist: [{ id: 'colon', t: 110, out: 'remit' }] } }, ageAt: () => 60, yearAt: () => 2060 };
        const v = forkView309(L, r); out.fork = v ? { pick: v.pick, alt: v.alt, what: v.what, head: v.head } : null;
        const r2 = { ...r, pick: { ...r.pick, how: 'pal', pr: 0 }, alt: [{ how: 'insurance', pr: .4 }, { how: 'clinic', pr: .5 }] };
        const v2 = forkView309({ ...L, H: {} }, r2); out.fork2 = v2 ? v2.what : null;
        const P = mk('colon'); diagnose281(P); s.pending = []; choose281('insurance'); out.forkRec = (s.forks306?.list || []).find(x => x.kind === 'ill281')?.pick || null; }
      return out;
    });
    if (r.stale) {
      check(!r.stale.dead && r.stale.plan === null && r.stale.hist.includes('stale'), '1: план пережил свой день рождения (откат) — снят, смерти без диагноза нет', r.stale);
      check(r.staleMonth.plan === null && r.staleMonth.hist.includes('stale'), '1: месяц тоже снимает устаревший план', r.staleMonth);
      check(!r.priv.labels.some(l => /^Платная клиника/.test(l)) && /частная клиника/.test(r.priv.labels[0]) && r.priv.hint.includes(Math.round(r.priv.clinic * 100) + '%') && Math.abs(r.priv.pr - r.priv.clinic) < 1e-4 && r.priv.clinic > r.priv.std, '2: частная страховка — «по страховке» с шансом клиники', r.priv);
      check(/бесплатная помощь/.test(r.minor.labels[0]) && /бесплатная помощь/.test(r.minor.hint) && !/родители заплатят/.test(r.minor.hint) && r.minor.q.free && Math.abs(r.minor.pr - r.minor.std) < 1e-4, '3: ребёнок без денег у родителей — честно «бесплатная помощь», шанс обычный', r.minor);
      check(/^Лечение началось · /.test(r.minor.title) && /бесплатно/.test(r.minor.rec) && !/по страховке/.test(r.minor.rec), '5: автозапуск — текст по виду оплаты', r.minor.rec);
      check(r.chronic2.n === 1 && r.chronic2.drop === 1, '4: повторная стабилизация той же болезни — одна запись, потолок −1', r.chronic2);
      check(/стабилизировать/.test(r.heartText) && !/отступит/.test(r.heartText), '6: у сердца — «шанс стабилизировать»', r.heartText);
      check(!/число на кнопке/.test(r.how), '7: «Как считается» — без «число на кнопке — то, что будет»', r.how);
      check(/на первый счёт/.test(r.debt.a) && /если в какой-то месяц/.test(r.debt.b) && !/долг/.test(r.debt.c), '8: долг больнице — только когда правда не хватит', r.debt);
      check(Math.abs(r.flareN.mid - 1) < .01 && Math.abs(r.flareN.ratio - 1.5) < .01, '9: обострения — множитель в обычном месяце 1, усталость 85 — ×1,5 итогом (не ×2,25)', r.flareN);
      check(r.inj === undefined || /усталость/.test(r.inj), '10: старая травма 315 — «почему» в записи', r.inj);
      check(JSON.stringify(r.k2) === JSON.stringify([.15, .15, .35, .35]), '11: доля планов на два года — ступень 15% / 35%', r.k2);
      check(r.preg.dead === false && r.preg.age === 41 && r.preg.die === 12 && r.preg.after === true && r.preg.cause === r.preg.end, '12: рак внешней части при беременности — смерть на следующий день рождения', r.preg);
      check(r.gate.seen && r.gate.seen.hours === 4 && r.gate.st === 'dx', '13: выбор лечения — через «Неделя не сходится» (+4 ч)', r.gate);
      check(r.ceil[0] === r.ceil[1], '15: потолок здоровья до итога курса не выдаёт исход', r.ceil);
      check(r.fork && /50%/.test(r.fork.what) && /40%/.test(r.fork.what) && /отступила/.test(r.fork.pick) && (r.fork.alt.length === 2 || r.fork.alt.length === 1 && /^Могли выбрать: .+; .+\.$/.test(r.fork.alt[0])) /* 275.92: отвергнутое одной строкой */ && r.fork2 && /40|50/.test(r.fork2) && r.forkRec && r.forkRec.n != null, '14: развилка ill281 в финале — «что было бы» по шансу другого варианта', { f: r.fork, f2: r.fork2, rec: r.forkRec });
    } else check(false, 'файлы 281 подключены (4)');
    check(!errors.length, 'страница без ошибок (4)', errors);
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
