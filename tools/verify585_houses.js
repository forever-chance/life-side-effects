// Проверки сборки 585 «Цены домов в новых странах»: цены каталога домов houseCatalog41 — в валюте своей страны.
//   node tools/verify585_houses.js           — с индексом цен 294
//   INF=off node tools/verify585_houses.js   — без индекса
//   BASE=1 — house-catalog41.js из REF (по умолчанию bae2cc73 — сборка перед 585): цены поздних стран в евро — раздел 1 падает.
//   CAT=файл — проверить другой house-catalog41.js (так tools/verify585_mutations.js проверяет сам тест на порченых данных).
//   ONLY=0,1,2,3 — только эти разделы (2 — браузер, 3 — вся игра в node без браузера, tools/lib/vmgame585.js).
//   CC=za,id — раздел 3 только по этим странам (по умолчанию все из реестра, несколько минут).
// Разделы: 0 — подключение (?v=585, кэш 317.459 и новее, CHANGES-585, CLAUDE.md);
// 1 — данные без браузера (vm): у каждой страны каталога цена метра и аренда — того же порядка, что у городов economy97
//     (в валюте страны); копия чужих картинок — в отношении расходов стран (countries[cc].cost), а не курсов в евро;
//     строки по картинкам homeArt95 — от расходов страны в её валюте; у каждой страны реестра есть строки каталога;
//     каждая из строк отдельно: исходные 140 — как в снимке tools/lib/houses585.json, расчётные 220 — точно по формуле
//     (покупка, аренда, комната); отклонения одной строки от своих соседей — списком, медианы страны их не скрывают;
// 2 — браузер, ЮАР: stableHome59 (запасной путь — своё жильё без объявления) в рандах того же порядка, что объявления
//     housingQuote97, у всех стран каталога; старое сохранение — p.price и listing41 после открытия те же; прогноз сдачи = факт;
// 3 — без браузера: та же жизнь с прежним каталогом и новым совпадает побайтово (кроме хранимых цен показанного жилья);
//     объявления всех городов те же; покупка, продажа, аренда, ипотека, покупка жилья близкими; жильё без объявления —
//     в валюте страны, пересчёт в другую страну один раз; сохранение с прежним каталогом открывается без изменения цен.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'bae2cc73' /* 585: main перед 585 */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const CAT = BASE ? git('house-catalog41.js') : process.env.CAT ? fs.readFileSync(process.env.CAT, 'utf8') : local('house-catalog41.js');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
// Порог: цена метра и аренда каталога к economy97 первого города — от 0,15 до 4 (у первых 14 стран 0,35–1,7, ошибка в валюте даёт 1/курс).
const LO = .15, HI = 4;
function loadData() {
  const ctx = { console, Math, JSON, Object, Array }; ctx.window = ctx; vm.createContext(ctx);
  const run = (t, f) => vm.runInContext(t.replace(/^(const|let) (\w+)\s*=/mg, 'var $2='), ctx, { filename: f });
  for (const f of ['countries-registry.js', 'expansion95.js', 'economy97.js']) run(local(f), f);
  const g = local('game.js'), a = g.indexOf('const countries={'), b = g.indexOf('const traits=');
  run(g.slice(a, b), 'game.js');
  run(CAT, 'house-catalog41.js');
  return { cat: vm.runInContext('houseCatalog41', ctx), eco: vm.runInContext('economy97', ctx), C: vm.runInContext('countries', ctx), E: vm.runInContext('expansion95', ctx), art: vm.runInContext('typeof homeArt95==="undefined"?[]:homeArt95', ctx), known: vm.runInContext('countryRegistry356.known', ctx) };
}
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const srcOf = r => (String(r.image || '').match(/houses\/([a-z]{2})[_-]/) || [])[1];

