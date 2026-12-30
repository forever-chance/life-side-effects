// Проверки сборки 258.1 (mortality2581-data.js, mortality2581.js): ранняя смерть.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify2581_death.js   (BASE=1 — без файлов 258.1: проверки падают).
// INF=off — без индекса 294.
// • Таблица: все 25 стран, у женщин 45q15 ниже, чем у мужчин, 15q1 — доли процента, уверенность A/B/C.
// • Формула: до 1 года и в первый бросок (возраст 1) — ноль; дети 2–15 — 15q1 страны (±3%); взрослые — внешняя часть
//   45q15 по cfg (цель − здоровье, не меньше minShare); после 60 — уровень 60 лет до cfg.hold, сходит к нулю к 80; нигде нет NaN.
// • Итог года = 1 − (1 − здоровье)(1 − внешнее), расчёт только читает (не заводит transport56, habits78); прежняя формула здоровья не тронута (deathChance258 из health259 —
//   те же числа); бросок смерти — ровно один Math.random в год, как раньше (поток случайных чисел не сдвигается).
// • Поправки поведения: за рулём > пешком, выпивка 6 — ×1,6, курение с 35, опасная работа, черты «Осторожный» ×0,8 и
//   «Авантюрный» ×1,25 (ключ death.external), итог в пределах ×0,7…×2.
// • Не посреди очевидного: первые 12 месяцев жизни, героиня вынашивает (не партнёрша, не усыновление), месяц рождения
//   своего ребёнка и следующий — ноль;
//   старое сохранение без отметки — не начало жизни.
// • Причина: составляющая по долям риска (h2752, без Math.random); внешняя — по возрасту: в 8 — вода, двор, инфекция,
//   без инфаркта; в 19 — дорога, вода, изредка передозировка; в 45 — инфаркт, инсульт, рак; тяжёлая болезнь —
//   по-прежнему сама (fixes2758); передозировка — только у пьющего; ребёнок без машины и велосипеда в семье — без них;
//   смерть от здоровья, которую fixes2758 назвал бы несчастным случаем, — естественная причина; не меняется при повторе.
// • Смерть героя-ребёнка (8 лет): «Последняя запись» — «Жизнь оборвалась слишком рано.» с причиной, «Вещи остались семье.»
//   вместо «Имущество распределено…», финальный экран,
//   итоги 309 без ошибок и без долголетия; «Продолжить за близкого» — за родителя (взрослый) и за брата или сестру
//   (несовершеннолетний) — работает, у новой жизни внешней смерти первые 12 месяцев нет.
// • Взрослая ранняя смерть (19 и 45): причина внешняя, в «Истории» и на экране; смерть от здоровья в 40 при обычном
//   здоровье — естественная причина, не несчастный случай (если deathChance258 подменён целиком, как в тестах 2758, —
//   причина прежняя).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };

async function page(browser, { country = 'ru', gender = 'm', age = '18', seed = 2581 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(() => { let t = 1.76e12; Date.now = () => (t += 1); }); /* зерно жизни (visualSeed33) — от Date.now: без этого разные жизни */
  await ctx.addInitScript(seed => { let a = seed >>> 0; window.__rc = 0; Math.random = function () { window.__rc++; a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(body.toString('utf8').replace(/<script src="mortality2581[^"]*"><\/script>/g, ''));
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
    // Год без «окон»: смерть в день рождения (rollYear → nextYear).
    window.__year = () => { s.pending = []; if ($('#modal').open) closeModal(); rollYear(); s.pending = s.dead ? s.pending : []; if ($('#modal').open) closeModal(); };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  // ---------- 1. Таблица, формула, поправки, бросок ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', age: '18' });
    const r = await pg.evaluate(() => {
      const out = {};
      out.loaded = typeof extChance2581 === 'function' && typeof mortality2581Country === 'object';
      if (!out.loaded) return out;
      const C = mortality2581Country, cfg = mortality2581Cfg, ccs = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */;
      // Бросок года только читает: не заводит состояние транспорта, привычек и характера (их заводят их месяцы).
      { const t = s.transport56, h = s.habits78; delete s.transport56; delete s.habits78; s.mort2581 = { t0: -1e9 }; deathChance258(40, 90); out.pure = !s.transport56 && !s.habits78; if (t) s.transport56 = t; if (h) s.habits78 = h; }
      out.cover = ccs.filter(cc => !C[cc]);
      out.bad = ccs.filter(cc => C[cc] && !(C[cc].f < C[cc].m && C[cc].k > 0.5 && C[cc].k < (cc === 'ng' ? 80 : 20) /* 582: Нигерия — 15q1 66‰ (UN IGME 2019) */ && /^[ABC]$/.test(C[cc].c)));
      // Чистые расчёты: без отметки начала жизни, без поправок поведения (как у среднего игрока, mulMean).
      s.mort2581 = { t0: -1e9 }; s.familyLife && delete s.familyLife.birth; s.job = null;
      const keepMult = mult2581; mult2581 = () => cfg.mulMean;
      const nan = [], kids = [], adult = [], fade = [];
      for (const cc of ccs) for (const g of ['m', 'f']) {
        s.country = cc; s.gender = g;
        let K = 1, S = 1;
        for (let a = 0; a <= 100; a++) { const e = extChance2581(a); if (!Number.isFinite(e) || e < 0 || e > .5) nan.push(cc + g + a + ':' + e); }
        for (let a = 2; a <= 15; a++) K *= 1 - extChance2581(a);
        kids.push([cc, g, extChance2581(0), extChance2581(1), 1000 * (1 - K), C[cc].k]);
        for (let a = 16; a <= 60; a++) S *= 1 - extChance2581(a);
        const T = C[cc][g] / 1000, H = -Math.log(1 - T), want = 1 - Math.exp(-Math.max(cfg.minShare * H, H - (typeof part409 === 'function' ? part409(cc, g) : cfg.health))); /* 409: здоровье до 60 — своё у страны и пола */
        adult.push([cc, g, 1 - S, want]);
        fade.push([cc, g, extChance2581(cfg.hold) - extChance2581(60), extChance2581((cfg.hold + cfg.fade) / 2) < extChance2581(cfg.hold), extChance2581(cfg.fade), extChance2581(95)]);
      }
      mult2581 = keepMult;
      out.nan = nan.slice(0, 5);
      out.kidsBad = kids.filter(([cc, g, e0, e1, q, k]) => e0 !== 0 || e1 !== 0 || Math.abs(q / k - 1) > .03).slice(0, 5);
      out.adultBad = adult.filter(([cc, g, q, w]) => Math.abs(q / w - 1) > .03).slice(0, 5);
      out.fadeBad = fade.filter(([cc, g, d60, down, e80, e95]) => Math.abs(d60) > 1e-12 || !down || e80 !== 0 || e95 !== 0).slice(0, 5);
      // Прежняя формула здоровья: deathChance258 = 1 − (1 − здоровье)(1 − внешнее), здоровье — те же числа, что в health259.
      s.country = 'ru'; s.gender = 'm'; s.age = 40;
      const old = (age, trend) => age < 16 ? 0 : Math.min(.9, .038 * Math.exp(.07 * (age - 80)) * Math.exp(.11 * (65 - trend)));
      const hb0 = typeof health409Base === 'object' ? health409Base.deathChance258 : mortality2581Base.deathChance258; /* 409: риск здоровья заменён (health409.js) — прежняя формула health259 цела */
      out.base = [[40, 90], [70, 50], [85, 70], [10, 90]].every(([a, t]) => Math.abs(hb0(a, t) - old(a, t)) < 1e-12);
      out.sum = [[40, 90], [60, 50], [25, 30]].map(([a, t]) => { const h = mortality2581Base.deathChance258(a, t) /* 409: здоровье — нынешняя формула */, e = extChance2581(a), d = deathChance258(a, t); return Math.abs(d - Math.min(.9, 1 - (1 - h) * (1 - e))) < 1e-12 && d > h; });
      // Один бросок в год: mortality258 тратит ровно одно случайное число.
      const r0 = window.__rc; mortality258(); out.draws = window.__rc - r0;
      // Поправки поведения.
      const m = {};
      s.age = 40; s.job = null;
      if (typeof transportState56 === 'function') transportState56();
      const keepT = travel2758;
      travel2758 = () => 'walk'; m.walk = mult2581(); travel2758 = () => 'car'; m.car = mult2581(); travel2758 = () => 'bike'; m.bike = mult2581();
      travel2758 = () => 'walk';
      const hb = habits78(); hb.drink.strength = 6; m.drink = mult2581() / m.walk; hb.drink.strength = 0;
      hb.smoke.strength = 6; s.age = 25; m.smoke30 = mult2581() / m.walk; /* 281.1: курение — с 30 лет (было 35) */ s.age = 40; m.smoke40 = mult2581() / m.walk; hb.smoke.strength = 0;
      const jid = mortality2581Jobs.find(id => professions16.some(p => p.id === id)) || 'welder';
      s.job = { professionId: jid, title: 'x' }; m.job = mult2581() / m.walk; m.jid = jid; s.job = null;
      const keepIds = s.character43?.ids; s.character43 ??= {}; s.traits2772 ??= {}; const on = s.traits2772.on; s.traits2772.on = true;
      s.character43.ids = []; const m0 = mult2581();
      s.character43.ids = ['trait-02']; m.cautious = mult2581() / m0;
      s.character43.ids = ['trait-03']; m.adventure = mult2581() / m0;
      hb.drink.strength = 6; hb.smoke.strength = 6; travel2758 = () => 'car'; s.job = { professionId: jid }; m.max = mult2581();
      s.character43.ids = keepIds; s.traits2772.on = on; hb.drink.strength = 0; hb.smoke.strength = 0; s.job = null; travel2758 = keepT;
      out.m = m;
      out.traitKey = !!traitKeys2772['death.external'] && traitFx2772['trait-02']['death.external'] === .8;
      out.heroKey = typeof heroKeys27568 !== 'undefined' && heroKeys27568.includes('2752|2581|');
      // Не посреди очевидного.
      const g = {};
      s.age = 30; s.mort2581 = { t0: s.clock.ticks - 3 }; g.start = extChance2581(30);
      s.mort2581 = { t0: s.clock.ticks - 13 }; g.after = extChance2581(30);
      delete s.mort2581; g.old = extChance2581(30);
      s.familyLife ??= {}; const g0 = s.gender;
      s.gender = 'f'; s.familyLife.birth = { method: 'birth', due: s.clock.ticks + 3 }; g.birth = extChance2581(30);
      s.familyLife.birth = { method: 'birth', due: s.clock.ticks + 3, carrier27519: 'p-x' }; g.partnerCarries = extChance2581(30);
      s.familyLife.birth = { method: 'adoption', due: s.clock.ticks + 3 }; g.adopt = extChance2581(30);
      s.gender = 'm'; s.familyLife.birth = { method: 'birth', due: s.clock.ticks + 3 }; g.male = extChance2581(30); s.gender = g0; delete s.familyLife.birth;
      for (const [k, ago] of [['born', 1], ['born0', 0], ['born2', 2]]) { s.people.push({ id: 'kid2581', alive: true, age: 0, role: 'Ребенок', bio27: { born: s.clock.ticks - ago, parents: ['player'] } }); g[k] = extChance2581(30); s.people.pop(); }
      out.g = g;
      // Причины по возрасту (по многим зёрнам).
      const seed0 = s.visualSeed33, causes = {};
      for (const [age, travel] of [[8, 'walk'], [19, 'walk'], [19, 'car'], [45, 'walk']]) {
        s.age = age; travel2758 = () => travel; const set = {};
        for (let i = 0; i < 300; i++) { s.visualSeed33 = 'v2581-' + i; const c = externalCause2581(); set[c] = (set[c] || 0) + 1; }
        causes[age + travel] = set;
      }
      { s.age = 25; travel2758 = () => 'walk'; const hb = habits78(); hb.drink.strength = 0; const set0 = {}, set1 = {};
        for (let i = 0; i < 300; i++) { s.visualSeed33 = 'v2581-' + i; set0[externalCause2581()] = 1; } hb.drink.strength = 3;
        for (let i = 0; i < 300; i++) { s.visualSeed33 = 'v2581-' + i; set1[externalCause2581()] = 1; } hb.drink.strength = 0;
        causes.od = [!!set0['отравление — передозировка'], !!set1['отравление — передозировка']];
        const nat = {}; for (const a of [25, 45, 70]) { s.age = a; for (let i = 0; i < 200; i++) { s.visualSeed33 = 'v2581-' + i; nat[externalCause2581(true)] = 1; } }
        causes.nat = Object.keys(nat);
        // Ребёнок без машины и велосипеда в семье — без «ехали в машине с семьёй» и «на велосипеде».
        s.age = 12; const vs = s.transport56?.vehicles; if (s.transport56) s.transport56.vehicles = []; const kid = {};
        for (let i = 0; i < 300; i++) { s.visualSeed33 = 'v2581-' + i; kid[externalCause2581()] = 1; }
        if (s.transport56) s.transport56.vehicles = vs; causes.kidNoCar = Object.keys(kid); }
      travel2758 = keepT; s.visualSeed33 = seed0;
      s.age = 45; out.stable = externalCause2581() === externalCause2581();
      out.causes = causes;
      return out;
    });
    check(r.loaded, 'файлы 258.1 подключены (mortality2581-data.js, mortality2581.js)');
    if (r.loaded) {
      check(!r.cover.length && !r.bad.length, 'таблица: все 25 стран, женщины ниже мужчин, 15q1 — доли процента, уверенность A/B/C', { cover: r.cover, bad: r.bad });
      check(!r.nan.length, 'риск 0–100 лет по 25 странам и обоим полам — числа без NaN, не больше 0,5', r.nan);
      check(!r.kidsBad.length, 'дети: до года и в первый бросок (1 год) — ноль, с 1 до 15 — 15q1 страны ±3%', r.kidsBad);
      check(!r.adultBad.length, 'взрослые 16–60: внешняя часть 45q15 = цель − здоровье (не меньше minShare), ±3%', r.adultBad);
      check(!r.fadeBad.length, 'после 60: уровень 60 лет до cfg.hold, сходит, к cfg.fade — ноль', r.fadeBad);
      check(r.base, 'прежняя формула здоровья (health259) не тронута');
      check(r.pure, 'риск года только читает: состояние транспорта и привычек не заводится (иначе меняется ход жизни)');
      check(r.sum.every(Boolean), 'итог года = 1 − (1 − здоровье)(1 − внешнее), больше прежнего', r.sum);
      check(r.draws === 1, 'бросок смерти — один Math.random в год, как раньше', r.draws);
      const m = r.m;
      check(m.car > m.walk && m.bike > m.walk, 'за рулём и на велосипеде — чаще, чем пешком', m);
      check(Math.abs(m.drink - 1.6) < .01, 'выпивка 6 — ×1,6', m);
      check(Math.abs(m.smoke30 - 1) < 1e-9 && m.smoke40 > 1.25, 'курение — только с 30 лет (281.1)', m);
      check(m.job >= 1.29, 'опасная работа (' + m.jid + ') — ×1,3', m);
      check(Math.abs(m.cautious - .8) < .01 && Math.abs(m.adventure - 1.25) < .01, 'черты: «Осторожный» ×0,8, «Авантюрный» ×1,25', m);
      check(m.max === 2, 'итог поправок не больше ×2', m);
      check(r.traitKey, 'ключ death.external в характере 277.2');
      check(r.heroKey, 'бросок причины у наследника 274 — свой (heroKeys27568)');
      check(r.g.start === 0 && r.g.after > 0 && r.g.old > 0, 'первые 12 месяцев жизни — ноль; старое сохранение без отметки — не начало', r.g);
      check(r.g.birth === 0 && r.g.born === 0 && r.g.born0 === 0 && r.g.born2 > 0, 'героиня вынашивает и два месяца после рождения (месяц рождения и следующий) — ноль, на третий — есть', r.g);
      check(r.g.male > 0 && r.g.partnerCarries > 0 && r.g.adopt > 0, 'беременность партнёрши, вынашивает другая, усыновление — не пауза', r.g);
      const keys = o => Object.keys(o || {});
      const c8 = keys(r.causes['8walk']), c19 = keys(r.causes['19walk']).concat(keys(r.causes['19car'])), c45 = keys(r.causes['45walk']);
      check(c8.length >= 3 && c8.every(c => !/инфаркт|инсульт|передозиров|алкогол|за рулём/.test(c)), 'в 8 лет — вода, двор, инфекция, без инфаркта и руля', c8);
      check(c19.some(c => /машин|авари/.test(c)) && c19.every(c => !/лейкоз|во дворе|инфаркт|рак груди|кишечник/.test(c)), 'в 19 — дорога, вода; без детских причин и инфаркта', c19);
      check(r.causes['19car']['авария на дороге, вы были за рулём'] > r.causes['19walk']['авария на дороге, вы были за рулём'] || 0 === (r.causes['19walk']['авария на дороге, вы были за рулём'] || 0), 'за рулём — авария за рулём, пешком — нет', [r.causes['19car'], r.causes['19walk']]);
      check(c45.some(c => /инфаркт|инсульт|рак/.test(c)) && c45.every(c => !/лейкоз|во дворе|с семьёй/.test(c)), 'в 45 — инфаркт, инсульт, рак', c45);
      check(r.stable, 'причина не меняется при повторном расчёте');
      check(r.causes.od[0] === false && r.causes.od[1] === true, 'передозировка — только у пьющего (выпивка от 1)', r.causes.od);
      check(r.causes.nat.length >= 4 && r.causes.nat.every(c => !/машин|авари|вод|падени|нападени|пожар|угарн|отравлен/.test(c)), 'смерть от здоровья вместо несчастного случая — естественная причина', r.causes.nat);
      check(r.causes.kidNoCar.every(c => !/с семьёй|велосипед/.test(c)), 'ребёнок без машины и велосипеда в семье — без аварии с семьёй и велосипеда', r.causes.kidNoCar);
    }
    check(!errors.length, 'страница без ошибок', errors);
    await ctx.close();
  }
  // ---------- 2. Смерть героя-ребёнка и продолжение ----------
  for (const who of ['parent', 'sibling']) {
    const { pg, ctx, errors } = await page(browser, { country: 'in', gender: 'f', age: '0', seed: who === 'parent' ? 2581 : 3581 });
    const r = await pg.evaluate(async who => {
      const out = {};
      if (typeof extChance2581 !== 'function') return out;
      // Восемь лет без смерти, потом — внешняя составляющая (риск ×1 → 0,9 в год).
      const dc = deathChance258; deathChance258 = () => 0;
      if (who === 'sibling' && !s.people.some(p => p.alive && /Сестра|Брат/.test(p.role))) { const sib = person('Сиблинг', 3); sib.role = sib.gender === 'f' ? 'Сестра' : 'Брат'; s.people.push(sib); }
      try { let n = 0; while (s.age < 8 && n++ < 20) __year(); } finally { deathChance258 = dc; }
      const keep = extChance2581; extChance2581 = () => 1;
      try { let n = 0; while (!s.dead && n++ < 8) __year(); } finally { extChance2581 = keep; }
      out.dead = s.dead; out.age = s.age; out.comp = s.mort2581?.comp; out.cause = s.deathCause2758;
      const last = s.log.find(e => e.title === 'Последняя запись');
      out.last = last?.text || '';
      out.ending = s.ending;
      try { render(); out.html = document.querySelector('#app').innerHTML.includes('cause2758'); } catch (e) { out.renderErr = String(e); }
      try { const f = finaleData309(s, s); out.finale = !!f; out.facts = JSON.stringify(f.facts || f).slice(0, 2000); } catch (e) { out.finaleErr = String(e); }
      const cands = continueCandidates274().filter(c => !c.disabled);
      out.cands = cands.map(c => [c.id, c.label || c.role || '', c.minor]);
      const pick = who === 'parent' ? cands.find(c => /Мать|Отец|Мама|Папа/.test((s.people.find(p => p.id === c.id) || {}).role || '')) : cands.find(c => c.minor && /Сестра|Брат/.test((s.people.find(p => p.id === c.id) || {}).role || ''));
      out.pick = pick ? (s.people.find(p => p.id === pick.id) || {}).role : null;
      if (!pick) return out;
      let ok = false; try { ok = continueAs274(pick.id); } catch (e) { out.contErr = String(e); }
      await new Promise(r => setTimeout(r, 300));
      if ($('#modal').open) closeModal();
      out.cont = ok; out.newDead = s.dead; out.newAge = s.age; out.minor = s.age < 18;
      out.guard = typeof guard2581 === 'function' ? guard2581() : null; out.ext = extChance2581(s.age + 1);
      return out;
    }, who);
    if (BASE && !r.dead) { check(false, who + ': файлы 258.1 не подключены'); await ctx.close(); continue; }
    check(r.dead && r.age >= 8 && r.age < 16 && r.comp === 'ext', who + ': герой-ребёнок умер в ' + r.age + ' — внешняя составляющая', r);
    check(!!r.cause && !/инфаркт|рак лёгких|за рулём|передозиров|алкогол/.test(r.cause), who + ': причина детская — «' + r.cause + '»', r.cause);
    check(/^Жизнь оборвалась слишком рано\./.test(r.last) && r.last.includes('Причина: ' + r.cause) && /^Жизнь оборвалась слишком рано\./.test(r.ending || '') && /Вещи остались семье\./.test(r.ending || '') && !/Имущество распределено/.test(r.ending || ''), who + ': «Последняя запись» — «Жизнь оборвалась слишком рано.» с причиной', [r.last, r.ending]);
    check(r.html && !r.renderErr, who + ': финальный экран с причиной', r.renderErr || '');
    check(r.finale && !r.finaleErr && !/долголет|прожили дольше/i.test(r.facts || ''), who + ': итоги 309 без ошибок и без долголетия', r.finaleErr || r.facts);
    check(r.cont && !r.newDead && (who === 'parent' ? r.newAge >= 18 : r.minor), who + ': «Продолжить за близкого» (' + r.pick + ') работает, возраст ' + r.newAge, r);
    check(r.guard === 'начало жизни' && r.ext === 0, who + ': у продолжения первые 12 месяцев внешней смерти нет', r);
    check(!errors.length, who + ': страница без ошибок', errors);
    await ctx.close();
  }
  // ---------- 3. Взрослая ранняя смерть: 19 и 45 ----------
  for (const age of [19, 45]) {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', age: '18', seed: 2581 + age });
    const r = await pg.evaluate(age => {
      const out = {};
      if (typeof extChance2581 !== 'function') return out;
      s.age = age - 1; s.health = 92; s.healthTrend258 = 92; s.illness = null; s.mort2581 = { t0: -1e9 };
      const keep = extChance2581; extChance2581 = () => .5;
      try { let n = 0; while (!s.dead && n++ < 12) __year(); } finally { extChance2581 = keep; }
      out.dead = s.dead; out.age = s.age; out.comp = s.mort2581?.comp; out.cause = s.deathCause2758;
      out.last = (s.log.find(e => e.title === 'Последняя запись') || {}).text || '';
      try { render(); out.html = document.querySelector('#app').innerHTML.includes('Причина: ' + (s.deathCause2758 || '').slice(0, 10)); } catch (e) { out.err = String(e); }
      return out;
    }, age);
    check(r.dead && r.comp === 'ext' && !!r.cause && r.last.includes('Причина: ' + r.cause) && r.html, 'ранняя смерть в ' + r.age + ': «' + r.cause + '» — в «Истории» и на экране', r);
    if (age < 30) check(!/инфаркт|инсульт|лейкоз|во дворе|выявили поздно/.test(r.cause || ''), 'в ' + r.age + ' — не болезнь старших и не детская причина', r.cause);
    check(!errors.length, 'страница без ошибок (' + age + ')', errors);
    await ctx.close();
  }
  // ---------- 4. Смерть от здоровья при обычном здоровье в 40 — не несчастный случай ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', age: '18', seed: 4581 });
    const r = await pg.evaluate(() => {
      if (typeof extChance2581 !== 'function') return {};
      s.age = 39; s.health = 95; s.healthTrend258 = 95; s.illness = null; s.mort2581 = { t0: -1e9 };
      const hb = mortality2581Base.deathChance258, ke = extChance2581; mortality2581Base.deathChance258 = () => 1; extChance2581 = () => 0;
      try { let n = 0; while (!s.dead && n++ < 6) { s.health = 95; s.healthTrend258 = 95; __year(); } } finally { mortality2581Base.deathChance258 = hb; extChance2581 = ke; }
      return { dead: s.dead, comp: s.mort2581?.comp, cause: s.deathCause2758, acc: typeof externalCause2758 === 'function' ? externalCause2758(s.age) : null };
    });
    check(r.dead && r.comp === 'health' && !!r.cause && r.cause !== r.acc && !/машин|авари|вод|падени/.test(r.cause), 'смерть от здоровья в 40 при обычном здоровье — «' + r.cause + '», а не «' + r.acc + '»', r);
    check(!errors.length, 'страница без ошибок (здоровье)', errors);
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
