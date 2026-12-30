// Проверки сборки 286 «Репертуар театра» (business286.js, business286-data.js; строки в director277-data.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify286_theatre.js
//   BASE=1 — без business286-data.js и business286.js (видно, что проверки ловят старое поведение: репертуара нет).
// Что проверяется:
// • данные: у каждой взрослой пьесы catalog245 есть строка playMeta286 (жанр, известность, классика), сказки студии и
//   «Питер Пэн» — детские;
// • во всех 25 странах театр открывается со стартовым репертуаром 2–3 пьес (премьера в месяц открытия, без списаний),
//   выбор пьесы — 8–10 вариантов без повторов, у детских и по жанрам тоже есть; цена постановки конечна и > 0;
// • кинотеатр не тронут: репертуара 286 нет, модификатора спроса театра нет;
// • месяц: множитель спроса лежит в b.cases254.modifiers только на время месяца, h.rep286 = repMult286;
// • постановка: со счёта дела списывается ровно cost286, расход ложится в историю ближайшего месяца (costs, paid,
//   stage286); через prep мес. — одна запись «Премьера спектакля · «…»» (класс «ответ»), снятие — без записи;
// • сами: выдохшийся спектакль — пункт «Ожидают ответа» rep286, открывает «Репертуар», «×» прячет;
// • управляющий: заменяет выдохшийся спектакль сам, без окна, пункта и записи; строка карточки «репертуар — …»;
// • окна-карточки 273: «Репертуар» (главная «Поставить спектакль», «Снять «…»»), выбор пьесы (фильтры), карточка пьесы;
//   карточка дела — кнопка «Репертуар» и строка афиши; без undefined/NaN;
// • старое сохранение: театр без репертуара получает 2–3 пьесы по зерну без списаний и без Math.random; после
//   обновления страницы репертуар на месте, 24 месяца игры (advanceMonth) без NaN;
// • подключение по порядку, офлайн-кэш.
// По проверке 286: постановка не крутится в прогнозе 272 (прибыльный театр после постановки — не 'final'); управляющий
// без трёх месяцев истории не ставит; классика и сказки не выдыхаются; в выборе пьесы серая только по местам и повтору,
// «Вложить деньги в дело» вносит ровно недостающее и возвращает в карточку пьесы; «×» — тема театра; пункт — перед
// мыслями 277.1; пьесы своей страны в выборе; «Отменить постановку» — через подтверждение; хук стенда — только под
// автоматизацией.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const ALL = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны; 362: у kz театр — с Д3 */;
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message) }; } };

async function open(browser, ctx = null) {
  if (!ctx) { ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; }); /* 275.75: зерно жизни не от часов машины */ }
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="business2861?(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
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
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30;
    window.T = {
      spec: (kind, cc = s.country) => { const keep = s.country; s.country = cc; const e = enterpriseEntries253('culture253').find(([k]) => bzKind272({ type: 'culture253', specialty: k }) === kind); s.country = keep; return e?.[0]; },
      open: (kind, mode = 'self', staff = 1) => {
        s.cash = Math.max(s.cash, 1e9);
        if (!startEnterprise152('culture253', 'Проверка', T.spec(kind), ownedEnterprises168().length > 0)) return null;
        const b = s.enterprise152; b.mode263 = mode; b.staff155 = []; b.cash = Math.max(b.cash, 1e6); b.fit263 = 1;
        for (let k = 0; k < staff; k++) {
          const p = { id: 'v286-' + b.id + '-' + k, name: 'Анна Ли', role: 'Знакомый', alive: true, age: 30, gender: 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } };
          s.people.push(p); b.staff155.push(p.id);
        }
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263'].includes(q.type));
        return b;
      },
      month: (b, n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; enterpriseLocationMonth168(b); s.pending = []; } },
      buttons: () => [...document.querySelectorAll('#modal button')].map(x => x.childNodes[0]?.textContent?.trim() || x.textContent.trim()),
      main: () => [...document.querySelectorAll('#modal .main273 button')].map(x => x.childNodes[0]?.textContent?.trim() || x.textContent.trim()),
      text: () => document.querySelector('#modal')?.innerText || '',
      clean: () => { if ($('#modal').open) closeModal(); s.pending = []; },
    };
  });
}