// ---------- каждая строка каталога отдельно ----------
const SNAP = JSON.parse(local('tools/lib/houses585.json'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Доли годовых расходов: нижняя и верхняя граница покупки, аренды в месяц и комнаты; множитель — класс картинки.
const SHARE = { flat: { purchase: [4, 13], rent: [.023, .067] }, house: { purchase: [7, 20], rent: [.033, .09] } }, ROOM = [.012, .031], TIER = { low: .7, mid: 1, high: 1.45 };
// Ожидаемые цены всех строк — заново от снимка и расходов страны, без кода house-catalog41.js.
function expected(cost) {
  const out = new Map(), put = (id, purchase, rent, roomRent) => out.set(id, { purchase, rent, roomRent });
  for (const [id, , , purchase, rent, roomRent] of SNAP.rows) put(id, purchase, rent, roomRent);
  const art = (from, to) => { for (const [id, cc, kind, tier] of SNAP.art) if (cc === from) { const v = a => a.map(n => Math.round(n * cost[to] * TIER[tier])); put(id.replace('house-' + from + '-', 'house-' + to + '-'), v(SHARE[kind].purchase), v(SHARE[kind].rent), v(ROOM)); } };
  const copy = (from, to, buy, let_ = buy, step = 1) => { for (const [id, r] of [...out]) if (id.startsWith('house-' + from + '-')) { const v = (a, m) => a.map(n => Math.round(n * m / step) * step); put(id.replace('house-' + from + '-', 'house-' + to + '-'), v(r.purchase, buy), v(r.rent, let_), v(r.roomRent, let_)); } };
  for (const cc of new Set(SNAP.art.map(a => a[1]))) art(cc, cc);
  art('eg', 'ae'); art('id', 'ph'); art('au', 'nz');
  copy('ru', 'kz', 2, 2.4, 1000); copy('mx', 'ar', 5.3, 2.43); copy('mx', 'pe', .158, .105);
  for (const cc of ['ke', 'ng', 'jm']) copy('za', cc, cost[cc] / cost.za);
  copy('kz', 'mn', cost.mn / cost.kz);
  return out;
}
// Строка против медианы своей страны и вида. Границы — с запасом к нынешнему разбросу (в скобках).
const ROWS = [
  ['нижняя цена метра', r => r.purchase[0] / r.area[0], .35, 1.8] /* 0,43–1,45 */,
  ['верхняя цена метра', r => r.purchase[1] / r.area[1], .35, 1.8] /* 0,43–1,45 */,
  ['нижняя аренда к цене', r => r.rent[0] / r.purchase[0], .75, 1.5] /* 0,88–1,31 */,
  ['верхняя аренда к цене', r => r.rent[1] / r.purchase[1], .93, 1.07] /* 0,97–1,02 */,
  ['нижняя комната к аренде', r => r.roomRent[0] / r.rent[0], .45, 2.1] /* 0,57–1,73 */,
  ['верхняя комната к аренде', r => r.roomRent[1] / r.rent[1], .5, 1.8] /* 0,65–1,46 */,
];
function oddRows(cat) {
  const out = [], groups = {};
  for (const r of cat) (groups[r.country + ' ' + r.kind] ??= []).push(r);
  for (const list of Object.values(groups)) for (const [name, f, lo, hi] of ROWS) {
    const m = med(list.map(f));
    for (const r of list) { const k = f(r) / m; if (!(k >= lo && k <= hi)) out.push(r.id + ': ' + name + ' ×' + k.toFixed(2)); }
  }
  return out;
}

// Хранимые цены жилья без объявления (stableHome59): при том же зерне только они и вправе отличаться от прежнего каталога.
const SHOWN = /(home59\.listing|display59\.listing|property\.listing41)\.(purchase|rent)$/;
function diff(a, b, at, out) {
  if (out.length > 5 || Object.is(a, b)) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], at + '.' + k, out);
  else if (!SHOWN.test(at)) out.push(at + ': ' + String(a).slice(0, 40) + ' → ' + String(b).slice(0, 40));
  return out;
}
const LIVE3 = `(()=>{for(let i=0;i<3;i++){s.pending=[];if($('#modal').open)closeModal();advanceMonth();}s.pending=[];if($('#modal').open)closeModal();return JSON.stringify(s)})()`;
// Объявления всех городов страны и жильё, которое покупают близкие (makeHouse41 → housingQuote97).
const MARKET3 = `(()=>{const out=[];s.age=30;ensureHome();
  for(const city of cities[s.country])for(const [op,kind] of [['rent','room'],['rent','flat'],['rent','house'],['buy','flat'],['buy','house']]){const m=market41(op,kind,city);out.push([city,op,kind,m&&m.listings]);}
  const p=parents17()[0];if(p){p.age=40;p.privateCash=1e13;const z=estates58();z.assets=[];z.purchases={};npcPropertyBuy58(p);out.push(['npc',z.assets.map(a=>[a.property.price,a.property.listing41.rent]),p.privateCash]);}
  return JSON.stringify(out)})()`;
