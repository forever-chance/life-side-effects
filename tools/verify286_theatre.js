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
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const ALL = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message) }; } };

async function open(browser, ctx = null) {
  ctx ??= await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="business286(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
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
      // Постановка кнопкой: пьеса из окна выбора.
      const st = b.rep286, p = pickList286(b, st).find(x => !x.kids && x.roles.length >= 3 && x.roles.length <= 5);
      const cash = b.cash, cost = cost286(b, p);
      const logs = s.log.length;
      out.stage = stage286(b.id, p.id);
      out.charged = cash - b.cash === cost;
      out.prep = prep286(p);
      out.noLog = s.log.length === logs;
      T.month(b, 1);
      const h1 = b.history.at(-1);
      out.hist = { stage: h1.stage286, cost, inCosts: h1.costs >= cost, paid: h1.paid >= cost };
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
      T.month(b, 1);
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
      // Выдохшийся спектакль (сам): пункт «Ожидают ответа».
      const x = b.rep286.shows.find(y => !plays286().find(q => q.id === y.id)?.kids) || b.rep286.shows[0];
      x.prem = s.clock.ticks - 40;
      const item = decisionItems24().find(i => i.ref?.kind === 'rep286');
      out.item = item ? { title: item.title, note: item.note, id: item.ref.id } : null;
      if (item) { openDecision24('rep286', item.ref.id); out.itemOpens = card273?.kind === 'rep286'; T.clean(); }
      out.cls = typeof noticeClass277 !== 'undefined' ? noticeClass277.rep286 : null;
      if (item) { quickDismiss59('rep286', item.ref.id); out.hidden = !decisionItems24().some(i => i.ref?.kind === 'rep286'); }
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
    check('карточка пьесы: главная «Начать репетиции», цена и премьера', r.play && r.play.kind === 'play286' && r.play.main.includes('Начать репетиции') && /Постановка/.test(r.play.text) && /премьера в /.test(r.play.text) && !/undefined|NaN/.test(r.play.text), r.play);
    check('сами: выдохшийся спектакль — пункт «Спектакль выдохся · «…»», открывает «Репертуар», «×» прячет, класс ordinary',
      r.item && /^Спектакль выдохся · «/.test(r.item.title) && r.itemOpens && r.hidden && r.cls === 'ordinary', [r.item, r.itemOpens, r.hidden, r.cls]);
    check('управляющий заменяет выдохшийся спектакль сам: без окна, пункта и записи', r.mgr && r.mgr.replaced && r.mgr.mgr && !r.mgr.log.length && !r.mgr.pending.length && !r.mgr.item, r.mgr);
    check('строка управляющего в карточке дела: «репертуар — снял «…», ставит «…»»', /репертуар — снял «.+», ставит «/.test(r.mgrLine || ''), r.mgrLine);
    check('премьера постановки управляющего — запись с припиской «Пьесу выбрал управляющий.»', r.mgrPrem && r.mgrPrem.length >= 1 && r.mgrPrem.every(x => /Пьесу выбрал управляющий\.$/.test(x)) && r.mgrCash, r.mgrPrem);
    check('3. без ошибок страницы', !errors.length, errors.slice(0, 3));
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
      /'life-offline-(28[6-9]|29\d)[.\da-z]*'/.test(worker));
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]), at = f => order.indexOf(f);
    check('index.html: business286-data.js, затем business286.js — после business272.js, films269.js, manager277c.js, windows273.js, перед bootstrap61.js',
      at('business286-data.js') > 0 && at('business286.js') === at('business286-data.js') + 1 && ['business272.js', 'films269.js', 'manager277c.js', 'windows273.js', 'feed2722.js', 'creative2752.js'].every(f => at(f) >= 0 && at(f) < at('business286-data.js')) && at('business286.js') < at('bootstrap61.js'),
      order.slice(at('bootstrap61.js') - 4, at('bootstrap61.js') + 1));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
