// Проверки сборки 275.28: свой театр во всех 25 странах (business27528-data.js, fixes27528.js, корни — org271-data.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27528_theatre.js
//   BASE=1 — без business27528-data.js и fixes27528.js (видно, что ловит старое поведение: театр только в двух странах).
//   TABLE=1 — печатает по странам цифры театра и кинотеатра (запуск, аренда, прочие, выработка места, себестоимость).
// Что проверяется:
// • в каждой из 25 стран в «Театры и культурные площадки» есть театр (профиль bzKind272 «theatre»), а в окне выбора
//   специализации — его кнопка; прежние BZ001…BZ148 на месте (id, страна, имя, вид — как в business-catalog253.js), новые
//   id — с BZ149, по одному на страну, где театра не было; у Великобритании и Испании нового нет;
// • названия: у каждого театра ≥ 3 корня варианта, все — корни, одобренные для типа работодателя «Театр» этой страны;
// • события 254 театра (E0145, E0146) приходят и новым театрам; E0146 у театра — про спектакли, у кинотеатра — «Показ…»;
// • вид по имени без учёта регистра; подсказки на кнопках названия театра — только о театре, «вариант владелицы» — нигде;
// • экономика — театральная: себестоимость около 16% (не кинопрокатные 47%), цены от индекса страны, все числа конечны;
// • театр в 4 странах (Канада, Россия, Япония, Марокко — из поздних 11) живёт 24 полных месяца игры (advanceMonth):
//   нет NaN в истории дела и деньгах, выручка и расходы в разумных пределах, статус bzStatus272 — из известных уровней;
// • ошибок на странице нет; файлы подключены по порядку и есть в офлайн-кэше.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const ALL = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны; 362: у kz каталог дела 253, кинотеатр и театр — с Д3 */;
const OLD = JSON.parse(fs.readFileSync(path.join(ROOT, 'business-catalog253.js'), 'utf8').match(/const businessCatalog253=(\[.*?\]);/)[1]);
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="(business27528-data|business362-data|business372-data|fixes27528)\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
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
async function life(pg, country, age = '18') {
  await pg.evaluate(([c, a]) => {
    if (!document.querySelector('#country')) intro();
    for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, age]);
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.illness = null; s.skill = 60; s.age = 30; // как в verify272_business: без работы и учёбы неделя 276 не спрашивает
  });
}