// Покупка за накопления → сдача → продажа; съём; ипотека. Всё в валюте страны, без пересчётов.
const DEALS3 = `(()=>{const o={},city=cities[s.country][0];s.age=30;s.cash=1e13;ensureHome();
  const quiet=()=>{s.pending=[];if($('#modal').open)closeModal();};
  const buy=market41('buy','flat',city).listings[0];let c=s.cash;o.bought=buyHouse41(buy);const p=s.properties.at(-1);
  o.buy=[c-s.cash,buy.purchase*1.03];o.value=[propertyValue(p),buy.purchase];o.letting=[propertyRental41(p),buy.rent];
  o.yield=12*buy.rent/buy.purchase;o.years=buy.purchase/vacancyWage97(s.country,city);
  let opts;const sh=show;show=(t,x,list)=>{opts=list};sellMenu(p.id);show=sh;c=s.cash;opts[0].fn();o.sell=[s.cash-c,buy.purchase*.95];o.left=s.properties.length;quiet();
  const rent=market41('rent','flat',city).listings[0],q=houseMoveQuote41(rent);c=s.cash;o.rented=rentHouse41(rent);quiet();
  o.deposit=[q.deposit,rent.rent*depositTerms43(s.country).months];o.rent=[c-s.cash,q.needed];o.held=[s.housing.deposit,q.deposit];o.home=[homeCost(),rent.rent];
  s.job={title:'Проверка',salary:buy.purchase*3,workplace:{country:s.country,city,area:'center'}};
  const m=market41('buy','house',city).listings[0],x=mortgageQuote43(m,.2,20,false);o.reasons=x.reasons;c=s.cash;o.mortgaged=mortgageBuy43(m,.2,20,false);
  const d=s.debts.at(-1);o.down=[c-s.cash,m.purchase*.23];o.principal=[d.balance,m.purchase*.8];o.payment=[d.payment,installment(m.purchase*.8,mortgageRates43[s.country],240)];quiet();
  return JSON.stringify(o)})()`;
// Жильё без объявления: живёте в своём (currentHome59 даёт listing41), потом съезжаете и сдаёте; и то же из другой страны.
const LEGACY3 = `(()=>{const o={},cc=s.country,city=cities[cc][0];s.age=30;s.cash=1e13;ensureHome();
  const p={id:'v585-old',country:cc,city,area:'suburb',kind:'flat',price:housingQuote97(cc,city,'suburb',60,.5).purchase,rented:false};s.properties=[p];
  Object.assign(s.housing,{country:cc,city,area:'suburb',mode:'own',active:true,propertyId:p.id,occupant:null});currentHome59();
  // К рынку — медиана девяти квартир: одна случайная и при верной валюте бывает вчетверо дороже (ru).
  const l=p.listing41,ix=idx294(cc,'h'),med=a=>a.sort((x,y)=>x-y)[a.length>>1];
  const ks=[...Array(9).keys()].map(i=>{const q=stableHome59(cc,city,'suburb','v585:'+i,'flat'),m=housingQuote97(cc,city,'suburb',q.areaM2,.5);return [q.purchase*ix/m.purchase,q.rent*ix/m.rent];});
  o.each=ks.flat();o.k=[med(ks.map(k=>k[0])),med(ks.map(k=>k[1]))];
  Object.assign(s.housing,{mode:'rent',propertyId:null});p.rented=true;
  // Бывают простои и ремонт: берём первый месяц, на который прогноз обещает аренду.
  const quiet=()=>{s.pending=[];if($('#modal').open)closeModal();},rentRow=()=>at27514(1,()=>lines27514().inc.find(x=>x.id==='rentout'));
  for(let i=0;i<8&&!(rentRow()?.v>0);i++){quiet();advanceMonth();}
  quiet();o.fc=rentRow()?.v||0;const t0=tax266().rent;advanceMonth();o.fact=(tax266().rent-t0)/.92;quiet();
  o.local=[propertyRental41(p),l.rent*hRatio294(p)];const away=cc==='de'?'us':'de';s.country=away;
  o.away=[propertyRental41(p),l.rent*fxRate86(cc,away)*hRatio294(p)];o.awayValue=[propertyValue(p),p.price*fxRate86(cc,away)*hRatio294(p)];
  const far=stableHome59(cc,city,'suburb',p.id,'flat');s.country=cc;const near=stableHome59(cc,city,'suburb',p.id,'flat');o.same=[far.purchase,near.purchase,far.rent,near.rent];
  return JSON.stringify(o)})()`;
