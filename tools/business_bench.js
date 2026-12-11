// Стенд своего дела: открывает дела и прокручивает только их месячный расчёт на 5 лет.
// Без сервера:  node tools/business_bench.js [дел на сценарий и страну, по умолчанию 40]
// Если business263.js ещё не подключён в index.html, стенд подгружает его сам; BASE=1 — считать старую модель.
// 272: business272-data.js и business272.js стенд тоже подгружает сам (BASE=1 — без них, модель 263–266). Сценарии branch
// (владелец сам и два сотрудника, через год — вторая точка или её замена по виду: серия, команда, маршрут, линия) и two
// (два дела одного вида, в каждом владелец сам и сотрудник) показывают, как делятся люди; SCENARIOS=… — выбрать.
// Окна 272 в очереди стенд убирает после открытия и каждого месяца (иначе они глушат события 266 этого дела).
// 276: OVER=0.5 — владельцу каждый месяц не хватает этой доли часов дела (как при перегрузке недели, time276.js): смены
// владельца падают, но не ниже нижней границы bizFloor276; FLOOR=0 — без границы (как до решения владелицы).
// 275.28: TYPES=вид,вид — только эти виды; BYKIND=1 — строки по профилю 272 (театр, кинотеатр…), COUNTRIES=… — страны.
// 286: REP286=auto — репертуар театра меняется сам (как у управляющего, business286.js); без него — владелец его не трогает.
// 317: NO317=1 — без файлов труппы и программы кинотеатра (было); CIN317=auto — программа кинотеатра сама (как у управляющего).
// 294.3: NO2943=1 — прежние уровни стран (без fixes2943*.js).
// 330: NO330=1 — без файлов 330 (было). SEED=n — закреплённые случайные числа страницы (сравнение «до/после» без шума).
// 329: NO329=1 — без файлов 329 (было); BIZ329=auto — ценник, ассортимент и поводы по прогнозу; CFG329 — поправки чисел.
// 312: RESP=none — события 266 (конкурент, продажа помещения, уход сотрудника) без ответа: окно убирается, как «Ничего не
// делать» (последствие по умолчанию уже наступило), и следующие события приходят; RESP=answer — отвечает разумно (реклама,
// иначе ремонт; на удар 312 — ответ, если по карману; выкуп помещения, если хватает денег дела и двух лет средней зарплаты; прибавка сотруднику); без RESP —
// как до 312: окно висит в очереди и глушит следующие события 266 этого дела. BYCOUNTRY=1 — закрытие за 5 лет по странам
// (без COUNTRIES — все 25) рядом с целью 1 − S5 из biz312-data.js; NO312=1 — без файлов 312 (было).
// Сценарий manager перегрузка не трогает: в игре дело с управляющим часов владельца не берёт (bizFloor276 = 1), а первый
// год «сам + сотрудник» здесь — только проверка, по карману ли управляющий. С перегрузкой в этот год почти все дела
// отсеивались бы, и в строке остались бы одни закрытые в первый год (маржа без продаж). Пропущенные дела — по сценариям.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const N = +(process.argv[2] || 40);
const ALL25 = 'nl,rs,ru,us,br,jp,fr,es,de,uk,ca,kr,cn,mx,it,au,tr,za,th,no,in,id,eg,ma,pl';
const COUNTRIES = (process.env.COUNTRIES || (process.env.BYCOUNTRY ? ALL25 : 'nl,no,rs,br,in')).split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };

async function bench(browser, country) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  /* 330: SEED=n — Math.random страницы с закреплённым зерном: «до» и «после» на одних и тех же случайных числах */
  if (process.env.SEED) await require('./det27567.js').install(ctx, { seed: +process.env.SEED });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (process.env.NO312 && /^biz312/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } }); /* 312: было */
    if (process.env.NO317 && /^troupe317/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } }); /* 317: было */
    if (process.env.NO2943 && /^fixes2943/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } }); /* 294.3: прежние уровни стран */
    if (process.env.NO330 && /^biz330/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } }); /* 330: было */
    if (process.env.NO329 && /^biz329/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } }); /* 329: было */
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  if (process.env.SEED) await require('./det27567.js').beforeBirth(pg, { seed: +process.env.SEED });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  if (process.env.SEED) await require('./det27567.js').afterBirth(pg);
  if (!process.env.BASE && !(await pg.evaluate(() => typeof business263 !== 'undefined'))) await pg.addScriptTag({ path: path.join(ROOT, 'business263.js') });
  if (!process.env.BASE && !(await pg.evaluate(() => typeof businessSeason265 !== 'undefined'))) await pg.addScriptTag({ path: path.join(ROOT, 'business265.js') });
  if (!process.env.BASE && !(await pg.evaluate(() => typeof bzKind272 !== 'undefined')) && fs.existsSync(path.join(ROOT, 'business272.js')))
    for (const f of ['business272-data.js', 'business272.js']) await pg.addScriptTag({ path: path.join(ROOT, f) });
  if (process.env.SCENARIOS) await pg.evaluate(v => { window.BENCH_SCENARIOS = v.split(','); }, process.env.SCENARIOS);
  // 275.28: TYPES=culture253 — только эти виды; BYKIND=1 — строки по профилю 272 (театр и кинотеатр отдельно), а не по виду.
  if (process.env.TYPES) await pg.evaluate(v => { window.BENCH_TYPES = v.split(','); }, process.env.TYPES);
  if (process.env.BYKIND) await pg.evaluate(() => { window.BENCH_BYKIND = true; });
  // 286: театр — REP286=auto: репертуар меняется сам, как у управляющего (выдохшийся спектакль — на замену, если на счёте
  // хватает); без него владелец «сам» репертуар не трогает (спектакли стареют). Кинотеатр и другие виды это не меняет.
  if (process.env.REP286) await pg.evaluate(v => { window.BENCH_REP286 = v; }, process.env.REP286);
  // 317: CIN317=auto — программа кинотеатра сама, как у управляющего (ретроспектива в тихий месяц, спецпоказ раз в полгода).
  if (process.env.CIN317) await pg.evaluate(v => { window.BENCH_CIN317 = v; }, process.env.CIN317);
  // 329: BIZ329=auto — владелец думает: раз в полгода ценник и ассортимент, лучшие по прогнозу, поводы — если окупаются;
  // CFG329='{"cap":{"lodging":1.35}}' — поправки biz329Cfg для калибровки; NO329=1 — без файлов 329 (было).
  // 330: CFG330='{"reg":{"add":0,"addTheatre":0}}' — поправки biz330Cfg (без прибавки постоянных клиентов — те же числа, что без 330).
  if (process.env.CFG330) await pg.evaluate(v => { if (typeof biz330Cfg !== 'undefined') for (const [k, o] of Object.entries(JSON.parse(v))) biz330Cfg[k] = typeof o === 'object' && !Array.isArray(o) ? { ...biz330Cfg[k], ...o } : o; }, process.env.CFG330);
  if (process.env.BIZ329) await pg.evaluate(v => { window.BENCH_329 = v; }, process.env.BIZ329);
  if (process.env.CFG329) await pg.evaluate(v => { if (typeof biz329Cfg !== 'undefined') for (const [k, o] of Object.entries(JSON.parse(v))) biz329Cfg[k] = typeof o === 'object' && !Array.isArray(o) ? { ...biz329Cfg[k], ...o } : o; }, process.env.CFG329);
  // 312: CFG312='{"rate":0}' — поправки biz312Cfg для калибровки; K312='{"us":1.2}' — k страны.
  if (process.env.CFG312) await pg.evaluate(v => { if (typeof biz312Cfg !== 'undefined') Object.assign(biz312Cfg, JSON.parse(v)); }, process.env.CFG312);
  if (process.env.SHOCK312) await pg.evaluate(v => { if (typeof biz312Shocks !== 'undefined') for (const [k, o] of Object.entries(JSON.parse(v))) Object.assign(biz312Shocks[k], o); }, process.env.SHOCK312);
  if (process.env.K312) await pg.evaluate(v => { if (typeof biz312Country !== 'undefined') for (const [c, k] of Object.entries(JSON.parse(v))) if (biz312Country[c]) biz312Country[c].k = k; }, process.env.K312);
  if (process.env.NOBUY) await pg.evaluate(() => { window.BENCH_NOBUY = true; }); /* 312: RESP=answer без выкупа помещения */
  if (process.env.RESP) await pg.evaluate(v => { window.BENCH_RESP = v; }, process.env.RESP);
  if (process.env.OVER) await pg.evaluate(([v, f]) => { window.BENCH_OVER = +v; window.BENCH_FLOOR = f !== '0'; }, [process.env.OVER, process.env.FLOOR || '1']);
  const res = await pg.evaluate(N => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    s.age = 30; s.skill = 50; s.illness = null; s.pending = [];
    const W = c().wage / 12, out = [];
    // Управляющего зовут в устоявшееся дело: первый год владелец сам с сотрудником; если год принёс больше
    // годового оклада управляющего (1.3 средней в месяц), дальше — управляющий, иначе дело в этой строке не считается.
    const scenarios = { self: ['self', 0], selfStaff: ['self', 1], partial: ['partial', 1], manager: ['manager', 1], branch: ['self', 2, 'branch'], two: ['self', 1, 'two'] };
    // Сохранение и перерисовка на расчёт не влияют, а на каждом шаге съедают память страницы.
    const quiet = log, sv = save, rd = render; log = () => {}; save = () => {}; render = () => {};
    try {
      const types = (window.BENCH_TYPES || Object.keys(enterpriseTypes152));
      const specsOf = type => type.endsWith('253') ? businessCatalog253.filter(b => b.type === type && enterpriseAvailable253(b.id)).map(b => b.id) : Object.keys(enterpriseSpecialties153[type]).filter(k => k !== 'school196');
      const addStaff = (b, n, i) => { for (let k = 0; k < n; k++) {
          const p = { id: 'bench-' + i + '-' + k + '-' + Math.random(), name: 'Сотрудник', role: 'Знакомый', alive: true, age: 30, gender: 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } };
          s.people.push(p); b.staff155.push(p.id);
        } };
      // 272.1: окна 272 в очереди (кто будет работать, дело может закрыться, кто где работает) стенд не открывает —
      // а пока у дела есть окно в очереди, 266 не присылает своих событий. Убирать их после открытия и каждого месяца.
      // 275.28: и отчёт кинотеатра (cinemaReport269): пока он в очереди, business266 считает дело занятым, и кинотеатр
      // в стенде не получал ни конкурента, ни продажи помещения, ни ухода сотрудника.
      const drop272 = () => { s.pending = s.pending.filter(q => !['bzHire272', 'bzFinal272', 'bzModel272', 'cinemaReport269'].includes(q?.type)); };
      // 312: события 266 — без ответа (none) или с ответом (answer); личные деньги на выкуп — из дохода владельца.
      const W24 = W * 24;
      const spentOwn = { v: 0 };
      const answer266 = () => {
        if (!window.BENCH_RESP) return;
        const list = s.pending.filter(q => ['competitor266', 'landlord266', 'staffLeave266', 'shock312'].includes(q?.type));
        s.pending = s.pending.filter(q => !list.includes(q));
        if (window.BENCH_RESP !== 'answer') return;
        for (const q of list) {
          const keep = s.pending, sh = show; let opts = null;
          s.pending = [q];
          show = (t, x, o) => { opts = o || []; };
          try { if (q.type === 'shock312') shockMenu312(q); else businessEvent266(q); } finally { show = sh; }
          const b = ownedEnterprises168().find(b => b.id === q.businessId);
          const by = l => opts && opts.find(o => o.label === l && !o.disabled);
          let o = null;
          if (q.type === 'competitor266') o = by('Запустить рекламу') || by('Сделать ремонт') || by('Ничего не делать');
          if (q.type === 'landlord266') o = b && !window.BENCH_NOBUY && premisesPrice266(b) <= Math.max(0, b.cash) + W24 ? by('Выкупить помещение') : null; if (q.type === 'landlord266' && !o) o = by('Платить новую аренду');
          if (q.type === 'staffLeave266') o = by('Предложить прибавку') || by('Отпустить');
          if (q.type === 'shock312') o = (opts || []).find(o => !o.disabled && o.label !== 'Ничего не делать') || by('Ничего не делать');
          const before = s.cash;
          show = () => {};
          try { if (o) o.fn(); } finally { show = sh; }
          spentOwn.v += Math.max(0, before - s.cash);
          s.pending = keep;
        }
      };
      for (const [scName, [mode, staffN, extra]] of Object.entries(window.BENCH_SCENARIOS ? Object.fromEntries(Object.entries(scenarios).filter(([k]) => window.BENCH_SCENARIOS.includes(k))) : scenarios)) for (const type of types) for (let i = 0; i < N; i++) {
        const specs = specsOf(type);
        if (!specs.length) break;
        const spec = specs[i % specs.length];
        s.enterprise152 = null; s.otherEnterprises168 = []; s.cash = 1e9;
        if (!startEnterprise152(type, 'Стенд ' + i, spec)) { out.push({ scName, type, failed: true }); continue; }
        const b = s.enterprise152;
        let startCash = b.cash; spentOwn.v = 0;
        if (typeof business263 !== 'undefined') b.mode263 = mode === 'manager' ? 'self' : mode;
        b.staff155 = [];
        addStaff(b, staffN, i);
        drop272();
        // two: второе дело того же вида рядом, тоже «сам» и с сотрудником; деньги владельца — по обоим.
        const all = [b];
        if (extra === 'two') {
          if (!startEnterprise152(type, 'Стенд ' + i + 'Б', spec, true)) { out.push({ scName, type, failed: true }); continue; }
          const b2 = s.enterprise152; b2.mode263 = mode; b2.staff155 = []; addStaff(b2, staffN, i + 'b'); startCash += b2.cash; all.push(b2);
          drop272();
        }
        const reps = []; // 286: [месяц, h.rep286] первого дела — история дела хранит только 36 месяцев
        let drawn = 0, months = 0, firstYear = 0, closedAt = null, sales = 0, profit = 0, skip = false;
        for (let m = 0; m < 60; m++) {
          s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12;
          if (m === 12 && mode === 'manager' && typeof business263 !== 'undefined') { if (firstYear >= W * 1.3 * 12) b.mode263 = 'manager'; else { skip = true; break; } }
          if (m === 12 && extra === 'branch' && b.status === 'active') {
            // Вторая точка (или замена по виду) — на деньги владельца, они вычитаются из его дохода.
            selectEnterprise168(b.id);
            const unit = typeof bzProfile272 === 'function' && bzProfile272(b).expand.mode === 'unit';
            const price = unit ? bzUnitQuote272(b) : branchQuote159(b, 'standard');
            b.cash += price; startCash += price;
            if (!(unit ? bzBuyUnit272(b.id) : buyBranch159(b.id, 'standard'))) { b.cash -= price; startCash -= price; }
          }
          let any = false;
          for (const x of all) {
            if (x.status !== 'active') continue;
            // 276: перегрузка недели — доля часов дела, которой владельцу не хватило (с границей или без неё).
            if (window.BENCH_OVER > 0 && scName !== 'manager' && typeof timeState276 === 'function') {
              const fl = window.BENCH_FLOOR ? bizFloor276(x) : 0;
              timeState276().month = { tick: s.clock.ticks, f: { business: window.BENCH_OVER }, fb: { [x.id]: Math.min(window.BENCH_OVER, 1 - fl) } };
            }
            enterpriseLocationMonth168(x);
            const h = x.history.at(-1);
            if (x === b && h && h.tick === s.clock.ticks && Number.isFinite(h.rep286)) reps.push([m, h.rep286]);
            if (h && h.tick === s.clock.ticks) { any = true; const p = h.sales - h.costs; if (m < 12) firstYear += p; if (m >= 12) { sales += h.sales; profit += p; } }
          }
          drop272(); answer266();
          if (any) months++;
          if (all.some(x => x.status !== 'active')) { closedAt = m; if (all.every(x => x.status !== 'active')) break; }
          if (m % 3 === 2) for (const x of all) if (x.status === 'active') { selectEnterprise168(x.id); const before = s.cash; drawEnterprise152(x.id); drawn += s.cash - before; }
        }
        startCash += spentOwn.v;
        const owner = (drawn + all.reduce((n, x) => n + (x.status === 'active' ? x.cash : 0), 0) - startCash) / Math.max(1, months / 12) / (W * 12);
        if (skip) { s.people = s.people.filter(p => !String(p.id).startsWith('bench-')); out.push({ scName, type, failed: true, skipped: true }); continue; }
        // 286: средний множитель репертуара театра за месяцы, которые дело проработало (h.rep286).
        const avg = a => a.length ? a.reduce((n, x) => n + x, 0) / a.length : null;
        out.push({ scName, type: window.BENCH_BYKIND && typeof bzKind272 === 'function' ? bzKind272(b) : type, firstYearLoss: firstYear < 0, closedAt, margin: sales ? profit / sales : null, owner, fit: b.fit263 ?? null, rep: avg(reps.map(r => r[1])), rep1: avg(reps.filter(r => r[0] < 12).map(r => r[1])), rep2: avg(reps.filter(r => r[0] >= 12).map(r => r[1])) });
        s.people = s.people.filter(p => !String(p.id).startsWith('bench-'));
      }
    } finally { log = quiet; save = sv; render = rd; }
    return out;
  }, N);
  await ctx.close();
  return { country, res, errors };
}

