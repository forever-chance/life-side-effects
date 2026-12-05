// Проверки сборки 312 «Своё дело: закрытия как в жизни и их след» (biz312-data.js, biz312.js; строки в
// director277-data.js). Игра раздаётся с диска, сервер не нужен:  node tools/verify312_biz.js
//   BASE=1 — index.html без biz312*.js (проверки 312 падают: видно, что они ловят старое поведение);
//   INF=off — без индекса цен 294.
// Что проверяется:
// • данные: 25 стран, s1 > s3 > s5, уверенность В/С/Н; множитель ln(s5)/ln(0,73): kr ≈ 3,5, cn и za ≈ 4,4, us ≈ 2,3,
//   nl ≈ 1,6, jp ≈ 1,1; k страны — число; порядок подключения, офлайн-список, кэш;
// • месяц дела: шансы событий 266 × сила страны (только на время месяца — fate277b после месяца прежний); недобор спроса
//   первого года (модификатор ramp312) снимается после месяца;
// • удар: последствие сразу (модификатор, у аварии — счёт ремонта в этом месяце), окно — ответ и «Ничего не делать»;
//   ответ смягчает модификатор и списывает цену; причина «Главное — удар» в «Дело может закрыться»; выбор удара и
//   месяц дела без ударов не тратят случайные числа игры (только прежние броски 263–266);
// • закрытие по сроку предупреждения: долг — счёт bill32 'business312' с рассрочкой (в «Долгах»), запись «Своё дело
//   закрыто» с причиной и долгом, запись в истории работ closedBiz («Закрытое дело · N мес.»), перерыв 299 — от закрытия,
//   настроение −4, −3, −3 за три месяца; прогноз на полгода = факт;
// • закрыть самому с долгом — долг тоже ваш, текст «Закрыть дело?» без «долг закроется вместе с делом»; продажа —
//   без долга и без настроения; пособие 283: закрытое дело не причина ухода; итоги 309 — не место работы;
// • отрисовка ничего не пишет; 24 месяца дела без NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const ALL = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message) }; } };

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await det.install(ctx, { seed: 312 });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="biz312(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function life(pg, country) {
  await pg.evaluate(c => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, country);
  await det.beforeBirth(pg, { seed: 312 });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30; s.mood = 70;
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.T = {
      open: (type = 'services') => {
        s.cash = Math.max(s.cash, 1e7);
        const spec = Object.keys(enterpriseSpecialties153[type] || {}).find(k => k !== 'school196') || null;
        if (!startEnterprise152(type, 'Проверка', spec, ownedEnterprises168().length > 0)) return null;
        const b = s.enterprise152; b.mode263 = 'self'; b.staff155 = []; b.fit263 = 1;
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263', 'bzModel272'].includes(q.type));
        return b;
      },
      month: (b, n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; enterpriseLocationMonth168(b); } },
      buttons: () => [...document.querySelectorAll('#modal button')].map(x => x.childNodes[0]?.textContent?.trim() || x.textContent.trim()),
      text: () => document.querySelector('#modal')?.innerText || '',
      close: () => { if ($('#modal').open) closeModal(); },
      calm: rand => () => .1 + .89 * rand(),
      month2: () => { T.close(); advanceMonth(); s.pending = []; T.close(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; T.close(); } }
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без biz312*.js' : 'код: biz312*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const errorsAll = [];
  // ---------- 0. порядок, офлайн, данные ----------
  {
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('biz312-data.js'), f = order.indexOf('biz312.js'), k = order.indexOf('forks306.js'), fin = order.indexOf('finale309.js');
    check('biz312-data.js, biz312.js — после finale309.js, перед forks306.js', d > fin && fin > 0 && f === d + 1 && k > f && order.slice(f + 1, k).length === 0, JSON.stringify(order.slice(d - 2, d + 4)));
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
    check('офлайн: оба файла в offline-assets.json (одна строка)', off.includes('biz312.js') && off.includes('biz312-data.js') && !raw.includes('\n'));
    check('кэш офлайн-версии поднят (312 и выше)', /life-offline-(31[2-9]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')));
    check('без lookbehind', !/\(\?<[=!]/.test(fs.readFileSync(path.join(ROOT, 'biz312.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'biz312-data.js'), 'utf8')));
    const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check('director277-data.js: окно shock312 — ответ, последствие уже наступило (heavyNow277), запись «Удар по делу»', /shock312:'answer'/.test(dir) && /heavyNow277=new Set\(\[[^\]]*'shock312'/.test(dir) && /'Удар по делу'/.test(dir));
  }
  const { pg, ctx, errors } = await open(browser);
  await life(pg, 'us');
  const D = await ev(pg, all => {
    if (typeof biz312Country === 'undefined') return { none: true };
    const rows = all.map(c => [c, biz312Country[c]]);
    return {
      missing: rows.filter(([, r]) => !r).map(([c]) => c),
      bad: rows.filter(([, r]) => r && !(r.s1 > r.s3 && r.s3 > r.s5 && r.s5 > 0 && r.s1 < 1 && /^[ВСН]$/.test(r.c) && (r.k == null || Number.isFinite(r.k)))).map(([c]) => c),
      m: Object.fromEntries(['kr', 'cn', 'za', 'us', 'nl', 'jp'].map(c => [c, +bizMult312(c).toFixed(2)]))
    };
  }, ALL);
  check('данные: все 25 стран, s1 > s3 > s5, уверенность В/С/Н', !D.none && !D.missing.length && !D.bad.length, D);
  check('множитель страны ln(s5)/ln(0,73): kr ≈ 3,5, cn/za ≈ 4,4, us ≈ 2,3, nl ≈ 1,6, jp ≈ 1,1', !D.none && Math.abs(D.m.kr - 3.52) < .1 && Math.abs(D.m.cn - 4.4) < .1 && Math.abs(D.m.za - 4.4) < .1 && Math.abs(D.m.us - 2.26) < .1 && Math.abs(D.m.nl - 1.63) < .1 && Math.abs(D.m.jp - 1.13) < .1, D.m);

  // ---------- 1. месяц дела: сила страны и ramp ----------
  const M = await ev(pg, () => {
    if (typeof hazard312 !== 'function') return { none: true };
    const b = T.open(); if (!b) return { fail: 'не открылось' };
    b.cash = 1e6;
    const f0 = fate277b;
    let ramp = null, fIn = null;
    const base = businessModifier254;
    // Внутри месяца дела: модификатор ramp312 и fate277b (им 266 множит шансы конкурента, продажи помещения, ухода).
    businessModifier254 = function (bb, key) { if (bb === b && key === 'demand') { ramp = (bb.cases254?.modifiers || []).find(m => m.case === 'ramp312')?.demand ?? null; fIn = fate277b(); } return base.apply(this, arguments); };
    T.month(b, 1);
    const r1 = ramp, left1 = (b.cases254?.modifiers || []).some(m => m.case === 'ramp312');
    b.opened159 = s.clock.ticks - 20; ramp = null;
    T.month(b, 1);
    const r20 = ramp;
    businessModifier254 = base;
    return { r1, r20, left1, fIn, H: hazard312(s.country), fateSame: fate277b === f0, f: fate277b() };
  });
  check('первый год: недобор спроса страны (ramp312 < 1) только на время месяца, после года — нет', !M.none && M.r1 > 0 && M.r1 < 1 && !M.left1 && M.r20 === null, M);
  check('шансы событий 266 × сила страны: внутри месяца дела fate277b = судьба × H', !M.none && Math.abs(M.fIn - M.f * M.H) < 1e-9 && M.H !== 1, M);
  check('после месяца fate277b прежний', !M.none && M.fateSame, M);

  // ---------- 2. удар ----------
  const S = await ev(pg, () => {
    if (typeof startShock312 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = [];
    const b = T.open(); b.cash = 1e6; T.month(b, 14); s.pending = [];
    const out = {};
    // Ни одного удара — случайные числа месяца те же, что без 312 (выбор удара — h2752).
    const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
    try { for (let i = 0; i < 6; i++) shockMonth312(b); } finally { Math.random = orig; }
    out.rnd = n;
    T.month(b, 1);
    const x = startShock312(b, 'street');
    out.mod = (b.cases254.modifiers || []).find(m => m.case === 'shock312' && m.id === x.id)?.demand;
    out.pend = s.pending.at(-1)?.type;
    s.pending = [s.pending.at(-1)];
    resolvePending();
    out.title = document.querySelector('#modal h2,#modal h3,#modal .title')?.textContent || '';
    out.buttons = T.buttons();
    out.text = T.text();
    const cash0 = b.cash, cost = answerCost312(b, x);
    const btn = [...document.querySelectorAll('#modal button')].find(e => /Вывеска и реклама/.test(e.textContent));
    btn?.click();
    out.after = (b.cases254.modifiers || []).find(m => m.case === 'shock312' && m.id === x.id)?.demand;
    out.paid = Math.round(cash0 - b.cash); out.cost = Math.round(cost);
    out.ans = x.ans; out.open = $('#modal').open; out.pend2 = s.pending.length;
    out.log = s.log.slice(0, 3).map(e => e.title + ' · ' + e.text);
    T.close();
    // Причина: «Главное — удар» в «Дело может закрыться».
    const x2 = startShock312(b, 'district'); s.pending = [];
    x2.demand = .5; for (const m of b.cases254.modifiers) if (m.id === x2.id) m.demand = .5;
    b.final272 = { at: s.clock.ticks, until: s.clock.ticks + 3 };
    out.cause = cause312(b)?.kind;
    out.reason = bzReason272(b);
    bzWarnMenu272(b);
    out.warn = T.text();
    T.close();
    delete b.final272;
    // Авария: ремонт — в расходах этого месяца.
    delete b.shock312; s.pending = [];
    const h = b.history.at(-1), c0 = h.costs;
    const x3 = startShock312(b, 'damage'); s.pending = [];
    out.damage = { cost: x3.cost, hist: h.costs - c0, closed: (b.cases254.modifiers || []).find(m => m.id === x3.id)?.demand };
    return out;
  });
  check('удар: месяц без удара не тратит случайные числа (h2752)', !S.none && S.rnd === 0, S.rnd);
  check('удар: последствие сразу — модификатор спроса < 1, окно в очереди', !S.none && S.mod > 0 && S.mod < 1 && S.pend === 'shock312', S);
  check('окно удара: ответ и «Ничего не делать»', !S.none && S.buttons.some(b => /Вывеска и реклама за углом/.test(b)) && S.buttons.includes('Ничего не делать'), S.buttons);
  check('ответ смягчает удар и списывает цену', !S.none && S.after > S.mod && S.paid === S.cost && S.cost > 0 && S.ans === 'yes', S);
  check('ответ — запись «Удар по делу», окно закрыто', !S.none && /^Удар по делу · Проверка · улицу у входа перекопали:/.test(S.log[0] || '') && !S.pend2, S.log);
  check('причина: «Главное — удар» в «Дело может закрыться»', !S.none && S.cause === 'shock' && /Главное — удар: вокруг стало меньше людей/.test(S.reason) && /Главное — удар/.test(S.warn), S.reason);
  check('авария: ремонт — в расходах этого месяца, потом закрытые месяцы', !S.none && S.damage.cost > 0 && S.damage.hist === S.damage.cost && S.damage.closed < .5, S.damage);

  // ---------- 3. закрытие по сроку: долг, причина, история работ, перерыв, настроение, прогноз ----------
  const C = await ev(pg, () => {
    if (typeof debt312 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = []; s.debts = []; s.job = null;
    const x = path16(); x.experience.employment.push({ title: 'Продавец', end: s.clock.ticks - 1, reason: 'quit' });
    s.clock.ticks += 40;
    const b = T.open(); T.month(b, 18); s.pending = [];
    const months = s.clock.ticks + 1 - b.opened159;
    const gapBefore = gapMonths299();
    s.cash = 5e4 / fxRate86(s.country) * fxRate86('us'); s.mood = 70;
    b.cash = -12345; b.final272 = { at: s.clock.ticks - 3, until: s.clock.ticks + 1 };
    const m0 = s.mood;
    T.month(b, 1);
    const out = { status: b.status, mood1: m0 - s.mood, gapBefore, months };
    const d = s.debts.find(d => d.billKind32 === 'business312');
    out.debt = d && { bal: d.balance, monthly: Math.round(d.repayment35.monthly), plan: d.repayment35.status, next: d.repayment35.next - s.clock.ticks, name: debtName27514(d) };
    out.list = debts27514().map(q => q.name);
    out.rec = s.log.find(e => e.title === 'Своё дело закрыто')?.text || '';
    const e = x.experience.employment.at(-1);
    out.emp = e && { type: e.type, title: e.title, m: e.months299, end: e.end - s.clock.ticks };
    out.gap = gapMonths299();
    out.loss = lossReason283(s.clock.ticks - 60);
    out.fin = typeof companyEvents309 !== 'undefined' && companyEvents309.has('closedBiz');
    // Прогноз на полгода = факт (график рассрочки 35).
    s.pending = []; s.clock.running = false;
    const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
    let F; try { F = forecast27514(6); monthlyBudget(); } finally { Math.random = orig; }
    out.rnd = n;
    const fact = [], moods = [];
    const rand = Math.random; Math.random = T.calm(rand);
    try { for (let k = 0; k < 6; k++) { const mm = s.mood; T.month2(); fact.push(s.cash); moods.push(s.biz312?.mood?.[0]?.left?.length ?? 0); } } finally { Math.random = rand; }
    out.diffs = F.map((f, i) => Math.round(f.cash - fact[i]));
    out.moodLeft = moods;
    out.bal6 = Math.round(d?.balance || 0);
    return out;
  });
  check('закрытие по сроку: дело закрыто, долг — ваш счёт с рассрочкой', !C.none && C.status === 'closed' && C.debt && C.debt.bal === 12345 && C.debt.plan === 'active' && C.debt.next === 1 && C.debt.monthly === Math.round(12345 / 24), C);
  check('долг виден в «Долгах»: «Долг закрытого дела · Проверка»', !C.none && C.list.includes('Долг закрытого дела · Проверка'), C.list);
  check('запись «Своё дело закрыто»: причина и долг', !C.none && /Главное — /.test(C.rec) && /Долг остаётся за вами/.test(C.rec), C.rec);
  check('история работ: closedBiz «Закрытое дело · N мес.»', !C.none && C.emp && C.emp.type === 'closedBiz' && C.emp.title === 'Закрытое дело · ' + C.months + ' мес.' && C.emp.m === C.months && C.emp.end === 0, C);
  check('поиск 299: перерыв от закрытия, а не от прошлой работы', !C.none && C.gapBefore === 0 && C.gap === 0, C);
  check('настроение: −4 в месяц закрытия, потом −3, −3', !C.none && C.mood1 === 4 && C.moodLeft[0] === 1 && C.moodLeft[1] === 0, C);
  check('пособие 283: закрытое дело — не причина ухода (последняя запись — прежняя работа)', !C.none && C.loss === 'quit', C.loss);
  check('итоги 309: закрытое дело не считается местом работы', !C.none && C.fin, C.fin);
  check('прогноз на полгода = факт после закрытия (разница ' + (C.diffs || []).join(', ') + ')', !C.none && C.diffs.every(d => Math.abs(d) <= 2), C);
  check('прогноз не тратит случайные числа', !C.none && C.rnd === 0, C.rnd);
  check('рассрочка идёт: за 6 месяцев остаток меньше на 6 платежей', !C.none && Math.abs(C.bal6 - (12345 - 6 * 12345 / 24)) <= 1, C.bal6);

  // ---------- 4. закрыть самому, продать ----------
  const V = await ev(pg, () => {
    if (typeof debt312 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = []; s.debts = [];
    const b = T.open(); T.month(b, 6); s.pending = [];
    b.cash = -5000; b.loss272 = { at: s.clock.ticks };
    bzWarnMenu272(b);
    [...document.querySelectorAll('#modal button')].find(e => /Закрыть дело самому/.test(e.textContent))?.click();
    const confirm = T.text();
    const mood0 = s.mood;
    [...document.querySelectorAll('#modal button')].find(e => /^Закрыть/.test(e.textContent.trim()))?.click();
    T.close();
    const out = { confirm, status: b.status, debt: s.debts.find(d => d.billKind32 === 'business312')?.balance, how: b.close312?.how, mood: mood0 - s.mood, rec: s.log.find(e => e.title === 'Своё дело закрыто')?.text || '' };
    s.enterprise152 = null; s.otherEnterprises168 = []; s.debts = [];
    const b2 = T.open(); T.month(b2, 6); s.pending = [];
    b2.cash = -100;
    const m2 = s.mood;
    bzSell272(b2.id);
    out.sold = { status: b2.status, debt: s.debts.filter(d => d.billKind32 === 'business312').length, how: b2.close312?.how, mood: m2 - s.mood };
    return out;
  });
  check('«Закрыть дело?»: долг не закрывается вместе с делом', !V.none && !/долг закроется вместе с делом/.test(V.confirm) && /долг останется за вами/.test(V.confirm), V.confirm);
  check('закрыть самому в минусе: долг — ваш счёт, настроение −4, след self', !V.none && V.status === 'closed' && V.debt === 5000 && V.how === 'self' && V.mood === 4 && /Долг остаётся за вами/.test(V.rec), V);
  check('продажа: без долга и без настроения, след sold', !V.none && V.sold.status === 'closed' && V.sold.debt === 0 && V.sold.how === 'sold' && V.sold.mood === 0, V.sold);

  // ---------- 5. отрисовка не пишет, 24 месяца без NaN ----------
  const R = await ev(pg, () => {
    if (typeof startShock312 !== 'function') return { none: true };
    s.enterprise152 = null; s.otherEnterprises168 = []; s.debts = [];
    const b = T.open(); T.month(b, 3); s.pending = [];
    startShock312(b, 'prices'); s.pending = [];
    b.final272 = { at: s.clock.ticks, until: s.clock.ticks + 3 };
    T.close(); render();
    const a = JSON.stringify(s); render(); enterpriseMenu152(); T.close(); render(); const z = JSON.stringify(s);
    delete b.final272;
    let nan = false;
    for (let i = 0; i < 24; i++) { T.month(b, 1); s.pending = []; if (!Number.isFinite(b.cash) || !Number.isFinite(s.cash)) nan = true; if (b.status !== 'active') break; }
    return { same: a === z, nan };
  });
  check('отрисовка и карточка дела ничего не пишут', !R.none && R.same, R);
  check('24 месяца дела с ударами — без NaN', !R.none && !R.nan, R);

  errorsAll.push(...errors);
  await ctx.close();
  await browser.close();
  const errs = [...new Set(errorsAll)].filter(e => !/favicon/.test(e));
  check('без ошибок страницы', !errs.length, errs.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