const FIXED = ['ae', 'au', 'eg', 'id', 'in', 'jm', 'ke', 'ma', 'ng', 'no', 'nz', 'ph', 'pl', 'th', 'tr', 'za'];
const near = a => Array.isArray(a) && Math.abs(a[0] - a[1]) <= Math.max(1, Math.abs(a[1])) * 1e-6;

async function section3() {
  const { load } = require('./lib/vmgame585');
  const before = git('house-catalog41.js');
  if (!before || !CAT) return check(false, '3. нет house-catalog41.js из ' + REF);
  // A и B проходят строго одни и те же шаги (иначе сравнивать нечего); сделки — в отдельной игре C.
  const A = load({ 'house-catalog41.js': before }), B = load({ 'house-catalog41.js': CAT }), C = load({ 'house-catalog41.js': CAT });
  check(!A.errors.length && !B.errors.length && !C.errors.length, '3. игра загружается в node', [...A.errors, ...B.errors, ...C.errors].slice(0, 3));
  // Сравнение не пустое: каталоги различаются ровно у тех стран, которые чинит 585.
  const rowsOf = g => JSON.parse(g.run(`JSON.stringify(houseCatalog41.reduce((o,r)=>((o[r.country]??=[]).push([r.id,r.purchase,r.rent,r.roomRent]),o),{}))`)), ra = rowsOf(A), rb = rowsOf(B);
  const changed = Object.keys(rb).filter(cc => !same(ra[cc], rb[cc])).sort();
  check(same(changed, FIXED), '3. прежний и новый каталог различаются у ' + FIXED.length + ' стран, которые чинит 585, и только у них', changed.join(','));
  const all = B.run('countryRegistry356.known.slice()');
  const list = process.env.CC ? process.env.CC.split(',') : all;
  const bad = { life: [], market: [], deals: [], legacy: [] }, table = [], extreme = [];
  // Игра печатает ошибки отрисовки в пустышку — в проверках денег они не нужны.
  // console.warn — 275: без CompressionStream в node запись идёт без сжатия.
  const { error, warn } = console; let logged = 0; console.error = () => { logged++; }; console.warn = () => {};
  try {
    for (const cc of list) {
      try {
        A.born(cc); B.born(cc);
        const d = diff(JSON.parse(A.run(LIVE3)), JSON.parse(B.run(LIVE3)), 's', []);
        if (d.length) bad.life.push(cc + ': ' + d.join('; '));
        A.born(cc, 586, 'high'); B.born(cc, 586, 'high');
        if (A.run(MARKET3) !== B.run(MARKET3)) bad.market.push(cc);
        C.born(cc);
        const o = JSON.parse(C.run(DEALS3));
        const wrong = ['buy', 'value', 'letting', 'sell', 'deposit', 'rent', 'held', 'home', 'down', 'principal', 'payment'].filter(k => !near(o[k]));
        if (!o.bought || !o.rented || !o.mortgaged || o.left !== 0 || wrong.length) bad.deals.push(cc + ': ' + wrong.join(',') + ' ' + JSON.stringify(o));
        C.born(cc);
        const l = JSON.parse(C.run(LEGACY3));
        const ok = l.k.every(k => k >= LO && k <= HI) && l.fc > 0 && Math.abs(l.fc - l.fact) < Math.max(1, l.fc * 1e-6) && near(l.local) && near(l.away) && near(l.awayValue) && l.same[0] === l.same[1] && l.same[2] === l.same[3];
        for (const [i, k] of l.each.entries()) if (!(k >= LO && k <= HI)) extreme.push(cc + ' ' + (i % 2 ? 'аренда' : 'покупка') + ' ×' + k.toFixed(2));
        if (!ok || !l.each.every(k => k >= .05 && k <= 15)) bad.legacy.push(cc + ' ' + JSON.stringify(l));
        table.push(cc + ' ' + o.years.toFixed(1) + '/' + (o.yield * 100).toFixed(1) + '%');
      } catch (e) { bad.life.push(cc + ': ' + String(e.message).slice(0, 200)); }
    }
  } finally { console.error = error; console.warn = warn; }
  const n = list.length;
  check(!bad.life.length, '3. жизнь с прежним и новым каталогом совпадает (' + n + ' стран, 3 месяца)', bad.life);
  check(!bad.market.length, '3. объявления всех городов и покупка жилья близкими не изменились', bad.market);
  check(!bad.deals.length, '3. покупка, сдача, продажа, аренда, ипотека — суммы объявления в валюте страны', bad.deals);
  check(!bad.legacy.length, '3. жильё без объявления: в валюте страны, прогноз сдачи = факт, пересчёт в другую страну один раз', bad.legacy);
  console.log('     квартира в объявлении — лет средней зарплаты / годовая аренда к цене: ' + table.join(', '));
  // Медиана отвечает за страну, отдельные квартиры — здесь: за порогом медианы — в сводку, вне 0,05–15 — ошибка (выше).
  console.log('     отдельные квартиры за порогом ' + LO + '–' + HI + ': ' + (extreme.join(', ') || 'нет'));
  if (logged) console.log('     сообщений console.error от пустышки вместо страницы: ' + logged);
  // Сохранение, сделанное с прежним каталогом: цены и хранимое объявление после открытия не переписываются.
  console.warn = () => {};
  A.born('za');
  const saved = JSON.parse(A.run(`(()=>{s.age=30;s.cash=1e9;ensureHome();const city=cities.za[0];buyHouse41(market41('buy','flat',city).listings[0]);
    const p={id:'v585-old',country:'za',city,area:'suburb',kind:'flat',price:900000,rented:false};s.properties.push(p);
    Object.assign(s.housing,{country:'za',city,area:'suburb',mode:'own',active:true,propertyId:p.id,occupant:null});currentHome59();s.pending=[];return JSON.stringify(s)})()`));
  const keep = x => JSON.stringify([x.cash, x.properties.map(p => [p.id, p.price, p.listing41 && p.listing41.purchase, p.listing41 && p.listing41.rent])]);
  B.born('de');
  const opened = JSON.parse(B.run(`(()=>{s=${JSON.stringify(saved)};ensureHome();currentHome59();render();return JSON.stringify(s)})()`));
  check(keep(opened) === keep(saved), '3. сохранение с прежним каталогом: деньги, цены и объявления купленного жилья те же', [keep(saved), keep(opened)]);
  // То же через настоящую загрузку: запись save() → хранилище → loadCharacter со всеми переносами старых сохранений.
  A.run('save();if(typeof flushSave264==="function")flushSave264()');
  B.store.clear(); for (const [k, v] of A.store) B.store.set(k, v);
  B.run('s=null');
  const viaLoad = JSON.parse(B.run('loadCharacter(' + JSON.stringify(saved.saveId) + ');JSON.stringify(s)'));
  check(!!viaLoad && keep(viaLoad) === keep(saved), '3. то же сохранение через loadCharacter: деньги, цены и объявления те же', viaLoad && keep(viaLoad));
  const after = JSON.parse(B.run(LIVE3));
  console.warn = warn;
  check(after.clock.ticks === saved.clock.ticks + 3 && Number.isFinite(after.cash), '3. старое сохранение живёт дальше (3 месяца)', [after.clock.ticks, after.cash]);
}