const q = (a, p) => { const x = a.filter(v => v != null).sort((m, n) => m - n); return x.length ? x[Math.floor((x.length - 1) * p)] : NaN; };
// 276: маржа — только по делам, у которых были продажи после первого года; нет таких — «—», а не NaN.
const pctQ = m => Number.isFinite(q(m, .5)) ? `${(100 * q(m, .5)).toFixed(0).padStart(4)}% (${(100 * q(m, .25)).toFixed(0)}…${(100 * q(m, .75)).toFixed(0)}%)` : '   — (нет продаж после 1-го года)';
(async () => {
  const browser = await chromium.launch();
  const all = [];
  for (const c of COUNTRIES) { const r = await bench(browser, c); if (r.errors.length) console.log(c, 'ошибки страницы:', r.errors.slice(0, 3)); all.push(...r.res.map(x => ({ ...x, country: c }))); }
  await browser.close();
  console.log(process.env.BASE ? 'Модель 263–266 (без 272)' : 'Модель 272', '·', COUNTRIES.join(' '), '·', N, 'дел на сценарий, тип и страну' + (process.env.REP286 ? ' · репертуар театра: ' + process.env.REP286 : '') + (process.env.OVER ? ' · перегрузка: владельцу не хватает ' + Math.round(100 * process.env.OVER) + '% часов дела' + (process.env.FLOOR === '0' ? ', без нижней границы' : ', с нижней границей') : ''));
  console.log('сценарий   тип       убыток 1-й год  закрыто за 5 лет  маржа медиана (25–75%)   владелец, средних зарплат в год: медиана (25–75%)');
  for (const sc of ['self', 'selfStaff', 'partial', 'manager', 'branch', 'two']) for (const type of [...new Set(all.map(x => x.type))].concat('all')) {
    const g = all.filter(x => x.scName === sc && (type === 'all' || x.type === type) && !x.failed);
    if (!g.length) continue;
    const pct = f => (100 * g.filter(f).length / g.length).toFixed(0).padStart(3) + '%';
    const m = g.map(x => x.margin), o = g.map(x => x.owner);
    console.log(`${sc.padEnd(10)} ${type.padEnd(9)} ${pct(x => x.firstYearLoss).padStart(14)} ${pct(x => x.closedAt != null).padStart(17)}   ${pctQ(m)}`.padEnd(70) + `${q(o, .5).toFixed(2)} (${q(o, .25).toFixed(2)}…${q(o, .75).toFixed(2)})`);
  }
  // 286: средний множитель репертуара театра (R) и среднее владельца — для калибровки rep286.K.
  const mean = a => { a = a.filter(x => x != null); return a.length ? (a.reduce((n, x) => n + x, 0) / a.length).toFixed(3) : '—'; };
  for (const sc of ['self', 'selfStaff', 'partial', 'manager', 'branch', 'two']) {
    const g = all.filter(x => x.scName === sc && !x.failed && x.rep != null), o = all.filter(x => x.scName === sc && !x.failed && x.type === 'theatre').map(x => x.owner);
    if (o.length) console.log(`театр ${sc.padEnd(10)} владелец, среднее ${(o.reduce((n, x) => n + x, 0) / o.length).toFixed(2)}` + (g.length ? ` · множитель репертуара R, среднее ${(g.reduce((n, x) => n + x.rep, 0) / g.length).toFixed(3)} (1-й год ${mean(g.map(x => x.rep1))}, дальше ${mean(g.map(x => x.rep2))})` : ''));
  }
  // 312: BYCOUNTRY=1 — закрытие за 5 лет по странам: сценарии self и selfStaff вместе, цель — 1 − S5 (biz312-data.js).
  if (process.env.BYCOUNTRY) {
    let tgt = {};
    try { const src = fs.readFileSync(path.join(ROOT, 'biz312-data.js'), 'utf8'); const f = new Function(src + ';return typeof biz312Country!=="undefined"?biz312Country:{};'); tgt = f(); } catch (e) {}
    const sc = ['self', 'selfStaff'];
    console.log('\nпо странам (' + sc.join('+') + ', ответы: ' + (process.env.RESP || 'как до 312') + (process.env.NO312 ? ', без 312' : '') + ')');
    console.log('страна  закрыто за 5 лет   цель 1−S5   за 1 год  за 3 года');
    const rows = [];
    for (const c of COUNTRIES) {
      const g = all.filter(x => x.country === c && sc.includes(x.scName) && !x.failed); if (!g.length) continue;
      const p = f => 100 * g.filter(f).length / g.length, T = tgt[c];
      rows.push([p(x => x.closedAt != null), T ? 100 * (1 - T.s5) : null]);
      console.log(`${c.padEnd(6)} ${p(x => x.closedAt != null).toFixed(0).padStart(10)}%   ${T ? (100 * (1 - T.s5)).toFixed(0).padStart(9) + '%' : '        —'} ${p(x => x.closedAt != null && x.closedAt < 12).toFixed(0).padStart(8)}% ${p(x => x.closedAt != null && x.closedAt < 36).toFixed(0).padStart(9)}%` + (T ? `   (цель ${(100 * (1 - T.s1)).toFixed(0)}% / ${(100 * (1 - T.s3)).toFixed(0)}%)` : ''));
    }
    const avg = i => { const a = rows.map(r => r[i]).filter(v => v != null); return a.length ? (a.reduce((n, v) => n + v, 0) / a.length).toFixed(0) + '%' : '—'; };
    console.log(`среднее ${avg(0).padStart(9)}    ${avg(1).padStart(9)}`);
    console.log('по видам (все страны):');
    for (const type of [...new Set(all.map(x => x.type))]) { const g = all.filter(x => x.type === type && sc.includes(x.scName) && !x.failed); if (g.length) console.log(`  ${type.padEnd(12)} ${(100 * g.filter(x => x.closedAt != null).length / g.length).toFixed(0).padStart(4)}%`); }
  }
  const failed = all.filter(x => x.failed && !x.skipped).length;
  // 276: пропущенные — по каждому сценарию (сейчас пропускает только manager: управляющий не по карману после первого года).
  for (const sc of [...new Set(all.filter(x => x.skipped).map(x => x.scName))]) console.log(sc === 'manager' ? 'управляющий не по карману после первого года (не считаются):' : sc + ': пропущено (не считаются):', all.filter(x => x.scName === sc && x.skipped).length, 'из', all.filter(x => x.scName === sc).length);
  if (process.env.OVER) console.log('перегрузка: в сценарии manager не применяется (в игре дело с управляющим часов владельца не берёт)');
  if (failed) console.log('не открылись:', failed);
  if (process.env.DEBUG) for (const x of all.filter(x => x.closedAt != null)) console.log('закрылось:', x.country, x.scName, x.type, 'месяц', x.closedAt, x.firstYearLoss ? '(убыток в 1-й год)' : '');
})();