(async () => {
  console.log(BASE ? 'BASE: без business27528-data.js и fixes27528.js' : 'код: business27528-data.js + fixes27528.js');
  const browser = await chromium.launch();

  // ---------- 1. Каталог, профиль, корни названий, события 254, цифры ----------
  {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, 'ca');
    const r = await pg.evaluate(ALL => {
      const out = { per: {}, table: [] }, keep = s.country;
      for (const cc of ALL) {
        s.country = cc;
        const entries = enterpriseEntries253('culture253');
        const th = entries.filter(([k]) => bzKind272({ type: 'culture253', specialty: k }) === 'theatre');
        const cin = entries.filter(([k]) => bzKind272({ type: 'culture253', specialty: k }) === 'cinema');
        const row = { theatres: th.map(([k, l]) => k + ' ' + l), cinemas: cin.length };
        if (th.length) {
          const id = th[0][0], c = orgCountry271(cc);
          const roots = businessRoots271(cc, 'culture253', id, 'v');
          row.roots = roots.length;
          row.bound = roots.filter(x => x.biz?.has(id)).length;
          row.typeTheatre = roots.filter(x => x.biz?.has(id)).every(x => x.typeSet?.has('Театр'));
          row.names = businessNames271(cc, 'culture253', id, 0, 3, [], 'v').map(n => n.name);
          row.optionBound = !!c?.bizOptions?.has(id);
          const city = countries[cc].city;
          const m = enterpriseMarket165({ type: 'culture253', specialty: id, country: cc, city }), q = enterpriseQuote152('culture253', id);
          const mc = cin.length ? enterpriseMarket165({ type: 'culture253', specialty: cin[0][0], country: cc, city }) : null, qc = cin.length ? enterpriseQuote152('culture253', cin[0][0]) : null;
          const W = countries[cc].wage / 12;
          const unit = bz => { const b = { type: 'culture253', specialty: bz, country: cc, city }; return businessUnit263(b); };
          row.econ = { variable: m.variable, cinVariable: mc?.variable, finite: [m.rent, m.overhead, m.wage, m.startup, q.fee, q.reserve, unit(id)].every(Number.isFinite) };
          out.table.push({ cc, name: th[0][1], W: Math.round(W), start: Math.round((q.fee + q.reserve) / W * 10) / 10, rent: Math.round(m.rent / W * 100) / 100, over: Math.round(m.overhead / W * 100) / 100,
            unit: unit(id), varPct: Math.round(m.variable * 100),
            cStart: qc ? Math.round((qc.fee + qc.reserve) / W * 10) / 10 : null, cUnit: cin.length ? unit(cin[0][0]) : null, cVarPct: mc ? Math.round(mc.variable * 100) : null });
        }
        out.per[cc] = row;
      }
      s.country = keep;
      out.catalog = businessCatalog253.map(b => [b.id, b.country, b.name, b.type]);
      out.e254 = ['E0145', 'E0146'].map(id => businessIndex254[id]?.businesses || []);
      out.newIds = typeof theatres27528 !== 'undefined' ? theatres27528.map(b => b.id) : [];
      // Тексты E0146 по виду: у театра — спектакли, у кинотеатра — показы (подмена строк профиля 272).
      const thB = { type: 'culture253', specialty: 'BZ159' }, cinB = { type: 'culture253', specialty: 'BZ075' }, e = businessIndex254.E0146, pl = businessPlans254.attendance;
      out.e146 = { th: [e.title, ...e.choices.map(c => c.label), pl[0][3], pl[1][3], pl[1][4]].map(x => bzText272(thB, x)),
        uk: bzText272({ type: 'culture253', specialty: 'BZ023' }, e.title), cin: [businessIndex254.E0250.title, ...businessIndex254.E0250.choices.map(c => c.label)].map(x => bzText272(cinB, x)) };
      // Вид по имени — без учёта регистра: «Старый кинотеатр» — кинотеатр.
      businessById253.X27528 = { id: 'X27528', name: 'Старый кинотеатр', type: 'culture253', country: 'Канада' };
      out.lowerCinema = bzKind272({ type: 'culture253', specialty: 'X27528' }) + ' ' + cinemaBusiness269({ type: 'culture253', specialty: 'X27528' });
      delete businessById253.X27528;
      // Подсказки на кнопках названия театра: только о театре; служебных «вариант владелицы» нет ни у кого.
      out.gloss = []; out.owner = [];
      for (const cc of ALL) {
        const c = orgCountry271(cc);
        for (const r of c.roots) if (/владелиц/.test(r.gloss || '')) out.owner.push(cc + ' ' + r.root);
        s.country = cc;
        const id = enterpriseEntries253('culture253').find(([k]) => bzKind272({ type: 'culture253', specialty: k }) === 'theatre')?.[0];
        if (!id) continue;
        const n = businessRoots271(cc, 'culture253', id).length;
        for (const x of businessNames271(cc, 'culture253', id, 0, n)) if (x.gloss) out.gloss.push(cc + ' ' + x.name + ': ' + x.gloss);
      }
      s.country = keep;
      // Окно «Театры и культурные площадки» в Канаде: кнопка театра есть.
      s.cash = 1e9; enterpriseSpecialtyMenu153('culture253');
      out.menu = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim());
      if ($('#modal').open) closeModal();
      return out;
    }, ALL);
    const missing = ALL.filter(cc => !r.per[cc].theatres.length);
    check('в каждой из 25 стран в «Театры и культурные площадки» есть театр (профиль «театр»)', !missing.length, missing.join(' '));
    check('и кинотеатр в каждой стране остался', ALL.every(cc => r.per[cc].cinemas === 1), ALL.filter(cc => r.per[cc].cinemas !== 1));
    check('в каждой стране ровно один театр', ALL.every(cc => r.per[cc].theatres.length === 1), ALL.filter(cc => r.per[cc].theatres.length !== 1).map(cc => cc + ': ' + r.per[cc].theatres.join(', ')));
    check('Канада: в окне специализаций есть кнопка театра', r.menu.some(l => /театр|сцен|студия/i.test(l) && !/Кинотеатр/.test(l)), r.menu);
    const same = OLD.every((b, i) => JSON.stringify(r.catalog[i]) === JSON.stringify([b.id, b.country, b.name, b.type]));
    check('прежние BZ001…BZ148 на месте: id, страна, имя, вид и порядок как в business-catalog253.js', same && OLD.length === 148);
    const fresh = r.catalog.slice(148, 171) /* 362: после BZ171 — варианты дела kz (BZ172…BZ178), см. verify362_kz */;
    check('новые id — BZ149…BZ171 подряд, уникальные, culture253', fresh.length === 23 && r.catalog[171]?.[0] === 'BZ172' && fresh.every((b, i) => b[0] === 'BZ' + (149 + i) && b[3] === 'culture253') && new Set(r.catalog.map(b => b[0])).size === r.catalog.length, fresh.map(b => b[0]));
    check('у Великобритании и Испании нового театра нет (BZ023, BZ038)', r.per.uk.theatres[0]?.startsWith('BZ023') && r.per.es.theatres[0]?.startsWith('BZ038'), [r.per.uk.theatres, r.per.es.theatres]);
    const TH = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs', 'names271', 'theatre27528.json'), 'utf8')).variants;
    check('docs/names271/theatre27528.json (корни названий) совпадает с каталогом: id и имя по стране', BASE || fresh.every(b => { const cc = ALL.find(k => r.per[k].theatres[0]?.startsWith(b[0] + ' ')); return cc && TH[cc]?.id === b[0] && TH[cc]?.name === b[2]; }) && Object.keys(TH).length === fresh.length + 5 && TH.kz?.id === 'BZ178' /* 362 */ && TH.ke?.id === 'BZ186' /* 372 */ && TH.ar?.id === 'BZ194' /* 376 */ && TH.ae?.id === 'BZ201' /* 387 */ && TH.ph?.id === 'BZ208' /* 399 */, Object.keys(TH).length);
    check('в названиях новых театров нет «Кинотеатр»', fresh.every(b => !/Кинотеатр/.test(b[2])), fresh.map(b => b[2]));
    const fewRoots = ALL.filter(cc => r.per[cc].theatres.length && !(r.per[cc].bound >= 3 && r.per[cc].optionBound));
    check('названия: у театра каждой страны ≥ 3 корня своего варианта (bizOptions)', !fewRoots.length, fewRoots.map(cc => cc + ': ' + r.per[cc].bound));
    const notTheatre = ALL.filter(cc => r.per[cc].theatres.length && !r.per[cc].typeTheatre && !['uk', 'es'].includes(cc));
    check('названия новых театров — корни, одобренные для типа «Театр» этой страны', !notTheatre.length, notTheatre);
    check('выбор названия — три корня без undefined', ALL.every(cc => !r.per[cc].theatres.length || r.per[cc].names.length === 3 && r.per[cc].names.every(n => n && !/undefined|NaN/.test(n))), ALL.map(cc => r.per[cc].names));
    check('события 254 театра (E0145, E0146) приходят и новым театрам', r.newIds.length === 28 /* 362: kz BZ178; 372: ke BZ186; 376: ar BZ194; 387: ae BZ201; 399: ph BZ208 */ && r.e254.every(list => r.newIds.every(id => list.includes(id)) && list.includes('BZ023')), r.e254);
    const badEcon = ALL.filter(cc => r.per[cc].econ && !(r.per[cc].econ.finite && r.per[cc].econ.variable < .25 && r.per[cc].econ.cinVariable === .47));
    check('экономика театра: себестоимость около 16% (каталог 253, у кинотеатра 47%), все цифры конечны', !badEcon.length, badEcon.map(cc => [cc, r.per[cc].econ]));
    check('E0146 у театра: «Спектакль собрал меньше зрителей», кнопки «Реклама» / «Играть реже», итоги про спектакли',
      BASE || JSON.stringify(r.e146.th) === JSON.stringify(['Спектакль собрал меньше зрителей', 'Реклама', 'Играть реже', 'Реклама вышла: спрос на следующие спектакли вырос.', 'Играете реже: следующие три месяца — меньше спектаклей.', 'Играть реже не вышло: минимум спектаклей прописан в договоре с труппой.']) && r.e146.uk === 'Спектакль собрал меньше зрителей', r.e146);
    check('E0146 у кинотеатра: «Показ собрал меньше зрителей», кнопки прежние', BASE || JSON.stringify(r.e146.cin) === JSON.stringify(['Показ собрал меньше зрителей', 'Реклама', 'Меньше сеансов']), r.e146.cin);
    check('кинотеатр по имени — без учёта регистра («Старый кинотеатр»)', BASE || r.lowerCinema === 'cinema true', r.lowerCinema);
    check('подсказки названий: служебных «вариант владелицы» нет', !r.owner.length, r.owner.slice(0, 5));
    check('подсказки на кнопках названия театра — о театре или сцене (не «больницы, школы, отели», не «кинотеатр 1920-х»)', BASE || r.gloss.every(g => !/больниц|отел|гостиниц|кинотеатр|кафе|школ|заводы/.test(g.split(': ').slice(1).join(': ')) || /(^|[^а-яё])(театр|сцен)/i.test(g.split(': ').slice(1).join(': '))) && r.gloss.length > 50, r.gloss.filter(g => /больниц|отел|кинотеатр/.test(g) && !/(^|[^а-яё])(театр|сцен)/i.test(g.split(': ').slice(1).join(': '))).slice(0, 5));
    const t = r.table;
    check('цифры театра в средних зарплатах страны одного порядка во всех странах (запуск, выработка)', t.length === ALL.length && t.every(x => x.start > 3 && x.start < 60 && x.unit > 1 && x.unit < 12), t.filter(x => !(x.start > 3 && x.start < 60 && x.unit > 1 && x.unit < 12)));
    if (process.env.TABLE) {
      console.log('страна  театр                        W/мес   запуск+резерв(W)  аренда(W) прочие(W) выработка места(W) себест. | кинотеатр: запуск(W) выработка(W) себест.');
      for (const x of t) console.log(`${x.cc.padEnd(4)}  ${x.name.padEnd(26)} ${String(x.W).padStart(8)}  ${String(x.start).padStart(8)}  ${String(x.rent).padStart(12)} ${String(x.over).padStart(8)} ${String(x.unit).padStart(12)} ${String(x.varPct).padStart(10)}% | ${String(x.cStart).padStart(8)} ${String(x.cUnit).padStart(10)} ${String(x.cVarPct).padStart(8)}%`);
    }
    check('1. без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 2. Театр живёт 24 полных месяца игры ----------
  for (const cc of ['ca', 'ru', 'jp', 'ma', 'kz']) {
    const { pg, ctx, errors } = await open(browser);
    await life(pg, cc);
    const r = await pg.evaluate(() => {
      const out = {};
      s.cash = 1e9;
      const entry = enterpriseEntries253('culture253').find(([k]) => bzKind272({ type: 'culture253', specialty: k }) === 'theatre');
      if (!entry) return { none: true };
      out.id = entry[0];
      if (!startEnterprise152('culture253', 'Проверка', entry[0])) return { none: true, id: entry[0] };
      const b = s.enterprise152;
      // Владелец сам и один сотрудник (как в стенде): люди города, без найма.
      const p = { id: 'v27528-' + Math.random().toString(36).slice(2), name: 'Анна Ли', role: 'Знакомый', alive: true, age: 30, gender: 'f', country: b.country, city18: b.city, privateCash: 0, bond: 40, memories: [], trait: ['', ''], inner: { trust: 50, affection: 50, strain: 0, desire: 0 } };
      s.people.push(p); b.staff155 = [p.id];
      // Приживаемость места (0.45–1.45 при открытии) — средняя: место-неудачник может закрыться за полгода, как любое дело.
      b.fit263 = 1;
      s.cash = c().cost * 24;
      out.kind = bzKind272(b); out.profile = bzProfile272(b).name;
      const W = countries[s.country].wage / 12, statuses = [], levels = Object.keys(bzRank272);
      let bad = null;
      for (let m = 0; m < 24 && !s.dead; m++) {
        s.pending = []; if ($('#modal').open) closeModal();
        advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        if (!Number.isFinite(s.cash) || !Number.isFinite(b.cash)) bad = bad || { m, cash: s.cash, bcash: b.cash };
        const st = bzStatus272(b); statuses.push(st ? st.level : '-');
        if (st && (!levels.includes(st.level) || /undefined|NaN/.test(st.label + st.text))) bad = bad || { m, st };
        if (b.status !== 'active') break;
      }
      const h = b.history || [];
      out.months = h.length; out.status = b.status; out.statuses = statuses.join(' '); out.has312 = typeof biz312Cfg !== 'undefined'; /* 312: удары и первый год по стране — дело может закрыться и в первый год */
      out.nan = h.filter(x => !['sales', 'costs', 'cash'].every(k => Number.isFinite(x[k]))).length;
      out.salesW = h.map(x => +(x.sales / W).toFixed(2)); out.costsW = h.map(x => +(x.costs / W).toFixed(2));
      out.bad = bad;
      out.final = !!b.final272; out.stFinal = bzStatus272(b)?.level === 'final';
      selectEnterprise168(b.id); enterpriseMenu152(); out.card = document.querySelector('#modal')?.innerText || ''; if ($('#modal').open) closeModal();
      out.panel = typeof enterprisePanel152 === 'function' ? String(enterprisePanel152()) : '';
      return out;
    });
    if (r.none) { check(cc + ': театр открылся', false, r); await ctx.close(); continue; }
    check(cc + ': театр открылся, профиль «театр»', r.kind === 'theatre' && r.profile === 'театр', [r.id, r.kind, r.profile]);
    // 286: театр, который не меняет репертуар (спектакли стареют), может закрыться и раньше — тогда только законным путём:
    // после предупреждения «Дело может закрыться» (final в статусах) и не раньше года (312: с третьего месяца — удар и
    // первый год по стране, biz312.js).
    check(cc + ': 24 месяца без NaN в истории дела и деньгах', !r.nan && !r.bad && (r.months >= 20 || r.status === 'closed' && r.months >= (r.has312 ? 3 : 12) && /\bfinal\b/.test(r.statuses || '')), { nan: r.nan, bad: r.bad, months: r.months, status: r.status, statuses: r.statuses });
    const mx = a => Math.max(...a), mn = a => Math.min(...a);
    check(cc + ': выручка и расходы в разумных пределах (0…15 средних зарплат в месяц, расходы > 0)', r.salesW.length && mx(r.salesW) < 15 && mn(r.salesW) >= 0 && mn(r.costsW) > 0 && mx(r.costsW) < 15 && mx(r.salesW) > 0.3,
      { sales: r.salesW, costs: r.costsW });
    check(cc + ': статус bzStatus272 — из известных уровней; «закроется» только с окном final272', r.stFinal === r.final, { statuses: r.statuses, final: r.final });
    check(cc + ': карточка дела без undefined/NaN', r.card.length > 50 && !/undefined|NaN/.test(r.card) && !/undefined|NaN/.test(r.panel), r.card.slice(0, 300));
    if (process.env.TABLE) console.log('     ', cc, r.id, 'выручка (W):', r.salesW.join(' '), '\n      расходы (W):', r.costsW.join(' '), '\n      статусы:', r.statuses);
    check(cc + ': без ошибок страницы', !errors.length, errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  // ---------- 3. Подключение и офлайн ----------
  if (!BASE) {
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8')), worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    check('офлайн: оба файла в offline-assets.json, кэш поднят', ['business27528-data.js', 'fixes27528.js'].every(f => assets.includes(f)) && /'life-offline-(27[5-9]|2[89]\d|3\d\d)[.\da-z]*'/ /* 282: и 28x */.test(worker.split('\n')[2] || ''));
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]), at = f => order.indexOf(f);
    check('index.html: данные сразу после business-catalog253.js, fixes27528.js перед windows273.js, ?v=275.28',
      at('business27528-data.js') === at('business-catalog253.js') + 1 && at('fixes27528.js') > 0 && at('fixes27528.js') < at('windows273.js') &&
      /business27528-data\.js\?v=275\.28/.test(INDEX) && /fixes27528\.js\?v=275\.28/.test(INDEX) && /org271-data\.js\?v=(275\.28|3[5-9]\d)/.test(INDEX));
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
