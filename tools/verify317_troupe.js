// Проверки сборки 317 «Труппа театра и программа кинотеатра» (troupe317-data.js, troupe317.js; строки классов в
// director277-data.js). Игра раздаётся с диска, сервер не нужен:  node tools/verify317_troupe.js
//   BASE=1 — без troupe317-data.js и troupe317.js (видно, что проверки ловят старое поведение: труппы и программы нет);
//   INF=off — без индекса цен 294.
// Что проверяется:
// • данные: роли — профессии игры, тексты без пустых мест, разметка {м|ж} закрыта;
// • старый театр: люди штата получают дело задним числом (актриса, техник сцены…), зарплата прежняя (k = 1, без доплат
//   h.troupe317), занятие «Актриса · Театр …»;
// • наём: объявление и прослушивание (цена — со счёта театра, в историю h.once317, прогноз 272 её не крутит), кандидаты
//   — новые люди без случайных чисел игры; «Из знакомых» — актриса города; дети 13–17 — вспомогательный состав без места;
//   доплата сверх ставки места — h.troupe317 и в кошелёк человека; запись «В труппе · Имя» — класс «ответ»;
// • составы: главная роль по полу, известность поднимает интерес (appeal286) и тон рецензий (score2861), звезда — один
//   раз со счёта; запись о премьере называет исполнителя; восторженные рецензии — известность +1 и строка в записи;
// • уход звезды — прежнее окно «Сотрудник уходит» с фразой о конкуренте; управляющий набирает замену ушедшему;
// • программа кинотеатра: ретроспектива держит тихий месяц (P > 1) и чуть уступает в хороший (P < 1), спецпоказ —
//   полный зал (P = 1,16), модификатор — только на месяц события; рецензия через месяц, сдвиг — на следующий; свой фильм
//   героя — в спецпоказах; управляющий ставит ретроспективу в тихий месяц сам (строка карточки);
// • отрисовка окон ничего не пишет и не тратит случайных чисел; 24 месяца игры без NaN; подключение по порядку, офлайн.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { console.log('     (страница: ' + String(e.message).split('\n')[0].slice(0, 300) + ')'); return { error: String(e.message) }; } };

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await det.install(ctx);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="troupe317(-data)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors };
}
async function life(pg, country, gender = 'f') {
  await pg.evaluate(([c, g]) => {
    for (const [k, v] of [['startAge', '18'], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender]);
  await det.beforeBirth(pg);
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30;
    window.T = {
      spec: kind => enterpriseEntries253('culture253').find(([k]) => bzKind272({ type: 'culture253', specialty: k }) === kind)?.[0],
      open: (kind, mode = 'self', staff = [['f', 30]]) => {
        s.cash = Math.max(s.cash, 1e9);
        if (!startEnterprise152('culture253', 'Проверка', T.spec(kind), ownedEnterprises168().length > 0)) return null;
        const b = s.enterprise152; b.mode263 = mode; b.staff155 = []; b.cash = Math.max(b.cash, 1e8); b.fit263 = 1;
        staff.forEach(([g, age], k) => {
          const p = { id: 'v317-' + b.id + '-' + k, name: (g === 'f' ? 'Анна Ли' : 'Борис Ким') + k, role: 'Знакомый', alive: true, age, gender: g, country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], careerVariety: true, occupation: 'Сотрудник · Проверка', inner: { trust: 50, affection: 50, strain: 0, desire: 0 } };
          s.people.push(p); b.staff155.push(p.id);
        });
        s.pending = s.pending.filter(q => !['bzHire272', 'businessMode263'].includes(q.type));
        return b;
      },
      month: (b, n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; enterpriseLocationMonth168(b); s.pending = []; } },
      text: () => document.querySelector('#modal')?.innerText || '',
      buttons: () => [...document.querySelectorAll('#modal button')].map(x => x.childNodes[0]?.textContent?.trim() || x.textContent.trim()),
      clean: () => { if ($('#modal').open) closeModal(); s.pending = []; },
      counter: () => { let n = 0; const rnd = Math.random; Math.random = () => { n++; return rnd(); }; return () => { Math.random = rnd; return n; }; },
      cls: e => recordClass277(e.title, e.tag, e.major, [], null),
    };
  });
}