(async () => {
  console.log((BASE ? 'BASE: house-catalog41.js из ' + REF : 'код: 585') + (INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const html = local('index.html') || '';
    check(!BASE && /src="house-catalog41\.js\?v=(58[5-9]|59\d|[6-9]\d\d)"/.test(html), '0. ?v=585 у house-catalog41.js');
    check(require('./lib/ver454').cache(local('offline-worker.js') || '', 459), '0. кэш life-offline-317.459 или новее');
    const claude = local('docs/CLAUDE-full.md') || local('CLAUDE.md') || '';
    check(!BASE && /Цены домов в новых странах с 585/.test(claude), '0. CLAUDE.md: раздел «Цены домов в новых странах»');
    check(!BASE && !!local('CHANGES-585.txt'), '0. CHANGES-585.txt');
    check(!/\(\?<[=!]/.test(CAT || ''), '0. house-catalog41.js — без lookbehind');
  }
  // ---------- 1. Данные без браузера ----------
  if (on(1)) {
    const { cat, eco, C, E, art, known } = loadData();
    const by = {}; for (const r of cat) (by[r.country] ??= []).push(r);
    // 1а. Уровень: цена метра и аренда в валюте страны — как у городов economy97 (Сербия — в евро: economyLocal97 делит на курс).
    const bad = [];
    for (const [cc, rows] of Object.entries(by)) {
      const prof = eco.countries[cc]; if (!prof) { bad.push(cc + ': нет economy97'); continue; }
      const [, rent, m2] = Object.values(prof.cities)[0], k = cc === 'rs' ? 1 / prof.fx : 1;
      const buy = med(rows.map(r => (r.purchase[0] / r.area[0] + r.purchase[1] / r.area[1]) / 2)) / (m2 * k);
      const rq = med(rows.map(r => { const a = (r.area[0] + r.area[1]) / 2; return (r.rent[0] + r.rent[1]) / 2 / (rent * k * Math.pow(a / 45, .72)); }));
      const ok = buy >= LO && buy <= HI && rq >= LO && rq <= HI, line = cc + ' покупка ×' + buy.toFixed(3) + ', аренда ×' + rq.toFixed(3);
      if (!ok) bad.push(line);
    }
    check(!bad.length, '1. цены каталога у ' + Object.keys(by).length + ' стран — в валюте страны (к economy97 от ' + LO + ' до ' + HI + ')', bad);
    // 1б. Копии чужих картинок: цены × отношение расходов стран в их валютах (в пределах трёх раз — у kz, ar, pe, mn рынок свой).
    const cp2 = [];
    for (const [cc, rows] of Object.entries(by)) {
      const own = rows.filter(r => srcOf(r) && srcOf(r) !== cc); if (!own.length) continue;
      const s0 = srcOf(own[0]), base = Object.fromEntries((by[s0] || []).map(r => [r.image, r]));
      const q = med(own.filter(r => base[r.image]).map(r => r.purchase[1] / base[r.image].purchase[1]));
      const want = C[cc].cost / C[s0].cost, x = q / want, line = cc + ' от ' + s0 + ': цены ×' + q.toFixed(3) + ', расходы ×' + want.toFixed(3);
      if (!(x >= 1 / 3 && x <= 3)) cp2.push(line);
    }
    check(!cp2.length, '1. копии домов другой страны — × отношение расходов стран в их валютах (cost / cost), не курсов в евро', cp2);
    // 1в. Строки по картинкам homeArt95 (поздние 11 и копии ae, ph, nz): annual = расходы страны в её валюте, без деления на курс.
    const tier = { low: .7, mid: 1, high: 1.45 }, f = [];
    for (const r of cat) {
      const a = art.find(x => x.image === r.image); if (!a || !tier[a.tier]) continue;
      const want = Math.round((a.kind === 'flat' ? 13 : 20) * C[r.country].cost * tier[a.tier]);
      if (Math.abs(r.purchase[1] / want - 1) > .01) f.push(r.id + ' ' + r.purchase[1] + ' ≠ ' + want);
    }
    check(art.length > 0 && !f.length, '1. дома по картинкам homeArt95 — от расходов страны в её валюте (' + art.length + ' картинок)', f.slice(0, 8));
    // 1д. Каждая строка: снимок исходных данных, точная формула расчётных, разумные числа.
    const ids = cat.map(r => r.id), pairs = r => [r.area, r.purchase, r.rent, r.roomRent];
    const broken = cat.filter(r => !pairs(r).every(a => Array.isArray(a) && a.length === 2 && a.every(n => Number.isFinite(n) && n > 0) && a[0] < a[1])).map(r => r.id);
    check(new Set(ids).size === ids.length && !broken.length, '1. строки каталога: id не повторяются, границы цен и площади — положительные, нижняя меньше верхней (' + ids.length + ')', broken);
    const src = new Map(cat.map(r => [r.id, r]));
    const moved = SNAP.rows.filter(([id, kind, area, ...v]) => { const r = src.get(id); return !r || r.kind !== kind || !same(r.area, area) || !same([r.purchase, r.rent, r.roomRent], v); }).map(r => r[0]);
    check(SNAP.rows.length === 140 && !moved.length, '1. исходные данные: ' + SNAP.rows.length + ' строк первых 14 стран — как до 585', moved);
    const cost = Object.fromEntries(Object.keys(E).map(cc => [cc, E[cc].profile.cost])), inputs = [];
    for (const [cc, v] of Object.entries(SNAP.cost)) if (cost[cc] !== v || C[cc].cost !== v) inputs.push(cc + ' расходы ' + cost[cc] + ' ≠ ' + v);
    if (!same(art.map(a => [a.id, a.country, a.kind, a.tier]), SNAP.art)) inputs.push('homeArt95 — вид или класс картинок');
    check(!inputs.length, '1. исходные данные формул: расходы стран и картинки homeArt95 — как в снимке (сменили намеренно — обновите tools/lib/houses585.json)', inputs);
    const want = expected(SNAP.cost), off = [];
    for (const r of cat) { const w = want.get(r.id); if (!w) { off.push(r.id + ': нет правила'); continue; } for (const k of ['purchase', 'rent', 'roomRent']) if (!same(r[k], w[k])) off.push(r.id + ' ' + k + ' ' + r[k] + ' ≠ ' + w[k]); }
    for (const id of want.keys()) if (!src.has(id)) off.push(id + ': нет строки');
    check(!off.length, '1. все ' + want.size + ' строк — точно по формуле: покупка, аренда, комната', off.slice(0, 12));
    const odd = oddRows(cat);
    check(!odd.length, '1. ни одна строка не выбивается из своей страны (цена метра, аренда, комната к медиане)', odd.slice(0, 12));
    // 1е. Самые далёкие от рынка пары «строка — город»: каталог один на страну, города разные, поэтому это сводка; ошибка — вне 0,05–15.
    const far = [];
    for (const r of cat) for (const [city, [, , m2]] of Object.entries(eco.countries[r.country].cities)) far.push([(r.purchase[0] / r.area[0] + r.purchase[1] / r.area[1]) / 2 / (m2 * (r.country === 'rs' ? 1 / eco.countries.rs.fx : 1)), r.id + ' — ' + city]);
    far.sort((x, y) => x[0] - y[0]);
    const show = a => a.map(([k, t]) => t + ' ×' + k.toFixed(2)).join('; ');
    check(far[0][0] >= .05 && far.at(-1)[0] <= 15, '1. цена метра строки к рынку любого города страны — от 0,05 до 15', show([far[0], far.at(-1)]));
    console.log('     дальше всего от рынка: ' + show(far.slice(0, 3)) + ' … ' + show(far.slice(-3)));
    // 1г. У каждой страны реестра есть строки каталога (новая страна — строки по образцу и тот же множитель).
    const miss = known.filter(cc => !(by[cc] || []).length);
    check(!miss.length, '1. у каждой страны реестра есть дома в каталоге (' + known.length + ')', miss);
  }
  // ---------- 2. Браузер ----------
  if (on(2)) {
    const { chromium } = require('playwright');
    const det = require('./det27567.js');
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
    const browser = await chromium.launch();
    try {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__countries357All = true; }, INF);
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
        if (rel === 'house-catalog41.js') return r.fulfill({ status: 200, body: CAT, headers: { 'content-type': 'text/javascript' } });
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed: 585 });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      const r = await pg.evaluate(([LO, HI]) => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', 'za'); set('startAge', '18'); set('gender', 'f'); set('name', '');
        if (window.__detBirth) __detBirth(585);
        start(); if (window.__detAfter) __detAfter();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        const out = { bad: [], far: [] };
        // 2а. stableHome59 (своё жильё без объявления, дом близкого) — в валюте страны, того же порядка, что объявления housingQuote97.
        for (const cc of [...new Set(houseCatalog41.map(x => x.country))]) {
          const city = cities[cc][0], ix = typeof idx294 === 'function' && !window.__inf294Off ? idx294(cc, 'h') : 1; /* каталог — в деньгах 2021 года, объявления — с индексом жилья 294 */
          const ks = [...Array(9).keys()].map(i => { const q = stableHome59(cc, city, 'suburb', 'v585:' + i, 'flat'), l = q && housingQuote97(cc, city, 'suburb', q.areaM2, .5); return q && l ? [q.purchase * ix / l.purchase, q.rent * ix / l.rent] : [NaN, NaN]; });
          // Как в разделе 3: страна — по медиане девяти квартир, каждая отдельная — в широкой границе и в сводке.
          const mid = j => ks.map(k => k[j]).sort((x, y) => x - y)[4], kb = mid(0), kr = mid(1);
          for (const [i, k] of ks.flat().entries()) { if (!(k >= .05 && k <= 15)) out.bad.push(cc + ': одна квартира ×' + k.toFixed(3)); else if (k < LO || k > HI) out.far.push(cc + ' ' + (i % 2 ? 'аренда' : 'покупка') + ' ×' + k.toFixed(2)); }
          const line = cc + ' покупка ×' + kb.toFixed(3) + ', аренда ×' + kr.toFixed(3);
          if (!(kb >= LO && kb <= HI && kr >= LO && kr <= HI)) out.bad.push(line);
        }
        // 2б. Жильё без объявления (прежняя покупка) в Йоханнесбурге — currentHome59 даёт ему listing41, сдача — от аренды каталога.
        s.age = 30; s.cash = 5e7; ensureHome();
        const city = cities.za[0];
        const home = { id: 'v585-home', country: 'za', city, area: 'suburb', kind: 'flat', price: 900000, rented: false };
        const rent = { id: 'v585-rent', country: 'za', city, area: 'suburb', kind: 'flat', price: 800000, rented: true };
        s.properties.push(home, rent);
        Object.assign(s.housing, { country: 'za', city, area: 'suburb', mode: 'own', active: true, propertyId: home.id, occupant: null });
        rent.listing41 = stableHome59('za', city, 'suburb', rent.id, 'flat');
        currentHome59();
        out.homeListing = !!home.listing41; out.homeRent = home.listing41 && home.listing41.rent;
        out.listingRent = housingQuote97('za', city, 'suburb', rent.listing41.areaM2, .5).rent;
        // 2в. Прогноз сдачи = факт: строка «Сдаёте жильё» на ближайший месяц и то, что месяц начислил (база налога 266 — 92%).
        const row = at27514(1, () => lines27514().inc.find(x => x.id === 'rentout'));
        out.fc = row ? row.v : null;
        const t0 = tax266().rent;
        if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
        out.fact = (tax266().rent - t0) / .92;
        // 2г. Старое сохранение: цена и объявление уже купленного жилья после открытия — те же.
        const keep = JSON.stringify(s.properties.map(p => [p.id, p.price, p.listing41 && p.listing41.purchase, p.listing41 && p.listing41.rent]));
        save(); if (typeof flushSave264 === 'function') flushSave264();
        const id = s.saveId; s = null; loadCharacter(id);
        out.same = JSON.stringify(s.properties.map(p => [p.id, p.price, p.listing41 && p.listing41.purchase, p.listing41 && p.listing41.rent])) === keep;
        return out;
      }, [LO, HI]);
      check(!r.bad.length, '2. stableHome59 у всех стран каталога — в валюте страны (к объявлениям от ' + LO + ' до ' + HI + ')', r.bad);
      console.log('     отдельные квартиры за порогом ' + LO + '–' + HI + ': ' + (r.far.join(', ') || 'нет'));
      check(r.homeListing && r.homeRent > r.listingRent * LO, '2. жильё без объявления в ЮАР: аренда по каталогу — в рандах (' + Math.round(r.homeRent) + ' при объявлениях около ' + Math.round(r.listingRent) + ')', r);
      check(r.fc > 0 && Math.abs(r.fc - r.fact) < 1, '2. прогноз сдачи жилья = факт (' + Math.round(r.fc) + ' / ' + Math.round(r.fact) + ')', r);
      check(r.same, '2. старое сохранение: цена и объявление купленного жилья после открытия не меняются');
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
    } finally { await browser.close(); }
  }
  // ---------- 3. Вся игра без браузера ----------
  if (on(3)) await section3();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