(async () => {
  console.log(BASE ? 'BASE: без business286-data.js и business286.js' : 'код: business286-data.js + business286.js');
  const browser = await chromium.launch();

  // ---------- 1. Данные и 25 стран ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ru');
    const r = await ev(pg, ALL => {
      const out = { per: {} };
      const adult = catalog245.plays.filter(p => p.minAge > 7);
      out.noMeta = adult.filter(p => !/^[tdc][123][cm]$/.test(playMeta286[p.id] || '')).map(p => p.id);
      out.extraMeta = Object.keys(playMeta286).filter(id => !catalog245.plays.some(p => p.id === id));
      out.kids = plays286().filter(p => p.kids).map(p => p.id);
      const keep = s.country, city = s.city;
      for (const cc of ALL) {
        s.country = cc;
        const row = {};
        const spec = T.spec('theatre', cc);
        if (!spec) { row.fail = true; out.per[cc] = row; continue; }
        // Театр страны без открытия (открыть дело можно только там, где живёте; открытие — в частях 2–4).
        const b = { id: 'v286-' + cc, title: 'Проверка', type: 'culture253', specialty: spec, country: cc, city: countries[cc].city, status: 'active', space157: 'standard', opened159: s.clock.ticks, cash: 1e6, history: [], staff155: [] };
        const st = rep286State(b);
        row.n = st?.shows.length; row.prem = st?.shows.every(x => x.prem === s.clock.ticks && x.cost === 0 && x.by === 'start');
        row.slots = slots286(b);
        const list = pickList286(b, st), kids = pickList286(b, st, { genre: 'all', aud: 'kids' }), com = pickList286(b, st, { genre: 'c', aud: 'adult' });
        row.list = list.length; row.kids = kids.length; row.com = com.length;
        row.uniq = new Set(list.map(p => p.id)).size === list.length && !list.some(p => st.shows.some(x => x.id === p.id));
        row.offered = list.every(p => offered286(b, p));
        const own = plays286().filter(p => p.cc === cc && offered286(b, p) && !st.shows.some(x => x.id === p.id)).length; /* 579: идущие пьесы в выбор не попадают — у страны с несколькими своими пьесами (ph, pe, ng) одна могла уже идти; 582 */
        row.own = [list.filter(p => p.cc === cc).length, Math.min(3, own)];
        row.costs = list.map(p => cost286(b, p) / businessW263(b));
        row.R = repMult286(b);
        out.per[cc] = row;
      }
      s.country = keep;
      return out;
    }, ALL);
    check('у каждой взрослой пьесы каталога есть строка playMeta286 (жанр, известность, классика)', !r.error && !r.noMeta.length && !r.extraMeta.length, r.error || [r.noMeta, r.extraMeta]);
    check('детские: 12 сказок студии и «Питер Пэн»', !r.error && r.kids.length === 13 && r.kids.includes('P0329'), r.kids);
    const per = r.per || {};
    const bad = ALL.filter(cc => !per[cc] || per[cc].fail || !(per[cc].n >= 2 && per[cc].n <= 3 && per[cc].prem));
    check('25 стран: новый театр открывается с 2–3 премьерами в месяц открытия, без списаний', !bad.length, bad.map(cc => [cc, per[cc]]));
    const few = ALL.filter(cc => !(per[cc]?.list >= 8 && per[cc].list <= 12 && per[cc].kids >= 8 && per[cc].com >= 5 && per[cc].uniq && per[cc].offered));
    check('выбор пьесы: 8–12 вариантов без повторов и идущих, детских ≥ 8, комедий ≥ 5', !few.length, few.map(cc => [cc, per[cc]]));
    const ownBad = ALL.filter(cc => !(per[cc]?.own && per[cc].own[0] >= per[cc].own[1]));
    check('выбор «все»: пьес своей страны среди первых 10 — не меньше трёх (если есть)', !ownBad.length, ownBad.map(cc => [cc, per[cc]?.own]));
    const cost = ALL.filter(cc => !(per[cc]?.costs?.length && per[cc].costs.every(x => Number.isFinite(x) && x > .2 && x < 3)));
    check('цена постановки — 0,2…3 средних зарплаты страны, конечна', !cost.length, cost.map(cc => [cc, per[cc]?.costs]));
    check('места в репертуаре 2–5, множитель спроса конечен', ALL.every(cc => per[cc]?.slots >= 2 && per[cc].slots <= 5 && Number.isFinite(per[cc].R) && per[cc].R > .8 && per[cc].R < 1.6), ALL.map(cc => [cc, per[cc]?.slots, per[cc]?.R]));
    check('1. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 2. Месяц, постановка, премьера, снятие, кинотеатр ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ca');
    const r = await ev(pg, () => {
      const out = {};
      const cin = T.open('cinema');
      T.month(cin, 2);
      out.cinema = { rep: !!cin.rep286, mod: cin.history.at(-1)?.rep286 ?? null, menu: (enterpriseMenu152(), T.buttons().includes('Репертуар')) };
      T.clean();
      const b = T.open('theatre');
      out.title = b.title;
      out.opening = b.rep286 && b.rep286.shows.length >= 2 && b.rep286.shows.length <= 3 && b.rep286.shows.every(x => x.prem === s.clock.ticks && x.cost === 0 && x.by === 'start');
      T.month(b, 1);
      const h = b.history.at(-1);
      out.month = { R: h.rep286, ok: Math.abs(h.rep286 - repMult286(b, h.tick)) < 1e-9, left: (b.cases254?.modifiers || []).filter(m => m.case === 'theatre286').length };
      // Постановка кнопкой: пьеса из окна выбора (театр мог открыться с полной афишей — тогда сначала снять спектакль).
      const st = b.rep286;
      if (st.shows.length >= slots286(b)) unstage286(b.id, st.shows[0].id);
      const p = pickList286(b, st).find(x => !x.kids && x.roles.length >= 3 && x.roles.length <= 5);
      const cash = b.cash, cost = cost286(b, p);
      const logs = s.log.length;
      out.stage = stage286(b.id, p.id);
      out.charged = cash - b.cash === cost;
      out.prep = prep286(p);
      out.noLog = s.log.length === logs;
      T.month(b, 1);
      const h1 = b.history.at(-1);
      out.hist = { stage: h1.stage286, cost, inCosts: h1.costs >= cost, paid: h1.paid >= cost };
      // Прогноз 272 постановку как ежемесячный расход не крутит: статус — как у той же истории без постановки.
      const plain = b.history.map(h => ({ ...h, costs: h.costs - (h.stage286 || 0), stage286: 0 }));
      out.health = { real: bzH272(b).level, plain: bzHealth272(plain, b.cash, bzH272(b).age).level, same: JSON.stringify(bzHealth272(b.history, b.cash, 24)) === JSON.stringify(bzHealth272(plain, b.cash, 24)) };
      // Прибыльный театр (+800 в месяц), постановка 2210 съела почти весь счёт: не «может закрыться» и не «в минусе».
      const keepH = b.history, keepC = b.cash;
      b.history = Array.from({ length: 12 }, (_, k) => ({ tick: s.clock.ticks - 11 + k, sales: 3000, costs: 2200, paid: 2200, cash: 5000 }));
      Object.assign(b.history.at(-1), { costs: 2200 + 2210, paid: 2200 + 2210, stage286: 2210 });
      b.cash = 790;
      out.profit = { level: bzH272(b).level, losing: bzH272(b).losing, runway: bzH272(b).runway };
      b.history = keepH; b.cash = keepC;
      const before = s.log.length;
      T.month(b, out.prep);
      out.prem = s.log.slice(0, s.log.length - before).filter(e => /^Премьера спектакля · /.test(e.title)).map(e => ({ title: e.title, text: e.text, cls: typeof recordClass277 === 'function' ? recordClass277(e.title, e.tag, e.major, [], null) : null }));
      out.premTitle = 'Премьера спектакля · «' + p.title.replace(/«/g, '„').replace(/»/g, '“') + '»';
      T.month(b, 2);
      out.once = s.log.filter(e => e.title === out.premTitle).length;
      // Снятие — без записи.
      const n = s.log.length, x = st.shows[0];
      out.unstage = unstage286(b.id, x.id) && !st.shows.includes(x) && st.past.some(y => y.id === x.id) && s.log.length === n;
      // Пьеса, снятая недавно, в выбор не попадает.
      out.again = !pickList286(b, st).some(y => y.id === x.id);
      // Полный репертуар: «Поставить» нельзя.
      while (st.shows.length < slots286(b)) { const q = pickList286(b, st)[0]; b.cash = 1e6; stage286(b.id, q.id); }
      out.full = !!stageWhy286(b, st, pickList286(b, st)[0]);
      return out;
    });
    check('кинотеатр: репертуара 286 нет, множителя театра нет, кнопки «Репертуар» нет', !r.error && !r.cinema.rep && r.cinema.mod === null && !r.cinema.menu, r.error || r.cinema);
    check('открытие театра (Канада): 2–3 премьеры в месяц открытия, без списаний', !r.error && r.opening, r);
    check('месяц: h.rep286 = repMult286, модификатор театра снят после месяца', !r.error && r.month.ok && r.month.left === 0 && r.month.R > .5, r.month);
    check('постановка: со счёта дела списано ровно cost286, без записи', r.stage && r.charged && r.noLog, r);
    check('расход постановки — в истории ближайшего месяца (stage286, costs, paid)', r.hist && r.hist.stage === r.hist.cost && r.hist.inCosts && r.hist.paid, r.hist);
    check('прогноз 272: статус — как у той же истории без постановки', r.health && r.health.same && r.health.real === r.health.plain, r.health);
    check('прибыльный театр (+800/мес.) после постановки 2210: уровень не final и не «в минусе»', r.profit && r.profit.level !== 'final' && r.profit.level !== 'loss' && !r.profit.losing, r.profit);
    check('через prep мес. — одна запись «Премьера спектакля · «…»», класс «ответ»', r.prem && r.prem.length === 1 && r.prem[0].title === r.premTitle && (r.prem[0].cls == null || r.prem[0].cls === 'answer') && r.once === 1 && !/undefined|NaN/.test(r.prem[0].text), r.prem);
    check('снятие спектакля — без записи, пьеса уходит в прошлые; недавно снятую не предлагают', r.unstage && r.again, r);
    check('полный репертуар: поставить нельзя, причина есть', r.full, r);
    check('2. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 3. Окна, пункт «Ожидают ответа», управляющий ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'pl');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre');
      T.month(b, 3);
      selectEnterprise168(b.id); enterpriseMenu152();
      out.card = { buttons: T.buttons(), text: T.text() };
      T.clean();
      repertoireMenu286(b.id);
      out.rep = { main: T.main(), buttons: T.buttons(), text: T.text(), kind: card273?.kind };
      T.clean();
      pickMenu286(b.id);
      out.pick = { main: T.main(), text: T.text(), kind: card273?.kind };
      const kidsBtn = [...document.querySelectorAll('#modal button')].find(x => /^Для кого · /.test(x.textContent.trim()));
      kidsBtn?.click(); kidsBtn && document.querySelectorAll('#modal button') && [...document.querySelectorAll('#modal button')].find(x => /^Для кого · /.test(x.textContent.trim()))?.click();
      out.pickKids = { main: T.main() };
      view286.aud = 'all'; view286.genre = 'all';
      T.clean();
      const p = pickList286(b, b.rep286)[0];
      playMenu286(b.id, p.id);
      out.play = { main: T.main(), text: T.text(), kind: card273?.kind };
      T.clean();
      // Выбор пьесы без денег на счёте: пьесы не серые; в карточке — «Вложить деньги в дело» ровно на недостающее.
      if (b.rep286.shows.length >= slots286(b)) unstage286(b.id, b.rep286.shows.at(-1).id);
      const cash0 = b.cash; b.cash = 0;
      pickMenu286(b.id);
      const playBtns = [...document.querySelectorAll('#modal button')].filter(x => /^«/.test(x.textContent.trim()));
      out.poor = { n: playBtns.length, disabled: playBtns.filter(x => x.disabled).length, hints: playBtns.map(x => (x.querySelector('small')?.innerText || '').replace(/\s*\n+\s*/g, ' · ')).slice(0, 3), long: playBtns.filter(x => (x.querySelector('small')?.innerText || '').length > 40).length };
      T.clean();
      const pp = pickList286(b, b.rep286)[0], need = cost286(b, pp);
      s.cash = Math.max(s.cash, need * fxRate86(b.country) * 2);
      const myCash = s.cash;
      playMenu286(b.id, pp.id);
      const fix = [...document.querySelectorAll('#modal button.fix273')].find(x => /Вложить деньги в дело/.test(x.textContent));
      out.dep = { fix: !!fix, before: T.main(), startDisabled: [...document.querySelectorAll('#modal button')].find(x => /^Начать репетиции/.test(x.textContent.trim()))?.disabled };
      fix?.click();
      out.dep.after = { kind: card273?.kind, title: document.querySelector('#modal h2,#modal h3')?.textContent || '', cash: b.cash, need, spent: Math.round((myCash - s.cash) / fxRate86(b.country)), text: T.text().slice(0, 200),
        start: [...document.querySelectorAll('#modal button')].find(x => /^Начать репетиции/.test(x.textContent.trim()))?.disabled === false };
      T.clean();
      b.cash = Math.max(cash0, 1e6);
      // Отменить постановку — через подтверждение.
      stage286(b.id, pp.id);
      repertoireMenu286(b.id);
      [...document.querySelectorAll('#modal button')].find(x => /^Отменить постановку «/.test(x.textContent.trim()))?.click();
      out.cancel = { confirm: /Отменить постановку\?/.test(T.text()), still: b.rep286.shows.some(y => y.id === pp.id) };
      [...document.querySelectorAll('#modal button')].find(x => x.textContent.trim().startsWith('Отменить постановку'))?.click();
      out.cancel.gone = !b.rep286.shows.some(y => y.id === pp.id) && card273?.kind === 'rep286';
      T.clean();
      // Выдохшийся спектакль (сам): пункт «Ожидают ответа». Классика и сказки не выдыхаются — берём новую пьесу.
      const x = b.rep286.shows.find(y => !plays286().find(q => q.id === y.id)?.kids) || b.rep286.shows[0];
      const mp = plays286().find(q => q.era === 'm' && !q.kids && offered286(b, q) && !b.rep286.shows.some(y => y.id === q.id));
      Object.assign(x, { id: mp.id, title: mp.title });
      x.prem = s.clock.ticks - 40;
      const item = decisionItems24().find(i => i.ref?.kind === 'rep286');
      out.item = item ? { title: item.title, note: item.note, id: item.ref.id } : null;
      if (item) { openDecision24('rep286', item.ref.id); out.itemOpens = card273?.kind === 'rep286'; T.clean(); }
      out.cls = typeof noticeClass277 !== 'undefined' ? noticeClass277.rep286 : null;
      // Перед мыслями 277.1 в списке.
      const keepItems = rep286Base.items;
      rep286Base.items = (...a) => [...keepItems(...a), { ref: { kind: 'thought2771', id: 'v286' }, title: 'Мысль' }];
      const order = decisionItems24().map(i => i.ref?.kind);
      rep286Base.items = keepItems;
      out.order = order.indexOf('rep286') >= 0 && order.indexOf('rep286') < order.indexOf('thought2771');
      if (item) {
        quickDismiss59('rep286', item.ref.id); out.hidden = !decisionItems24().some(i => i.ref?.kind === 'rep286');
        // «×» — тема театра: другой выдохшийся спектакль того же театра тоже молчит.
        const y = b.rep286.shows.find(z => z !== x);
        const mp2 = plays286().find(q => q.era === 'm' && !q.kids && offered286(b, q) && !b.rep286.shows.some(z => z.id === q.id));
        const keepY = { ...y }, keepX = x.prem;
        Object.assign(y, { id: mp2.id, title: mp2.title, prem: s.clock.ticks - 50 });
        x.prem = s.clock.ticks - 3; // прежний выдохшийся «заменили»: выдохся другой
        out.topic = tiredShow286(b)?.id === mp2.id && !decisionItems24().some(i => i.ref?.kind === 'rep286');
        Object.assign(y, keepY); x.prem = keepX;
      }
      // Управляющий: заменяет сам, без окна, пункта и записи (афиша полная: выдохшийся — на замену).
      b.mode263 = 'manager'; b.cash = 1e6;
      while (b.rep286.shows.length < slots286(b)) { const q = pickList286(b, b.rep286)[0]; const y = { id: q.id, title: q.title, start: s.clock.ticks - 5, prem: s.clock.ticks - 3, cost: 0, by: 'owner', told: true }; b.rep286.shows.push(y); }
      const n = s.log.length, pend = s.pending.length;
      const id0 = x.id;
      s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; enterpriseLocationMonth168(b);
      out.mgr = { replaced: !b.rep286.shows.some(y => y.id === id0), mgr: b.rep286.mgr, log: s.log.slice(0, s.log.length - n).map(e => e.title).filter(t => /Премьера спектакля|спектакл|Репертуар/i.test(t)), pending: s.pending.slice(pend).map(q => q.type), item: decisionItems24().some(i => i.ref?.kind === 'rep286') };
      out.mgrLine = typeof managerLine277c === 'function' ? managerLine277c(b) : '';
      // Премьера под управляющим — запись с припиской.
      const m0 = s.log.length;
      for (let k = 0; k < 4; k++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; enterpriseLocationMonth168(b); }
      out.mgrPrem = s.log.slice(0, s.log.length - m0).filter(e => /^Премьера спектакля · /.test(e.title)).map(e => e.text);
      out.mgrCash = Number.isFinite(b.cash) && b.cash >= 0;
      return out;
    });
    check('карточка дела: кнопка «Репертуар» и строка «В репертуаре: …»', !r.error && r.card.buttons.includes('Репертуар') && /В репертуаре: «/.test(r.card.text) && !/undefined|NaN/.test(r.card.text), r.error || r.card);
    check('окно «Репертуар» — карточка 273: главная «Поставить спектакль», «Снять «…»», без undefined/NaN',
      r.rep && r.rep.kind === 'rep286' && r.rep.main.includes('Поставить спектакль') && r.rep.buttons.some(l => /^Снять «/.test(l)) && !/undefined|NaN/.test(r.rep.text), r.rep);
    const plays = r.pick ? r.pick.main.filter(l => /^«/.test(l)) : [];
    check('выбор пьесы — карточка 273: фильтры «Жанр», «Для кого», 8–12 пьес', r.pick && r.pick.kind === 'pick286' && r.pick.main.some(l => /^Жанр · /.test(l)) && r.pick.main.some(l => /^Для кого · /.test(l)) && plays.length >= 8 && plays.length <= 12 && !/undefined|NaN/.test(r.pick.text), r.pick);
    check('фильтр «Для кого · детские» — 8–12 сказок', r.pickKids && r.pickKids.main.filter(l => /^«/.test(l)).length >= 8, r.pickKids);
    check('карточка пьесы: главная «Начать репетиции», цена и премьера', r.play && r.play.kind === 'play286' && r.play.main.includes('Начать репетиции') && /Постановка/i.test(r.play.text) && /премьера в /i.test(r.play.text) /* 541: «Масло» — прописные */ && !/undefined|NaN/.test(r.play.text), r.play);
    check('сами: выдохшийся спектакль — пункт «Спектакль выдохся · «…»», открывает «Репертуар», «×» прячет, класс ordinary',
      r.item && /^Спектакль выдохся · «/.test(r.item.title) && r.itemOpens && r.hidden && r.cls === 'ordinary', [r.item, r.itemOpens, r.hidden, r.cls]);
    check('«×» — тема театра (другой выдохшийся спектакль того же театра молчит); пункт — перед мыслями 277.1', r.topic && r.order, [r.topic, r.order]);
    check('выбор пьесы без денег: пьесы не серые, подсказка короткая (жанр, цена)', r.poor && r.poor.n >= 8 && r.poor.disabled === 0 && r.poor.long === 0 && r.poor.hints.every(h => h.split(' · ').length === 2), r.poor);
    check('карточка пьесы: «Вложить деньги в дело» вносит ровно недостающее и возвращает в карточку пьесы, «Начать репетиции» доступна',
      r.dep && r.dep.fix && r.dep.startDisabled === true && r.dep.after.kind === 'play286' && r.dep.after.start && r.dep.after.spent === r.dep.after.need && Math.abs(r.dep.after.cash - r.dep.after.need) <= 1 && !/Дело в минусе|Дело может закрыться/.test(r.dep.after.text), r.dep);
    check('«Отменить постановку» — через подтверждение', r.cancel && r.cancel.confirm && r.cancel.still && r.cancel.gone, r.cancel);
    check('управляющий заменяет выдохшийся спектакль сам: без окна, пункта и записи', r.mgr && r.mgr.replaced && r.mgr.mgr && !r.mgr.log.length && !r.mgr.pending.length && !r.mgr.item, r.mgr);
    check('строка управляющего в карточке дела: «репертуар — снял «…», ставит «…»»', /репертуар — снял «.+», ставит «/.test(r.mgrLine || ''), r.mgrLine);
    check('премьера постановки управляющего — запись с припиской «Пьесу выбрал управляющий.»', r.mgrPrem && r.mgrPrem.length >= 1 && r.mgrPrem.every(x => /Пьесу выбрал управляющий\.( (В роли|В зале) [^]*)?$/ /* 317: «В роли …», 330: «В зале — постоянные зрители» дописываются после */.test(x)) && r.mgrCash, r.mgrPrem);
    check('3. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 3б. Управляющий без истории, классика, места, тексты, хук стенда ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'de');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre', 'manager');
      b.cash = 1e6;
      const st = b.rep286;
      while (st.shows.length >= slots286(b)) unstage286(b.id, st.shows.at(-1).id);
      const n0 = st.shows.length;
      const counts = [];
      for (let k = 0; k < 4; k++) { T.month(b, 1); counts.push([b.history.length, st.shows.length, st.shows.filter(x => x.by === 'manager').length]); }
      out.mgr = { n0, counts };
      // Классика и сказки не выдыхаются, новая пьеса — выдыхается.
      const t = s.clock.ticks, cl = plays286().find(p => p.era === 'c' && !p.kids), kid = plays286().find(p => p.kids), md = plays286().find(p => p.era === 'm');
      const at = (p, a) => tired286(b, { id: p.id, title: p.title, prem: t - a }, t);
      out.tired = { classic: [12, 60, 240].map(a => at(cl, a)), kids: [12, 60, 240].map(a => at(kid, a)), modern: [3, 24, 60].map(a => at(md, a)) };
      // Стартовая афиша — без премьерного всплеска, своя постановка — с ним.
      out.startFresh = [fresh286(b, { id: md.id, prem: t, by: 'start' }, t), fresh286(b, { id: md.id, prem: t - 1, by: 'start' }, t), fresh286(b, { id: md.id, prem: t, by: 'owner' }, t)];
      // Разнообразие — по числу мест: 4 идущих спектакля на сцене в 2 места считаются как 2.
      const bb = { id: 'v286-small', country: b.country, space157: 'compact', status: 'active', type: b.type, specialty: b.specialty, rep286: { shows: [], past: [], due: 0 } };
      for (const p of pickList286(bb, bb.rep286, { genre: 'all', aud: 'adult' }).slice(0, 4)) bb.rep286.shows.push({ id: p.id, title: p.title, start: t - 5, prem: t - 3, cost: 0, by: 'owner', told: true });
      const mean = bb.rep286.shows.reduce((a, x) => a + appeal286(bb, x, t), 0) / 4;
      out.variety = { R: repMult286(bb, t), want: +(rep286.K * mean * (rep286.variety[0] + rep286.variety[1] * 2)).toFixed(3), slots: slots286(bb) };
      // Запись о премьере: пьеса с интересом 0,93 — строка «ok».
      const ok = plays286().find(p => !p.kids && p.fame === 1 && p.cc !== b.country);
      const txt = premiereText286({ ...b, country: 'xx' }, { id: ok.id, title: ok.title, prem: t, by: 'owner' });
      out.okPool = premiereLines286.ok.some(l => txt.includes(l));
      out.full = [fullWhy286(5), fullWhy286(3), fullWhy286(2)];
      out.bench = { here: bench286() };
      window.BENCH_REP286 = 'auto';
      out.bench.auto = bench286();
      Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true });
      out.bench.game = bench286();
      delete window.BENCH_REP286;
      return out;
    });
    const c = r.mgr?.counts || [];
    check('управляющий: без трёх месяцев истории не ставит; с историей — ставит на свободное место', !r.error && c.length === 4 && c.slice(0, 3).every(x => x[2] === 0 && x[1] === r.mgr.n0) && c[3][2] === 1, r.error || r.mgr);
    check('классика и сказки не выдыхаются (12, 60, 240 мес.), новая пьеса — выдыхается', r.tired && r.tired.classic.every(x => !x) && r.tired.kids.every(x => !x) && !r.tired.modern[0] && r.tired.modern[1] && r.tired.modern[2], r.tired);
    check('стартовая афиша — без премьерного всплеска (свежесть top), своя постановка — премьерный месяц', r.startFresh && r.startFresh[0] === 1.05 && r.startFresh[1] === 1.05 && r.startFresh[2] === 1.25, r.startFresh);
    check('разнообразие афиши — по числу мест сцены, не по числу идущих', r.variety && r.variety.slots === 2 && Math.abs(r.variety.R - r.variety.want) < .002, r.variety);
    check('запись о премьере пьесы с интересом 0,93 — строка «ok»', r.okPool === true, r.okPool);
    check('«Все 5 мест», «Все 3 места», «Все 2 места»', r.full && /^Все 5 мест в /.test(r.full[0]) && /^Все 3 места в /.test(r.full[1]) && /^Все 2 места в /.test(r.full[2]), r.full);
    check('хук стенда BENCH_REP286 — только под автоматизацией браузера', r.bench && !r.bench.here && r.bench.auto && !r.bench.game, r.bench);
    check('3б. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 4. Старое сохранение, обновление страницы, 24 месяца игры ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    let { pg, errors } = await open(browser, ctx);
    await life(pg, 'ma');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre');
      delete b.rep286; // театр из сохранения до 286
      const cash = b.cash;
      let calls = 0; const rnd = Math.random; Math.random = () => { calls++; return rnd(); };
      const st = rep286State(b);
      pickList286(b, st); repMult286(b);
      Math.random = rnd;
      out.old = { n: st.shows.length, past: st.shows.every(x => x.prem <= s.clock.ticks && x.prem >= s.clock.ticks - 9 && x.cost === 0), cash: b.cash === cash, calls };
      const ids = st.shows.map(x => x.id).join();
      delete b.rep286;
      out.seeded = rep286State(b).shows.map(x => x.id).join() === ids;
      b.cash = Math.max(b.cash, 5e5);
      flushSave264?.(); save(); if (typeof flushSave264 === 'function') flushSave264();
      out.ids = b.rep286.shows.map(x => x.id).join();
      out.id = b.id;
      return out;
    });
    check('старое сохранение: 2–3 пьесы по зерну (идут 0–9 мес.), без списаний и без Math.random', !r.error && r.old.n >= 2 && r.old.n <= 3 && r.old.past && r.old.cash && r.old.calls === 0 && r.seeded, r.error || r);
    await pg.reload();
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await helpers(pg);
    const r2 = await ev(pg, id => {
      const b = ownedEnterprises168().find(x => x.id === id);
      if (!b) return { none: true };
      const out = { ids: b.rep286?.shows.map(x => x.id).join() };
      // Ставим спектакль и живём 24 месяца игры.
      const p = pickList286(b, b.rep286).find(x => !x.kids);
      if (b.rep286.shows.length >= slots286(b)) unstage286(b.id, b.rep286.shows[0].id);
      b.cash = Math.max(b.cash, 5e5);
      out.stage = stage286(b.id, p.id);
      s.cash = Math.max(s.cash, c().cost * 24);
      let bad = null;
      for (let m = 0; m < 24 && !s.dead; m++) {
        s.pending = []; if ($('#modal').open) closeModal();
        advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        if (!Number.isFinite(b.cash) || !Number.isFinite(s.cash)) bad = bad || { m, cash: b.cash };
        if (b.status !== 'active') break;
      }
      const h = b.history || [];
      out.nan = h.filter(x => !['sales', 'costs', 'cash'].every(k => Number.isFinite(x[k])) || (x.rep286 != null && !Number.isFinite(x.rep286))).length;
      out.bad = bad; out.status = b.status;
      out.prem = s.log.filter(e => /^Премьера спектакля · /.test(e.title)).length;
      out.stageInHist = h.some(x => x.stage286 > 0);
      return out;
    }, r.id);
    check('после обновления страницы репертуар на месте', r2 && !r2.none && r2.ids === r.ids, [r2?.ids, r.ids]);
    check('24 месяца игры (advanceMonth): без NaN, премьера записана, расход постановки в истории', r2 && r2.stage && !r2.nan && !r2.bad && r2.prem >= 1 && r2.stageInHist, r2);
    check('4. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  // ---------- 5. Подключение и офлайн ----------
  if (!BASE) {
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8')), worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    check('офлайн: оба файла в offline-assets.json (по алфавиту), кэш life-offline-286 или новее', ['business286-data.js', 'business286.js'].every(f => assets.includes(f)) && JSON.stringify(assets) === JSON.stringify([...assets].sort()) &&
      /'life-offline-(28[6-9]|29\d|3\d\d)[.\da-z]*'/.test(worker));
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]), at = f => order.indexOf(f);
    check('index.html: business286-data.js, затем business286.js — после business272.js, films269.js, manager277c.js, windows273.js, перед bootstrap61.js',
      at('business286-data.js') > 0 && at('business286.js') === at('business286-data.js') + 1 && ['business272.js', 'films269.js', 'manager277c.js', 'windows273.js', 'feed2722.js', 'creative2752.js'].every(f => at(f) >= 0 && at(f) < at('business286-data.js')) && at('business286.js') < at('bootstrap61.js'),
      order.slice(at('bootstrap61.js') - 4, at('bootstrap61.js') + 1));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