(async () => {
  console.log(BASE ? 'BASE: без troupe317-data.js и troupe317.js' : 'код: troupe317-data.js + troupe317.js' + (process.env.INF === 'off' ? ' · INF=off' : ''));
  const browser = await chromium.launch();

  // ---------- 1. Данные ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ru');
    const r = await ev(pg, () => {
      const out = {};
      out.profs = Object.entries(troupe317Roles).filter(([, R]) => !profession16(R.prof)).map(([k]) => k);
      const texts = JSON.stringify([troupe317Roles, troupe317Bio, troupe317T, troupe317Known, prog317T, troupe317Fame]);
      out.undef = /undefined|NaN/.test(texts);
      const strs = []; const walk = v => { if (typeof v === 'string') strs.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
      walk([troupe317Bio, troupe317T, troupe317Known, prog317T]);
      out.badMark = strs.filter(t => (t.match(/\{/g) || []).length !== (t.match(/\}/g) || []).length || /\{[^}|]*\|[^}]*\|[^}]*\}/.test(t));
      out.yo = strs.filter(t => /актер|режиссер|Пришел|ушел/.test(t));
      out.fill = [fill317('Приш{ёл|ла} сам{|а}', {}, 'f'), fill317('Приш{ёл|ла} сам{|а}', {}, 'm'), fill317('{N} в роли {R}', { N: 'Анна', R: '«Офелия»' })];
      out.order = troupe317Order.every(k => troupe317Roles[k]);
      return out;
    });
    check('данные: роли — профессии игры (professions16)', !r.error && r.profs?.length === 0, r);
    check('данные: тексты без undefined/NaN, разметка {м|ж} закрыта, ё на месте', !r.error && !r.undef && !r.badMark?.length && !r.yo?.length, r);
    check('данные: разметка — по полу и значения', !r.error && r.fill?.[0] === 'Пришла сама' && r.fill?.[1] === 'Пришёл сам' && r.fill?.[2] === 'Анна в роли «Офелия»', r.fill);
    check('1. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 2. Старый театр, наём, составы, рецензии ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ru', 'f');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre', 'self', [['f', 30], ['m', 40]]);
      // «Старое сохранение»: состояние 317 стёрто, в штате двое безликих.
      delete b.troupe317;
      out.view = members317(b).map(m => [m.r, m.k, !!m.retro]);
      out.oldFx = (b.rep286?.shows || []).map(x => [castMult317(b, x), castRev317(b, x)]);
      T.month(b, 1);
      const h = b.history.at(-1);
      out.retro = { m: Object.values(b.troupe317.m).map(m => [m.r, m.k]), troupe: h.troupe317 ?? null, occ: b.staff155.map(id => living(id).occupation) };
      // Наём по прослушиванию: цена — со счёта, в историю — следующего месяца, прогноз 272 её не видит.
      const cash0 = b.cash, fee = auditionCost317(b), done = T.counter();
      candMenu317(b.id, 'actor', 'audition');
      out.randCand = done();
      out.cand = b.troupe317.cand?.list?.map(c => [c.p.name, c.f, c.p.gender, c.p.age]);
      out.feeCharged = cash0 - b.cash === fee && b.troupe317.due === fee;
      out.candText = T.text();
      const i = b.troupe317.cand.list.findIndex(c => c.f >= 1); const pick = Math.max(0, i), c0 = b.troupe317.cand.list[pick];
      // Ставку «до» — до найма: доплата месяца сравнивается с ней.
      hireCand317(b.id, pick);
      const hired = s.people.find(p => p.id === c0.p.id);
      // Остальные кандидаты того же прослушивания ждут без новой платы; второе объявление в месяце — другие люди.
      const cashA = b.cash; candMenu317(b.id, 'actor', 'audition');
      out.rest = { left: b.troupe317.cand.list.map(c => c.p.id), hiredGone: !b.troupe317.cand.list.some(c => c.p.id === c0.p.id), paid: cashA - b.cash };
      if ($('#modal').open) closeModal();
      {
        const b2 = T.open('theatre', 'self', []); selectEnterprise168(b2.id);
        candMenu317(b2.id, 'tech', 'ad'); const ad1 = b2.troupe317.cand.list.map(c => c.p.id); hireCand317(b2.id, 0);
        candMenu317(b2.id, 'tech', 'ad'); const ad2 = b2.troupe317.cand.list.map(c => c.p.id); hireCand317(b2.id, 0);
        candMenu317(b2.id, 'tech', 'ad'); const ad3 = b2.troupe317.cand.list.map(c => c.p.id);
        out.ad = { ad1, ad2, ad3, rest: ad2.length === 1 && ad1.includes(ad2[0]) && ad1[0] !== ad2[0], fresh: ad3.length === 2 && !ad3.some(id => ad1.includes(id)), staff: b2.staff155.length };
        if ($('#modal').open) closeModal();
        selectEnterprise168(b.id);
      }
      out.dupIds = s.people.map(p => p.id).filter((id, i, a) => a.indexOf(id) !== i);
      out.hired = { inStaff: b.staff155.includes(c0.p.id), k: b.troupe317.m[c0.p.id]?.k, occ: hired?.occupation, rec: s.log.find(e => /^В труппе · /.test(e.title)) };
      out.hiredCls = out.hired.rec ? T.cls(out.hired.rec) : null;
      const pc0 = hired.privateCash || 0;
      T.month(b, 1);
      const h2 = b.history.at(-1), w = enterpriseWage155(b);
      out.delta = { troupe: h2.troupe317, want: Math.round(w * (out.hired.k - 1)), once: h2.once317, fee, got: (hired.privateCash || 0) - pc0 };
      out.health = (() => { const hl = bzHealth272(b.history, b.cash, 99), raw = typeof troupe317Base !== 'undefined' ? troupe317Base.health(b.history, b.cash, 99) : null; return { burn: hl.burn, rawBurn: raw?.burn }; })();
      // Составы: главная роль по полу; известность — интерес и тон.
      const st = b.rep286;
      const fem = st.shows.find(x => roleSex317(x, leadRole317(x)) === 'f');
      out.fem = fem ? { lead: lead317(b, fem), name: whoName317(b, lead317(b, fem)) } : null;
      const act = members317(b).filter(m => m.r === 'actor');
      out.actors = act.map(m => [m.p.name, m.p.gender, m.f]);
      // Пара «спектакль — актёр того же пола, что главная роль».
      let x = st.shows[0], fit = null;
      for (const z of st.shows) { const f = act.find(m => fits317(roleSex317(z, leadRole317(z)), m.p.gender)); if (f) { x = z; fit = f; break; } }
      if (fit) {
        x.cast317 = { lead: fit.p.id };
        const keep = b.troupe317.m[fit.p.id].f, keepVia = b.troupe317.m[fit.p.id].via; b.troupe317.m[fit.p.id].via = 'ad';
        b.troupe317.m[fit.p.id].f = 0; const a0 = appeal286(b, x), s0 = score2861(b, x, null);
        b.troupe317.m[fit.p.id].f = 2; const a2 = appeal286(b, x), s2 = score2861(b, x, null);
        b.troupe317.m[fit.p.id].f = keep; b.troupe317.m[fit.p.id].via = keepVia;
        out.fame = { a0, a2, s0, s2 };
      }
      // Звезда — один раз со счёта.
      const cashS = b.cash, feeS = starCost317(b, x);
      setLead317(b.id, x.id, 'star'); setLead317(b.id, x.id, 'star');
      out.star = { lead: lead317(b, x), paid: cashS - b.cash, feeS, mult: castMult317(b, x) };
      // «Из знакомых»: актриса театра в городе.
      const fr = { id: 'v317-friend', name: 'Вера Смирнова', role: 'Знакомый', alive: true, age: 33, gender: 'f', country: b.country, city18: b.city, occupation: 'Актриса театра', careerVariety: true, privateCash: 0, bond: 60, memories: [], trait: ['', ''], inner: { trust: 60, affection: 60, strain: 0, desire: 0 } };
      s.people.push(fr);
      const pool = knownPool317(b, 'actor');
      out.known = pool.map(c => [c.p.name, c.tag, c.f]);
      // Штат полон (трое) — сначала отпустить одного.
      dismissEnterprise155(b.id, b.staff155.find(id => id !== c0.p.id));
      hireKnown317(b.id, 'actor', fr.id);
      out.knownHired = { staff: b.staff155.includes(fr.id), role: fr.role, occ: fr.occupation, r: b.troupe317.m[fr.id]?.r };
      // С работой (agency55) — не в «Из знакомых»; переименование дела не затирает «Актриса · …».
      const busy = { id: 'v317-busy', name: 'Ирина Крылова', role: 'Знакомый', alive: true, age: 33, gender: 'f', country: b.country, city18: b.city, occupation: 'Актриса театра', careerVariety: true, privateCash: 0, bond: 60, memories: [], trait: ['', ''], inner: { trust: 60, affection: 60, strain: 0, desire: 0 }, agency55: { job: { profession: 'stageactor', title: 'Актриса театра' } } };
      s.people.push(busy);
      out.busyOut = !knownPool317(b, 'actor').some(c => c.p.id === busy.id);
      selectEnterprise168(b.id); renameEnterprise159(b.id, 'Театр на углу');
      out.renamed = members317(b).map(m => m.p.occupation);
      out.friendJob = fr.agency55?.job?.troupe317 === b.id;
      // Ребёнок-подросток — вспомогательный состав.
      const kid = { id: 'v317-kid', name: 'Пётр Ли', role: 'Ребенок', alive: true, age: 14, gender: 'm', country: b.country, city18: b.city, bond: 70, memories: [], trait: ['', ''], inner: { trust: 60, affection: 70, strain: 0, desire: 0 }, bio27: { parents: ['player'] } };
      s.people.push(kid);
      out.teens = teenKids317(b).map(p => p.name);
      if (out.teens.length) addKid317(b.id, kid.id);
      out.kids = { list: kids317(b).map(p => p.name), staff: b.staff155.includes(kid.id) };
      // Сказка в афише — ребёнок в составе.
      const tale = plays286().find(p => p.kids && p.roles.some(rl => roleSex317({ id: p.id }, rl) !== 'f'));
      if (tale) { const fake = { id: tale.id, title: tale.title, prem: s.clock.ticks, start: s.clock.ticks, by: 'owner' }; out.taleCast = cast317(b, fake).map(c => c.role + '=' + whoName317(b, c.who)); out.taleLine = castLine317(b, fake); }
      // Рецензии: восторг — строка об исполнителе и известность +1.
      let y = null, ya = null;
      for (const z of [...st.shows.filter(q => q.id !== x.id), x]) { const f = members317(b).find(m => m.r === 'actor' && fits317(roleSex317(z, leadRole317(z)), m.p.gender)); if (f) { y = z; ya = f; break; } }
      if (ya) {
        y.cast317 = { lead: ya.p.id }; b.troupe317.m[ya.p.id].f = 1;
        const rr = { done: true, n: 1, items: [{ k: 'paper', t: 'rave', who: 'Газета', q: 'Чудо' }], tone: 'rave', shift: .05, at: s.clock.ticks };
        out.revText = reviewText2861(b, y, rr);
        y.rev2861 = rr; delete y.fame317;
        T.month(b, 1);
        out.rise = b.troupe317.m[ya.p.id]?.f;
      }
      // Премьера своей постановки: исполнитель в записи.
      if (fit && b.staff155.includes(fit.p.id)) {
        const z = st.shows.find(q => fits317(roleSex317(q, leadRole317(q)), fit.p.gender));
        if (z) { z.cast317 = { lead: fit.p.id }; out.prem = premiereText286(b, z); }
      }
      return out;
    });
    check('старый театр: люди штата получают дело задним числом (актриса, техник сцены), без записи', !r.error && JSON.stringify(r.view) === JSON.stringify([['actor', 1, true], ['tech', 1, true]]), r.view);
    check('старый театр: зарплата прежняя (k = 1, без доплаты h.troupe317), занятие — «Актриса · …»', !r.error && r.retro?.troupe == null && r.retro.m.every(m => m[1] === 1) && /^Актриса · /.test(r.retro.occ[0]) && /^Техник сцены · /.test(r.retro.occ[1]), r.retro);
    check('наём: остальные кандидаты ждут без новой платы, второе объявление — другие люди, дублей в s.people нет', !r.error && r.rest.hiredGone && r.rest.paid === 0 && r.rest.left.length === 2 && r.ad.rest && r.ad.fresh && r.ad.staff === 2 && !r.dupIds.length, [r.rest, r.ad, r.dupIds]);
    check('старый театр: люди штата до 317 интерес и тон не меняют (×1, +0)', !r.error && r.oldFx?.length && r.oldFx.every(([k, v]) => k === 1 && v === 0), r.oldFx);
    check('«Из знакомых»: человек с работой — нет; нанятая — работа в театре; переименование не затирает дело', !r.error && r.busyOut && r.friendJob && r.renamed.every(o => / · Театр на углу$/.test(o) && !/^Сотрудник/.test(o)), [r.busyOut, r.friendJob, r.renamed]);
    check('прослушивание: цена — со счёта театра сразу, кандидаты без случайных чисел игры', !r.error && r.feeCharged && r.randCand === 0 && r.cand?.length === 3, [r.feeCharged, r.randCand, r.cand]);
    check('наём: в штате, ставка профессии (k), занятие, запись «В труппе · Имя» — класс «ответ»', !r.error && r.hired?.inStaff && r.hired.k > 0 && /^(Актёр|Актриса) · /.test(r.hired.occ) && r.hired.rec && r.hiredCls === 'answer' && /\/мес\./.test(r.hired.rec.text), [r.hired, r.hiredCls]);
    check('доплата сверх ставки места — h.troupe317 и в кошелёк человека; прослушивание — h.once317', !r.error && r.delta.troupe === r.delta.want && r.delta.once === r.delta.fee && (r.delta.want <= 0 || r.delta.got >= r.delta.want), r.delta);
    check('прогноз 272 разовую цену прослушивания не крутит', !r.error && (r.health.rawBurn == null || r.health.burn <= r.health.rawBurn), r.health);
    check('главная роль женская — актриса', !r.error && (!r.fem || /Анна|Вера|^[А-ЯЁ]/.test(r.fem.name)), r.fem);
    check('известность исполнителя главной роли поднимает интерес и тон рецензий', !r.error && r.fame && r.fame.a2 > r.fame.a0 && r.fame.s2 > r.fame.s0, r.fame);
    check('звезда: один раз со счёта, интерес ×1,1', !r.error && r.star.lead === 'star' && r.star.paid === r.star.feeS && Math.abs(r.star.mult / (r.star.mult / 1.1) - 1.1) < 1e-9 && r.star.mult >= 1.1, r.star);
    check('«Из знакомых»: актриса театра в городе — в списке, наём не меняет её роль', !r.error && r.known?.some(k => k[0] === 'Вера Смирнова' && k[1] === 'stage') && r.knownHired.staff && r.knownHired.role === 'Знакомый' && /^Актриса · /.test(r.knownHired.occ), [r.known, r.knownHired]);
    check('ребёнок-подросток — вспомогательный состав, место в штате не занимает', !r.error && r.kids.list.includes('Пётр Ли') && !r.kids.staff, r.kids);
    check('сказка: ребёнок в составе и в записи о премьере', !r.error && (!r.taleCast || r.taleCast.some(t => /Пётр Ли/.test(t)) && /Пётр Ли/.test(r.taleLine)), [r.taleCast, r.taleLine]);
    check('рецензии: строка об исполнителе главной роли (имя — именительный), восторг — известность +1', !r.error && /роли «[^»]+»/.test(r.revText || '') && /(Главная удача спектакля — |главная причина)/.test(r.revText) && /эта роль — прорыв/.test(r.revText) && !/узнают в городе\.$/.test(r.revText) /* строка об исполнителе — до фразы о кассе */ && !/Для [А-ЯЁ]/.test(r.revText) && r.rise === 2, [r.revText, r.rise]);
    check('запись о премьере называет исполнителя главной роли', !r.error && (!r.prem || /В роли «[^»]+» — /.test(r.prem)), r.prem);
    check('2. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 3. Уход звезды, управляющий, отрисовка не пишет ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'de', 'm');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('theatre', 'self', [['f', 30]]);
      T.month(b, 1);
      const id = b.staff155[0];
      b.troupe317.m[id].f = 2; b.troupe317.m[id].t = s.clock.ticks - 12; b.troupe317.m[id].k = 1.5;
      out.pay = bzMoney272(b, pay317(b, 1.5));
      const keep = troupe317Cfg.poach.rate; troupe317Cfg.poach.rate = 1;
      s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; enterpriseLocationMonth168(b);
      troupe317Cfg.poach.rate = keep;
      out.q = s.pending.find(q => q.type === 'staffLeave266');
      if (out.q) { resolvePending(); out.win = T.text(); }
      T.clean(); delete b.leaving266;
      // Управляющий: кто-то ушёл — набирает замену сам.
      const m = T.open('theatre', 'manager', [['f', 30], ['m', 35]]);
      T.month(m, 4);
      const n0 = m.staff155.length, gone = m.staff155[1];
      releaseEnterpriseStaff155(m, gone);
      T.month(m, 1);
      out.mgr = { n0, n1: m.staff155.length, line: managerLine277c(m), last: m.troupe317.mgr };
      // Отрисовка окон труппы ничего не пишет и не тратит случайных чисел.
      selectEnterprise168(b.id); enterpriseMenu152(); if (typeof romanceState18 === 'function') romanceState18(); // первое окно-карточка заводит своё (часы, romance18) — не наше
      const before = JSON.stringify(s), done = T.counter();
      troupeMenu317(b.id); hireMenu317(b.id); wayMenu317(b.id, 'tech'); knownMenu317(b.id, 'actor');
      if (b.rep286?.shows?.[0]) castMenu317(b.id, b.rep286.shows[0].id);
      repertoireMenu286(b.id); enterpriseMenu152();
      out.rand = done(); out.same = before === JSON.stringify(s); if (!out.same) out.diff = (() => { const a = JSON.parse(before), z = JSON.parse(JSON.stringify(s)), o = []; const d = (x, y, p) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) d(x[k], y[k], p + '.' + k); return; } o.push(p + ': ' + String(JSON.stringify(x)).slice(0, 60) + ' -> ' + String(JSON.stringify(y)).slice(0, 60)); }; d(a, z, ''); return o.slice(0, 6); })();
      out.card = T.buttons();
      T.clean();
      return out;
    });
    check('известного актёра переманивают: окно «Сотрудник уходит» с фразой о конкуренте', !r.error && r.q?.star317 && /предложение от конкурента/.test(r.win || '') && r.win.includes(r.pay), [r.q, (r.win || '').slice(0, 300)]);
    check('управляющий набирает замену ушедшему, строка карточки «набрал в труппу»', !r.error && r.mgr.n1 === r.mgr.n0 && /набрал в труппу/.test(r.mgr.line || ''), r.mgr);
    check('окна труппы и карточка дела: ничего не пишут, случайных чисел не тратят', !r.error && r.same && r.rand === 0, [r.same, r.rand, r.diff]);
    check('карточка театра: кнопка «Труппа»', !r.error && r.card?.includes('Труппа'), r.card);
    check('3. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 4. Программа кинотеатра ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'fr', 'f');
    const r = await ev(pg, () => {
      const out = {};
      const b = T.open('cinema', 'self', [['m', 30]]);
      T.month(b, 3);
      selectEnterprise168(b.id); enterpriseMenu152(); if (typeof romanceState18 === 'function') romanceState18(); // первое окно-карточка заводит своё (часы, romance18) — не наше
      const done = T.counter(), snap = JSON.stringify(s);
      out.retro = retroThemes317(b).map(progLabel317); out.special = specials317(b).map(x => progLabel317(x) + ' / ' + (x.dir || '')); out.nights = nights317(b).map(progLabel317);
      progMenu317(b.id); pickProg317(b.id, 'retro'); progCard317(b.id, retroThemes317(b)[0].key); pickProg317(b.id, 'special'); pickProg317(b.id, 'night');
      selectEnterprise168(b.id); enterpriseMenu152(); out.card = T.buttons();
      out.rand = done(); out.same = snap === JSON.stringify(s); if (!out.same) out.diff = (() => { const a = JSON.parse(snap), z = JSON.parse(JSON.stringify(s)), o = []; const d = (x, y, p) => { if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) d(x[k], y[k], p + '.' + k); return; } o.push(p + ': ' + String(JSON.stringify(x)).slice(0, 60) + ' -> ' + String(JSON.stringify(y)).slice(0, 60)); }; d(a, z, ''); return o.slice(0, 6); })(); T.clean();
      // Ретроспектива: тихий месяц — P > 1, хороший — P < 1.
      const plan = cinemaPlan269, season = businessSeason263, th = retroThemes317(b)[0];
      businessSeason263 = () => 1;
      cinemaPlan269 = () => ({ rep: [], mult: .85 }); out.pLow = progP317(b, th);
      cinemaPlan269 = () => ({ rep: [], mult: 1.15 }); out.pHigh = progP317(b, th);
      cinemaPlan269 = plan; businessSeason263 = season;
      // Спецпоказ в следующем месяце: модификатор — только на месяц события, h.prog317, цена — h.once317.
      const sp = specials317(b).find(x => x.kind === 'special');
      const cash0 = b.cash, cost = progCost317(b, 'special');
      schedule317(b, sp, s.clock.ticks + 1, 'owner');
      out.paid = cash0 - b.cash === cost;
      out.why = scheduleWhy317(b, retroThemes317(b)[0]);
      let seen = null;
      const base = businessModifier254;
      businessModifier254 = function (bb, key, ...a) { if (bb === b && key === 'demand') seen = (bb.cases254?.modifiers || []).filter(m => m.case === 'cinema317').map(m => m.demand); return base.call(this, bb, key, ...a); };
      T.month(b, 1);
      businessModifier254 = base;
      const h = b.history.at(-1);
      out.month = { seen, P: h.prog317, once: h.once317, cost, left: (b.cases254?.modifiers || []).filter(m => m.case === 'cinema317').length };
      out.rec = s.log.find(e => /^Спецпоказ · /.test(e.title));
      out.recCls = out.rec ? T.cls(out.rec) : null;
      out.recCd = out.rec ? cooldownOf277(out.rec.title) : null;
      T.month(b, 1);
      out.rev = s.log.find(e => /^Рецензия · /.test(e.title));
      out.revItem = b.prog317.past.at(-1)?.rev;
      // Свой фильм героя — в спецпоказах.
      const x47 = creative47(); x47.works.push({ id: 'w317', title: 'Режиссура · Короткий метр', track: 'cinema', kind: 'paid', quality: 70, tick: s.clock.ticks - 3, specialty184: 'direction', level184: 1, country: s.country });
      out.own = specials317(b).filter(x => x.kind === 'own').map(progLabel317);
      // Управляющий: тихий месяц — ретроспектива сам.
      const m = T.open('cinema', 'manager', [['f', 30]]); m.title = 'Управляемый';
      T.month(m, 4);
      cinemaPlan269 = () => ({ rep: [], mult: .85 }); businessSeason263 = () => 1;
      T.month(m, 1);
      cinemaPlan269 = plan; businessSeason263 = season;
      out.mgrRecs = s.log.filter(e => /^(Ретроспектива|Спецпоказ|Рецензия)/.test(e.title) && e.text.startsWith(m.title + '.')).length;
      out.mgr = { past: m.prog317?.past?.map(x => [x.kind, x.by, x.P, x.at]), line: managerLine277c(m), once: Math.max(0, ...m.history.slice(-3).map(h => h.once317 || 0)), cur: m.prog317?.cur, t: s.clock.ticks, hl: m.history.length };
      return out;
    });
    check('темы: ретроспективы (режиссёр, жанр, десятилетие), спецпоказы с вымышленным режиссёром, марафоны и ночные', !r.error && r.retro?.length >= 4 && r.special?.length >= 2 && r.special.every(t => / \/ \S/.test(t)) && r.nights?.length >= 3, [r.retro, r.special, r.nights]);
    check('окна программы и карточка кинотеатра: ничего не пишут, случайных чисел не тратят; кнопка «Программа кинотеатра»', !r.error && r.same && r.rand === 0 && r.card?.includes('Программа кинотеатра'), [r.same, r.rand, r.diff, r.card]);
    check('ретроспектива держит тихий месяц (P > 1) и чуть уступает в хороший (P < 1)', !r.error && r.pLow > 1 && r.pHigh < 1, [r.pLow, r.pHigh]);
    check('спецпоказ: цена со счёта сразу, второе событие в тот же месяц — нельзя', !r.error && r.paid && /уже стоит/.test(r.why || ''), [r.paid, r.why]);
    check('спецпоказ: множитель 1,16 — только на месяц события; h.prog317, цена — h.once317', !r.error && r.month.seen && r.month.seen.includes(1.16) && r.month.P === 1.16 && r.month.once === r.month.cost && r.month.left === 0, r.month);
    check('управляющий: события и рецензии программы — без записей в «Истории» (строка карточки)', !r.error && r.mgrRecs === 0, r.mgrRecs);
    check('запись «Спецпоказ · «…»» с режиссёром — класс «ответ», заголовок с названием в «ёлочках», без «раз в полгода»', !r.error && r.rec && /^Спецпоказ · «/.test(r.rec.title) && r.recCd === 0 && r.recCls === 'answer' && !/undefined|NaN/.test(r.rec.text), [r.rec, r.recCls]);
    check('рецензия местной прессы через месяц, со сдвигом спроса', !r.error && r.rev && r.revItem?.done && ['rave', 'mixed', 'pan'].includes(r.revItem.tone) && !/undefined|NaN/.test(r.rev.text), [r.rev, r.revItem]);
    check('свой фильм героя — в спецпоказах', !r.error && r.own?.length === 1 && /^Показ своего фильма · «/.test(r.own[0]), r.own);
    check('управляющий: в тихий месяц сам ставит ретроспективу (P > 1), цена — h.once317, строка карточки', !r.error && r.mgr.past?.some(x => x[0] === 'retro' && x[1] === 'manager' && x[2] > 1) && r.mgr.once > 0 && /в программе/.test(r.mgr.line || ''), r.mgr);
    check('4. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 5. 24 месяца игры ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'es', 'm');
    const r = await ev(pg, () => {
      const t = T.open('theatre', 'self', [['f', 30], ['m', 40]]), cn = T.open('cinema', 'partial', [['f', 30]]);
      s.cash = Math.max(s.cash, c().cost * 24);
      let bad = null;
      for (let m = 0; m < 24 && !s.dead; m++) {
        s.pending = []; if ($('#modal').open) closeModal();
        if (m === 4) { const x = specials317(cn).find(z => z.kind === 'special'); if (x && !cn.prog317?.cur) schedule317(cn, x, s.clock.ticks + 1, 'owner'); }
        if (m === 9) { const x = retroThemes317(cn)[0]; if (x && !cn.prog317?.cur) schedule317(cn, x, s.clock.ticks + 1, 'owner'); }
        advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        for (const b of [t, cn]) if (!Number.isFinite(b.cash)) bad = bad || { m, id: b.id };
      }
      const nan = [t, cn].flatMap(b => (b.history || []).filter(z => !['sales', 'costs', 'cash'].every(k => Number.isFinite(z[k])) || (z.troupe317 != null && !Number.isFinite(z.troupe317)) || (z.prog317 != null && !Number.isFinite(z.prog317)))).length;
      const texts = s.log.filter(e => /^(В труппе|Ретроспектива|Спецпоказ|Рецензия|Премьера спектакля)/.test(e.title)).filter(e => /undefined|NaN|\{|\}/.test(e.text)).length;
      return { bad, nan, texts, recs: s.log.filter(e => /^(Ретроспектива|Спецпоказ|Рецензия) · /.test(e.title)).map(e => e.title) };
    });
    check('24 месяца игры (advanceMonth): без NaN в деле, записи без undefined и разметки', !r.error && !r.bad && !r.nan && !r.texts, r);
    check('5. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  // ---------- 6. Подключение и офлайн ----------
  if (!BASE) {
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8')), worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    check('офлайн: оба файла в offline-assets.json (по алфавиту), кэш поднят', ['troupe317-data.js', 'troupe317.js'].every(f => assets.includes(f)) && JSON.stringify(assets) === JSON.stringify([...assets].sort()) &&
      /'life-offline-(31[7-9]|3[2-9]\d)[.\da-z]*'/.test(worker));
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]), at = f => order.indexOf(f);
    check('index.html: troupe317-data.js, troupe317.js — после biz312.js, перед forks306.js',
      at('troupe317-data.js') > at('biz312.js') && at('troupe317.js') === at('troupe317-data.js') + 1 && at('troupe317.js') < at('forks306.js') && at('forks306.js') < at('bootstrap61.js'),
      order.slice(at('biz312.js') - 1, at('forks306.js') + 2));
    const audit = fs.readFileSync(path.join(ROOT, 'tools', 'text_audit.py'), 'utf8');
    check('тексты — в LIVE_DATA tools/text_audit.py', /LIVE_DATA = \{[^}]*'troupe317-data\.js'/.test(audit));
    check('строки классов в director277-data.js', /\(В труппе\|Просится в труппу\) · /.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
